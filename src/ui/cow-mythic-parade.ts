import { actor, bubble, cowHead, cowWith, prop, SANS, type Show } from "./cow-parts";
import { el } from "./dom";

/** How long the film runs. */
const MS = 15_000;

/** @param ms A moment of the film. @returns It as a keyframe, in percent of the film. */
function at(ms: number): string {
  return `${Math.round((ms / MS) * 10_000) / 100}%`;
}

/** The moments of the film, in milliseconds. */
const T = {
  rope: 300,
  strung: 1900,
  drummerIn: 1500,
  boom: 3000,
  drummerGone: 6600,
  crowd: 1700,
  band: 2800,
  bandGone: 9800,
  toss: 4800,
  caught: 6200,
  floatIn: 7600,
  parked: 10_000,
  depart: 12_000,
  floatGone: 13_700,
  moo: 10_150,
  hush: 12_700,
  cheer: 10_000,
  cheered: 12_000,
  litter: 6500,
  sweep: 11_600,
  swept: 14_800,
  crowdDown: 13_100,
  unstring: 13_300,
};

/** Where the parade walks, in pixels above the bottom of the window. */
const GROUND = 92;

const ACCENT = "var(--fgColor-accent, #0969da)";
const SUCCESS = "var(--fgColor-success, #1a7f37)";
const ATTENTION = "var(--fgColor-attention, #9a6700)";
const DANGER = "var(--fgColor-danger, #d1242f)";
const DONE = "var(--fgColor-done, #8250df)";
const DEFAULT = "var(--fgColor-default, #1f2328)";
const MUTED = "var(--fgColor-muted, #59636e)";
const PAPER = "var(--bgColor-default, #ffffff)";
const PALETTE = [ACCENT, SUCCESS, ATTENTION, DANGER, DONE];

/** @param color A colour. @param percent How much of it. @returns It washed into the page's background. */
function tint(color: string, percent: number): string {
  return `color-mix(in srgb, ${color} ${percent}%, ${PAPER})`;
}

/** @param seed Any number. @returns A number from 0 to 1 that looks random but is the same every time. */
function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43_758.5453;
  return x - Math.floor(x);
}

/** @param list Some values. @param index Any index. @returns The value at it, wrapping around. */
function pick(list: string[], index: number): string {
  return list[index % list.length] ?? DEFAULT;
}

/** How many flags hang on each of the two swags of bunting. */
const FLAGS_PER_SWAG = 8;

/** How deep each swag of bunting sags, in pixels. */
const SAG = 34;

/** A flag of the bunting: where it hangs and when it comes and goes. */
interface Pennon {
  x: number;
  y: number;
  appear: number;
  drop: number;
}

/** @returns The flags along both swags, left to right. */
function pennons(): Pennon[] {
  return Array.from({ length: FLAGS_PER_SWAG * 2 }, (_, i) => {
    const f = ((i % FLAGS_PER_SWAG) + 0.5) / FLAGS_PER_SWAG;
    const x = (i * 50 + 25) / FLAGS_PER_SWAG;
    return {
      x,
      y: -2 + SAG * Math.sqrt(1 - (2 * f - 1) ** 2),
      appear: T.rope + ((T.strung - T.rope) * x) / 100,
      drop: T.unstring + i * 55,
    };
  });
}

const PENNONS = pennons();

/** A piece of confetti or a strip of ticker tape: where it falls from, when, and how it tumbles. */
interface Piece {
  tape: boolean;
  x: number;
  delay: number;
  fall: number;
  sway: number;
  spin: number;
}

/** How many pieces of confetti and strips of ticker tape fall. */
const CONFETTI = 62;
const TAPE = 16;

/**
 * @returns Everything that falls, a few early ones and then thick and fast while the float passes the middle, all
 *   below the window before the film ends.
 */
function pieces(): Piece[] {
  return Array.from({ length: CONFETTI + TAPE }, (_, i) => {
    const tape = i >= CONFETTI;
    const k = tape ? i - CONFETTI : i;
    const u = noise(i * 3 + 1);
    const sparse = k < (tape ? 4 : 12);
    const delay = sparse ? 3800 + u * 4400 : 8400 + u * (tape ? 2900 : 3400);
    return {
      tape,
      x: Math.round(noise(i * 7 + 2) * 1000) / 10,
      delay: Math.round(delay),
      fall: Math.round(tape ? 3200 + noise(i * 5 + 3) * 300 : 2400 + noise(i * 5 + 3) * 600),
      sway: Math.round((noise(i * 11 + 4) - 0.5) * 60),
      spin: Math.round((noise(i * 13 + 5) - 0.5) * 1440),
    };
  });
}

const PIECES = pieces();

/** The fireworks: where each bursts, in vw and vh, when, and in which colours. */
const FIREWORKS: { x: number; y: number; at: number; colors: string[] }[] = [
  { x: 24, y: 20, at: 9700, colors: [ATTENTION, DANGER] },
  { x: 74, y: 15, at: 10_350, colors: [ACCENT, DONE] },
  { x: 50, y: 10, at: 11_100, colors: [SUCCESS, ATTENTION] },
];

/** How many sparks each firework throws. */
const RAYS = 16;

/** What the crowd holds up, left to right. */
const CHEERS: ["flag" | "sign", string][] = [
  ["flag", "MERGED!"],
  ["sign", "LGTM"],
  ["flag", "✓"],
  ["sign", "SHIP IT"],
  ["flag", "MERGED!"],
  ["sign", "WE ♥ MAIN"],
  ["flag", "✓"],
  ["sign", "NO CONFLICTS"],
  ["flag", "MERGED!"],
  ["sign", "LGTM"],
  ["flag", "✓"],
  ["sign", "SHIP IT"],
];

/** Who marches in the band, from the front. */
const BAND = ["major", "tuba", "trumpet", "trumpet", "cymbals"] as const;

/** How wide each player's place in the band is, and so the whole band. */
const PLAYER = 170;
const BAND_WIDTH = PLAYER * BAND.length;

/** @param count How many. @returns Rising notes, ready to be placed by their player. */
function notes(count: number): HTMLElement[] {
  return Array.from({ length: count }, (_, n) => prop(`parade-note parade-n${n}`, n % 2 === 0 ? "♪" : "♫"));
}

/** @param kind What the player plays. @returns A cow of the band, with her instrument. */
function player(kind: (typeof BAND)[number]): HTMLElement {
  const parts: Record<typeof kind, HTMLElement[]> = {
    major: [prop("parade-shako"), prop("parade-baton"), prop("parade-catch", "✦")],
    tuba: [prop("parade-tuba-bell"), prop("parade-tuba-ring"), ...notes(3)],
    trumpet: [prop("parade-trumpet"), ...notes(3)],
    cymbals: [prop("parade-crash", "✸"), prop("parade-crash-word", "crash!"), prop("parade-cymbal parade-cymbal-a"), prop("parade-cymbal parade-cymbal-b")],
  };
  const member = el("div", { class: `parade-player parade-as-${kind}` });
  member.append(cowWith(...parts[kind]));
  return member;
}

/** @param index Its place in the crowd. @returns A cow's head in the crowd, holding up a flag or a sign. */
function fan(index: number): HTMLElement {
  const [kind, text] = CHEERS[index] ?? ["flag", "✓"];
  const held = el("div", { class: `parade-${kind}` });
  held.append(el("span", { class: `parade-${kind}-cloth` }, text));
  return actor(`parade-fan parade-fan-${index}`, held, cowHead());
}

/** @param fw Which firework. @returns It: a rocket rising, a flash and its sparks. */
function firework(fw: number): HTMLElement {
  const burst = el("div", { class: `parade-fw parade-fw-${fw}` });
  burst.append(
    el("div", { class: "parade-rocket" }),
    el("div", { class: "parade-flash" }),
    ...Array.from({ length: RAYS }, (_, r) => el("div", { class: `parade-ray parade-ray-${r}` })),
  );
  return burst;
}

/** @returns The rules that place each flag of the bunting and time it. */
function buntingRules(): string {
  return PENNONS.map(
    (p, i) => `.parade-pennon-${i} { left: calc(${p.x.toFixed(2)}vw - 9px); top: ${p.y.toFixed(1)}px; animation-delay: ${p.drop}ms; }
.parade-pennon-${i} > span { background: ${pick(PALETTE, i)}; animation-delay: ${p.appear}ms, -${(i * 137) % 900}ms; }`,
  ).join("\n");
}

/** @returns The rules that place each falling piece and time its fall. */
function pieceRules(): string {
  return PIECES.map(
    (p, i) =>
      `.parade-piece-${i} { left: ${p.x}vw; --fall: ${p.fall}ms; --delay: ${p.delay}ms; --sway: ${p.sway}px; --spin: ${p.spin}deg;${p.tape ? "" : ` background: ${pick(PALETTE, i)};`} }`,
  ).join("\n");
}

/** @returns The rules and keyframes of each fan in the crowd: up, bobbing, cheering, and down again. */
function crowdRules(): string {
  return CHEERS.map((cheer, i) => {
    const up = T.crowd + i * 90;
    const down = T.crowdDown + ((i * 5) % 12) * 60;
    const hops = Array.from({ length: 4 }, (_, j) => {
      const start = T.cheer + j * 480 + (i % 3) * 120;
      return `${at(start)} { translate: 0 0; } ${at(start + 160)} { translate: 0 -${16 + (i % 4) * 3}px; } ${at(start + 320)} { translate: 0 0; }`;
    });
    return `.parade-fan-${i} { left: calc(${(((i + 0.5) * 100) / CHEERS.length).toFixed(2)}vw - 28px); bottom: ${-12 + (i % 3) * 5}px; animation: parade-fan-${i} var(--show) ease-out both; }
.parade-fan-${i} .cow { border-color: ${pick(PALETTE, i + 2)}; }
.parade-fan-${i} .body { animation-delay: -${(i * 130) % 600}ms; }
.parade-fan-${i} .parade-flag, .parade-fan-${i} .parade-sign { animation-delay: -${(i * 210) % 800}ms; }
.parade-fan-${i} .parade-${cheer[0]}-cloth { color: ${pick(PALETTE, i)}; border-color: ${pick(PALETTE, i)}; background: ${tint(pick(PALETTE, i), 14)}; }
@keyframes parade-fan-${i} {
  0%, ${at(up)} { translate: 0 130px; }
  ${at(up + 320)} { translate: 0 -6px; }
  ${at(up + 480)} { translate: 0 0; }
  ${hops.join("\n  ")}
  ${at(down)} { translate: 0 0; animation-timing-function: ease-in; }
  ${at(down + 450)}, 100% { translate: 0 140px; }
}`;
  }).join("\n");
}

/** @returns The rules and keyframes of each firework: where it bursts, and its rocket, flash and sparks. */
function fireworkRules(): string {
  return FIREWORKS.map((fw, k) => {
    const rays = Array.from(
      { length: RAYS },
      (_, r) => `.parade-fw-${k} .parade-ray-${r} { rotate: ${(r * 360) / RAYS + k * 11}deg; --spark: ${pick(fw.colors, r)}; --reach: ${r % 2 === 0 ? 96 : 60}px; }`,
    );
    return `.parade-fw-${k} { left: ${fw.x}vw; top: ${fw.y}vh; }
.parade-fw-${k} .parade-rocket { animation-name: parade-rocket-${k}; }
.parade-fw-${k} .parade-flash { background: radial-gradient(circle, ${PAPER} 0 15%, ${pick(fw.colors, 0)} 30%, transparent 70%); animation-name: parade-flash-${k}; }
.parade-fw-${k} .parade-ray { animation-name: parade-burst-${k}; }
${rays.join("\n")}
@keyframes parade-rocket-${k} {
  0%, ${at(fw.at - 650)} { opacity: 0; translate: 0 60vh; }
  ${at(fw.at - 600)} { opacity: 1; translate: 0 60vh; animation-timing-function: ease-out; }
  ${at(fw.at)} { opacity: 1; translate: 0 0; }
  ${at(fw.at + 1)}, 100% { opacity: 0; translate: 0 0; }
}
@keyframes parade-flash-${k} {
  0%, ${at(fw.at)} { opacity: 0; scale: 0; }
  ${at(fw.at + 80)} { opacity: 1; scale: 1; }
  ${at(fw.at + 500)}, 100% { opacity: 0; scale: 1.8; }
}
@keyframes parade-burst-${k} {
  0%, ${at(fw.at)} { opacity: 0; transform: translateY(0) scaleY(0.3); }
  ${at(fw.at + 40)} { opacity: 1; transform: translateY(-8px) scaleY(1.6); animation-timing-function: cubic-bezier(0.1, 0.8, 0.3, 1); }
  ${at(fw.at + 750)} { opacity: 1; transform: translateY(calc(var(--reach) * -1)) scaleY(1); }
  ${at(fw.at + 1300)}, 100% { opacity: 0; transform: translateY(calc(var(--reach) * -1.12)) scaleY(0.4); }
}`;
  }).join("\n");
}

/** @returns The bounces the merge cow makes on the float when the banner drops. */
function riderHops(): string {
  return Array.from({ length: 3 }, (_, j) => {
    const start = T.parked + 150 + j * 380;
    return `${at(start)} { translate: 0 0; } ${at(start + 170)} { translate: 0 -14px; } ${at(start + 340)} { translate: 0 0; }`;
  }).join("\n  ");
}

/**
 * A drummer cow marches in and rolls under bunting that strings itself across the window, a marching band follows with
 * a baton tossed sky high, and a cheering crowd waves flags and signs along the bottom. Then the merge cow rolls in on a
 * float under a big MERGED banner, waving through ticker tape, confetti and fireworks, and a little sweeper cow trails
 * behind, sweeping the street clean.
 */
export const parade: Show = {
  ms: MS,
  css: `
/* Every cow but the merge cow leaves the gold bell and the beard to her. */
.parade-drummer .bell, .parade-drummer .beard, .parade-band .bell, .parade-band .beard, .parade-sweeper .bell, .parade-sweeper .beard { display: none !important; }
.parade-drummer .body, .parade-band .body, .parade-sweeper .body, .parade-fan .body { font-size: 10px; }
.parade-drummer .cow, .parade-band .cow, .parade-sweeper .cow, .parade-fan .cow { font-size: 10px; }
.parade-drummer .body, .parade-band .body, .parade-sweeper .body { animation: parade-step 260ms ease-in-out infinite alternate; }
@keyframes parade-step { from { translate: 0 0; rotate: -2deg; } to { translate: 0 -4px; rotate: 2deg; } }

/* The bunting. */
.parade-rope {
  position: absolute;
  top: -2px;
  width: 50vw;
  height: ${SAG}px;
  box-sizing: border-box;
  border-bottom: 2px solid ${MUTED};
  border-radius: 0 0 50% 50% / 0 0 100% 100%;
  animation: parade-rope var(--show) linear both;
}
.parade-rope-0 { left: 0; }
.parade-rope-1 { left: 50vw; animation-name: parade-rope-late; }
@keyframes parade-rope {
  0%, ${at(T.rope)} { clip-path: inset(0 100% 0 0); opacity: 1; }
  ${at((T.rope + T.strung) / 2)}, ${at(T.unstring + 400)} { clip-path: inset(0 0 0 0); opacity: 1; }
  ${at(T.unstring + 900)}, 100% { clip-path: inset(0 0 0 100%); opacity: 0; }
}
@keyframes parade-rope-late {
  0%, ${at((T.rope + T.strung) / 2)} { clip-path: inset(0 100% 0 0); opacity: 1; }
  ${at(T.strung)}, ${at(T.unstring + 700)} { clip-path: inset(0 0 0 0); opacity: 1; }
  ${at(T.unstring + 1100)}, 100% { clip-path: inset(0 0 0 100%); opacity: 0; }
}
.parade-pennon { position: absolute; width: 18px; height: 22px; animation: parade-unhook 600ms ease-in both; }
.parade-pennon > span {
  position: absolute;
  inset: 0;
  clip-path: polygon(0 0, 100% 0, 50% 100%);
  transform-origin: 50% 0;
  animation: parade-hang 450ms cubic-bezier(0.3, 1.6, 0.5, 1) both, parade-flutter 900ms ease-in-out infinite alternate;
}
@keyframes parade-hang { from { scale: 1 0; } to { scale: 1 1; } }
@keyframes parade-flutter { from { rotate: -9deg; } to { rotate: 9deg; } }
@keyframes parade-unhook { from { opacity: 1; translate: 0 0; } to { opacity: 0; translate: 0 60px; } }
${buntingRules()}

/* The drummer, out in front. */
.parade-drummer { bottom: ${GROUND}px; animation: parade-drummer var(--show) linear both; }
@keyframes parade-drummer {
  0% { transform: translateX(var(--offstage-left)); }
  ${at(T.drummerIn)}, ${at(T.boom + 150)} { transform: translateX(calc(40vw - 70px)); }
  ${at(T.drummerGone)}, 100% { transform: translateX(calc(100vw + 20px)); }
}
.parade-drum {
  position: absolute;
  left: calc(12px + 11.6em);
  top: calc(6px + 2.7em);
  width: 3.8em;
  height: 2.9em;
  box-sizing: border-box;
  border: 0.2em solid ${DEFAULT};
  border-radius: 0.5em / 0.7em;
  background:
    repeating-linear-gradient(60deg, transparent 0 0.5em, ${PAPER} 0.5em 0.65em),
    repeating-linear-gradient(-60deg, ${DANGER} 0 0.5em, ${PAPER} 0.5em 0.65em);
}
.parade-drum::before {
  content: "";
  position: absolute;
  left: -0.2em;
  right: -0.2em;
  top: -0.6em;
  height: 0.9em;
  border: 0.2em solid ${DEFAULT};
  border-radius: 50%;
  background: ${PAPER};
}
.parade-stick {
  position: absolute;
  top: calc(6px + 0.9em);
  width: 0.25em;
  height: 2.6em;
  border-radius: 0.2em;
  background: ${DEFAULT};
  transform-origin: 50% 0;
  filter: blur(0.6px);
  animation: parade-stick 80ms linear infinite alternate;
}
.parade-stick::after { content: ""; position: absolute; left: -0.15em; bottom: -0.2em; width: 0.55em; height: 0.55em; border-radius: 50%; background: ${DEFAULT}; }
.parade-stick-a { left: calc(12px + 12.6em); rotate: -24deg; }
.parade-stick-b { left: calc(12px + 14.8em); rotate: 24deg; animation-direction: alternate-reverse; }
@keyframes parade-stick { from { translate: 0 -0.5em; } to { translate: 0 0.3em; } }
.parade-roll, .parade-boom { position: absolute; left: 30px; bottom: calc(100% + 8px); white-space: nowrap; font: 800 16px/1 ${SANS}; }
.parade-roll { color: ${MUTED}; font-style: italic; animation: parade-roll var(--show) linear both; }
.parade-boom { left: 60px; color: ${DANGER}; font-size: 28px; animation: parade-boom var(--show) both; }
@keyframes parade-roll {
  0%, ${at(T.drummerIn - 300)} { opacity: 0; letter-spacing: 0; scale: 0.7; }
  ${at(T.drummerIn)} { opacity: 1; letter-spacing: 0; scale: 0.8; translate: 0 0; }
  ${at(T.boom - 150)} { opacity: 1; letter-spacing: 4px; scale: 1.15; translate: 2px -2px; }
  ${at(T.boom)}, 100% { opacity: 0; letter-spacing: 4px; }
}
@keyframes parade-boom {
  0%, ${at(T.boom)} { opacity: 0; scale: 0.2; rotate: -12deg; }
  ${at(T.boom + 120)} { opacity: 1; scale: 1.4; rotate: -6deg; }
  ${at(T.boom + 300)}, ${at(T.boom + 800)} { opacity: 1; scale: 1; rotate: -6deg; }
  ${at(T.boom + 1100)}, 100% { opacity: 0; scale: 1; translate: 0 -20px; }
}

/* The band, in step, the drum major in front. */
.parade-band {
  bottom: ${GROUND}px;
  flex-direction: row-reverse;
  align-items: flex-end;
  animation: parade-band var(--show) linear both;
}
@keyframes parade-band {
  0%, ${at(T.band)} { transform: translateX(-${BAND_WIDTH + 20}px); }
  ${at(T.bandGone)}, 100% { transform: translateX(calc(100vw + 20px)); }
}
.parade-player { position: relative; width: ${PLAYER}px; }
.parade-player .body { width: fit-content; }
.parade-shako {
  position: absolute;
  left: calc(12px + 7.1em);
  top: calc(6px - 3.1em);
  width: 2.6em;
  height: 3.2em;
  box-sizing: border-box;
  border-bottom: 0.4em solid ${DEFAULT};
  border-radius: 0.3em 0.3em 0 0;
  background: linear-gradient(${ACCENT} 0 55%, ${ATTENTION} 55% 68%, ${ACCENT} 68%);
}
.parade-shako::before {
  content: "";
  position: absolute;
  left: 0.6em;
  top: -1.9em;
  width: 1.3em;
  height: 2.1em;
  border-radius: 50% 50% 40% 40%;
  background: ${DANGER};
  animation: parade-flutter 500ms ease-in-out infinite alternate;
  transform-origin: 50% 100%;
}
.parade-baton {
  position: absolute;
  left: calc(12px + 11.4em);
  top: calc(6px + 0.6em);
  width: 0.3em;
  height: 4.6em;
  border-radius: 0.2em;
  background: ${DEFAULT};
  animation: parade-twirl 420ms linear infinite, parade-toss var(--show) both;
}
.parade-baton::before, .parade-baton::after { content: ""; position: absolute; left: -0.3em; width: 0.9em; height: 0.9em; border-radius: 50%; background: ${ATTENTION}; }
.parade-baton::before { top: -0.4em; }
.parade-baton::after { bottom: -0.4em; }
@keyframes parade-twirl { from { rotate: 0deg; } to { rotate: 360deg; } }
@keyframes parade-toss {
  0%, ${at(T.toss)} { translate: 0 0; animation-timing-function: cubic-bezier(0.2, 0.7, 0.4, 1); }
  ${at((T.toss + T.caught) / 2)} { translate: 30px -260px; animation-timing-function: cubic-bezier(0.6, 0, 0.8, 0.3); }
  ${at(T.caught)}, 100% { translate: 0 0; }
}
.parade-catch {
  position: absolute;
  left: calc(12px + 10.4em);
  top: calc(6px + 0.8em);
  color: ${ATTENTION};
  font: 700 2.6em/1 ${SANS};
  opacity: 0;
  animation: parade-catch var(--show) both;
}
@keyframes parade-catch {
  0%, ${at(T.caught)} { opacity: 0; scale: 0.2; rotate: 0deg; }
  ${at(T.caught + 120)} { opacity: 1; scale: 1.3; rotate: 45deg; }
  ${at(T.caught + 600)}, 100% { opacity: 0; scale: 0.6; rotate: 120deg; }
}
.parade-tuba-ring {
  position: absolute;
  left: calc(12px + 2.6em);
  top: calc(6px + 1.2em);
  width: 3.6em;
  height: 3.6em;
  box-sizing: border-box;
  border: 0.6em solid ${ATTENTION};
  border-radius: 50%;
}
.parade-tuba-bell {
  position: absolute;
  left: calc(12px + 2.4em);
  top: calc(6px - 3.8em);
  width: 4em;
  height: 6.4em;
  background: ${ATTENTION};
  clip-path: polygon(0 0, 100% 0, 68% 22%, 62% 100%, 42% 100%, 32% 22%);
}
.parade-tuba-bell::after { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 0.5em; background: ${tint(ATTENTION, 50)}; }
.parade-trumpet {
  position: absolute;
  left: calc(12px + 9.6em);
  top: calc(6px + 1.6em);
  width: 4.8em;
  height: 1.8em;
  background: ${ATTENTION};
  clip-path: polygon(0 42%, 66% 42%, 100% 0, 100% 100%, 66% 58%, 0 58%);
  transform-origin: 0 50%;
  animation: parade-blow 520ms ease-in-out infinite alternate;
}
.parade-trumpet::before { content: ""; position: absolute; left: 1.2em; top: 0.2em; width: 1.4em; height: 0.6em; background: repeating-linear-gradient(90deg, ${ATTENTION} 0 0.25em, transparent 0.25em 0.5em); }
@keyframes parade-blow { from { rotate: -16deg; } to { rotate: -6deg; } }
.parade-note {
  position: absolute;
  color: ${DONE};
  font: 700 1.9em/1 ${SANS};
  opacity: 0;
  animation: parade-note 1500ms ease-out infinite;
}
.parade-n1 { color: ${ACCENT}; animation-delay: -500ms; }
.parade-n2 { color: ${SUCCESS}; animation-delay: -1000ms; }
.parade-player:nth-child(4) .parade-n0 { animation-delay: -250ms; }
.parade-player:nth-child(4) .parade-n1 { animation-delay: -750ms; }
.parade-player:nth-child(4) .parade-n2 { animation-delay: -1250ms; }
.parade-as-tuba .parade-note { left: calc(12px + 3.6em); top: calc(6px - 5.4em); }
.parade-as-trumpet .parade-note { left: calc(12px + 14.2em); top: calc(6px - 1.2em); }
@keyframes parade-note {
  0% { opacity: 0; translate: 0 0; rotate: -10deg; scale: 0.6; }
  15% { opacity: 1; }
  100% { opacity: 0; translate: 22px -80px; rotate: 18deg; scale: 1.2; }
}
.parade-cymbal {
  position: absolute;
  top: calc(6px + 1.4em);
  width: 0.8em;
  height: 3.4em;
  border-radius: 50%;
  background: radial-gradient(ellipse at 50% 50%, ${DEFAULT} 0 12%, ${ATTENTION} 16%);
  animation: parade-clash-a 800ms ease-in infinite;
}
.parade-cymbal-a { left: calc(12px + 15.2em); }
.parade-cymbal-b { left: calc(12px + 17.8em); animation-name: parade-clash-b; }
@keyframes parade-clash-a { 0%, 55% { translate: 0 0; rotate: -14deg; } 82% { translate: 1.2em 0; rotate: 0deg; } 100% { translate: 0 0; rotate: -14deg; } }
@keyframes parade-clash-b { 0%, 55% { translate: 0 0; rotate: 14deg; } 82% { translate: -1.2em 0; rotate: 0deg; } 100% { translate: 0 0; rotate: 14deg; } }
.parade-crash, .parade-crash-word { position: absolute; opacity: 0; animation: parade-crash 800ms ease-out infinite; }
.parade-crash { left: calc(12px + 14.6em); top: calc(6px - 0.2em); color: ${ATTENTION}; font: 700 4.4em/1 ${SANS}; }
.parade-crash-word { left: calc(12px + 15em); top: calc(6px - 3.4em); color: ${DANGER}; font: italic 800 1.5em/1 ${SANS}; white-space: nowrap; }
@keyframes parade-crash { 0%, 78% { opacity: 0; scale: 0.3; } 86% { opacity: 1; scale: 1.2; } 100% { opacity: 0; scale: 1.5; } }

/* The crowd along the bottom. */
.parade-fan { z-index: 2; }
.parade-fan .body { animation: parade-bob 520ms ease-in-out infinite alternate; transform-origin: 50% 100%; }
@keyframes parade-bob { from { rotate: -6deg; } to { rotate: 6deg; } }
.parade-flag { position: absolute; left: 46px; bottom: 26px; width: 2px; height: 46px; background: ${MUTED}; transform-origin: 50% 100%; animation: parade-wave 600ms ease-in-out infinite alternate; }
.parade-flag-cloth, .parade-sign-cloth {
  position: absolute;
  border: 1.5px solid;
  white-space: nowrap;
  font: 800 11px/1 ${SANS};
}
.parade-flag-cloth { left: 2px; top: 0; padding: 3px 10px 3px 5px; border-radius: 0 3px 3px 0; clip-path: polygon(0 0, 100% 0, 86% 50%, 100% 100%, 0 100%); }
@keyframes parade-wave { from { rotate: -14deg; } to { rotate: 12deg; } }
.parade-sign { position: absolute; left: 28px; bottom: 44px; width: 2px; height: 22px; background: ${MUTED}; animation: parade-pump 700ms ease-in-out infinite alternate; }
.parade-sign-cloth { left: 50%; bottom: 100%; translate: -50% 0; padding: 4px 7px; border-width: 2px; border-radius: 3px; }
@keyframes parade-pump { from { translate: 0 0; rotate: -4deg; } to { translate: 0 -14px; rotate: 4deg; } }
${crowdRules()}

/* The float. */
.parade-float { bottom: ${GROUND - 10}px; animation: parade-float var(--show) linear both; }
@keyframes parade-float {
  0%, ${at(T.floatIn)} { transform: translateX(-420px); animation-timing-function: cubic-bezier(0.3, 0.6, 0.4, 1); }
  ${at(T.parked)} { transform: translateX(calc(50vw - 170px)); }
  ${at(T.depart)} { transform: translateX(calc(50vw - 170px)); animation-timing-function: cubic-bezier(0.5, 0, 0.8, 0.6); }
  ${at(T.floatGone)}, 100% { transform: translateX(calc(100vw + 60px)); }
}
.parade-car { position: relative; width: 340px; height: 380px; animation: parade-jolt 230ms ease-in-out infinite alternate; }
@keyframes parade-jolt { from { translate: 0 0; } to { translate: 0 -2px; } }
.parade-wheel {
  position: absolute;
  bottom: 0;
  width: 38px;
  height: 38px;
  box-sizing: border-box;
  border: 4px solid ${DEFAULT};
  border-radius: 50%;
  background: repeating-conic-gradient(${MUTED} 0 7deg, ${PAPER} 7deg 45deg);
  animation: parade-wheel var(--show) linear both;
}
.parade-wheel::after { content: ""; position: absolute; inset: 11px; border-radius: 50%; background: ${ATTENTION}; }
.parade-wheel-0 { left: 26px; }
.parade-wheel-1 { left: 151px; }
.parade-wheel-2 { left: 276px; }
@keyframes parade-wheel {
  0%, ${at(T.floatIn)} { rotate: 0deg; animation-timing-function: cubic-bezier(0.3, 0.6, 0.4, 1); }
  ${at(T.parked)}, ${at(T.depart)} { rotate: 900deg; animation-timing-function: cubic-bezier(0.5, 0, 0.8, 0.6); }
  ${at(T.floatGone)}, 100% { rotate: 1800deg; }
}
.parade-deck {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 26px;
  height: 44px;
  box-sizing: border-box;
  border: 2px solid ${DONE};
  border-radius: 6px;
  background: repeating-linear-gradient(45deg, ${tint(DONE, 22)} 0 12px, ${tint(ACCENT, 16)} 12px 24px);
  display: flex;
  align-items: center;
  justify-content: space-around;
  font: 800 15px/1 ${SANS};
  color: ${DONE};
}
.parade-deck::before { content: ""; position: absolute; left: -4px; right: -4px; top: -8px; height: 7px; border-radius: 3px; background: ${ATTENTION}; }
.parade-deck::after {
  content: "";
  position: absolute;
  left: 4px;
  right: 4px;
  bottom: -12px;
  height: 11px;
  background: radial-gradient(circle at 50% 0, ${SUCCESS} 0 7px, transparent 7.5px) 0 0 / 20px 11px repeat-x;
}
.parade-bow { color: ${DANGER}; font-size: 22px; }
.parade-label { padding: 3px 8px; border-radius: 10px; background: ${PAPER}; border: 1.5px solid ${DONE}; }
.parade-pole { position: absolute; bottom: 70px; width: 5px; height: 250px; background: ${MUTED}; border-radius: 2px; }
.parade-pole::before { content: ""; position: absolute; left: -4px; top: -10px; width: 13px; height: 13px; border-radius: 50%; background: ${ATTENTION}; }
.parade-pole-l { left: 14px; }
.parade-pole-r { right: 14px; }
.parade-roller { position: absolute; left: 10px; right: 10px; top: 72px; height: 8px; border-radius: 4px; background: ${ATTENTION}; }
.parade-banner {
  position: absolute;
  left: 22px;
  right: 22px;
  top: 78px;
  height: 62px;
  box-sizing: border-box;
  border: 2.5px solid ${DONE};
  background: ${tint(DONE, 14)};
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 86%, 0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: ${DONE};
  font: 900 34px/1 ${SANS};
  letter-spacing: 4px;
  transform-origin: 50% 0;
  animation: parade-unfurl var(--show) both;
}
.parade-banner span { font-size: 22px; color: ${SUCCESS}; letter-spacing: 0; }
@keyframes parade-unfurl {
  0%, ${at(T.parked - 250)} { scale: 1 0; }
  ${at(T.parked + 150)} { scale: 1 1.12; }
  ${at(T.parked + 350)} { scale: 1 0.96; }
  ${at(T.parked + 500)}, 100% { scale: 1 1; }
}
.parade-streamer {
  position: absolute;
  top: 80px;
  width: 7px;
  height: 90px;
  background: repeating-linear-gradient(180deg, ${DANGER} 0 10px, ${ATTENTION} 10px 20px);
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 88%, 0 100%);
  transform-origin: 50% 0;
  animation: parade-stream 380ms ease-in-out infinite alternate;
}
.parade-streamer-0 { left: 4px; }
.parade-streamer-1 { right: 4px; animation-delay: -190ms; background: repeating-linear-gradient(180deg, ${ACCENT} 0 10px, ${SUCCESS} 10px 20px); }
@keyframes parade-stream { from { rotate: 4deg; skew: 0 6deg; } to { rotate: 16deg; skew: 0 -6deg; } }
.parade-balloon {
  position: absolute;
  top: 12px;
  width: 28px;
  height: 34px;
  border-radius: 50% 50% 48% 52% / 45% 45% 55% 55%;
  background: radial-gradient(circle at 34% 28%, ${PAPER} 0 10%, transparent 26%), var(--balloon);
  transform-origin: 50% 64px;
  animation: parade-sway 1400ms ease-in-out infinite alternate;
}
.parade-balloon::after { content: ""; position: absolute; left: 13px; top: 34px; width: 1px; height: 30px; background: ${MUTED}; }
.parade-balloon-0 { left: -14px; --balloon: ${DANGER}; rotate: -18deg; }
.parade-balloon-1 { left: 4px; top: -4px; --balloon: ${ACCENT}; }
.parade-balloon-2 { left: 24px; --balloon: ${SUCCESS}; rotate: 16deg; animation-delay: -500ms; }
.parade-balloon-3 { right: 24px; --balloon: ${ATTENTION}; rotate: -16deg; animation-delay: -300ms; }
.parade-balloon-4 { right: 4px; top: -4px; --balloon: ${DONE}; animation-delay: -900ms; }
.parade-balloon-5 { right: -14px; --balloon: ${DANGER}; rotate: 18deg; animation: parade-sway 1400ms ease-in-out infinite alternate, parade-loose var(--show) ease-in both; }
@keyframes parade-sway { from { translate: -3px 0; } to { translate: 3px -4px; } }
@keyframes parade-loose {
  0%, ${at(T.depart + 200)} { top: 12px; opacity: 1; }
  ${at(T.floatGone - 100)} { opacity: 1; }
  ${at(T.floatGone)}, 100% { top: -420px; opacity: 0; }
}
.parade-rider { position: absolute; left: 78px; bottom: 70px; scale: 1.3; transform-origin: 0 100%; }
.parade-rider .body { font-size: 12px; }
.parade-rider .body { animation: parade-rider var(--show) both; }
@keyframes parade-rider {
  0% { translate: 0 0; }
  ${riderHops()}
  100% { translate: 0 0; }
}
.parade-hoof {
  position: absolute;
  left: calc(12px + 15.6em);
  top: calc(6px - 2.4em);
  width: 2px;
  height: 4.6em;
  background: ${MUTED};
  transform-origin: 50% 100%;
  animation: parade-wave 450ms ease-in-out infinite alternate;
}
.parade-hoof::before {
  content: "✓";
  position: absolute;
  left: 2px;
  top: 0;
  padding: 1px 8px 1px 4px;
  border: 1.5px solid ${DONE};
  background: ${tint(DONE, 18)};
  color: ${DONE};
  font: 800 13px/1.2 ${SANS};
  clip-path: polygon(0 0, 100% 0, 84% 50%, 100% 100%, 0 100%);
}
.parade-rider .moo { position: absolute; left: -40px; bottom: calc(100% + 14px); margin: 0; animation: parade-moo var(--show) both; }
@keyframes parade-moo {
  0%, ${at(T.moo)} { opacity: 0; scale: 0.3; translate: 0 10px; }
  ${at(T.moo + 250)}, ${at(T.hush)} { opacity: 1; scale: 1; translate: 0 0; }
  ${at(T.hush + 250)}, 100% { opacity: 0; scale: 0.8; translate: 0 -6px; }
}
.parade-rider .eyes .open { animation: parade-blink-open var(--show) step-end both; }
.parade-rider .eyes .shut { animation: parade-blink-shut var(--show) step-end both; }
@keyframes parade-blink-open { 0% { opacity: 1; } ${at(T.parked + 1400)} { opacity: 0; } ${at(T.parked + 1550)} { opacity: 1; } }
@keyframes parade-blink-shut { 0% { opacity: 0; } ${at(T.parked + 1400)} { opacity: 1; } ${at(T.parked + 1550)} { opacity: 0; } }

/* Ticker tape and confetti. */
.parade-piece {
  position: absolute;
  top: -50px;
  width: 7px;
  height: 11px;
  border-radius: 1px;
  animation: parade-fall var(--fall) linear var(--delay) both, parade-tumble 420ms ease-in-out infinite alternate;
}
.parade-tape {
  width: 4px;
  height: 44px;
  box-sizing: border-box;
  border: 1px solid ${MUTED};
  border-radius: 3px;
  background: ${PAPER};
  animation-name: parade-fall, parade-curl;
  animation-duration: var(--fall), 700ms;
}
.parade-piece:nth-child(3n) { animation-delay: var(--delay), -140ms; }
.parade-piece:nth-child(3n + 1) { animation-delay: var(--delay), -280ms; }
@keyframes parade-fall {
  0% { translate: 0 0; rotate: 0deg; opacity: 1; }
  25% { translate: var(--sway) 27vh; }
  50% { translate: calc(var(--sway) * -1) 54vh; }
  75% { translate: var(--sway) 80vh; opacity: 1; }
  100% { translate: 0 calc(100vh + 60px); rotate: var(--spin); opacity: 0; }
}
@keyframes parade-tumble { from { scale: 1 1; } to { scale: 0.2 1; } }
@keyframes parade-curl { from { skew: 0 25deg; scale: 1 1; } to { skew: 0 -25deg; scale: 1 0.8; } }
${pieceRules()}

/* Fireworks. */
.parade-fw { position: absolute; width: 0; height: 0; }
.parade-rocket { position: absolute; left: -1.5px; top: 0; width: 3px; height: 26px; border-radius: 2px; background: linear-gradient(${ATTENTION}, transparent); animation: var(--show) linear both; }
.parade-flash { position: absolute; left: -40px; top: -40px; width: 80px; height: 80px; border-radius: 50%; animation: var(--show) linear both; }
.parade-ray {
  position: absolute;
  left: -2px;
  top: -9px;
  width: 4px;
  height: 18px;
  border-radius: 2px;
  background: linear-gradient(var(--spark), transparent);
  box-shadow: 0 -2px 6px var(--spark);
  animation: var(--show) linear both;
}
${fireworkRules()}

/* The street after it: confetti on the ground, and the sweeper. */
.parade-litter {
  position: absolute;
  left: 0;
  bottom: ${GROUND - 6}px;
  width: calc(100vw + 160px);
  height: 9px;
  background:
    radial-gradient(circle at 30% 50%, ${ACCENT} 0 2px, transparent 2.5px) 0 0 / 23px 9px,
    radial-gradient(circle at 70% 40%, ${DANGER} 0 2px, transparent 2.5px) 0 0 / 31px 9px,
    radial-gradient(circle at 50% 70%, ${ATTENTION} 0 2px, transparent 2.5px) 0 0 / 17px 9px,
    radial-gradient(circle at 20% 30%, ${SUCCESS} 0 2px, transparent 2.5px) 0 0 / 37px 9px,
    radial-gradient(circle at 80% 60%, ${DONE} 0 2px, transparent 2.5px) 0 0 / 29px 9px;
  animation: parade-litter var(--show) linear both;
}
@keyframes parade-litter {
  0%, ${at(T.litter)} { opacity: 0; transform: translateX(-138px); background-position-x: 138px; }
  ${at(T.sweep - 300)} { opacity: 1; transform: translateX(-138px); background-position-x: 138px; }
  ${at(T.sweep)} { opacity: 1; transform: translateX(-138px); background-position-x: 138px; }
  ${at(T.swept)} { opacity: 1; transform: translateX(calc(100vw + 180px)); background-position-x: calc(-100vw - 180px); }
  ${at(T.swept + 1)}, 100% { opacity: 0; transform: translateX(calc(100vw + 180px)); }
}
.parade-sweeper { bottom: ${GROUND}px; animation: parade-sweeper var(--show) linear both; }
@keyframes parade-sweeper {
  0%, ${at(T.sweep)} { transform: translateX(-300px); }
  ${at(T.swept)}, 100% { transform: translateX(calc(100vw + 20px)); }
}
.parade-cap { position: absolute; left: calc(12px + 7em); top: calc(6px - 1.1em); width: 2.8em; height: 1.2em; border-radius: 1.2em 1.2em 0 0; background: ${SUCCESS}; }
.parade-cap::after { content: ""; position: absolute; left: 2.2em; bottom: 0; width: 1.4em; height: 0.3em; border-radius: 0.2em; background: ${SUCCESS}; }
.parade-broom { position: absolute; left: calc(12px + 11em); bottom: -0.2em; width: 5em; height: 4.2em; animation: parade-sweep 300ms ease-in-out infinite alternate; }
.parade-broom::before { content: ""; position: absolute; left: 0.4em; top: 0; width: 0.3em; height: 5em; background: ${MUTED}; transform-origin: 50% 0; rotate: -50deg; }
.parade-broom::after {
  content: "";
  position: absolute;
  right: 0;
  bottom: 0;
  width: 1.6em;
  height: 1.6em;
  background: repeating-linear-gradient(90deg, ${ATTENTION} 0 0.15em, transparent 0.15em 0.3em);
  clip-path: polygon(30% 0, 70% 0, 100% 100%, 0 100%);
}
@keyframes parade-sweep { from { translate: -0.5em 0; rotate: -4deg; } to { translate: 0.5em 0; rotate: 3deg; } }
.parade-pile {
  position: absolute;
  left: calc(12px + 16.4em);
  bottom: -0.2em;
  width: 3em;
  height: 1.4em;
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
  background:
    radial-gradient(circle at 30% 60%, ${DANGER} 0 2px, transparent 2.5px) 0 0 / 9px 7px,
    radial-gradient(circle at 70% 30%, ${ACCENT} 0 2px, transparent 2.5px) 0 0 / 11px 8px,
    radial-gradient(circle at 50% 50%, ${ATTENTION} 0 2px, transparent 2.5px) 0 0 / 7px 6px,
    ${tint(SUCCESS, 30)};
  transform-origin: 0 100%;
  animation: parade-pile var(--show) linear both;
}
@keyframes parade-pile { 0%, ${at(T.sweep)} { scale: 0.3; } ${at(T.swept)}, 100% { scale: 1.3; } }
.parade-dust { position: absolute; left: calc(12px + 17em); bottom: 0.6em; color: ${MUTED}; font: 700 1.4em/1 ${SANS}; animation: parade-dust 600ms ease-out infinite; }
@keyframes parade-dust { from { opacity: 0.9; translate: 0 0; scale: 0.6; } to { opacity: 0; translate: 10px -14px; scale: 1.4; } }
`,
  build: (moo) => {
    const drummer = actor(
      "parade-drummer",
      el("div", { class: "parade-roll" }, "drrrrrrrrr…"),
      el("div", { class: "parade-boom" }, "BOOM!"),
      cowWith(prop("parade-drum"), prop("parade-stick parade-stick-a"), prop("parade-stick parade-stick-b")),
    );
    const band = actor("parade-band", ...BAND.map((kind) => player(kind)));

    const deck = el("div", { class: "parade-deck" });
    deck.append(el("span", { class: "parade-bow" }, "✿"), el("span", { class: "parade-label" }, "✓ main"), el("span", { class: "parade-bow" }, "✿"));
    const banner = el("div", { class: "parade-banner" });
    banner.append(el("span", {}, "✓"), "MERGED", el("span", {}, "✓"));
    const rider = el("div", { class: "parade-rider" });
    rider.append(bubble(moo), cowWith(prop("parade-hoof")));
    const car = el("div", { class: "parade-car" });
    car.append(
      ...Array.from({ length: 6 }, (_, b) => el("div", { class: `parade-balloon parade-balloon-${b}` })),
      el("div", { class: "parade-pole parade-pole-l" }),
      el("div", { class: "parade-pole parade-pole-r" }),
      el("div", { class: "parade-streamer parade-streamer-0" }),
      el("div", { class: "parade-streamer parade-streamer-1" }),
      banner,
      el("div", { class: "parade-roller" }),
      rider,
      deck,
      ...Array.from({ length: 3 }, (_, w) => el("div", { class: `parade-wheel parade-wheel-${w}` })),
    );
    const float = actor("parade-float", car);

    const sweeper = actor("parade-sweeper", cowWith(prop("parade-cap"), prop("parade-broom"), prop("parade-pile"), prop("parade-dust", "∴")));
    const bunting = PENNONS.map((_, i) => {
      const flag = el("div", { class: `parade-pennon parade-pennon-${i}` });
      flag.append(el("span"));
      return flag;
    });

    return [
      ...FIREWORKS.map((_, k) => firework(k)),
      el("div", { class: "parade-rope parade-rope-0" }),
      el("div", { class: "parade-rope parade-rope-1" }),
      ...bunting,
      el("div", { class: "parade-litter" }),
      drummer,
      band,
      float,
      sweeper,
      ...CHEERS.map((_, i) => fan(i)),
      ...PIECES.map((piece, i) => el("div", { class: `parade-piece${piece.tape ? " parade-tape" : ""} parade-piece-${i}` })),
    ];
  },
};
