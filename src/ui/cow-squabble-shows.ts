import type { ConflictLines } from "../core/cow-families";
import { el } from "./dom";
import { actor, art, bubble, cowBody, cowHead, cowWith, otherCow, otherCowWith, prop, SANS, type Show } from "./cow-parts";

/**
 * The squabbles over a merge conflict that need no props beyond what two cows can grab: everyday tussles.
 */

/**
 * Two cows trot in from both edges, meet in the middle under a sign, push head against head and back off. Neither
 * wins: the conflict is still there.
 */
const conflict: Show<ConflictLines> = {
  ms: 7000,
  css: `
.conflict-cow { animation-duration: var(--show); animation-fill-mode: both; }
.conflict-left { animation-name: conflict-left, conflict-shove; }
.conflict-right { animation-name: conflict-right, conflict-shove; }
.conflict-right .cow { scale: -1 1; }
.conflict-left .moo { animation: conflict-moo var(--show) step-end both; }
/* Out of the flow, so a long reply doesn't widen her and keep the heads apart. */
.conflict-right .moo {
  position: absolute;
  right: 64px;
  bottom: calc(100% + 4px);
  margin: 0;
  animation: conflict-reply var(--show) step-end both;
}
.conflict-sign {
  left: calc(50vw - 70px);
  bottom: 150px;
  padding: 4px 12px;
  border: 1px solid var(--borderColor-danger-emphasis, #cf222e);
  border-radius: 12px;
  background: var(--bgColor-danger-muted, #ffebe9);
  color: var(--fgColor-danger, #d1242f);
  font: 700 14px/1.4 var(--fontStack-sansSerif, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif);
  white-space: nowrap;
  animation: conflict-sign var(--show) both;
}
@keyframes conflict-left {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  28%, 70% { transform: translateX(calc(50vw - 150px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes conflict-right {
  0% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  28%, 70% { transform: translateX(calc(50vw - 10px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
/* Both move together: as one cow pushes forward, the other gives way. */
@keyframes conflict-shove {
  0%, 30%, 66%, 100% { translate: 0 0; }
  36% { translate: 14px 0; }
  42% { translate: -14px 0; }
  48% { translate: 18px 0; }
  54% { translate: -18px 0; }
  60% { translate: 8px 0; }
}
@keyframes conflict-moo { 0% { opacity: 0; } 32% { opacity: 1; } 68%, 100% { opacity: 0; } }
@keyframes conflict-reply { 0% { opacity: 0; } 40% { opacity: 1; } 68%, 100% { opacity: 0; } }
@keyframes conflict-sign {
  0%, 27% { opacity: 0; scale: 0.4; }
  30% { opacity: 1; scale: 1.3; }
  34%, 66% { opacity: 1; scale: 1; }
  70%, 100% { opacity: 0; scale: 1; }
}
`,
  build: (moo, reply) => [
    actor("conflict-sign", el("span", {}, "💥 CONFLICT")),
    actor("conflict-cow conflict-left", bubble(moo), cowBody()),
    actor("conflict-cow conflict-right", bubble(reply), otherCow(cowBody())),
  ],
};

/** How the signs over a squabble look: a bold label in a bubble, centred where its actor stands. */
const SIGN = `
  padding: 4px 12px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 12px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 700 16px/1.4 ${SANS};
  white-space: nowrap;
  box-shadow: var(--shadow-floating-small, 0 1px 3px rgba(31, 35, 40, 0.12));`;

/**
 * @param name The keyframes' name.
 * @param side The side she comes from and goes back to.
 * @param at Where she stands in between, as a length from the stage's left edge.
 * @param arrive When she gets there, in percent of the show.
 * @param leave When she sets off back.
 * @returns Keyframes that bring a cow in from offstage on her side, hold her at her place and take her back.
 */
function onAndOff(
  name: string,
  side: "left" | "right",
  at: string,
  arrive: number,
  leave: number,
): string {
  return `@keyframes ${name} {
  0% { transform: translateX(var(--offstage-${side})); animation-timing-function: ease-out; }
  ${arrive}%, ${leave}% { transform: translateX(${at}); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-${side})); }
}`;
}

/**
 * @param show The show, whose cows are `.<show>-left` and `.<show>-right`.
 * @param left When the left cow's bubble shows, in percent of the show.
 * @param right When the right cow's reply shows.
 * @param until When both go.
 * @returns The rules and keyframes that time both bubbles, the reply over the right cow's head, which faces left.
 */
function says(
  show: string,
  left: number,
  right: number,
  until: number,
): string {
  return `.${show}-left .moo { animation: ${show}-moo var(--show) step-end both; }
.${show}-right .moo { margin-left: 8px; animation: ${show}-reply var(--show) step-end both; }
@keyframes ${show}-moo { 0% { opacity: 0; } ${left}% { opacity: 1; } ${until}%, 100% { opacity: 0; } }
@keyframes ${show}-reply { 0% { opacity: 0; } ${right}% { opacity: 1; } ${until}%, 100% { opacity: 0; } }`;
}

/**
 * Two cows pull a rope with a red flag in its middle, which sways from side to side until the rope snaps; both land on
 * their backsides, dizzy, get up and leave.
 */
const tugOfWar: Show<ConflictLines> = {
  ms: 8000,
  css: `
.tugOfWar-left, .tugOfWar-right { animation-duration: var(--show); animation-fill-mode: both; }
.tugOfWar-left { --dir: 1; animation-name: tugOfWar-left, tugOfWar-sway; }
.tugOfWar-right { --dir: -1; animation-name: tugOfWar-right, tugOfWar-sway; }
.tugOfWar-right .cow { scale: -1 1; }
.tugOfWar-left .body { transform-origin: 0 100%; animation: tugOfWar-fall var(--show) both; }
.tugOfWar-right .body { transform-origin: 100% 100%; animation: tugOfWar-fall var(--show) both; }
${says("tugOfWar", 24, 32, 70)}
.tugOfWar-rope, .tugOfWar-ground {
  height: 5px;
  border-radius: 3px;
  background: repeating-linear-gradient(115deg, var(--fgColor-attention, #9a6700) 0 4px, var(--bgColor-attention-muted, #fff8c5) 4px 6px, var(--fgColor-attention, #9a6700) 6px 9px);
  box-shadow: 0 0 0 1px var(--borderColor-attention-emphasis, #9a6700);
}
.tugOfWar-rope { position: absolute; top: 38px; width: 210px; animation: tugOfWar-rope var(--show) both; }
.tugOfWar-left .tugOfWar-rope { left: 124px; transform-origin: 0 50%; }
.tugOfWar-right .tugOfWar-rope { right: 124px; transform-origin: 100% 50%; }
.tugOfWar-flag {
  position: absolute;
  left: 326px;
  top: 41px;
  width: 16px;
  height: 22px;
  margin-left: -8px;
  background: var(--bgColor-danger-emphasis, #cf222e);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
  transform-origin: 50% 0;
  animation: tugOfWar-flag var(--show) both;
}
.tugOfWar-ground { left: calc(50vw - 207px); bottom: 17px; width: 414px; animation: tugOfWar-ground var(--show) both; }
.tugOfWar-line {
  left: 50vw;
  bottom: 4px;
  height: 80px;
  border-left: 2px dashed var(--fgColor-muted, #59636e);
  animation: tugOfWar-line var(--show) both;
}
.tugOfWar-sweat {
  position: absolute;
  left: 96px;
  top: -14px;
  font-size: 14px;
  animation: tugOfWar-sweat 500ms ease-in infinite, tugOfWar-sweating var(--show) step-end both;
}
.tugOfWar-right .tugOfWar-sweat { left: auto; right: 96px; }
.tugOfWar-dizzy { position: absolute; left: 80px; top: -30px; font-size: 22px; letter-spacing: 4px; animation: tugOfWar-dizzy var(--show) both; }
.tugOfWar-right .tugOfWar-dizzy { left: auto; right: 80px; }
.tugOfWar-snap { left: 50vw; bottom: 120px; transform: translateX(-50%); ${SIGN} border-color: var(--borderColor-danger-emphasis, #cf222e); color: var(--fgColor-danger, #d1242f); animation: tugOfWar-snap var(--show) both; }
${onAndOff("tugOfWar-left", "left", "calc(50vw - 330px)", 18, 86)}
${onAndOff("tugOfWar-right", "right", "calc(50vw + 190px)", 18, 86)}
/* Both cows and the rope between them move together, so the flag swings over the line in the middle. */
@keyframes tugOfWar-sway {
  0%, 22% { translate: 0 0; }
  27% { translate: -26px 0; }
  32% { translate: 18px 0; }
  37% { translate: -34px 0; }
  42% { translate: 28px 0; }
  48% { translate: -40px 0; }
  54% { translate: 38px 0; }
  59% { translate: -16px 0; }
  63% { translate: 12px 0; }
  66%, 100% { translate: 0 0; }
}
@keyframes tugOfWar-fall {
  0%, 68% { rotate: 0deg; translate: 0 0; animation-timing-function: ease-out; }
  71% { rotate: calc(-18deg * var(--dir)); translate: calc(-46px * var(--dir)) 0; animation-timing-function: ease-in-out; }
  74%, 82% { rotate: calc(-12deg * var(--dir)); translate: calc(-40px * var(--dir)) 0; animation-timing-function: ease-in-out; }
  86%, 100% { rotate: 0deg; translate: calc(-40px * var(--dir)) 0; }
}
@keyframes tugOfWar-rope {
  0%, 18% { opacity: 0; rotate: 0deg; scale: 1 1; }
  19%, 68% { opacity: 1; rotate: 0deg; scale: 1 1; animation-timing-function: ease-out; }
  73%, 84% { opacity: 1; rotate: calc(55deg * var(--dir)); scale: 0.3 1; }
  90%, 100% { opacity: 0; rotate: calc(55deg * var(--dir)); scale: 0.3 1; }
}
@keyframes tugOfWar-flag {
  0%, 18% { opacity: 0; rotate: 0deg; translate: 0 0; }
  19%, 22% { opacity: 1; rotate: 0deg; }
  27% { rotate: 18deg; } 32% { rotate: -14deg; } 37% { rotate: 22deg; } 42% { rotate: -18deg; }
  48% { rotate: 26deg; } 54% { rotate: -24deg; } 59% { rotate: 10deg; } 63% { rotate: -8deg; }
  68% { opacity: 1; rotate: 0deg; translate: 0 0; animation-timing-function: ease-out; }
  74% { opacity: 1; rotate: 400deg; translate: 0 -110px; animation-timing-function: ease-in; }
  82% { opacity: 1; rotate: 700deg; translate: 0 20px; }
  86%, 100% { opacity: 0; rotate: 700deg; translate: 0 20px; }
}
@keyframes tugOfWar-ground { 0%, 18% { opacity: 1; } 18.5%, 100% { opacity: 0; } }
@keyframes tugOfWar-line { 0%, 12% { opacity: 0; } 16%, 86% { opacity: 1; } 92%, 100% { opacity: 0; } }
@keyframes tugOfWar-sweat { from { translate: 0 0; } to { translate: -6px 14px; } }
@keyframes tugOfWar-sweating { 0% { opacity: 0; } 30% { opacity: 1; } 68%, 100% { opacity: 0; } }
@keyframes tugOfWar-dizzy { 0%, 71% { opacity: 0; rotate: 0deg; } 73%, 84% { opacity: 1; } 74% { rotate: -12deg; } 78% { rotate: 12deg; } 82% { rotate: -12deg; } 86%, 100% { opacity: 0; rotate: 0deg; } }
@keyframes tugOfWar-snap {
  0%, 67% { opacity: 0; scale: 0.4; }
  69% { opacity: 1; scale: 1.3; }
  72%, 84% { opacity: 1; scale: 1; }
  88%, 100% { opacity: 0; scale: 1; }
}
`,
  build: (left, right) => [
    actor("tugOfWar-line"),
    actor("tugOfWar-ground"),
    actor(
      "tugOfWar-left",
      bubble(left),
      cowWith(
        prop("tugOfWar-rope"),
        prop("tugOfWar-flag"),
        prop("tugOfWar-sweat", "💦"),
        prop("tugOfWar-dizzy", "💫"),
      ),
    ),
    actor(
      "tugOfWar-right",
      bubble(right),
      otherCowWith(
        prop("tugOfWar-rope"),
        prop("tugOfWar-sweat", "💦"),
        prop("tugOfWar-dizzy", "💫"),
      ),
    ),
    actor("tugOfWar-snap", el("span", {}, "💥 SNAP!")),
  ],
};

/** The words a sign counts out before each throw, then the verdict: when each shows, and for how long, in shares of the show. */
const COUNT: [word: string, at: number, length: number, className?: string][] =
  [
    ["ROCK…", 0.21, 0.045],
    ["PAPER…", 0.26, 0.045],
    ["SCISSORS…", 0.31, 0.045],
    ["SHOOT!", 0.36, 0.05],
    ["🤝 TIE", 0.41, 0.17, "rockPaperScissors-tie"],
    ["ROCK…", 0.595, 0.028],
    ["PAPER…", 0.625, 0.028],
    ["SCISSORS…", 0.655, 0.028],
    ["SHOOT!", 0.685, 0.035],
    ["🤝 TIE. AGAIN.", 0.72, 0.17, "rockPaperScissors-tie"],
  ];

/**
 * Two cows face each other and pump their hooves three times while a sign counts; both throw rock, a sign calls a tie,
 * and a faster second round ends in rock and a tie again.
 */
const rockPaperScissors: Show<ConflictLines> = {
  ms: 7500,
  css: `
.rockPaperScissors-left { --dir: 1; animation: rockPaperScissors-left var(--show) both; }
.rockPaperScissors-right { --dir: -1; animation: rockPaperScissors-right var(--show) both; }
.rockPaperScissors-right .cow { scale: -1 1; }
${says("rockPaperScissors", 38, 43, 88)}
.rockPaperScissors-fist { position: absolute; top: 30px; font-size: 22px; line-height: 1; animation: rockPaperScissors-pump var(--show) both; }
.rockPaperScissors-left .rockPaperScissors-fist { left: 134px; }
.rockPaperScissors-right .rockPaperScissors-fist { right: 134px; }
.rockPaperScissors-count { left: 50vw; bottom: 150px; }
.rockPaperScissors-word {
  position: absolute;
  left: 0;
  bottom: 0;
  translate: -50% 0;
  ${SIGN}
  animation: rockPaperScissors-word calc(var(--show) * var(--length)) calc(var(--show) * var(--at)) both;
}
.rockPaperScissors-tie {
  border-color: var(--borderColor-attention-emphasis, #9a6700);
  background: var(--bgColor-attention-muted, #fff8c5);
  color: var(--fgColor-attention, #9a6700);
  font-size: 20px;
}
${onAndOff("rockPaperScissors-left", "left", "calc(50vw - 270px)", 16, 86)}
${onAndOff("rockPaperScissors-right", "right", "calc(50vw + 128px)", 16, 86)}
/* Down on every word of the count, and thrown forward, bigger, on the last. */
@keyframes rockPaperScissors-pump {
  0%, 17% { opacity: 0; translate: 0 0; scale: 1; }
  19% { opacity: 1; translate: 0 -16px; }
  21% { translate: 0 0; } 23.5% { translate: 0 -16px; }
  26% { translate: 0 0; } 28.5% { translate: 0 -16px; }
  31% { translate: 0 0; } 33.5% { translate: 0 -16px; scale: 1; }
  36%, 56% { translate: calc(30px * var(--dir)) -4px; scale: 1.5; }
  58% { translate: 0 -16px; scale: 1; }
  59.5% { translate: 0 0; } 61% { translate: 0 -16px; }
  62.5% { translate: 0 0; } 64% { translate: 0 -16px; }
  65.5% { translate: 0 0; } 67% { translate: 0 -16px; scale: 1; }
  68.5%, 84% { opacity: 1; translate: calc(30px * var(--dir)) -4px; scale: 1.5; }
  88%, 100% { opacity: 0; translate: 0 0; scale: 1; }
}
@keyframes rockPaperScissors-word {
  0% { opacity: 0; scale: 0.5; }
  15% { opacity: 1; scale: 1.2; }
  30%, 85% { opacity: 1; scale: 1; }
  100% { opacity: 0; scale: 1; }
}
`,
  build: (left, right) => [
    actor(
      "rockPaperScissors-count",
      ...COUNT.map(([word, at, length, className]) =>
        el(
          "span",
          {
            class: `rockPaperScissors-word ${className ?? ""}`,
            style: `--at: ${at}; --length: ${length}`,
          },
          word,
        ),
      ),
    ),
    actor(
      "rockPaperScissors-left",
      bubble(left),
      cowWith(prop("rockPaperScissors-fist", "✊")),
    ),
    actor(
      "rockPaperScissors-right",
      bubble(right),
      otherCowWith(prop("rockPaperScissors-fist", "✊")),
    ),
  ],
};

/** Feathers: where each starts from the middle, how far it drifts, when it flies and for how long, and how far it turns. */
const FEATHERS: [
  from: number,
  drift: number,
  at: number,
  length: number,
  turn: number,
][] = [
  // A few at each hit, on the head that took it.
  [40, -24, 0.27, 0.16, 120],
  [40, 30, 0.27, 0.18, -140],
  [-70, 26, 0.37, 0.16, -110],
  [-70, -34, 0.37, 0.18, 160],
  [40, 18, 0.47, 0.17, 200],
  [40, -14, 0.47, 0.15, -90],
  [-70, -20, 0.57, 0.17, 130],
  [-70, 30, 0.57, 0.15, -170],
  // The burst when both pillows split.
  [-10, -170, 0.655, 0.31, 260],
  [-10, -120, 0.66, 0.3, -200],
  [-10, -80, 0.655, 0.32, 180],
  [-10, -40, 0.665, 0.28, -240],
  [-10, -10, 0.66, 0.31, 140],
  [-10, 20, 0.655, 0.3, -160],
  [-10, 50, 0.665, 0.32, 220],
  [-10, 90, 0.66, 0.29, -280],
  [-10, 130, 0.655, 0.31, 190],
  [-10, 170, 0.66, 0.3, -210],
  [-10, -150, 0.67, 0.27, 150],
  [-10, 150, 0.67, 0.28, -130],
];

/**
 * Two cows take turns hitting each other over the head with pillows, a few feathers flying at each hit, until both swing
 * at once, the pillows burst and feathers snow down on them as they leave.
 */
const pillowFight: Show<ConflictLines> = {
  ms: 7500,
  css: `
.pillowFight-left { --dir: 1; animation: pillowFight-left var(--show) both; }
.pillowFight-right { --dir: -1; animation: pillowFight-right var(--show) both; }
.pillowFight-right .cow { scale: -1 1; }
.pillowFight-left .body { animation: pillowFight-leftMoves var(--show) both; }
.pillowFight-right .body { animation: pillowFight-rightMoves var(--show) both; }
${says("pillowFight", 28, 35, 86)}
.pillowFight-pillow {
  position: absolute;
  top: -12px;
  width: 80px;
  height: 40px;
  margin-top: -3px;
  box-sizing: border-box;
  border: 2px solid var(--borderColor-emphasis, #818b98);
  border-radius: 10px / 14px;
  background: var(--bgColor-default, #ffffff);
  box-shadow:
    inset 0 0 0 5px var(--bgColor-default, #ffffff),
    inset 0 0 0 6px var(--borderColor-default, #d1d9e0),
    inset 0 -8px 10px var(--bgColor-muted, #f6f8fa);
}
/* Over her own pillow, which she holds up over her head. */
.pillowFight-left .moo, .pillowFight-right .moo { position: relative; z-index: 1; }
.pillowFight-left .pillowFight-pillow { left: 112px; transform-origin: 0 50%; animation: pillowFight-leftSwing var(--show) both; }
.pillowFight-right .pillowFight-pillow { right: 112px; transform-origin: 100% 50%; animation: pillowFight-rightSwing var(--show) both; }
.pillowFight-feathers { left: 50vw; bottom: 84px; }
/* A white plume with a quill down its middle. */
.pillowFight-feather {
  position: absolute;
  left: var(--from);
  width: 20px;
  height: 8px;
  box-sizing: border-box;
  border: 1px solid var(--fgColor-muted, #59636e);
  border-radius: 0 100% 0 100%;
  background: linear-gradient(160deg, transparent 47%, var(--fgColor-muted, #59636e) 47% 55%, transparent 55%), var(--bgColor-default, #ffffff);
  animation: pillowFight-feather calc(var(--show) * var(--length)) calc(var(--show) * var(--at)) both;
}
${onAndOff("pillowFight-left", "left", "calc(50vw - 190px)", 18, 84)}
${onAndOff("pillowFight-right", "right", "calc(50vw + 30px)", 18, 84)}
/* Each lunges at her swings and reels back at the other's; both lunge at the last. */
@keyframes pillowFight-leftMoves {
  0%, 23% { translate: 0 0; rotate: 0deg; }
  27% { translate: 30px 0; } 30% { translate: 0 0; }
  35% { translate: 0 0; rotate: 0deg; } 37% { translate: -20px 0; rotate: -7deg; } 41% { translate: 0 0; rotate: 0deg; }
  43% { translate: 0 0; } 47% { translate: 30px 0; } 50% { translate: 0 0; }
  55% { translate: 0 0; rotate: 0deg; } 57% { translate: -20px 0; rotate: -7deg; } 61% { translate: 0 0; rotate: 0deg; }
  62% { translate: 0 0; } 65% { translate: 24px 0; } 68%, 100% { translate: -6px 0; }
}
@keyframes pillowFight-rightMoves {
  0%, 25% { translate: 0 0; rotate: 0deg; }
  27% { translate: 20px 0; rotate: 7deg; } 31% { translate: 0 0; rotate: 0deg; }
  33% { translate: 0 0; } 37% { translate: -30px 0; } 40% { translate: 0 0; }
  45% { translate: 0 0; rotate: 0deg; } 47% { translate: 20px 0; rotate: 7deg; } 51% { translate: 0 0; rotate: 0deg; }
  53% { translate: 0 0; } 57% { translate: -30px 0; } 60% { translate: 0 0; }
  62% { translate: 0 0; } 65% { translate: -24px 0; } 68%, 100% { translate: 6px 0; }
}
/* Held up behind the head, brought down over the other's, and gone in a puff once it bursts. */
@keyframes pillowFight-leftSwing {
  0%, 23% { rotate: -115deg; scale: 1 1; animation-timing-function: ease-in; }
  27% { rotate: 12deg; } 31%, 43% { rotate: -115deg; animation-timing-function: ease-in; }
  47% { rotate: 12deg; } 51%, 62% { rotate: -115deg; scale: 1 1; animation-timing-function: ease-in; }
  65% { opacity: 1; rotate: 8deg; scale: 1 1; animation-timing-function: ease-out; }
  67.5%, 100% { opacity: 0; rotate: 8deg; scale: 1.5 1.5; }
}
@keyframes pillowFight-rightSwing {
  0%, 33% { rotate: 115deg; scale: 1 1; animation-timing-function: ease-in; }
  37% { rotate: -12deg; } 41%, 53% { rotate: 115deg; animation-timing-function: ease-in; }
  57% { rotate: -12deg; } 61%, 62% { rotate: 115deg; scale: 1 1; animation-timing-function: ease-in; }
  65% { opacity: 1; rotate: -8deg; scale: 1 1; animation-timing-function: ease-out; }
  67.5%, 100% { opacity: 0; rotate: -8deg; scale: 1.5 1.5; }
}
/* Flung up and out, then rocking down to the ground like a feather does. */
@keyframes pillowFight-feather {
  0% { opacity: 0; translate: 0 0; rotate: 0deg; animation-timing-function: ease-out; }
  12% { opacity: 1; translate: calc(var(--drift) * 0.5) calc(var(--lift) * -1); rotate: calc(var(--turn) * 0.3); animation-timing-function: ease-in-out; }
  40% { translate: calc(var(--drift) * 0.8) -10px; rotate: calc(var(--turn) * -0.2); animation-timing-function: ease-in-out; }
  70% { opacity: 1; translate: calc(var(--drift) * 0.95) 30px; rotate: calc(var(--turn) * 0.4); animation-timing-function: ease-in-out; }
  100% { opacity: 0; translate: var(--drift) 62px; rotate: calc(var(--turn) * -0.1); }
}
`,
  build: (left, right) => [
    actor(
      "pillowFight-left",
      bubble(left),
      cowWith(prop("pillowFight-pillow")),
    ),
    actor(
      "pillowFight-right",
      bubble(right),
      otherCowWith(prop("pillowFight-pillow")),
    ),
    actor(
      "pillowFight-feathers",
      ...FEATHERS.map(([from, drift, at, length, turn]) =>
        el("span", {
          class: "pillowFight-feather",
          // The burst at the end flings them higher than a single hit does.
          style: `--from: ${from}px; --drift: ${drift}px; --lift: ${at > 0.6 ? 110 : 45}px; --at: ${at}; --length: ${length}; --turn: ${turn}deg`,
        }),
      ),
    ),
  ],
};

/**
 * Two cows bite the last slice in an open pizza box at once and back away from each other, the cheese between them
 * stretching longer and longer until it snaps; each eats her half and they leave.
 */
const lastSlice: Show<ConflictLines> = {
  ms: 8000,
  css: `
.lastSlice-left { --dir: 1; animation: lastSlice-left var(--show) both; }
.lastSlice-right { --dir: -1; animation: lastSlice-right var(--show) both; }
.lastSlice-right .cow { scale: -1 1; }
.lastSlice-left .body, .lastSlice-right .body { animation: lastSlice-chew var(--show) both; }
${says("lastSlice", 24, 32, 86)}
.lastSlice-box { left: calc(50vw - 50px); align-items: stretch; width: 100px; animation: lastSlice-box var(--show) both; }
.lastSlice-lid, .lastSlice-base {
  box-sizing: border-box;
  border: 1px solid var(--borderColor-attention-emphasis, #9a6700);
  background: var(--bgColor-attention-muted, #fff8c5);
}
.lastSlice-lid {
  height: 60px;
  border-radius: 4px 4px 0 0;
  color: var(--fgColor-attention, #9a6700);
  font: 700 11px/1.2 ${SANS};
  text-align: center;
  padding-top: 10px;
  transform: perspective(160px) rotateX(18deg);
  transform-origin: 50% 100%;
}
.lastSlice-base { height: 12px; border-radius: 0 0 4px 4px; }
.lastSlice-slice { position: absolute; left: 34px; bottom: 6px; font-size: 26px; line-height: 1; animation: lastSlice-taken var(--show) step-end both; }
.lastSlice-bite { position: absolute; top: 28px; font-size: 20px; line-height: 1; animation: lastSlice-bite var(--show) both; }
.lastSlice-left .lastSlice-bite { left: 122px; }
.lastSlice-right .lastSlice-bite { right: 122px; }
.lastSlice-cheese {
  left: calc(50vw - 196px);
  bottom: 44px;
  box-sizing: border-box;
  width: 392px;
  border-bottom: 5px solid var(--fgColor-attention, #9a6700);
  border-radius: 0 0 50% 50% / 0 0 100% 100%;
  animation: lastSlice-cheese var(--show) both;
}
.lastSlice-strand {
  position: absolute;
  top: 44px;
  width: 4px;
  height: 22px;
  border-radius: 0 0 3px 3px;
  background: var(--fgColor-attention, #9a6700);
  transform-origin: 50% 0;
  animation: lastSlice-strand var(--show) both;
}
.lastSlice-left .lastSlice-strand { left: 146px; }
.lastSlice-right .lastSlice-strand { right: 146px; }
.lastSlice-snap { left: 50vw; bottom: 30px; font-size: 30px; transform: translateX(-50%); animation: lastSlice-snap var(--show) both; }
/* In to look at the box, in to bite, backing away as slowly as the cheese stretches, a jolt at the snap, and off. */
@keyframes lastSlice-left {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  16%, 22% { transform: translateX(calc(50vw - 250px)); animation-timing-function: ease-in; }
  25%, 29% { transform: translateX(calc(50vw - 165px)); animation-timing-function: linear; }
  68% { transform: translateX(calc(50vw - 340px)); animation-timing-function: ease-out; }
  71%, 86% { transform: translateX(calc(50vw - 360px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes lastSlice-right {
  0% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  16%, 22% { transform: translateX(calc(50vw + 108px)); animation-timing-function: ease-in; }
  25%, 29% { transform: translateX(calc(50vw + 23px)); animation-timing-function: linear; }
  68% { transform: translateX(calc(50vw + 198px)); animation-timing-function: ease-out; }
  71%, 86% { transform: translateX(calc(50vw + 218px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
/* Tugging at the slice while backing off, then chewing her half. */
@keyframes lastSlice-chew {
  0%, 30% { rotate: 0deg; translate: 0 0; }
  36% { rotate: calc(-3deg * var(--dir)); } 42% { rotate: 0deg; } 48% { rotate: calc(-4deg * var(--dir)); }
  54% { rotate: 0deg; } 60% { rotate: calc(-5deg * var(--dir)); } 66% { rotate: 0deg; translate: 0 0; }
  73% { translate: 0 0; } 74.5% { translate: 0 2px; } 76% { translate: 0 0; } 77.5% { translate: 0 2px; }
  79% { translate: 0 0; } 80.5% { translate: 0 2px; } 82%, 100% { translate: 0 0; }
}
@keyframes lastSlice-box { 0%, 4% { opacity: 0; scale: 0.6; } 8%, 84% { opacity: 1; scale: 1; } 90%, 100% { opacity: 0; scale: 1; } }
@keyframes lastSlice-taken { 0% { opacity: 1; } 25% { opacity: 0; } }
/* Her half shrinks bite by bite once the cheese snaps. */
@keyframes lastSlice-bite {
  0%, 24.9% { opacity: 0; scale: 1; }
  25%, 73% { opacity: 1; scale: 1; }
  76% { scale: 0.75; } 79% { scale: 0.5; } 82% { opacity: 1; scale: 0.25; }
  84%, 100% { opacity: 0; scale: 0; }
}
.lastSlice-right .lastSlice-bite { animation-name: lastSlice-biteMirrored; }
@keyframes lastSlice-biteMirrored {
  0%, 24.9% { opacity: 0; scale: -1 1; }
  25%, 73% { opacity: 1; scale: -1 1; }
  76% { scale: -0.75 0.75; } 79% { scale: -0.5 0.5; } 82% { opacity: 1; scale: -0.25 0.25; }
  84%, 100% { opacity: 0; scale: 0; }
}
/* Its width follows the gap between the cows, and the longer it gets, the thinner it is and the deeper it sags. */
@keyframes lastSlice-cheese {
  0%, 24.9% { opacity: 0; scale: 0.11 1; height: 2px; border-bottom-width: 7px; }
  25%, 29% { opacity: 1; scale: 0.11 1; height: 2px; border-bottom-width: 7px; animation-timing-function: linear; }
  67.9% { opacity: 1; scale: 1 1; height: 26px; border-bottom-width: 2px; }
  68%, 100% { opacity: 0; scale: 1 1; height: 26px; border-bottom-width: 2px; }
}
@keyframes lastSlice-strand {
  0%, 67.9% { opacity: 0; rotate: 0deg; }
  68% { opacity: 1; rotate: calc(-70deg * var(--dir)); animation-timing-function: ease-out; }
  71% { rotate: calc(25deg * var(--dir)); } 73% { rotate: calc(-12deg * var(--dir)); } 75% { opacity: 1; rotate: 0deg; }
  76%, 100% { opacity: 0; rotate: 0deg; }
}
@keyframes lastSlice-snap { 0%, 67% { opacity: 0; scale: 0.3; } 69% { opacity: 1; scale: 1.2; } 72% { opacity: 1; scale: 1; } 76%, 100% { opacity: 0; scale: 1.3; } }
`,
  build: (left, right) => {
    const box = actor(
      "lastSlice-box",
      el("div", { class: "lastSlice-lid" }, "PIZZA"),
      el("div", { class: "lastSlice-base" }),
    );
    box.append(prop("lastSlice-slice", "🍕"));
    return [
      box,
      actor("lastSlice-cheese"),
      actor(
        "lastSlice-left",
        bubble(left),
        cowWith(prop("lastSlice-bite", "🍕"), prop("lastSlice-strand")),
      ),
      actor(
        "lastSlice-right",
        bubble(right),
        otherCowWith(prop("lastSlice-bite", "🍕"), prop("lastSlice-strand")),
      ),
      actor("lastSlice-snap", el("span", {}, "💥")),
    ];
  },
};

/**
 * Two cows rally a ball drawn as a conflict marker over a net, its arrows turning with each return, until one lobs it
 * high; both rush the net, swing and miss, and the ball lands on the net's top for a tie.
 */
const tennis: Show<ConflictLines> = {
  ms: 8000,
  css: `
.tennis-left { --dir: 1; animation: tennis-left var(--show) both; }
.tennis-right { --dir: -1; animation: tennis-right var(--show) both; }
.tennis-right .cow { scale: -1 1; }
${says("tennis", 24, 34, 86)}
.tennis-racket { position: absolute; top: -8px; width: 26px; height: 58px; transform-origin: 50% 100%; }
.tennis-left .tennis-racket { left: 136px; animation: tennis-leftSwing var(--show) both; }
.tennis-right .tennis-racket { right: 136px; animation: tennis-rightSwing var(--show) both; }
.tennis-racket::before {
  content: "";
  position: absolute;
  inset: 0 0 26px;
  border: 3px solid var(--fgColor-default, #1f2328);
  border-radius: 50%;
  background:
    repeating-linear-gradient(90deg, transparent 0 4px, var(--borderColor-default, #d1d9e0) 4px 5px),
    repeating-linear-gradient(0deg, transparent 0 4px, var(--borderColor-default, #d1d9e0) 4px 5px),
    var(--bgColor-default, #ffffff);
}
.tennis-racket::after {
  content: "";
  position: absolute;
  left: 11px;
  top: 34px;
  width: 4px;
  height: 24px;
  border-radius: 2px;
  background: var(--fgColor-muted, #59636e);
}
.tennis-court { left: calc(50vw - 370px); bottom: 15px; width: 740px; border-top: 2px solid var(--borderColor-default, #d1d9e0); animation: tennis-court var(--show) both; }
.tennis-net {
  left: calc(50vw - 5px);
  bottom: 16px;
  width: 10px;
  height: 60px;
  box-sizing: border-box;
  border: 2px solid var(--fgColor-muted, #59636e);
  border-top: 4px solid var(--fgColor-default, #1f2328);
  background:
    repeating-linear-gradient(0deg, transparent 0 4px, var(--fgColor-muted, #59636e) 4px 5px),
    var(--bgColor-default, #ffffff);
  animation: tennis-court var(--show) both;
}
.tennis-ball { left: 50vw; bottom: 82px; animation: tennis-fly var(--show) both; }
.tennis-arc {
  position: relative;
  margin-left: -34px;
  padding: 2px 6px;
  border: 1px solid var(--borderColor-attention-emphasis, #9a6700);
  border-radius: 9px;
  background: var(--bgColor-attention-muted, #fff8c5);
  animation: tennis-arc var(--show) both;
}
.tennis-arc pre { color: var(--fgColor-attention, #9a6700); font-weight: 700; font-size: 13px; }
.tennis-theirs { position: absolute; inset: 2px 6px; animation: tennis-theirs var(--show) step-end both; }
.tennis-ours { animation: tennis-ours var(--show) step-end both; }
.tennis-deuce { left: 50vw; bottom: 170px; transform: translateX(-50%); ${SIGN} animation: tennis-deuce var(--show) both; }
/* At the baseline for the rally, at the net for the lob, and back off. */
@keyframes tennis-left {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  16%, 58% { transform: translateX(calc(50vw - 360px)); animation-timing-function: ease-in-out; }
  66%, 86% { transform: translateX(calc(50vw - 222px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes tennis-right {
  0% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  16%, 58% { transform: translateX(calc(50vw + 218px)); animation-timing-function: ease-in-out; }
  66%, 86% { transform: translateX(calc(50vw + 80px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes tennis-leftSwing {
  0%, 17% { rotate: 15deg; } 19% { rotate: -40deg; } 21% { rotate: 70deg; } 25% { rotate: 15deg; }
  41% { rotate: 15deg; } 43% { rotate: -40deg; } 45% { rotate: 70deg; } 49% { rotate: 15deg; }
  66% { rotate: 15deg; } 68% { rotate: -40deg; } 70% { rotate: 85deg; } 74%, 100% { rotate: 15deg; }
}
@keyframes tennis-rightSwing {
  0%, 29% { rotate: -15deg; } 31% { rotate: 40deg; } 33% { rotate: -70deg; } 37% { rotate: -15deg; }
  53% { rotate: -15deg; } 55% { rotate: 40deg; } 57% { rotate: -70deg; } 61% { rotate: -15deg; }
  66% { rotate: -15deg; } 68% { rotate: 40deg; } 70% { rotate: -85deg; } 74%, 100% { rotate: -15deg; }
}
@keyframes tennis-court { 0%, 6% { opacity: 0; } 12%, 88% { opacity: 1; } 94%, 100% { opacity: 0; } }
/* Across and back between the rackets, then a lob that comes down on the net. */
@keyframes tennis-fly {
  0%, 19% { opacity: 0; translate: -214px 0; }
  20% { opacity: 1; translate: -214px 0; animation-timing-function: linear; }
  32% { translate: 214px 0; animation-timing-function: linear; }
  44% { translate: -214px 0; animation-timing-function: linear; }
  56% { translate: 214px 0; animation-timing-function: linear; }
  71%, 88% { opacity: 1; translate: 0 0; }
  92%, 100% { opacity: 0; translate: 0 0; }
}
@keyframes tennis-arc {
  0%, 20% { translate: 0 0; animation-timing-function: ease-out; }
  26% { translate: 0 -110px; animation-timing-function: ease-in; }
  32% { translate: 0 0; animation-timing-function: ease-out; }
  38% { translate: 0 -110px; animation-timing-function: ease-in; }
  44% { translate: 0 0; animation-timing-function: ease-out; }
  50% { translate: 0 -110px; animation-timing-function: ease-in; }
  56% { translate: 0 0; animation-timing-function: ease-out; }
  64% { translate: 0 -300px; animation-timing-function: ease-in; }
  71% { translate: 0 -10px; animation-timing-function: ease-out; }
  73% { translate: 0 -34px; animation-timing-function: ease-in; }
  75%, 100% { translate: 0 -10px; }
}
@keyframes tennis-ours { 0% { opacity: 1; } 32% { opacity: 0; } 44% { opacity: 1; } 56%, 100% { opacity: 0; } }
@keyframes tennis-theirs { 0% { opacity: 0; } 32% { opacity: 1; } 44% { opacity: 0; } 56%, 100% { opacity: 1; } }
@keyframes tennis-deuce {
  0%, 74% { opacity: 0; scale: 0.4; }
  76% { opacity: 1; scale: 1.25; }
  79%, 86% { opacity: 1; scale: 1; }
  90%, 100% { opacity: 0; scale: 1; }
}
`,
  build: (left, right) => [
    actor("tennis-court"),
    actor("tennis-net"),
    actor("tennis-left", bubble(left), cowWith(prop("tennis-racket"))),
    actor("tennis-right", bubble(right), otherCowWith(prop("tennis-racket"))),
    actor("tennis-ball", tennisBall()),
    actor("tennis-deuce", el("span", {}, "🎾 DEUCE")),
  ],
};

/** @returns The ball: a conflict marker whose arrows point the way it flies. */
function tennisBall(): HTMLElement {
  const ball = el("div", { class: "tennis-arc" });
  ball.append(art(">>>>>>>", "tennis-ours"), art("<<<<<<<", "tennis-theirs"));
  return ball;
}

/** @returns A judge behind the desk, holding a card with the score every judge gives. @param lag How late she holds it up. */
function judge(lag: number): HTMLElement {
  const seat = el("div", {
    class: "beautyContest-judge",
    style: `--lag: ${lag}`,
  });
  seat.append(el("span", { class: "beautyContest-card" }, "10"), otherCow(cowHead()));
  return seat;
}

/** The sparkles around the prettier cow: where each twinkles, in pixels from her top left, and how late. */
const SPARKLES: [left: number, top: number, delay: number][] = [
  [86, -26, 0],
  [146, -8, 250],
  [140, 40, 500],
  [70, 12, 150],
];

/**
 * A cow in a flower crown, lashes and lipstick struts down a catwalk and admires herself in a hand mirror; a cow in
 * shades and a bow struts in from the other end, and a panel of three judges holds up identical scores: a tie.
 */
const beautyContest: Show<ConflictLines> = {
  ms: 8500,
  css: `
.beautyContest-left { animation: beautyContest-left var(--show) both; }
.beautyContest-right { animation: beautyContest-right var(--show) both; }
.beautyContest-right .cow { scale: -1 1; }
.beautyContest-left .body { animation: beautyContest-leftStrut var(--show) both; }
.beautyContest-right .body { animation: beautyContest-rightStrut var(--show) both; }
${says("beautyContest", 22, 32, 86)}
/* Over her crown and bow. */
.beautyContest-left .moo, .beautyContest-right .moo { position: relative; z-index: 1; }
.beautyContest-runway {
  left: calc(50vw - 380px);
  bottom: 6px;
  width: 760px;
  height: 10px;
  box-sizing: border-box;
  border: 1px solid var(--fgColor-done, #8250df);
  border-radius: 5px;
  background: repeating-linear-gradient(90deg, var(--bgColor-done-muted, #fbefff) 0 18px, transparent 18px 24px);
  animation: beautyContest-fade var(--show) both;
}
.beautyContest-crown { position: absolute; left: 92px; top: -13px; font-size: 12px; letter-spacing: -2px; }
.beautyContest-lashes {
  position: absolute;
  left: 105px;
  top: 16px;
  width: 16px;
  height: 5px;
  background: repeating-linear-gradient(90deg, var(--fgColor-default, #1f2328) 0 1px, transparent 1px 3px);
  transform: skewX(-25deg);
}
.beautyContest-lips {
  position: absolute;
  left: 106px;
  top: 43px;
  width: 15px;
  height: 4px;
  border-radius: 3px;
  background: var(--fgColor-danger, #d1242f);
}
.beautyContest-mirror { position: absolute; left: 138px; top: -14px; font-size: 30px; transform-origin: 50% 100%; animation: beautyContest-mirror var(--show) both; }
.beautyContest-sparkle { position: absolute; font-size: 13px; animation: beautyContest-twinkle 700ms ease-in-out infinite alternate; }
.beautyContest-shades { position: absolute; right: 101px; top: 15px; font-size: 15px; line-height: 1; }
.beautyContest-bow { position: absolute; right: 100px; top: -14px; font-size: 15px; }
.beautyContest-judges { left: calc(50vw - 90px); width: 180px; align-items: stretch; animation: beautyContest-panel var(--show) both; }
.beautyContest-bench { display: flex; justify-content: space-around; align-items: flex-end; }
.beautyContest-judge { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.beautyContest-judge .cow { padding: 2px 5px; font-size: 10px; animation: none; }
.beautyContest-card {
  padding: 1px 7px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 4px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 700 14px/1.3 ${SANS};
  animation: beautyContest-card var(--show) calc(var(--show) * var(--lag)) both;
}
.beautyContest-desk {
  position: relative;
  margin-top: -3px;
  padding: 2px 0;
  border: 1px solid var(--fgColor-done, #8250df);
  border-radius: 4px;
  background: var(--bgColor-done-muted, #fbefff);
  color: var(--fgColor-done, #8250df);
  font: 700 11px/1.4 ${SANS};
  letter-spacing: 3px;
  text-align: center;
}
.beautyContest-tie { left: 50vw; bottom: 132px; transform: translateX(-50%); ${SIGN} border-color: var(--fgColor-done, #8250df); color: var(--fgColor-done, #8250df); animation: beautyContest-tie var(--show) both; }
${onAndOff("beautyContest-left", "left", "calc(50vw - 330px)", 18, 84)}
@keyframes beautyContest-right {
  0%, 12% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  30%, 84% { transform: translateX(calc(50vw + 186px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
/* A sway of the hips down the catwalk, a pose at the end of it, and a flounce as she leaves. */
@keyframes beautyContest-leftStrut {
  0% { rotate: 0deg; scale: 1; } 3% { rotate: 4deg; } 6% { rotate: -4deg; } 9% { rotate: 4deg; } 12% { rotate: -4deg; } 15% { rotate: 4deg; }
  18% { rotate: 0deg; scale: 1; } 21%, 26% { rotate: -7deg; scale: 1.08; } 29%, 86% { rotate: 0deg; scale: 1; }
  89% { rotate: 5deg; } 92% { rotate: -5deg; } 95% { rotate: 5deg; } 100% { rotate: 0deg; }
}
@keyframes beautyContest-rightStrut {
  0%, 12% { rotate: 0deg; scale: 1; } 15% { rotate: -4deg; } 18% { rotate: 4deg; } 21% { rotate: -4deg; } 24% { rotate: 4deg; } 27% { rotate: -4deg; }
  30% { rotate: 0deg; scale: 1; } 33%, 38% { rotate: 7deg; scale: 1.08; } 41%, 86% { rotate: 0deg; scale: 1; }
  89% { rotate: -5deg; } 92% { rotate: 5deg; } 95% { rotate: -5deg; } 100% { rotate: 0deg; }
}
@keyframes beautyContest-mirror {
  0%, 34% { opacity: 0; scale: 0.3; rotate: 0deg; }
  37% { opacity: 1; scale: 1.1; rotate: -10deg; }
  40% { scale: 1; rotate: 6deg; } 44% { rotate: -6deg; } 48% { opacity: 1; scale: 1; rotate: 4deg; }
  51%, 100% { opacity: 0; scale: 0.3; rotate: 0deg; }
}
@keyframes beautyContest-twinkle { from { opacity: 0.2; scale: 0.6; } to { opacity: 1; scale: 1.15; } }
@keyframes beautyContest-fade { 0% { opacity: 0; } 6%, 88% { opacity: 1; } 94%, 100% { opacity: 0; } }
@keyframes beautyContest-panel {
  0%, 40% { opacity: 0; translate: 0 30px; }
  44%, 88% { opacity: 1; translate: 0 0; }
  93%, 100% { opacity: 0; translate: 0 0; }
}
@keyframes beautyContest-card { 0%, 53% { opacity: 0; translate: 0 18px; } 56% { opacity: 1; translate: 0 -6px; } 58%, 85% { opacity: 1; translate: 0 0; } 88%, 100% { opacity: 0; translate: 0 0; } }
@keyframes beautyContest-tie {
  0%, 63% { opacity: 0; scale: 0.4; }
  66% { opacity: 1; scale: 1.25; }
  69%, 86% { opacity: 1; scale: 1; }
  90%, 100% { opacity: 0; scale: 1; }
}
`,
  build: (left, right) => [
    actor("beautyContest-runway"),
    actor(
      "beautyContest-judges",
      bench(),
      el("div", { class: "beautyContest-desk" }, "JUDGES"),
    ),
    actor(
      "beautyContest-left",
      bubble(left),
      cowWith(
        prop("beautyContest-crown show-hat", "🌸🌼🌸"),
        prop("beautyContest-lashes"),
        prop("beautyContest-lips"),
        prop("beautyContest-mirror", "🪞"),
        ...SPARKLES.map(([x, y, delay]) =>
          el(
            "span",
            {
              class: "beautyContest-sparkle",
              style: `left: ${x}px; top: ${y}px; animation-delay: ${delay}ms`,
            },
            "✨",
          ),
        ),
      ),
    ),
    actor(
      "beautyContest-right",
      bubble(right),
      otherCowWith(
        prop("beautyContest-shades", "🕶️"),
        prop("beautyContest-bow", "🎀"),
      ),
    ),
    actor("beautyContest-tie", el("span", {}, "🏆 10 : 10, A TIE")),
  ],
};

/** @returns The judges' bench, three of them side by side. */
function bench(): HTMLElement {
  const row = el("div", { class: "beautyContest-bench" });
  row.append(judge(0), judge(0.015), judge(0.03));
  return row;
}

/** The glints the disco ball throws: where each twinkles, from the middle of the floor and up from it, and how late. */
const GLINTS: [x: number, y: number, delay: number][] = [
  [-300, 210, 0],
  [-220, 150, 300],
  [-140, 240, 600],
  [-60, 120, 150],
  [70, 200, 450],
  [150, 130, 750],
  [230, 230, 250],
  [300, 160, 550],
  [-10, 280, 400],
];

/** The notes a dancing cow gives off: when each rises, in shares of the show, and how far it drifts. */
const NOTES: Record<"left" | "right", [at: number, drift: number][]> = {
  left: [
    [0.25, -20],
    [0.29, 16],
    [0.33, -10],
    [0.37, 22],
    [0.69, -14],
    [0.75, 18],
  ],
  right: [
    [0.47, 20],
    [0.51, -16],
    [0.55, 12],
    [0.59, -22],
    [0.71, 14],
    [0.77, -18],
  ],
};

/** @param side The dancing cow's side. @returns The notes she gives off. */
function notes(side: "left" | "right"): HTMLElement[] {
  return NOTES[side].map(([at, drift], index) =>
    el(
      "span",
      { class: "danceOff-note", style: `--at: ${at}; --drift: ${drift}px` },
      index % 2 === 0 ? "🎵" : "🎶",
    ),
  );
}

/**
 * A disco ball drops in over a floor of flashing tiles; one cow hops and spins, the other glides and flips, both dance
 * in step to call it even, and the ball rises as they leave.
 */
const danceOff: Show<ConflictLines> = {
  ms: 8500,
  css: `
.danceOff-left { animation: danceOff-left var(--show) both; }
.danceOff-right { animation: danceOff-right var(--show) both; }
.danceOff-right .cow { scale: -1 1; }
.danceOff-left .body { animation: danceOff-leftMoves var(--show) both; }
.danceOff-right .body { animation: danceOff-rightMoves var(--show) both; }
${says("danceOff", 22, 46, 86)}
/* High enough that she doesn't hop into it, and over her notes. */
.danceOff-left .moo, .danceOff-right .moo { position: relative; z-index: 1; margin-bottom: 24px; }
.danceOff-disco { top: 0; bottom: auto; left: calc(50vw - 30px); width: 60px; align-items: center; transform-origin: 50% 0; animation: danceOff-drop var(--show) both, danceOff-wobble 1200ms ease-in-out infinite alternate; }
.danceOff-string { height: calc(100vh - 310px); border-left: 2px solid var(--borderColor-emphasis, #818b98); }
.danceOff-ball { font-size: 52px; line-height: 1; }
.danceOff-lights { left: 50vw; bottom: 0; animation: danceOff-lit var(--show) both; }
.danceOff-glint { position: absolute; color: var(--fgColor-done, #8250df); font-size: 14px; animation: danceOff-twinkle 900ms ease-in-out infinite alternate; }
.danceOff-glint:nth-child(3n + 1) { color: var(--fgColor-accent, #0969da); }
.danceOff-glint:nth-child(3n + 2) { color: var(--fgColor-sponsors, #bf3989); }
.danceOff-floor { left: calc(50vw - 320px); bottom: 2px; flex-direction: row; animation: danceOff-lit var(--show) both; }
.danceOff-tile {
  width: 80px;
  height: 14px;
  box-sizing: border-box;
  border: 1px solid var(--bgColor-default, #ffffff);
  border-radius: 3px;
  animation: danceOff-tile 1600ms step-end infinite;
}
/* In front of her head, clear of her bubble. */
.danceOff-note { position: absolute; left: 146px; top: -6px; font-size: 18px; animation: danceOff-note calc(var(--show) * 0.12) calc(var(--show) * var(--at)) both; }
.danceOff-right .danceOff-note { left: -14px; }
${onAndOff("danceOff-left", "left", "calc(50vw - 300px)", 18, 86)}
${onAndOff("danceOff-right", "right", "calc(50vw + 158px)", 20, 86)}
@keyframes danceOff-drop {
  0% { translate: 0 -100vh; animation-timing-function: ease-out; }
  10% { translate: 0 12px; animation-timing-function: ease-in-out; }
  13%, 88% { translate: 0 0; animation-timing-function: ease-in; }
  100% { translate: 0 -100vh; }
}
@keyframes danceOff-wobble { from { rotate: -3deg; } to { rotate: 3deg; } }
@keyframes danceOff-lit { 0%, 8% { opacity: 0; } 12%, 86% { opacity: 1; } 92%, 100% { opacity: 0; } }
@keyframes danceOff-twinkle { from { opacity: 0.1; scale: 0.5; } to { opacity: 1; scale: 1.2; } }
@keyframes danceOff-tile {
  0% { background: var(--bgColor-accent-emphasis, #0969da); }
  25% { background: var(--bgColor-done-emphasis, #8250df); }
  50% { background: var(--bgColor-sponsors-emphasis, #bf3989); }
  75% { background: var(--bgColor-success-emphasis, #1f883d); }
}
/* Her turn: four hops, two spins on the spot and a pose; then hops in step with the other. */
@keyframes danceOff-leftMoves {
  0%, 24% { translate: 0 0; rotate: y 0deg; transform: none; }
  25% { translate: 0 -18px; } 26% { translate: 0 0; } 27% { translate: 0 -18px; } 28% { translate: 0 0; }
  29% { translate: 0 -18px; } 30% { translate: 0 0; } 31% { translate: 0 -18px; } 32% { translate: 0 0; rotate: y 0deg; animation-timing-function: ease-in-out; }
  38% { rotate: y 720deg; transform: none; }
  40%, 44% { rotate: y 720deg; transform: rotate(-10deg) translateY(-6px); }
  46%, 68% { rotate: y 720deg; transform: none; translate: 0 0; }
  70% { translate: 0 -16px; } 72% { translate: 0 0; } 74% { translate: 0 -16px; } 76% { translate: 0 0; }
  78% { translate: 0 -16px; } 80%, 100% { translate: 0 0; rotate: y 720deg; transform: none; }
}
/* Her turn: a glide back and forth, a flip in the air and a pose; then hops in step with the other. */
@keyframes danceOff-rightMoves {
  0%, 46% { translate: 0 0; transform: translateY(0) rotate(0deg); animation-timing-function: ease-in-out; }
  48% { translate: 26px 0; } 50% { translate: -12px 0; } 52% { translate: 26px 0; } 54% { translate: -12px 0; }
  56% { translate: 0 0; transform: translateY(0) rotate(0deg); animation-timing-function: ease-out; }
  59.5% { transform: translateY(-60px) rotate(-180deg); animation-timing-function: ease-in; }
  63% { transform: translateY(0) rotate(-360deg); }
  64%, 67% { transform: translateY(-6px) rotate(-370deg); }
  68% { translate: 0 0; transform: translateY(0) rotate(-360deg); }
  70% { translate: 0 -16px; } 72% { translate: 0 0; } 74% { translate: 0 -16px; } 76% { translate: 0 0; }
  78% { translate: 0 -16px; } 80%, 100% { translate: 0 0; transform: translateY(0) rotate(-360deg); }
}
@keyframes danceOff-note {
  0% { opacity: 0; translate: 0 0; rotate: 0deg; }
  20% { opacity: 1; }
  100% { opacity: 0; translate: var(--drift) -70px; rotate: calc(var(--drift) * 1deg); }
}
`,
  build: (left, right) => [
    actor(
      "danceOff-floor",
      ...Array.from({ length: 8 }, (_, index) =>
        el("span", {
          class: "danceOff-tile",
          style: `animation-delay: ${-index * 400}ms`,
        }),
      ),
    ),
    actor(
      "danceOff-lights",
      ...GLINTS.map(([x, y, delay]) =>
        el(
          "span",
          {
            class: "danceOff-glint",
            style: `left: ${x}px; bottom: ${y}px; animation-delay: ${delay}ms`,
          },
          "✦",
        ),
      ),
    ),
    actor(
      "danceOff-disco",
      el("div", { class: "danceOff-string" }),
      el("span", { class: "danceOff-ball" }, "🪩"),
    ),
    actor("danceOff-left", bubble(left), cowWith(...notes("left"))),
    actor("danceOff-right", bubble(right), otherCowWith(...notes("right"))),
  ],
};

/** The shows by the cow's name. */
export const SQUABBLE_SHOWS = {
  conflict,
  tugOfWar,
  rockPaperScissors,
  pillowFight,
  lastSlice,
  tennis,
  beautyContest,
  danceOff,
};
