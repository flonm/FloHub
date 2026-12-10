/**
 * GitHub folds a file away in its diff when Linguist calls it generated: marked `linguist-generated` in
 * `.gitattributes`, or a lock file, a minified script and the like. Its GraphQL API says so for each entry of a tree,
 * so FloHub asks it about the directories of the changed files and folds the same files.
 */

/** A changed file of a version, as far as finding out whether it is generated goes. */
export interface ChangedPath {
  filename: string;
  /** GitHub's status of the file, like "added" or "removed". */
  status: string;
}

/** One directory to ask GitHub about, at the commit that has the files in it. */
export interface TreeLookup {
  /** The `<commit>:<directory>` expression GitHub's `object` field takes; the root is `<commit>:`. */
  expression: string;
  /** The changed files in that directory there, by their full paths. */
  paths: string[];
}

/** One tree's entries as GitHub's GraphQL API gives them, or null for a directory it doesn't have. */
export type RawTree = { entries: { path: string; isGenerated: boolean }[] } | null;

/** @param path A file's path. @returns Its directory, "" for the root. */
function directoryOf(path: string): string {
  const slash = path.lastIndexOf("/");
  return slash === -1 ? "" : path.slice(0, slash);
}

/**
 * @param files The version's changed files.
 * @param head The version's commit, which has every file but the removed ones.
 * @param mergeBase The commit the version is diffed against, which still has the removed files.
 * @returns One lookup for each directory with changed files, at the commit that has them.
 */
export function treeLookups(files: readonly ChangedPath[], head: string, mergeBase: string): TreeLookup[] {
  const lookups = new Map<string, TreeLookup>();
  for (const file of files) {
    const expression = `${file.status === "removed" ? mergeBase : head}:${directoryOf(file.filename)}`;
    const lookup = lookups.get(expression) ?? { expression, paths: [] };
    lookup.paths.push(file.filename);
    lookups.set(expression, lookup);
  }
  return [...lookups.values()];
}

/**
 * @param lookups The directories asked about.
 * @param trees GitHub's answer for each, in the same order.
 * @returns The changed files GitHub calls generated.
 */
export function generatedPaths(lookups: readonly TreeLookup[], trees: readonly RawTree[]): string[] {
  return lookups.flatMap((lookup, index) => {
    const generated = new Set(trees[index]?.entries.filter((entry) => entry.isGenerated).map((entry) => entry.path));
    return lookup.paths.filter((path) => generated.has(path));
  });
}

/** What a version's patch says about generated files, as far as the diff of two versions needs it. */
export interface GeneratedIn {
  files: readonly { filename: string }[];
  generated?: readonly string[];
}

/**
 * @param file A file of the diff, by its path and its path in the older version when it was renamed.
 * @param newer The newer version's patch.
 * @param older The older version's patch, or null when the newer one shows against the base branch.
 * @returns Whether GitHub calls the file generated: as the newer version says, if it touches the file, else as the
 *   older one does, for a change the newer version undid.
 */
export function isGeneratedFile(file: { path: string; oldPath: string | null }, newer: GeneratedIn, older: GeneratedIn | null): boolean {
  if (newer.files.some((each) => each.filename === file.path)) return newer.generated?.includes(file.path) ?? false;
  const path = file.oldPath ?? file.path;
  return older?.generated?.includes(path) ?? false;
}
