import { checksState, type RawCheckRollup } from "./checks";

export type StackTone = "success" | "attention" | "accent" | "danger" | "done" | "neutral";

const READY_TO_MERGE = "Ready to merge";

interface RawTimelineItem {
  __typename: string;
  createdAt?: string;
  submittedAt?: string | null;
  commit?: { committedDate: string };
}

export interface RawStackPull {
  number: number;
  title: string;
  url: string;
  state: "OPEN" | "CLOSED" | "MERGED";
  isDraft: boolean;
  /** Missing in overviews cached before FloHub asked for it. */
  isInMergeQueue?: boolean;
  mergeable: "MERGEABLE" | "CONFLICTING" | "UNKNOWN";
  reviewDecision: "APPROVED" | "CHANGES_REQUESTED" | "REVIEW_REQUIRED" | null;
  createdAt: string;
  lastEditedAt: string | null;
  mergedAt: string | null;
  statusCheckRollup: RawCheckRollup | null;
  /** Missing in overviews and inboxes cached before FloHub asked for it. */
  labels?: { nodes: { name: string }[] };
  /** `__typename` is missing in overviews and inboxes cached before FloHub asked for it. */
  latestOpinionatedReviews: { nodes: { state: string; author?: { __typename?: string; login: string } | null }[] };
  reviewThreads: { totalCount: number; nodes: { isResolved: boolean }[] };
  timelineItems: { nodes: RawTimelineItem[] };
}

export interface RawStack {
  number: number;
  size: number;
  baseRefName: string;
  entries: { nodes: { position: number; pullRequest: RawStackPull | null }[] };
}

export interface StackEntry {
  number: number;
  title: string;
  url: string;
  position: number;
  tone: StackTone;
  label: string;
  /** More about the status, shown when hovering the badge. */
  detail: string | null;
  merged: boolean;
  current: boolean;
  resolvedThreads: number;
  totalThreads: number;
  lastActivity: string;
}

export interface StackView {
  /** Null when the pull request is in no stack and the view shows it alone. */
  number: number | null;
  baseRefName: string;
  /** Top of the stack first, the layer next to the base branch last. */
  entries: StackEntry[];
  currentPosition: number;
  size: number;
}

/**
 * Builds the stack overview for a pull request, or a one-entry view when it is in no stack.
 * @param pullRequest The pull request being viewed, with its stack.
 * @param baseRefName The branch the pull request targets.
 * @returns The stack, top first.
 */
export function deriveStack(
  pullRequest: RawStackPull & { stack: RawStack | null },
  baseRefName: string,
): StackView {
  const { stack } = pullRequest;
  const nodes = stack
    ? stack.entries.nodes.flatMap(({ position, pullRequest: entry }) => (entry ? { position, entry } : []))
    : [{ position: 1, entry: pullRequest }];

  const entries = markWaitingOnDownstack(
    nodes
      .map(({ position, entry }) => toEntry(entry, position, entry.number === pullRequest.number))
      .toSorted((a, b) => b.position - a.position),
  );

  return {
    number: stack?.number ?? null,
    baseRefName: stack?.baseRefName ?? baseRefName,
    entries,
    currentPosition: entries.find((entry) => entry.current)?.position ?? 1,
    size: stack?.size ?? 1,
  };
}

/**
 * A layer can only merge after every layer below it, so a layer that is ready to merge waits on its downstack
 * while any of those is still open, as Graphite shows it. Layers in the merge queue have not merged yet either.
 * @param entries The stack, any order.
 * @returns The same entries, with ready layers above open ones marked as waiting on their downstack.
 */
function markWaitingOnDownstack(entries: StackEntry[]): StackEntry[] {
  return entries.map((entry) => {
    if (entry.label !== READY_TO_MERGE) return entry;
    const below = entries
      .filter((other) => other.position < entry.position && !other.merged)
      .toSorted((a, b) => a.position - b.position)
      .map((other) => `#${other.number}`);
    if (below.length === 0) return entry;
    const layers = below.length === 1 ? `${below[0]} below it merges` : `${below.slice(0, -1).join(", ")} and ${below.at(-1)} below it merge`;
    return { ...entry, label: "Waiting on downstack", detail: `Ready, but ${layers} first.` };
  });
}

function toEntry(pull: RawStackPull, position: number, current: boolean): StackEntry {
  const { tone, label, detail } = deriveStatus(pull);
  return {
    number: pull.number,
    title: pull.title,
    url: pull.url,
    position,
    tone,
    label,
    detail,
    merged: pull.state === "MERGED",
    current,
    resolvedThreads: pull.reviewThreads.nodes.filter((thread) => thread.isResolved).length,
    totalThreads: pull.reviewThreads.totalCount,
    lastActivity: lastActivity(pull),
  };
}

/**
 * Picks the one status that says where a pull request stands, most blocking first.
 *
 * Pull requests further up a stack target another branch, where branch protection leaves
 * `reviewDecision` empty; their decision comes from the latest approvals and change requests.
 * While branch rules still require more reviews, such as a code owner's, a pull request with approvals
 * still needs review, with a detail that says it has approvals.
 * A `do-not-merge` label outranks the checks, since such a pull request often fails a check on purpose to block merging.
 * An approved pull request is only ready to merge once every conversation is resolved and its checks have finished.
 * A bot's approval or change request, such as an AI reviewer's, never decides the status: only people's reviews count,
 * and a review decision that only a bot's review explains is read as still needing review.
 * @param pull The pull request.
 * @returns The badge tone and label.
 */
export function deriveStatus(pull: RawStackPull): { tone: StackTone; label: string; detail: string | null } {
  if (pull.state === "MERGED") return { tone: "done", label: "Merged", detail: null };
  if (pull.state === "CLOSED") return { tone: "neutral", label: "Closed", detail: null };
  if (pull.isInMergeQueue) return { tone: "done", label: "Merging…", detail: "In the merge queue." };
  if (pull.isDraft) return { tone: "neutral", label: "Draft", detail: null };
  if (pull.mergeable === "CONFLICTING") return { tone: "danger", label: "Merge conflict", detail: null };
  if (pull.labels?.nodes.some((label) => label.name.toLowerCase() === "do-not-merge")) {
    return { tone: "danger", label: "Do not merge", detail: "Labelled do-not-merge." };
  }
  const checks = checksState(pull.statusCheckRollup);
  if (checks === "FAILURE" || checks === "ERROR") return { tone: "danger", label: "Checks failed", detail: null };

  const states = new Set<string>();
  const botStates = new Set<string>();
  for (const { state, author } of pull.latestOpinionatedReviews.nodes) {
    const bot = author?.__typename === "Bot" || (author?.login.endsWith("[bot]") ?? false);
    (bot ? botStates : states).add(state);
  }
  const fromBot =
    (pull.reviewDecision === "APPROVED" || pull.reviewDecision === "CHANGES_REQUESTED") &&
    botStates.has(pull.reviewDecision) &&
    !states.has(pull.reviewDecision);
  const decision = fromBot ? "REVIEW_REQUIRED" : pull.reviewDecision;
  if (decision === "CHANGES_REQUESTED" || states.has("CHANGES_REQUESTED")) {
    return { tone: "attention", label: "Changes requested", detail: null };
  }
  if (decision !== "APPROVED" && !states.has("APPROVED")) {
    return { tone: "accent", label: "Needs review", detail: null };
  }
  if (decision === "REVIEW_REQUIRED") {
    const detail = fromBot
      ? "Has approvals, but GitHub still counts a bot's change request, which blocks merging."
      : "Has approvals, but GitHub's branch rules still require more reviews, such as a code owner's, before this can merge.";
    return { tone: "accent", label: "Needs review", detail };
  }

  const unresolved = pull.reviewThreads.nodes.filter((thread) => !thread.isResolved).length;
  if (unresolved > 0) {
    const conversations = unresolved === 1 ? "1 conversation is" : `${unresolved} conversations are`;
    return { tone: "attention", label: "Unresolved comments", detail: `Approved, but ${conversations} still unresolved.` };
  }
  if (checks === "PENDING" || checks === "EXPECTED") {
    return { tone: "neutral", label: "Checks running", detail: "Approved, waiting for checks to finish before this can merge." };
  }
  return { tone: "success", label: READY_TO_MERGE, detail: null };
}

/**
 * @param pull The pull request.
 * @returns The newest of its creation, merge, last push, title or body edit and review, as an ISO timestamp.
 */
export function lastActivity(pull: RawStackPull): string {
  const timestamps = [pull.createdAt, pull.lastEditedAt, pull.mergedAt];
  for (const item of pull.timelineItems.nodes) {
    timestamps.push(item.createdAt ?? null, item.submittedAt ?? null, item.commit?.committedDate ?? null);
  }
  let latest = pull.createdAt;
  for (const timestamp of timestamps) {
    if (timestamp && Date.parse(timestamp) > Date.parse(latest)) latest = timestamp;
  }
  return latest;
}
