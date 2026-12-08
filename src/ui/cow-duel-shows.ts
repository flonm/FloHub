import type { ConflictLines } from "../core/cow-families";
import { el } from "./dom";
import { actor, bubble, cowWith, otherCow, otherCowWith, prop, SANS, type Show } from "./cow-parts";

/**
 * The grander squabbles over a merge conflict: duels, contests and the legendary ones.
 */

/**
 * The rules both cows of a duel share: the right one faces left, the left one speaks first and higher up, so the two
 * bubbles never cover each other however close the cows stand, and both bubbles go once the cows are leaving.
 * @param name The show.
 * @param moo When the left cow speaks, in percent of the show.
 * @param reply When the right one answers.
 * @param until When both fall silent.
 * @param lift How far above her the lower bubble floats, for cows wearing hats.
 * @param stagger How much higher the left cow's bubble floats than the reply.
 * @returns The CSS.
 */
function duo(name: string, moo: number, reply: number, until: number, lift = 4, stagger = 30): string {
  return `
.${name}-right .body { scale: -1 1; }
.${name}-left .moo, .${name}-right .moo { position: absolute; margin: 0; }
.${name}-left .moo { left: 56px; bottom: calc(100% + ${lift + stagger}px); animation: ${name}-moo var(--show) step-end both; }
.${name}-right .moo { right: 56px; bottom: calc(100% + ${lift}px); animation: ${name}-reply var(--show) step-end both; }
@keyframes ${name}-moo { 0% { opacity: 0; } ${moo}% { opacity: 1; } ${until}%, 100% { opacity: 0; } }
@keyframes ${name}-reply { 0% { opacity: 0; } ${reply}% { opacity: 1; } ${until}%, 100% { opacity: 0; } }`;
}

/**
 * @param count How many bits fly.
 * @param radius How far they fly, at the most.
 * @param from The first direction, in degrees counter-clockwise from the right.
 * @param to The last direction.
 * @returns Where each bit flies to, x then y in pixels, y down, spread evenly with a little variety in reach.
 */
function scatter(count: number, radius: number, from = 0, to = 360): [number, number][] {
  return Array.from({ length: count }, (_, index) => {
    const angle = ((from + ((to - from) * (index + 0.5)) / count) * Math.PI) / 180;
    const length = radius * (0.6 + (0.4 * ((index * 7) % 5)) / 4);
    return [Math.round(Math.cos(angle) * length), Math.round(-Math.sin(angle) * length)];
  });
}

/** @param value A percentage. @returns It, rounded for a keyframe. */
function pct(value: number): string {
  return `${Math.round(value * 100) / 100}%`;
}

/**
 * @param name The keyframes' name.
 * @param at When the ground jolts, in percent of the show.
 * @param px How hard.
 * @returns Keyframes that shake whatever runs them by `translate` at each of those moments, and keep it still between.
 */
function quake(name: string, at: number[], px: number): string {
  const frames = at.flatMap((moment) => [
    `${pct(moment)} { translate: 0 0; }`,
    `${pct(moment + 0.4)} { translate: ${px}px ${-px}px; }`,
    `${pct(moment + 0.8)} { translate: ${-px}px ${px / 2}px; }`,
    `${pct(moment + 1.2)} { translate: ${px / 2}px 0; }`,
    `${pct(moment + 1.6)} { translate: 0 0; }`,
  ]);
  return `@keyframes ${name} { 0% { translate: 0 0; } ${frames.join(" ")} 100% { translate: 0 0; } }`;
}

/** The colours confetti, sparks and stars come in, in either theme. */
const BRIGHT = [
  "var(--bgColor-accent-emphasis, #0969da)",
  "var(--bgColor-success-emphasis, #1f883d)",
  "var(--bgColor-attention-emphasis, #9a6700)",
  "var(--bgColor-danger-emphasis, #cf222e)",
  "var(--bgColor-done-emphasis, #8250df)",
  "var(--bgColor-sponsors-emphasis, #bf3989)",
];

/** When the baguettes clash, as fractions of the show, and how many crumbs each clash sends flying. */
const CLASHES: [at: number, crumbs: number][] = [
  [0.31, 7],
  [0.43, 7],
  [0.56, 12],
];

/**
 * Two cows trot in with a baguette in their mouths and fence: a lunge, a parry, a double hit, each clash biting crumbs
 * off, until both hold a stub, look at it, and trot off.
 */
const baguetteDuel: Show<ConflictLines> = {
  ms: 7500,
  css: `${duo("baguetteDuel", 18, 25, 90)}
.baguetteDuel-left { animation: baguetteDuel-left var(--show) both; }
.baguetteDuel-right { animation: baguetteDuel-right var(--show) both; }
.baguetteDuel-left .body { animation: baguetteDuel-lunge-a var(--show) both; }
.baguetteDuel-right .body { animation: baguetteDuel-lunge-b var(--show) both; }
/* Held in her mouth, crust brown with the pale cuts a baguette has. */
.baguetteDuel-bread {
  position: absolute;
  left: 116px;
  top: 37px;
  width: 96px;
  height: 9px;
  box-sizing: border-box;
  border: 1px solid var(--borderColor-attention-emphasis, #9a6700);
  border-radius: 6px;
  background:
    repeating-linear-gradient(120deg, transparent 0 11px, var(--bgColor-attention-muted, #fff8c5) 11px 13px),
    var(--bgColor-attention-emphasis, #9a6700);
  transform-origin: 3px 50%;
}
.baguetteDuel-left .baguetteDuel-bread { animation: baguetteDuel-swing-a var(--show) both, baguetteDuel-bitten-a var(--show) both; }
.baguetteDuel-right .baguetteDuel-bread { animation: baguetteDuel-swing-b var(--show) both, baguetteDuel-bitten-b var(--show) both; }
.baguetteDuel-crumbs { left: 50vw; bottom: 60px; }
.baguetteDuel-crumb {
  position: absolute;
  width: 5px;
  height: 4px;
  border-radius: 2px;
  background: var(--bgColor-attention-emphasis, #9a6700);
  animation: baguetteDuel-crumb calc(var(--show) * 0.2) ease-out calc(var(--show) * var(--at)) both;
}
@keyframes baguetteDuel-left {
  0% { transform: translateX(calc(var(--offstage-left) - 120px)); animation-timing-function: ease-out; }
  18%, 80% { transform: translateX(calc(50vw - 262px)); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(var(--offstage-left) - 120px)); }
}
@keyframes baguetteDuel-right {
  0% { transform: translateX(calc(var(--offstage-right) + 120px)); animation-timing-function: ease-out; }
  18%, 80% { transform: translateX(calc(50vw + 121px)); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(var(--offstage-right) + 120px)); }
}
/* Her stance: en garde, a lunge at the first clash, pushed back at the second, both lunging at the third. */
@keyframes baguetteDuel-lunge-a {
  0%, 20% { transform: none; }
  24%, 27% { transform: translateX(-10px); }
  31% { transform: translateX(46px) rotate(4deg); }
  35%, 40% { transform: translateX(-4px); }
  43% { transform: translateX(-18px) rotate(-3deg); }
  47%, 52% { transform: none; }
  56% { transform: translateX(48px) rotate(4deg); }
  60%, 79% { transform: none; }
  80%, 100% { transform: scaleX(-1); }
}
@keyframes baguetteDuel-lunge-b {
  0%, 20% { transform: none; }
  24%, 27% { transform: translateX(-10px); }
  31% { transform: translateX(-18px) rotate(-3deg); }
  35%, 40% { transform: translateX(-4px); }
  43% { transform: translateX(46px) rotate(4deg); }
  47%, 52% { transform: none; }
  56% { transform: translateX(48px) rotate(4deg); }
  60%, 79% { transform: none; }
  80%, 100% { transform: scaleX(-1); }
}
/* Drooping while she walks, raised en garde, thrust level, swept up to parry, and held up at the end to look at. */
@keyframes baguetteDuel-swing-a {
  0%, 20% { rotate: 18deg; }
  24%, 28% { rotate: -25deg; }
  31% { rotate: 2deg; }
  35%, 40% { rotate: -20deg; }
  43% { rotate: -52deg; }
  47%, 53% { rotate: -20deg; }
  56% { rotate: -4deg; }
  60% { rotate: -25deg; }
  64%, 77% { rotate: -35deg; }
  80%, 100% { rotate: 18deg; }
}
@keyframes baguetteDuel-swing-b {
  0%, 20% { rotate: 18deg; }
  24%, 28% { rotate: -25deg; }
  31% { rotate: -52deg; }
  35%, 40% { rotate: -20deg; }
  43% { rotate: 2deg; }
  47%, 53% { rotate: -20deg; }
  56% { rotate: -4deg; }
  60% { rotate: -25deg; }
  64%, 77% { rotate: -35deg; }
  80%, 100% { rotate: 18deg; }
}
@keyframes baguetteDuel-bitten-a { 0%, 43% { width: 96px; } 44.5%, 56% { width: 60px; } 57.5%, 100% { width: 26px; } }
@keyframes baguetteDuel-bitten-b { 0%, 31% { width: 96px; } 32.5%, 56% { width: 64px; } 57.5%, 100% { width: 26px; } }
@keyframes baguetteDuel-crumb {
  0% { opacity: 0; translate: 0 0; rotate: 0deg; }
  2% { opacity: 1; }
  45% { opacity: 1; translate: var(--x) var(--y); }
  100% { opacity: 0; translate: calc(var(--x) * 1.5) 50px; rotate: 320deg; }
}
`,
  build: (left, right) => [
    actor(
      "baguetteDuel-crumbs",
      ...CLASHES.flatMap(([at, count]) =>
        scatter(count, 70, 15, 165).map(([x, y]) =>
          el("span", { class: "baguetteDuel-crumb", style: `--x: ${x}px; --y: ${y}px; --at: ${at}` }),
        ),
      ),
    ),
    actor("baguetteDuel-left", bubble(left), cowWith(prop("baguetteDuel-bread"))),
    actor("baguetteDuel-right", bubble(right), otherCowWith(prop("baguetteDuel-bread"))),
  ],
};

/** Where the knight hops on the board, when (in percent of the show), and whose it becomes: the left cow's or the right's. */
const KNIGHT_HOPS: [from: number, to: number, col: number, row: number, side: "a" | "b"][] = [
  [29, 31, 4, 2, "b"],
  [37, 39, 2, 1, "a"],
  [45, 47, 4, 3, "b"],
  [51, 53, 1, 2, "a"],
  [56, 58, 4, 1, "b"],
  [60.5, 62.5, 2, 2, "a"],
  [74, 77, 2.5, -1.45, "a"],
];

/** The square the knight starts on. */
const KNIGHT_START = [2, 3] as const;

/** @param col A column on the board. @param row A row. @returns Where that square is, from the board's corner. */
function square(col: number, row: number): string {
  return `${col * 18}px ${row * 18}px`;
}

/** @param side Whose reach. @returns Keyframes for her leaning in just before each hop that makes the knight hers. */
function reach(side: "a" | "b"): string {
  return KNIGHT_HOPS.filter((hop) => hop[4] === side && hop[3] >= 0)
    .flatMap(([from]) => [
      `${pct(from - 3)} { transform: none; }`,
      `${pct(from - 1)}, ${pct(from + 0.5)} { transform: translateX(16px) rotate(9deg); }`,
      `${pct(from + 3)} { transform: none; }`,
    ])
    .join(" ");
}

/** @returns The knight's hops, its colour changing hands at the top of each, and each cow's reach for it. */
function knightKeyframes(): string {
  const hops = [`0% { translate: ${square(...KNIGHT_START)}; }`];
  const colours = ["0% { color: var(--fgColor-accent, #0969da); }"];
  let [col, row]: readonly number[] = KNIGHT_START;
  for (const [from, to, toCol, toRow, side] of KNIGHT_HOPS) {
    const middle = (from + to) / 2;
    hops.push(
      `${pct(from)} { translate: ${square(col, row)}; animation-timing-function: ease-out; }`,
      `${pct(middle)} { translate: ${(col + toCol) * 9}px ${(row + toRow) * 9 - 22}px; animation-timing-function: ease-in; }`,
      `${pct(to)} { translate: ${square(toCol, toRow)}; }`,
    );
    colours.push(`${pct(middle)} { color: ${side === "a" ? "var(--fgColor-accent, #0969da)" : "var(--fgColor-danger, #d1242f)"}; }`);
    [col, row] = [toCol, toRow];
  }
  return `
@keyframes chess-hop { ${hops.join(" ")} 100% { translate: ${square(col, row)}; } }
@keyframes chess-colour { ${colours.join(" ")} }
@keyframes chess-reach-a { 0% { transform: none; } ${reach("a")} 81% { transform: none; } 82%, 100% { transform: scaleX(-1); } }
@keyframes chess-reach-b { 0% { transform: none; } ${reach("b")} 81% { transform: none; } 82%, 100% { transform: scaleX(-1); } }`;
}

/** The pieces that sit still on the board, by column and row: the knight is the only one anyone wants. */
const PIECES: [piece: string, col: number, row: number][] = [
  ["♜", 0, 0],
  ["♝", 5, 1],
  ["♙", 1, 4],
  ["♙", 3, 4],
  ["♚", 5, 5],
  ["♛", 0, 5],
];

/**
 * A chessboard rises between two cows; both lean in for the same knight, which hops back and forth and changes colour
 * with each, "CHECK?" pops up over both, and the knight ends up perched on top of the board as they give up.
 */
const chess: Show<ConflictLines> = {
  ms: 8500,
  css: `${duo("chess", 20, 27, 90, 64)}
.chess-left { animation: chess-left var(--show) both; }
.chess-right { animation: chess-right var(--show) both; }
.chess-left .body { animation: chess-reach-a var(--show) both; }
.chess-right .body { animation: chess-reach-b var(--show) both; }
.chess-board { left: calc(50vw - 57px); align-items: center; transform-origin: 50% 100%; animation: chess-board var(--show) both; }
.chess-grid {
  position: relative;
  width: 108px;
  height: 108px;
  border: 3px solid var(--borderColor-emphasis, #818b98);
  border-radius: 4px;
  background:
    repeating-conic-gradient(var(--borderColor-default, #d1d9e0) 0 25%, transparent 0 50%) 0 0 / 36px 36px,
    var(--bgColor-default, #ffffff);
  box-shadow: var(--shadow-floating-small, 0 1px 3px rgba(31, 35, 40, 0.12));
}
.chess-piece, .chess-knight {
  position: absolute;
  left: 0;
  top: 0;
  width: 18px;
  font: 16px/18px ${SANS};
  text-align: center;
  color: var(--fgColor-muted, #59636e);
}
.chess-knight {
  font-size: 22px;
  font-weight: 700;
  text-shadow: 0 0 2px var(--bgColor-default, #ffffff), 0 0 2px var(--bgColor-default, #ffffff);
  animation: chess-hop var(--show) both, chess-colour var(--show) step-end both, chess-wobble var(--show) both;
}
.chess-stand { width: 10px; height: 18px; background: var(--borderColor-emphasis, #818b98); }
.chess-foot { width: 64px; height: 6px; border-radius: 3px; background: var(--borderColor-emphasis, #818b98); }
.chess-check {
  bottom: 118px;
  padding: 2px 10px;
  border: 1px solid var(--team);
  border-radius: 12px;
  background: var(--bgColor-default, #ffffff);
  color: var(--team);
  font: 800 15px/1.4 ${SANS};
  white-space: nowrap;
  animation: chess-check var(--show) both;
}
.chess-check-a { --team: var(--fgColor-accent, #0969da); left: calc(50vw - 160px); }
.chess-check-b { --team: var(--fgColor-danger, #d1242f); left: calc(50vw + 82px); animation-delay: calc(var(--show) * 0.035); }
@keyframes chess-left {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  18%, 82% { transform: translateX(calc(50vw - 216px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes chess-right {
  0% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  18%, 82% { transform: translateX(calc(50vw + 75px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes chess-board {
  0%, 6% { opacity: 0; transform: scaleY(0.2); }
  12% { opacity: 1; transform: scaleY(1.06); }
  15%, 88% { opacity: 1; transform: none; }
  96%, 100% { opacity: 0; transform: scaleY(0.2); }
}
/* Perched on the frame, it teeters. */
@keyframes chess-wobble { 0%, 77% { rotate: 0deg; } 79% { rotate: -14deg; } 81% { rotate: 10deg; } 83% { rotate: -5deg; } 85%, 100% { rotate: 0deg; } }
@keyframes chess-check {
  0%, 62% { opacity: 0; scale: 0.3; }
  64% { opacity: 1; scale: 1.3; }
  67%, 78% { opacity: 1; scale: 1; }
  81%, 100% { opacity: 0; scale: 1; }
}
${knightKeyframes()}
`,
  build: (left, right) => {
    const grid = el("div", { class: "chess-grid" });
    grid.append(
      ...PIECES.map(([piece, col, row]) =>
        el("span", { class: "chess-piece", style: `left: ${col * 18}px; top: ${row * 18}px` }, `${piece}︎`),
      ),
      el("span", { class: "chess-knight" }, "♞︎"),
    );
    return [
      actor("chess-board", grid, el("div", { class: "chess-stand" }), el("div", { class: "chess-foot" })),
      actor("chess-check chess-check-a", el("span", {}, "CHECK?")),
      actor("chess-check chess-check-b", el("span", {}, "CHECK?")),
      actor("chess-left", bubble(left), cowWith()),
      actor("chess-right", bubble(right), otherCowWith()),
    ];
  },
};

/** When a stomp or a fall shakes the sumo ring, in percent of the show. */
const SUMO_JOLTS = [24, 32, 69];

/**
 * Two cows in sumo belts step into a ring, stomp till the ground shakes, push head to head, and pop out of the ring
 * backwards at the very same moment; they bow to each other and leave.
 */
const sumo: Show<ConflictLines> = {
  ms: 8500,
  css: `${duo("sumo", 18, 25, 90, 16)}
.sumo-left { --team: var(--bgColor-accent-emphasis, #0969da); animation: sumo-left var(--show) both, sumo-quake var(--show) both; }
.sumo-right { --team: var(--bgColor-danger-emphasis, #cf222e); animation: sumo-right var(--show) both, sumo-quake var(--show) both; }
.sumo-left .body, .sumo-right .body { animation: sumo-pose var(--show) both, sumo-shove var(--show) both; }
.sumo-ring {
  left: calc(50vw - 240px);
  bottom: -4px;
  width: 480px;
  height: 44px;
  box-sizing: border-box;
  border: 4px double var(--borderColor-attention-emphasis, #9a6700);
  border-radius: 50%;
  background: var(--bgColor-attention-muted, #fff8c5);
  animation: sumo-ring var(--show) both, sumo-quake var(--show) both;
}
/* The belt round her middle, its knot at the back. */
.sumo-belt {
  position: absolute;
  left: 30px;
  top: 41px;
  width: 70px;
  height: 9px;
  border-radius: 3px;
  background: var(--team);
}
.sumo-belt::after {
  content: "";
  position: absolute;
  left: -4px;
  top: 2px;
  width: 9px;
  height: 14px;
  border-radius: 2px 2px 4px 4px;
  background: var(--team);
}
.sumo-sweat { position: absolute; left: 92px; top: -8px; font-size: 14px; animation: sumo-sweat var(--show) step-end both; }
.sumo-dust { bottom: 10px; font-size: 22px; animation: sumo-dust var(--show) both; }
.sumo-dust-a { left: calc(50vw - 170px); }
.sumo-dust-b { left: calc(50vw + 140px); scale: -1 1; }
.sumo-sign {
  left: calc(50vw - 60px);
  bottom: 140px;
  padding: 4px 14px;
  border: 2px solid var(--borderColor-attention-emphasis, #9a6700);
  border-radius: 14px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 800 18px/1.4 ${SANS};
  white-space: nowrap;
  animation: sumo-sign var(--show) both;
}
@keyframes sumo-left {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  16%, 35% { transform: translateX(calc(50vw - 230px)); animation-timing-function: ease-in; }
  39%, 68% { transform: translateX(calc(50vw - 150px)); animation-timing-function: ease-out; }
  73%, 86% { transform: translateX(calc(50vw - 390px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes sumo-right {
  0% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  16%, 35% { transform: translateX(calc(50vw + 89px)); animation-timing-function: ease-in; }
  39%, 68% { transform: translateX(calc(50vw - 10px)); animation-timing-function: ease-out; }
  73%, 86% { transform: translateX(calc(50vw + 249px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
/* Two stomps with the front lifted high, a lean into the push, thrown back on her rump, a bow, and away. */
@keyframes sumo-pose {
  0%, 19% { transform: none; }
  22% { transform: translateY(-6px) rotate(-14deg); animation-timing-function: ease-in; }
  24%, 27% { transform: none; }
  30% { transform: translateY(-6px) rotate(-14deg); animation-timing-function: ease-in; }
  32%, 37% { transform: none; }
  40%, 67% { transform: rotate(5deg); }
  70% { transform: translateY(4px) rotate(-22deg); }
  75%, 78% { transform: translateY(6px) rotate(-12deg); }
  80% { transform: none; }
  82%, 85% { transform: rotate(18deg); }
  86% { transform: scaleX(-1); }
  100% { transform: scaleX(-1); }
}
/* Head to head, both move together: as one gains, the other gives way. */
@keyframes sumo-shove {
  0%, 41% { translate: 0 0; }
  45% { translate: 12px 0; }
  49% { translate: -10px 0; }
  53% { translate: 16px 0; }
  57% { translate: -16px 0; }
  60% { translate: 6px 0; }
  63% { translate: -4px 0; }
  65% { translate: 3px 0; }
  67%, 100% { translate: 0 0; }
}
@keyframes sumo-ring { 0%, 2% { opacity: 0; } 8%, 88% { opacity: 1; } 96%, 100% { opacity: 0; } }
@keyframes sumo-sweat { 0% { opacity: 0; } 50% { opacity: 1; } 68%, 100% { opacity: 0; } }
@keyframes sumo-dust {
  0%, 23.5% { opacity: 0; scale: 0.4; }
  24.5% { opacity: 1; scale: 1; }
  28%, 31.5% { opacity: 0; scale: 1.5; }
  32.5% { opacity: 1; scale: 1; }
  36%, 100% { opacity: 0; scale: 1.5; }
}
@keyframes sumo-sign {
  0%, 70% { opacity: 0; scale: 0.4; }
  73% { opacity: 1; scale: 1.25; }
  76%, 86% { opacity: 1; scale: 1; }
  90%, 100% { opacity: 0; scale: 1; }
}
${quake("sumo-quake", SUMO_JOLTS, 3)}
`,
  build: (left, right) => [
    actor("sumo-ring"),
    actor("sumo-dust sumo-dust-a", el("span", {}, "💨")),
    actor("sumo-dust sumo-dust-b", el("span", {}, "💨")),
    actor("sumo-sign", el("span", {}, "Both out!")),
    actor("sumo-left", bubble(left), cowWith(prop("sumo-belt"), prop("sumo-sweat", "💦"))),
    actor("sumo-right", bubble(right), otherCowWith(prop("sumo-belt"), prop("sumo-sweat", "💦"))),
  ],
};

/** How the tumbleweed bounces as it rolls through, as heights in pixels at percents of the show. */
const TUMBLE = [30, 34, 38, 42, 46, 50, 54];

/**
 * High noon: the light turns warm, two cows in cowboy hats face off far apart while a clock ticks to twelve and a
 * tumbleweed rolls through; they squint, the clock strikes, and they draw: a banana and a rubber duck.
 */
const standoff: Show<ConflictLines> = {
  ms: 10_000,
  css: `${duo("standoff", 24, 31, 92, 14)}
.standoff-left { animation: standoff-left var(--show) both; }
.standoff-right { animation: standoff-right var(--show) both; }
.standoff-left .body, .standoff-right .body { animation: standoff-pose var(--show) both; }
.standoff-left .cow, .standoff-right .cow { animation: trot 600ms ease-in-out infinite alternate; }
.standoff-left .open, .standoff-right .open { animation: standoff-open var(--show) step-end both; }
.standoff-left .shut, .standoff-right .shut { animation: standoff-squint var(--show) step-end both; }
.standoff-tint {
  top: 0;
  right: 0;
  bottom: 0;
  background: var(--bgColor-attention-muted, #fff8c5);
  animation: standoff-tint var(--show) both;
}
.standoff-clock { top: 7vh; bottom: auto; left: calc(50vw - 40px); align-items: center; gap: 6px; animation: standoff-clock var(--show) both; }
.standoff-face {
  position: relative;
  width: 80px;
  height: 80px;
  box-sizing: border-box;
  border: 3px solid var(--fgColor-default, #1f2328);
  border-radius: 50%;
  background:
    radial-gradient(circle, var(--fgColor-default, #1f2328) 0 4px, transparent 5px),
    var(--bgColor-default, #ffffff);
  box-shadow: var(--shadow-floating-small, 0 1px 3px rgba(31, 35, 40, 0.12));
  animation: standoff-ring var(--show) both;
}
.standoff-twelve { position: absolute; left: 0; right: 0; top: 3px; text-align: center; color: var(--fgColor-default, #1f2328); font: 700 11px/1 ${SANS}; }
.standoff-hand { position: absolute; bottom: 50%; border-radius: 2px; background: var(--fgColor-default, #1f2328); transform-origin: 50% 100%; }
.standoff-hour { left: calc(50% - 2px); width: 4px; height: 18px; animation: standoff-hour var(--show) linear both; }
.standoff-minute { left: calc(50% - 1.5px); width: 3px; height: 30px; animation: standoff-minute var(--show) both; }
.standoff-noon {
  padding: 2px 10px;
  border-radius: 10px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-danger, #d1242f);
  font: 800 15px/1.4 ${SANS};
  animation: standoff-noon var(--show) both;
}
/* A wide-brimmed hat, the colour of old leather. */
.standoff-hat {
  position: absolute;
  left: 97px;
  top: -6px;
  width: 30px;
  height: 14px;
  border-radius: 9px 9px 2px 2px;
  background: var(--bgColor-severe-emphasis, #bc4c00);
  box-shadow: inset 0 -3px 0 var(--fgColor-default, #1f2328);
}
.standoff-hat::after {
  content: "";
  position: absolute;
  left: -10px;
  right: -10px;
  bottom: -3px;
  height: 4px;
  border-radius: 4px 4px 1px 1px;
  background: var(--bgColor-severe-emphasis, #bc4c00);
}
.standoff-item { position: absolute; left: 126px; top: 4px; font-size: 32px; line-height: 1; animation: standoff-draw var(--show) both; }
.standoff-weed { animation: standoff-weed var(--show) linear both; }
.standoff-ball {
  position: relative;
  width: 42px;
  height: 42px;
  box-sizing: border-box;
  border: 2px dashed var(--fgColor-severe, #bc4c00);
  border-radius: 50%;
  animation: standoff-bounce var(--show) both, standoff-roll var(--show) linear both;
}
.standoff-ball::before, .standoff-ball::after { content: ""; position: absolute; border-radius: 50%; border: 2px dotted var(--fgColor-severe, #bc4c00); }
.standoff-ball::before { inset: 4px 8px; rotate: 35deg; }
.standoff-ball::after { inset: 12px 6px; border-style: dashed; rotate: -50deg; }
.standoff-sign {
  left: calc(50vw - 56px);
  bottom: 230px;
  color: var(--fgColor-danger, #d1242f);
  font: 900 34px/1 ${SANS};
  letter-spacing: 2px;
  text-shadow: 0 0 6px var(--bgColor-default, #ffffff);
  animation: standoff-sign var(--show) both;
}
.standoff-squeak {
  left: calc(50vw + 150px);
  bottom: 150px;
  color: var(--fgColor-default, #1f2328);
  font: italic 700 14px/1 ${SANS};
  animation: standoff-squeak var(--show) both;
}
@keyframes standoff-tint { 0% { opacity: 0; } 8%, 84% { opacity: 0.85; } 98%, 100% { opacity: 0; } }
@keyframes standoff-clock {
  0%, 2% { opacity: 0; transform: translateY(-30px); }
  8%, 86% { opacity: 1; transform: none; }
  94%, 100% { opacity: 0; transform: translateY(-30px); }
}
/* Five minutes to twelve, ticking a minute at a time until it strikes. */
@keyframes standoff-minute { 0% { rotate: -30deg; animation-timing-function: steps(5, end); } 58%, 100% { rotate: 0deg; } }
@keyframes standoff-hour { 0% { rotate: -2.5deg; } 58%, 100% { rotate: 0deg; } }
@keyframes standoff-ring {
  0%, 58% { rotate: 0deg; }
  59% { rotate: -9deg; } 60% { rotate: 9deg; } 61% { rotate: -7deg; } 62% { rotate: 6deg; } 63% { rotate: -3deg; }
  64%, 100% { rotate: 0deg; }
}
@keyframes standoff-noon { 0%, 58% { opacity: 0; scale: 0.4; } 60% { opacity: 1; scale: 1.3; } 63%, 100% { opacity: 1; scale: 1; } }
@keyframes standoff-left {
  0%, 3% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  24%, 82% { transform: translateX(calc(50vw - 330px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes standoff-right {
  0%, 3% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  24%, 82% { transform: translateX(calc(50vw + 189px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
/* Still, a twitchy hoof, a lean back as she draws, a puzzled tilt at what she drew, then she turns away. */
@keyframes standoff-pose {
  0%, 48% { transform: none; }
  50% { transform: translateX(2px); } 51% { transform: translateX(-2px); } 52% { transform: translateX(2px); }
  53% { transform: none; } 55% { transform: translateX(-2px); } 56%, 58% { transform: none; }
  60% { transform: translateX(-10px) rotate(-5deg); }
  63% { transform: none; }
  68%, 79% { transform: rotate(-7deg); }
  81% { transform: none; }
  82%, 100% { transform: scaleX(-1); }
}
@keyframes standoff-open { 0% { opacity: 1; } 36% { opacity: 0; } 58%, 100% { opacity: 1; } }
@keyframes standoff-squint { 0% { opacity: 0; } 36% { opacity: 1; } 58%, 100% { opacity: 0; } }
@keyframes standoff-draw {
  0%, 59% { opacity: 0; transform: translate(-50px, 36px) scale(0.2); }
  61% { opacity: 1; transform: translate(0, -8px) scale(1.4) rotate(-25deg); }
  64%, 100% { opacity: 1; transform: none; }
}
@keyframes standoff-weed {
  0%, 30% { transform: translateX(calc(100vw + 20px)); }
  56%, 100% { transform: translateX(-80px); }
}
@keyframes standoff-bounce {
  0% { translate: 0 0; }
  ${TUMBLE.slice(1)
    .map((end, index) => {
      const start = TUMBLE[index] ?? end;
      return `${pct((start + end) / 2)} { translate: 0 ${-26 + index * 2}px; animation-timing-function: ease-in; } ${pct(end)} { translate: 0 0; animation-timing-function: ease-out; }`;
    })
    .join("\n  ")}
  100% { translate: 0 0; }
}
@keyframes standoff-roll { 0%, 30% { rotate: 0deg; } 56%, 100% { rotate: -1080deg; } }
@keyframes standoff-sign {
  0%, 58% { opacity: 0; scale: 0.4; }
  60% { opacity: 1; scale: 1.3; }
  62%, 66% { opacity: 1; scale: 1; }
  69%, 100% { opacity: 0; scale: 1.1; }
}
@keyframes standoff-squeak {
  0%, 70% { opacity: 0; translate: 0 6px; }
  71%, 76% { opacity: 1; translate: 0 0; }
  77%, 100% { opacity: 0; translate: 0 -8px; }
}
`,
  build: (left, right) => {
    const face = el("div", { class: "standoff-face" });
    face.append(
      el("span", { class: "standoff-twelve" }, "12"),
      el("span", { class: "standoff-hand standoff-hour" }),
      el("span", { class: "standoff-hand standoff-minute" }),
    );
    return [
      actor("standoff-tint"),
      actor("standoff-clock", face, el("span", { class: "standoff-noon" }, "12:00")),
      actor("standoff-sign", el("span", {}, "DRAW!")),
      actor("standoff-squeak", el("span", {}, "squeak!")),
      actor("standoff-left", bubble(left), cowWith(prop("standoff-hat show-hat"), prop("standoff-item", "🍌"))),
      actor("standoff-right", bubble(right), otherCowWith(prop("standoff-hat"), prop("standoff-item", "🐤"))),
      actor("standoff-weed", el("div", { class: "standoff-ball" })),
    ];
  },
};

/** @returns A cow on a hobby horse, with a lance and its pennant. */
function rider(): HTMLElement {
  const lance = el("span", { class: "joust-lance" });
  lance.append(el("span", { class: "joust-pennant" }), el("div", { class: "joust-pole" }), el("span", { class: "joust-guard" }));
  return cowWith(prop("joust-stick"), prop("joust-horse", "🐴"), lance, prop("joust-dizzy", "💫"));
}

/**
 * Two cows on hobby horses ride in from both edges with striped lances and pennants, lower them and charge; they clash
 * in the middle in a burst of sparks, both bounce back spinning, sit dizzy under a one-all score, and wobble off.
 */
const joust: Show<ConflictLines> = {
  ms: 9500,
  css: `${duo("joust", 14, 20, 90, 30)}
.joust-left { --team: var(--bgColor-accent-emphasis, #0969da); animation: joust-left var(--show) both; }
.joust-right { --team: var(--bgColor-danger-emphasis, #cf222e); animation: joust-right var(--show) both; }
.joust-left .body, .joust-right .body { animation: joust-gallop 260ms ease-in-out infinite alternate, joust-spin var(--show) both; }
.joust-left .cow, .joust-right .cow { animation: none; }
/* The hobby horse: a stick from the ground behind her up to a horse's head in front. */
.joust-stick {
  position: absolute;
  left: 22px;
  top: 76px;
  width: 140px;
  height: 4px;
  border-radius: 2px;
  background: var(--fgColor-muted, #59636e);
  transform-origin: 0 50%;
  rotate: -19deg;
}
.joust-horse { position: absolute; left: 146px; top: 14px; font-size: 28px; line-height: 1; scale: -1 1; }
.joust-lance { position: absolute; left: 96px; top: 42px; width: 150px; height: 8px; transform-origin: 0 50%; animation: joust-lower var(--show) both; }
.joust-pole {
  width: 100%;
  height: 100%;
  background:
    repeating-linear-gradient(110deg, transparent 0 10px, color-mix(in srgb, var(--bgColor-default, #ffffff) 55%, transparent) 10px 16px),
    var(--team);
  clip-path: polygon(0 0, 100% 42%, 100% 58%, 0 100%);
}
.joust-guard { position: absolute; left: 4px; top: -4px; width: 6px; height: 16px; border-radius: 3px; background: var(--team); }
.joust-pennant {
  position: absolute;
  left: 40px;
  top: -14px;
  width: 26px;
  height: 14px;
  background: var(--team);
  clip-path: polygon(0 0, 100% 30%, 0 100%);
  transform-origin: 0 50%;
  animation: joust-flutter 180ms ease-in-out infinite alternate;
}
.joust-dizzy { position: absolute; left: 100px; top: -26px; font-size: 18px; animation: joust-dizzy var(--show) both; }
.joust-spark { left: calc(50vw - 30px); bottom: 26px; font-size: 52px; animation: joust-spark var(--show) both; }
.joust-flash {
  left: calc(50vw - 30px);
  bottom: 30px;
  width: 60px;
  height: 60px;
  box-sizing: border-box;
  border: 4px solid var(--borderColor-attention-emphasis, #9a6700);
  border-radius: 50%;
  animation: joust-flash var(--show) both;
}
.joust-sparks { left: 50vw; bottom: 60px; }
.joust-bit {
  position: absolute;
  font: 16px/1 ${SANS};
  color: var(--fgColor-attention, #9a6700);
  animation: joust-bit var(--show) ease-out both;
}
.joust-score {
  left: calc(50vw - 52px);
  bottom: 170px;
  padding: 4px 14px;
  border: 2px solid var(--borderColor-default, #d1d9e0);
  border-radius: 10px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 800 20px/1.3 ${SANS};
  white-space: nowrap;
  animation: joust-score var(--show) both;
}
.joust-score-a { color: var(--fgColor-accent, #0969da); }
.joust-score-b { color: var(--fgColor-danger, #d1242f); }
@keyframes joust-left {
  0% { transform: translateX(calc(var(--offstage-left) - 120px)); animation-timing-function: ease-out; }
  12%, 28% { transform: translateX(4vw); animation-timing-function: ease-in; }
  48%, 50% { transform: translateX(calc(50vw - 240px)); animation-timing-function: ease-out; }
  56% { transform: translate(calc(32vw - 120px), -70px); animation-timing-function: ease-in; }
  64%, 84% { transform: translateX(14vw); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(var(--offstage-left) - 120px)); }
}
@keyframes joust-right {
  0% { transform: translateX(calc(var(--offstage-right) + 120px)); animation-timing-function: ease-out; }
  12%, 28% { transform: translateX(calc(96vw - 141px)); animation-timing-function: ease-in; }
  48%, 50% { transform: translateX(calc(50vw + 99px)); animation-timing-function: ease-out; }
  56% { transform: translate(calc(68vw - 21px), -70px); animation-timing-function: ease-in; }
  64%, 84% { transform: translateX(calc(86vw - 141px)); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(var(--offstage-right) + 120px)); }
}
@keyframes joust-gallop { from { translate: 0 0; rotate: -2deg; } to { translate: 0 -6px; rotate: 2deg; } }
/* Thrown back head over hooves twice, then dizzy, then turned for home. */
@keyframes joust-spin {
  0%, 50% { transform: none; }
  64% { transform: rotate(-720deg); }
  68% { transform: rotate(-6deg); } 72% { transform: rotate(5deg); } 76% { transform: rotate(-5deg); } 80% { transform: rotate(4deg); }
  83% { transform: none; }
  84%, 100% { transform: scaleX(-1); }
}
/* Raised while she rides in, lowered for the charge, drooping once she's dizzy. */
@keyframes joust-lower {
  0%, 20% { rotate: -42deg; }
  27%, 48% { rotate: 0deg; }
  64%, 100% { rotate: 24deg; }
}
@keyframes joust-flutter { from { transform: scaleY(1) skewY(0deg); } to { transform: scaleY(0.7) skewY(6deg); } }
@keyframes joust-dizzy { 0%, 63% { opacity: 0; rotate: 0deg; } 65%, 83% { opacity: 1; } 70% { rotate: 25deg; } 76% { rotate: -25deg; } 82% { rotate: 20deg; } 85%, 100% { opacity: 0; rotate: 0deg; } }
@keyframes joust-spark {
  0%, 47.5% { opacity: 0; scale: 0.3; }
  48.5% { opacity: 1; scale: 1.4; }
  52% { opacity: 1; scale: 1; }
  57%, 100% { opacity: 0; scale: 1.6; }
}
@keyframes joust-flash { 0%, 47.5% { opacity: 0; scale: 0.2; } 48.5% { opacity: 1; scale: 0.6; } 56%, 100% { opacity: 0; scale: 4; } }
@keyframes joust-bit {
  0%, 47.5% { opacity: 0; translate: 0 0; scale: 0.4; }
  48.5% { opacity: 1; scale: 1.2; }
  55% { opacity: 1; translate: var(--x) var(--y); scale: 1; }
  62%, 100% { opacity: 0; translate: calc(var(--x) * 1.2) calc(var(--y) + 50px); scale: 0.6; }
}
@keyframes joust-score {
  0%, 65% { opacity: 0; scale: 0.4; }
  68% { opacity: 1; scale: 1.25; }
  71%, 84% { opacity: 1; scale: 1; }
  88%, 100% { opacity: 0; scale: 1; }
}
`,
  build: (left, right) => {
    const score = el("span");
    score.append(el("span", { class: "joust-score-a" }, "1"), " : ", el("span", { class: "joust-score-b" }, "1"));
    return [
      actor("joust-flash"),
      actor(
        "joust-sparks",
        ...scatter(10, 110).map(([x, y], index) =>
          el("span", { class: "joust-bit", style: `--x: ${x}px; --y: ${y}px` }, index % 2 === 0 ? "✦" : "✶"),
        ),
      ),
      actor("joust-score", score),
      actor("joust-left", bubble(left), rider()),
      actor("joust-right", bubble(right), otherCow(rider())),
      actor("joust-spark", el("span", {}, "💥")),
    ];
  },
};

/** How the crackling ball is pushed between the beams: its offset from the middle in pixels, at percents of the show. */
const TUG_OF_MAGIC: [at: number, offset: number][] = [
  [40, 0],
  [44, 0],
  [49, 55],
  [54, -65],
  [59, 35],
  [63, -45],
  [67, 22],
  [71, -14],
  [74, 0],
];

/** Half the gap between the two staffs' tips, which the beams cross. */
const HALF_GAP = 200;

/** @param value The style at each offset of the ball. @returns A keyframe for each of its pushes. */
function pushFrames(value: (offset: number) => string): string {
  return TUG_OF_MAGIC.map(([at, offset]) => `${pct(at)} { ${value(offset)} animation-timing-function: ease-in-out; }`).join(" ");
}

/** @returns The ball's pushes and the two beams growing and shrinking to meet it. */
function beamKeyframes(): string {
  return `
@keyframes wizardDuel-push { 0%, 38% { translate: 0 0; } ${pushFrames((offset) => `translate: ${offset}px 0;`)} 100% { translate: 0 0; } }
@keyframes wizardDuel-beam-left {
  0%, 33% { width: 0; opacity: 1; }
  ${pushFrames((offset) => `width: ${HALF_GAP + offset}px;`)}
  78% { width: ${HALF_GAP}px; opacity: 1; }
  79%, 100% { width: ${HALF_GAP}px; opacity: 0; }
}
@keyframes wizardDuel-beam-right {
  0%, 33% { width: 0; opacity: 1; }
  ${pushFrames((offset) => `width: ${HALF_GAP - offset}px;`)}
  78% { width: ${HALF_GAP}px; opacity: 1; }
  79%, 100% { width: ${HALF_GAP}px; opacity: 0; }
}`;
}

/** @returns A cow in a pointed hat, with a staff. */
function wizard(): HTMLElement {
  const hat = el("span", { class: "wizardDuel-hat show-hat" });
  hat.append(el("span", { class: "wizardDuel-cone" }, "★"), el("span", { class: "wizardDuel-brim" }));
  return cowWith(prop("wizardDuel-staff"), hat);
}

/**
 * Two cows in pointed hats raise their staffs; a beam from each meets in the middle at a crackling ball that is shoved
 * back and forth until it swells and bursts into stars, blowing their hats askew, and they walk off.
 */
const wizardDuel: Show<ConflictLines> = {
  ms: 10_000,
  css: `${duo("wizardDuel", 20, 27, 92, 44)}
.wizardDuel-left { --team: var(--bgColor-accent-emphasis, #0969da); --glow: var(--fgColor-accent, #0969da); animation: wizardDuel-left var(--show) both; }
.wizardDuel-right { --team: var(--bgColor-done-emphasis, #8250df); --glow: var(--fgColor-done, #8250df); animation: wizardDuel-right var(--show) both; }
.wizardDuel-left .body, .wizardDuel-right .body { animation: wizardDuel-pose var(--show) both; }
/* A tall pointed hat, its tip bent back, with a star on it. */
.wizardDuel-hat { position: absolute; left: 88px; top: -50px; width: 48px; height: 62px; transform-origin: 50% 100%; animation: wizardDuel-hat var(--show) both; }
.wizardDuel-cone {
  position: absolute;
  left: 7px;
  bottom: 3px;
  width: 34px;
  height: 58px;
  box-sizing: border-box;
  padding-top: 30px;
  background: var(--team);
  clip-path: polygon(30% 0, 100% 100%, 0 100%);
  color: var(--bgColor-attention-muted, #fff8c5);
  font: 11px/1 ${SANS};
  text-align: center;
}
.wizardDuel-brim { position: absolute; left: 0; right: 0; bottom: 0; height: 5px; border-radius: 3px; background: var(--team); }
.wizardDuel-staff {
  position: absolute;
  left: 128px;
  top: -14px;
  width: 4px;
  height: 84px;
  border-radius: 2px;
  background: var(--bgColor-severe-emphasis, #bc4c00);
  transform-origin: 50% 85%;
  animation: wizardDuel-wave var(--show) both;
}
.wizardDuel-staff::before {
  content: "";
  position: absolute;
  left: -5px;
  top: -12px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--team);
  box-shadow: 0 0 10px 3px var(--glow);
}
.wizardDuel-beam { bottom: 116px; height: 8px; border-radius: 4px; box-shadow: 0 0 12px var(--glow); }
.wizardDuel-beam-left {
  --glow: var(--fgColor-accent, #0969da);
  left: calc(50vw - ${HALF_GAP}px);
  background: linear-gradient(90deg, var(--bgColor-accent-emphasis, #0969da), var(--bgColor-attention-emphasis, #9a6700));
  animation: wizardDuel-beam-left var(--show) linear both, wizardDuel-crackle 110ms linear infinite alternate;
}
.wizardDuel-beam-right {
  --glow: var(--fgColor-done, #8250df);
  left: auto;
  right: calc(50vw - ${HALF_GAP}px);
  background: linear-gradient(270deg, var(--bgColor-done-emphasis, #8250df), var(--bgColor-attention-emphasis, #9a6700));
  animation: wizardDuel-beam-right var(--show) linear both, wizardDuel-crackle 130ms linear infinite alternate;
}
.wizardDuel-ball { left: calc(50vw - 24px); bottom: 96px; width: 48px; height: 48px; animation: wizardDuel-push var(--show) both; }
.wizardDuel-core {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(circle, var(--fgColor-onEmphasis, #ffffff) 0 22%, var(--bgColor-attention-emphasis, #9a6700) 50%, transparent 72%);
  box-shadow: 0 0 22px 6px var(--borderColor-attention-emphasis, #9a6700);
  animation: wizardDuel-swell var(--show) both;
}
.wizardDuel-bolts { position: absolute; inset: -14px; font: 15px/1 ${SANS}; animation: wizardDuel-orbit 500ms linear infinite, wizardDuel-swell var(--show) both; }
.wizardDuel-bolts span { position: absolute; }
.wizardDuel-bolts span:nth-child(1) { left: 0; top: 0; }
.wizardDuel-bolts span:nth-child(2) { right: 0; top: 8px; }
.wizardDuel-bolts span:nth-child(3) { left: 30px; bottom: 0; }
.wizardDuel-flash {
  left: calc(50vw - 40px);
  bottom: 80px;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--bgColor-attention-muted, #fff8c5) 0 30%, var(--bgColor-attention-emphasis, #9a6700) 60%, transparent 70%);
  animation: wizardDuel-flash var(--show) both;
}
.wizardDuel-stars { left: 50vw; bottom: 112px; }
.wizardDuel-star { position: absolute; font: 20px/1 ${SANS}; animation: wizardDuel-star var(--show) ease-out both; }
@keyframes wizardDuel-left {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  18%, 86% { transform: translateX(calc(50vw - 330px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes wizardDuel-right {
  0% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  18%, 86% { transform: translateX(calc(50vw + 189px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
/* Straining while the beams lock, blown back by the burst, then turned to go. */
@keyframes wizardDuel-pose {
  0%, 40% { transform: none; }
  48% { transform: translateY(1px); } 52% { transform: translateY(-1px); } 60% { transform: translateY(1px); } 70% { transform: translateY(-1px); }
  78% { transform: none; }
  80% { transform: translateX(-30px) rotate(-10deg); }
  84%, 85% { transform: translateX(-12px); }
  86%, 100% { transform: scaleX(-1); }
}
/* A flourish of the staff before the beam, back upright when it fires. */
@keyframes wizardDuel-wave {
  0%, 22% { rotate: 0deg; }
  25% { rotate: -22deg; } 28% { rotate: 14deg; } 31% { rotate: -6deg; }
  33%, 100% { rotate: 0deg; }
}
@keyframes wizardDuel-hat {
  0%, 78% { transform: none; }
  80% { transform: translate(-10px, -26px) rotate(-40deg); }
  84%, 100% { transform: translate(-6px, -2px) rotate(-24deg); }
}
@keyframes wizardDuel-crackle { from { scale: 1 0.7; } to { scale: 1 1.4; } }
@keyframes wizardDuel-orbit { to { rotate: 360deg; } }
@keyframes wizardDuel-swell {
  0%, 38% { opacity: 0; scale: 0; }
  40% { opacity: 1; scale: 1.2; }
  42%, 72% { opacity: 1; scale: 1; }
  74% { scale: 1.3; } 75% { scale: 1.15; } 76% { scale: 1.6; } 77% { scale: 1.45; }
  78% { opacity: 1; scale: 1.9; }
  79%, 100% { opacity: 0; scale: 2.6; }
}
@keyframes wizardDuel-flash { 0%, 77.5% { opacity: 0; scale: 0.3; } 79% { opacity: 1; scale: 1.6; } 86%, 100% { opacity: 0; scale: 4; } }
@keyframes wizardDuel-star {
  0%, 78% { opacity: 0; translate: 0 0; scale: 0.3; rotate: 0deg; }
  79% { opacity: 1; scale: 1.4; }
  87% { opacity: 1; translate: var(--x) var(--y); scale: 1; rotate: 180deg; }
  95%, 100% { opacity: 0; translate: calc(var(--x) * 1.15) calc(var(--y) + 60px); scale: 0.7; rotate: 300deg; }
}
${beamKeyframes()}
`,
  build: (left, right) => {
    const core = el("div", { class: "wizardDuel-core" });
    const bolts = el("div", { class: "wizardDuel-bolts" });
    bolts.append(el("span", {}, "⚡"), el("span", {}, "⚡"), el("span", {}, "⚡"));
    const colours = ["var(--fgColor-accent, #0969da)", "var(--fgColor-done, #8250df)", "var(--fgColor-attention, #9a6700)"];
    return [
      actor("wizardDuel-beam wizardDuel-beam-left"),
      actor("wizardDuel-beam wizardDuel-beam-right"),
      actor("wizardDuel-ball", core, bolts),
      actor("wizardDuel-flash"),
      actor(
        "wizardDuel-stars",
        ...scatter(16, 190, 0, 360).map(([x, y], index) =>
          el(
            "span",
            { class: "wizardDuel-star", style: `--x: ${x}px; --y: ${y}px; color: ${colours[index % 3]}` },
            index % 2 === 0 ? "★" : "✦",
          ),
        ),
      ),
      actor("wizardDuel-left", bubble(left), wizard()),
      actor("wizardDuel-right", bubble(right), otherCow(wizard())),
    ];
  },
};

/** Where the sparkles twinkle around the floating hat, in pixels from its corner, and when each starts, in seconds. */
const TWINKLES: [x: number, y: number, delay: number][] = [
  [-26, -10, 0],
  [80, -18, -0.4],
  [-18, 30, -0.8],
  [86, 24, -0.2],
  [30, -34, -0.6],
  [40, 44, -1],
];

/** How many pieces of confetti fall once the hat is shared. */
const CONFETTI = 40;

/** @returns The strut she leaves with: chin up, bouncing on every step, facing away from the other. */
function strutKeyframes(): string {
  const steps = Array.from({ length: 10 }, (_, index) => {
    const at = 71 + index * 2.9;
    return `${pct(at)} { transform: scaleX(-1) rotate(-7deg) translateY(${index % 2 === 0 ? -7 : 0}px); }`;
  });
  return `
@keyframes partyHat-pose {
  0%, 26% { transform: none; }
  29%, 33% { transform: rotate(7deg); }
  36%, 39% { transform: rotate(-5deg); }
  41%, 58% { transform: rotate(-9deg); }
  61% { transform: translateX(-34px) rotate(-20deg); }
  64%, 66% { transform: translateX(-26px) rotate(-6deg); }
  68% { transform: translateX(-26px); }
  70% { transform: scaleX(-1) rotate(-7deg); }
  ${steps.join(" ")}
  100% { transform: scaleX(-1) rotate(-7deg); }
}`;
}

/**
 * Under a spotlight, a shining paper party hat floats down out of nowhere; two cows rush in, both grab it and tug until it
 * rips in two, and each struts off wearing its half proudly while confetti falls.
 */
const partyHat: Show<ConflictLines> = {
  ms: 11_500,
  css: `${duo("partyHat", 33, 40, 94, 48)}
.partyHat-left { animation: partyHat-left var(--show) both; }
.partyHat-right { animation: partyHat-right var(--show) both; }
.partyHat-left .body, .partyHat-right .body { animation: partyHat-pose var(--show) both, partyHat-tug var(--show) both; }
.partyHat-spot {
  top: 0;
  bottom: 0;
  left: calc(50vw - 150px);
  width: 300px;
  background: linear-gradient(var(--bgColor-attention-emphasis, #9a6700), var(--bgColor-attention-muted, #fff8c5));
  clip-path: polygon(44% 0, 56% 0, 100% 100%, 0 100%);
  animation: partyHat-spot var(--show) both;
}
.partyHat-pool {
  left: calc(50vw - 170px);
  bottom: 2px;
  width: 340px;
  height: 36px;
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--bgColor-attention-emphasis, #9a6700), transparent);
  animation: partyHat-spot var(--show) both;
}
/* Its golden glow follows the paper's points, since the glow sits outside the shape that cuts them. */
.partyHat-hat {
  left: calc(50vw - 36px);
  bottom: 112px;
  filter: drop-shadow(0 0 5px var(--bgColor-attention-emphasis, #9a6700)) drop-shadow(0 0 12px var(--bgColor-attention-emphasis, #9a6700));
  animation: partyHat-float var(--show) both, partyHat-tug var(--show) both;
}
.partyHat-crown, .partyHat-half {
  overflow: hidden;
  background:
    repeating-linear-gradient(90deg, transparent 0 17px, color-mix(in srgb, var(--bgColor-default, #ffffff) 25%, transparent) 17px 18px),
    var(--bgColor-sponsors-emphasis, #bf3989);
}
.partyHat-crown {
  position: relative;
  width: 72px;
  height: 34px;
  clip-path: polygon(0 100%, 0 0, 12.5% 45%, 25% 0, 37.5% 45%, 50% 0, 62.5% 45%, 75% 0, 87.5% 45%, 100% 0, 100% 100%);
  animation: partyHat-stretch var(--show) both;
}
/* A glint that sweeps across the paper, again and again. */
.partyHat-crown::after {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  width: 18px;
  background: color-mix(in srgb, var(--bgColor-default, #ffffff) 70%, transparent);
  transform: skewX(-20deg);
  animation: partyHat-glint 1400ms ease-in-out infinite;
}
.partyHat-twinkle {
  position: absolute;
  font-size: 16px;
  line-height: 1;
  animation: partyHat-twinkle 1200ms ease-in-out infinite;
}
/* Her half of it, torn edge and all, lying hidden where she held it until it rips. */
.partyHat-half {
  position: absolute;
  left: 109px;
  top: -47px;
  width: 36px;
  height: 34px;
  clip-path: polygon(0 100%, 0 0, 25% 45%, 50% 0, 75% 45%, 100% 0, 88% 22%, 100% 40%, 84% 58%, 98% 76%, 86% 100%);
  animation: partyHat-wear var(--show) both;
}
.partyHat-rip {
  left: calc(50vw - 50px);
  bottom: 190px;
  color: var(--fgColor-danger, #d1242f);
  font: 900 26px/1 ${SANS};
  letter-spacing: 1px;
  text-shadow: 0 0 6px var(--bgColor-default, #ffffff);
  animation: partyHat-rip var(--show) both;
}
.partyHat-scraps { left: 50vw; bottom: 128px; }
.partyHat-scrap {
  position: absolute;
  width: 6px;
  height: 5px;
  background: var(--bgColor-sponsors-emphasis, #bf3989);
  animation: partyHat-scrap var(--show) ease-out both;
}
.partyHat-confetti { top: 0; right: 0; bottom: 0; }
.partyHat-bit {
  position: absolute;
  top: -20px;
  left: var(--x);
  width: 7px;
  height: 11px;
  border-radius: 1px;
  background: var(--c);
  animation: partyHat-fall calc(var(--show) * 0.3) linear calc(var(--show) * var(--at)) both;
}
@keyframes partyHat-spot { 0%, 2% { opacity: 0; } 8%, 58% { opacity: 0.3; } 66%, 100% { opacity: 0; } }
@keyframes partyHat-float {
  0%, 2% { opacity: 0; transform: translateY(-78vh) rotate(-10deg); }
  5% { opacity: 1; transform: translateY(-74vh) rotate(-10deg); }
  10% { transform: translateY(-62vh) rotate(11deg); }
  15% { transform: translateY(-48vh) rotate(-9deg); }
  20% { transform: translateY(-34vh) rotate(8deg); }
  25% { transform: translateY(-20vh) rotate(-6deg); }
  30% { transform: translateY(-7vh) rotate(4deg); }
  35%, 59.9% { opacity: 1; transform: none; }
  60%, 100% { opacity: 0; transform: none; }
}
/* Both pull together, so as one gains, the other gives, and the hat goes with them. */
@keyframes partyHat-tug {
  0%, 41% { translate: 0 0; }
  44% { translate: -14px 0; } 47% { translate: 12px 0; } 50% { translate: -18px 0; }
  53% { translate: 16px 0; } 56% { translate: -10px 0; } 58% { translate: 8px 0; }
  59.9%, 100% { translate: 0 0; }
}
@keyframes partyHat-stretch { 0%, 52% { scale: 1 1; } 55% { scale: 1.08 0.95; } 57% { scale: 1.04 0.98; } 59% { scale: 1.14 0.92; } 60%, 100% { scale: 1 1; } }
@keyframes partyHat-glint { 0% { translate: -30px 0; } 60%, 100% { translate: 90px 0; } }
@keyframes partyHat-twinkle { 0%, 100% { opacity: 0.2; scale: 0.4; } 50% { opacity: 1; scale: 1.1; } }
@keyframes partyHat-wear {
  0%, 59.9% { opacity: 0; transform: none; }
  60% { opacity: 1; transform: none; }
  64% { opacity: 1; transform: translate(-6px, -56px) rotate(-200deg); }
  68%, 100% { opacity: 1; transform: translate(-15px, 27px) rotate(-372deg); }
}
@keyframes partyHat-rip {
  0%, 59.5% { opacity: 0; scale: 0.4; rotate: -8deg; }
  61% { opacity: 1; scale: 1.3; }
  64%, 68% { opacity: 1; scale: 1; rotate: 4deg; }
  72%, 100% { opacity: 0; scale: 1; }
}
@keyframes partyHat-scrap {
  0%, 59.5% { opacity: 0; translate: 0 0; rotate: 0deg; }
  60.5% { opacity: 1; }
  65% { opacity: 1; translate: var(--x) var(--y); rotate: 200deg; }
  72%, 100% { opacity: 0; translate: calc(var(--x) * 1.3) 110px; rotate: 400deg; }
}
@keyframes partyHat-fall {
  0% { translate: 0 0; rotate: 0deg; }
  50% { translate: var(--sway) 55vh; rotate: var(--r); }
  100% { translate: 0 calc(100vh + 40px); rotate: calc(var(--r) * 2); }
}
@keyframes partyHat-left {
  0%, 25% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  33%, 70% { transform: translateX(calc(50vw - 145px)); }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes partyHat-right {
  0%, 25% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  33%, 70% { transform: translateX(calc(50vw + 4px)); }
  100% { transform: translateX(var(--offstage-right)); }
}
${strutKeyframes()}
`,
  build: (left, right) => {
    const hat = actor(
      "partyHat-hat",
      el("div", { class: "partyHat-crown" }),
      ...TWINKLES.map(([x, y, delay]) =>
        el("span", { class: "partyHat-twinkle", style: `left: ${x}px; top: ${y}px; animation-delay: ${delay}s` }, "✨"),
      ),
    );
    const confetti = Array.from({ length: CONFETTI }, (_, index) => {
      const x = (index * 37) % 100;
      const at = 0.62 + ((index * 11) % 7) * 0.012;
      const sway = ((index * 13) % 9) * 8 - 32;
      const turn = ((index * 7) % 5) * 90 + 120;
      return el("span", {
        class: "partyHat-bit",
        style: `--x: ${x}vw; --at: ${at}; --sway: ${sway}px; --r: ${turn}deg; --c: ${BRIGHT[index % BRIGHT.length]}`,
      });
    });
    return [
      actor("partyHat-spot"),
      actor("partyHat-pool"),
      hat,
      actor("partyHat-rip", el("span", {}, "RRRIP!")),
      actor(
        "partyHat-scraps",
        ...scatter(8, 60, 20, 160).map(([x, y]) => el("span", { class: "partyHat-scrap", style: `--x: ${x}px; --y: ${y}px` })),
      ),
      actor("partyHat-left", bubble(left), cowWith(prop("partyHat-half show-hat"))),
      actor("partyHat-right", bubble(right), otherCowWith(prop("partyHat-half"))),
      actor("partyHat-confetti", ...confetti),
    ];
  },
};

/** The code the city is built of, a few characters per window. */
const CITY_CODE = "constcity=merge(main,feature);if(conflict){rebase();}for(testoftests)expect(test).toPass();returndeploy(main);";

/** The city's buildings, left to right, as columns and floors; the one in the middle is the one that falls. */
const SKYLINE: [cols: number, floors: number][] = [
  [3, 3],
  [4, 5],
  [3, 6],
  [5, 4],
  [3, 5],
  [4, 7],
  [5, 4],
  [3, 6],
  [4, 3],
  [3, 5],
  [4, 3],
];

/** Which building in {@link SKYLINE} falls over. */
const TOPPLED = 5;

/** @returns The ASCII buildings, each a box whose windows are filled with code. */
function skyline(): string[] {
  let offset = 0;
  return SKYLINE.map(([cols, floors], index) => {
    const lines = [index % 3 === 0 ? ` ${" ".repeat(Math.floor(cols / 2))}|` : "", ` ${"_".repeat(cols)} `];
    for (let floor = 0; floor < floors; floor++) {
      lines.push(`|${CITY_CODE.slice(offset, offset + cols).padEnd(cols, ";")}|`);
      offset = (offset + cols) % (CITY_CODE.length - cols);
    }
    lines.push(`|${"_".repeat(cols)}|`);
    return lines.filter(Boolean).join("\n");
  });
}

/** When each giant's hoof comes down on the way in, in percent of the show. */
const COLOSSI_STOMPS = { left: [8, 14, 20, 26, 32], right: [11, 17, 23, 29, 35] };

/** @param side Which giant. @returns How she walks in, a stomp at a time, from offstage to horns locked in the middle. */
function colossusWalk(side: "left" | "right"): string {
  const stomps = COLOSSI_STOMPS[side];
  const at = (step: number) => {
    if (step === 0) return side === "left" ? "calc(-100% - 20px)" : "calc(100vw + 20px)";
    if (step === stomps.length) return side === "left" ? "calc(50vw - 100% + 4px)" : "calc(50vw - 4px)";
    return side === "left" ? `calc(${step * 10}vw - 100%)` : `calc(${100 - step * 10}vw)`;
  };
  const walk = stomps.map((landing, index) => `${pct(landing - 4)} { transform: translateX(${at(index)}); animation-timing-function: ease-in-out; } ${pct(landing)} { transform: translateX(${at(index + 1)}); }`);
  const lift = stomps.map(
    (landing) =>
      `${pct(landing - 4)} { transform: none; } ${pct(landing - 2)} { transform: translateY(-18px) rotate(-4deg); animation-timing-function: ease-in; } ${pct(landing)} { transform: none; }`,
  );
  const tiptoe = Array.from({ length: 8 }, (_, index) => `${pct(82 + index * 2.25)} { transform: translateY(${index % 2 === 0 ? -6 : 0}px) rotate(-2deg); }`);
  return `
@keyframes colossi-walk-${side} {
  0% { transform: translateX(${at(0)}); }
  ${walk.join("\n  ")}
  80% { transform: translateX(${at(stomps.length)}); animation-timing-function: ease-in; }
  100% { transform: translateX(${at(0)}); }
}
@keyframes colossi-stomp-${side} {
  0% { transform: none; }
  ${lift.join("\n  ")}
  ${side === "left" ? "52% { transform: none; } 54% { transform: translateY(-20px) rotate(-4deg); animation-timing-function: ease-in; } 56% { transform: none; }" : ""}
  60% { transform: none; }
  63%, 80% { transform: rotate(4deg); }
  ${tiptoe.join(" ")}
  100% { transform: none; }
}`;
}

/** Everything that shakes when a giant stomps or the building lands. */
const COLOSSI_JOLTS = [...COLOSSI_STOMPS.left, ...COLOSSI_STOMPS.right, 56, 59].toSorted((a, b) => a - b);

/**
 * Two giant cows stomp in from both sides over a tiny city built of code, shaking the ground with every step; they lock
 * horns over the rooftops until one stomp knocks a building flat, then freeze, blushing, and tiptoe away.
 */
const colossi: Show<ConflictLines> = {
  ms: 12_000,
  css: `${duo("colossi", 30, 37, 92, 6, 50)}
.colossi-left, .colossi-right { --giant: clamp(15px, 2.3vw, 30px); }
.colossi-left { animation: colossi-walk-left var(--show) both, colossi-quake var(--show) both; }
.colossi-right { animation: colossi-walk-right var(--show) both, colossi-quake var(--show) both; }
.colossi-left .body { font-size: var(--giant); animation: colossi-stomp-left var(--show) both, colossi-horns var(--show) both; }
.colossi-right .body { font-size: var(--giant); animation: colossi-stomp-right var(--show) both, colossi-horns var(--show) both; }
.colossi-left .cow, .colossi-right .cow { font-size: var(--giant); animation: none; }
.colossi-left .moo, .colossi-right .moo { padding: 6px 16px; font-size: 20px; border-radius: 16px; }
/* A blush across her cheek and a drop of sweat, placed in her own font's units, for when the building falls. */
.colossi-blush {
  position: absolute;
  left: calc(12px + 7.5em);
  top: calc(6px + 2em);
  width: 0.7em;
  height: 0.35em;
  border-radius: 50%;
  background: var(--bgColor-sponsors-emphasis, #bf3989);
  animation: colossi-blush var(--show) both;
}
.colossi-sweat { position: absolute; left: calc(12px + 9.9em); top: calc(6px + 0.3em); font-size: 0.6em; animation: colossi-blush var(--show) both; }
.colossi-city {
  left: 50vw;
  align-items: flex-end;
  flex-direction: row;
  gap: 3px;
  transform: translateX(-50%);
  animation: colossi-city var(--show) both, colossi-quake var(--show) both;
}
.colossi-tower {
  padding: 0 1px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-muted, #59636e);
  font-size: 10px;
  line-height: 1.1;
}
.colossi-tower:nth-child(odd) { color: var(--fgColor-accent, #0969da); }
.colossi-fallen { transform-origin: 100% 100%; animation: colossi-topple var(--show) both; }
.colossi-boom { left: calc(50vw - 10px); bottom: 14px; font-size: 40px; animation: colossi-boom var(--show) both; }
@keyframes colossi-horns {
  0%, 37% { translate: 0 0; }
  40% { translate: 12px 0; } 43% { translate: -12px 0; } 46% { translate: 16px 0; } 49% { translate: -16px 0; } 52% { translate: 6px 0; }
  56%, 100% { translate: 0 0; }
}
@keyframes colossi-blush { 0%, 61% { opacity: 0; } 64%, 80% { opacity: 0.5; } 84%, 100% { opacity: 0; } }
@keyframes colossi-city { 0% { opacity: 0; } 4%, 90% { opacity: 1; } 98%, 100% { opacity: 0; } }
@keyframes colossi-topple {
  0%, 56% { rotate: 0deg; }
  58.5% { rotate: 94deg; animation-timing-function: ease-out; }
  60% { rotate: 84deg; animation-timing-function: ease-in; }
  61%, 100% { rotate: 90deg; }
}
@keyframes colossi-boom { 0%, 58% { opacity: 0; scale: 0.3; } 59% { opacity: 1; scale: 1.3; } 63% { opacity: 1; scale: 1; } 67%, 100% { opacity: 0; scale: 1.5; } }
${colossusWalk("left")}
${colossusWalk("right")}
${quake("colossi-quake", COLOSSI_JOLTS, 4)}
`,
  build: (left, right) => {
    const city = actor(
      "colossi-city",
      ...skyline().map((tower, index) => el("pre", { class: index === TOPPLED ? "colossi-tower colossi-fallen" : "colossi-tower" }, tower)),
    );
    return [
      actor("colossi-left", bubble(left), cowWith(prop("colossi-blush"), prop("colossi-sweat", "💧"))),
      actor("colossi-right", bubble(right), otherCowWith(prop("colossi-blush"), prop("colossi-sweat", "💧"))),
      city,
      actor("colossi-boom", el("span", {}, "💥")),
    ];
  },
};

/** The shows by the cow's name. */
export const DUEL_SHOWS = {
  baguetteDuel,
  chess,
  sumo,
  standoff,
  joust,
  wizardDuel,
  partyHat,
  colossi,
};
