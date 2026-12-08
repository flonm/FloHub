import type { CowDex } from "../core/cow-dex";
import { milkLeft, type Refusal, refusal } from "../core/milk";
import { type ItemId, ITEM_IDS, ITEMS, type Outfit, type Slot, SLOTS, toggle, type Wardrobe } from "../core/wardrobe";
import { el } from "./dom";

/** What the shop's buttons do. */
export interface ShopActions {
  buy: (item: ItemId) => void;
  /** Puts on a thing she owns, or takes it off. */
  wear: (item: ItemId) => void;
  /** Lets her walk by in an outfit, without buying or keeping it. */
  tryOn: (outfit: Outfit) => void;
}

const SLOT_TITLES: Record<Slot, string> = { head: "On her head", eyes: "Over her eyes", neck: "Round her neck" };

/** What a thing still asks for, in words. */
const REFUSALS: Record<Exclude<Refusal, "owned" | "milk">, string> = {
  bell: "Needs her gold bell: 100 merges.",
  beard: "Needs her beard: 500 merges.",
  legendary: "Find a legendary cow first.",
  mythic: "Find a mythic cow first.",
};

/**
 * Draws the milk shop: how much milk the viewer has, and everything the merge cow can wear, by slot, each to try on,
 * buy, or put on and take off once it is hers.
 * @param dex The collection, which earns the milk.
 * @param wardrobe Her wardrobe.
 * @param actions What the buttons do.
 * @returns The shop.
 */
export function renderShop(dex: CowDex, wardrobe: Wardrobe, actions: ShopActions): HTMLElement {
  const box = el("div", { class: "cow-shop" });
  const milk = milkLeft(dex, wardrobe);
  box.append(
    el(
      "p",
      { class: "cow-shop-wallet" },
      `🥛 ${milk} milk. She earns 2 for every merge you watch with her, and more for every cow you find for the first time: the rarer, the more. What she wears, she wears in every show.`,
    ),
  );
  for (const slot of SLOTS) {
    const section = el("section", { class: "cow-shop-slot" });
    const grid = el("ul", { class: "cow-shop-grid" });
    grid.append(...ITEM_IDS.filter((id) => ITEMS[id].slot === slot).map((id) => renderItem(id, dex, wardrobe, milk, actions)));
    section.append(el("h4", {}, SLOT_TITLES[slot]), grid);
    box.append(section);
  }
  return box;
}

/**
 * @param id A thing.
 * @param dex The collection.
 * @param wardrobe Her wardrobe.
 * @param milk The milk left.
 * @param actions What the buttons do.
 * @returns Its card: the thing, its name, and what it costs, asks for or whether she wears it, with its buttons.
 */
function renderItem(id: ItemId, dex: CowDex, wardrobe: Wardrobe, milk: number, actions: ShopActions): HTMLElement {
  const item = ITEMS[id];
  const refused = refusal(id, dex, wardrobe);
  const wearing = wardrobe.wearing[item.slot] === id;
  const state = stateOf(refused, wearing);
  const card = el("li", { class: "cow-shop-item", "data-state": state });
  const note = noteFor(state, item.price, milk, refused);
  card.append(el("span", { class: "cow-shop-glyph", "aria-hidden": "true" }, item.glyph), el("span", { class: "cow-shop-name" }, item.name), el("span", { class: "cow-shop-note" }, note));
  const buttons = el("div", { class: "cow-shop-buttons" });
  const button = (label: string, onClick: () => void, primary = false): void => {
    const element = el("button", primary ? { type: "button", class: "primary" } : { type: "button" }, label);
    element.addEventListener("click", onClick);
    buttons.append(element);
  };
  if (state === "wearing" || state === "owned") button(wearing ? "Take off" : "Wear", () => actions.wear(id), !wearing);
  else button("Try on", () => actions.tryOn(toggle(wardrobe.wearing, id)));
  if (state === "buyable") button("Buy", () => actions.buy(id), true);
  card.append(buttons);
  return card;
}

/** How a thing stands in the shop. */
type ItemState = "wearing" | "owned" | "buyable" | "short" | "locked";

/** @param refused Why it can't be bought, if it can't. @param wearing Whether she wears it. @returns How it stands. */
function stateOf(refused: Refusal | null, wearing: boolean): ItemState {
  if (refused === "owned") return wearing ? "wearing" : "owned";
  if (refused === null) return "buyable";
  return refused === "milk" ? "short" : "locked";
}

/**
 * @param state How it stands.
 * @param price What it costs.
 * @param milk The milk left.
 * @param refused Why it can't be bought, if it can't.
 * @returns What its card says under its name.
 */
function noteFor(state: ItemState, price: number, milk: number, refused: Refusal | null): string {
  switch (state) {
    case "wearing": {
      return "She wears it.";
    }
    case "owned": {
      return "Hers.";
    }
    case "short": {
      return `🥛 ${price} · ${price - milk} more to go.`;
    }
    case "locked": {
      return `🥛 ${price} · ${REFUSALS[refused as keyof typeof REFUSALS]}`;
    }
    case "buyable": {
      return `🥛 ${price}`;
    }
  }
}
