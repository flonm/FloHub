import type { CowMoment } from "./cow";
import type { PullState } from "./pull-state";
import type { StackView } from "./stack";

/** Where a pull request stands, as far as the cows care: what they come for when it changes. */
export interface CowFacts {
  state: PullState;
  inMergeQueue: boolean;
  /** Whether it conflicts with its base branch. */
  conflict: boolean;
  /** How its checks stand, or null when it has none. */
  checks: "running" | "passed" | "failed" | null;
  /**
   * How its checks last finished, kept while they run again, so a fix that runs before it passes still cures them;
   * null before the viewer saw them finish. {@link carryFacts} keeps it.
   */
  settled?: "passed" | "failed" | null;
  /** Its reviewers' verdict: approved, changes requested, or null for neither yet. */
  verdict: "approved" | "changes" | null;
  /** How many of its review threads are unresolved. */
  unresolved: number;
  /** Its place in the merge queue, or null outside it or while GitHub doesn't say. */
  queuePosition: number | null;
}

/** What the cows see of a pull request the moment the viewer opens it. */
export interface CowArrival {
  facts: CowFacts;
  title: string;
  /** Lines added and deleted, or null in an overview cached before FloHub asked. */
  additions: number | null;
  deletions: number | null;
  /** When it was opened, as an ISO date. */
  createdAt: string;
  /** How many of its reviews and comments call something a nit. */
  nits: number;
  /**
   * The signs of the stack's tower, bottom first, as {@link towerSigns} writes them: one for each layer of the stack
   * it is in. Empty when it is in no stack, or when the tower already stood for this stack today.
   */
  tower: readonly string[];
  /** Whether a bot opened it, like Dependabot or Renovate. */
  bot: boolean;
}

/** How many cows the stack's tower holds at the most, the ones around the pull request the viewer opened. */
export const TOWER_MAX = 5;

/** What starts the sign of the layer the viewer opened, which is the cow that speaks. */
export const TOWER_HERE = "▸ ";

/** What ends the sign of a layer already merged, the cow that trots off the bottom of the tower. */
export const TOWER_MERGED = " ✓ merged";

/**
 * @param stack The stack the pull request is in, as the bar derives it.
 * @returns The signs of its tower, one per cow, bottom first: every open layer, and under them the last one merged,
 *   which trots off; at most {@link TOWER_MAX}, kept around the layer the viewer opened, which is marked. Empty for a
 *   pull request in no stack, or a stack with fewer than two open layers.
 */
export function towerSigns(stack: StackView): string[] {
  if (stack.number === null) return [];
  const layers = stack.entries.toSorted((a, b) => a.position - b.position);
  const open = layers.filter((layer) => !layer.merged);
  if (open.length < 2) return [];
  const tower = [...layers.filter((layer) => layer.merged).slice(-1), ...open];
  const here = Math.max(0, tower.findIndex((layer) => layer.current));
  const start = Math.max(0, Math.min(here - 2, tower.length - TOWER_MAX));
  return tower
    .slice(start, start + TOWER_MAX)
    .map((layer) => `${layer.current ? TOWER_HERE : ""}#${layer.number} ${layer.title}${layer.merged ? TOWER_MERGED : ""}`);
}

/**
 * @param repo The repository, as owner/name.
 * @param stack The stack's number.
 * @param now The viewer's local time.
 * @returns The mark that the stack's tower stood today, so it stands once a day for each stack.
 */
export function towerMark(repo: string, stack: number, now: Date): string {
  return `${dayOf(now)} ${repo}#${stack}`;
}

/**
 * @param marks The marks of the towers that stood, as {@link towerMark} writes them.
 * @param mark The tower that just stood.
 * @returns The marks of today's towers, this one among them; earlier days' are dropped.
 */
export function markTower(marks: readonly string[], mark: string): string[] {
  const today = `${mark.split(" ", 1)[0]} `;
  return [...marks.filter((kept) => kept.startsWith(today) && kept !== mark), mark];
}

/** How often a tiny cow hides in the diff of the whole Files tab: in about one pull request in this many. */
export const HIDE_ODDS = 150;

/**
 * @param roll A number in [0, 1), the pull request's own, the same on every visit.
 * @returns Whether a tiny cow hides somewhere in its diff, for the viewer to find.
 */
export function hidesHere(roll: number): boolean {
  return roll < 1 / HIDE_ODDS;
}

/** How long after a release is published the ship cow still launches it, in milliseconds. */
export const LAUNCH_MS = 86_400_000;

/** How many launched releases the ship cow remembers, so a release launches once. */
const LAUNCHES_KEPT = 20;

/**
 * @param release The newest release on the page: its key, as owner/repo@tag, and when it was published, as an ISO date.
 * @param launched The keys of the releases already launched.
 * @param now The time, in milliseconds.
 * @returns Whether the ship cow launches it: once, within a day of its publishing. A draft has no date and never does.
 */
export function launchDue(release: { key: string; publishedAt: string | null }, launched: readonly string[], now: number): boolean {
  if (release.publishedAt === null || launched.includes(release.key)) return false;
  const age = now - Date.parse(release.publishedAt);
  return age >= 0 && age < LAUNCH_MS;
}

/**
 * @param launched The keys of the releases already launched.
 * @param key The release just launched.
 * @returns The keys to keep: the last few, this one last.
 */
export function markLaunched(launched: readonly string[], key: string): string[] {
  return [...launched.filter((kept) => kept !== key), key].slice(-LAUNCHES_KEPT);
}

/** How long a crate's label gets, in characters, before it is cut short. */
const CRATE_LENGTH = 44;

/**
 * @param title The bot's pull request's title, like "chore(deps): bump lodash from 4.17.20 to 4.17.21".
 * @returns What the delivery van's crate says: the title without its conventional prefix, cut short if long.
 */
export function crateLabel(title: string): string {
  const bare = title.replace(/^\w+(?:\([^)]*\))?!?:\s*/u, "");
  return bare.length > CRATE_LENGTH ? `${bare.slice(0, CRATE_LENGTH - 1)}…` : bare;
}

/** The fields of GitHub's pull request the facts come from. */
export interface RawCowPull {
  state: "OPEN" | "CLOSED" | "MERGED";
  isDraft: boolean;
  isInMergeQueue?: boolean;
  mergeable: "MERGEABLE" | "CONFLICTING" | "UNKNOWN";
  reviewDecision: "APPROVED" | "CHANGES_REQUESTED" | "REVIEW_REQUIRED" | null;
  statusCheckRollup: { state: "ERROR" | "EXPECTED" | "FAILURE" | "PENDING" | "SUCCESS" } | null;
  latestOpinionatedReviews: { nodes: { state: string }[] };
  reviewThreads: { nodes: { isResolved: boolean }[] };
  /** Missing in overviews cached before FloHub asked for it. */
  mergeQueueEntry?: { position: number } | null;
}

/**
 * @param pull The pull request as GitHub's GraphQL API gives it.
 * @param state Where it stands, as {@link pullStateOf} reads it.
 * @returns Where it stands, as far as the cows care.
 */
export function cowFactsOf(pull: RawCowPull, state: PullState): CowFacts {
  return {
    state,
    inMergeQueue: pull.isInMergeQueue ?? false,
    conflict: pull.mergeable === "CONFLICTING",
    checks: checksOf(pull.statusCheckRollup?.state),
    verdict: verdictOf(pull),
    unresolved: pull.reviewThreads.nodes.filter((thread) => !thread.isResolved).length,
    queuePosition: pull.mergeQueueEntry?.position ?? null,
  };
}

/** @param rollup GitHub's state of all checks. @returns How they stand, for the cows. */
function checksOf(rollup: NonNullable<RawCowPull["statusCheckRollup"]>["state"] | undefined): CowFacts["checks"] {
  if (rollup === "PENDING" || rollup === "EXPECTED") return "running";
  if (rollup === "SUCCESS") return "passed";
  if (rollup === "FAILURE" || rollup === "ERROR") return "failed";
  return null;
}

/**
 * @param pull The pull request.
 * @returns Its verdict: GitHub's review decision, or, where the repository requires no reviews and GitHub leaves it
 *   empty, its latest reviews', a change request outweighing approvals.
 */
function verdictOf(pull: Pick<RawCowPull, "reviewDecision" | "latestOpinionatedReviews">): CowFacts["verdict"] {
  if (pull.reviewDecision === "APPROVED") return "approved";
  if (pull.reviewDecision === "CHANGES_REQUESTED") return "changes";
  if (pull.reviewDecision === "REVIEW_REQUIRED") return null;
  const states = new Set(pull.latestOpinionatedReviews.nodes.map((review) => review.state));
  if (states.has("CHANGES_REQUESTED")) return "changes";
  return states.has("APPROVED") ? "approved" : null;
}

/**
 * @param previous Where the pull request stood last time, or undefined before the viewer saw it.
 * @param next Where it stands now, as GitHub says.
 * @returns The same, with how its checks last finished carried over while they run.
 */
export function carryFacts(previous: CowFacts | undefined, next: CowFacts): CowFacts {
  if (next.checks !== "running") return { ...next, settled: next.checks };
  const before = previous?.settled ?? previous?.checks;
  return { ...next, settled: before === "passed" || before === "failed" ? before : null };
}

/** News a cow comes for, as the viewer watches the pull request change. */
export type CowNews = "merged" | "queued" | "closed" | "ready" | "failed" | "cured" | "changes" | "approved" | "resolved" | "moved";

/** What each piece of news brings, apart from the merge and the merge queue, which bring the merge cow's tricks. */
const NEWS_MOMENTS = {
  closed: "funeral",
  ready: "debutante",
  failed: "vet",
  cured: "cured",
  changes: "judge",
  resolved: "grazing",
  moved: "milkBar",
} as const satisfies Record<Exclude<CowNews, "merged" | "queued" | "approved">, CowMoment>;

/** News that brings one cow with a line of her own: one of the approval cows for an approval, a moment for the rest. */
export type SoloNews = Exclude<CowNews, "merged" | "queued" | "closed" | "moved">;

/**
 * @param news News that brings one cow.
 * @returns The moment it brings, or "approval" for an approval, which brings one of the approval cows, picked by rarity.
 */
export function newsCow(news: SoloNews): (typeof NEWS_MOMENTS)[Exclude<SoloNews, "approved">] | "approval" {
  return news === "approved" ? "approval" : NEWS_MOMENTS[news];
}

/**
 * @param previous Where the pull request stood last time the bar drew it, or undefined before it knew.
 * @param next Where it stands now.
 * @returns The news the viewer just watched happen, the most important first, since only one cow comes at a time; null
 *   when nothing happened. Opening a pull request that changed long ago is no news: the cows only come for news.
 */
export function cowNews(previous: CowFacts | undefined, next: CowFacts | undefined): CowNews | null {
  if (!previous || !next) return null;
  const open = next.state === "open" || next.state === "draft";
  const news: [CowNews, boolean][] = [
    ["merged", previous.state !== "merged" && next.state === "merged"],
    ["queued", !previous.inMergeQueue && next.inMergeQueue && next.state !== "merged"],
    ["closed", (previous.state === "open" || previous.state === "draft") && next.state === "closed"],
    ["ready", previous.state === "draft" && next.state === "open"],
    ["failed", open && (previous.settled ?? previous.checks) !== "failed" && next.checks === "failed"],
    ["cured", open && (previous.settled ?? previous.checks) === "failed" && next.checks === "passed"],
    ["changes", open && previous.verdict !== "changes" && next.verdict === "changes"],
    ["approved", open && previous.verdict !== "approved" && next.verdict === "approved"],
    ["resolved", open && previous.unresolved > 0 && next.unresolved === 0],
    [
      "moved",
      next.inMergeQueue && previous.queuePosition !== null && next.queuePosition !== null && next.queuePosition < previous.queuePosition,
    ],
  ];
  return news.find(([, happened]) => happened)?.[0] ?? null;
}

/**
 * A moment that greets a pull request on arrival. A merge conflict brings one of the conflict cows, and a huge diff one
 * of the haul cows, by the names of the first of each.
 */
export type ArrivalMoment =
  | "conflict"
  | "fridge"
  | Extract<CowMoment, "timeMachine" | "demolition" | "minimalist" | "cobweb" | "salon" | "deliveryVan" | "stackTower" | "milkBar">;

/**
 * @param facts Where the pull request stands.
 * @param shown Whether two cows already locked horns over it since the viewer opened it.
 * @returns Whether two cows should lock horns over its merge conflict: once a visit, as soon as GitHub has worked the
 *   conflict out, which may be a while after the viewer opened it, or once it appears while they watch.
 */
export function conflictDue(facts: CowFacts, shown: boolean): boolean {
  return facts.conflict && (facts.state === "open" || facts.state === "draft") && !shown;
}

/** A cow that greets a pull request the viewer just opened, and the night to remember, for the night-shift cow. */
export interface Greeting {
  show: ArrivalMoment | "nightShift" | null;
  /** The night the night-shift cow came, to keep, so she comes once a night. */
  night: string | null;
}

/**
 * @param arrival The moment the pull request calls for, as {@link arrivalMoment} picks it.
 * @param now The viewer's local time.
 * @param lastNight The night the night-shift cow last came, as {@link nightOf} names it.
 * @returns The one cow that greets it: two that lock horns over a merge conflict, which the bar warns of too, then the
 *   night-shift cow once a night, then the moment.
 */
export function greetingFor(arrival: ArrivalMoment | null, now: Date, lastNight: string | null): Greeting {
  if (arrival === "conflict") return { show: arrival, night: null };
  const night = nightOf(now);
  if (night && night !== lastNight) return { show: "nightShift", night };
  return { show: arrival, night: null };
}

/**
 * @param position Its place in the merge queue, as GitHub counts it from 1 at the head, or null while unknown.
 * @returns How many pull requests wait ahead of it, for the cows in line at the milk bar.
 */
export function aheadInQueue(position: number | null): number {
  return Math.max(0, (position ?? 1) - 1);
}

/** How many lines changed make a pull request huge, for one of the cows that haul something heavy in. */
const HUGE_LINES = 2000;

/** How many lines a pull request deletes, at the least, for the demolition cow. */
const DEMOLITION_LINES = 500;

/** How long a pull request stays open before the cow comes covered in cobwebs, in milliseconds. */
export const STALE_MS = 21 * 86_400_000;

/** How many nits make a visit to the salon. */
const NITS = 3;

/**
 * @param arrival What the cows see of the pull request the viewer just opened.
 * @param now The time, in milliseconds.
 * @returns The one cow that comes to greet it, the most telling first, or null for none. Only an open pull request or a
 *   draft gets one: a merged or closed one is done with.
 */
export function arrivalMoment(arrival: CowArrival, now: number): ArrivalMoment | null {
  const { facts, additions, deletions } = arrival;
  if (facts.state !== "open" && facts.state !== "draft") return null;
  const added = additions ?? 0;
  const deleted = deletions ?? 0;
  const changed = added + deleted;
  const known = additions !== null && deletions !== null;
  const due: [ArrivalMoment, boolean][] = [
    ["conflict", facts.conflict],
    ["timeMachine", arrival.title.startsWith('Revert "')],
    ["demolition", known && deleted >= DEMOLITION_LINES && deleted >= 4 * added],
    ["fridge", known && changed >= HUGE_LINES],
    ["minimalist", known && changed > 0 && added <= 1 && deleted <= 1],
    ["cobweb", now - Date.parse(arrival.createdAt) >= STALE_MS],
    ["salon", arrival.nits >= NITS],
    ["deliveryVan", arrival.bot],
    ["stackTower", arrival.tower.length > 0],
    ["milkBar", facts.inMergeQueue],
  ];
  return due.find(([, happens]) => happens)?.[0] ?? null;
}

/**
 * @param texts Reviews' and comments' texts.
 * @returns How many of them call something a nit.
 */
export function countNits(texts: readonly string[]): number {
  return texts.filter((text) => /\bnit(?:s|pick\w*)?\b/iu.test(text)).length;
}

/**
 * @param now The viewer's local time.
 * @returns The night it is, named by the evening's date, from 11 pm to 5 am; null by day. The night shift cow comes
 *   once a night.
 */
export function nightOf(now: Date): string | null {
  const hour = now.getHours();
  if (hour >= 5 && hour < 23) return null;
  const evening = new Date(now);
  if (hour < 5) evening.setDate(evening.getDate() - 1);
  return dayOf(evening);
}

/** @param now The viewer's local time. @returns The local day, as YYYY-MM-DD. */
export function dayOf(now: Date): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** @param value A month or a day. @returns It in two digits. */
function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** What decides which cow celebrates a merge. */
export interface MergeContext {
  /** The viewer's local time. */
  now: Date;
  viewer: string;
  /** Who wrote the pull request, and who merged it, when GitHub says. */
  author: string | null;
  mergedBy: string | null;
  /** The local day the viewer last watched a merge, as {@link dayOf} names it, or null for never. */
  lastMergeDay: string | null;
}

/**
 * @param context Who merged whose pull request, when.
 * @returns The moment that celebrates the merge in place of a trick: the stork when someone else merged the viewer's
 *   pull request, fireworks for the first merge of a new year, the panic on a Friday afternoon, the rooster for the first
 *   merge of a morning; null for a trick. The rooster keeps to mornings, so a viewer who merges once a day still sees tricks.
 */
export function mergeMoment(context: MergeContext): Extract<CowMoment, "stork" | "newYear" | "panic" | "rooster"> | null {
  const { now, viewer, author, mergedBy, lastMergeDay } = context;
  if (author === viewer && mergedBy !== null && mergedBy !== viewer) return "stork";
  const firstToday = lastMergeDay !== dayOf(now);
  if (now.getMonth() === 0 && now.getDate() === 1 && firstToday) return "newYear";
  if (now.getDay() === 5 && now.getHours() >= 14) return "panic";
  if (now.getHours() < 12 && firstToday) return "rooster";
  return null;
}
