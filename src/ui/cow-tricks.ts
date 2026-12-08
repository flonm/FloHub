import type { CowTrick } from "../core/cow";
import { ascension } from "./cow-mythic-ascension";
import { parade } from "./cow-mythic-parade";
import { el } from "./dom";
import { actor, art, bubble, cowBody, cowHead, otherCow, type Show } from "./cow-parts";
import { PIXEL_COW_ANIMATIONS, PIXEL_COW_CELL, PIXEL_COW_FLASH_FRAME, PIXEL_COW_FPS, PIXEL_COW_SHEET } from "./pixel-cow";

/** She walks across the bottom of the page, left to right. */
const walk: Show = {
  ms: 6000,
  css: `
.walk { animation: walk var(--show) linear both; }
@keyframes walk { from { transform: translateX(var(--offstage-left)); } to { transform: translateX(var(--offstage-right)); } }
`,
  build: (moo) => [actor("walk", bubble(moo), cowBody())],
};

/** She moonwalks: facing right, she glides from the right edge to the left. */
const backwards: Show = {
  ms: 7000,
  css: `
/* Not plain "backwards", which CSS would read as the fill mode. */
.backwards { animation: backwards-moonwalk var(--show) linear both; }
.backwards .cow { animation: backwards-glide 700ms ease-in-out infinite; }
@keyframes backwards-moonwalk { from { transform: translateX(var(--offstage-right)); } to { transform: translateX(var(--offstage-left)); } }
@keyframes backwards-glide {
  0%, 100% { translate: 0 0; rotate: 0deg; }
  50% { translate: -10px -2px; rotate: -3deg; }
}
`,
  build: (moo) => [actor("backwards", bubble(moo), cowBody())],
};

/** She dashes across in a blur, so fast that her words can't keep up: they drag along behind her, tilted back. */
const gallop: Show = {
  ms: 1700,
  css: `
.gallop { animation: gallop var(--show) linear both; }
.gallop .body { rotate: 4deg; }
.gallop .cow { animation-duration: 110ms; }
/* Pulled by its front edge, the bubble leans back and only slowly gathers speed. */
.gallop-moo { bottom: 96px; transform-origin: 100% 50%; animation: gallop-moo var(--show) both, gallop-drag var(--show) ease-out both; }
@keyframes gallop {
  0% { transform: translateX(var(--offstage-left)); }
  67%, 100% { transform: translateX(var(--offstage-right)); }
}
@keyframes gallop-moo {
  0%, 5% { transform: translateX(var(--offstage-left)); animation-timing-function: cubic-bezier(0.35, 0, 0.6, 1); }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes gallop-drag {
  0%, 5% { rotate: 0deg; }
  20% { rotate: -12deg; }
  50% { rotate: -6deg; }
  75% { rotate: -9deg; }
  100% { rotate: -5deg; }
}
`,
  build: (moo) => [actor("gallop", cowBody()), actor("gallop-moo", bubble(moo))],
};

/** She walks to the middle, leans in to the viewer, blinks, says her piece and walks on. */
const stare: Show = {
  ms: 7000,
  css: `
.stare { animation: stare var(--show) both; }
.stare .body { transform-origin: 50% 100%; animation: stare-lean var(--show) both; }
.stare .moo { margin-bottom: 18px; animation: stare-moo var(--show) both; }
.stare .open { animation: blink-open var(--show) step-end both; }
.stare .shut { animation: blink-shut var(--show) step-end both; }
@keyframes stare {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  30%, 70% { transform: translateX(calc(50vw - 90px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes stare-lean { 0%, 32%, 68%, 100% { scale: 1; } 38%, 62% { scale: 1.15; } }
@keyframes stare-moo { 0%, 36% { opacity: 0; } 40%, 66% { opacity: 1; } 70%, 100% { opacity: 0; } }
`,
  build: (moo) => [actor("stare", bubble(moo), cowBody())],
};

/** She trips in the middle, lands on her back with her legs in the air, gets up and pretends nothing happened. */
const trip: Show = {
  ms: 7000,
  css: `
.trip { animation: trip var(--show) both; }
.trip .body { transform-origin: 50% 60%; animation: trip-fall var(--show) both; }
.trip .cow { animation: trot 300ms ease-in-out infinite alternate, trip-wiggle var(--show) both; }
.trip .moo { animation: trip-moo var(--show) step-end both; }
@keyframes trip {
  0% { transform: translateX(var(--offstage-left)); }
  40%, 74% { transform: translateX(calc(50vw - 90px)); }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes trip-fall {
  0%, 38% { rotate: 0deg; translate: 0 0; }
  42% { rotate: 25deg; translate: 16px 0; }
  48% { rotate: 180deg; translate: 20px -50px; }
  52%, 66% { rotate: 180deg; translate: 20px -8px; }
  72%, 100% { rotate: 360deg; translate: 0 0; }
}
@keyframes trip-wiggle {
  0%, 52%, 66%, 100% { transform: none; }
  54%, 58%, 62% { transform: skewX(8deg); }
  56%, 60%, 64% { transform: skewX(-8deg); }
}
@keyframes trip-moo { 0% { opacity: 0; } 74% { opacity: 1; } }
`,
  build: (moo) => [actor("trip", bubble(moo), cowBody())],
};

/** Only her head rises from the bottom edge; she looks about, says her piece and sinks again. */
const peekaboo: Show = {
  ms: 5000,
  css: `
/* Far enough from the right edge for her longest line. */
.peekaboo { left: min(68vw, calc(100vw - 320px)); bottom: 0; animation: peekaboo var(--show) both; }
.peekaboo .moo { margin-left: 44px; animation: peekaboo-moo var(--show) both; }
.peekaboo .body { transform-origin: 50% 100%; animation: peekaboo-tilt var(--show) ease-in-out both; }
.peekaboo .cow { animation: none; border-bottom: 0; border-radius: 12px 12px 0 0; padding-bottom: 10px; }
.peekaboo .open { animation: blink-open var(--show) step-end both; }
.peekaboo .shut { animation: blink-shut var(--show) step-end both; }
@keyframes peekaboo {
  0%, 100% { transform: translateY(110%); }
  18%, 80% { transform: translateY(0); }
}
@keyframes peekaboo-moo { 0%, 24% { opacity: 0; } 28%, 74% { opacity: 1; } 78%, 100% { opacity: 0; } }
@keyframes peekaboo-tilt { 0%, 26%, 74%, 100% { rotate: 0deg; } 34%, 46% { rotate: -10deg; } 54%, 66% { rotate: 10deg; } }
`,
  build: (moo) => [actor("peekaboo", bubble(moo), cowHead())],
};

/** How many cows run in the stampede, the last one lagging behind and talking. */
const HERD = 7;

/** A herd of small cows thunders past; the last one is out of breath, well behind, and has the last word. */
const stampede: Show = {
  ms: 6600,
  css: `
.stampede { animation: stampede 2000ms linear both; }
.stampede .cow { font-size: 7px; padding: 3px 6px; animation-duration: 150ms; }
.stampede:nth-child(2) { bottom: 54px; animation-delay: 250ms; }
.stampede:nth-child(3) { bottom: 30px; animation-delay: 400ms; }
.stampede:nth-child(4) { bottom: 66px; animation-delay: 650ms; }
.stampede:nth-child(5) { bottom: 22px; animation-delay: 800ms; }
.stampede:nth-child(6) { bottom: 44px; animation-delay: 1050ms; }
.stampede-last { bottom: 16px; animation: stampede 4300ms linear 2300ms both; }
.stampede-last .cow { animation-duration: 450ms; }
/* Hidden while she waits off the edge for the herd to pass, where it would poke in. */
.stampede-last .moo { margin-left: 24px; animation: stampede-moo var(--show) step-end both; }
@keyframes stampede { from { transform: translateX(-160px); } to { transform: translateX(var(--offstage-right)); } }
@keyframes stampede-moo { 0% { opacity: 0; } 35% { opacity: 1; } }
`,
  build: (moo) => [
    ...Array.from({ length: HERD - 1 }, () => actor("stampede", otherCow(cowBody()))),
    actor("stampede-last", bubble(moo), cowBody()),
  ],
};

/** She walks to the middle, a UFO beams her up and flies off with her. */
const abduction: Show = {
  ms: 8000,
  css: `
.abduction { transform-origin: 50% 50%; animation: abduction var(--show) both; }
.abduction .moo { animation: abduction-moo var(--show) step-end both; }
.abduction-ufo { top: 0; bottom: auto; left: calc(50vw - 100px); animation: abduction-ufo var(--show) both; }
.abduction-beam {
  top: calc(12vh + 70px);
  left: calc(50vw - 110px);
  width: 220px;
  background: linear-gradient(var(--bgColor-attention-emphasis, #9a6700), transparent);
  clip-path: polygon(38% 0, 62% 0, 100% 100%, 0 100%);
  animation: abduction-beam var(--show) both;
}
@keyframes abduction {
  0% { transform: translateX(var(--offstage-left)); opacity: 1; animation-timing-function: ease-out; }
  30%, 48% { transform: translateX(calc(50vw - 90px)); opacity: 1; animation-timing-function: ease-in; }
  80% { transform: translate(calc(50vw - 90px), calc(-88vh + 150px)) scale(0.25); opacity: 1; }
  82%, 100% { transform: translate(calc(50vw - 90px), calc(-88vh + 150px)) scale(0.25); opacity: 0; }
}
@keyframes abduction-moo { 0% { opacity: 0; } 46% { opacity: 1; } }
@keyframes abduction-ufo {
  0%, 30% { transform: translateY(-200px); animation-timing-function: ease-out; }
  40%, 84% { transform: translateY(12vh); animation-timing-function: ease-in; }
  100% { transform: translate(70vw, -40vh); }
}
@keyframes abduction-beam { 0%, 42% { opacity: 0; } 46%, 80% { opacity: 0.45; } 84%, 100% { opacity: 0; } }
`,
  build: (moo) => [
    actor("abduction-beam"),
    actor("abduction", bubble(moo), cowBody()),
    actor("abduction-ufo", el("pre", {}, UFO)),
  ],
};

const UFO = String.raw`           .-=-.
      _.--'_____'--._
    .'  o    o    o  '.
   (_____________________)
        '-.________.-'`;

/** She rolls in on a skateboard, kickflips in the middle and rolls off. */
const skateboard: Show = {
  ms: 5000,
  css: `
.skateboard { animation: skateboard var(--show) linear both; }
.skateboard .moo { animation: skateboard-moo var(--show) step-end both; }
.skateboard .body { animation: skateboard-jump var(--show) ease-in-out both; }
.skateboard .cow { animation: none; rotate: -3deg; }
.skateboard-board { margin: -2px 0 0 10px; animation: skateboard-flip var(--show) linear both; }
@keyframes skateboard { from { transform: translateX(var(--offstage-left)); } to { transform: translateX(var(--offstage-right)); } }
@keyframes skateboard-moo { 0% { opacity: 0; } 58% { opacity: 1; } }
@keyframes skateboard-jump { 0%, 44% { translate: 0 0; } 51% { translate: 0 -70px; } 58%, 100% { translate: 0 0; } }
@keyframes skateboard-flip { 0%, 46% { rotate: x 0deg; } 56%, 100% { rotate: x 360deg; } }
`,
  build: (moo) => {
    const body = cowBody();
    body.append(el("pre", { class: "skateboard-board" }, BOARD));
    return [actor("skateboard", bubble(moo), body)];
  },
};

const BOARD = String.raw`\______________/
   O        O`;

/** She drifts down from the top under a parachute, lands, drops it and walks off. */
const parachute: Show = {
  ms: 7000,
  css: `
/* She travels by translate, which comes before the sway's rotate, so she swings under the canopy wherever she is. */
.parachute { transform-origin: 50% 0; animation: parachute var(--show) both, parachute-sway var(--show) ease-in-out both; }
/* Beside her rather than above, so the strings reach her. */
.parachute .moo { position: absolute; left: 100%; bottom: 60px; margin: 0; animation: parachute-moo var(--show) step-end both; }
.parachute-canopy { color: var(--fgColor-danger, #d1242f); animation: parachute-canopy var(--show) both; }
@keyframes parachute {
  0% { translate: 30vw -100vh; }
  55%, 64% { translate: 30vw 0; }
  100% { translate: var(--offstage-right) 0; }
}
@keyframes parachute-sway {
  0%, 30% { rotate: -8deg; }
  15%, 45% { rotate: 8deg; }
  55%, 100% { rotate: 0deg; }
}
@keyframes parachute-canopy {
  0%, 57% { opacity: 1; transform: none; }
  66%, 100% { opacity: 0; transform: translate(-30px, -20px) rotate(-25deg); }
}
@keyframes parachute-moo { 0% { opacity: 0; } 64% { opacity: 1; } }
`,
  build: (moo) => [actor("parachute", el("pre", { class: "parachute-canopy" }, CANOPY), bubble(moo), cowBody())],
};

const CANOPY = String.raw`      ___.-----.___
   .-'  /   |   \  '-.
  /____/____|____\____\
  \                   /
    \               /
      \           /`;

/** A fence stands in the middle of the page and she jumps it. */
const fence: Show = {
  ms: 6000,
  css: `
/*
 * She jumps with her bubble, which would vanish behind her otherwise. She travels by translate, which comes before the
 * jump's transform, so she turns about herself, not about where she started.
 */
.fence { animation: fence var(--show) linear both, fence-jump var(--show) ease-in-out both; }
.fence .moo { animation: fence-moo var(--show) step-end both; }
.fence-post { left: calc(50vw - 30px); }
@keyframes fence {
  0% { translate: var(--offstage-left) 0; }
  38% { translate: calc(50vw - 230px) 0; }
  62% { translate: calc(50vw + 70px) 0; }
  100% { translate: var(--offstage-right) 0; }
}
@keyframes fence-jump {
  0%, 38%, 62%, 100% { transform: none; }
  44% { transform: translateY(-70px) rotate(-10deg); }
  50% { transform: translateY(-90px); }
  56% { transform: translateY(-70px) rotate(10deg); }
}
@keyframes fence-moo { 0% { opacity: 0; } 40% { opacity: 1; } }
`,
  build: (moo) => [actor("fence-post", el("pre", {}, "|=|=|=|=|\n| | | | |\n| | | | |")), actor("fence", bubble(moo), cowBody())],
};

/** The sans-serif font of GitHub's page, for signs and cards on the stage. */
const SANS = `var(--fontStack-sansSerif, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif)`;

/** The bottom row: a block of each kind, and the gap she drops into. */
const ROW = ["I", "O", "gap", "T", "S"] as const;

/**
 * Cow Tetris: a bottom row of blocks with one gap, cow-shaped. She falls in from the top, turning and sliding like a
 * piece, drops into the gap, and the full row flashes and clears for a line and a point.
 */
const tetris: Show = {
  ms: 8000,
  css: `
.tetris-row { left: calc(50vw - 260px); bottom: 4px; flex-direction: row; gap: 6px; animation: tetris-fade var(--show) both; }
.tetris-brick, .tetris-gap { box-sizing: border-box; width: 98px; height: 54px; }
.tetris-brick { border: 2px solid; border-radius: 4px; box-shadow: inset -6px -6px 0 rgba(0, 0, 0, 0.12), inset 6px 6px 0 rgba(255, 255, 255, 0.35); animation: tetris-clear var(--show) both; }
.tetris-brick[data-piece="I"] { border-color: var(--fgColor-accent, #0969da); background: var(--bgColor-accent-muted, #ddf4ff); }
.tetris-brick[data-piece="O"] { border-color: var(--fgColor-attention, #9a6700); background: var(--bgColor-attention-muted, #fff8c5); }
.tetris-brick[data-piece="T"] { border-color: var(--fgColor-done, #8250df); background: var(--bgColor-done-muted, #fbefff); }
.tetris-brick[data-piece="S"] { border-color: var(--fgColor-success, #1a7f37); background: var(--bgColor-success-muted, #dafbe1); }
.tetris-gap { border: 2px dashed var(--borderColor-default, #d1d9e0); border-radius: 4px; animation: tetris-gap var(--show) step-end both; }
/* She is one piece: as wide and tall as a block, and drops into the gap's slot, the third. */
.tetris-cow { left: calc(50vw - 260px + 2 * 104px); bottom: 4px; animation: tetris-drop var(--show) both, tetris-clear var(--show) both; }
.tetris-cow .body { animation: tetris-turn var(--show) step-end both; }
.tetris-cow .cow { box-sizing: border-box; width: 98px; height: 54px; padding: 4px 5px; overflow: hidden; font-size: 7.5px; animation: none; border: 2px solid var(--fgColor-danger, #d1242f); background: var(--bgColor-danger-muted, #ffebe9); }
.tetris-score { left: calc(50vw + 278px); bottom: 150px; padding: 8px 12px; border: 2px solid var(--fgColor-muted, #59636e); border-radius: 6px; background: var(--bgColor-default, #ffffff); font: 700 13px/1.4 ${SANS}; animation: tetris-fade var(--show) both; }
.tetris-score b { position: relative; display: block; font-size: 22px; }
.tetris-score .before { animation: tetris-before var(--show) step-end both; }
.tetris-score .after { position: absolute; left: 0; animation: tetris-after var(--show) step-end both; }
.tetris-flash {
  left: calc(50vw - 110px);
  bottom: 120px;
  color: var(--fgColor-accent, #0969da);
  font: 800 34px/1 ${SANS};
  letter-spacing: 0.02em;
  white-space: nowrap;
  animation: tetris-flash var(--show) both;
}
.tetris-moo { left: calc(50vw + 278px); bottom: 240px; animation: tetris-moo var(--show) step-end both; }
.tetris-moo .moo { margin: 0; }
@keyframes tetris-fade { 0% { opacity: 0; } 5%, 92% { opacity: 1; } 100% { opacity: 0; } }
/* She falls row by row, slides two columns left like a player steering her, and lands in the gap. */
@keyframes tetris-drop {
  0%, 6% { transform: translate(208px, calc(-1 * min(62vh, 420px) + 70px)); animation-timing-function: steps(3, end); }
  20% { transform: translate(208px, calc(-0.7 * min(62vh, 420px))); animation-timing-function: steps(2, end); }
  30% { transform: translate(104px, calc(-0.5 * min(62vh, 420px))); animation-timing-function: steps(2, end); }
  38% { transform: translate(0, calc(-0.32 * min(62vh, 420px))); animation-timing-function: steps(4, end); }
  50%, 100% { transform: translate(0, 0); }
}
@keyframes tetris-turn { 0% { rotate: 90deg; } 14% { rotate: 180deg; } 26% { rotate: 270deg; } 36%, 100% { rotate: 0deg; } }
@keyframes tetris-gap { 0% { opacity: 1; } 50% { opacity: 0; } }
/* The full row blinks, then squashes away. */
@keyframes tetris-clear {
  0%, 52% { opacity: 1; scale: 1; }
  55%, 61% { opacity: 0.15; }
  58%, 64% { opacity: 1; }
  70%, 100% { opacity: 0; scale: 1 0; }
}
@keyframes tetris-flash { 0%, 64% { opacity: 0; scale: 0.4; } 70% { opacity: 1; scale: 1.25; } 76%, 88% { opacity: 1; scale: 1; } 96%, 100% { opacity: 0; scale: 1; } }
@keyframes tetris-moo { 0% { opacity: 0; } 72% { opacity: 1; } 94% { opacity: 0; } }
@keyframes tetris-before { 0% { opacity: 1; } 66% { opacity: 0; } }
@keyframes tetris-after { 0% { opacity: 0; } 66% { opacity: 1; } }
`,
  build: (moo) => {
    const row = el("div", { class: "actor tetris-row" });
    for (const piece of ROW) {
      if (piece === "gap") row.append(el("div", { class: "tetris-gap" }));
      else row.append(el("div", { class: "tetris-brick", "data-piece": piece }));
    }
    const score = el("div", {});
    const lines = el("b");
    lines.append(el("span", { class: "before" }, "0"), el("span", { class: "after" }, "1"));
    score.append(el("span", {}, "LINES"), lines);
    return [
      row,
      actor("tetris-cow", cowBody()),
      actor("tetris-score", score),
      actor("tetris-flash", el("span", {}, "LINE CLEAR!")),
      actor("tetris-moo", bubble(moo)),
    ];
  },
};

/** She stops in the middle and leans far back in slow motion while conflict markers fly past her. */
const bulletTime: Show = {
  ms: 8000,
  css: `
.bulletTime, .bulletTime-ghost { animation: bulletTime var(--show) both; }
.bulletTime .body, .bulletTime-ghost .body { transform-origin: 10% 100%; animation: bulletTime-dodge var(--show) ease-in-out both; }
.bulletTime .moo { animation: bulletTime-moo var(--show) step-end both; }
/* Her afterimages trail her into the dodge, as in the films. */
.bulletTime-ghost { opacity: 0; animation: bulletTime var(--show) both, bulletTime-trail var(--show) both; }
.bulletTime-ghost .body { animation-delay: var(--lag); }
.bulletTime-ghost:nth-child(2) { --lag: 120ms; }
.bulletTime-ghost:nth-child(3) { --lag: 240ms; }
.bulletTime-marker {
  left: 0;
  bottom: var(--height);
  color: var(--fgColor-success, #1a7f37);
  font-weight: 700;
  text-shadow: 14px 0 2px var(--borderColor-success-muted, rgba(74, 194, 107, 0.4)), 28px 0 4px var(--borderColor-success-muted, rgba(74, 194, 107, 0.4));
  /* Fast at the edges, slow as they pass over her: bullet time. */
  animation: bulletTime-fly 3000ms cubic-bezier(0.15, 0.85, 0.85, 0.15) var(--delay) both;
}
.bulletTime-marker pre { color: inherit; }
.bulletTime-wake { left: 0; bottom: calc(var(--height) + 6px); width: 100vw; height: 2px; background: linear-gradient(90deg, transparent, var(--borderColor-success-muted, rgba(74, 194, 107, 0.4)), transparent); animation: bulletTime-wake var(--show) both; }
@keyframes bulletTime {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  20%, 80% { transform: translateX(calc(50vw - 110px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
/* She sinks back, low and flat, so the markers pass over her head, and rises once they are gone. */
@keyframes bulletTime-dodge {
  0%, 22% { transform: none; }
  32%, 70% { transform: translateX(-26px) skewX(28deg) scaleY(0.42); }
  78%, 100% { transform: none; }
}
@keyframes bulletTime-trail { 0%, 24% { opacity: 0; } 30%, 66% { opacity: 0.22; } 72%, 100% { opacity: 0; } }
@keyframes bulletTime-fly { from { transform: translateX(var(--offstage-right)); } to { transform: translateX(var(--offstage-left)); } }
@keyframes bulletTime-wake { 0%, 34% { opacity: 0; } 42%, 64% { opacity: 1; } 70%, 100% { opacity: 0; } }
@keyframes bulletTime-moo { 0% { opacity: 0; } 76% { opacity: 1; } }
`,
  build: (moo) => {
    // Each flies its own lane above her ducked back, low enough that standing she would be hit.
    const markers = [
      ["<<<<<<< HEAD", "60px", "2300ms"],
      ["=======", "82px", "2700ms"],
      [">>>>>>> main", "104px", "3100ms"],
    ].flatMap(([text, height, delay]) => {
      const marker = actor("bulletTime-marker", art(text ?? ""));
      marker.style.setProperty("--height", height ?? "0");
      marker.style.setProperty("--delay", delay ?? "0");
      const wake = actor("bulletTime-wake");
      wake.style.setProperty("--height", height ?? "0");
      return [wake, marker];
    });
    return [
      actor("bulletTime", bubble(moo), cowBody()),
      actor("bulletTime-ghost", cowBody()),
      actor("bulletTime-ghost", cowBody()),
      ...markers,
    ];
  },
};

/** A countdown, then she lifts off in a rocket and plants a flag on the moon. */
const rocket: Show = {
  ms: 8000,
  css: `
.rocket-ship { left: calc(50vw - 60px); animation: rocket var(--show) both; }
.rocket-ship .moo { margin-left: 90px; animation: rocket-moo var(--show) step-end both; }
.rocket-hull { animation: rocket-shake 90ms linear infinite alternate; }
.rocket-flame { margin-left: 34px; color: var(--fgColor-danger, #d1242f); animation: rocket-flame var(--show) step-end both, rocket-flicker 120ms steps(2) infinite; }
.rocket-count {
  left: calc(50vw - 180px);
  bottom: 120px;
  color: var(--fgColor-danger, #d1242f);
  font: 700 64px/1 ${SANS};
}
.rocket-count span { position: absolute; opacity: 0; }
.rocket-count span:nth-child(1) { animation: rocket-three var(--show) step-end both; }
.rocket-count span:nth-child(2) { animation: rocket-two var(--show) step-end both; }
.rocket-count span:nth-child(3) { animation: rocket-one var(--show) step-end both; }
.rocket-moon { top: 64px; bottom: auto; left: auto; right: 8vw; color: var(--fgColor-attention, #9a6700); }
.rocket-flag {
  position: absolute;
  left: 42px;
  bottom: calc(100% - 4px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  color: var(--fgColor-danger, #d1242f);
  font: 700 13px/1.2 ${SANS};
  white-space: nowrap;
  animation: rocket-flag var(--show) step-end both;
}
.rocket-flag span { padding: 0 6px; background: var(--fgColor-danger, #d1242f); color: var(--bgColor-default, #ffffff); }
.rocket-pole { width: 2px; height: 26px; background: var(--fgColor-default, #1f2328); }
@keyframes rocket {
  0%, 38% { transform: none; animation-timing-function: ease-in; }
  86% { transform: translate(calc(42vw - 60px), calc(-100vh + 200px)) scale(0.25); opacity: 1; }
  88%, 100% { transform: translate(calc(42vw - 60px), calc(-100vh + 200px)) scale(0.25); opacity: 0; }
}
@keyframes rocket-shake { from { translate: -1px 0; } to { translate: 1px 0; } }
@keyframes rocket-flame { 0% { opacity: 0; } 30% { opacity: 1; } 88% { opacity: 0; } }
@keyframes rocket-flicker { from { scale: 1 1; } to { scale: 1.1 1.3; } }
@keyframes rocket-three { 0% { opacity: 0; } 4% { opacity: 1; } 14% { opacity: 0; } }
@keyframes rocket-two { 0% { opacity: 0; } 14% { opacity: 1; } 24% { opacity: 0; } }
@keyframes rocket-one { 0% { opacity: 0; } 24% { opacity: 1; } 34% { opacity: 0; } }
@keyframes rocket-moo { 0% { opacity: 0; } 34% { opacity: 1; } 80% { opacity: 0; } }
@keyframes rocket-flag { 0% { opacity: 0; } 88% { opacity: 1; } }
`,
  build: (moo) => {
    const count = el("div");
    count.append(el("span", {}, "3"), el("span", {}, "2"), el("span", {}, "1"));
    const moon = el("div");
    moon.style.position = "relative";
    const flag = el("div", { class: "rocket-flag" });
    flag.append(el("span", {}, "main"), el("div", { class: "rocket-pole" }));
    moon.append(art(MOON), flag);
    return [
      actor("rocket-count", count),
      actor("rocket-moon", moon),
      actor("rocket-ship", bubble(moo), art(ROCKET, "rocket-hull"), art(FLAME, "rocket-flame")),
    ];
  },
};

const ROCKET = String.raw`       /\
      /  \
     /    \
    | ^__^ |
    | (oo) |
    | (__) |
    |      |
    | MOO  |
   /|      |\
  /_|______|_\ `;

const FLAME = String.raw`  )  (
 ( )( )
  \  /
   \/`;

const MOON = String.raw`    _..._
  .'  o  '.
 :  o      :
 :      o  :
  '. o   .'
    '---'`;

/** How many cows she splits into. */
const HERD_OF_ONE = 8;

/**
 * Where each cow stands after each split, in pixels from the middle: one cow, then two, four and eight, each new one
 * stepping out of the cow it split from.
 */
const MITOSIS: readonly (readonly [number, number, number, number])[] = [
  [-150, -300, -300, 0],
  [150, 300, 300, 0],
  [-150, -100, -100, 0],
  [150, 100, 100, 0],
  [-150, -300, -300, 1],
  [150, 300, 300, 1],
  [-150, -100, -100, 1],
  [150, 100, 100, 1],
];

/** She wobbles and splits in two, four, then eight cows, who sing a chord together. */
const mitosis: Show = {
  ms: 8000,
  css: `
.mitosis-cow { left: calc(50vw - 70px); transform-origin: 50% 100%; animation: mitosis var(--show) both; }
.mitosis-cow .cow { font-size: 9px; }
.mitosis-cow .moo { margin-left: 30px; animation: mitosis-note var(--show) step-end both; }
.mitosis-moo { left: calc(50vw - 110px); bottom: 290px; animation: mitosis-moo var(--show) step-end both; }
@keyframes mitosis {
  0% { transform: translateY(120px); }
  8%, 22% { transform: none; }
  24% { transform: translateX(-6px); }
  26% { transform: translateX(6px); }
  28%, 42% { transform: translateX(var(--x1)); }
  44% { transform: translateX(calc(var(--x1) - 6px)); }
  46% { transform: translateX(calc(var(--x1) + 6px)); }
  48%, 58% { transform: translateX(var(--x2)); }
  60% { transform: translateX(calc(var(--x2) - 6px)); }
  62% { transform: translateX(calc(var(--x2) + 6px)); }
  66%, 90% { transform: translate(var(--x3), var(--y3)); opacity: 1; }
  100% { transform: translate(var(--x3), calc(var(--y3) + 200px)); opacity: 0; }
}
@keyframes mitosis-note { 0% { opacity: 0; } 68% { opacity: 1; } 92% { opacity: 0; } }
@keyframes mitosis-moo { 0% { opacity: 0; } 70% { opacity: 1; } 94% { opacity: 0; } }
`,
  build: (moo) => {
    const notes = ["♪ moo", "♫ mooo", "♪ MOO", "♫ moo", "♪ mo", "♫ moooo", "♪ moo", "♫ MOOO"];
    const cows = MITOSIS.map(([x1, x2, x3, row], index) => {
      const cow = actor("mitosis-cow", bubble(notes[index] ?? "♪"), index === 0 ? cowBody() : otherCow(cowBody()));
      cow.style.setProperty("--x1", `${x1}px`);
      cow.style.setProperty("--x2", `${x2}px`);
      cow.style.setProperty("--x3", `${x3}px`);
      cow.style.setProperty("--y3", `${row * -120}px`);
      return cow;
    });
    // The cows born last lie under the ones they split from, so each new cow steps out from behind its parent.
    return [actor("mitosis-moo", bubble(moo)), ...cows.slice(0, HERD_OF_ONE).toReversed()];
  },
};

/** She walks across holding up a milk carton with a missing bug on it, and shows it to the viewer. */
const milkCarton: Show = {
  ms: 7500,
  css: `
.milkCarton { animation: milkCarton var(--show) both; }
.milkCarton .moo { position: absolute; left: 230px; bottom: 150px; margin: 0; animation: milkCarton-moo var(--show) step-end both; }
.milkCarton-box {
  margin: 0 0 -6px 110px;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-accent, #0969da);
  transform-origin: 50% 100%;
  animation: milkCarton-hold var(--show) ease-in-out both;
}
@keyframes milkCarton {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  32%, 68% { transform: translateX(calc(50vw - 140px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes milkCarton-hold { 0%, 34%, 66%, 100% { scale: 1; rotate: 0deg; } 40%, 60% { scale: 1.35; rotate: -6deg; } }
@keyframes milkCarton-moo { 0% { opacity: 0; } 38% { opacity: 1; } 70% { opacity: 0; } }
`,
  build: (moo) => [actor("milkCarton", bubble(moo), art(CARTON, "milkCarton-box"), cowBody())],
};

const CARTON = String.raw`   ________
  / MILK  /|
 /_______/ |
| MISSING| |
|  \(o)/ | |
|  -(_)- | |
|  /   \ | |
|THIS BUG| /
|________|/`;

/** Water rises, three cows swim a synchronised routine with their legs in the air, and a judge holds up a 10. */
const synchro: Show = {
  ms: 8500,
  css: `
.synchro-water {
  left: 0;
  right: 0;
  bottom: 0;
  height: 112px;
  overflow: hidden;
  border-top: 2px solid var(--fgColor-accent, #0969da);
  background: var(--bgColor-accent-muted, #ddf4ff);
  color: var(--fgColor-accent, #0969da);
  animation: synchro-water var(--show) both;
}
.synchro-swimmer { left: calc(50vw - 330px + var(--lane) * 200px); bottom: 84px; animation: synchro-swim var(--show) both; }
.synchro-swimmer .cow { animation: none; }
.synchro-swimmer .body { transform-origin: 50% 60%; animation: synchro-routine var(--show) ease-in-out both; }
.synchro-judge { left: auto; right: 4vw; bottom: 150px; animation: synchro-judge var(--show) both; }
.synchro-judge .moo { margin-left: 0; animation: synchro-moo var(--show) step-end both; }
.synchro-card {
  margin: 0 0 -8px 8px;
  padding: 4px 10px;
  border: 2px solid var(--fgColor-default, #1f2328);
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 700 26px/1 ${SANS};
  animation: synchro-card var(--show) step-end both;
}
@keyframes synchro-water {
  0% { translate: 0 112px; }
  14%, 88% { translate: 0 0; }
  100% { translate: 0 112px; }
}
@keyframes synchro-swim {
  0%, 12% { opacity: 0; transform: translateY(80px); }
  18%, 86% { opacity: 1; transform: translateY(0); }
  94%, 100% { opacity: 0; transform: translateY(80px); }
}
/* Dip, dip, dip in turn, then all three flip legs up together, hold, and bow. */
@keyframes synchro-routine {
  0%, 20% { translate: 0 0; rotate: 0deg; }
  24% { translate: 0 40px; }
  28% { translate: 0 0; }
  36%, 40% { translate: 0 0; rotate: 0deg; }
  46%, 64% { translate: 0 -10px; rotate: 180deg; }
  70% { translate: 0 0; rotate: 360deg; }
  74% { translate: 0 0; rotate: 345deg; }
  78%, 100% { translate: 0 0; rotate: 360deg; }
}
@keyframes synchro-judge { 0%, 60% { opacity: 0; translate: 0 30px; } 66%, 92% { opacity: 1; translate: 0 0; } 100% { opacity: 0; translate: 0 0; } }
@keyframes synchro-card { 0% { opacity: 0; } 68% { opacity: 1; } }
@keyframes synchro-moo { 0% { opacity: 0; } 72% { opacity: 1; } }
`,
  build: (moo) => {
    const swimmers = [0, 1, 2].map((lane) => {
      const swimmer = actor("synchro-swimmer", otherCow(cowBody()));
      swimmer.style.setProperty("--lane", String(lane));
      swimmer.querySelector<HTMLElement>(".body")?.style.setProperty("animation-delay", `${lane * 200}ms`);
      return swimmer;
    });
    const judge = actor("synchro-judge", bubble(moo), el("div", { class: "synchro-card" }, "10"), cowHead());
    return [...swimmers, actor("synchro-water", art(WAVES)), judge];
  },
};

const WAVES = "~^".repeat(400);

/** A cannon fires her across the page; she splats against the right edge, slides down and says ow. */
const cannon: Show = {
  ms: 6500,
  css: `
.cannon-gun { left: 16px; bottom: 16px; animation: cannon-recoil var(--show) both; }
.cannon-boom {
  left: 150px;
  bottom: 80px;
  color: var(--fgColor-danger, #d1242f);
  font: 900 30px/1 ${SANS};
  animation: cannon-boom var(--show) both;
}
.cannon-spark { position: absolute; left: 4px; top: -6px; color: var(--fgColor-attention, #9a6700); animation: cannon-spark 150ms steps(2) infinite, cannon-fuse var(--show) step-end both; }
.cannon-cow { left: 140px; bottom: 60px; animation: cannon-fly var(--show) both; }
.cannon-cow .cow { animation: none; }
.cannon-cow .body { animation: cannon-spin var(--show) both; }
.cannon-splat { left: auto; right: 6px; bottom: 50vh; color: var(--fgColor-danger, #d1242f); font: 900 22px/1 ${SANS}; animation: cannon-splat var(--show) step-end both; }
.cannon-moo { left: 40px; bottom: 120px; animation: cannon-moo var(--show) step-end both; }
@keyframes cannon-recoil { 0%, 24% { translate: 0 0; } 26% { translate: -18px 0; } 34%, 100% { translate: 0 0; } }
@keyframes cannon-boom { 0%, 24% { opacity: 0; scale: 0.3; } 26% { opacity: 1; scale: 1.4; } 34% { opacity: 1; scale: 1; } 40%, 100% { opacity: 0; scale: 1; } }
@keyframes cannon-fuse { 0% { opacity: 1; } 25% { opacity: 0; } }
@keyframes cannon-spark { from { scale: 0.8; } to { scale: 1.3; } }
@keyframes cannon-fly {
  0%, 24% { opacity: 0; transform: none; }
  25% { opacity: 1; transform: none; animation-timing-function: cubic-bezier(0.2, 0.6, 0.5, 1); }
  48% { transform: translate(calc(100vw - 360px), calc(-50vh + 60px)); }
  50% { transform: translate(calc(100vw - 340px), calc(-50vh + 60px)) scale(0.6, 1.1); }
  56% { transform: translate(calc(100vw - 340px), calc(-50vh + 60px)) scale(0.9, 1); animation-timing-function: ease-in; }
  84% { opacity: 1; transform: translate(calc(100vw - 340px), -44px) scale(1); }
  100% { opacity: 0; transform: translate(calc(100vw - 340px), -44px) scale(1); }
}
@keyframes cannon-spin { 0%, 25% { rotate: 0deg; } 48% { rotate: 720deg; } 56% { rotate: 810deg; } 84%, 100% { rotate: 900deg; } }
@keyframes cannon-splat { 0% { opacity: 0; } 49% { opacity: 1; } 62% { opacity: 0; } }
@keyframes cannon-moo { 0% { opacity: 0; } 5% { opacity: 1; } 22%, 100% { opacity: 0; } }
`,
  build: (moo) => {
    const gun = el("div");
    gun.style.position = "relative";
    gun.append(el("span", { class: "cannon-spark" }, "✶"), art(CANNON));
    return [
      actor("cannon-gun", gun),
      actor("cannon-boom", el("span", {}, "BOOM!")),
      actor("cannon-cow", cowBody()),
      actor("cannon-splat", el("span", {}, "SPLAT")),
      actor("cannon-moo", bubble(moo)),
    ];
  },
};

const CANNON = String.raw` \
  \  ___________
  _/            \==
 |  FAST-FORWARD  |==
  \____________ _/==
    /(@)\    /(@)\ `;

/** She churns the merged commits into a block of butter labelled main. */
const butter: Show = {
  ms: 8000,
  css: `
.butter { animation: butter var(--show) both; }
.butter .moo { animation: butter-moo var(--show) step-end both; }
.butter-churn { left: calc(50vw + 30px); bottom: 16px; }
.butter-dash { position: absolute; left: 30px; bottom: 74px; animation: butter-dash 360ms ease-in-out infinite alternate; }
.butter-commit {
  left: calc(50vw + 46px);
  bottom: 220px;
  padding: 1px 6px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 10px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-muted, #59636e);
  font: 12px/1.4 var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
  animation: butter-drop 1200ms ease-in var(--delay) both;
}
.butter-block {
  left: calc(50vw + 170px);
  bottom: 16px;
  padding: 10px 18px;
  border: 1px solid var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4));
  border-radius: 6px;
  background: var(--bgColor-attention-muted, #fff8c5);
  color: var(--fgColor-attention, #9a6700);
  font: 700 16px/1 var(--fontStack-monospace, ui-monospace, monospace);
  animation: butter-block var(--show) both;
}
@keyframes butter {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  20%, 80% { transform: translateX(calc(50vw - 170px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes butter-dash { from { translate: 0 0; } to { translate: 0 22px; } }
@keyframes butter-drop { 0% { opacity: 0; transform: translateY(-40px); } 15% { opacity: 1; } 85% { opacity: 1; } 100% { opacity: 0; transform: translateY(110px) scale(0.6); } }
@keyframes butter-block { 0%, 62% { opacity: 0; translate: -80px 0; scale: 0.4; } 70% { opacity: 1; translate: 0 0; scale: 1.2; } 76%, 100% { opacity: 1; translate: 0 0; scale: 1; } }
@keyframes butter-moo { 0% { opacity: 0; } 66% { opacity: 1; } }
`,
  build: (moo) => {
    const commits = ["● a1b2c3d", "● fix typo", "● wip", "● 4e5f6a7"].map((text, index) => {
      const commit = actor("butter-commit", el("span", {}, text));
      commit.style.setProperty("--delay", `${1600 + index * 700}ms`);
      return commit;
    });
    const churn = el("div");
    churn.style.position = "relative";
    churn.append(art(DASH, "butter-dash"), art(CHURN));
    return [actor("butter-churn", churn), ...commits, actor("butter", bubble(moo), cowBody()), actor("butter-block", el("span", {}, "main"))];
  },
};

const DASH = String.raw`  O
  |
  |
  |
 -+-`;

const CHURN = String.raw`  _______
 (_______)
 |       |
 | ~~~~~ |
 |       |
 |_______|
  \_____/`;

/** How long the magician's act lasts, in milliseconds. */
const MAGIC_MS = 8500;

/** How deep the magician's hats go: she pulls a smaller cow out of each, down to a tiny one. */
const MAGIC: readonly { scale: number; x: string; at: number }[] = [
  { scale: 1, x: "calc(50vw - 360px)", at: 0 },
  { scale: 0.5, x: "calc(50vw - 60px)", at: 18 },
  { scale: 0.25, x: "calc(50vw + 100px)", at: 34 },
  { scale: 0.12, x: "calc(50vw + 184px)", at: 50 },
  { scale: 0.06, x: "calc(50vw + 228px)", at: 64 },
];

/** She pulls a smaller cow out of her top hat, which pulls an even smaller one out of its hat, down to a tiny cow. */
const magician: Show = {
  ms: MAGIC_MS,
  css: `
.magician { left: var(--x); transform-origin: 0 100%; scale: var(--scale); animation: magician-pop 600ms cubic-bezier(0.3, 1.6, 0.6, 1) var(--delay) both; }
.magician .cow { animation: none; }
.magician-act { position: relative; display: flex; align-items: flex-end; gap: 6px; }
.magician-hat { color: var(--fgColor-done, #8250df); }
.magician-wand { position: absolute; left: 150px; top: 18px; color: var(--fgColor-default, #1f2328); transform-origin: 0 100%; animation: magician-wave 400ms ease-in-out infinite alternate; }
.magician-puff { position: absolute; left: 40px; top: -30px; font-size: 28px; animation: magician-puff 900ms ease-out var(--delay) both; }
.magician .moo { animation: magician-moo var(--show) step-end both; }
@keyframes magician-pop { from { opacity: 0; transform: translateY(40px) scale(0.2); } to { opacity: 1; transform: none; } }
@keyframes magician-wave { from { rotate: -20deg; } to { rotate: 20deg; } }
@keyframes magician-puff { 0% { opacity: 0; scale: 0.2; } 30% { opacity: 1; scale: 1.4; } 100% { opacity: 0; scale: 2; } }
@keyframes magician-moo { 0% { opacity: 0; } 80% { opacity: 1; } }
`,
  build: (moo) =>
    MAGIC.map(({ scale, x, at }, index) => {
      const act = el("div", { class: "magician-act" });
      const body = index === 0 ? cowBody() : otherCow(cowBody());
      body.append(el("span", { class: "magician-wand" }, "/*"));
      act.append(body, art(HAT, "magician-hat"));
      act.append(el("span", { class: "magician-puff" }, "✨"));
      const performer = actor("magician", ...(index === 0 ? [bubble(moo), act] : [act]));
      performer.style.setProperty("--x", x);
      performer.style.setProperty("--scale", String(scale));
      // Each smaller cow pops out of the hat before it, a beat after the last.
      performer.style.setProperty("--delay", `${(at / 100) * MAGIC_MS}ms`);
      return performer;
    }),
};

const HAT = String.raw`  _____
 |     |
 |     |
_|_____|_`;

/** A translucent ghost cow floats across the middle of the page, wailing softly, and fades. */
const ghost: Show = {
  ms: 8000,
  css: `
.ghost { bottom: 34vh; opacity: 0.55; filter: drop-shadow(0 0 6px var(--fgColor-done, #8250df)); animation: ghost var(--show) linear both, ghost-float 1200ms ease-in-out infinite alternate; }
.ghost .cow { border-style: dashed; border-color: var(--fgColor-done, #8250df); color: var(--fgColor-done, #8250df); animation: none; }
.ghost-tail { margin: -4px 0 0 20px; color: var(--fgColor-done, #8250df); animation: ghost-wisp 600ms steps(2) infinite; }
.ghost .moo { color: var(--fgColor-done, #8250df); font-style: italic; animation: ghost-moo var(--show) step-end both; }
@keyframes ghost {
  0% { transform: translateX(var(--offstage-left)); opacity: 0; }
  10% { opacity: 0.55; }
  85% { opacity: 0.55; }
  100% { transform: translateX(var(--offstage-right)); opacity: 0; }
}
@keyframes ghost-float { from { translate: 0 0; } to { translate: 0 -24px; } }
@keyframes ghost-wisp { from { translate: 0 0; } to { translate: 4px 0; } }
@keyframes ghost-moo { 0% { opacity: 0; } 25% { opacity: 1; } 80% { opacity: 0; } }
`,
  build: (moo) => {
    const body = cowBody();
    body.append(art("~ ~ ~ ~ ~ ~ ~ ~ ~ ~", "ghost-tail"));
    return [actor("ghost", bubble(moo), body)];
  },
};

/** She plays two turntables behind a deck, headbanging, while the stage pulses and notes fly. */
const dj: Show = {
  ms: 8000,
  css: `
.dj-lights {
  inset: 0;
  background: radial-gradient(circle at 50% 100%, var(--bgColor-done-muted, #fbefff), transparent 70%);
  animation: dj-show var(--show) both, dj-pulse 470ms ease-in-out infinite alternate;
}
.dj { left: calc(50vw - 110px); bottom: 64px; animation: dj-show var(--show) both; }
.dj .body { transform-origin: 50% 100%; animation: dj-bang 235ms ease-in-out infinite alternate; }
.dj .moo { animation: dj-moo var(--show) step-end both; }
.dj-phones { position: absolute; left: 112px; top: -14px; font-size: 18px; }
.dj-deck { left: calc(50vw - 150px); bottom: 16px; padding: 4px 10px; border: 1px solid var(--borderColor-default, #d1d9e0); border-radius: 8px; background: var(--bgColor-default, #ffffff); animation: dj-show var(--show) both; }
.dj-deck pre { display: inline-block; }
.dj-disc { display: inline-block; color: var(--fgColor-default, #1f2328); animation: dj-spin 600ms linear infinite; }
.dj-note { left: calc(50vw + var(--x)); bottom: 120px; color: var(--fgColor-done, #8250df); font-size: 22px; animation: dj-note 1800ms ease-out var(--delay) infinite; }
@keyframes dj-show { 0% { opacity: 0; } 8%, 90% { opacity: 1; } 100% { opacity: 0; } }
@keyframes dj-pulse { from { scale: 1; } to { scale: 1.15; } }
@keyframes dj-bang { from { rotate: -4deg; } to { rotate: 6deg; } }
@keyframes dj-spin { to { rotate: 360deg; } }
@keyframes dj-note { 0% { opacity: 0; translate: 0 0; } 20% { opacity: 1; } 100% { opacity: 0; translate: var(--drift) -160px; } }
@keyframes dj-moo { 0% { opacity: 0; } 20% { opacity: 1; } 88% { opacity: 0; } }
`,
  build: (moo) => {
    const body = cowBody();
    body.append(el("span", { class: "dj-phones show-hat" }, "🎧"));
    const deck = el("div");
    deck.append(art("(", ""), el("span", { class: "dj-disc" }, "◉"), art(") ═══ ‖‖‖ ═══ (", ""), el("span", { class: "dj-disc" }, "◉"), art(")", ""));
    const notes = [
      ["-220px", "0ms", "-40px", "♪"],
      ["180px", "600ms", "40px", "♫"],
      ["-140px", "1200ms", "-20px", "♬"],
      ["240px", "300ms", "30px", "♪"],
    ].map(([x, delay, drift, note]) => {
      const flying = actor("dj-note", el("span", {}, note ?? "♪"));
      flying.style.setProperty("--x", x ?? "0px");
      flying.style.setProperty("--delay", delay ?? "0ms");
      flying.style.setProperty("--drift", drift ?? "0px");
      return flying;
    });
    return [actor("dj-lights"), actor("dj", bubble(moo), body), actor("dj-deck", deck), ...notes];
  },
};

/** She stops and spins round, and from behind she is a flat cardboard cutout; she spins back and walks on. */
const flip3d: Show = {
  ms: 7000,
  css: `
.flip3d { animation: flip3d var(--show) both; }
.flip3d .body { transform-style: preserve-3d; animation: flip3d-spin var(--show) ease-in-out both; }
.flip3d .cow { backface-visibility: hidden; }
.flip3d-back {
  position: absolute;
  inset: 0 auto auto 0;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border: 1px solid var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4));
  border-radius: 12px;
  background: var(--bgColor-attention-muted, #fff8c5);
  color: var(--fgColor-attention, #9a6700);
  font: 700 11px/1.2 ${SANS};
  transform: rotateY(180deg);
  backface-visibility: hidden;
}
.flip3d .moo { animation: flip3d-moo var(--show) step-end both; }
@keyframes flip3d {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  26%, 74% { transform: translateX(calc(50vw - 90px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes flip3d-spin {
  0%, 28% { transform: perspective(600px) rotateY(0deg); }
  38%, 56% { transform: perspective(600px) rotateY(180deg); }
  60% { transform: perspective(600px) rotateY(170deg); }
  70%, 100% { transform: perspective(600px) rotateY(360deg); }
}
@keyframes flip3d-moo { 0% { opacity: 0; } 70% { opacity: 1; } }
`,
  build: (moo) => {
    const body = cowBody();
    const back = el("div", { class: "flip3d-back" });
    back.append(el("span", {}, "📦 CARDBOARD"), el("span", {}, "THIS SIDE UP ↑"), el("span", {}, "Made in Merge Co."));
    body.append(back);
    return [actor("flip3d", bubble(moo), body)];
  },
};

/** She walks up to a green merge button, eats its green, and walks off glowing green; the button is left grey. */
const hungry: Show = {
  ms: 7500,
  css: `
.hungry { animation: hungry var(--show) both; }
.hungry .body { transform-origin: 90% 60%; animation: hungry-munch var(--show) both; }
.hungry .cow { animation: trot 300ms ease-in-out infinite alternate, hungry-glow var(--show) step-end both; }
.hungry .moo { animation: hungry-moo var(--show) step-end both; }
.hungry-button {
  left: calc(50vw + 30px);
  bottom: 40px;
  padding: 6px 14px;
  border: 1px solid transparent;
  border-radius: 6px;
  font: 600 14px/20px ${SANS};
  white-space: nowrap;
  animation: hungry-button var(--show) step-end both;
}
.hungry-crumb { left: calc(50vw + 10px); bottom: 70px; color: var(--fgColor-success, #1a7f37); font: 700 13px/1.4 ${SANS}; animation: hungry-crumbs var(--show) step-end both; }
@keyframes hungry {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  26%, 66% { transform: translateX(calc(50vw - 170px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes hungry-munch {
  0%, 28%, 62%, 100% { rotate: 0deg; }
  31%, 37%, 43%, 49%, 55% { rotate: 8deg; }
  34%, 40%, 46%, 52%, 58% { rotate: 0deg; }
}
@keyframes hungry-glow {
  0% { color: var(--fgColor-default, #1f2328); border-color: var(--borderColor-default, #d1d9e0); background: var(--bgColor-default, #ffffff); box-shadow: none; }
  56% {
    color: var(--fgColor-success, #1a7f37);
    border-color: var(--fgColor-success, #1a7f37);
    background: var(--bgColor-success-muted, #dafbe1);
    box-shadow: 0 0 14px 2px var(--fgColor-success, #1a7f37);
  }
}
@keyframes hungry-button {
  0% { background: var(--bgColor-success-emphasis, #1f883d); color: #ffffff; clip-path: inset(0 0 0 0); }
  34% { clip-path: inset(0 0 0 12%); }
  42% { clip-path: inset(6% 0 0 30%); }
  48% { clip-path: inset(8% 0 6% 52%); }
  54% { clip-path: inset(12% 0 10% 76%); }
  58% { clip-path: inset(20% 0 20% 92%); }
  60%, 100% { clip-path: inset(50% 0 50% 100%); opacity: 0; }
}
@keyframes hungry-crumbs { 0% { opacity: 0; } 32% { opacity: 1; } 58% { opacity: 0; } }
@keyframes hungry-moo { 0% { opacity: 0; } 45% { opacity: 1; } }
`,
  build: (moo) => [
    actor("hungry-button", el("span", {}, "⑂ Merge pull request")),
    actor("hungry-crumb", el("span", {}, "nom nom ✦ ✧")),
    actor("hungry", bubble(moo), cowBody()),
  ],
};

/** She floats up and across the page in a hot-air balloon shaped like an udder. Say nothing about the balloon. */
const balloon: Show = {
  ms: 9000,
  css: `
.balloon { transform-origin: 50% 0; animation: balloon var(--show) ease-in-out both, balloon-sway 1600ms ease-in-out infinite alternate; }
.balloon-udder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 170px;
  height: 120px;
  border: 1px solid var(--borderColor-danger-muted, rgba(255, 129, 130, 0.4));
  border-radius: 50% 50% 42% 42% / 62% 62% 38% 38%;
  background: var(--bgColor-danger-muted, #ffebe9);
  color: var(--fgColor-danger, #d1242f);
  font: 700 13px/1 ${SANS};
}
.balloon-teats { display: flex; gap: 22px; margin: -2px 0 0 33px; }
.balloon-teats span {
  width: 12px;
  height: 22px;
  border: 1px solid var(--borderColor-danger-muted, rgba(255, 129, 130, 0.4));
  border-top: 0;
  border-radius: 0 0 8px 8px;
  background: var(--bgColor-danger-muted, #ffebe9);
}
.balloon-ropes { margin-left: 30px; }
.balloon-basket { margin: -2px 0 0 52px; }
.balloon-basket .cow { font-size: 9px; padding: 3px 8px; animation: none; }
.balloon .moo { position: absolute; left: 100%; bottom: 40px; margin: 0; animation: balloon-moo var(--show) step-end both; }
@keyframes balloon {
  0% { translate: var(--offstage-left) 0; }
  100% { translate: var(--offstage-right) -70vh; }
}
@keyframes balloon-sway { from { rotate: -4deg; } to { rotate: 4deg; } }
@keyframes balloon-moo { 0% { opacity: 0; translate: 0 0; } 18% { opacity: 1; } 50% { translate: calc(-100% - 180px) 0; } 85%, 100% { opacity: 0; translate: calc(-100% - 180px) 0; } }
`,
  build: (moo) => {
    const basket = el("div", { class: "balloon-basket" });
    basket.append(cowHead(), art(BASKET));
    const teats = el("div", { class: "balloon-teats" });
    teats.append(el("span"), el("span"), el("span"), el("span"));
    return [actor("balloon", bubble(moo), el("div", { class: "balloon-udder" }, "MOO AIR"), teats, art(ROPES, "balloon-ropes"), basket)];
  },
};

const ROPES = String.raw`  \    \     /    /
   \    \   /    /`;

const BASKET = String.raw`|#####|
|#####|`;

/** She surfs in on the biggest green wave of the diff, past the little red ones. */
const surf: Show = {
  ms: 7000,
  css: `
.surf-sea {
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  white-space: nowrap;
  animation: surf-tide var(--show) both;
}
.surf-sea pre { animation: surf-roll 1200ms linear infinite; }
.surf-sea .add { color: var(--fgColor-success, #1a7f37); }
.surf-sea .del { color: var(--fgColor-danger, #d1242f); }
.surf { bottom: 30px; animation: surf var(--show) linear both; }
.surf .moo { margin-left: 140px; animation: surf-moo var(--show) step-end both; }
.surf-rider { display: flex; flex-direction: column; align-items: flex-start; transform-origin: 30% 100%; animation: surf-ride 900ms ease-in-out infinite alternate; }
.surf-rider .cow { animation: none; }
.surf-board { margin: -2px 0 0 4px; color: var(--fgColor-attention, #9a6700); }
.surf-wave { margin: -4px 0 0 -40px; color: var(--fgColor-success, #1a7f37); font-weight: 700; }
@keyframes surf { from { transform: translateX(var(--offstage-left)); } to { transform: translateX(var(--offstage-right)); } }
@keyframes surf-ride { from { rotate: -6deg; translate: 0 6px; } to { rotate: 4deg; translate: 0 -6px; } }
@keyframes surf-roll { from { translate: 0 0; } to { translate: -48px 0; } }
@keyframes surf-tide { 0% { opacity: 0; } 8%, 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes surf-moo { 0% { opacity: 0; } 20% { opacity: 1; } }
`,
  build: (moo) => {
    const sea = el("pre");
    for (let index = 0; index < 60; index++) {
      sea.append(el("span", { class: "add" }, "~+~+~"), el("span", { class: "del" }, "-~-"));
    }
    const rider = el("div", { class: "surf-rider" });
    rider.append(cowBody(), art(SURFBOARD, "surf-board"));
    return [actor("surf-sea", sea), actor("surf", bubble(moo), rider, art(WAVE, "surf-wave"))];
  },
};

const SURFBOARD = String.raw`(===================)`;

const WAVE = String.raw`         .++++++++++++++.
     .+++++++++++++++++++++.  +
  .+++++++++++++++++++++++++++. +`;

/**
 * @returns The rival bull, facing right like the cow, with horns, a frown and a ring in his nose. He trots in `.cow`
 *   and is posed by `.body`, like her.
 */
function bullBody(): HTMLElement {
  const bull = el("pre", { class: "cow bull-hide" });
  bull.append(BULL);
  const body = el("div", { class: "body" });
  body.append(bull);
  return body;
}

const BULL = String.raw`           \\_____//
    _______/ \  /  \
/\/(        ( (oo) )
   | w----|| \_@__/
   ||     ||`;

/** The rival bull comes in place of the cow, stamps, snorts, judges the merge harshly with a low score, and leaves. */
const bull: Show = {
  ms: 8000,
  css: `
.bull { animation: bull var(--show) both; }
.bull-hide { border-color: var(--fgColor-danger, #d1242f); font-weight: 700; }
.bull .body { transform-origin: 50% 100%; animation: bull-stamp var(--show) both; }
.bull .moo { animation: bull-moo var(--show) step-end both; }
.bull-steam { position: absolute; left: 200px; top: 30px; white-space: nowrap; font-weight: 700; color: var(--fgColor-muted, #59636e); animation: bull-steam var(--show) both; }
.bull-score {
  left: calc(50vw + 110px);
  bottom: 110px;
  padding: 4px 10px;
  border: 2px solid var(--fgColor-danger, #d1242f);
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-danger, #d1242f);
  font: 700 24px/1 ${SANS};
  animation: bull-score var(--show) step-end both;
}
@keyframes bull {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  28%, 76% { transform: translateX(calc(50vw - 110px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes bull-stamp {
  0%, 30%, 44%, 100% { translate: 0 0; rotate: 0deg; }
  32%, 36%, 40% { translate: 0 -6px; rotate: -3deg; }
  34%, 38%, 42% { translate: 0 0; rotate: 0deg; }
}
@keyframes bull-steam { 0%, 32% { opacity: 0; translate: 0 0; } 36% { opacity: 1; } 48% { opacity: 0; translate: 30px -16px; } 100% { opacity: 0; } }
@keyframes bull-score { 0% { opacity: 0; } 50% { opacity: 1; } 76% { opacity: 0; } }
@keyframes bull-moo { 0% { opacity: 0; } 44% { opacity: 1; } 80% { opacity: 0; } }
`,
  build: (moo) => {
    const body = bullBody();
    body.append(el("span", { class: "bull-steam" }, "~ ~ ~"));
    return [actor("bull", bubble(moo), body), actor("bull-score", el("span", {}, "4/10"))];
  },
};

/** How long the transformation takes, start to end, in milliseconds. */
const BAKE_MS = 13_000;
/** How many screen pixels the pixel cow draws for each of her art pixels. */
const BAKE_SCALE = 2;
/** How long one frame of the pixel cow lasts. */
const BAKE_FRAME_MS = 1000 / PIXEL_COW_FPS;
/** When the ASCII cow, standing in the middle, starts to shake. */
const BAKE_SHAKE_AT = 2600;
/** When she asks what is happening to her. */
const BAKE_GASP_AT = 2900;
/** When the sparkles start to gather on her. */
const BAKE_MORPH_AT = 4400;
/** When the starburst flashes and the ASCII cow is gone. */
const BAKE_FLASH_AT = BAKE_MORPH_AT + PIXEL_COW_FLASH_FRAME * BAKE_FRAME_MS;
/** When the pixel cow stands there, done popping out. */
const BAKE_MORPH_END = BAKE_MORPH_AT + PIXEL_COW_ANIMATIONS.bake.frames * BAKE_FRAME_MS;
/** When she bounces off to the right. */
const BAKE_LEAVE_AT = 9200;
/** One cell of the sheet on the page. */
const BAKE_CELL = PIXEL_COW_CELL * BAKE_SCALE;

/** @param ms A time in the transformation. @returns Where it falls in the show, as a keyframe selector. */
function bakeAt(ms: number): string {
  return `${((ms / BAKE_MS) * 100).toFixed(2)}%`;
}

/** @returns Keyframes that shake the ASCII cow harder and harder, from when she starts until the flash. */
function bakeShake(): string {
  const steps = 40;
  const stops = [`0%, ${bakeAt(BAKE_SHAKE_AT)} { translate: 0 0; rotate: 0deg; }`];
  for (let step = 1; step <= steps; step++) {
    const strength = step / steps;
    const side = step % 2 === 0 ? -1 : 1;
    const ms = BAKE_SHAKE_AT + (BAKE_FLASH_AT - BAKE_SHAKE_AT) * strength;
    stops.push(
      `${bakeAt(ms)} { translate: ${(side * (1 + 4 * strength)).toFixed(1)}px ${(-(step % 3) * 2 * strength).toFixed(1)}px; rotate: ${(side * 3 * strength).toFixed(1)}deg; }`,
    );
  }
  return stops.join("\n  ");
}

/** @param animation One of the pixel cow's animations. @returns Its row of the sheet as a background position. */
function bakeRow(animation: keyof typeof PIXEL_COW_ANIMATIONS): string {
  return `${-PIXEL_COW_ANIMATIONS[animation].row * BAKE_CELL}px`;
}

const BAKE_COLUMNS = Math.max(...Object.values(PIXEL_COW_ANIMATIONS).map((animation) => animation.frames));

/**
 * 化け: she walks in as ever, stops and starts to shake, and asks what is happening to her. Sparkles gather, a starburst
 * flashes, and she pops out of it as a pixel-art cow, beams, and bounces off.
 */
const bake: Show = {
  ms: BAKE_MS,
  css: `
.bake { animation: bake var(--show) both, bake-gone var(--show) step-end both; }
/* She trots in for eight strides, which ends her on the ground as she stops in the middle. */
.bake .cow { animation: trot 300ms ease-in-out 8 alternate; }
.bake .body { animation: bake-shake var(--show) linear both; }
.bake .moo { animation: bake-gasp var(--show) step-end both; }
.bake-glint { position: absolute; font: 700 16px/1 ${SANS}; animation: bake-glints var(--show) step-end both, bake-twinkle 360ms ease-in-out infinite alternate; }
.bake-glint:nth-of-type(1) { left: -14px; top: 8px; color: var(--fgColor-attention, #9a6700); }
.bake-glint:nth-of-type(2) { left: 150px; top: -6px; color: var(--fgColor-done, #8250df); animation-delay: 0ms, 120ms; }
.bake-glint:nth-of-type(3) { left: 70px; top: -20px; color: var(--fgColor-accent, #0969da); animation-delay: 0ms, 240ms; }
.bake-glint:nth-of-type(4) { left: 176px; top: 56px; color: var(--fgColor-attention, #9a6700); animation-delay: 0ms, 60ms; }
.bake-pixel { bottom: 8px; animation: bake-pixel var(--show) both; }
.bake-pixel .moo { animation: bake-moo var(--show) step-end both; }
/* She faces left in the sheet, and turns round to walk right like the ASCII cow. */
.bake-sprite { position: relative; width: ${BAKE_CELL}px; height: ${BAKE_CELL}px; scale: -1 1; }
.bake-sprite span {
  position: absolute;
  inset: 0;
  opacity: 0;
  background: url("${PIXEL_COW_SHEET}") no-repeat 0 0 / ${BAKE_COLUMNS * BAKE_CELL}px ${Object.keys(PIXEL_COW_ANIMATIONS).length * BAKE_CELL}px;
  image-rendering: pixelated;
}
.bake-sprite .bake-morph {
  background-position-y: ${bakeRow("bake")};
  animation:
    bake-morph ${PIXEL_COW_ANIMATIONS.bake.frames * BAKE_FRAME_MS}ms steps(${PIXEL_COW_ANIMATIONS.bake.frames}, jump-none) ${BAKE_MORPH_AT}ms both,
    bake-morph-on var(--show) step-end both;
}
.bake-sprite .bake-idle { background-position-y: ${bakeRow("idle")}; animation: bake-row-idle ${PIXEL_COW_ANIMATIONS.idle.frames * BAKE_FRAME_MS}ms steps(${PIXEL_COW_ANIMATIONS.idle.frames}) infinite, bake-idle-on var(--show) step-end both; }
.bake-sprite .bake-move { background-position-y: ${bakeRow("move")}; animation: bake-row-move ${PIXEL_COW_ANIMATIONS.move.frames * BAKE_FRAME_MS}ms steps(${PIXEL_COW_ANIMATIONS.move.frames}) infinite, bake-move-on var(--show) step-end both; }
@keyframes bake {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  20%, 100% { transform: translateX(calc(50vw - 90px)); }
}
@keyframes bake-shake {
  ${bakeShake()}
}
@keyframes bake-gone { 0% { opacity: 1; } ${bakeAt(BAKE_FLASH_AT)}, 100% { opacity: 0; } }
@keyframes bake-gasp { 0% { opacity: 0; } ${bakeAt(BAKE_GASP_AT)} { opacity: 1; } ${bakeAt(BAKE_FLASH_AT)}, 100% { opacity: 0; } }
@keyframes bake-glints { 0% { opacity: 0; } ${bakeAt(BAKE_GASP_AT + 400)} { opacity: 1; } ${bakeAt(BAKE_MORPH_AT)}, 100% { opacity: 0; } }
@keyframes bake-twinkle { from { scale: 0.5; rotate: 0deg; } to { scale: 1.2; rotate: 45deg; } }
@keyframes bake-pixel {
  0%, ${bakeAt(BAKE_LEAVE_AT)} { transform: translateX(calc(50vw - 97px)); }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes bake-moo { 0% { opacity: 0; } ${bakeAt(BAKE_MORPH_END + 300)} { opacity: 1; } }
@keyframes bake-morph { from { background-position-x: 0; } to { background-position-x: ${-(PIXEL_COW_ANIMATIONS.bake.frames - 1) * BAKE_CELL}px; } }
@keyframes bake-row-idle { from { background-position-x: 0; } to { background-position-x: ${-PIXEL_COW_ANIMATIONS.idle.frames * BAKE_CELL}px; } }
@keyframes bake-row-move { from { background-position-x: 0; } to { background-position-x: ${-PIXEL_COW_ANIMATIONS.move.frames * BAKE_CELL}px; } }
@keyframes bake-morph-on { 0% { opacity: 0; } ${bakeAt(BAKE_MORPH_AT)} { opacity: 1; } ${bakeAt(BAKE_MORPH_END)}, 100% { opacity: 0; } }
@keyframes bake-idle-on { 0% { opacity: 0; } ${bakeAt(BAKE_MORPH_END)} { opacity: 1; } ${bakeAt(BAKE_LEAVE_AT)}, 100% { opacity: 0; } }
@keyframes bake-move-on { 0% { opacity: 0; } ${bakeAt(BAKE_LEAVE_AT)}, 100% { opacity: 1; } }
`,
  build: (moo) => {
    const ascii = cowBody();
    for (const glint of ["✦", "✧", "✦", "✧"]) ascii.append(el("span", { class: "bake-glint" }, glint));
    const sprite = el("div", { class: "bake-sprite" });
    sprite.append(el("span", { class: "bake-morph" }), el("span", { class: "bake-idle" }), el("span", { class: "bake-move" }));
    return [actor("bake", bubble("What's happening to me??"), ascii), actor("bake-pixel", bubble(moo), sprite)];
  },
};

/** Every trick's show, by the trick's name. */
export const TRICK_SHOWS: Record<CowTrick, Show> = {
  walk,
  backwards,
  gallop,
  stare,
  trip,
  peekaboo,
  stampede,
  abduction,
  skateboard,
  parachute,
  fence,
  tetris,
  bulletTime,
  rocket,
  mitosis,
  milkCarton,
  synchro,
  cannon,
  butter,
  magician,
  ghost,
  dj,
  flip3d,
  hungry,
  balloon,
  surf,
  bull,
  bake,
  ascension,
  parade,
};
