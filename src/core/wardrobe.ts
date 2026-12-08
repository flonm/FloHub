/**
 * What the merge cow can wear: one thing on her head, one over her eyes and one round her neck, in every show. Each is
 * bought with milk in the shop, and the best of them also ask for something milk can't buy.
 */

/** Where on her a thing sits; she wears one thing in each. */
export type Slot = "head" | "eyes" | "neck";

/** What, besides milk, a thing asks for. */
export type Requirement = "bell" | "beard" | "legendary" | "mythic";

/** A thing she can wear. */
export interface Item {
  name: string;
  slot: Slot;
  /** How it is drawn: an emoji, or a few characters in her own font. */
  glyph: string;
  /** What it costs in milk. */
  price: number;
  requires?: Requirement;
}

/** Everything she can wear, cheapest first in each slot. */
export const ITEMS = {
  flower: { name: "Daisy", slot: "head", glyph: "🌼", price: 120 },
  cap: { name: "Baseball cap", slot: "head", glyph: "🧢", price: 200 },
  mortarboard: { name: "Mortarboard", slot: "head", glyph: "🎓", price: 450 },
  topHat: { name: "Top hat", slot: "head", glyph: "🎩", price: 700, requires: "bell" },
  crown: { name: "Crown", slot: "head", glyph: "👑", price: 1500, requires: "mythic" },
  shades: { name: "Sunglasses", slot: "eyes", glyph: "🕶️", price: 250 },
  pixelShades: { name: "Deal with it", slot: "eyes", glyph: "⌐■■", price: 900, requires: "legendary" },
  bow: { name: "Bow", slot: "neck", glyph: "🎀", price: 100 },
  scarf: { name: "Scarf", slot: "neck", glyph: "🧣", price: 300 },
  medal: { name: "Gold medal", slot: "neck", glyph: "🏅", price: 1200, requires: "beard" },
} as const satisfies Record<string, Item>;

/** A thing she can wear, by name. */
export type ItemId = keyof typeof ITEMS;

/** Every thing's name, in the order {@link ITEMS} lists them. */
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];

/** The slots, head first. */
export const SLOTS: readonly Slot[] = ["head", "eyes", "neck"];

/** What she wears: at most one thing in each slot. */
export type Outfit = Partial<Record<Slot, ItemId>>;

/** @param name A name. @returns Whether it names a thing she can wear. */
function isItem(name: unknown): name is ItemId {
  return typeof name === "string" && Object.hasOwn(ITEMS, name);
}

/**
 * @param stored What storage holds for her outfit, from any version.
 * @returns The outfit, without what a later version dropped or what sits in the wrong slot.
 */
export function outfitFrom(stored: unknown): Outfit {
  if (typeof stored !== "object" || stored === null) return {};
  const outfit: Outfit = {};
  for (const slot of SLOTS) {
    const item: unknown = (stored as Record<string, unknown>)[slot];
    if (isItem(item) && ITEMS[item].slot === slot) outfit[slot] = item;
  }
  return outfit;
}

/**
 * @param outfit What she wears.
 * @param item A thing to put on or take off.
 * @returns The outfit with it taken off if she wore it, and otherwise put on in place of what was in its slot.
 */
export function toggle(outfit: Outfit, item: ItemId): Outfit {
  const { slot } = ITEMS[item];
  const next: Outfit = {};
  for (const each of SLOTS) {
    const worn = each === slot ? (outfit[slot] === item ? undefined : item) : outfit[each];
    if (worn) next[each] = worn;
  }
  return next;
}

/** Where sync storage keeps her wardrobe, so she wears the same in every browser the profile syncs to. */
export const WARDROBE_KEY = "cowWardrobe";

/** Her wardrobe: what the viewer bought her, what she wears, and how much milk the shop took for it. */
export interface Wardrobe {
  owned: ItemId[];
  wearing: Outfit;
  spent: number;
}

/**
 * @param stored What sync storage holds under {@link WARDROBE_KEY}, from any version.
 * @returns The wardrobe, without what a later version dropped; she wears only what is hers.
 */
export function wardrobeFrom(stored: unknown): Wardrobe {
  const record = typeof stored === "object" && stored !== null ? (stored as Record<string, unknown>) : {};
  const owned = Array.isArray(record.owned) ? [...new Set(record.owned.filter((item) => isItem(item)))] : [];
  const worn = outfitFrom(record.wearing);
  const wearing: Outfit = {};
  for (const slot of SLOTS) {
    const item = worn[slot];
    if (item && owned.includes(item)) wearing[slot] = item;
  }
  const spent = typeof record.spent === "number" && Number.isFinite(record.spent) && record.spent > 0 ? Math.floor(record.spent) : 0;
  return { owned, wearing, spent };
}

/** @returns Her wardrobe. */
export async function readWardrobe(): Promise<Wardrobe> {
  const stored = await chrome.storage.sync.get(WARDROBE_KEY);
  return wardrobeFrom(stored[WARDROBE_KEY]);
}

/** The last change under way, which the next waits for, so two made together don't overwrite each other. */
let changing: Promise<null> = Promise.resolve(null);

/**
 * Changes her wardrobe in every browser the profile syncs to, one change after the other on this page.
 * @param change What to do to it.
 * @returns The wardrobe changed, the very one read when the change changed nothing.
 */
export async function changeWardrobe(change: (wardrobe: Wardrobe) => Wardrobe): Promise<Wardrobe> {
  const before = changing;
  const { promise, resolve: done } = Promise.withResolvers<null>();
  changing = promise;
  try {
    await before;
    const stored = await readWardrobe();
    const wardrobe = change(stored);
    // A change that changes nothing isn't written: sync storage only takes so many writes a minute.
    if (wardrobe !== stored) await chrome.storage.sync.set({ [WARDROBE_KEY]: wardrobe });
    return wardrobe;
  } finally {
    done(null);
  }
}
