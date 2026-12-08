import type { CowShow } from "../core/cow";
import { type CowDex, dexPages, type DexCard, rankOf } from "../core/cow-dex";
import { el } from "./dom";
import { followPointer } from "./holo";

/** What the cow collection says about the merge cow's look, by her rank. */
const RANK_WORDS = {
  calf: "She remembers every merge you watch with her.",
  bell: "She wears the gold bell 🔔 she earned with you.",
  beard: "She wears her gold bell 🔔 and a beard of wisdom. Legendary.",
} as const;

/**
 * Draws the cow collection: every trick and moment the viewer has witnessed, with a button to see it again where it
 * plays on the stage, and a blank card for each one still out there, so they know how many are left but not what.
 * @param dex The collection.
 * @param replay Plays a show again; left out, no card offers it.
 * @param playable Whether a show plays on the stage, rather than only in the inbox.
 * @returns The collection.
 */
export function renderCowDex(dex: CowDex, replay?: (name: CowShow) => void, playable: (name: CowShow) => boolean = () => true): HTMLElement {
  const box = el("div", { class: "cow-dex" });
  const pages = dexPages(dex);
  const found = pages.reduce((sum, page) => sum + page.found, 0);
  const total = pages.reduce((sum, page) => sum + page.cards.length, 0);
  // Mythic cards not found yet are left out; the counts only hint that more are out there.
  const more = pages.some((page) => page.hidden) ? " Some are still hidden." : "";
  const rank = rankOf(dex.merges);
  const merges = dex.merges === 1 ? "1 merge" : `${dex.merges} merges`;
  box.append(
    el("p", { class: "cow-dex-summary" }, `${found} of ${total} found.${more} ${merges} watched. ${RANK_WORDS[rank]}`),
  );
  for (const page of pages) {
    const section = el("section", { class: "cow-dex-page" });
    section.append(el("h4", {}, `${page.title} · ${page.found}/${page.cards.length}${page.hidden ? " +?" : ""}`));
    const grid = el("ul", { class: "cow-dex-grid" });
    grid.append(...page.cards.map((card) => renderCard(card, replay && playable(card.name) ? replay : undefined)));
    section.append(grid);
    box.append(section);
  }
  return box;
}

/**
 * @param card One card of the collection.
 * @param replay Plays its show again, if it offers that.
 * @returns The card: its name, how often the viewer saw it and how rare it is, or a blank one. A legendary card, once
 *   found, shimmers like foil under the pointer.
 */
function renderCard(card: DexCard, replay?: (name: CowShow) => void): HTMLElement {
  const item = el("li", { class: "cow-card", "data-found": String(card.count > 0), "data-rarity": card.rarity });
  if (card.label === null) {
    item.append(el("pre", { class: "cow-card-art", "aria-hidden": "true" }, " ^__^\n (??)\n (__)"), el("span", { class: "cow-card-name" }, "???"));
    item.setAttribute("aria-label", "Not found yet");
    return item;
  }
  item.append(
    el("pre", { class: "cow-card-art", "aria-hidden": "true" }, " ^__^\n (oo)\n (__)"),
    el("span", { class: "cow-card-name" }, card.label),
    el("span", { class: "cow-card-count" }, `×${card.count}${card.rarity === "common" ? "" : ` · ${card.rarity}`}`),
  );
  if (card.rarity === "legendary" || card.rarity === "mythic") followPointer(item);
  if (replay) {
    const button = el("button", { type: "button", class: "cow-card-play", "aria-label": `Show ${card.label} again` }, "▶");
    button.addEventListener("click", () => replay(card.name));
    item.append(button);
  }
  return item;
}
