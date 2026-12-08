import type { ConflictLines } from "../core/cow-families";
import { actor, bubble, cowWith, otherCow, prop, SANS, type Show } from "./cow-parts";
import { el } from "./dom";
import { PIXEL_COW_ANIMATIONS, PIXEL_COW_SHEET } from "./pixel-cow";

/** How long the film runs. */
const MS = 15_000;

/** @param ms A moment of the film. @returns It as a keyframe, in percent of the film. */
function at(ms: number): string {
  return `${Math.round((ms / MS) * 10_000) / 100}%`;
}

/** Where the hall of copies vanishes, in percent of the rift: they recede toward it and fold into it. */
const VANISH = { x: 50, y: 24 };

/** How much smaller each copy down the middle of the hall is than the one in front of it. */
const SHRINK = 0.68;

/** How many copies stand one behind the other down the middle of the hall. */
const TUNNEL = 8;

/** How much smaller each mirror along a wall is than the one in front of it. */
const WALL_SHRINK = 0.76;

/** How many mirrors hang along each row of each wall. */
const WALL_DEPTH = 4;

/** Where each row of mirrors starts at the front, in percent of the rift's height. */
const WALL_ROWS = [40, 72];

/** The moments of the film, in milliseconds. */
const T = {
  arrived: 1700,
  moo: 1500,
  reply: 2400,
  hush: 4200,
  crack: 3800,
  open: 4300,
  opened: 5000,
  copies: 4800,
  chatter: 6000,
  fold: 8800,
  folded: 11_700,
  blink: 11_950,
  meet: 12_300,
  shake: 12_700,
  seal: 12_900,
  flash: 13_350,
  leave: 13_600,
  gone: 14_900,
};

/** How each universe's pair differs from ours. */
interface Variant {
  name: string;
  eyes: string;
  hat?: "party" | "top" | "crown";
  pixel?: boolean;
}

/** Ours, as they look in this universe. */
const PLAIN: Variant = { name: "plain", eyes: "oo" };

const VARIANTS: Variant[] = [
  { name: "party", eyes: "oo", hat: "party" },
  { name: "accent", eyes: "OO" },
  { name: "upside", eyes: "oo" },
  { name: "pixel", eyes: "oo", pixel: true },
  { name: "tiny", eyes: "oo" },
  { name: "royal", eyes: "oo", hat: "crown" },
  { name: "shades", eyes: "■■" },
  { name: "starry", eyes: "**" },
  { name: "dapper", eyes: "oo", hat: "top" },
  { name: "ghost", eyes: "oo" },
  { name: "mirror", eyes: "oo" },
  { name: "dizzy", eyes: "@@" },
  { name: "sleepy", eyes: "--", hat: "party" },
];

/** A universe in the hall: where it hangs, how far back, and when it comes and goes. */
interface Portal {
  kind: "frame" | "wall";
  variant: Variant;
  /** Its place, in percent of the rift, for a wall mirror. */
  x: number;
  y: number;
  /** How far back it hangs: 1 in front, smaller further back. */
  depth: number;
  appear: number;
  fold: number;
  /** Which cow speaks in it, if any. */
  speaker?: "left" | "right";
}

/** @returns Every universe in the hall, the furthest first so the nearer ones cover them. */
function portals(): Portal[] {
  const frames: Portal[] = Array.from({ length: TUNNEL }, (_, k) => ({
    kind: "frame",
    variant: VARIANTS[k % VARIANTS.length] ?? PLAIN,
    x: VANISH.x,
    y: VANISH.y,
    depth: SHRINK ** k,
    appear: T.copies + k * 190,
    fold: T.fold + 1500 + k * 150,
    speaker: k < 4 ? (k % 2 === 0 ? "left" : "right") : undefined,
  }));
  const walls: Portal[] = [];
  for (let i = 0; i < WALL_DEPTH; i++) {
    for (const [row, y0] of WALL_ROWS.entries()) {
      for (const side of [-1, 1]) {
        const order = i * 4 + row * 2 + (side + 1) / 2;
        const depth = WALL_SHRINK ** i;
        walls.push({
          kind: "wall",
          variant: VARIANTS[(order + TUNNEL) % VARIANTS.length] ?? PLAIN,
          x: VANISH.x + side * 38 * depth,
          y: VANISH.y + (y0 - VANISH.y) * depth,
          depth,
          appear: T.copies + 200 + order * 95,
          fold: T.fold + order * 95,
          speaker: i === 0 ? (order % 2 === 0 ? "left" : "right") : undefined,
        });
      }
    }
  }
  return [...frames.toReversed(), ...walls.toReversed()];
}

const PORTALS = portals();

/** @param eyes Her eyes. @returns A little cow in another universe, drawn like ours. */
function miniCow(eyes: string): string {
  return `            ^__^\n    _______/(${eyes})\n/\\/(       /(__)\n   | w----||\n   ||     ||`;
}

/**
 * @param portal The universe.
 * @param index Its place among them, for its class.
 * @param lines What its cows say.
 * @returns The universe: a mirror with a squabbling pair in it.
 */
function universe(portal: Portal, index: number, [left, right]: ConflictLines): HTMLElement {
  const { variant } = portal;
  const cow = (side: "l" | "r") => {
    if (variant.pixel) return el("div", { class: `multiverse-mini multiverse-sprite multiverse-${side}` });
    const mini = el("pre", { class: `multiverse-mini multiverse-${side}` }, miniCow(variant.eyes));
    if (variant.hat) mini.append(el("span", { class: `multiverse-hat multiverse-hat-${variant.hat}` }, variant.hat === "crown" ? "♛" : ""));
    return mini;
  };
  const minis = el("div", { class: "multiverse-minis" });
  minis.append(cow("l"), cow("r"));
  const pair = el("div", { class: `multiverse-pair multiverse-v-${variant.name}` });
  if (portal.speaker) {
    pair.append(el("div", { class: `multiverse-say multiverse-say-${portal.speaker}` }, portal.speaker === "left" ? left : right));
  }
  pair.append(minis);
  const glass = el("div", { class: "multiverse-glass" });
  glass.append(pair);
  const outer = el("div", { class: `multiverse-portal multiverse-${portal.kind} multiverse-p${index}` });
  outer.append(glass);
  return outer;
}

/** @returns The rules that place each universe and time its coming and going. */
function portalRules(): string {
  return PORTALS.map((portal, index) => {
    const place =
      portal.kind === "wall" ? `left: ${portal.x.toFixed(2)}%; top: ${portal.y.toFixed(2)}%; --depth: ${portal.depth.toFixed(3)};` : `--depth: ${portal.depth.toFixed(3)};`;
    return `.multiverse-p${index} { ${place} animation-delay: ${portal.fold}ms; }
.multiverse-p${index} > .multiverse-glass { animation-delay: ${portal.appear}ms; }
.multiverse-p${index} .multiverse-mini { animation-delay: -${(index * 173) % 700}ms; }
.multiverse-p${index} .multiverse-sprite { animation-delay: -${(index * 173) % 700}ms, -${(index * 97) % 667}ms; }
.multiverse-p${index} .multiverse-say { animation-delay: ${T.chatter + ((index * 211) % 1600)}ms; }`;
  }).join("\n");
}

/** @param points The corners, x and y in percent. @returns A clip path through them. */
function polygon(points: [number, number][]): string {
  return `polygon(${points.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(", ")})`;
}

/** @returns The tear in the world: a long lens, wide in the middle, with jagged lips. */
function tear(): string {
  const steps = 30;
  const lip = (seed: number) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const x = (100 * i) / steps;
      const open = Math.sin((Math.PI * i) / steps) ** 0.3;
      const jag = i === 0 || i === steps ? 0 : 0.8 + (0.2 * ((i * seed) % 5)) / 4;
      return [x, 50 * open * jag] as [number, number];
    });
  const top = lip(7).map(([x, half]) => [x, 50 - half] as [number, number]);
  const bottom = lip(3).map(([x, half]) => [x, 50 + half] as [number, number]);
  return polygon([...top, ...bottom.toReversed()]);
}

/** @returns The crack the tear starts as: a thin zigzag of light across the screen. */
function seam(): string {
  const steps = 40;
  const edge = Array.from({ length: steps + 1 }, (_, i) => [(100 * i) / steps, i % 2 === 0 ? 10 : 50 + ((i * 7) % 3) * 10] as [number, number]);
  return polygon([...edge, ...edge.toReversed().map(([x, y]) => [x, y + 40] as [number, number])]);
}

/** Where the sparks crackle along the crack, in vw, and whether they point down. */
const SPARKS: [number, boolean][] = [
  [12, false],
  [24, true],
  [35, false],
  [46, true],
  [55, false],
  [64, true],
  [76, false],
  [88, true],
];

/** @param side Which cow. @returns How she walks in, startles back, steps up to shake hooves and leaves with the other. */
function walk(side: "left" | "right"): string {
  const left = side === "left";
  const cow = "var(--multiverse-cow)";
  const spot = left ? `calc(50vw - ${cow} - 40px)` : "calc(50vw + 40px)";
  const back = left ? `calc(50vw - ${cow} - 90px)` : "calc(50vw + 90px)";
  const meet = left ? `calc(50vw - ${cow} + 4px)` : "calc(50vw - 4px)";
  const away = left ? "calc(100vw + 60px)" : `calc(100vw + ${cow} + 60px)`;
  return `
@keyframes multiverse-walk-${side} {
  0% { transform: translateX(var(--offstage-${side})); }
  ${at(T.arrived)}, ${at(T.open + 100)} { transform: translateX(${spot}); animation-timing-function: ease-out; }
  ${at(T.open + 400)}, ${at(T.meet)} { transform: translateX(${back}); animation-timing-function: ease-in-out; }
  ${at(T.shake)}, ${at(T.leave)} { transform: translateX(${meet}); animation-timing-function: ease-in; }
  ${at(T.gone)}, 100% { transform: translateX(${away}); }
}`;
}

/** @param side Which cow. @returns How she butts the other, jumps at the crack, gazes up at the hall and shakes hooves. */
function pose(side: "left" | "right"): string {
  const left = side === "left";
  const toward = left ? 1 : -1;
  const flip = left ? "1 1" : "-1 1";
  const up = left ? -9 : 9;
  const butts = Array.from({ length: 4 }, (_, j) => {
    const start = T.moo + 300 + j * 520 + (left ? 0 : 260);
    return `${at(start)} { translate: 0 0; } ${at(start + 130)} { translate: ${toward * 16}px 0; } ${at(start + 300)} { translate: 0 0; }`;
  });
  const bobs = Array.from({ length: 4 }, (_, j) => {
    const start = T.shake + 80 + j * 180;
    return `${at(start)} { translate: 0 0; } ${at(start + 90)} { translate: 0 -5px; }`;
  });
  return `
@keyframes multiverse-pose-${side} {
  0% { translate: 0 0; rotate: 0deg; scale: ${flip}; }
  ${butts.join("\n  ")}
  ${at(T.open)} { translate: 0 0; rotate: 0deg; }
  ${at(T.open + 180)} { translate: 0 -18px; rotate: ${-toward * 6}deg; }
  ${at(T.open + 380)} { translate: 0 0; rotate: ${up}deg; }
  ${at(T.folded - 100)} { rotate: ${up}deg; }
  ${at(T.folded + 150)} { rotate: 0deg; }
  ${at(T.shake)} { translate: 0 0; }
  ${bobs.join("\n  ")}
  ${at(T.shake + 800)} { translate: 0 0; }
  ${at(T.leave - 1)} { scale: ${flip}; }
  ${at(T.leave)}, 100% { translate: 0 0; rotate: 0deg; scale: 1 1; }
}`;
}

/** @param side Which cow. @param moo What she says. @returns One of our two cows, with a gasp and a question ready. */
function ourCow(side: "left" | "right", moo: string): HTMLElement {
  return actor(`multiverse-${side}`, bubble(moo), prop("multiverse-mark multiverse-gasp", "!"), prop("multiverse-mark multiverse-huh", "?"), side === "left" ? cowWith() : otherCow(cowWith()));
}

/**
 * Two cows squabble until a jagged rift tears open above them, showing a hall of mirrors where two dozen other pairs, in
 * hats, colours, pixels or upside down, squabble over the same lines. The mirrors fold away one by one into the dark, and
 * the last pair left, ours, blinks, shakes hooves and leaves together as the rift seals with a flash.
 */
export const multiverse: Show<ConflictLines> = {
  ms: MS,
  css: `
.multiverse-left, .multiverse-right { --multiverse-cow: 142px; }
.multiverse-left { animation: multiverse-walk-left var(--show) linear both, multiverse-quake var(--show) linear both; }
.multiverse-right { animation: multiverse-walk-right var(--show) linear both, multiverse-quake var(--show) linear both; }
.multiverse-left .body { animation: multiverse-pose-left var(--show) both; }
.multiverse-right .body { animation: multiverse-pose-right var(--show) both; }
.multiverse-left .moo, .multiverse-right .moo { position: absolute; margin: 0; }
.multiverse-left .moo { left: 36px; bottom: calc(100% + 40px); animation: multiverse-moo var(--show) step-end both; }
.multiverse-right .moo { right: 36px; bottom: calc(100% + 8px); animation: multiverse-reply var(--show) step-end both; }
.multiverse-left .eyes .open, .multiverse-right .eyes .open { animation: multiverse-blink-open var(--show) step-end both; }
.multiverse-left .eyes .shut, .multiverse-right .eyes .shut { animation: multiverse-blink-shut var(--show) step-end both; }
.multiverse-mark {
  position: absolute;
  bottom: calc(100% + 2px);
  color: var(--fgColor-danger, #d1242f);
  font: 800 22px/1 ${SANS};
  opacity: 0;
}
.multiverse-left .multiverse-mark { left: 98px; }
.multiverse-right .multiverse-mark { right: 98px; }
.multiverse-gasp { animation: multiverse-gasp var(--show) both; }
.multiverse-huh { color: var(--fgColor-accent, #0969da); animation: multiverse-huh var(--show) both; }

/* The rift, its glowing edge, and the crack it opens from. */
.multiverse-edge {
  position: absolute;
  left: 4vw;
  width: 92vw;
  top: 6vh;
  height: 60vh;
  filter: drop-shadow(0 0 3px var(--fgColor-done, #8250df)) drop-shadow(0 0 10px var(--fgColor-accent, #0969da));
  animation: multiverse-tear var(--show) both, multiverse-quake var(--show) linear both;
}
.multiverse-rift {
  position: absolute;
  inset: 0;
  overflow: hidden;
  clip-path: ${tear()};
  background:
    radial-gradient(ellipse 30% 26% at ${VANISH.x}% ${VANISH.y}%, var(--bgColor-default, #ffffff), transparent),
    linear-gradient(180deg, color-mix(in srgb, var(--fgColor-done, #8250df) 14%, var(--bgColor-default, #ffffff)), color-mix(in srgb, var(--fgColor-accent, #0969da) 14%, var(--bgColor-default, #ffffff)));
}
.multiverse-vortex {
  position: absolute;
  left: ${VANISH.x - 150}%;
  top: ${VANISH.y - 150}%;
  width: 300%;
  height: 300%;
  background:
    repeating-conic-gradient(var(--fgColor-done, #8250df) 0deg 0.5deg, transparent 0.5deg 10deg),
    repeating-radial-gradient(circle, transparent 0 46px, var(--fgColor-accent, #0969da) 46px 47px);
  opacity: 0.22;
  animation: multiverse-swirl var(--show) linear both;
}
.multiverse-hall { position: absolute; inset: 0; transform-origin: ${VANISH.x}% ${VANISH.y}%; animation: multiverse-sway var(--show) ease-in-out both; }
.multiverse-seam {
  position: absolute;
  left: 4vw;
  width: 92vw;
  top: calc(36vh - 7px);
  height: 14px;
  clip-path: ${seam()};
  background: linear-gradient(90deg, var(--fgColor-accent, #0969da), var(--fgColor-done, #8250df), var(--fgColor-accent, #0969da));
  animation: multiverse-seam var(--show) both;
}
.multiverse-spark {
  position: absolute;
  top: calc(36vh - 40px);
  width: 22px;
  height: 34px;
  background: var(--fgColor-attention, #9a6700);
  clip-path: polygon(45% 0, 85% 0, 60% 38%, 92% 38%, 22% 100%, 42% 52%, 10% 52%);
  opacity: 0;
  animation: multiverse-crackle var(--show) step-end both;
}
.multiverse-spark-down { top: calc(36vh + 6px); scale: -1 -1; }
${SPARKS.map(([x], i) => `.multiverse-spark-${i} { left: ${x}vw; animation-delay: ${(i % 3) * 70}ms; }`).join("\n")}
.multiverse-flash {
  position: absolute;
  left: calc(50vw - 30vmin);
  top: calc(36vh - 30vmin);
  width: 60vmin;
  height: 60vmin;
  border-radius: 50%;
  background: radial-gradient(circle, var(--bgColor-default, #ffffff) 0 12%, var(--fgColor-done, #8250df) 24%, var(--fgColor-accent, #0969da) 38%, transparent 68%);
  animation: multiverse-flash var(--show) both;
}
.multiverse-flare {
  position: absolute;
  left: 0;
  width: 100vw;
  top: calc(36vh - 3px);
  height: 6px;
  background: linear-gradient(90deg, transparent, var(--fgColor-done, #8250df) 30%, var(--bgColor-default, #ffffff) 50%, var(--fgColor-done, #8250df) 70%, transparent);
  animation: multiverse-flare var(--show) both;
}

/* The universes: mirrors down the middle of the hall, one behind the other, and along its walls. */
.multiverse-hall { --mini: clamp(4px, min(1.3vh, 0.8vw), 10px); }
.multiverse-portal { position: absolute; animation: multiverse-fold 600ms ease-in both; }
.multiverse-frame {
  left: 31%;
  width: 38%;
  top: 5%;
  height: 80%;
  transform-origin: 50% ${(((VANISH.y - 5) / 80) * 100).toFixed(1)}%;
  transform: scale(var(--depth));
  font-size: var(--mini);
  animation-name: multiverse-fold-frame;
  animation-duration: 500ms;
}
.multiverse-frame > .multiverse-glass {
  position: absolute;
  inset: 0;
  border: 0.45em solid var(--fgColor-done, #8250df);
  border-radius: 1.4em;
  box-shadow: 0 0 1.2em var(--fgColor-done, #8250df), inset 0 0 1.2em var(--fgColor-accent, #0969da);
  transform-origin: inherit;
}
.multiverse-frame:nth-child(even) > .multiverse-glass { border-color: var(--fgColor-accent, #0969da); }
.multiverse-frame .multiverse-pair { position: absolute; left: 50%; bottom: 0.6em; translate: -50% 0; }
.multiverse-wall {
  width: 27em;
  height: 12.5em;
  font-size: calc(var(--mini) * 0.5);
  transform: translate(-50%, -50%) scale(var(--depth));
}
.multiverse-wall > .multiverse-glass {
  position: absolute;
  inset: 0;
  border: 0.6em solid var(--fgColor-done, #8250df);
  border-radius: 45% / 40%;
  background:
    linear-gradient(120deg, transparent 30%, color-mix(in srgb, var(--fgColor-accent, #0969da) 18%, transparent) 40%, transparent 50%),
    radial-gradient(ellipse, var(--bgColor-default, #ffffff) 40%, color-mix(in srgb, var(--fgColor-done, #8250df) 25%, var(--bgColor-default, #ffffff)));
  box-shadow: 0 0 1.5em var(--fgColor-done, #8250df);
}
.multiverse-wall:nth-child(4n + 1) > .multiverse-glass, .multiverse-wall:nth-child(4n + 2) > .multiverse-glass { border-color: var(--fgColor-accent, #0969da); }
.multiverse-wall .multiverse-pair { position: absolute; left: 50%; bottom: 1.2em; translate: -50% 0; }
.multiverse-glass { animation: multiverse-appear 800ms cubic-bezier(0.2, 0.8, 0.3, 1.2) both; }
.multiverse-minis { display: flex; gap: 1.6em; align-items: flex-end; }
.multiverse-mini {
  position: relative;
  margin: 0;
  padding: 0.3em 0.6em;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 0.8em;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 1em/1.15 var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
  animation: multiverse-jab-l 700ms ease-in-out infinite alternate;
}
.multiverse-r { scale: -1 1; animation-name: multiverse-jab-r; }
.multiverse-say {
  position: absolute;
  bottom: calc(100% + 0.4em);
  padding: 0.2em 0.7em;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 1em;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 600 1.15em/1.3 ${SANS};
  white-space: nowrap;
  animation: multiverse-say 500ms cubic-bezier(0.2, 0.8, 0.3, 1.4) both;
}
.multiverse-say-left { left: 0; transform-origin: 20% 100%; }
.multiverse-say-right { right: 0; transform-origin: 80% 100%; }
.multiverse-hat { position: absolute; left: 8em; top: -1.1em; width: 1.3em; height: 1.5em; }
.multiverse-hat-party {
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
  background: repeating-linear-gradient(135deg, var(--fgColor-attention, #9a6700) 0 0.25em, var(--fgColor-danger, #d1242f) 0.25em 0.5em);
}
.multiverse-hat-top {
  clip-path: polygon(20% 0, 80% 0, 80% 82%, 100% 82%, 100% 100%, 0 100%, 0 82%, 20% 82%);
  background: var(--fgColor-default, #1f2328);
}
.multiverse-hat-crown { top: -1.35em; left: 7.95em; color: var(--fgColor-attention, #9a6700); font-size: 1.2em; line-height: 1; width: auto; height: auto; }
.multiverse-v-accent .multiverse-mini { color: var(--fgColor-accent, #0969da); border-color: var(--fgColor-accent, #0969da); }
.multiverse-v-dapper .multiverse-mini { color: var(--fgColor-success, #1a7f37); border-color: var(--fgColor-success, #1a7f37); }
.multiverse-v-royal .multiverse-mini { color: var(--fgColor-done, #8250df); border-color: var(--fgColor-done, #8250df); }
.multiverse-v-starry .multiverse-mini { color: var(--fgColor-attention, #9a6700); border-color: var(--fgColor-attention, #9a6700); }
.multiverse-v-dizzy .multiverse-mini { color: var(--fgColor-danger, #d1242f); border-color: var(--fgColor-danger, #d1242f); }
.multiverse-v-shades .multiverse-mini { background: var(--bgColor-muted, #f6f8fa); }
.multiverse-v-ghost .multiverse-mini { border-style: dashed; color: var(--fgColor-muted, #59636e); background: transparent; opacity: 0.6; }
.multiverse-v-upside .multiverse-minis { rotate: 180deg; }
.multiverse-v-tiny .multiverse-minis { scale: 0.5; transform-origin: 50% 100%; }
.multiverse-v-mirror .multiverse-l { scale: -1 1; }
.multiverse-v-mirror .multiverse-r { scale: 1 1; }
.multiverse-sprite {
  width: 7em;
  height: 7em;
  padding: 0;
  border: 0;
  background: url("${PIXEL_COW_SHEET}") no-repeat 0 -7em / ${24 * 7}em 21em;
  image-rendering: pixelated;
  scale: -1 1;
  animation: multiverse-jab-l 700ms ease-in-out infinite alternate, multiverse-pixel 667ms steps(${PIXEL_COW_ANIMATIONS.move.frames}) infinite;
}
.multiverse-sprite.multiverse-r { scale: 1 1; animation-name: multiverse-jab-r, multiverse-pixel; }
.multiverse-glow {
  position: absolute;
  left: ${VANISH.x}%;
  top: ${VANISH.y}%;
  translate: -50% -50%;
  color: var(--fgColor-done, #8250df);
  font: 700 48px/1 ${SANS};
  text-shadow: 0 0 12px var(--fgColor-accent, #0969da);
  animation: multiverse-glow var(--show) both;
}
.multiverse-shake {
  left: 50vw;
  bottom: 118px;
  translate: -50% 0;
  align-items: center;
  font: 30px/1 ${SANS};
  animation: multiverse-shake var(--show) both;
}
.multiverse-shake::before {
  content: "";
  position: absolute;
  inset: -14px;
  z-index: -1;
  border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, var(--fgColor-attention, #9a6700) 30%, transparent), transparent 70%);
}
.multiverse-shake span { position: absolute; color: var(--fgColor-attention, #9a6700); font-size: 16px; }
.multiverse-shake span:nth-child(1) { left: -22px; top: -12px; }
.multiverse-shake span:nth-child(2) { right: -24px; top: -4px; }
.multiverse-shake span:nth-child(3) { left: 6px; top: -30px; }
${portalRules()}

@keyframes multiverse-moo { 0% { opacity: 0; } ${at(T.moo)} { opacity: 1; } ${at(T.hush)}, 100% { opacity: 0; } }
@keyframes multiverse-reply { 0% { opacity: 0; } ${at(T.reply)} { opacity: 1; } ${at(T.hush)}, 100% { opacity: 0; } }
@keyframes multiverse-blink-open { 0% { opacity: 1; } ${at(T.blink)} { opacity: 0; } ${at(T.blink + 160)} { opacity: 1; } ${at(T.blink + 330)} { opacity: 0; } ${at(T.blink + 480)} { opacity: 1; } }
@keyframes multiverse-blink-shut { 0% { opacity: 0; } ${at(T.blink)} { opacity: 1; } ${at(T.blink + 160)} { opacity: 0; } ${at(T.blink + 330)} { opacity: 1; } ${at(T.blink + 480)} { opacity: 0; } }
@keyframes multiverse-gasp { 0%, ${at(T.open)} { opacity: 0; scale: 0.3; } ${at(T.open + 150)} { opacity: 1; scale: 1.3; } ${at(T.open + 350)}, ${at(T.opened + 800)} { opacity: 1; scale: 1; } ${at(T.opened + 1000)}, 100% { opacity: 0; } }
@keyframes multiverse-huh { 0%, ${at(T.folded)} { opacity: 0; translate: 0 6px; } ${at(T.folded + 200)}, ${at(T.meet)} { opacity: 1; translate: 0 0; } ${at(T.meet + 200)}, 100% { opacity: 0; } }
@keyframes multiverse-tear {
  0%, ${at(T.crack)} { opacity: 0; scale: 0 0.02; }
  ${at(T.crack + 50)} { opacity: 1; scale: 0.05 0.02; }
  ${at(T.open)} { scale: 1 0.02; animation-timing-function: cubic-bezier(0.2, 0.8, 0.3, 1.15); }
  ${at(T.opened)}, ${at(T.seal)} { opacity: 1; scale: 1 1; animation-timing-function: ease-in; }
  ${at(T.flash - 150)} { opacity: 1; scale: 1 0.02; }
  ${at(T.flash)} { opacity: 1; scale: 0 0.02; }
  ${at(T.flash + 1)}, 100% { opacity: 0; scale: 0 0.02; }
}
@keyframes multiverse-seam {
  0%, ${at(T.crack)} { opacity: 0; scale: 0 1; }
  ${at(T.crack + 50)} { opacity: 1; scale: 0.05 1; }
  ${at(T.open)} { opacity: 1; scale: 1 1; }
  ${at(T.open + 300)} { opacity: 0; scale: 1 3; }
  ${at(T.seal + 250)} { opacity: 0; scale: 1 3; }
  ${at(T.flash - 150)} { opacity: 1; scale: 1 1; }
  ${at(T.flash)} { opacity: 1; scale: 0 1; }
  ${at(T.flash + 1)}, 100% { opacity: 0; scale: 0 1; }
}
@keyframes multiverse-crackle {
  0% { opacity: 0; }
  ${[T.crack + 80, T.crack + 230, T.crack + 380, T.open + 60, T.open + 260, T.seal + 120, T.seal + 270].map((moment, i) => `${at(moment)} { opacity: 1; translate: ${i % 2 === 0 ? 4 : -5}px 0; } ${at(moment + 90)} { opacity: 0; }`).join(" ")}
  100% { opacity: 0; }
}
@keyframes multiverse-quake {
  0% { translate: 0 0; }
  ${[T.crack + 80, T.open + 40, T.flash].flatMap((moment) => [`${at(moment)} { translate: 0 0; }`, `${at(moment + 60)} { translate: 4px -3px; }`, `${at(moment + 120)} { translate: -4px 2px; }`, `${at(moment + 180)} { translate: 2px 0; }`, `${at(moment + 240)} { translate: 0 0; }`]).join(" ")}
  100% { translate: 0 0; }
}
@keyframes multiverse-swirl { 0% { rotate: 0deg; } 100% { rotate: 120deg; } }
@keyframes multiverse-sway {
  0%, ${at(T.opened)} { transform: perspective(900px) rotateY(0deg) scale(1); }
  ${at(T.opened + 1300)} { transform: perspective(900px) rotateY(9deg) rotateX(3deg) scale(1.03); }
  ${at(T.opened + 2700)} { transform: perspective(900px) rotateY(-9deg) rotateX(-2deg) scale(1.06); }
  ${at(T.folded)}, 100% { transform: perspective(900px) rotateY(0deg) scale(1); }
}
@keyframes multiverse-appear { 0% { opacity: 0; scale: 2.4; } 40% { opacity: 1; } 100% { opacity: 1; scale: 1; } }
@keyframes multiverse-fold {
  0% { opacity: 1; }
  30% { scale: 1.15; rotate: -40deg; }
  100% { left: ${VANISH.x}%; top: ${VANISH.y}%; opacity: 0; scale: 0; rotate: 300deg; }
}
@keyframes multiverse-fold-frame {
  0% { opacity: 1; }
  40% { rotate: y 70deg; scale: 0.9; }
  100% { rotate: y 90deg; scale: ${SHRINK}; opacity: 0; }
}
@keyframes multiverse-jab-l { from { translate: 0 0; } to { translate: 0.9em 0; } }
@keyframes multiverse-jab-r { from { translate: 0 0; } to { translate: -0.9em 0; } }
@keyframes multiverse-pixel { from { background-position-x: 0; } to { background-position-x: -${PIXEL_COW_ANIMATIONS.move.frames * 7}em; } }
@keyframes multiverse-say { from { opacity: 0; scale: 0.2; } to { opacity: 1; scale: 1; } }
@keyframes multiverse-glow {
  0%, ${at(T.folded - 350)} { opacity: 0; scale: 0; rotate: 0deg; }
  ${at(T.folded - 50)} { opacity: 1; scale: 1.4; rotate: 90deg; }
  ${at(T.folded + 500)} { opacity: 0.8; scale: 0.6; rotate: 180deg; }
  ${at(T.folded + 800)}, 100% { opacity: 0; scale: 0; rotate: 240deg; }
}
@keyframes multiverse-flash {
  0%, ${at(T.flash - 50)} { opacity: 0; scale: 0; }
  ${at(T.flash + 50)} { opacity: 1; scale: 0.5; }
  ${at(T.flash + 600)}, 100% { opacity: 0; scale: 2.2; }
}
@keyframes multiverse-flare {
  0%, ${at(T.flash - 50)} { opacity: 0; scale: 0 1; }
  ${at(T.flash + 50)} { opacity: 1; scale: 1 1.5; }
  ${at(T.flash + 500)}, 100% { opacity: 0; scale: 1.2 0.2; }
}
@keyframes multiverse-shake {
  0%, ${at(T.shake - 100)} { opacity: 0; scale: 0; }
  ${at(T.shake + 100)} { opacity: 1; scale: 1.3; }
  ${at(T.shake + 250)} { scale: 1; }
  ${at(T.leave - 100)} { opacity: 1; scale: 1; translate: -50% 0; }
  ${at(T.leave + 300)}, 100% { opacity: 0; scale: 0.6; translate: -50% -40px; }
}
${walk("left")}
${walk("right")}
${pose("left")}
${pose("right")}
`,
  build: (left, right) => {
    const lines: ConflictLines = [left, right];
    const hall = el("div", { class: "multiverse-hall" });
    hall.append(...PORTALS.map((portal, index) => universe(portal, index, lines)), el("div", { class: "multiverse-glow" }, "✦"));
    const rift = el("div", { class: "multiverse-rift" });
    rift.append(el("div", { class: "multiverse-vortex" }), hall);
    const edge = el("div", { class: "multiverse-edge" });
    edge.append(rift);
    const shake = actor("multiverse-shake", el("span", {}, "✦"), el("span", {}, "✧"), el("span", {}, "✦"));
    shake.append("🤝");
    return [
      edge,
      el("div", { class: "multiverse-seam" }),
      ...SPARKS.map(([, down], i) => el("div", { class: `multiverse-spark multiverse-spark-${i}${down ? " multiverse-spark-down" : ""}` })),
      ourCow("left", left),
      ourCow("right", right),
      shake,
      el("div", { class: "multiverse-flare" }),
      el("div", { class: "multiverse-flash" }),
    ];
  },
};
