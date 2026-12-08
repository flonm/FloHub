import { actor, bubble, cowBody, prop, SANS, type Show } from "./cow-parts";
import { el } from "./dom";

/** How long the film runs. */
const MS = 15_000;

/** @param ms A moment of the film. @returns It as a keyframe, in percent of the film. */
function at(ms: number): string {
  return `${Math.round((ms / MS) * 10_000) / 100}%`;
}

/** The moments of the film, in milliseconds. */
const T = {
  arrived: 2000,
  dusk: 2900,
  dusked: 3900,
  beam: 3300,
  beamed: 4300,
  choir: 3900,
  look: 4700,
  looked: 5300,
  halo: 5200,
  haloed: 5900,
  wings: 5700,
  lift: 7100,
  hover: 7800,
  moo: 7500,
  climbed: 10_800,
  top: 11_300,
  hush: 10_100,
  night: 10_300,
  nighted: 11_300,
  dissolve: 11_300,
  dissolved: 11_900,
  stars: 11_350,
  lines: 12_050,
  label: 12_800,
  shooting: 13_050,
  dawn: 13_400,
  dawned: 14_200,
  fade: 14_150,
  gone: 14_800,
};

/** How far she rises: from the floor until her middle sits this far below the top of the window. */
const TOP = 170;

/** Where her middle ends up, in px of the star chart, where she turns into its stars. */
const SOUL = { x: 220, y: 112 };

/** The star chart's size, in px. */
const CHART = { width: 440, height: 250 };

/** @param i A number. @param seed Another. @returns A number from 0 to 1 that looks random but is the same every time. */
function noise(i: number, seed: number): number {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43_758.5453;
  return x - Math.floor(x);
}

/** A feather of one of her wings: its angle once spread and its length. */
type Feather = [angle: number, length: number];

/** The wing behind her, spreading from her back up and back, the longest feathers in the middle. */
const BACK_WING: Feather[] = [
  [-2, 44],
  [-14, 60],
  [-26, 74],
  [-38, 84],
  [-50, 90],
  [-62, 88],
  [-74, 80],
  [-86, 68],
  [-98, 52],
];

/** The wing in front of her, smaller and lower, over her back. */
const FRONT_WING: Feather[] = [
  [-24, 34],
  [-38, 48],
  [-52, 60],
  [-66, 66],
  [-80, 62],
  [-94, 50],
  [-108, 36],
];

/** The singers along the top, by their place left and right of the beam. */
const SINGERS = [-4, -3, -2, -1, 1, 2, 3, 4];

/** What the singers sing, in turn. */
const AAHS = ["aaah", "aaaaah", "ah-ah-aaah", "aaaah", "oooh", "aaaaaah", "mooo-aah", "aaah"];

/** The stars of her constellation, a cow facing right like her, in px of the chart; the brightest are larger. */
const STARS = {
  tail: [1, 26, 62],
  rump: [2, 80, 92],
  back: [1, 190, 84],
  withers: [2, 286, 74],
  neck: [1, 318, 66],
  earLeft: [1, 324, 22],
  poll: [1, 352, 46],
  earRight: [1, 388, 28],
  muzzle: [3, 410, 100],
  jaw: [1, 356, 120],
  chest: [2, 300, 152],
  belly: [1, 196, 162],
  flank: [1, 96, 150],
  foreHoof: [1, 310, 232],
  hindHoof: [1, 100, 232],
} satisfies Record<string, [size: number, x: number, y: number]>;

type Star = keyof typeof STARS;

/** The lines that join her stars, drawn in this order, from the tail along her back to her head and down her legs. */
const LINES: [Star, Star][] = [
  ["tail", "rump"],
  ["rump", "back"],
  ["back", "withers"],
  ["withers", "neck"],
  ["neck", "earLeft"],
  ["earLeft", "poll"],
  ["poll", "earRight"],
  ["poll", "muzzle"],
  ["muzzle", "jaw"],
  ["jaw", "neck"],
  ["jaw", "chest"],
  ["chest", "belly"],
  ["belly", "flank"],
  ["flank", "rump"],
  ["chest", "foreHoof"],
  ["flank", "hindHoof"],
];

/** The Greek letters a star chart names its brightest stars by. */
const LETTERS: [Star, string, number, number][] = [
  ["muzzle", "α", 8, -14],
  ["rump", "β", -16, -16],
  ["chest", "γ", 8, 2],
  ["withers", "δ", -6, -18],
];

/** How many loose feathers drift down below her as she climbs. */
const DROPS = 11;

/** How many motes of dust drift in the beam. */
const MOTES = 22;

/** How many faint stars fill the night sky. */
const SKY = 70;

/** @param name Which wing. @param feathers Its feathers. @param start When its first feather spreads. @returns The rules that spread each of them in turn. */
function featherRules(name: string, feathers: Feather[], start: number): string {
  return feathers
    .map(([angle, length], i) => `.ascension-${name}-${i} { --angle: ${angle}deg; height: ${length}px; animation-delay: ${start + i * 100}ms; }`)
    .join("\n");
}

/** @returns The rules that spread each feather of her wings, one after the other. */
function wingRules(): string {
  return `${featherRules("back", BACK_WING, T.wings)}\n${featherRules("front", FRONT_WING, T.wings + 260)}`;
}

/** @returns The rules that place each singer and time their coming, swaying and singing. */
function choirRules(): string {
  return SINGERS.map((place, i) => {
    const order = Math.abs(place) - 1;
    return `.ascension-singer-${i} { left: calc(50vw + ${place} * min(10.5vw, 118px) - 30px); animation-delay: ${order * 140}ms; }
.ascension-singer-${i} .ascension-head { animation-delay: -${(i * 337) % 1800}ms; }
.ascension-singer-${i} .ascension-mouth { animation-delay: -${(i * 173) % 900}ms; }
.ascension-singer-${i} .ascension-note-0 { animation-delay: ${T.choir + 600 + ((i * 461) % 1700)}ms; }
.ascension-singer-${i} .ascension-note-1 { animation-delay: ${T.choir + 1400 + ((i * 283) % 1700)}ms; }
.ascension-singer-${i} .ascension-aah { animation-delay: ${T.choir + 900 + ((i * 617) % 2600)}ms; }`;
  }).join("\n");
}

/** @returns The rules that place each loose feather under her and time its fall, as she passes. */
function dropRules(): string {
  const start = T.hover + 100;
  const span = T.climbed - 300 - start;
  return Array.from({ length: DROPS }, (_, i) => {
    const share = i / (DROPS - 1);
    const x = Math.round(-60 + noise(i, 1) * 80);
    return `.ascension-drop-${i} { left: calc(50vw + ${x}px); bottom: calc(70px + ${share.toFixed(3)} * (100vh - ${TOP + 104}px)); rotate: ${Math.round(noise(i, 2) * 120 - 60)}deg; animation-delay: ${Math.round(start + share * span)}ms; }`;
  }).join("\n");
}

/** @returns The rules that scatter the motes of dust in the beam and set them drifting. */
function moteRules(): string {
  return Array.from({ length: MOTES }, (_, i) => {
    const y = 6 + noise(i, 3) * 90;
    const spread = 12 + (y / 100) * 34;
    const x = 50 + (noise(i, 4) * 2 - 1) * spread;
    const size = 2 + Math.round(noise(i, 5) * 3);
    return `.ascension-mote-${i} { left: ${x.toFixed(1)}%; top: ${y.toFixed(1)}%; width: ${size}px; height: ${size}px; animation-duration: ${3 + Math.round(noise(i, 6) * 3)}s; animation-delay: -${Math.round(noise(i, 7) * 6000)}ms; }`;
  }).join("\n");
}

/** @returns The rules that scatter the faint stars over the night sky. */
function skyRules(): string {
  return Array.from({ length: SKY }, (_, i) => {
    const size = 1 + Math.floor(noise(i, 10) * 2.6);
    return `.ascension-dot-${i} { left: ${(noise(i, 8) * 100).toFixed(1)}vw; top: ${(noise(i, 9) * 92).toFixed(1)}vh; width: ${size}px; height: ${size}px; animation-delay: -${Math.round(noise(i, 11) * 3000)}ms; }`;
  }).join("\n");
}

/** @returns The rules that place each star of her constellation and the lines between them, and time how they come. */
function chartRules(): string {
  const stars = Object.entries(STARS).map(([name, [size, x, y]], i) => {
    const px = 4 + size * 2;
    return `.ascension-star-${name} { left: ${x - px / 2}px; top: ${y - px / 2}px; width: ${px}px; height: ${px}px; --dx: ${SOUL.x - x}px; --dy: ${SOUL.y - y}px; animation-delay: ${T.stars + i * 45}ms; }
.ascension-star-${name} > .ascension-twinkle { animation-delay: -${(i * 419) % 1600}ms; }`;
  });
  const lines = LINES.map(([from, to], i) => {
    const [, x1, y1] = STARS[from];
    const [, x2, y2] = STARS[to];
    const length = Math.hypot(x2 - x1, y2 - y1);
    const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    return `.ascension-line-${i} { left: ${x1}px; top: ${y1}px; width: ${length.toFixed(1)}px; rotate: ${angle.toFixed(1)}deg; animation-delay: ${T.lines + i * 55}ms; }`;
  });
  const letters = LETTERS.map(([star, , dx, dy], i) => {
    const [, x, y] = STARS[star];
    return `.ascension-letter-${i} { left: ${x + dx}px; top: ${y + dy}px; }`;
  });
  return [...stars, ...lines, ...letters].join("\n");
}

/** @param name Which wing. @param feathers Its feathers. @returns The wing, folded on her back until it spreads. */
function wing(name: string, feathers: Feather[]): HTMLElement {
  const root = prop(`ascension-wing ascension-wing-${name}`);
  root.append(...feathers.map((_, i) => prop(`ascension-plume ascension-feather ascension-${name}-${i}`)));
  return root;
}

/** @param i Which singer. @returns A little cow head in the choir, with a halo, an open mouth, notes and a long "aah". */
function singer(i: number): HTMLElement {
  const head = el("pre", { class: "ascension-head" });
  head.append(" ^__^\n (^^)\n (__)\n  ", el("span", { class: "ascension-mouth" }, "O"));
  const card = el("div", { class: `ascension-singer ascension-singer-${i}` });
  card.append(
    el("span", { class: "ascension-note ascension-note-0" }, i % 2 === 0 ? "♪" : "♫"),
    el("span", { class: "ascension-note ascension-note-1" }, i % 2 === 0 ? "♫" : "♩"),
    head,
    el("span", { class: "ascension-aah" }, AAHS[i] ?? "aah"),
  );
  return card;
}

/** @returns The star chart her stars make: the stars, the lines between them, their letters and the name. */
function chart(): HTMLElement {
  const box = el("div", { class: "ascension-chart" });
  box.append(
    ...LINES.map((_, i) => el("span", { class: `ascension-line ascension-line-${i}` })),
    ...Object.entries(STARS).map(([name, [size]]) => {
      const point = el("span", { class: `ascension-star ascension-star-${name}${size > 1 ? " ascension-bright" : ""}` });
      point.append(el("span", { class: "ascension-twinkle" }));
      return point;
    }),
    ...LETTERS.map(([, letter], i) => el("span", { class: `ascension-letter ascension-letter-${i}` }, letter)),
  );
  const label = el("div", { class: "ascension-label" });
  label.append(el("span", { class: "ascension-name" }, "BOS MERGEUS"), el("span", { class: "ascension-gloss" }, "the Merged Cow · mag. 1"));
  box.append(label);
  return box;
}

/** Her look up the beam, from the moment she shuts her eyes, through the climb. */
const GAZE = -11;

/**
 * Proud of the merge, she stops in the middle as dusk falls and a warm beam finds her, while a choir of little cow heads
 * sings along the top. With her eyes shut she gains a halo and wings, feather by feather, and climbs the beam into the
 * night, where she turns into stars that join into a cow-shaped constellation, Bos Mergeus, which lingers as day returns.
 */
export const ascension: Show = {
  ms: MS,
  css: `
.ascension { animation: ascension var(--show) both; }
.ascension .cow { animation: trot 300ms ease-in-out 6 alternate; }
.ascension .body { animation: ascension-pose var(--show) both; }
.ascension .moo { position: absolute; left: 132px; bottom: calc(100% + 16px); margin: 0; animation: ascension-moo var(--show) both; }
.ascension .eyes .open { animation: ascension-open var(--show) step-end both; }
.ascension .eyes .shut { animation: ascension-shut var(--show) step-end both; }
.ascension-merged {
  position: absolute;
  left: 18px;
  bottom: calc(100% + 12px);
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--fgColor-done, #8250df);
  color: var(--bgColor-default, #ffffff);
  font: 700 12px/1.5 ${SANS};
  white-space: nowrap;
  animation: ascension-merged var(--show) both;
}

/* Her halo, above her ears. */
.ascension-halo {
  position: absolute;
  left: 90px;
  top: -16px;
  width: 36px;
  height: 10px;
  border: 3px solid var(--fgColor-attention, #9a6700);
  border-radius: 50%;
  box-shadow: 0 0 10px var(--fgColor-attention, #9a6700), inset 0 0 5px var(--fgColor-attention, #9a6700);
  animation: ascension-halo var(--show) both;
}

/* Her wings: a feather is a long leaf with a quill, hinged at her back, folded flat until it spreads. */
.ascension-wing { position: absolute; width: 0; height: 0; }
.ascension-wing-back { left: 58px; top: 26px; animation: ascension-beat 520ms ease-in-out ${T.lift - 300}ms infinite alternate; }
.ascension-wing-front { left: 70px; top: 32px; animation: ascension-beat 520ms ease-in-out ${T.lift - 220}ms infinite alternate; }
.ascension-plume {
  position: absolute;
  width: 14px;
  border: 1.5px solid var(--fgColor-attention, #9a6700);
  border-radius: 50% 50% 50% 50% / 88% 88% 12% 12%;
  background:
    linear-gradient(90deg, transparent 44%, color-mix(in srgb, var(--fgColor-attention, #9a6700) 70%, transparent) 44% 56%, transparent 56%),
    linear-gradient(0deg, color-mix(in srgb, var(--fgColor-attention, #9a6700) 32%, var(--fgColor-onEmphasis, #ffffff)), var(--fgColor-onEmphasis, #ffffff) 70%);
  box-shadow: 0 0 4px color-mix(in srgb, var(--fgColor-attention, #9a6700) 60%, transparent);
}
.ascension-feather { left: -6px; bottom: 0; transform-origin: 50% 100%; animation: ascension-unfold 560ms cubic-bezier(0.3, 1.5, 0.5, 1) both; }
.ascension-wing-front .ascension-feather { width: 12px; }
${wingRules()}

/* Dusk, the night and the beam. */
.ascension-dusk, .ascension-night { position: absolute; inset: 0; }
.ascension-dusk { background: linear-gradient(180deg, #0a1230, #2b2357 55%, #6b3f4f); animation: ascension-dusk var(--show) both; }
.ascension-night {
  overflow: hidden;
  background:
    linear-gradient(160deg, transparent 30%, rgba(150, 170, 255, 0.1) 45%, rgba(190, 160, 255, 0.12) 52%, transparent 66%),
    radial-gradient(ellipse 80% 60% at 50% 0%, #1b2a66, transparent),
    linear-gradient(180deg, #060a22, #0c1440 60%, #1a2456);
  animation: ascension-night var(--show) both;
}
.ascension-grid {
  position: absolute;
  inset: -20vh -20vw;
  background:
    repeating-linear-gradient(90deg, rgba(160, 180, 255, 0.07) 0 1px, transparent 1px 12vw),
    repeating-linear-gradient(0deg, rgba(160, 180, 255, 0.07) 0 1px, transparent 1px 12vw);
  rotate: -8deg;
}
.ascension-dot {
  position: absolute;
  border-radius: 50%;
  background: var(--fgColor-onEmphasis, #ffffff);
  animation: ascension-glint 3s ease-in-out infinite alternate;
}
.ascension-shooting {
  position: absolute;
  left: 70vw;
  top: 8vh;
  width: 120px;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent, var(--fgColor-onEmphasis, #ffffff));
  rotate: 152deg;
  transform-origin: 100% 50%;
  animation: ascension-shooting var(--show) both;
}
.ascension-beam {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(50vw - 190px);
  width: 380px;
  overflow: hidden;
  clip-path: polygon(41% 0, 59% 0, 100% 100%, 0 100%);
  background:
    linear-gradient(90deg, transparent 8%, color-mix(in srgb, var(--fgColor-onEmphasis, #ffffff) 26%, transparent) 50%, transparent 92%),
    repeating-linear-gradient(90deg, transparent 0 22px, color-mix(in srgb, var(--fgColor-attention, #9a6700) 12%, transparent) 22px 30px),
    linear-gradient(180deg, color-mix(in srgb, var(--fgColor-attention, #9a6700) 62%, transparent), color-mix(in srgb, var(--fgColor-attention, #9a6700) 26%, transparent));
  animation: ascension-beam var(--show) both;
}
.ascension-sun {
  position: absolute;
  left: calc(50vw - 110px);
  top: -110px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--fgColor-onEmphasis, #ffffff) 0 14%, color-mix(in srgb, var(--fgColor-attention, #9a6700) 70%, transparent) 34%, transparent 70%);
  animation: ascension-beam var(--show) both;
}
.ascension-pool {
  position: absolute;
  left: calc(50vw - 200px);
  bottom: -14px;
  width: 400px;
  height: 64px;
  border-radius: 50%;
  background: radial-gradient(ellipse, color-mix(in srgb, var(--fgColor-attention, #9a6700) 55%, transparent), transparent 70%);
  animation: ascension-beam var(--show) both;
}
.ascension-mote {
  position: absolute;
  border-radius: 50%;
  background: color-mix(in srgb, var(--fgColor-onEmphasis, #ffffff) 75%, var(--fgColor-attention, #9a6700));
  box-shadow: 0 0 4px var(--fgColor-attention, #9a6700);
  animation: ascension-drift 4s ease-in-out infinite alternate;
}
${moteRules()}
${skyRules()}

/* The choir. */
.ascension-singer {
  position: absolute;
  top: 34px;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 60px;
  animation: ascension-choir var(--show) both;
}
.ascension-head {
  position: relative;
  padding: 3px 8px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 10px;
  background: var(--bgColor-default, #ffffff);
  box-shadow: 0 0 10px color-mix(in srgb, var(--fgColor-attention, #9a6700) 50%, transparent);
  font-size: 10px;
  transform-origin: 50% 100%;
  animation: ascension-sway 1.8s ease-in-out infinite alternate;
}
.ascension-head::before {
  content: "";
  position: absolute;
  left: calc(50% - 11px);
  top: -9px;
  width: 18px;
  height: 5px;
  border: 2px solid var(--fgColor-attention, #9a6700);
  border-radius: 50%;
  box-shadow: 0 0 5px var(--fgColor-attention, #9a6700);
}
.ascension-mouth { display: inline-block; color: var(--fgColor-danger, #d1242f); font-weight: 700; animation: ascension-sing 450ms ease-in-out infinite alternate; }
.ascension-note {
  position: absolute;
  top: 0;
  left: 8px;
  color: var(--fgColor-done, #8250df);
  font: 700 15px/1 ${SANS};
  text-shadow: 0 0 3px var(--bgColor-default, #ffffff), 0 0 3px var(--bgColor-default, #ffffff);
  opacity: 0;
  animation: ascension-note 1.9s ease-out infinite;
}
.ascension-note-1 { left: auto; right: 6px; color: var(--fgColor-accent, #0969da); }
.ascension-aah {
  margin-top: 4px;
  padding: 0 7px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 9px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-done, #8250df);
  font: italic 600 11px/1.5 ${SANS};
  white-space: nowrap;
  opacity: 0;
  animation: ascension-aah 2.6s ease-in-out infinite;
}
${choirRules()}

/* Loose feathers drifting down below her. */
.ascension-drop { position: absolute; height: 26px; width: 9px; animation: ascension-fall 2.8s ease-in both; }
${dropRules()}

/* Her soul's flash, and the constellation she becomes. */
.ascension-burst {
  position: absolute;
  left: calc(50vw - 110px);
  top: ${TOP - 110}px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--fgColor-onEmphasis, #ffffff) 0 10%, color-mix(in srgb, var(--fgColor-attention, #9a6700) 60%, transparent) 30%, transparent 68%);
  animation: ascension-burst var(--show) both;
}
.ascension-chart {
  position: absolute;
  left: calc(50vw - ${CHART.width / 2}px);
  top: ${TOP - SOUL.y}px;
  width: ${CHART.width}px;
  height: ${CHART.height}px;
  color: var(--fgColor-onEmphasis, #ffffff);
  animation: ascension-chart var(--show) both;
}
.ascension-star { position: absolute; animation: ascension-fly 900ms cubic-bezier(0.2, 0.7, 0.3, 1) both; }
.ascension-twinkle {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 6px currentColor, 0 0 14px color-mix(in srgb, var(--fgColor-attention, #9a6700) 70%, transparent);
  animation: ascension-twinkle 1.6s ease-in-out infinite alternate;
}
.ascension-bright > .ascension-twinkle::before, .ascension-bright > .ascension-twinkle::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 26px;
  height: 1.5px;
  translate: -50% -50%;
  background: linear-gradient(90deg, transparent, currentColor, transparent);
}
.ascension-bright > .ascension-twinkle::after { rotate: 90deg; }
.ascension-line {
  position: absolute;
  height: 1.5px;
  margin-top: -0.75px;
  transform-origin: 0 50%;
  background: color-mix(in srgb, currentColor 55%, transparent);
  animation: ascension-draw 420ms ease-out both;
}
.ascension-letter {
  position: absolute;
  font: italic 600 12px/1 ${SANS};
  animation: ascension-label var(--show) both;
}
.ascension-label {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 6px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  animation: ascension-label var(--show) both;
}
.ascension-name {
  padding: 0 0 3px 0.4em;
  border-bottom: 1px dashed currentColor;
  font: 700 15px/1.2 ${SANS};
  letter-spacing: 0.4em;
}
.ascension-gloss { font: italic 12px/1.2 ${SANS}; opacity: 0.85; }
${chartRules()}

@keyframes ascension {
  0% { transform: translate(var(--offstage-left), 0); opacity: 1; filter: blur(0); scale: 1; animation-timing-function: ease-out; }
  ${at(T.arrived)}, ${at(T.lift)} { transform: translate(calc(50vw - 71px), 0); animation-timing-function: ease-in-out; }
  ${at(T.hover)} { transform: translate(calc(50vw - 71px), -26px); animation-timing-function: linear; }
  ${at(T.climbed)} { transform: translate(calc(50vw - 71px), calc(-100vh + ${TOP + 82}px)); animation-timing-function: ease-out; }
  ${at(T.dissolve)} { transform: translate(calc(50vw - 71px), calc(-100vh + ${TOP + 58}px)); opacity: 1; filter: blur(0); scale: 1; }
  ${at(T.dissolved)}, 100% { transform: translate(calc(50vw - 71px), calc(-100vh + ${TOP + 58}px)); opacity: 0; filter: blur(6px); scale: 1.25; }
}
@keyframes ascension-pose {
  0%, ${at(T.arrived)} { translate: 0 0; rotate: 0deg; }
  ${at(T.arrived + 150)} { translate: 0 -12px; }
  ${at(T.arrived + 300)} { translate: 0 0; }
  ${at(T.arrived + 450)} { translate: 0 -7px; }
  ${at(T.arrived + 600)}, ${at(T.look)} { translate: 0 0; rotate: 0deg; animation-timing-function: ease-in-out; }
  ${at(T.looked)}, ${at(T.lift)} { rotate: ${GAZE}deg; animation-timing-function: ease-in-out; }
  ${at(T.lift + 1400)} { rotate: ${GAZE + 5}deg; }
  ${at(T.lift + 2800)} { rotate: ${GAZE - 2}deg; }
  ${at(T.climbed)}, 100% { rotate: ${GAZE + 3}deg; }
}
@keyframes ascension-open { 0% { opacity: 1; } ${at(T.look + 300)}, 100% { opacity: 0; } }
@keyframes ascension-shut { 0% { opacity: 0; } ${at(T.look + 300)}, 100% { opacity: 1; } }
@keyframes ascension-moo {
  0%, ${at(T.moo)} { opacity: 0; scale: 0.4; }
  ${at(T.moo + 250)} { opacity: 1; scale: 1.08; }
  ${at(T.moo + 400)}, ${at(T.hush + 300)} { opacity: 1; scale: 1; }
  ${at(T.hush + 600)}, 100% { opacity: 0; scale: 1; }
}
@keyframes ascension-merged {
  0%, ${at(T.arrived - 200)} { opacity: 0; scale: 0.3; translate: 0 8px; }
  ${at(T.arrived + 50)} { opacity: 1; scale: 1.15; translate: 0 0; }
  ${at(T.arrived + 250)}, ${at(T.dusk + 200)} { opacity: 1; scale: 1; translate: 0 0; }
  ${at(T.dusk + 600)}, 100% { opacity: 0; scale: 1; translate: 0 -24px; }
}
@keyframes ascension-halo {
  0%, ${at(T.halo)} { opacity: 0; translate: 0 -14px; scale: 0.4; }
  ${at(T.haloed)} { opacity: 1; translate: 0 0; scale: 1; }
  ${at(T.haloed + 500)} { translate: 0 -3px; }
  ${at(T.haloed + 1000)} { translate: 0 0; }
  ${at(T.haloed + 1500)} { translate: 0 -3px; }
  ${at(T.haloed + 2000)}, 100% { opacity: 1; translate: 0 0; scale: 1; }
}
@keyframes ascension-unfold {
  0% { rotate: -110deg; scale: 0.2; opacity: 0; }
  30% { opacity: 1; }
  100% { rotate: var(--angle); scale: 1; opacity: 1; }
}
@keyframes ascension-beat { from { rotate: 9deg; } to { rotate: -16deg; } }
@keyframes ascension-dusk {
  0%, ${at(T.dusk)} { opacity: 0; }
  ${at(T.dusked)}, ${at(T.dawn)} { opacity: 0.62; }
  ${at(T.dawned)}, 100% { opacity: 0; }
}
@keyframes ascension-night {
  0%, ${at(T.night)} { opacity: 0; }
  ${at(T.nighted)}, ${at(T.dawn)} { opacity: 1; }
  ${at(T.dawned)}, 100% { opacity: 0; }
}
@keyframes ascension-beam {
  0%, ${at(T.beam)} { opacity: 0; scale: 1 0.6; transform-origin: 50% 0; }
  ${at(T.beamed)} { opacity: 1; scale: 1 1; }
  ${at(T.climbed - 1200)} { opacity: 1; }
  ${at(T.nighted)}, 100% { opacity: 0; scale: 1 1; }
}
@keyframes ascension-drift {
  0% { translate: 0 0; opacity: 0.25; }
  50% { translate: 9px -14px; opacity: 1; }
  100% { translate: -6px -30px; opacity: 0.4; }
}
@keyframes ascension-glint { from { opacity: 0.25; } to { opacity: 1; } }
@keyframes ascension-shooting {
  0%, ${at(T.shooting)} { opacity: 0; translate: 0 0; scale: 0.2 1; }
  ${at(T.shooting + 120)} { opacity: 1; scale: 1 1; }
  ${at(T.shooting + 600)} { opacity: 0; translate: -26vw 14vh; scale: 0.6 1; }
  100% { opacity: 0; translate: -26vw 14vh; }
}
@keyframes ascension-choir {
  0% { opacity: 0; translate: 0 -150px; }
  ${at(T.choir)} { opacity: 0; translate: 0 -150px; animation-timing-function: cubic-bezier(0.2, 0.8, 0.3, 1.25); }
  ${at(T.choir + 700)}, ${at(T.hush)} { opacity: 1; translate: 0 0; animation-timing-function: ease-in; }
  ${at(T.hush + 600)}, 100% { opacity: 0; translate: 0 -150px; }
}
@keyframes ascension-sway { from { rotate: -6deg; } to { rotate: 6deg; } }
@keyframes ascension-sing { from { scale: 0.7 0.6; } to { scale: 1.2 1.3; } }
@keyframes ascension-note {
  0% { opacity: 0; translate: 0 6px; rotate: -10deg; }
  20% { opacity: 1; }
  100% { opacity: 0; translate: 6px -34px; rotate: 14deg; }
}
@keyframes ascension-aah {
  0%, 15% { opacity: 0; translate: 0 -4px; }
  30%, 75% { opacity: 1; translate: 0 0; }
  90%, 100% { opacity: 0; translate: 0 4px; }
}
@keyframes ascension-fall {
  0% { opacity: 0; translate: 0 0; }
  10% { opacity: 1; }
  30% { translate: -16px 50px; rotate: -40deg; }
  55% { translate: 14px 100px; rotate: 30deg; }
  80% { opacity: 0.8; translate: -10px 150px; rotate: -20deg; }
  100% { opacity: 0; translate: 4px 190px; rotate: 10deg; }
}
@keyframes ascension-burst {
  0%, ${at(T.dissolve)} { opacity: 0; scale: 0.2; }
  ${at(T.dissolve + 300)} { opacity: 1; scale: 0.8; }
  ${at(T.dissolved + 300)}, 100% { opacity: 0; scale: 1.8; }
}
@keyframes ascension-fly {
  0% { translate: var(--dx) var(--dy); scale: 0.3; opacity: 0; }
  15% { opacity: 1; scale: 1.6; }
  100% { translate: 0 0; scale: 1; opacity: 1; }
}
@keyframes ascension-twinkle { 0% { opacity: 0.55; scale: 0.8; } 100% { opacity: 1; scale: 1.2; } }
@keyframes ascension-draw { from { scale: 0 1; } to { scale: 1 1; } }
@keyframes ascension-label {
  0%, ${at(T.label)} { opacity: 0; translate: 0 6px; }
  ${at(T.label + 500)}, 100% { opacity: 1; translate: 0 0; }
}
@keyframes ascension-chart {
  0%, ${at(T.dawn)} { opacity: 1; color: var(--fgColor-onEmphasis, #ffffff); }
  ${at(T.dawned - 100)}, ${at(T.fade)} { opacity: 1; color: var(--fgColor-attention, #9a6700); }
  ${at(T.gone)}, 100% { opacity: 0; color: var(--fgColor-attention, #9a6700); }
}
`,
  build: (moo) => {
    const her = cowBody();
    // The far wing goes behind her, the near one in front, and the halo over her ears.
    her.querySelector(".cow")?.before(wing("back", BACK_WING));
    her.append(wing("front", FRONT_WING), prop("ascension-halo show-hat"));
    const beam = el("div", { class: "ascension-beam" });
    beam.append(...Array.from({ length: MOTES }, (_, i) => el("span", { class: `ascension-mote ascension-mote-${i}` })));
    const night = el("div", { class: "ascension-night" });
    night.append(
      el("div", { class: "ascension-grid" }),
      ...Array.from({ length: SKY }, (_, i) => el("span", { class: `ascension-dot ascension-dot-${i}` })),
      el("span", { class: "ascension-shooting" }),
    );
    return [
      el("div", { class: "ascension-dusk" }),
      night,
      el("div", { class: "ascension-pool" }),
      beam,
      el("div", { class: "ascension-sun" }),
      ...SINGERS.map((_, i) => singer(i)),
      ...Array.from({ length: DROPS }, (_, i) => el("span", { class: `ascension-plume ascension-drop ascension-drop-${i}` })),
      actor("ascension", prop("ascension-merged", "✓ merged"), bubble(moo), her),
      el("div", { class: "ascension-burst" }),
      chart(),
    ];
  },
};
