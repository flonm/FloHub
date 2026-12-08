/** Whether fun mode is on, in sync storage; left out, it is on. */
export const FUN_KEY = "funMode";

/**
 * @param stored What sync storage holds under {@link FUN_KEY}.
 * @returns Whether fun mode is on: anything but an explicit false, so a fresh install starts with it.
 */
export function funFrom(stored: unknown): boolean {
  return stored !== false;
}

/** @returns Whether fun mode is on. */
export async function readFun(): Promise<boolean> {
  const stored = await chrome.storage.sync.get(FUN_KEY);
  return funFrom(stored[FUN_KEY]);
}

/** @param on Whether fun mode should be on, in every browser the profile syncs to. */
export async function writeFun(on: boolean): Promise<void> {
  await chrome.storage.sync.set({ [FUN_KEY]: on });
}

/** What a success toast adds in fun mode. The cow has the first word because the cow always has the first word. */
export const CHEERS = [
  "Moo.",
  "The merge cow approves.",
  "+10 developer aura.",
  "A senior engineer somewhere just nodded.",
  "Your future self sends a fruit basket.",
  "The linter shed a single tear of joy.",
  "Come on Team FloHub, take it to the fridge!",
  "Bigger, faster, and stronger too.",
  "If it breaks prod, it's gonna hurt!",
  "Back in my day we merged by hand, uphill, both ways.",
  "Another golden one for the pile.",
  "Huh!",
  "Achievement unlocked: Did A Thing.",
  "Somewhere, a stand-up meeting got shorter.",
  "🎉",
] as const;

/**
 * @param text A success toast's message.
 * @param roll A number in [0, 1), like `Math.random()`, that picks the cheer.
 * @returns The message with a cheer after it.
 */
export function withCheer(text: string, roll: number): string {
  return `${text} ${pickByRoll(CHEERS, roll)}`;
}

/**
 * @param list What to pick from.
 * @param roll A number in [0, 1), like `Math.random()`; one outside that range picks the first or the last.
 * @returns The item the roll lands on.
 */
export function pickByRoll<T>(list: readonly [T, ...T[]], roll: number): T {
  return list[Math.min(list.length - 1, Math.max(0, Math.floor(roll * list.length)))] ?? list[0];
}

/**
 * A roll that belongs to something, such as a pull request and the topic a cow comes for it about: the same seed rolls
 * the same number every time, so reloading the page brings the same cow, and different seeds spread evenly over [0, 1),
 * so each cow still comes as often as her rarity says, counted over pull requests.
 * @param seed What the roll belongs to.
 * @returns A number in [0, 1), like `Math.random()`.
 */
export function rollFor(seed: string): number {
  /* oxlint-disable no-bitwise -- a hash is made of bitwise steps: FNV-1a, then MurmurHash3's finaliser, so seeds that differ in their last letter land far apart. */
  let hash = 0x81_1C_9D_C5;
  for (const char of seed) hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 0x01_00_01_93);
  hash = Math.imul(hash ^ (hash >>> 16), 0x85_EB_CA_6B);
  hash = Math.imul(hash ^ (hash >>> 13), 0xC2_B2_AE_35);
  return ((hash ^ (hash >>> 16)) >>> 0) / 2 ** 32;
  /* oxlint-enable no-bitwise */
}

/** The viewer's own key for the cows' rolls, in sync storage, so each viewer's pull requests bring cows of their own. */
export const VIEWER_SEED_KEY = "cowViewerSeed";

/**
 * @param stored What sync storage holds under {@link VIEWER_SEED_KEY}.
 * @returns The stored key, or null when there is none yet or it isn't a key.
 */
export function viewerSeedFrom(stored: unknown): string | null {
  return typeof stored === "string" && stored !== "" ? stored : null;
}

/**
 * @returns The viewer's key for the cows' rolls, made at random the first time and kept in every browser the profile
 *   syncs to, so a viewer sees the same cows on each visit but not the ones a colleague sees on the same pull request.
 */
export async function readViewerSeed(): Promise<string> {
  const held = await chrome.storage.sync.get(VIEWER_SEED_KEY);
  const stored = viewerSeedFrom(held[VIEWER_SEED_KEY]);
  if (stored) return stored;
  const made = crypto.randomUUID();
  await chrome.storage.sync.set({ [VIEWER_SEED_KEY]: made });
  return made;
}

/**
 * @param viewer The viewer's key, from {@link readViewerSeed}.
 * @param pull The pull request's seed, from `pullSeed`.
 * @returns What a roll of that viewer's cows for that pull request is seeded with: the pull request alone would bring
 *   every viewer the same cows.
 */
export function cowSeed(viewer: string, pull: string): string {
  return `${viewer} ${pull}`;
}
