/** GitHub's state of all of a pull request's checks together. */
export type RollupState = "ERROR" | "EXPECTED" | "FAILURE" | "PENDING" | "SUCCESS";

/** A check run from an app in GitHub's rollup. */
export interface RawCheckRun {
  __typename: "CheckRun";
  /** Missing, like `startedAt`, from pull requests stored before FloHub asked for it. */
  name?: string;
  status: string;
  conclusion: string | null;
  startedAt?: string | null;
  checkSuite: { app: { slug: string } | null } | null;
}

/** One check in GitHub's rollup: a check run from an app, or a commit status. */
export type RawCheckContext = RawCheckRun | { __typename: "StatusContext"; context: string; state: string };

/** GitHub's rollup of a pull request's checks, as `statusCheckRollup` gives it. */
export interface RawCheckRollup {
  state: RollupState;
  /** Each check, so FloHub can leave some out. Missing from pull requests stored before FloHub asked for them. */
  contexts?: { pageInfo: { hasNextPage: boolean }; nodes: (RawCheckContext | null)[] };
}

/** The app CodeRabbit posts its check runs as. */
const CODERABBIT_APP = "coderabbitai";

/** What a finished check run or a commit status may end in without failing. */
const PASSING = new Set(["SUCCESS", "NEUTRAL", "SKIPPED"]);

/**
 * @param context A check in the rollup.
 * @returns Whether CodeRabbit posted it. Its check runs fail over its own review findings, which its change request
 *   already says, so they don't count as the pull request's checks.
 */
function isCodeRabbit(context: RawCheckContext): boolean {
  return context.__typename === "CheckRun"
    ? context.checkSuite?.app?.slug === CODERABBIT_APP
    : context.context.toLowerCase().startsWith("coderabbit");
}

/**
 * @param later A newer check run's name.
 * @param name A cancelled check run's name.
 * @returns Whether the newer run is the same job: of the same name, or the same job of a matrix or a reusable workflow,
 *   which a run cancelled early still names bare (`test`) or unexpanded (`test (${{ matrix.os }})`), and a run that got
 *   further names in full (`test (linux)`, `test / unit`).
 */
export function sameJob(later: string, name: string): boolean {
  if (later === name || later.startsWith(`${name} (`) || later.startsWith(`${name} / `)) return true;
  if (!name.includes("${{")) return false;
  const pattern = name
    .split(/\$\{\{.*?\}\}/u)
    .map((part) => part.replaceAll(/[$()*+.?[\\\]^{|}]/gu, String.raw`\$&`))
    .join(".+");
  return new RegExp(`^${pattern}$`, "u").test(later);
}

/**
 * @param run A check run.
 * @param runs Every check run of the pull request's head.
 * @returns Whether it was cancelled because a newer run of the same check replaced it, as a workflow that cancels its
 *   runs in progress does on each push or edit. GitHub's rollup still counts such a run as failed, though its merge
 *   box looks at the newer run only. Another app's run or another job's doesn't replace it (see {@link sameJob}), and a
 *   run that failed always counts, even with a newer one beside it: two workflows may both have a job of that name.
 */
function isReplaced(run: RawCheckRun, runs: readonly RawCheckRun[]): boolean {
  if (run.conclusion !== "CANCELLED" || !run.name || !run.startedAt) return false;
  const { name, startedAt } = run;
  const app = run.checkSuite?.app?.slug;
  return runs.some((other) => other !== run && other.checkSuite?.app?.slug === app && (other.startedAt ?? "") > startedAt && sameJob(other.name ?? "", name));
}

/** @param context A check that isn't CodeRabbit's. @returns Whether it's still running or waiting to. */
function isRunning(context: RawCheckContext): boolean {
  return context.__typename === "CheckRun" ? context.status !== "COMPLETED" : context.state === "PENDING" || context.state === "EXPECTED";
}

/** @param context A finished check that isn't CodeRabbit's. @returns Whether it ended in anything but a pass. */
function hasFailed(context: RawCheckContext): boolean {
  return context.__typename === "CheckRun" ? context.status === "COMPLETED" && !PASSING.has(context.conclusion ?? "") : !isRunning(context) && !PASSING.has(context.state);
}

/**
 * @param rollup GitHub's rollup of a pull request's checks, or null when it has none.
 * @returns How its checks stand without CodeRabbit's and without runs a newer run replaced: GitHub's own state, except
 *   that a failure only those caused becomes pending, while another check still runs, or a success. When the checks
 *   can't all be seen, there being too many or the pull request stored without them, GitHub's state stands.
 */
export function checksState(rollup: RawCheckRollup | null | undefined): RollupState | null {
  if (!rollup) return null;
  if (rollup.state !== "FAILURE" && rollup.state !== "ERROR") return rollup.state;
  if (!rollup.contexts || rollup.contexts.pageInfo.hasNextPage) return rollup.state;
  const contexts = rollup.contexts.nodes.filter((context): context is RawCheckContext => context !== null);
  const runs = contexts.filter((context): context is RawCheckRun => context.__typename === "CheckRun");
  const counted = contexts.filter((context) => !isCodeRabbit(context) && !(context.__typename === "CheckRun" && isReplaced(context, runs)));
  if (counted.some((context) => hasFailed(context))) return rollup.state;
  return counted.some((context) => isRunning(context)) ? "PENDING" : "SUCCESS";
}

/** @param rollup GitHub's rollup of a pull request's checks. @returns Whether a check other than CodeRabbit's failed. */
export function checksFailed(rollup: RawCheckRollup | null | undefined): boolean {
  const state = checksState(rollup);
  return state === "FAILURE" || state === "ERROR";
}
