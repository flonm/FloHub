/** GitHub's state of all of a pull request's checks together. */
export type RollupState = "ERROR" | "EXPECTED" | "FAILURE" | "PENDING" | "SUCCESS";

/** One check in GitHub's rollup: a check run from an app, or a commit status. */
export type RawCheckContext =
  | { __typename: "CheckRun"; status: string; conclusion: string | null; checkSuite: { app: { slug: string } | null } | null }
  | { __typename: "StatusContext"; context: string; state: string };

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
 * @returns How its checks stand without CodeRabbit's: GitHub's own state, except that a failure only CodeRabbit's
 *   check runs caused becomes pending, while another check still runs, or a success. When the checks can't all be
 *   seen, there being too many or the pull request stored without them, GitHub's state stands.
 */
export function checksState(rollup: RawCheckRollup | null | undefined): RollupState | null {
  if (!rollup) return null;
  if (rollup.state !== "FAILURE" && rollup.state !== "ERROR") return rollup.state;
  if (!rollup.contexts || rollup.contexts.pageInfo.hasNextPage) return rollup.state;
  const counted = rollup.contexts.nodes.filter((context): context is RawCheckContext => context !== null && !isCodeRabbit(context));
  if (counted.some((context) => hasFailed(context))) return rollup.state;
  return counted.some((context) => isRunning(context)) ? "PENDING" : "SUCCESS";
}

/** @param rollup GitHub's rollup of a pull request's checks. @returns Whether a check other than CodeRabbit's failed. */
export function checksFailed(rollup: RawCheckRollup | null | undefined): boolean {
  const state = checksState(rollup);
  return state === "FAILURE" || state === "ERROR";
}
