import { describe, expect, test } from "bun:test";
import { checksFailed, checksState, type RawCheckContext, type RawCheckRollup } from "./checks";

/** @returns A finished or running check run from an app. */
function run(app: string, conclusion: string | null): RawCheckContext {
  return { __typename: "CheckRun", status: conclusion === null ? "IN_PROGRESS" : "COMPLETED", conclusion, checkSuite: { app: { slug: app } } };
}

/** @returns A commit status. */
function commitStatus(context: string, state: string): RawCheckContext {
  return { __typename: "StatusContext", context, state };
}

/** @returns GitHub's rollup of the given checks, with all of them seen unless `more` says some were left out. */
function rollup(state: RawCheckRollup["state"], nodes: (RawCheckContext | null)[], more = false): RawCheckRollup {
  return { state, contexts: { pageInfo: { hasNextPage: more }, nodes } };
}

const RABBIT_FAILED = run("coderabbitai", "FAILURE");
const RABBIT_FINISHED = run("coderabbitai", "SUCCESS");
const CI_PASSED = run("github-actions", "SUCCESS");

describe("checks without CodeRabbit's", () => {
  test("a failure only CodeRabbit's check run caused is no failure", () => {
    const checks = rollup("FAILURE", [CI_PASSED, run("github-actions", "SKIPPED"), run("github-advanced-security", "NEUTRAL"), RABBIT_FAILED, RABBIT_FINISHED]);
    expect(checksState(checks)).toBe("SUCCESS");
    expect(checksFailed(checks)).toBe(false);
  });

  test("a check of the pull request's own that failed beside CodeRabbit's still fails it", () => {
    expect(checksFailed(rollup("FAILURE", [RABBIT_FAILED, run("github-actions", "FAILURE")]))).toBe(true);
  });

  test("with CodeRabbit's failed and another check still running, the checks are running", () => {
    expect(checksState(rollup("FAILURE", [RABBIT_FAILED, CI_PASSED, run("github-actions", null)]))).toBe("PENDING");
  });

  test.each(["CANCELLED", "TIMED_OUT", "ACTION_REQUIRED", "STARTUP_FAILURE", "STALE"])(
    "a check of the pull request's own that ended %p still fails it, as GitHub said",
    (conclusion) => {
      expect(checksState(rollup("FAILURE", [RABBIT_FAILED, run("github-actions", conclusion)]))).toBe("FAILURE");
    },
  );

  test("a CodeRabbit commit status counts no more than its check runs", () => {
    expect(checksState(rollup("ERROR", [CI_PASSED, commitStatus("CodeRabbit", "FAILURE")]))).toBe("SUCCESS");
  });

  test("a failed commit status of another tool still fails it", () => {
    expect(checksState(rollup("ERROR", [RABBIT_FAILED, commitStatus("ci/build", "ERROR")]))).toBe("ERROR");
  });

  test("when GitHub left some checks out, its own state stands, since one of those may have failed", () => {
    expect(checksState(rollup("FAILURE", [RABBIT_FAILED, CI_PASSED], true))).toBe("FAILURE");
  });

  test("a pull request stored before FloHub asked for each check keeps GitHub's state", () => {
    expect(checksState({ state: "FAILURE" })).toBe("FAILURE");
  });

  test.each(["SUCCESS", "PENDING", "EXPECTED"] as const)("GitHub's %p stands as it is", (state) => {
    expect(checksState(rollup(state, [RABBIT_FAILED]))).toBe(state);
  });

  test("a check GitHub couldn't name is skipped, not counted", () => {
    expect(checksState(rollup("FAILURE", [null, RABBIT_FAILED, CI_PASSED]))).toBe("SUCCESS");
  });

  test("a pull request without checks has no state", () => {
    expect(checksState(null)).toBeNull();
    expect(checksFailed(null)).toBe(false);
  });
});
