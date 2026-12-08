import type { ConflictLines } from "../core/cow-families";
import { actor, bubble, cowBody, cowHead, otherCow, prop, SANS, type Show } from "./cow-parts";
import { el } from "./dom";

/** @param value A fraction of the show. @returns It as a keyframe percentage, rounded. */
function pct(value: number): string {
  return `${Math.round(value * 10_000) / 100}%`;
}

/** Bright colours that read in either theme, for flowers, hearts and petals. */
const BLOOMS = [
  "var(--fgColor-danger, #d1242f)",
  "var(--fgColor-done, #8250df)",
  "var(--fgColor-attention, #9a6700)",
  "var(--fgColor-accent, #0969da)",
];

/** Where the cows stand, and where they stand close enough to touch foreheads. */
const LEFT_SPOT = "calc(50vw - 185px)";
const RIGHT_SPOT = "calc(50vw + 45px)";
const LEFT_CLOSE = "calc(50vw - 136px)";
const RIGHT_CLOSE = "calc(50vw + 4px)";

/** The doves that fly up from the arch: how far sideways, when they set off, and how big they grow. */
const DOVES: [dx: number, at: number, size: number][] = [
  [-340, 0.74, 1],
  [260, 0.76, 1.2],
  [-160, 0.78, 0.8],
  [420, 0.8, 1],
];

/** When they stomp down on the way in, as fractions of the show. */
const STOMPS = [0.035, 0.055, 0.075, 0.095];

/** @returns The keyframes that bob a cow up and down with each stomp, then glare, startle, and lean in for the forehead touch. */
function poseKeyframes(): string {
  const stomps = STOMPS.flatMap((at) => [
    `${pct(at - 0.01)} { transform: translateY(-8px) rotate(-3deg); }`,
    `${pct(at)} { transform: none; }`,
  ]);
  return `@keyframes wedding-pose {
  0% { transform: none; }
  ${stomps.join("\n  ")}
  11% { transform: rotate(5deg); }
  11.8% { transform: translateX(4px) rotate(9deg); }
  13%, 16% { transform: rotate(5deg); }
  17.5% { transform: translateY(-10px); }
  18.5%, 63% { transform: none; }
  65%, 68.5% { transform: rotate(2deg); }
  70%, 100% { transform: none; }
}
@keyframes wedding-dust {
  0% { opacity: 0; scale: 0.3; }
  ${STOMPS.flatMap((at) => [
    `${pct(at)} { opacity: 0; scale: 0.3; }`,
    `${pct(at + 0.004)} { opacity: 0.8; scale: 1; }`,
    `${pct(at + 0.012)} { opacity: 0; scale: 1.5; }`,
  ]).join("\n  ")}
  100% { opacity: 0; scale: 1.5; }
}`;
}

/** @param count How many. @param from First angle in degrees. @param to Last. @param radius Reach in px. @returns x, y offsets, y down. */
function fan(count: number, from: number, to: number, radius: number): [number, number][] {
  return Array.from({ length: count }, (_, index) => {
    const angle = ((from + ((to - from) * index) / Math.max(1, count - 1)) * Math.PI) / 180;
    const reach = radius * (0.7 + 0.3 * ((index * 3) % 4) / 3);
    return [Math.round(Math.cos(angle) * reach), Math.round(-Math.sin(angle) * reach)];
  });
}

/** @returns The flower arch: a green vine bent over the couple, studded with blooms along its curve and posts. */
function arch(): HTMLElement {
  const vine = actor("wedding-arch");
  const spots: [number, number][] = [];
  for (let index = 0; index <= 14; index++) {
    const angle = Math.PI - (Math.PI * index) / 14;
    spots.push([170 + Math.cos(angle) * 165, 170 - Math.sin(angle) * 165]);
  }
  for (const y of [192, 214]) spots.push([5, y], [335, y]);
  for (const [index, [x, y]] of spots.entries()) {
    vine.append(
      el(
        "span",
        { class: "wedding-bloom", style: `left: ${Math.round(x)}px; top: ${Math.round(y)}px; color: ${BLOOMS[index % BLOOMS.length]}` },
        index % 2 === 1 ? "❀" : "✿",
      ),
    );
  }
  return vine;
}

/**
 * @param name Which row, front or back.
 * @param crier Which of its guests weeps, if any.
 * @returns A row of three little cow heads on their pew.
 */
function row(name: string, crier: number): HTMLElement {
  const heads = el("div", { class: `wedding-row wedding-row-${name}` });
  for (let index = 0; index < 3; index++) {
    const head = otherCow(cowHead());
    head.classList.add("wedding-guest");
    head.style.setProperty("--d", `${-((index * 3 + name.length) % 5) * 0.17}s`);
    if (index === crier) {
      head.classList.add("wedding-crier");
      const tears = prop("wedding-tears");
      tears.append(prop("wedding-tear"), prop("wedding-tear"), prop("wedding-sniff", "sniff"));
      head.append(tears);
    } else if ((index + name.length) % 3 === 0) {
      head.append(prop("wedding-bow", "✿"));
    }
    heads.append(head);
  }
  heads.append(el("div", { class: "wedding-pew" }));
  return heads;
}

/**
 * @param side Which side of the aisle.
 * @returns Two rows of little cow heads on their pews, one of them in tears, and the rice they throw later.
 */
function pews(side: "left" | "right"): HTMLElement {
  const rice = el("div", { class: "wedding-rice" });
  const toward = side === "left" ? 1 : -1;
  for (let index = 0; index < 14; index++) {
    const at = 0.72 + ((index * 5) % 14) * 0.009;
    const dx = toward * (60 + ((index * 37) % 150));
    const up = -(70 + ((index * 23) % 80));
    rice.append(
      el("span", {
        class: "wedding-grain",
        style: `left: ${20 + ((index * 29) % 110)}px; --at: ${at.toFixed(3)}; --dx: ${dx}px; --up: ${up}px; --r: ${(index * 47) % 360}deg`,
      }),
    );
  }
  return actor(`wedding-pews wedding-pews-${side}`, rice, row("back", -1), row("front", side === "right" ? 1 : -1));
}

/**
 * @param className Its class.
 * @param count How many.
 * @param glyphs What they are.
 * @param at When the first sets off, as a fraction of the show.
 * @param spread Over how much of the show they set off.
 * @param from First direction, in degrees.
 * @param to Last direction.
 * @param radius How far they go.
 * @returns A burst of little things floating off from one spot.
 */
function burst(className: string, count: number, glyphs: string[], at: number, spread: number, from: number, to: number, radius: number): HTMLElement {
  return actor(
    `${className}s`,
    ...fan(count, from, to, radius).map(([x, y], index) =>
      el(
        "span",
        {
          class: className,
          style: `--x: ${x}px; --y: ${y}px; --at: ${(at + (spread * ((index * 5) % count)) / count).toFixed(3)}; color: ${BLOOMS[index % 2]}`,
        },
        glyphs[index % glyphs.length],
      ),
    ),
  );
}

/**
 * @param side Which side she comes in from.
 * @param line What she says.
 * @param extras What she wears.
 * @returns One of the couple, with her angry brows, cursing, blush and stomping dust.
 */
function spouse(side: "left" | "right", line: string, ...extras: HTMLElement[]): HTMLElement {
  const body = side === "left" ? cowBody() : otherCow(cowBody());
  body.append(prop("wedding-brow", String.raw`\/`), prop("wedding-grr", "#@!"), prop("wedding-blush"), prop("wedding-dust"), ...extras);
  return actor(`wedding-${side}`, bubble(line), body);
}

/**
 * Two cows stomp in to fight over a merge conflict, lock eyes and fall in love; under a flower arch, before a cow
 * officiant and a weeping congregation, they swap rings and vows, get a cake labelled main, and walk off trailing tin cans.
 */
export const wedding: Show<ConflictLines> = {
  ms: 15_500,
  css: `
.wedding-couple { position: absolute; inset: 0; animation: wedding-exit var(--show) both; }
.wedding-left { animation: wedding-left var(--show) both; }
.wedding-right { animation: wedding-right var(--show) both; }
.wedding-left .body, .wedding-right .body { font-size: 12px; transform-origin: 50% 100%; animation: wedding-pose var(--show) both; }
.wedding-right .body { scale: -1 1; animation: wedding-pose var(--show) both, wedding-face var(--show) step-end both; }
/* Little padding on the side her head is on, so their foreheads can meet. */
.wedding-left .cow, .wedding-right .cow { padding-right: 3px; }
.wedding-left .moo, .wedding-right .moo { position: absolute; margin: 0; bottom: calc(100% + 30px); }
.wedding-left .moo { right: 40px; animation: wedding-vow var(--show) step-end both; }
.wedding-right .moo { left: 40px; animation: wedding-reply var(--show) step-end both; }
.wedding-left .eyes .open, .wedding-right .eyes .open { animation: wedding-eyes-open var(--show) step-end both; }
.wedding-left .eyes .shut, .wedding-right .eyes .shut { animation: wedding-eyes-shut var(--show) step-end both; }
.wedding-brow, .wedding-grr, .wedding-blush, .wedding-hat, .wedding-veil, .wedding-crown, .wedding-dust { position: absolute; }
.wedding-brow {
  left: calc(12px + 7.8em);
  top: calc(6px + 0.15em);
  color: var(--fgColor-danger, #d1242f);
  font-weight: 900;
  animation: wedding-angry var(--show) step-end both;
}
.wedding-grr {
  left: calc(12px + 9.6em);
  top: calc(6px - 1.6em);
  color: var(--fgColor-danger, #d1242f);
  font: 900 13px/1 ${SANS};
  animation: wedding-angry var(--show) step-end both, wedding-jitter 160ms steps(2) infinite;
}
.wedding-blush {
  left: calc(12px + 7.5em);
  top: calc(6px + 1.95em);
  width: 0.8em;
  height: 0.4em;
  border-radius: 50%;
  background: color-mix(in srgb, var(--bgColor-danger-emphasis, #cf222e) 50%, transparent);
  box-shadow: 1.7em 0 0 color-mix(in srgb, var(--bgColor-danger-emphasis, #cf222e) 50%, transparent);
  animation: wedding-blush var(--show) both;
}
.wedding-dust {
  bottom: -6px;
  width: 14px;
  height: 8px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--fgColor-muted, #59636e) 45%, transparent);
  box-shadow: 18px 2px 0 color-mix(in srgb, var(--fgColor-muted, #59636e) 35%, transparent), 96px 1px 0 color-mix(in srgb, var(--fgColor-muted, #59636e) 35%, transparent);
  left: 4px;
  animation: wedding-dust var(--show) both;
}
/* A top hat on the left cow and a veil with a flower crown on the right, dropped on from above. */
.wedding-hat {
  left: calc(12px + 8.4em - 9px);
  top: calc(6px + 0.35em - 18px);
  width: 18px;
  height: 16px;
  border-radius: 2px 2px 0 0;
  background: linear-gradient(var(--fgColor-default, #1f2328) 0 58%, var(--bgColor-danger-emphasis, #cf222e) 58% 78%, var(--fgColor-default, #1f2328) 78%);
  animation: wedding-dress var(--show) both;
}
.wedding-hat::after {
  content: "";
  position: absolute;
  left: -6px;
  right: -6px;
  bottom: -3px;
  height: 4px;
  border-radius: 2px;
  background: var(--fgColor-default, #1f2328);
}
.wedding-veil {
  left: calc(12px + 4.4em);
  top: calc(6px + 0.1em);
  width: 4.8em;
  height: 4.4em;
  clip-path: polygon(62% 0, 96% 0, 72% 100%, 0 100%);
  background:
    radial-gradient(circle, color-mix(in srgb, var(--fgColor-muted, #59636e) 70%, transparent) 0.8px, transparent 1.2px) 0 0 / 5px 5px,
    color-mix(in srgb, var(--fgColor-muted, #59636e) 22%, transparent);
  animation: wedding-dress var(--show) both;
}
.wedding-crown {
  left: calc(12px + 85px);
  top: -2px;
  color: var(--fgColor-danger, #d1242f);
  font-size: 10px;
  letter-spacing: -1px;
  animation: wedding-dress var(--show) both;
}
.wedding-sign {
  left: calc(50vw - 120px);
  bottom: 200px;
  width: 240px;
  align-items: center;
  animation: wedding-sign var(--show) both;
}
.wedding-sign b {
  padding: 4px 12px;
  border: 4px double var(--fgColor-danger, #d1242f);
  border-radius: 6px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-danger, #d1242f);
  font: 900 24px/1.1 ${SANS};
  letter-spacing: 2px;
  white-space: nowrap;
  box-shadow: 0 0 14px var(--bgColor-danger-emphasis, #cf222e);
}
.wedding-pfft {
  left: calc(50vw - 30px);
  bottom: 230px;
  color: var(--fgColor-muted, #59636e);
  font: italic 700 18px/1 ${SANS};
  animation: wedding-pfft var(--show) both;
}
.wedding-gaze {
  left: calc(50vw - 62px);
  bottom: 70px;
  width: 124px;
  height: 2px;
  background: repeating-linear-gradient(90deg, var(--fgColor-attention, #9a6700) 0 6px, transparent 6px 10px);
  animation: wedding-gaze var(--show) both;
}
.wedding-heart, .wedding-note, .wedding-spark, .wedding-kissheart, .wedding-trail {
  position: absolute;
  left: 0;
  bottom: 0;
  font: 700 20px/1 ${SANS};
}
.wedding-hearts { left: 50vw; bottom: 90px; }
.wedding-heart { animation: wedding-float calc(var(--show) * 0.13) ease-out calc(var(--show) * var(--at)) both; }
.wedding-notes { left: 50vw; bottom: 110px; }
.wedding-note { font-size: 17px; animation: wedding-float calc(var(--show) * 0.15) ease-out calc(var(--show) * var(--at)) both; }
.wedding-sparks { left: calc(50vw - 8px); bottom: 120px; }
.wedding-spark { font-size: 15px; animation: wedding-pop calc(var(--show) * 0.05) ease-out calc(var(--show) * var(--at)) both; }
.wedding-kisshearts { left: calc(50vw - 8px); bottom: 110px; }
.wedding-kissheart { font-size: 14px; animation: wedding-pop calc(var(--show) * 0.06) ease-out calc(var(--show) * var(--at)) both; }
.wedding-kiss {
  left: calc(50vw - 16px);
  bottom: 104px;
  color: var(--fgColor-danger, #d1242f);
  font: 700 34px/1 ${SANS};
  animation: wedding-kiss var(--show) both;
}
.wedding-glow {
  left: calc(50vw - 260px);
  bottom: 0;
  width: 520px;
  height: 300px;
  background: radial-gradient(closest-side, var(--bgColor-attention-muted, #fff8c5), transparent);
  animation: wedding-glow var(--show) both;
}
.wedding-arch {
  left: calc(50vw - 170px);
  bottom: 8px;
  width: 340px;
  height: 232px;
  animation: wedding-arch var(--show) both;
}
.wedding-arch::before {
  content: "";
  position: absolute;
  inset: 0;
  border: 10px solid var(--bgColor-success-emphasis, #1f883d);
  border-bottom: 0;
  border-radius: 170px 170px 0 0;
}
.wedding-bloom { position: absolute; font: 18px/1 ${SANS}; translate: -50% -50%; }
.wedding-carpet {
  left: calc(50vw - 240px);
  bottom: 4px;
  width: 480px;
  height: 8px;
  border-block: 3px solid var(--fgColor-attention, #9a6700);
  background: var(--bgColor-danger-emphasis, #cf222e);
  animation: wedding-carpet var(--show) both;
}
.wedding-roll {
  left: calc(50vw - 250px);
  bottom: 2px;
  width: 18px;
  height: 18px;
  border: 3px solid var(--fgColor-attention, #9a6700);
  border-radius: 50%;
  background: var(--bgColor-danger-emphasis, #cf222e);
  animation: wedding-roll var(--show) both;
}
.wedding-officiant { left: calc(50vw - 31px); align-items: center; animation: wedding-officiant var(--show) both; }
.wedding-officiant .moo { position: absolute; margin: 0; left: 50%; translate: -50% 0; }
.wedding-officiant .moo:first-child { bottom: calc(100% + 40px); animation: wedding-gather var(--show) step-end both; }
.wedding-officiant .moo:nth-child(2) { bottom: calc(100% + 64px); animation: wedding-merged var(--show) step-end both; }
.wedding-robe {
  position: relative;
  width: 58px;
  height: 34px;
  margin-top: -2px;
  border-radius: 12px 12px 0 0;
  background: var(--bgColor-done-emphasis, #8250df);
}
.wedding-robe::before {
  content: "";
  position: absolute;
  left: 24px;
  top: 0;
  width: 10px;
  height: 7px;
  background: var(--bgColor-default, #ffffff);
}
.wedding-book {
  position: absolute;
  left: 11px;
  top: 12px;
  width: 36px;
  height: 14px;
  border: 1px solid var(--fgColor-accent, #0969da);
  background:
    linear-gradient(90deg, transparent 47%, var(--fgColor-accent, #0969da) 47% 53%, transparent 53%),
    repeating-linear-gradient(transparent 0 3px, var(--borderColor-default, #d1d9e0) 3px 4px),
    var(--bgColor-default, #ffffff);
  animation: wedding-read 1400ms ease-in-out infinite alternate;
}
.wedding-pews-left { left: max(4px, calc(50vw - 430px)); animation: wedding-set var(--show) both; }
.wedding-pews-right { left: min(calc(100vw - 160px), calc(50vw + 280px)); animation: wedding-set var(--show) both; }
.wedding-row { position: relative; display: flex; gap: 4px; }
.wedding-row-back { margin-left: 22px; animation: wedding-back var(--show) both; }
.wedding-row-front { margin-top: -12px; animation: wedding-front var(--show) both; }
.wedding-pew {
  position: absolute;
  left: -6px;
  right: -6px;
  bottom: -4px;
  height: 12px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--fgColor-attention, #9a6700) 70%, var(--bgColor-default, #ffffff));
}
.wedding-guest pre { font-size: 10px; padding: 2px 5px; }
.wedding-guest { animation: wedding-bob 900ms ease-in-out var(--d) infinite alternate; }
.wedding-bow { position: absolute; left: calc(5px + 3.2em); top: -3px; color: var(--fgColor-done, #8250df); font-size: 11px; }
.wedding-crier .eyes .open { animation: wedding-eyes-open-crier var(--show) step-end both; }
.wedding-crier .eyes .shut { animation: wedding-eyes-shut-crier var(--show) step-end both; }
.wedding-crier { animation: wedding-sob 260ms ease-in-out infinite alternate; }
.wedding-tears { position: absolute; inset: 0; animation: wedding-crying var(--show) step-end both; }
.wedding-tear {
  position: absolute;
  top: calc(2px + 1.9em);
  width: 3px;
  height: 5px;
  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
  background: var(--fgColor-accent, #0969da);
  animation: wedding-tear 600ms ease-in infinite;
}
.wedding-tear:first-child { left: calc(5px + 1.1em); }
.wedding-tear:nth-child(2) { left: calc(5px + 2.3em); animation-delay: -300ms; }
.wedding-sniff {
  position: absolute;
  left: 100%;
  top: -10px;
  color: var(--fgColor-muted, #59636e);
  font: italic 600 11px/1 ${SANS};
}
.wedding-rice { position: absolute; left: 0; top: 0; }
.wedding-grain {
  position: absolute;
  top: 0;
  width: 6px;
  height: 3px;
  border: 1px solid var(--fgColor-muted, #59636e);
  border-radius: 50%;
  background: var(--bgColor-default, #ffffff);
  animation:
    wedding-rice-x calc(var(--show) * 0.08) linear calc(var(--show) * var(--at)) both,
    wedding-rice-y calc(var(--show) * 0.08) calc(var(--show) * var(--at)) both;
}
.wedding-ring {
  bottom: 64px;
  width: 14px;
  height: 14px;
  border: 3px solid var(--fgColor-attention, #9a6700);
  border-radius: 50%;
  box-shadow: 0 0 6px var(--fgColor-attention, #9a6700);
}
.wedding-ring::after {
  content: "";
  position: absolute;
  left: 2px;
  top: -9px;
  width: 6px;
  height: 6px;
  rotate: 45deg;
  background: var(--fgColor-accent, #0969da);
}
.wedding-ring-a { left: calc(50vw - 80px); animation: wedding-ring-a var(--show) both; }
.wedding-ring-b { left: calc(50vw + 62px); animation: wedding-ring-b var(--show) both; }
.wedding-cake { left: calc(50vw - 51px); align-items: center; animation: wedding-cake var(--show) both; }
.wedding-topper { color: var(--fgColor-danger, #d1242f); font: 700 18px/1 ${SANS}; }
.wedding-tier {
  position: relative;
  display: grid;
  place-items: center;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-top: 4px solid color-mix(in srgb, var(--bgColor-danger-emphasis, #cf222e) 50%, var(--bgColor-default, #ffffff));
  border-radius: 4px 4px 2px 2px;
  background:
    radial-gradient(circle, var(--fgColor-done, #8250df) 1px, transparent 1.5px) 0 70% / 8px 100% repeat-x,
    var(--bgColor-default, #ffffff);
}
.wedding-tier-top { width: 44px; height: 20px; }
.wedding-tier-mid { width: 68px; height: 24px; }
.wedding-tier-base {
  width: 94px;
  height: 30px;
  color: var(--fgColor-accent, #0969da);
  font: 700 14px/1 var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
  background: var(--bgColor-default, #ffffff);
}
.wedding-cart { position: relative; width: 102px; height: 5px; border-radius: 2px; background: var(--fgColor-muted, #59636e); }
.wedding-wheel {
  position: absolute;
  top: 3px;
  width: 9px;
  height: 9px;
  border: 2px solid var(--fgColor-muted, #59636e);
  border-radius: 50%;
  background: linear-gradient(90deg, transparent 40%, var(--fgColor-muted, #59636e) 40% 60%, transparent 60%), var(--bgColor-default, #ffffff);
  animation: wedding-wheel var(--show) both;
}
.wedding-wheel:first-child { left: 6px; }
.wedding-wheel:last-child { right: 6px; }
.wedding-bells { left: calc(50vw - 34px); bottom: 186px; flex-direction: row; gap: 18px; animation: wedding-bells var(--show) both; }
.wedding-bell { display: inline-block; font: 22px/1 ${SANS}; transform-origin: 50% 0; animation: wedding-swing 420ms ease-in-out infinite alternate; }
.wedding-bell:last-of-type { animation-delay: -420ms; }
.wedding-ding {
  position: absolute;
  top: -20px;
  color: var(--fgColor-attention, #9a6700);
  font: italic 800 13px/1 ${SANS};
  animation: wedding-ding 840ms steps(1) infinite;
}
.wedding-ding:last-child { left: 46px; animation-delay: -420ms; }
.wedding-dove {
  left: calc(50vw - 12px);
  bottom: 220px;
  font: 24px/1 ${SANS};
  animation:
    wedding-dove calc(var(--show) * 0.16) ease-in calc(var(--show) * var(--at)) both,
    wedding-flap 240ms ease-in-out infinite alternate;
}
.wedding-train {
  left: calc(50vw - 470px);
  flex-direction: row;
  align-items: flex-end;
  gap: 10px;
  width: 290px;
  animation: wedding-train var(--show) both;
}
.wedding-train::before {
  content: "";
  position: absolute;
  left: 10px;
  right: -30px;
  bottom: 9px;
  height: 1px;
  background: var(--fgColor-muted, #59636e);
}
.wedding-can {
  position: relative;
  padding: 3px 4px;
  border: 1px solid var(--fgColor-muted, #59636e);
  border-radius: 3px;
  background: linear-gradient(90deg, color-mix(in srgb, var(--fgColor-muted, #59636e) 35%, var(--bgColor-default, #ffffff)), var(--bgColor-default, #ffffff) 40%, color-mix(in srgb, var(--fgColor-muted, #59636e) 45%, var(--bgColor-default, #ffffff)));
  color: var(--fgColor-default, #1f2328);
  font: 700 9px/1 var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
  transform-origin: 100% 50%;
  animation: wedding-rattle 180ms ease-in-out infinite alternate;
}
.wedding-can:nth-child(2) { animation-delay: -90ms; }
.wedding-justmerged {
  position: relative;
  margin-bottom: 4px;
  padding: 3px 8px;
  border: 2px solid var(--fgColor-accent, #0969da);
  border-radius: 4px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-accent, #0969da);
  font: 900 12px/1.1 ${SANS};
  letter-spacing: 1px;
  white-space: nowrap;
  rotate: -5deg;
  animation: wedding-rattle 260ms ease-in-out infinite alternate;
}
.wedding-trails { left: calc(50vw - 40px); bottom: 110px; animation: wedding-trailing var(--show) step-end both; }
.wedding-trail { color: var(--fgColor-danger, #d1242f); font-size: 16px; animation: wedding-rise 1200ms ease-out infinite; }
.wedding-trail:nth-child(2) { left: 30px; animation-delay: -400ms; color: var(--fgColor-done, #8250df); }
.wedding-trail:nth-child(3) { left: -26px; animation-delay: -800ms; }
.wedding-petals { inset: 0; bottom: 0; }
.wedding-petal {
  position: absolute;
  top: -16px;
  left: var(--x);
  width: 9px;
  height: 7px;
  border-radius: 0 80% 0 80%;
  background: color-mix(in srgb, var(--c) 70%, var(--bgColor-default, #ffffff));
  animation: wedding-petal calc(var(--show) * 0.3) linear calc(var(--show) * var(--at)) both;
}
${poseKeyframes()}
@keyframes wedding-left {
  0%, 2% { transform: translateX(var(--offstage-left)); }
  10% { transform: translateX(${LEFT_SPOT}); }
  11.8% { transform: translateX(calc(50vw - 168px)); }
  13%, 62% { transform: translateX(${LEFT_SPOT}); }
  65%, 69% { transform: translateX(${LEFT_CLOSE}); }
  71%, 84% { transform: translateX(${LEFT_SPOT}); }
  86.5%, 100% { transform: translateX(calc(50vw - 110px)); }
}
@keyframes wedding-right {
  0%, 2% { transform: translateX(var(--offstage-right)); }
  10% { transform: translateX(${RIGHT_SPOT}); }
  11.8% { transform: translateX(calc(50vw + 28px)); }
  13%, 62% { transform: translateX(${RIGHT_SPOT}); }
  65%, 69% { transform: translateX(${RIGHT_CLOSE}); }
  71%, 100% { transform: translateX(${RIGHT_SPOT}); }
}
@keyframes wedding-face { 0% { scale: -1 1; } 85% { scale: 1 1; } 100% { scale: 1 1; } }
@keyframes wedding-exit {
  0%, 86.5% { transform: none; animation-timing-function: ease-in; }
  99%, 100% { transform: translateX(calc(50vw + 600px)); }
}
@keyframes wedding-vow { 0% { opacity: 0; } 56% { opacity: 1; } 70%, 100% { opacity: 0; } }
@keyframes wedding-reply { 0% { opacity: 0; } 60% { opacity: 1; } 70%, 100% { opacity: 0; } }
@keyframes wedding-gather { 0% { opacity: 0; } 41% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes wedding-merged { 0% { opacity: 0; } 65.5% { opacity: 1; } 69.5%, 100% { opacity: 0; } }
@keyframes wedding-eyes-open { 0% { opacity: 1; } 65% { opacity: 0; } 69.5%, 100% { opacity: 1; } }
@keyframes wedding-eyes-shut { 0% { opacity: 0; } 65% { opacity: 1; } 69.5%, 100% { opacity: 0; } }
@keyframes wedding-eyes-open-crier { 0% { opacity: 1; } 41% { opacity: 0; } 70%, 100% { opacity: 1; } }
@keyframes wedding-eyes-shut-crier { 0% { opacity: 0; } 41% { opacity: 1; } 70%, 100% { opacity: 0; } }
@keyframes wedding-crying { 0% { opacity: 0; } 41% { opacity: 1; } 70%, 100% { opacity: 0; } }
@keyframes wedding-angry { 0% { opacity: 1; } 16.5%, 100% { opacity: 0; } }
@keyframes wedding-jitter { from { translate: -1px 0; } to { translate: 1px -1px; } }
@keyframes wedding-blush { 0%, 17.5% { opacity: 0; } 20%, 88% { opacity: 1; } 90%, 100% { opacity: 0; } }
@keyframes wedding-dress {
  0%, 44% { opacity: 0; translate: 0 -70px; }
  45% { opacity: 1; translate: 0 -70px; animation-timing-function: ease-in; }
  48% { translate: 0 2px; }
  49%, 100% { opacity: 1; translate: 0 0; }
}
@keyframes wedding-sign {
  0%, 3.5% { opacity: 0; transform: scale(0.6); }
  4.5% { opacity: 1; transform: scale(1.1); }
  5.5% { opacity: 0.25; transform: scale(1); }
  6% { opacity: 1; }
  8% { opacity: 1; transform: rotate(-2deg); }
  8.6% { opacity: 0.2; }
  9.2% { opacity: 1; transform: rotate(2deg); }
  11% { opacity: 1; transform: rotate(-1deg); }
  12% { opacity: 0.4; }
  12.6% { opacity: 1; filter: none; transform: none; }
  13.4% { opacity: 0.3; filter: grayscale(1); }
  14% { opacity: 0.8; filter: grayscale(1); transform: rotate(6deg) translateY(4px); }
  16.5%, 100% { opacity: 0; filter: grayscale(1); transform: rotate(14deg) translateY(40px) scale(0.5); }
}
@keyframes wedding-pfft {
  0%, 14% { opacity: 0; transform: none; }
  15% { opacity: 1; transform: none; }
  19.5%, 100% { opacity: 0; transform: translate(14px, -40px) scale(1.4); }
}
@keyframes wedding-gaze {
  0%, 17% { opacity: 0; scale: 0 1; }
  19% { opacity: 1; scale: 1 1; }
  21% { opacity: 0.4; } 22% { opacity: 1; }
  25%, 100% { opacity: 0; scale: 1 1; }
}
@keyframes wedding-float {
  0% { opacity: 0; transform: translate(0, 0) scale(0.3); }
  12% { opacity: 1; transform: translate(calc(var(--x) * 0.2), calc(var(--y) * 0.2)) scale(1.1); }
  40% { transform: translate(calc(var(--x) * 0.5 + 8px), calc(var(--y) * 0.55)) scale(1); }
  70% { opacity: 1; transform: translate(calc(var(--x) * 0.8 - 8px), calc(var(--y) * 0.8)) scale(1); }
  100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(0.9); }
}
@keyframes wedding-pop {
  0% { opacity: 0; transform: none; scale: 0.3; }
  20% { opacity: 1; scale: 1.2; }
  100% { opacity: 0; transform: translate(var(--x), var(--y)); scale: 0.6; }
}
@keyframes wedding-kiss {
  0%, 64% { opacity: 0; scale: 0; }
  65.5% { opacity: 1; scale: 1.4; }
  66.5% { scale: 1; } 67.5% { scale: 1.25; } 68.5% { opacity: 1; scale: 1; }
  70.5%, 100% { opacity: 0; scale: 0.6; translate: 0 -30px; }
}
@keyframes wedding-glow { 0%, 28% { opacity: 0; } 34%, 86% { opacity: 0.55; } 94%, 100% { opacity: 0; } }
@keyframes wedding-arch {
  0%, 27% { opacity: 1; clip-path: inset(100% -20px -20px -20px); }
  33.5% { clip-path: inset(-20px -20px -20px -20px); }
  88% { opacity: 1; clip-path: inset(-20px); }
  95%, 100% { opacity: 0; clip-path: inset(-20px); }
}
@keyframes wedding-set { 0%, 88% { opacity: 1; } 95%, 100% { opacity: 0; } }
@keyframes wedding-carpet {
  0%, 30% { opacity: 1; clip-path: inset(-4px 100% -4px 0); }
  36% { clip-path: inset(-4px 0 -4px 0); }
  88% { opacity: 1; clip-path: inset(-4px 0 -4px 0); }
  95%, 100% { opacity: 0; clip-path: inset(-4px 0 -4px 0); }
}
@keyframes wedding-roll {
  0%, 29.5% { opacity: 0; transform: none; }
  30% { opacity: 1; transform: none; }
  36% { opacity: 1; transform: translateX(480px) rotate(900deg) scale(0.5); }
  37%, 100% { opacity: 0; transform: translateX(480px) scale(0.3); }
}
@keyframes wedding-officiant {
  0%, 33.5% { opacity: 0; transform: translateY(30px) scale(0.3); }
  36% { opacity: 1; transform: translateY(-6px) scale(1.08); }
  37.5%, 67% { opacity: 1; transform: none; }
  70.5%, 100% { opacity: 0; transform: translateY(60px); }
}
@keyframes wedding-read { from { rotate: -3deg; } to { rotate: 3deg; } }
@keyframes wedding-back { 0%, 37% { opacity: 0; transform: translateY(24px); } 39.5%, 100% { opacity: 1; transform: none; } }
@keyframes wedding-front { 0%, 39% { opacity: 0; transform: translateY(24px); } 41.5%, 100% { opacity: 1; transform: none; } }
@keyframes wedding-bob { from { translate: 0 0; } to { translate: 0 -3px; } }
@keyframes wedding-sob { from { rotate: -3deg; } to { rotate: 3deg; } }
@keyframes wedding-tear { 0% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(16px); } }
@keyframes wedding-rice-x { 0% { translate: 0 0; } 100% { translate: var(--dx) 0; } }
@keyframes wedding-rice-y {
  0% { opacity: 0; transform: translateY(0); animation-timing-function: ease-out; }
  4% { opacity: 1; }
  45% { transform: translateY(var(--up)) rotate(var(--r)); animation-timing-function: ease-in; }
  90% { opacity: 1; }
  100% { opacity: 0; transform: translateY(40px) rotate(calc(var(--r) * 2)); }
}
@keyframes wedding-ring-a {
  0%, 49.5% { opacity: 0; transform: scale(0.3); }
  50.5% { opacity: 1; transform: scale(1); animation-timing-function: ease-out; }
  53% { transform: translate(72px, -64px) rotate(180deg); animation-timing-function: ease-in; }
  55.5% { opacity: 1; transform: translate(142px, 0) rotate(360deg); }
  57.5%, 100% { opacity: 0; transform: translate(142px, 0) scale(0.3); }
}
@keyframes wedding-ring-b {
  0%, 49.5% { opacity: 0; transform: scale(0.3); }
  50.5% { opacity: 1; transform: scale(1); animation-timing-function: ease-out; }
  53% { transform: translate(-70px, -40px) rotate(-180deg); animation-timing-function: ease-in; }
  55.5% { opacity: 1; transform: translate(-142px, 0) rotate(-360deg); }
  57.5%, 100% { opacity: 0; transform: translate(-142px, 0) scale(0.3); }
}
@keyframes wedding-cake {
  0%, 68% { transform: translateX(calc(-50vw - 160px)); animation-timing-function: ease-out; }
  73%, 82% { transform: none; animation-timing-function: ease-in; }
  85.5%, 100% { transform: translateX(calc(-50vw - 160px)); }
}
@keyframes wedding-wheel {
  0%, 68% { rotate: -900deg; animation-timing-function: ease-out; }
  73%, 82% { rotate: 0deg; animation-timing-function: ease-in; }
  85.5%, 100% { rotate: -900deg; }
}
@keyframes wedding-bells {
  0%, 70% { opacity: 0; transform: scale(0.4); }
  71.5%, 86% { opacity: 1; transform: none; }
  88%, 100% { opacity: 0; transform: none; }
}
@keyframes wedding-swing { from { rotate: -24deg; } to { rotate: 24deg; } }
@keyframes wedding-ding { 0% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes wedding-dove {
  0% { opacity: 0; transform: none; }
  6% { opacity: 1; }
  80% { opacity: 1; }
  100% { opacity: 0; transform: translate(var(--dx), -70vh) scale(var(--s)); }
}
@keyframes wedding-flap { from { scale: 1 1; } to { scale: 1 0.7; } }
@keyframes wedding-train {
  0%, 85% { opacity: 0; scale: 0.4; }
  86.5%, 100% { opacity: 1; scale: 1; }
}
@keyframes wedding-rattle { from { rotate: -7deg; translate: 0 0; } to { rotate: 6deg; translate: 0 -2px; } }
@keyframes wedding-trailing { 0% { opacity: 0; } 86.5% { opacity: 1; } 99%, 100% { opacity: 0; } }
@keyframes wedding-rise { 0% { opacity: 0; transform: none; } 20% { opacity: 1; } 100% { opacity: 0; transform: translate(-30px, -60px); } }
@keyframes wedding-petal {
  0% { opacity: 0; transform: none; }
  3% { opacity: 1; }
  33% { transform: translate(var(--sway), 33vh) rotate(var(--r)); }
  66% { transform: translate(calc(var(--sway) * -0.6), 66vh) rotate(calc(var(--r) * 2)); }
  97% { opacity: 1; }
  100% { opacity: 0; transform: translate(var(--sway), calc(100vh + 30px)) rotate(calc(var(--r) * 3)); }
}
`,
  build: (left, right) => {
    const petals = actor(
      "wedding-petals",
      ...Array.from({ length: 34 }, (_, index) =>
        el("span", {
          class: "wedding-petal",
          style: `--x: ${(index * 41) % 100}vw; --at: ${(0.18 + ((index * 7) % 16) * 0.03).toFixed(2)}; --sway: ${((index * 13) % 9) * 10 - 40}px; --r: ${((index * 7) % 5) * 70 + 120}deg; --c: ${BLOOMS[index % 2]}`,
        }),
      ),
    );
    const officiantHead = otherCow(cowHead());
    const robe = el("div", { class: "wedding-robe" });
    robe.append(el("div", { class: "wedding-book" }));
    const cake = actor(
      "wedding-cake",
      prop("wedding-topper", "♥"),
      el("div", { class: "wedding-tier wedding-tier-top" }),
      el("div", { class: "wedding-tier wedding-tier-mid" }),
      el("div", { class: "wedding-tier wedding-tier-base" }, "main"),
      (() => {
        const cart = el("div", { class: "wedding-cart" });
        cart.append(el("span", { class: "wedding-wheel" }), el("span", { class: "wedding-wheel" }));
        return cart;
      })(),
    );
    const bells = actor("wedding-bells", prop("wedding-bell", "🔔"), prop("wedding-bell", "🔔"), prop("wedding-ding", "ding"), prop("wedding-ding", "dong"));
    const doves = DOVES.map(([dx, at, size]) => {
      const dove = actor("wedding-dove", el("span", { style: `display: inline-block; scale: ${dx < 0 ? 1 : -1} 1` }, "🕊️"));
      dove.setAttribute("style", `--dx: ${dx}px; --at: ${at}; --s: ${size}`);
      return dove;
    });
    const couple = el("div", { class: "wedding-couple" });
    couple.append(
      actor(
        "wedding-train",
        prop("wedding-can", "<<<<<<<"),
        prop("wedding-can", "======="),
        prop("wedding-can", ">>>>>>>"),
        prop("wedding-justmerged", "JUST MERGED ♥"),
      ),
      spouse("left", left, prop("wedding-hat show-hat")),
      spouse("right", right, prop("wedding-veil"), prop("wedding-crown", "✿❀✿")),
      actor("wedding-trails", prop("wedding-trail", "♥"), prop("wedding-trail", "♥"), prop("wedding-trail", "♥")),
    );
    return [
      actor("wedding-glow"),
      arch(),
      bells,
      actor("wedding-officiant", bubble("We gather here to merge these two."), bubble("Merged! ♥"), officiantHead, robe),
      pews("left"),
      pews("right"),
      actor("wedding-carpet"),
      actor("wedding-roll"),
      actor("wedding-sign", el("b", {}, "💥 CONFLICT")),
      actor("wedding-pfft", el("span", {}, "pfft…")),
      actor("wedding-gaze"),
      burst("wedding-heart", 10, ["♥", "♥", "❤"], 0.19, 0.08, 40, 140, 150),
      burst("wedding-note", 6, ["♪", "♫"], 0.2, 0.08, 20, 160, 170),
      couple,
      actor("wedding-ring wedding-ring-a"),
      actor("wedding-ring wedding-ring-b"),
      burst("wedding-spark", 8, ["✦", "✧"], 0.533, 0.01, 0, 315, 60),
      actor("wedding-kiss", el("span", {}, "♥")),
      burst("wedding-kissheart", 8, ["♥"], 0.655, 0.01, 0, 315, 80),
      cake,
      ...doves,
      petals,
    ];
  },
};
