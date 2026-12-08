import { el } from "./dom";
import { actor, bubble, cowWith, prop, SANS, type Show } from "./cow-parts";

/** The monospace font GitHub uses, for the code the blocks are made of. */
const MONO = "var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace)";

/** How long the show lasts, and one heave of the crew, in milliseconds. */
const MS = 15_000;
const BEAT_MS = 800;
/** One heave as a share of the show, when the heaving starts and how many heaves get the block to the top. */
const BEAT = BEAT_MS / MS;
const HAUL_START = 0.17;
const BEATS = 6;
const HAUL_END = HAUL_START + BEATS * BEAT;
/** When the crew turns for home. */
const HOMEWARD = 0.86;

/*
 * The scene is laid out in units of `--u`, about 0.75vw, from the pyramid's left foot, heights up from the ground. The
 * pyramid is 7 blocks of 8 by 4 wide at its foot and 6 rows high; the ramp climbs its left side to a platform at the
 * height of the top row, whose left block is the last gap.
 */
const SLOPE = 0.45;
const PLATFORM = 20;
const RAMP_TOP = 18;
const RAMP_FOOT = RAMP_TOP - PLATFORM / SLOPE;
/** Where the hauled block ends up: in the gap. */
const GAP = 24;
/** Where the capstone waits on its sledge, and where it goes: on the very top. */
const SLEDGE = 69;
const APEX = 28;
const JIB = 42;

/** The code each row of blocks is made of, the foot first; the top row's first block is the gap. */
const ROWS = [
  ["import fs", "const db", "await io", "if (!ok)", "throw e;", "for (;;)", "x ??= {}"],
  ["let n=0;", "map(fn)", "} else {", "yield v;", "i++;", "return x"],
  ["SELECT *", "fn main()", "try {", ".then()", "def go():"],
  ["<App />", "x => x*2", "assert", "#include"],
  ["do {", "while(1)", "} // ?"],
  ["merge();", "test()"],
];

/** Where sparkles pop around the capstone once it lands. */
const SPARKS: [number, number][] = [
  [APEX - 11, 26],
  [APEX + 9, 27],
  [APEX - 6, 34],
  [APEX + 5, 35],
  [APEX - 1, 38],
  [APEX + 12, 31],
];

/** Where the first stars come out at dusk, across and down the sky. */
const STARS: [string, string][] = [
  ["12%", "18%"],
  ["28%", "8%"],
  ["46%", "22%"],
  ["63%", "10%"],
  ["79%", "26%"],
  ["91%", "6%"],
];

/** The size of the diff, carved into the capstone. */
const CAPSTONE = "+12,480\n−3,107";

/** @param n A length in units. @returns It in CSS. */
function u(n: number): string {
  return `calc(${round(n)} * var(--u))`;
}

/** @param n A number. @returns It to two decimals, for short CSS. */
function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/** @param share Of the show. @returns It in percent. */
function pct(share: number): string {
  return `${round(share * 100)}%`;
}

/** @param t From 0 to 1. @returns It eased in and out. */
function smooth(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

/** @param x Across, in units. @returns How high the ground, ramp or platform is there. */
function ground(x: number): number {
  return Math.min(PLATFORM, Math.max(0, (x - RAMP_FOOT) * SLOPE));
}

/** @param x Across. @returns How far something standing there leans, in degrees: back with the ramp's slope. */
function tilt(x: number): number {
  return (-Math.atan((ground(x + 2) - ground(x - 2)) / 4) * 180) / Math.PI;
}

/** @param p When, as a share of the show. @returns Where the hauled block's middle is: walked in, then heave by heave up the ramp. */
function blockAt(p: number): number {
  if (p <= 0.05) return -84;
  if (p < HAUL_START) return -84 + 54 * (1 - (1 - (p - 0.05) / (HAUL_START - 0.05)) ** 2);
  if (p >= HAUL_END) return GAP;
  const heave = Math.floor((p - HAUL_START) / BEAT);
  const into = (p - HAUL_START - heave * BEAT) / BEAT;
  return -30 + 9 * (heave + smooth(into / 0.65));
}

/** Where one of the crew is at a moment, and which way she faces. */
interface Spot {
  x: number;
  flip: number;
}

/** @param off Where she walks, from the block's middle. @param p When. @returns Where she is: with the block, then homeward. */
function withBlock(off: number, p: number): Spot {
  if (p < HOMEWARD) return { x: blockAt(p) + off, flip: 1 };
  return { x: GAP + off - 40 * smooth((p - HOMEWARD) / (1 - HOMEWARD)), flip: -1 };
}

/** @param p When. @returns Where the roller carrier is: back and forth along the block, a roller on her back on the way forward. */
function carrierAt(p: number): Spot & { log: boolean } {
  if (p < HAUL_START) return { x: blockAt(p) - 13, flip: 1, log: true };
  if (p < HAUL_END) {
    const phase = ((p - HAUL_START) / (2 * BEAT)) % 1;
    if (phase < 0.5) return { x: blockAt(p) - 13 + 20 * smooth(phase * 2), flip: 1, log: true };
    return { x: blockAt(p) + 7 - 20 * smooth((phase - 0.5) * 2), flip: -1, log: false };
  }
  if (p < 0.545) return { x: GAP - 13 - 11 * smooth((p - HAUL_END) / (0.54 - HAUL_END)), flip: -1, log: false };
  return { ...withBlock(-24, p), log: false };
}

/**
 * @param name The keyframes' name.
 * @param at Where it is at a moment.
 * @returns Keyframes that walk it along the ground, ramp and platform, leaning with the slope, sampled every half percent
 *   and thinned out where it moves in a straight line.
 */
function walk(name: string, at: (p: number) => Spot): string {
  const samples: Sample[] = Array.from({ length: 201 }, (_, index) => {
    const p = index / 200;
    const { x, flip } = at(p);
    return { p, x, h: ground(x), lean: tilt(x), flip };
  });
  const [first] = samples;
  const last = samples.at(-1);
  if (!first || !last) return "";
  const kept = [first];
  for (const [index, to] of samples.entries()) {
    const from = kept.at(-1) ?? first;
    const between = samples.slice(samples.indexOf(from) + 1, index);
    if (between.some((sample) => !onLine(from, to, sample))) kept.push(samples[index - 1] ?? from);
  }
  kept.push(last);
  // A lean or a facing that holds between its neighbours needs no keyframe of its own.
  const frames = kept.map(({ p, x, h, lean, flip }, index) => {
    const [before, after] = [kept[index - 1], kept[index + 1]];
    const turn = before?.lean === lean && after?.lean === lean ? "" : ` rotate: ${round(lean)}deg;`;
    const face = before?.flip === flip && after?.flip === flip ? "" : ` scale: ${flip} 1;`;
    return `${pct(p)} { translate: ${round(x)}em ${round(-h)}em;${turn}${face} }`;
  });
  return `@keyframes ${name} {\n${frames.join("\n")}\n}`;
}

/** Where something walking the path is at a moment. */
interface Sample {
  p: number;
  x: number;
  h: number;
  lean: number;
  flip: number;
}

/** @returns Whether the sample lies close enough to the straight line between the two others to leave out. */
function onLine(from: Sample, to: Sample, sample: Sample): boolean {
  const share = (sample.p - from.p) / (to.p - from.p);
  const near = (key: "x" | "h" | "lean" | "flip", within: number): boolean =>
    Math.abs(from[key] + (to[key] - from[key]) * share - sample[key]) < within;
  return near("x", 0.15) && near("h", 0.15) && near("lean", 1) && near("flip", 0.01);
}

/** @returns When the carrier has a roller on her back, as keyframes that switch it on and off. */
function carried(): string {
  const frames = Array.from({ length: BEATS }, (_, beat) => `${pct(HAUL_START + beat * BEAT)} { opacity: ${beat % 2 === 0 ? 1 : 0}; }`);
  return `@keyframes pyramid-carried { 0% { opacity: 1; } ${frames.join(" ")} ${pct(HAUL_END)}, 100% { opacity: 0; } }`;
}

/** The crew, by where each walks from the block's middle: two push behind it, three pull ahead on ropes. */
const CREW = [
  { name: "back", off: -16.4 },
  { name: "push", off: -8.2 },
  { name: "rope3", off: 13.5 },
  { name: "rope2", off: 23 },
  { name: "rope1", off: 32.5 },
];

/** @param element An element. @param styles Custom properties and styles to place it by. @returns The element. */
function place<E extends HTMLElement>(element: E, styles: Record<string, string>): E {
  for (const [name, value] of Object.entries(styles)) element.style.setProperty(name, value);
  return element;
}

/** @param className Its class. @param styles Where it goes. @returns A plain piece of the scene. */
function piece(className: string, styles: Record<string, string> = {}, text?: string): HTMLElement {
  return place(el("div", { class: className }, text), styles);
}

/** @returns The pyramid: rows of code blocks, the top row's first one missing until the hauled block fills it. */
function pyramidBlocks(): HTMLElement {
  const pile = actor("pyramid-x pyramid-pile");
  for (const [level, row] of ROWS.entries()) {
    for (const [index, code] of row.entries()) {
      const spot = { left: u(level * 4 + index * 8), bottom: u(level * 4), "animation-delay": `${(ROWS.length - 1 - level) * 160}ms` };
      if (level === ROWS.length - 1 && index === 0) {
        pile.append(piece("pyramid-hole", spot), piece("pyramid-stone pyramid-last", spot, code));
      } else {
        pile.append(piece("pyramid-stone", spot, code));
      }
    }
  }
  return pile;
}

/** @param x Where it starts. @param h How high. @param run How far it reaches across. @param rise And up. @returns A diagonal brace. */
function brace(x: number, h: number, run: number, rise: number): HTMLElement {
  return piece("pyramid-brace", { left: u(x), bottom: u(h), width: u(Math.hypot(run, rise)), rotate: `${-Math.atan2(rise, run)}rad` });
}

/** @returns The ramp up the pyramid's side on its trestles, and the scaffolding and platform at the top. */
function works(): HTMLElement {
  const length = Math.hypot(RAMP_TOP - RAMP_FOOT, PLATFORM);
  const angle = (Math.atan(SLOPE) * 180) / Math.PI;
  const parts = [
    ...[-19, -11, -3, 5, 13].map((x) => piece("pyramid-post", { left: u(x), height: u(ground(x)) })),
    ...[44, 52, 59.4].map((x) => piece("pyramid-post", { left: u(x), height: u(PLATFORM) })),
    piece("pyramid-ledger", { left: u(43), bottom: u(10), width: u(17) }),
    brace(44, 10, 8, 10),
    brace(52, 0, 7.4, 10),
    brace(-19, 0, 8, ground(-11)),
    brace(-3, 0, 8, ground(5)),
    piece("pyramid-deck", { left: u(RAMP_FOOT), width: u(length), rotate: `${-angle}deg` }),
    piece("pyramid-platform", { left: u(RAMP_TOP - 1), width: u(60.5 - RAMP_TOP + 1) }),
  ];
  return actor("pyramid-x pyramid-works", ...parts);
}

/** @returns The wooden crane beside the pyramid: its mast, jib and stay, and the treadwheel a cow walks to wind it. */
function crane(): HTMLElement {
  const wheel = piece("pyramid-wheel");
  const walker = cowWith();
  walker.classList.add("pyramid-walker");
  const stay = { left: u(18), bottom: u(JIB + 2), width: u(Math.hypot(79 - 18, 48 - JIB - 2)), rotate: `${-Math.atan2(48 - JIB - 2, 79 - 18)}rad` };
  return actor(
    "pyramid-x pyramid-crane",
    piece("pyramid-mast"),
    piece("pyramid-peak"),
    piece("pyramid-jib"),
    piece("pyramid-weight"),
    piece("pyramid-stay", stay),
    piece("pyramid-axle"),
    wheel,
    walker,
    piece("pyramid-sledge"),
  );
}

/**
 * @param className Its class.
 * @param parts What it holds.
 * @returns One of the crew, a small cow that walks the path by her keyframes, centred on where she stands.
 */
function hand(className: string, ...parts: HTMLElement[]): HTMLElement {
  const pose = el("div", { class: "pyramid-pose" });
  pose.append(...parts);
  return actor(`pyramid-x pyramid-m pyramid-crew ${className}`, pose);
}

/** @param extra More props for her. @returns A crew cow with a straw hat and a bead of sweat. */
function worker(...extra: HTMLElement[]): HTMLElement {
  return cowWith(prop("pyramid-hat"), prop("pyramid-sweat"), ...extra);
}

/** A crew of cows hauls the last block of a pyramid of code up a ramp on rollers to their foreman's calls, and a treadwheel crane sets the golden capstone with the diff's size on top. The sun catches it, every block lights up, and the crew heads off into the dusk. */
export const pyramid: Show = {
  ms: MS,
  css: `
.pyramid-x {
  --u: clamp(5px, 0.75vw, 11px);
  --pl: calc(97vw - 92 * var(--u));
  --gold: var(--fgColor-attention, #9a6700);
  --sand: color-mix(in srgb, var(--fgColor-attention, #9a6700) 26%, var(--bgColor-default, #ffffff));
  --dune: color-mix(in srgb, var(--fgColor-attention, #9a6700) 17%, var(--bgColor-default, #ffffff));
  --stone: color-mix(in srgb, var(--fgColor-attention, #9a6700) 24%, var(--bgColor-default, #ffffff));
  --mortar: color-mix(in srgb, var(--fgColor-attention, #9a6700) 60%, var(--bgColor-default, #ffffff));
  --code: color-mix(in srgb, var(--fgColor-attention, #9a6700) 55%, var(--fgColor-default, #1f2328));
  --wood: color-mix(in srgb, var(--fgColor-attention, #9a6700) 60%, var(--fgColor-default, #1f2328));
  --straw: color-mix(in srgb, var(--fgColor-attention, #9a6700) 55%, var(--bgColor-default, #ffffff));
  display: block;
}
.pyramid-x > * { position: absolute; box-sizing: border-box; }
.pyramid-sky, .pyramid-distant, .pyramid-pile, .pyramid-works, .pyramid-crane, .pyramid-dunes, .pyramid-shimmer, .pyramid-sand, .pyramid-glow, .pyramid-sunset, .pyramid-beam, .pyramid-burst {
  animation: pyramid-scene var(--show) linear both;
}
/* The sky at golden hour, over the lower part of the window, deepening to dusk. */
.pyramid-sky {
  top: 30vh;
  bottom: 0;
  right: 0;
  background: linear-gradient(to bottom, color-mix(in srgb, var(--fgColor-attention, #9a6700) 10%, var(--bgColor-default, #ffffff)), color-mix(in srgb, var(--fgColor-danger, #d1242f) 20%, var(--bgColor-default, #ffffff)) 85%);
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 22%);
  mask-image: linear-gradient(to bottom, transparent, #000 22%);
}
.pyramid-dusk {
  inset: 0;
  background: linear-gradient(to bottom, color-mix(in srgb, var(--fgColor-done, #8250df) 24%, var(--bgColor-default, #ffffff)), color-mix(in srgb, var(--fgColor-danger, #d1242f) 26%, var(--bgColor-default, #ffffff)) 90%);
  animation: pyramid-dusk var(--show) linear both;
}
.pyramid-star { position: absolute; color: var(--fgColor-attention, #9a6700); font-size: 12px; line-height: 1; animation: pyramid-star var(--show) linear both; }
/* The low sun, which sinks behind the dunes. */
.pyramid-sunset { left: calc(var(--pl) - 22 * var(--u)); width: calc(20 * var(--u)); height: calc(30 * var(--u)); overflow: hidden; }
.pyramid-sun {
  left: calc(3.5 * var(--u));
  bottom: calc(9.5 * var(--u));
  width: calc(13 * var(--u));
  height: calc(13 * var(--u));
  border-radius: 50%;
  background: radial-gradient(circle, var(--gold) 0 40%, color-mix(in srgb, var(--fgColor-attention, #9a6700) 80%, var(--fgColor-danger, #d1242f)));
  box-shadow: 0 0 calc(4 * var(--u)) calc(0.6 * var(--u)) color-mix(in srgb, var(--fgColor-attention, #9a6700) 55%, transparent);
  filter: brightness(1.35) saturate(1.2);
  animation: pyramid-sink var(--show) ease-in both;
}
.pyramid-dunes {
  left: 0;
  right: 0;
  height: calc(11 * var(--u));
  background:
    radial-gradient(ellipse 30vw calc(6 * var(--u)) at 6vw 100%, var(--sand) 98%, transparent 100%),
    radial-gradient(ellipse 26vw calc(5 * var(--u)) at 50vw 100%, var(--sand) 98%, transparent 100%),
    radial-gradient(ellipse 34vw calc(10 * var(--u)) at 30vw 100%, var(--dune) 98%, transparent 100%),
    radial-gradient(ellipse 40vw calc(8 * var(--u)) at 85vw 100%, var(--dune) 98%, transparent 100%);
}
.pyramid-distant { left: var(--pl); }
.pyramid-distant > div { position: absolute; bottom: 0; background: var(--sand); clip-path: polygon(50% 0, 100% 100%, 0 100%); opacity: 0.8; }
.pyramid-distant > div::after { content: ""; position: absolute; inset: 0; background: var(--mortar); opacity: 0.35; clip-path: polygon(50% 0, 100% 100%, 50% 100%); }
.pyramid-far { left: var(--pl); bottom: calc(16px + 6.2 * var(--u)); }
.pyramid-far > div { bottom: 0; left: 0; display: flex; align-items: flex-end; gap: calc(1.6 * var(--u)); opacity: 0; animation: pyramid-far var(--show) linear both; }
.pyramid-far .cow { font-size: calc(0.34 * var(--u)); padding: 0.4em 0.8em; border-radius: 1em; animation-duration: 220ms; }
.pyramid-far-load { position: absolute; left: 3em; top: -1.2em; width: 4.5em; height: 2em; font-size: calc(0.34 * var(--u)); background: var(--stone); border: 1px solid var(--mortar); }
.pyramid-shimmer {
  left: 0;
  right: 0;
  height: calc(3.4 * var(--u));
  background: repeating-linear-gradient(to bottom, transparent 0 calc(0.5 * var(--u)), color-mix(in srgb, var(--fgColor-attention, #9a6700) 28%, transparent) calc(0.5 * var(--u)) calc(0.62 * var(--u)));
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 15%, transparent 30%, #000 48%, transparent 62%, #000 80%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 15%, transparent 30%, #000 48%, transparent 62%, #000 80%, transparent);
}
.pyramid-shimmer::after { content: ""; position: absolute; inset: 0; background: inherit; animation: pyramid-shimmer 700ms ease-in-out infinite alternate; }
.pyramid-sand {
  bottom: 0;
  right: 0;
  height: 17px;
  background: repeating-linear-gradient(-8deg, transparent 0 7px, color-mix(in srgb, var(--fgColor-attention, #9a6700) 22%, transparent) 7px 8px), var(--sand);
}
/* Light from the sun reaching for the capstone, and rays bursting from it once it lands. */
.pyramid-glow {
  left: calc(var(--pl) + 2 * var(--u));
  bottom: calc(16px + 2 * var(--u));
  width: calc(52 * var(--u));
  height: calc(52 * var(--u));
  border-radius: 50%;
  -webkit-mask-image: radial-gradient(circle, #000 18%, transparent 68%);
  mask-image: radial-gradient(circle, #000 18%, transparent 68%);
}
.pyramid-glow::before { content: ""; position: absolute; inset: 0; border-radius: 50%; background: repeating-conic-gradient(var(--gold) 0deg 5deg, transparent 5deg 16deg); opacity: 0; animation: pyramid-rays var(--show) linear both; }
.pyramid-beam {
  left: calc(var(--pl) - 12 * var(--u));
  bottom: calc(16px + 16 * var(--u));
  width: calc(42 * var(--u));
  height: calc(3 * var(--u));
  transform-origin: 0 50%;
  rotate: -18deg;
  background: linear-gradient(90deg, color-mix(in srgb, var(--fgColor-attention, #9a6700) 25%, transparent), var(--gold));
  clip-path: polygon(0 45%, 100% 0, 100% 100%, 0 55%);
}
.pyramid-beam { opacity: 0; animation: pyramid-beam var(--show) linear both; }
/* The pyramid, block by block, each a snippet of code. */
.pyramid-pile { left: var(--pl); width: calc(56 * var(--u)); height: calc(24 * var(--u)); animation: pyramid-scene var(--show) linear both, pyramid-jolt var(--show) linear both; }
.pyramid-stone, .pyramid-hole, .pyramid-block .pyramid-cut {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: calc(8 * var(--u));
  height: calc(4 * var(--u));
  overflow: hidden;
  border: 1px solid var(--mortar);
  background: var(--stone);
  color: var(--code);
  font: 600 calc(1.05 * var(--u)) / 1 ${MONO};
  white-space: pre;
}
.pyramid-pile .pyramid-stone { animation: pyramid-lit var(--show) linear both; }
.pyramid-hole { position: absolute; border: 1px dashed var(--mortar); background: transparent; animation: pyramid-hole var(--show) step-end both; }
.pyramid-pile .pyramid-last { animation: pyramid-last var(--show) step-end both, pyramid-lit var(--show) linear both; }
/* The ramp on its trestles, and the scaffolding up to the platform at the top. */
.pyramid-works { left: var(--pl); }
.pyramid-post { bottom: 0; width: calc(0.55 * var(--u)); background: var(--wood); }
.pyramid-ledger { height: calc(0.45 * var(--u)); background: var(--wood); }
.pyramid-brace { height: 2px; background: var(--wood); transform-origin: 0 100%; }
.pyramid-deck {
  bottom: calc(-1.3 * var(--u));
  height: calc(1.3 * var(--u));
  transform-origin: 0 0;
  border-top: 2px solid var(--wood);
  background: repeating-linear-gradient(90deg, var(--straw) 0 calc(2.4 * var(--u)), var(--wood) calc(2.4 * var(--u)) calc(2.6 * var(--u)));
}
.pyramid-platform {
  bottom: calc(${PLATFORM - 1} * var(--u));
  height: var(--u);
  border-top: 2px solid var(--wood);
  background: repeating-linear-gradient(90deg, var(--straw) 0 calc(2.4 * var(--u)), var(--wood) calc(2.4 * var(--u)) calc(2.6 * var(--u)));
}
/* The wooden crane, with a cow walking in its treadwheel. */
.pyramid-crane { left: var(--pl); }
.pyramid-mast {
  left: calc(78 * var(--u));
  bottom: 0;
  width: calc(2 * var(--u));
  height: calc(${JIB + 2} * var(--u));
  border: solid var(--wood);
  border-width: 0 calc(0.4 * var(--u));
  background: repeating-linear-gradient(40deg, transparent 0 calc(1.6 * var(--u)), var(--wood) calc(1.6 * var(--u)) calc(1.6 * var(--u) + 2px));
}
.pyramid-peak { left: calc(77 * var(--u)); bottom: calc(${JIB + 2} * var(--u)); width: calc(4 * var(--u)); height: calc(4 * var(--u)); background: var(--wood); clip-path: polygon(50% 0, 100% 100%, 80% 100%, 50% 25%, 20% 100%, 0 100%); }
.pyramid-jib {
  left: calc(18 * var(--u));
  bottom: calc(${JIB} * var(--u));
  width: calc(68 * var(--u));
  height: calc(2 * var(--u));
  border: solid var(--wood);
  border-width: calc(0.35 * var(--u)) 0;
  background:
    repeating-linear-gradient(60deg, transparent 0 calc(1.3 * var(--u)), var(--wood) calc(1.3 * var(--u)) calc(1.3 * var(--u) + 2px)),
    repeating-linear-gradient(-60deg, transparent 0 calc(1.3 * var(--u)), var(--wood) calc(1.3 * var(--u)) calc(1.3 * var(--u) + 2px));
}
.pyramid-weight { left: calc(81.5 * var(--u)); bottom: calc(${JIB + 2} * var(--u)); width: calc(4.5 * var(--u)); height: calc(3 * var(--u)); border: 1px solid var(--mortar); background: var(--stone); }
.pyramid-stay { height: 2px; background: var(--fgColor-default, #1f2328); transform-origin: 0 50%; }
.pyramid-axle { left: calc(79 * var(--u)); bottom: calc(5.6 * var(--u)); width: calc(7 * var(--u)); height: calc(0.8 * var(--u)); background: var(--wood); }
.pyramid-wheel {
  left: calc(80.5 * var(--u));
  bottom: calc(0.5 * var(--u));
  width: calc(11 * var(--u));
  height: calc(11 * var(--u));
  border: calc(0.55 * var(--u)) dashed var(--wood);
  border-radius: 50%;
  background:
    radial-gradient(circle, var(--wood) 0 calc(0.7 * var(--u)), transparent calc(0.7 * var(--u) + 1px)),
    repeating-conic-gradient(var(--wood) 0deg 3deg, transparent 3deg 45deg);
  animation: pyramid-wind var(--show) linear both;
}
.pyramid-walker { left: calc(83.3 * var(--u)); bottom: calc(1.3 * var(--u)); position: absolute; }
.pyramid-walker .cow { font-size: calc(0.4 * var(--u)); padding: 0.4em 0.8em; border-radius: 1em; animation-duration: 160ms; }
.pyramid-sledge { left: calc(${SLEDGE - 9} * var(--u)); bottom: 0; width: calc(18 * var(--u)); height: var(--u); border-radius: 0 0 calc(0.5 * var(--u)) calc(0.5 * var(--u)); background: var(--wood); }
/* The trolley on the jib, its rope and hook, and the golden capstone. */
.pyramid-trolley { left: var(--pl); bottom: calc(16px + ${JIB} * var(--u)); animation: pyramid-trolley var(--show) both, pyramid-scene var(--show) linear both; }
.pyramid-trolley i { position: absolute; left: calc(-1.2 * var(--u)); top: calc(-0.2 * var(--u)); width: calc(2.4 * var(--u)); height: var(--u); border-radius: 0 0 4px 4px; background: var(--fgColor-default, #1f2328); }
.pyramid-cable { left: -1px; top: var(--u); width: 2px; background: var(--fgColor-default, #1f2328); animation: pyramid-cable var(--show) both; }
.pyramid-hook { position: absolute; left: calc(-0.45 * var(--u)); top: 100%; width: var(--u); height: var(--u); border: 2px solid var(--fgColor-default, #1f2328); border-top: 0; border-radius: 0 0 50% 50%; box-sizing: border-box; }
.pyramid-cap { left: var(--pl); width: calc(16 * var(--u)); height: calc(8 * var(--u)); transform-origin: 50% calc(-1.4 * var(--u)); animation: pyramid-hoist var(--show) both, pyramid-sway var(--show) both, pyramid-scene var(--show) linear both; }
.pyramid-ring { left: calc(7.4 * var(--u)); top: calc(-1 * var(--u)); width: calc(1.2 * var(--u)); height: calc(1.2 * var(--u)); border: 2px solid var(--gold); border-radius: 50%; }
.pyramid-gold {
  inset: 0;
  display: grid;
  align-content: end;
  justify-items: center;
  padding-bottom: calc(0.7 * var(--u));
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
  background: var(--gold);
  color: var(--bgColor-default, #ffffff);
  font: 800 calc(1.15 * var(--u)) / 1.15 ${MONO};
  text-align: center;
  white-space: pre;
}
.pyramid-gold::before { content: ""; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 30%, var(--gold) 30% 42%, transparent 42%); filter: brightness(1.6); animation: pyramid-glint var(--show) linear both; }
.pyramid-gold::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent 50%, var(--fgColor-default, #1f2328) 50%); opacity: 0.18; }
/* The crew, each a small cow centred where she stands, leaning with the ramp. */
/* Its font size is one unit, so the keyframes that walk it can move it in short em. */
.pyramid-m { left: var(--pl); width: 0; height: 0; font-size: var(--u); }
.pyramid-pose { position: absolute; left: 0; bottom: 0; translate: -50% 0; animation: pyramid-fade var(--show) linear both; }
.pyramid-crew .body { font-size: calc(0.66 * var(--u)); animation: pyramid-heave ${BEAT_MS}ms ease-in-out ${HAUL_START * MS}ms ${BEATS} both, pyramid-hop var(--show) ease-in-out both; }
.pyramid-m .cow { font-size: 1em; padding: 0.45em 0.9em; border-radius: 1em; }
.pyramid-hat { position: absolute; left: 7.7em; top: 0.05em; width: 3.2em; height: 0.5em; border-radius: 50%; background: var(--straw); border: 1px solid var(--wood); animation: pyramid-toss var(--show) ease-out both; }
.pyramid-hat::before { content: ""; position: absolute; left: 0.75em; bottom: 0.25em; width: 1.6em; height: 0.85em; border-radius: 0.8em 0.8em 0 0; background: var(--straw); border-bottom: 0.2em solid var(--fgColor-danger, #d1242f); }
.pyramid-sweat { position: absolute; left: 6.6em; top: 0.6em; width: 0.6em; height: 0.6em; border-radius: 0 50% 50% 50%; rotate: 45deg; background: var(--fgColor-accent, #0969da); opacity: 0; animation: pyramid-sweat ${BEAT_MS}ms ease-in ${HAUL_START * MS}ms ${BEATS} both; }
.pyramid-tow { position: absolute; right: 100%; bottom: calc(2.2 * var(--u)); height: 3px; background: var(--wood); border-radius: 2px; transform-origin: 0 50%; animation: pyramid-slack var(--show) ease-in both; }
@keyframes pyramid-slack { 0%, 53% { opacity: 1; rotate: 0deg; } 57%, 100% { opacity: 0; rotate: -50deg; } }
.pyramid-log { position: absolute; left: 1.5em; top: -0.9em; width: 7em; height: 1.5em; border-radius: 0.75em; background: var(--straw); border: 1px solid var(--wood); animation: pyramid-carried var(--show) step-end both; }
.pyramid-back { animation: pyramid-walk-back var(--show) linear both; }
.pyramid-push { animation: pyramid-walk-push var(--show) linear both; }
.pyramid-rope3 { animation: pyramid-walk-rope3 var(--show) linear both; }
.pyramid-rope2 { animation: pyramid-walk-rope2 var(--show) linear both; }
.pyramid-rope1 { animation: pyramid-walk-rope1 var(--show) linear both; }
.pyramid-carrier { animation: pyramid-walk-carrier var(--show) linear both; }
.pyramid-block { animation: pyramid-walk-block var(--show) linear both; }
.pyramid-push .body, .pyramid-rope2 .body { animation-delay: ${HAUL_START * MS + 60}ms, 120ms; }
.pyramid-push .pyramid-hat, .pyramid-rope2 .pyramid-hat { animation-delay: 120ms; }
.pyramid-rope1 .pyramid-hat, .pyramid-back .pyramid-hat { animation-delay: 220ms; }
.pyramid-rope1 .body, .pyramid-back .body { animation-delay: ${HAUL_START * MS + 30}ms, 220ms; }
/* The hauled block, on rollers, with dust kicked up at every heave. */
.pyramid-block .pyramid-pose { display: flex; flex-direction: column; align-items: center; }
.pyramid-block .pyramid-cut { position: relative; animation: pyramid-drop var(--show) both; color: var(--fgColor-default, #1f2328); font-weight: 800; }
.pyramid-rollers { display: flex; gap: calc(1.2 * var(--u)); height: calc(1.4 * var(--u)); animation: pyramid-rollers var(--show) linear both; }
.pyramid-rollers i { width: calc(1.4 * var(--u)); height: calc(1.4 * var(--u)); box-sizing: border-box; border: 2px solid var(--wood); border-radius: 50%; background: linear-gradient(45deg, transparent 44%, var(--wood) 44% 56%, transparent 56%), var(--straw); animation: pyramid-roll 500ms linear infinite; }
.pyramid-puff { position: absolute; bottom: 0; width: calc(2.4 * var(--u)); height: calc(1.6 * var(--u)); border-radius: 50%; background: var(--sand); border: 1px solid var(--mortar); opacity: 0; animation: pyramid-puff ${BEAT_MS}ms ease-out ${HAUL_START * MS}ms ${BEATS} both; }
.pyramid-puff:nth-of-type(1) { left: calc(-2 * var(--u)); }
.pyramid-puff:nth-of-type(2) { right: calc(-2 * var(--u)); animation-delay: ${HAUL_START * MS + 120}ms; }
/* The foreman on her crate, calling the heaves through a megaphone. */
.pyramid-crate { left: calc(var(--pl) - 35 * var(--u)); width: calc(6.5 * var(--u)); height: calc(2.6 * var(--u)); border: 2px solid var(--wood); background: repeating-linear-gradient(90deg, var(--straw) 0 calc(1.4 * var(--u)), var(--wood) calc(1.4 * var(--u)) calc(1.4 * var(--u) + 2px)); animation: pyramid-scene var(--show) linear both; }
.pyramid-boss { animation: pyramid-boss var(--show) linear both; }
.pyramid-boss .body { font-size: calc(0.75 * var(--u)); animation: pyramid-hop var(--show) ease-in-out both; }
.pyramid-boss .moo { position: absolute; left: 20%; bottom: calc(100% + 1.6 * var(--u)); margin: 0; animation: pyramid-moo var(--show) step-end both; }
.pyramid-horn { position: absolute; left: 10.3em; top: 1.1em; width: 2.6em; height: 2em; background: var(--gold); clip-path: polygon(0 32%, 100% 0, 100% 100%, 0 68%); rotate: -16deg; transform-origin: 0 50%; }
.pyramid-call { position: absolute; left: 13em; top: -1.6em; color: var(--fgColor-attention, #9a6700); font: 900 calc(1.4 * var(--u)) / 1 ${SANS}; white-space: nowrap; opacity: 0; animation: pyramid-call ${BEAT_MS}ms ease-out ${HAUL_START * MS}ms ${BEATS} both; }
/* The payoff: a flash, sparkles, and the crew's cheer. */
.pyramid-burst { left: var(--pl); }
.pyramid-dust { bottom: calc(${PLATFORM} * var(--u)); width: calc(3 * var(--u)); height: calc(2 * var(--u)); border-radius: 50%; background: var(--sand); border: 1px solid var(--mortar); opacity: 0; animation: pyramid-thud var(--show) ease-out both; }
.pyramid-flash { left: calc(${APEX - 16} * var(--u)); bottom: calc(12 * var(--u)); width: calc(32 * var(--u)); height: calc(32 * var(--u)); border-radius: 50%; background: radial-gradient(circle, var(--gold) 0 12%, transparent 60%); opacity: 0; animation: pyramid-flash var(--show) ease-out both; }
.pyramid-spark { color: var(--fgColor-attention, #9a6700); font-size: calc(1.8 * var(--u)); line-height: 1; opacity: 0; animation: pyramid-spark var(--show) ease-out both; }
@keyframes pyramid-scene { 0% { opacity: 0; } 4%, 92% { opacity: 1; } 98%, 100% { opacity: 0; } }
@keyframes pyramid-fade { 0%, 92% { opacity: 1; } 98%, 100% { opacity: 0; } }
@keyframes pyramid-dusk { 0%, 78% { opacity: 0; } 93%, 100% { opacity: 1; } }
@keyframes pyramid-star { 0%, 84% { opacity: 0; scale: 0.4; } 90% { opacity: 1; scale: 1.2; } 93% { opacity: 0.6; scale: 0.9; } 96%, 100% { opacity: 1; scale: 1; } }
@keyframes pyramid-sink { 0% { translate: 0 calc(-2 * var(--u)); } 78% { translate: 0 0; opacity: 1; } 97%, 100% { translate: 0 calc(20 * var(--u)); opacity: 0.6; } }
.pyramid-sun::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--fgColor-attention, #9a6700) 50%, var(--fgColor-danger, #d1242f)) 0 35%, var(--fgColor-danger, #d1242f)); opacity: 0; animation: pyramid-redden var(--show) linear both; }
@keyframes pyramid-redden { 0%, 78% { opacity: 0; } 94%, 100% { opacity: 1; } }
@keyframes pyramid-far { 0% { opacity: 0; translate: calc(-75 * var(--u)) 0; } 6% { opacity: 0.5; } 60% { opacity: 0.5; translate: calc(14 * var(--u)) 0; } 66%, 100% { opacity: 0; translate: calc(20 * var(--u)) 0; } }
@keyframes pyramid-shimmer { from { translate: calc(-0.8 * var(--u)) calc(0.15 * var(--u)); opacity: 0.4; } to { translate: calc(0.8 * var(--u)) calc(-0.15 * var(--u)); opacity: 1; } }
@keyframes pyramid-beam { 0%, 74% { opacity: 0; clip-path: polygon(0 45%, 0 0, 0 100%, 0 55%); } 76.5% { opacity: 1; clip-path: polygon(0 45%, 100% 0, 100% 100%, 0 55%); } 84% { opacity: 0.8; clip-path: polygon(0 45%, 100% 0, 100% 100%, 0 55%); } 90%, 100% { opacity: 0; clip-path: polygon(0 45%, 100% 0, 100% 100%, 0 55%); } }
@keyframes pyramid-rays { 0%, 74.5% { opacity: 0; scale: 0.2; rotate: 0deg; } 77% { opacity: 0.85; scale: 1; } 88% { opacity: 0.5; scale: 1.05; rotate: 24deg; } 94%, 100% { opacity: 0; scale: 1.1; rotate: 32deg; } }
@keyframes pyramid-jolt { 0%, 52% { translate: 0 0; } 52.6% { translate: 0 calc(0.4 * var(--u)); } 53.4% { translate: 0 calc(-0.15 * var(--u)); } 54%, 74.6% { translate: 0 0; } 75.2% { translate: 0 calc(0.3 * var(--u)); } 76%, 100% { translate: 0 0; } }
@keyframes pyramid-lit {
  0%, 75% { background: var(--stone); color: var(--code); box-shadow: none; }
  76.5% { background: var(--gold); color: var(--bgColor-default, #ffffff); box-shadow: 0 0 calc(1.6 * var(--u)) var(--gold); }
  82%, 100% { background: var(--gold); color: var(--bgColor-default, #ffffff); box-shadow: 0 0 calc(0.6 * var(--u)) var(--gold); }
}
@keyframes pyramid-hole { 0% { opacity: 1; } 53% { opacity: 0; } }
@keyframes pyramid-last { 0% { opacity: 0; } 52.8% { opacity: 1; } }
@keyframes pyramid-wind { 0%, 56% { rotate: 0deg; } 64%, 70% { rotate: 620deg; } 74.5%, 77% { rotate: 520deg; } 84%, 100% { rotate: 700deg; } }
@keyframes pyramid-trolley { 0%, 64% { translate: calc(${SLEDGE} * var(--u)) 0; animation-timing-function: ease-in-out; } 70%, 100% { translate: calc(${APEX} * var(--u)) 0; } }
@keyframes pyramid-cable {
  0%, 56% { height: calc(${JIB - 1 - 9.8 - 1} * var(--u)); animation-timing-function: ease-in-out; }
  64%, 70% { height: calc(${JIB - 1 - 9.8 - 28} * var(--u)); animation-timing-function: ease-out; }
  74.5%, 77% { height: calc(${JIB - 1 - 9.8 - 24} * var(--u)); animation-timing-function: ease-in-out; }
  84%, 100% { height: calc(1.5 * var(--u)); }
}
@keyframes pyramid-hoist {
  0%, 56% { translate: calc(${SLEDGE - 8} * var(--u)) calc(-1 * var(--u)); animation-timing-function: ease-in-out; }
  64% { translate: calc(${SLEDGE - 8} * var(--u)) calc(-28 * var(--u)); animation-timing-function: ease-in-out; }
  70% { translate: calc(${APEX - 8} * var(--u)) calc(-28 * var(--u)); animation-timing-function: ease-out; }
  74.5%, 100% { translate: calc(${APEX - 8} * var(--u)) calc(-24 * var(--u)); }
}
@keyframes pyramid-sway { 0%, 64% { rotate: 0deg; } 66.5% { rotate: 3deg; } 69% { rotate: -3.5deg; } 71.5% { rotate: 2deg; } 73% { rotate: -0.8deg; } 74.5%, 100% { rotate: 0deg; } }
@keyframes pyramid-glint { 0%, 75% { translate: -100% 0; } 80%, 100% { translate: 100% 0; } }
@keyframes pyramid-heave { 0%, 100% { scale: 1 1; } 18% { scale: 1.07 0.88; } 55% { scale: 0.97 1.05; } }
@keyframes pyramid-hop { 0%, 77% { translate: 0 0; } 79% { translate: 0 calc(-2.4 * var(--u)); } 81% { translate: 0 0; } 83% { translate: 0 calc(-1.6 * var(--u)); } 85%, 100% { translate: 0 0; } }
@keyframes pyramid-toss { 0%, 77% { translate: 0 0; rotate: 0deg; animation-timing-function: ease-out; } 80.5% { translate: calc(0.5 * var(--u)) calc(-9 * var(--u)); rotate: 360deg; animation-timing-function: ease-in; } 84.5%, 100% { translate: 0 0; rotate: 720deg; } }
@keyframes pyramid-sweat { 0%, 30% { opacity: 0; translate: 0 0; } 45% { opacity: 1; } 100% { opacity: 0; translate: -0.8em 1.6em; } }
@keyframes pyramid-drop { 0%, 49.5% { translate: 0 0; opacity: 1; } 51.8% { translate: 0 calc(1.5 * var(--u)); } 52.3% { translate: 0 calc(1.25 * var(--u)); } 52.8% { translate: 0 calc(1.4 * var(--u)); opacity: 1; } 53.4%, 100% { translate: 0 calc(1.4 * var(--u)); opacity: 0; } }
@keyframes pyramid-rollers { 0%, 49% { opacity: 1; translate: 0 0; } 51.5%, 100% { opacity: 0; translate: calc(-2 * var(--u)) calc(0.6 * var(--u)); } }
@keyframes pyramid-roll { to { rotate: 360deg; } }
@keyframes pyramid-puff { 0% { opacity: 0.9; scale: 0.3; translate: 0 0; } 70% { opacity: 0.5; } 100% { opacity: 0; scale: 1.5; translate: calc(-1 * var(--u)) calc(-1.2 * var(--u)); } }
@keyframes pyramid-boss {
  0%, 3% { translate: calc(-62 * var(--u)) 0; scale: 1 1; }
  10% { translate: calc(-32 * var(--u)) 0; }
  10.8% { translate: calc(-31.8 * var(--u)) calc(-4 * var(--u)); }
  11.6%, 86% { translate: calc(-31.8 * var(--u)) calc(-2.6 * var(--u)); scale: 1 1; }
  86.6% { scale: -1 1; }
  87.6% { translate: calc(-33 * var(--u)) 0; }
  100% { translate: calc(-64 * var(--u)) 0; scale: -1 1; }
}
@keyframes pyramid-moo { 0% { opacity: 0; } 11% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes pyramid-call { 0% { opacity: 0; scale: 0.5; translate: 0 0; } 12% { opacity: 1; scale: 1.2; } 50% { opacity: 1; scale: 1; translate: calc(0.6 * var(--u)) calc(-1 * var(--u)); } 80%, 100% { opacity: 0; translate: calc(1 * var(--u)) calc(-1.8 * var(--u)); } }
@keyframes pyramid-thud { 0%, 52.4% { opacity: 0; scale: 0.3; translate: 0 0; } 53% { opacity: 0.95; } 57%, 100% { opacity: 0; scale: 1.6; translate: var(--drift) calc(-1.4 * var(--u)); } }
@keyframes pyramid-flash { 0%, 74.4% { opacity: 0; scale: 0.2; } 75.2% { opacity: 1; scale: 1; } 80%, 100% { opacity: 0; scale: 1.4; } }
@keyframes pyramid-spark { 0%, 75% { opacity: 0; scale: 0; rotate: 0deg; } 77.5% { opacity: 1; scale: 1.2; } 82% { opacity: 1; scale: 0.8; rotate: 90deg; } 85%, 100% { opacity: 0; scale: 0; rotate: 140deg; } }
${carried()}
${CREW.map(({ name, off }) => walk(`pyramid-walk-${name}`, (p) => withBlock(off, p))).join("\n")}
${walk("pyramid-walk-carrier", carrierAt)}
${walk("pyramid-walk-block", (p) => ({ x: blockAt(p), flip: 1 }))}
`,
  build: (moo) => {
    const dusk = piece("pyramid-dusk");
    dusk.append(...STARS.map(([left, top], index) => piece("pyramid-star", { left, top, "animation-delay": `${index * 90}ms` }, "✦")));
    const sky = actor("pyramid-x pyramid-sky", dusk);
    const sunset = actor("pyramid-x pyramid-sunset", piece("pyramid-sun"));
    const herd = el("div");
    herd.append(...[0, 1, 2].map(() => cowWith(prop("pyramid-far-load"))));
    const far = actor("pyramid-x pyramid-far", herd);
    const cap = actor("pyramid-x pyramid-cap", piece("pyramid-ring"), piece("pyramid-gold", {}, CAPSTONE));
    const trolley = actor("pyramid-x pyramid-trolley", el("i"), piece("pyramid-cable"));
    trolley.lastElementChild?.append(piece("pyramid-hook"));
    const block = hand(
      "pyramid-block",
      piece("pyramid-puff"),
      piece("pyramid-puff"),
      piece("pyramid-cut", {}, "merge();"),
      piece("pyramid-rollers"),
    );
    block.querySelector(".pyramid-rollers")?.append(el("i"), el("i"), el("i"));
    block.classList.remove("pyramid-crew");
    // Each puller's rope runs back to the one behind her, the last to the block's front.
    const crew = CREW.map(({ name, off }, index) => {
      const behind = Math.max(CREW[index - 1]?.off ?? 0, 0);
      const tow = off > 0 ? [piece("pyramid-tow", { width: u(off - behind - (behind > 0 ? 7.5 : 7.75) + 0.3) })] : [];
      return hand(`pyramid-${name}`, ...tow, worker());
    });
    const carrier = hand("pyramid-carrier", worker(prop("pyramid-log")));
    const boss = actor(
      "pyramid-x pyramid-m pyramid-boss",
      (() => {
        const pose = el("div", { class: "pyramid-pose" });
        pose.append(bubble(moo), cowWith(prop("pyramid-hat"), prop("pyramid-horn"), prop("pyramid-call", "HEAVE!")));
        return pose;
      })(),
    );
    const burst = actor(
      "pyramid-x pyramid-burst",
      piece("pyramid-dust", { left: u(GAP - 6), "--drift": u(-2) }),
      piece("pyramid-dust", { left: u(GAP + 3), "--drift": u(2) }),
      piece("pyramid-flash"),
      ...SPARKS.map(([x, h], index) => piece("pyramid-spark", { left: u(x), bottom: u(h), "animation-delay": `${index * 70}ms` }, "✦")),
    );
    return [
      sky,
      sunset,
      actor("pyramid-x pyramid-glow"),
      actor(
        "pyramid-x pyramid-distant",
        piece("", { left: u(-58), bottom: u(4), width: u(16), height: u(9) }),
        piece("", { left: u(-44), bottom: u(4), width: u(10), height: u(5.6) }),
        piece("", { left: u(-10), bottom: u(5), width: u(12), height: u(6.5) }),
      ),
      actor("pyramid-x pyramid-dunes"),
      far,
      actor("pyramid-x pyramid-shimmer"),
      actor("pyramid-x pyramid-sand"),
      pyramidBlocks(),
      crane(),
      actor("pyramid-x pyramid-beam"),
      trolley,
      cap,
      works(),
      actor("pyramid-x pyramid-crate"),
      block,
      ...crew,
      carrier,
      boss,
      burst,
    ];
  },
};
