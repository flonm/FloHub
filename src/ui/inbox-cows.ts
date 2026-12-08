import { type CowMoment, isMoment, MOMENTS } from "../core/cow";
import { pickByRoll } from "../core/fun";
import { FULL, fullness } from "../core/inbox-mood";
import { el } from "./dom";

/**
 * The inbox cows' looks. They live in the inbox, the popup's and the one beside GitHub's pull request list, so they
 * bring their own styles rather than lean on either page's.
 */
const STYLES = `
.inbox-cow {
  display: flex; align-items: center; gap: 12px; margin: 0 0 8px; padding: 8px 12px; text-align: left;
  border: 1px solid var(--flo-border, var(--borderColor-default, #d1d9e0)); border-radius: var(--flo-radius-sm, 6px);
  background: var(--flo-bg, var(--bgColor-default, #ffffff)); color: var(--flo-fg, var(--fgColor-default, #1f2328));
  font: 12px/1.4 var(--flo-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
}
.inbox-cow pre { margin: 0; color: inherit; font: 11px/1.15 var(--flo-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace); }
.inbox-cow p { margin: 0; }
.inbox-cow-text { display: grid; gap: 3px; min-width: 0; }
.inbox-cow-title { font-weight: 600; font-size: 13px; }
.inbox-cow-muted { color: var(--flo-muted, var(--fgColor-muted, #59636e)); }
.inbox-cow-pips { display: flex; gap: 3px; margin-top: 2px; }
.inbox-cow-pip { width: 18px; height: 8px; border-radius: 3px; background: var(--flo-neutral-bg, rgba(175, 184, 193, 0.3)); }
.inbox-cow-pip.on { background: var(--flo-success, var(--fgColor-success, #1a7f37)); }
.inbox-cow-hungry .inbox-cow-pip.on { background: var(--flo-attention, var(--fgColor-attention, #9a6700)); }
/* Hungry, she sighs now and then; fed, she breathes slowly. */
.inbox-cow-hungry .inbox-cow-art { animation: inbox-cow-sigh 3.6s ease-in-out infinite; }
.inbox-cow-fed .inbox-cow-art { animation: inbox-cow-breathe 4s ease-in-out infinite; }
@keyframes inbox-cow-sigh { 0%, 70%, 100% { translate: 0 0; } 80% { translate: 0 2px; } 90% { translate: 0 1px; } }
@keyframes inbox-cow-breathe { 0%, 100% { scale: 1; } 50% { scale: 1.02 1; } }
.inbox-cow-sunny { align-items: end; background: linear-gradient(180deg, color-mix(in srgb, #ffd33d 22%, var(--flo-bg, var(--bgColor-default, #ffffff))), var(--flo-bg, var(--bgColor-default, #ffffff))); }
.inbox-cow-sunny .inbox-cow-text { flex: 1; align-self: center; }
.inbox-cow-sun { align-self: start; color: var(--flo-attention, var(--fgColor-attention, #9a6700)); animation: inbox-cow-shine 8s linear infinite; }
@keyframes inbox-cow-shine { 50% { opacity: 0.75; } }
@media (prefers-reduced-motion: reduce) { .inbox-cow * { animation: none !important; } }
`;

const HUNGRY = String.raw`^__^
(;;)\_______
(  )\       )\/\
 ~~  ||----w |
     ||     ||`;

const FED = String.raw`^__^
(^^)\_______
(__)\       )\/\
    ||----w |
    ||     ||`;

const SUN = String.raw`  \ | /
-- ( ) --
  / | \ `;

const IN_THE_SUN = String.raw`         ^__^
 _/\_    (--)\_______
( ~~ )   (__)\       )\/\
             ||----w |`;

/**
 * @param name Which inbox cow it is, for the cow collection to count.
 * @param className Its look.
 * @param art What she looks like.
 * @param text What the card says beside her.
 * @returns A card at the top of the inbox, with its own styles.
 */
function card(name: CowMoment, className: string, art: HTMLElement[], text: HTMLElement[]): HTMLElement {
  const box = el("div", { class: `inbox-cow ${className}`, "data-cow": name });
  const words = el("div", { class: "inbox-cow-text" });
  words.append(...text);
  box.append(el("style", {}, STYLES), ...art.slice(0, 1), words, ...art.slice(1));
  return box;
}

/**
 * @param waiting How many pull requests wait on the viewer.
 * @returns The merge cow as a pet at the top of the inbox in fun mode: hungry while reviews wait on the viewer, a pip
 *   of her meter emptier for every two, and fed and content once none does.
 */
export function renderHungryCow(waiting: number): HTMLElement {
  const full = fullness(waiting);
  const pips = el("span", { class: "inbox-cow-pips", role: "img", "aria-label": `Fullness ${full} of ${FULL}` });
  for (let index = 0; index < FULL; index++) pips.append(el("span", { class: index < full ? "inbox-cow-pip on" : "inbox-cow-pip" }));
  if (waiting === 0) {
    const art = el("pre", { class: "inbox-cow-art", "aria-hidden": "true" }, FED);
    return card("fed", "inbox-cow-fed", [art], [
      el("p", { class: "inbox-cow-title" }, MOMENTS.fed.lines[0]),
      el("p", { class: "inbox-cow-muted" }, "No reviews wait on you. She's napping it off."),
      pips,
    ]);
  }
  const { lines } = MOMENTS.feedMe;
  const art = el("pre", { class: "inbox-cow-art", "aria-hidden": "true" }, HUNGRY);
  return card("feedMe", "inbox-cow-hungry", [art], [
    el("p", { class: "inbox-cow-title" }, pickByRoll(lines, (waiting % lines.length) / lines.length)),
    el("p", { class: "inbox-cow-muted" }, `${waiting === 1 ? "1 review waits" : `${waiting} reviews wait`} on you. Each one you finish is a snack.`),
    pips,
  ]);
}

/** @returns A strip of sunshine at the top of the inbox in fun mode, while none of the viewer's pull requests has failing checks. */
export function renderSunny(): HTMLElement {
  return card(
    "sunny",
    "inbox-cow-sunny",
    [el("pre", { class: "inbox-cow-sun", "aria-hidden": "true" }, SUN), el("pre", { class: "inbox-cow-art", "aria-hidden": "true" }, IN_THE_SUN)],
    [el("p", { class: "inbox-cow-title" }, MOMENTS.sunny.lines[0]), el("p", { class: "inbox-cow-muted" }, "None of your pull requests has failing checks.")],
  );
}

/**
 * @param root What the inbox drew.
 * @returns The inbox cows in it, for the cow collection to count.
 */
export function inboxCowsIn(root: ParentNode): CowMoment[] {
  return [...root.querySelectorAll<HTMLElement>("[data-cow]")].map((cow) => cow.dataset.cow ?? "").filter((name) => isMoment(name));
}
