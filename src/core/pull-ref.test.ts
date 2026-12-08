import { describe, expect, test } from "bun:test";
import { isWholeFilesTab, parsePullRef, parseReleaseRef, parseRepoPullsRef, pullSeed, pullTab, releaseTagOf } from "./pull-ref";

describe("parsePullRef", () => {
  test.each([
    "https://github.com/octo-org/octo-repo/pull/7383",
    "https://github.com/octo-org/octo-repo/pull/7383/files",
    "https://github.com/octo-org/octo-repo/pull/7383/changes#diff-abc",
    "https://github.com/octo-org/octo-repo/pull/7383/commits/1c797eb?w=1",
  ])("reads %s", (href) => {
    expect(parsePullRef(href)).toEqual({ owner: "octo-org", repo: "octo-repo", number: 7383 });
  });

  test.each([
    "https://github.com/octo-org/octo-repo/pulls",
    "https://github.com/octo-org/octo-repo/issues/7383",
    "https://github.com/octo-org/octo-repo/pull/new/feature",
    "https://gist.github.com/octo-org/octo-repo/pull/7383",
  ])("ignores %s", (href) => {
    expect(parsePullRef(href)).toBeNull();
  });
});

describe("parseRepoPullsRef", () => {
  test.each([
    "https://github.com/octo-org/octo-repo/pulls",
    "https://github.com/octo-org/octo-repo/pulls/",
    "https://github.com/octo-org/octo-repo/pulls?q=is%3Apr+state%3Aclosed",
    "https://github.com/octo-org/octo-repo/pulls/review-requested/mona#flohub=your-turn",
  ])("reads %s", (href) => {
    expect(parseRepoPullsRef(href)).toEqual({ owner: "octo-org", repo: "octo-repo" });
  });

  test.each([
    "https://github.com/pulls",
    "https://github.com/octo-org/octo-repo/pull/7383",
    "https://github.com/octo-org/octo-repo/pullsx",
    "https://gist.github.com/octo-org/octo-repo/pulls",
  ])("ignores %s", (href) => {
    expect(parseRepoPullsRef(href)).toBeNull();
  });
});

describe("pullTab", () => {
  test.each([
    ["/octo-org/octo-repo/pull/7383", ""],
    ["/octo-org/octo-repo/pull/7383/files", "/files"],
    ["/octo-org/octo-repo/pull/7383/files/1c797eb..db9a33d", "/files"],
    ["/octo-org/octo-repo/pull/7383/changes", "/changes"],
    ["/octo-org/octo-repo/pull/7383/commits/1c797eb", "/commits"],
    ["/octo-org/octo-repo/pull/7383/checks", "/checks"],
    ["/octo-org/octo-repo/pull/7383/unknown", ""],
  ])("%s → %s", (pathname, tab) => {
    expect(pullTab(pathname)).toBe(tab);
  });
});

describe("isWholeFilesTab", () => {
  test.each([
    ["/o/r/pull/1/files", true],
    ["/o/r/pull/1/changes/", true],
    ["/o/r/pull/1/files/abc123..def456", false],
    ["/o/r/pull/1/changes/abc123", false],
    ["/o/r/pull/1/commits", false],
    ["/o/r/pull/1", false],
  ])("%s → %p", (pathname, expected) => {
    expect(isWholeFilesTab(pathname)).toBe(expected);
  });
});

describe("parseReleaseRef", () => {
  test.each<[string, ReturnType<typeof parseReleaseRef>]>([
    ["https://github.com/o/r/releases", { owner: "o", repo: "r", tag: null }],
    ["https://github.com/o/r/releases/", { owner: "o", repo: "r", tag: null }],
    ["https://github.com/o/r/releases?page=1", { owner: "o", repo: "r", tag: null }],
    ["https://github.com/o/r/releases?page=2", null],
    ["https://github.com/o/r/releases/tag/web/v1.2.0", { owner: "o", repo: "r", tag: "web/v1.2.0" }],
    ["https://github.com/o/r/releases/tag/v2.0.0/", { owner: "o", repo: "r", tag: "v2.0.0" }],
    ["https://github.com/o/r/releases/tag/50%", null],
    ["https://github.com/o/r/releases/tag/untagged-1a2b3c", null],
    ["https://github.com/o/r/releases/tag/v2.0.0", { owner: "o", repo: "r", tag: "v2.0.0" }],
    ["https://github.com/o/r/releases/tag/app%402.0.0", { owner: "o", repo: "r", tag: "app@2.0.0" }],
    ["https://github.com/o/r/releases/latest", null],
    ["https://github.com/o/r/releases/new", null],
    ["https://github.com/o/r/releases/edit/v2.0.0", null],
    ["https://github.com/o/r/pull/1", null],
    ["https://gist.github.com/o/r/releases", null],
  ])("%p reads as %p", (href, ref) => {
    expect(parseReleaseRef(href)).toEqual(ref);
  });
});

describe("releaseTagOf", () => {
  test.each<[string, string, string | null]>([
    ["a tag", "/o/r/releases/tag/v2.0.0", "v2.0.0"],
    ["a tag with a slash", "/o/r/releases/tag/web/v1", "web/v1"],
    ["an encoded tag", "/o/r/releases/tag/app%402.0.0", "app@2.0.0"],
    ["one that doesn't decode", "/o/r/releases/tag/50%", null],
    ["a draft", "/o/r/releases/tag/untagged-1a2b3c", null],
    ["no tag", "/o/r/releases", null],
  ])("%s", (_name, path, tag) => {
    expect(releaseTagOf(path)).toBe(tag);
  });
});

describe("the seed of a pull request's rolls", () => {
  test("is the same however the address spells the owner and the repository", () => {
    expect(pullSeed({ owner: "Octo-Org", repo: "API", number: 344 })).toBe(pullSeed({ owner: "octo-org", repo: "api", number: 344 }));
  });

  test("differs for another pull request", () => {
    expect(pullSeed({ owner: "octo-org", repo: "api", number: 344 })).not.toBe(pullSeed({ owner: "octo-org", repo: "api", number: 345 }));
  });
});
