import { describe, expect, test } from "bun:test";
import { checksFailed, checksState, type RawCheckContext, type RawCheckRollup, type RawCheckRun, sameJob } from "./checks";

/** @returns A finished or running check run from an app. */
function run(app: string, conclusion: string | null): RawCheckRun {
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

/** @returns A check run of one name, started at the given minute. */
function named(name: string, minute: number, conclusion: string | null, app = "github-actions"): RawCheckContext {
  return { ...run(app, conclusion), name, startedAt: `2026-01-01T10:${String(minute).padStart(2, "0")}:00Z` };
}

describe("runs a newer run replaced", () => {
  test("a run cancelled when a newer run of the same check started doesn't fail the pull request", () => {
    const checks = rollup("FAILURE", [named("title-check", 1, "CANCELLED"), named("title-check", 2, "CANCELLED"), named("title-check", 3, "SUCCESS"), CI_PASSED]);
    expect(checksState(checks)).toBe("SUCCESS");
  });

  test("while the newer run is still going, the checks are running", () => {
    expect(checksState(rollup("FAILURE", [named("title-check", 1, "CANCELLED"), named("title-check", 2, null)]))).toBe("PENDING");
  });

  test("a cancelled run nothing replaced still fails it", () => {
    expect(checksState(rollup("FAILURE", [named("title-check", 1, "SUCCESS"), named("title-check", 2, "CANCELLED")]))).toBe("FAILURE");
  });

  test("another app's run of the same name doesn't replace a cancelled one", () => {
    expect(checksState(rollup("FAILURE", [named("setup", 1, "CANCELLED"), named("setup", 2, "SUCCESS", "another-ci")]))).toBe("FAILURE");
  });

  test("a run that failed and ran again counts no more, as a title check after the title was fixed", () => {
    expect(checksState(rollup("FAILURE", [named("title-check", 1, "FAILURE"), named("title-check", 2, "SUCCESS"), CI_PASSED]))).toBe("SUCCESS");
  });

  test("a failed run whose newer run is still going leaves the checks running", () => {
    expect(checksState(rollup("FAILURE", [named("title-check", 1, "FAILURE"), named("title-check", 2, null)]))).toBe("PENDING");
  });

  test("a newer run that failed again still fails it", () => {
    expect(checksState(rollup("FAILURE", [named("title-check", 1, "FAILURE"), named("title-check", 2, "FAILURE")]))).toBe("FAILURE");
  });

  test("another leg of a matrix doesn't replace a failed one", () => {
    expect(checksState(rollup("FAILURE", [named("build (linux)", 1, "FAILURE"), named("build (mac)", 2, "SUCCESS")]))).toBe("FAILURE");
  });

  test("another app's run of the same name doesn't replace a failed one", () => {
    expect(checksState(rollup("FAILURE", [named("setup", 1, "FAILURE"), named("setup", 2, "SUCCESS", "another-ci")]))).toBe("FAILURE");
  });

  test("a cancelled run stored without its name or start counts as GitHub said", () => {
    expect(checksState(rollup("FAILURE", [run("github-actions", "CANCELLED"), named("title-check", 2, "SUCCESS")]))).toBe("FAILURE");
  });

  test("CodeRabbit's failure and a replaced run together still leave the pull request's own checks passed", () => {
    expect(checksState(rollup("FAILURE", [RABBIT_FAILED, named("release-notes", 1, "CANCELLED"), named("release-notes", 2, "SUCCESS")]))).toBe("SUCCESS");
  });
});

describe("which newer run is the same job", () => {
  test.each([
    ["build", "build", true],
    ["build (linux)", "build", true],
    ["deploy / staging", "deploy", true],
    ["analyze (typescript)", `analyze (\${{ matrix.language }})`, true],
    ["test (linux, 22)", `test (\${{ matrix.os }}, \${{ matrix.node }})`, true],
    ["build-docs", "build", false],
    ["analyze", `analyze (\${{ matrix.language }})`, false],
    ["lint", `analyze (\${{ matrix.language }})`, false],
  ])("%p replaces %p: %p", (later, name, same) => {
    expect(sameJob(later, name)).toBe(same);
  });

  test("a matrix job cancelled before it expanded is replaced by the newer run of it", () => {
    expect(checksState(rollup("FAILURE", [named(`analyze (\${{ matrix.language }})`, 1, "CANCELLED"), named("analyze (typescript)", 2, "SUCCESS")]))).toBe("SUCCESS");
  });
});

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
