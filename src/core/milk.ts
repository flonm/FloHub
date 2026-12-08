import { isShow, rarityOf } from "./cow";
import { type CowDex, rankOf } from "./cow-dex";
import type { Rarity } from "./cow-families";
import { type ItemId, ITEMS, type Requirement, toggle, type Wardrobe } from "./wardrobe";

/**
 * The milk the merge cow earns, which buys what she wears. It comes from the collection, so it needs nothing stored of
 * its own: every merge the viewer watches, and every card they find for the first time, the rarer the more.
 */

/** What a merge the viewer watched earns. */
export const MILK_A_MERGE = 2;

/** What finding a card for the first time earns, by how rare it is. */
export const MILK_A_FIND: Record<Rarity, number> = { common: 5, uncommon: 10, rare: 25, legendary: 60, mythic: 150 };

/** @param dex The collection. @returns All the milk it ever earned. */
export function milkEarned(dex: CowDex): number {
  let finds = 0;
  for (const [name, count] of Object.entries(dex.seen)) if (isShow(name) && count > 0) finds += MILK_A_FIND[rarityOf(name)];
  return dex.merges * MILK_A_MERGE + finds;
}

/** @param dex The collection. @param wardrobe Her wardrobe. @returns The milk left to spend. */
export function milkLeft(dex: CowDex, wardrobe: Wardrobe): number {
  return Math.max(0, milkEarned(dex) - wardrobe.spent);
}

/** @param requirement What a thing asks for besides milk. @param dex The collection. @returns Whether it is met. */
function meets(requirement: Requirement, dex: CowDex): boolean {
  switch (requirement) {
    case "bell": {
      return rankOf(dex.merges) !== "calf";
    }
    case "beard": {
      return rankOf(dex.merges) === "beard";
    }
    case "legendary":
    case "mythic": {
      return Object.entries(dex.seen).some(([name, count]) => isShow(name) && count > 0 && rarityOf(name) === requirement);
    }
  }
}

/** Why a thing can't be bought: it is hers already, it asks for something not met yet, or there isn't milk enough. */
export type Refusal = "owned" | Requirement | "milk";

/**
 * @param item A thing.
 * @param dex The collection.
 * @param wardrobe Her wardrobe.
 * @returns Why the viewer can't buy it, the first of the reasons, or null when they can.
 */
export function refusal(item: ItemId, dex: CowDex, wardrobe: Wardrobe): Refusal | null {
  if (wardrobe.owned.includes(item)) return "owned";
  const { requires, price } = ITEMS[item] as { requires?: Requirement; price: number };
  if (requires && !meets(requires, dex)) return requires;
  return milkLeft(dex, wardrobe) < price ? "milk" : null;
}

/**
 * @param item A thing.
 * @param dex The collection.
 * @param wardrobe Her wardrobe.
 * @returns The wardrobe with it bought and put on, or the same wardrobe when it can't be bought.
 */
export function buy(item: ItemId, dex: CowDex, wardrobe: Wardrobe): Wardrobe {
  if (refusal(item, dex, wardrobe) !== null) return wardrobe;
  const { slot, price } = ITEMS[item];
  return { owned: [...wardrobe.owned, item], wearing: { ...wardrobe.wearing, [slot]: item }, spent: wardrobe.spent + price };
}

/**
 * @param item A thing.
 * @param wardrobe Her wardrobe.
 * @returns The wardrobe with it put on or taken off; the same wardrobe when it isn't hers.
 */
export function wear(item: ItemId, wardrobe: Wardrobe): Wardrobe {
  return wardrobe.owned.includes(item) ? { ...wardrobe, wearing: toggle(wardrobe.wearing, item) } : wardrobe;
}

/** How a thing stands in the shop: she wears it, it is hers, it can be bought, milk is short, or it asks for more. */
export type ShopState = "wearing" | "owned" | "buyable" | "short" | "locked";

/** What a thing still asks for, in words. */
const ASKS: Record<Requirement, string> = {
  bell: "Needs her gold bell: 100 merges.",
  beard: "Needs her beard: 500 merges.",
  legendary: "Find a legendary cow first.",
  mythic: "Find a mythic cow first.",
};

/**
 * @param item A thing.
 * @param dex The collection.
 * @param wardrobe Her wardrobe.
 * @returns How it stands in the shop, and what its card says about it: a requirement not met is told before the milk.
 */
export function shopCard(item: ItemId, dex: CowDex, wardrobe: Wardrobe): { state: ShopState; note: string } {
  const refused = refusal(item, dex, wardrobe);
  const { price, slot } = ITEMS[item];
  if (refused === "owned") return wardrobe.wearing[slot] === item ? { state: "wearing", note: "She wears it." } : { state: "owned", note: "Hers." };
  if (refused === null) return { state: "buyable", note: `🥛 ${price}` };
  if (refused === "milk") return { state: "short", note: `🥛 ${price} · ${price - milkLeft(dex, wardrobe)} more to go.` };
  return { state: "locked", note: `🥛 ${price} · ${ASKS[refused]}` };
}
