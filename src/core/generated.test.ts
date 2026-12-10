import { describe, expect, test } from "bun:test";
import { generatedPaths, isGeneratedFile, treeLookups } from "./generated";

describe("asking GitHub which changed files are generated", () => {
  test("asks once for each directory, the root included, at the version's commit", () => {
    const lookups = treeLookups(
      [
        { filename: "bun.lock", status: "modified" },
        { filename: "src/schema/user.gen.ts", status: "added" },
        { filename: "src/schema/team.gen.ts", status: "modified" },
        { filename: "src/app.ts", status: "modified" },
      ],
      "head1",
      "base1",
    );
    expect(lookups).toEqual([
      { expression: "head1:", paths: ["bun.lock"] },
      { expression: "head1:src/schema", paths: ["src/schema/user.gen.ts", "src/schema/team.gen.ts"] },
      { expression: "head1:src", paths: ["src/app.ts"] },
    ]);
  });

  test("asks about a removed file at the commit the version is diffed against, which still has it", () => {
    const lookups = treeLookups(
      [
        { filename: "src/schema/old.gen.ts", status: "removed" },
        { filename: "src/schema/new.gen.ts", status: "added" },
      ],
      "head1",
      "base1",
    );
    expect(lookups.map((lookup) => lookup.expression)).toEqual(["base1:src/schema", "head1:src/schema"]);
  });

  test("of each directory's entries, keeps the changed files GitHub calls generated", () => {
    const lookups = [
      { expression: "head1:", paths: ["bun.lock", "README.md"] },
      { expression: "head1:src/schema", paths: ["src/schema/user.gen.ts"] },
    ];
    const trees = [
      { entries: [{ path: "bun.lock", isGenerated: true }, { path: "README.md", isGenerated: false }, { path: "package-lock.json", isGenerated: true }] },
      { entries: [{ path: "src/schema/user.gen.ts", isGenerated: true }] },
    ];
    expect(generatedPaths(lookups, trees)).toEqual(["bun.lock", "src/schema/user.gen.ts"]);
  });

  test("a directory GitHub doesn't have counts no file as generated", () => {
    expect(generatedPaths([{ expression: "head1:gone", paths: ["gone/a.ts"] }], [null])).toEqual([]);
  });
});

describe("whether a file of the diff is generated", () => {
  const newer = { files: [{ filename: "bun.lock" }, { filename: "src/app.ts" }], generated: ["bun.lock"] };

  test("a file the newer version touches is as the newer version says", () => {
    expect(isGeneratedFile({ path: "bun.lock", oldPath: null }, newer, null)).toBe(true);
    expect(isGeneratedFile({ path: "src/app.ts", oldPath: null }, newer, null)).toBe(false);
  });

  test("the newer version's word wins over the older one's, as when .gitattributes stops marking a file", () => {
    const older = { files: [{ filename: "src/app.ts" }], generated: ["src/app.ts"] };
    expect(isGeneratedFile({ path: "src/app.ts", oldPath: null }, newer, older)).toBe(false);
  });

  test("a file only the older version touched is as the older version says, by its path there", () => {
    const older = { files: [{ filename: "src/schema/old.gen.ts" }], generated: ["src/schema/old.gen.ts"] };
    expect(isGeneratedFile({ path: "src/schema/new.gen.ts", oldPath: "src/schema/old.gen.ts" }, newer, older)).toBe(true);
  });

  test("a patch stored without GitHub's word folds nothing", () => {
    expect(isGeneratedFile({ path: "bun.lock", oldPath: null }, { files: [{ filename: "bun.lock" }] }, null)).toBe(false);
  });
});
