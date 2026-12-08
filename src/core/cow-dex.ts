import { type CowShow, isRetired, isShow, MOMENT_NAMES, rarityOf, showLabel, TRICK_NAMES } from "./cow";
import { APPROVAL_NAMES, CONFLICT_NAMES, HAUL_NAMES, type Rarity } from "./cow-families";

/** The cow collection, in sync storage. */
export const DEX_KEY = "cowDex";

/**
 * The cow collection: how often the viewer witnessed each show, and how many merges they watched, which the merge cow
 * remembers.
 */
export interface CowDex {
  seen: Partial<Record<CowShow, number>>;
  merges: number;
}

/** How the merge cow looks after all the merges she saw with the viewer. */
export type CowRank = "calf" | "bell" | "beard";

/** How many merges earn her a gold bell, and a beard on top. */
export const BELL_MERGES = 100;
export const BEARD_MERGES = 500;

/**
 * @param stored What sync storage holds under {@link DEX_KEY}.
 * @returns The collection it holds; an empty one for anything else, and without shows a later version dropped.
 */
export function dexFrom(stored: unknown): CowDex {
  const record = typeof stored === "object" && stored !== null ? (stored as Record<string, unknown>) : {};
  const seen: CowDex["seen"] = {};
  const storedSeen = typeof record.seen === "object" && record.seen !== null ? (record.seen as Record<string, unknown>) : {};
  for (const [name, count] of Object.entries(storedSeen)) {
    if (isShow(name) && typeof count === "number" && count > 0) seen[name] = Math.floor(count);
  }
  const merges = typeof record.merges === "number" && record.merges > 0 ? Math.floor(record.merges) : 0;
  return { seen, merges };
}

/**
 * @param dex The collection.
 * @param show The show the viewer just witnessed.
 * @param merge Whether it celebrated a merge, which the merge cow counts.
 * @returns The collection with the show counted.
 */
export function witness(dex: CowDex, show: CowShow, merge: boolean): CowDex {
  return { seen: { ...dex.seen, [show]: (dex.seen[show] ?? 0) + 1 }, merges: dex.merges + (merge ? 1 : 0) };
}

/**
 * @param show A show the viewer just witnessed.
 * @param count How often they have seen it now, this time included.
 * @returns Whether it is a mythic cow they found for the first time, which a toast announces.
 */
export function firstMythic(show: CowShow, count: number): boolean {
  return count === 1 && rarityOf(show) === "mythic";
}

/** @param merges How many merges the viewer watched. @returns How the merge cow looks for it. */
export function rankOf(merges: number): CowRank {
  if (merges >= BEARD_MERGES) return "beard";
  return merges >= BELL_MERGES ? "bell" : "calf";
}

/** @returns The cow collection. */
export async function readDex(): Promise<CowDex> {
  const stored = await chrome.storage.sync.get(DEX_KEY);
  return dexFrom(stored[DEX_KEY]);
}

/** The last count under way, which the next waits for, so two counted together don't overwrite each other. */
let recording: Promise<null> = Promise.resolve(null);

/**
 * Counts a show in the collection, in every browser the profile syncs to. Counts made on this page go one after the
 * other; another tab counting at the very same moment may still win over this one.
 * @param show The show the viewer witnessed.
 * @param merge Whether it celebrated a merge.
 * @returns The collection with it counted.
 */
export async function recordShow(show: CowShow, merge: boolean): Promise<CowDex> {
  const before = recording;
  const { promise, resolve: done } = Promise.withResolvers<null>();
  recording = promise;
  try {
    await before;
    const dex = witness(await readDex(), show, merge);
    await chrome.storage.sync.set({ [DEX_KEY]: dex });
    return dex;
  } finally {
    done(null);
  }
}

/** One card in the cow collection. */
export interface DexCard {
  name: CowShow;
  /** Its name, or null while the viewer hasn't found it. */
  label: string | null;
  count: number;
  /** How hard it is to find. Once found, a rare card shines, and a legendary one shimmers like foil under the pointer. */
  rarity: Rarity;
}

/** One page of the collection: the merge tricks, the moments, or one family of collectible cows. */
export interface DexPage {
  title: string;
  /** Its cards, without the mythic ones not found yet. */
  cards: DexCard[];
  found: number;
  /** Whether a mythic card on it is still hidden, which the page hints at without saying how many. */
  hidden: boolean;
}

/**
 * @param dex The collection.
 * @returns Its pages, every card in place, the ones not found yet without a name, so the viewer knows how many are
 *   left but not what they are. A mythic card not found yet isn't there at all; the page only says something is
 *   hidden on it. A retired moment's card stays only for those who found it.
 */
export function dexPages(dex: CowDex): DexPage[] {
  const card = (name: CowShow): DexCard => {
    const count = dex.seen[name] ?? 0;
    return { name, label: count > 0 ? showLabel(name) : null, count, rarity: rarityOf(name) };
  };
  const page = (title: string, names: readonly CowShow[]): DexPage => {
    // A retired card stays only for those who found it, and isn't hinted at: it can't be found any more.
    const all = names.filter((name) => !isRetired(name) || (dex.seen[name] ?? 0) > 0).map((name) => card(name));
    const cards = all.filter((entry) => entry.rarity !== "mythic" || entry.count > 0);
    return { title, cards, found: cards.filter((entry) => entry.count > 0).length, hidden: cards.length < all.length };
  };
  return [
    page("Merge tricks", TRICK_NAMES),
    page("Moments", MOMENT_NAMES),
    page("Approvals", APPROVAL_NAMES),
    page("Merge conflicts", CONFLICT_NAMES),
    page("Heavy lifting", HAUL_NAMES),
  ];
}
