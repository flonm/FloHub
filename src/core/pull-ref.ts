export interface RepoRef {
  owner: string;
  repo: string;
}

export interface PullRef extends RepoRef {
  number: number;
}

const PULL_PATH = /^\/([^/]+)\/([^/]+)\/pull\/(\d+)(?:\/|$)/u;
const PULL_TAB = /^\/[^/]+\/[^/]+\/pull\/\d+\/([^/]+)/u;
const TABS = new Set(["files", "changes", "commits", "checks"]);

/**
 * Reads the pull request a github.com URL points at, on any of its tabs.
 * @param href The page URL.
 * @returns The pull request, or null for any other page.
 */
export function parsePullRef(href: string): PullRef | null {
  const url = new URL(href);
  if (url.hostname !== "github.com") return null;
  const match = PULL_PATH.exec(url.pathname);
  if (!match) return null;
  const [, owner, repo, number] = match as unknown as [string, string, string, string];
  return { owner, repo, number: Number(number) };
}

/** A repository's releases page: the list, or one release by its tag. */
export interface ReleaseRef extends RepoRef {
  /** The release's tag on its own page; null on the list, whose newest release comes first. */
  tag: string | null;
}

const RELEASES_PATH = /^\/([^/]+)\/([^/]+)\/releases(?:\/tag\/(.+?))?\/?$/u;

/**
 * Reads the releases page a github.com URL points at.
 * @param href The page URL.
 * @returns The repository and, on a release's own page, its tag; null for any other page, the latest release's
 *   redirect, the new-release form and a later page of the list, whose first release isn't the newest, among them.
 */
export function parseReleaseRef(href: string): ReleaseRef | null {
  const url = new URL(href);
  if (url.hostname !== "github.com") return null;
  const match = RELEASES_PATH.exec(url.pathname);
  if (!match) return null;
  const [, owner, repo, raw] = match as unknown as [string, string, string, string | undefined];
  if (raw === undefined) return Number(url.searchParams.get("page") ?? "1") > 1 ? null : { owner, repo, tag: null };
  const tag = releaseTagOf(url.pathname);
  return tag === null ? null : { owner, repo, tag };
}

/**
 * @param path The path of a release's page or of a link to it.
 * @returns The release's tag, slashes in it kept; null for any other path, one that doesn't decode among them, and
 *   for a draft, whose page GitHub names untagged-<hash> until it is published.
 */
export function releaseTagOf(path: string): string | null {
  const raw = /\/releases\/tag\/(.+?)\/?$/u.exec(path)?.[1];
  if (raw === undefined) return null;
  try {
    const tag = decodeURIComponent(raw);
    return tag.startsWith("untagged-") ? null : tag;
  } catch {
    return null;
  }
}

const PULLS_PATH = /^\/([^/]+)\/([^/]+)\/pulls(?:\/|$)/u;

/**
 * Reads the repository whose list of pull requests a github.com URL shows, on any of the sidebar's lists.
 * @param href The page URL.
 * @returns The repository, or null for any other page.
 */
export function parseRepoPullsRef(href: string): RepoRef | null {
  const url = new URL(href);
  if (url.hostname !== "github.com") return null;
  const match = PULLS_PATH.exec(url.pathname);
  if (!match) return null;
  const [, owner, repo] = match as unknown as [string, string, string];
  return { owner, repo };
}

/**
 * @param ref The pull request.
 * @returns A stable key for comparing two references.
 */
export function pullKey(ref: PullRef): string {
  return `${ref.owner}/${ref.repo}#${ref.number}`;
}

/**
 * @param ref The pull request.
 * @returns What a roll that belongs to it is seeded with: the same however the address spells the owner and the
 *   repository, which GitHub takes in any case, so changing the case can't roll a pull request's cows again.
 */
export function pullSeed(ref: PullRef): string {
  return pullKey({ ...ref, owner: ref.owner.toLowerCase(), repo: ref.repo.toLowerCase() });
}

const WHOLE_FILES_TAB = /^\/[^/]+\/[^/]+\/pull\/\d+\/(files|changes)\/?$/u;

/**
 * @param pathname A page's path.
 * @returns Whether it's the Files changed tab of the whole pull request, not of one commit or a range of them
 * (`/files/<a>..<b>`, `/changes/<sha>`), which show other lines.
 */
export function isWholeFilesTab(pathname: string): boolean {
  return WHOLE_FILES_TAB.test(pathname);
}

/**
 * @param pathname A pull request page's path.
 * @returns The tab segment to carry over to another pull request, like "/files", or "" for the Conversation tab.
 */
export function pullTab(pathname: string): string {
  const tab = PULL_TAB.exec(pathname)?.[1];
  return tab && TABS.has(tab) ? `/${tab}` : "";
}
