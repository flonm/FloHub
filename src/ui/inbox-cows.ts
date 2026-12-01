import { type CowMoment, isMoment, MOMENTS } from "../core/cow";
import { pickByRoll } from "../core/fun";
import { el } from "./dom";

/** How many pull requests waiting on the viewer bury the cow in mail. */
export const MAIL_PILE = 10;

/**
 * The inbox cows' looks. They live in the inbox, the popup's and the one beside GitHub's pull request list, so they
 * bring their own styles rather than lean on either page's.
 */
const STYLES = `
.inbox-cow { margin: 0; color: var(--flo-fg, var(--fgColor-default, #1f2328)); font: 11px/1.15 var(--flo-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace); }
.inbox-cow-hammock { margin-bottom: 10px; text-align: left; }
.inbox-cow-hammock .inbox-cow-swing { display: inline-block; transform-origin: 50% -20px; animation: inbox-cow-swing 3.2s ease-in-out infinite alternate; }
@keyframes inbox-cow-swing { from { rotate: -3deg; } to { rotate: 3deg; } }
.inbox-cow-pile { display: flex; align-items: flex-end; gap: 10px; margin: 4px 12px 8px; }
/* Now and then the pile shudders: she is still under there. */
.inbox-cow-pile .inbox-cow-letters { transform-origin: 50% 100%; animation: inbox-cow-shudder 4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .inbox-cow-swing, .inbox-cow-letters { animation: none !important; } }
@keyframes inbox-cow-shudder { 0%, 84%, 100% { rotate: 0deg; } 87% { rotate: -2deg; } 90% { rotate: 2deg; } 93% { rotate: -1deg; } 96% { rotate: 1deg; } }
.inbox-cow-help {
  padding: 2px 8px;
  border: 1px solid var(--flo-border, var(--borderColor-default, #d1d9e0));
  border-radius: 10px;
  background: var(--flo-bg, var(--bgColor-default, #ffffff));
  color: var(--flo-fg, var(--fgColor-default, #1f2328));
  font: 600 12px/1.4 var(--flo-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
  white-space: nowrap;
}
`;

const HAMMOCK = String.raw`|\                                     /|
| \             zZz                   / |
|  \      ^__^                \      /  |
|   \    (-- )\_______        (_)   /   |
|    \   (__)\       )\/\  ~~~~~~~ /    |
|     \_______||----w |___________/     |
|                                       |`;

const PILE = String.raw`           ^__^
           (oo)
      _____(__)_____
     |\            /|
     | \__________/ |
  ___|______________|___
 |\          /||\          /|
 | \________/ || \________/ |
 |____________||____________|`;

/** @returns The merge cow on a hammock with a coconut, for an empty inbox in fun mode. */
export function renderHammock(): HTMLElement {
  const box = el("div", { class: "inbox-cow inbox-cow-hammock", "data-cow": "hammock", "aria-hidden": "true" });
  const style = el("style", {}, STYLES);
  const art = el("pre", { class: "inbox-cow inbox-cow-swing" }, HAMMOCK);
  box.append(style, art);
  return box;
}

/**
 * @param waiting How many pull requests wait on the viewer.
 * @returns The merge cow buried under envelopes, only her horns poking out, for an inbox that piles up, in fun mode.
 */
export function renderMailPile(waiting: number): HTMLElement {
  const box = el("div", { class: "inbox-cow-pile", "data-cow": "mailPile", "aria-hidden": "true" });
  const letters = el("pre", { class: "inbox-cow inbox-cow-letters" }, PILE);
  const line = pickByRoll(MOMENTS.mailPile.lines, (waiting % MOMENTS.mailPile.lines.length) / MOMENTS.mailPile.lines.length);
  box.append(el("style", {}, STYLES), letters, el("span", { class: "inbox-cow-help" }, `${line} ${waiting} reviews.`));
  return box;
}

/**
 * @param root What the inbox drew.
 * @returns The inbox cows in it, for the cow collection to count.
 */
export function inboxCowsIn(root: ParentNode): CowMoment[] {
  return [...root.querySelectorAll<HTMLElement>("[data-cow]")].map((cow) => cow.dataset.cow ?? "").filter((name) => isMoment(name));
}
