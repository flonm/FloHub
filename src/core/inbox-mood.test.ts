import { describe, expect, test } from "bun:test";
import { type InboxGroup, type InboxPull, SECTION_CATEGORIES } from "./inbox";
import { FULL, fullness, REVIEW_CATEGORIES, sunny } from "./inbox-mood";

/** @param fields What sets the pull request apart. @returns An open pull request in the viewer's inbox. */
function pull(fields: Partial<InboxPull>): InboxPull {
  return {
    number: 1,
    title: "feat: a thing",
    url: "https://github.com/octo-org/api/pull/1",
    tone: "accent",
    label: "Needs review",
    author: "viewer",
    avatarUrl: null,
    position: null,
    lastActivity: "2026-12-01T10:00:00Z",
    resolvedThreads: 0,
    totalThreads: 0,
    rerequested: false,
    ...fields,
  };
}

/** @param pulls Pull requests. @returns Them, as one group of the viewer's. */
function mine(...pulls: InboxPull[]): InboxGroup[] {
  return [{ key: "octo-org/api#1", repo: "octo-org/api", stackNumber: null, stackSize: 1, pulls }];
}

describe("the hungry cow's meter", () => {
  test.each([
    ["nothing waits: full", 0, FULL],
    ["one review: a pip less", 1, 4],
    ["five reviews", 5, 2],
    ["ten reviews: empty", 10, 0],
    ["twenty-five reviews: still empty, never below", 25, 0],
  ])("%s", (_name, waiting, expected) => {
    expect(fullness(waiting)).toBe(expected);
  });
});

test("the hungry cow eats the reviews of the viewer's turn, not their own pull requests", () => {
  expect(SECTION_CATEGORIES.you.filter((category) => REVIEW_CATEGORIES.includes(category))).toEqual([...REVIEW_CATEGORIES]);
  expect(REVIEW_CATEGORIES).not.toContainAnyValues(["fix", "ask", "merge"]);
});

describe("the weather over the inbox", () => {
  const failing = pull({ tone: "danger", label: "Checks failed" });
  const failingBehindConflict = pull({ tone: "danger", label: "Merge conflict", turn: { whose: "you", reasons: [{ code: "conflict" }, { code: "checks-failed" }] } });
  test.each([
    ["no pull requests of their own: no sun", [], false],
    ["every one of theirs passes: sunny", mine(pull({}), pull({ label: "Ready to merge" })), true],
    ["one has failing checks: no sun", mine(pull({}), failing), false],
    ["failing checks behind a conflict: no sun", mine(failingBehindConflict), false],
    ["a stack layer by someone else fails: still sunny", mine(pull({}), pull({ author: "someone", label: "Checks failed" })), true],
    ["only someone else's layers: no sun", mine(pull({ author: "someone" })), false],
  ] as const)("%s", (_name, groups, expected) => {
    expect(sunny({ viewer: "viewer", mine: [...groups] })).toBe(expected);
  });
});
