import { el } from "./dom";
import { TOWER_HERE, TOWER_MAX, TOWER_MERGED } from "../core/cow-cues";
import { actor, art, bubble, cowBody, cowWith, otherCow, prop, SANS, type Show } from "./cow-parts";

/**
 * The shows that greet a pull request the moment the viewer opens it, for what it is (a revert, mostly deletions, a
 * stale one), and the ones that celebrate a merge in place of a trick, for when it happens (a Friday afternoon, the first of
 * a morning, past bedtime).
 */

/** What the wrecking ball knocks down: deleted lines, stacked like bricks, each flying its own way. */
const BRICKS: [line: string, flyX: number, flyY: number, turn: number][] = [
  ["- class LegacyAdapter {", 260, -220, 70],
  ["-   // TODO: remove", 340, -140, -40],
  ["-   if (oldFlag) {", 200, -260, 120],
  ["-     return hack();", 300, -90, -80],
  ["-   }", 380, -180, 30],
  ["- }", 240, -60, -110],
];

/** In a hard hat, she watches a wrecking ball knock down a wall of deleted lines. */
const demolition: Show = {
  ms: 8000,
  css: `
.demolition { animation: demolition var(--show) both; }
.demolition .moo { animation: demolition-moo var(--show) step-end both; }
.demolition-hat {
  position: absolute;
  left: 97px;
  top: -6px;
  width: 34px;
  height: 14px;
  border-radius: 16px 16px 2px 2px;
  /* Safety yellow in either theme, with the ridge a hard hat has down its middle. */
  background: linear-gradient(90deg, transparent 44%, rgba(0, 0, 0, 0.18) 44% 56%, transparent 56%), #f5c518;
  box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.15);
}
.demolition-hat::after {
  content: "";
  position: absolute;
  left: -5px;
  right: -5px;
  bottom: -2px;
  height: 4px;
  border-radius: 2px;
  background: #e0b000;
}
.demolition-crane { top: 0; bottom: auto; left: calc(50vw + 60px); width: 0; transform-origin: 0 0; animation: demolition-swing var(--show) both; }
.demolition-chain { height: calc(100vh - 140px); border-left: 3px dotted var(--fgColor-muted, #59636e); }
/* Dark iron with a light rim, so it reads as a ball in either theme. */
.demolition-ball { box-sizing: border-box; width: 64px; height: 64px; margin-left: -31px; border: 2px solid #afb8c1; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #57606a, #32383f 60%); }
.demolition-wall { left: calc(50vw + 110px); gap: 2px; }
.demolition-brick {
  padding: 1px 8px;
  border: 1px solid var(--borderColor-danger-muted, rgba(255, 129, 130, 0.4));
  background: var(--bgColor-danger-muted, #ffebe9);
  color: var(--fgColor-danger, #d1242f);
  white-space: pre;
  animation: demolition-fly var(--show) both;
}
.demolition-boom { left: calc(50vw + 80px); bottom: 50px; font-size: 56px; animation: demolition-boom var(--show) both; }
.demolition-sign {
  left: calc(50vw + 110px);
  bottom: 150px;
  padding: 4px 12px;
  border: 1px solid var(--borderColor-danger-emphasis, #cf222e);
  border-radius: 12px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-danger, #d1242f);
  font: 700 18px/1.4 ${SANS};
  white-space: nowrap;
  animation: demolition-sign var(--show) both;
}
@keyframes demolition {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  22%, 86% { transform: translateX(calc(50vw - 300px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes demolition-swing {
  0% { rotate: 32deg; translate: 0 -100vh; animation-timing-function: ease-out; }
  12%, 28% { rotate: 32deg; translate: 0 0; animation-timing-function: ease-in; }
  44% { rotate: -6deg; translate: 0 0; animation-timing-function: ease-out; }
  56% { rotate: 14deg; animation-timing-function: ease-in-out; }
  66% { rotate: -3deg; }
  74% { rotate: 4deg; translate: 0 0; animation-timing-function: ease-in; }
  86%, 100% { rotate: 0deg; translate: 0 -100vh; }
}
@keyframes demolition-fly {
  0%, 43% { translate: 0 0; rotate: 0deg; opacity: 1; animation-timing-function: ease-out; }
  56% { translate: var(--fly-x) var(--fly-y); rotate: var(--turn); opacity: 1; animation-timing-function: ease-in; }
  72%, 100% { translate: calc(var(--fly-x) * 1.5) 60vh; rotate: calc(var(--turn) * 2); opacity: 0; }
}
@keyframes demolition-boom { 0%, 43% { opacity: 0; scale: 0.3; } 45% { opacity: 1; scale: 1.3; } 52% { opacity: 1; scale: 1; } 58%, 100% { opacity: 0; scale: 1.4; } }
@keyframes demolition-sign {
  0%, 56% { opacity: 0; scale: 0.4; }
  60% { opacity: 1; scale: 1.25; }
  64%, 88% { opacity: 1; scale: 1; }
  94%, 100% { opacity: 0; scale: 1; }
}
@keyframes demolition-moo { 0% { opacity: 0; } 62% { opacity: 1; } 88% { opacity: 0; } }
`,
  build: (moo) => {
    const crane = actor("demolition-crane", el("div", { class: "demolition-chain" }), el("div", { class: "demolition-ball" }));
    const wall = actor(
      "demolition-wall",
      ...BRICKS.map(([line, flyX, flyY, turn]) =>
        el("pre", { class: "demolition-brick", style: `--fly-x: ${flyX}px; --fly-y: ${flyY}px; --turn: ${turn}deg` }, line),
      ),
    );
    return [
      wall,
      actor("demolition-boom", el("span", {}, "💥")),
      crane,
      actor("demolition-sign", el("span", {}, "−4,000 lines")),
      actor("demolition", bubble(moo), cowWith(prop("demolition-hat show-hat"))),
    ];
  },
};

/**
 * In a black turtleneck, a single blade of grass in her mouth, she glides to the middle and stands perfectly still
 * beside a gallery label. Then she is simply gone.
 */
const minimalist: Show = {
  ms: 7000,
  css: `
.minimalist { animation: minimalist var(--show) both; }
.minimalist .moo { animation: minimalist-moo var(--show) step-end both; }
.minimalist .cow {
  animation: none;
  /* A black turtleneck is black in either theme. */
  border-color: rgba(255, 255, 255, 0.25);
  background: #000000;
  color: #f0f0f0;
}
.minimalist-grass {
  position: absolute;
  left: 138px;
  top: 22px;
  width: 2px;
  height: 26px;
  border-radius: 1px;
  background: var(--fgColor-success, #1a7f37);
  transform-origin: 50% 100%;
  rotate: 35deg;
}
.minimalist-label {
  left: calc(50vw + 30px);
  bottom: 40px;
  padding: 2px 0 2px 10px;
  border-left: 2px solid var(--fgColor-default, #1f2328);
  color: var(--fgColor-muted, #59636e);
  font: italic 12px/1.5 Georgia, "Times New Roman", serif;
  animation: minimalist-label var(--show) both;
}
.minimalist-label strong { color: var(--fgColor-default, #1f2328); font-style: normal; }
@keyframes minimalist {
  0% { transform: translateX(var(--offstage-left)); opacity: 1; animation-timing-function: ease-out; }
  28%, 86% { transform: translateX(calc(50vw - 160px)); opacity: 1; }
  92%, 100% { transform: translateX(calc(50vw - 160px)); opacity: 0; }
}
@keyframes minimalist-label { 0%, 34% { opacity: 0; } 40%, 86% { opacity: 1; } 92%, 100% { opacity: 0; } }
@keyframes minimalist-moo { 0% { opacity: 0; } 44% { opacity: 1; } 84% { opacity: 0; } }
`,
  build: (moo) => {
    const label = el("div", {});
    label.append(el("strong", {}, "Untitled (+1 −1)"), el("br"), "Cow, turtleneck, a single blade of grass.", el("br"), "On loan from main.");
    const her = turtleneck(cowWith(prop("minimalist-grass")));
    return [actor("minimalist-label", label), actor("minimalist", bubble(moo), her)];
  },
};

/** The time machine: a boxy car with her at the wheel, facing right. */
const TIME_CAR = String.raw`         _____________________
    ____/ [##] |  ^__^   |    \_____
   |=====      |  (oo)   |   ==     |>
   '----(@@)---+---------+----(@@)--'`;

/** A row of flames as long as any window is wide, which the tracks clip to where the time machine has been. */
const FLAMES = "🔥".repeat(120);

/**
 * She drives a time machine in backwards, leaving burning tracks, revs until sparks fly, and vanishes in a flash, back
 * to before the commit. The tracks keep burning a while.
 */
const timeMachine: Show = {
  ms: 8000,
  css: `
.timeMachine { animation: timeMachine var(--show) both; }
.timeMachine .moo { animation: timeMachine-moo var(--show) step-end both; }
.timeMachine-car {
  padding: 4px 8px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 12px;
  background: var(--bgColor-default, #ffffff);
  box-shadow: var(--shadow-floating-small, 0 1px 3px rgba(31, 35, 40, 0.12));
  animation: timeMachine-shake 90ms linear infinite alternate, timeMachine-vanish var(--show) both;
}
.timeMachine-tracks { bottom: 8px; width: 100vw; animation: timeMachine-tracks var(--show) both; }
.timeMachine-flames { font-size: 14px; letter-spacing: 6px; white-space: nowrap; overflow: hidden; width: 100vw; animation: timeMachine-flicker 400ms ease-in-out infinite alternate; }
.timeMachine-flames + .timeMachine-flames { margin-top: -8px; margin-left: 10px; animation-delay: 200ms; }
.timeMachine-sparks { left: calc(50vw - 230px); bottom: 40px; font-size: 26px; letter-spacing: 90px; animation: timeMachine-sparks var(--show) both; }
.timeMachine-flash { inset: 0; background: var(--bgColor-default, #ffffff); animation: timeMachine-flash var(--show) both; }
.timeMachine-readout {
  top: 22vh;
  bottom: auto;
  left: calc(50vw - 130px);
  padding: 6px 12px;
  border-radius: 8px;
  background: #1f2328;
  color: #4ac26b;
  font: 700 14px/1.4 var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
  white-space: nowrap;
  animation: timeMachine-readout var(--show) both;
}
@keyframes timeMachine {
  0% { transform: translateX(var(--offstage-right)); animation-timing-function: cubic-bezier(0.2, 0.7, 0.4, 1); }
  38%, 100% { transform: translateX(calc(50vw - 190px)); }
}
@keyframes timeMachine-tracks {
  0% { clip-path: inset(0 0 0 100%); opacity: 1; animation-timing-function: cubic-bezier(0.2, 0.7, 0.4, 1); }
  38% { clip-path: inset(0 0 0 calc(50vw - 120px)); opacity: 1; animation-timing-function: ease-in; }
  /* The trail burns out from its far end towards the car, and is gone soon after the car. */
  56% { clip-path: inset(0 calc(50vw - 260px) 0 calc(50vw - 120px)); opacity: 1; }
  66%, 100% { clip-path: inset(0 calc(50vw - 160px) 0 calc(50vw - 120px)); opacity: 0; }
}
@keyframes timeMachine-flicker { from { filter: brightness(0.85); } to { filter: brightness(1.2); } }
@keyframes timeMachine-shake { from { translate: 0 0; } to { translate: 1px -1px; } }
@keyframes timeMachine-vanish { 0%, 58% { opacity: 1; scale: 1; } 61%, 100% { opacity: 0; scale: 1.15 0.6; } }
@keyframes timeMachine-sparks {
  0%, 42% { opacity: 0; }
  44%, 48%, 52%, 56% { opacity: 1; }
  46%, 50%, 54% { opacity: 0.3; }
  60%, 100% { opacity: 0; }
}
@keyframes timeMachine-flash { 0%, 58% { opacity: 0; } 60% { opacity: 0.55; } 68%, 100% { opacity: 0; } }
@keyframes timeMachine-readout { 0%, 12% { opacity: 0; } 16%, 58% { opacity: 1; } 62%, 100% { opacity: 0; } }
@keyframes timeMachine-moo { 0% { opacity: 0; } 30% { opacity: 1; } 59% { opacity: 0; } }
`,
  build: (moo) => [
    actor("timeMachine-tracks", el("div", { class: "timeMachine-flames" }, FLAMES), el("div", { class: "timeMachine-flames" }, FLAMES)),
    actor("timeMachine-readout", el("span", {}, "DESTINATION ▸ HEAD~1")),
    actor("timeMachine", bubble(moo), art(TIME_CAR, "timeMachine-car")),
    actor("timeMachine-sparks", el("span", {}, "⚡⚡⚡")),
    actor("timeMachine-flash"),
  ],
};

/** The milk bar the queue waits at. */
const MILK_BAR = String.raw`.------------------.
|  M I L K   B A R |
|==================|
|  [_]  [_]  [_]   |
|__________________|`;

/** How many cows ahead of her the milk bar draws at most. */
const MAX_AHEAD = 5;

/** @param slot A place in the milk bar's line, 0 at the front. @returns Where on the stage that place is, as a style. */
function placeInLine(slot: number): string {
  // The front of the line stands one step back from the counter, so the cow served steps up to its left edge, never
  // over the sign.
  return `--at: calc(50vw + 16px - ${(slot + 1) * 104}px)`;
}

/** Her ticket number when she is first in line; each cow ahead of her adds one. */
const FIRST_TICKET = 42;

/**
 * Small cows wait in line at the milk bar, one for each pull request ahead in the merge queue. She trots in at the end
 * with her ticket, the first cow gets served, and the line moves up one.
 */
const milkBar: Show<[moo: string, ahead: string]> = {
  ms: 8000,
  css: `
.milkBar-cow { transform: translateX(var(--at)); animation: milkBar-step var(--show) both; }
.milkBar-cow .cow { font-size: 8px; padding: 3px 6px; animation: none; }
.milkBar-cow .bell, .milkBar-cow .beard { display: none !important; }
.milkBar-served { animation: milkBar-step var(--show) both, milkBar-served var(--show) both; }
.milkBar-me { animation: milkBar-arrive var(--show) both; }
/* The ticket hangs on her, wherever the stage's styles place her props from. */
.milkBar-me .cow { animation: trot 300ms ease-in-out infinite alternate; }
.milkBar-me .moo { margin: 0 0 18px 0; animation: milkBar-moo var(--show) step-end both; }
.milkBar-ticket {
  position: absolute;
  left: 58px;
  top: -16px;
  padding: 0 4px;
  border: 1px dashed var(--fgColor-muted, #59636e);
  background: var(--bgColor-attention-muted, #fff8c5);
  color: var(--fgColor-default, #1f2328);
  font: 700 10px/1.4 var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
  rotate: 12deg;
}
.milkBar-bar { left: calc(50vw + 120px); animation: milkBar-bar var(--show) both; }
.milkBar-sign {
  position: relative;
  margin: 0 0 6px 18px;
  padding: 2px 10px;
  border: 1px solid var(--borderColor-accent-muted, rgba(84, 174, 255, 0.4));
  border-radius: 12px;
  background: var(--bgColor-accent-muted, #ddf4ff);
  color: var(--fgColor-accent, #0969da);
  font: 700 13px/1.4 ${SANS};
  white-space: nowrap;
}
.milkBar-number { display: inline-grid; }
.milkBar-number > span { grid-area: 1 / 1; }
.milkBar-now { animation: milkBar-now var(--show) step-end both; }
.milkBar-next { animation: milkBar-next var(--show) step-end both; }
@keyframes milkBar-step {
  0%, 50% { transform: translateX(var(--at)); }
  60%, 100% { transform: translateX(calc(var(--at) + 104px)); }
}
@keyframes milkBar-arrive {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  30%, 50% { transform: translateX(var(--at)); }
  60%, 100% { transform: translateX(calc(var(--at) + 104px)); }
}
@keyframes milkBar-served { 0%, 62% { opacity: 1; } 70%, 100% { opacity: 0; } }
@keyframes milkBar-bar { 0% { opacity: 0; } 8%, 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes milkBar-now { 0% { opacity: 1; } 56%, 100% { opacity: 0; } }
@keyframes milkBar-next { 0% { opacity: 0; } 56%, 100% { opacity: 1; } }
@keyframes milkBar-moo { 0% { opacity: 0; } 32% { opacity: 1; } 92% { opacity: 0; } }
`,
  build: (moo, ahead) => {
    const parsed = Math.trunc(Number(ahead));
    const count = Number.isFinite(parsed) ? Math.min(MAX_AHEAD, Math.max(0, parsed)) : 0;
    const waiting = Array.from({ length: count }, (_, slot) => {
      const cow = actor(slot === 0 ? "milkBar-cow milkBar-served" : "milkBar-cow", otherCow(cowBody()));
      cow.setAttribute("style", placeInLine(slot));
      return cow;
    });
    const me = actor("milkBar-cow milkBar-me", bubble(moo), cowWith(prop("milkBar-ticket", `#${FIRST_TICKET + count}`)));
    me.setAttribute("style", placeInLine(count));
    const number = el("span", { class: "milkBar-number" });
    number.append(el("span", { class: "milkBar-now" }, `#${FIRST_TICKET}`), el("span", { class: "milkBar-next" }, `#${FIRST_TICKET + 1}`));
    const sign = el("div", { class: "milkBar-sign" });
    sign.append("Now serving ", number);
    return [actor("milkBar-bar", sign, art(MILK_BAR)), ...waiting, me];
  },
};

/**
 * She has stood here so long she is grey with dust and hung with cobwebs, and a spider lowers itself to look. She
 * sneezes it all off, and the dust cloud spells it out.
 */
const cobweb: Show = {
  ms: 8000,
  css: `
.cobweb { animation: cobweb var(--show) both; }
.cobweb .moo { animation: cobweb-moo var(--show) step-end both; }
.cobweb .body { transform-origin: 50% 100%; animation: cobweb-sneeze var(--show) both; }
.cobweb .cow { animation: cobweb-dust var(--show) both; }
.cobweb .open { animation: cobweb-open var(--show) step-end both; }
.cobweb .shut { animation: cobweb-shut var(--show) step-end both; }
.cobweb-web { position: absolute; font-size: 22px; animation: cobweb-web var(--show) both; }
.cobweb-web-a { left: -10px; top: -12px; --off: -70px; }
.cobweb-web-b { left: 46px; top: -14px; --off: -20px; }
.cobweb-web-c { left: -12px; top: 52px; --off: -90px; }
.cobweb-puff { position: absolute; left: 140px; top: 18px; font-size: 22px; animation: cobweb-puff var(--show) both; }
.cobweb-spider { top: 0; bottom: auto; left: calc(50vw + 10px); align-items: center; animation: cobweb-spider var(--show) both; }
/* A light halo keeps the spider in sight on a dark page. */
.cobweb-bug { filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.9)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.9)); }
.cobweb-thread { width: 0; height: calc(100vh - 160px); border-left: 1px solid var(--fgColor-muted, #59636e); }
.cobweb-cloud {
  left: calc(50vw + 70px);
  bottom: 90px;
  color: var(--fgColor-muted, #59636e);
  font: 700 34px/1 var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
  letter-spacing: 6px;
  text-shadow: 0 0 2px rgba(110, 118, 129, 0.3);
  transform-origin: 0 50%;
  animation: cobweb-cloud var(--show) both;
}
@keyframes cobweb {
  0% { transform: translateX(calc(50vw - 90px)); opacity: 0; }
  6%, 84% { transform: translateX(calc(50vw - 90px)); opacity: 1; animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); opacity: 1; }
}
@keyframes cobweb-dust {
  0%, 50% { color: var(--fgColor-muted, #59636e); background: var(--bgColor-muted, #f6f8fa); border-style: dashed; translate: 0 0; }
  53%, 84% { color: var(--fgColor-default, #1f2328); background: var(--bgColor-default, #ffffff); border-style: solid; translate: 0 0; }
  86% { translate: 0 -3px; }
  88% { translate: 0 0; }
  90% { translate: 0 -3px; }
  92% { translate: 0 0; }
  94% { translate: 0 -3px; }
  96%, 100% { translate: 0 0; color: var(--fgColor-default, #1f2328); background: var(--bgColor-default, #ffffff); border-style: solid; }
}
@keyframes cobweb-sneeze {
  0%, 38% { rotate: 0deg; scale: 1; translate: 0 0; }
  44%, 49% { rotate: -7deg; scale: 1.06; translate: -6px 0; animation-timing-function: cubic-bezier(0.6, 0, 1, 1); }
  52% { rotate: 9deg; scale: 0.95; translate: 12px 0; }
  58%, 100% { rotate: 0deg; scale: 1; translate: 0 0; }
}
@keyframes cobweb-open { 0% { opacity: 1; } 14% { opacity: 0; } 16% { opacity: 1; } 30% { opacity: 0; } 32% { opacity: 1; } 44% { opacity: 0; } 54% { opacity: 1; } }
@keyframes cobweb-shut { 0% { opacity: 0; } 14% { opacity: 1; } 16% { opacity: 0; } 30% { opacity: 1; } 32% { opacity: 0; } 44% { opacity: 1; } 54% { opacity: 0; } }
@keyframes cobweb-web {
  0%, 51% { opacity: 1; translate: 0 0; rotate: 0deg; }
  60%, 100% { opacity: 0; translate: var(--off) -50px; rotate: -60deg; }
}
@keyframes cobweb-puff { 0%, 51% { opacity: 0; scale: 0.4; } 53% { opacity: 1; scale: 1.2; } 62%, 100% { opacity: 0; scale: 1.8; translate: 30px -10px; } }
@keyframes cobweb-spider {
  0%, 10% { translate: 0 calc(-100vh + 200px); animation-timing-function: ease-out; }
  40%, 51% { translate: 0 0; animation-timing-function: ease-in; }
  58%, 100% { translate: 0 calc(-100vh + 200px); }
}
@keyframes cobweb-cloud {
  0%, 51% { opacity: 0; scale: 0.2; translate: -30px 20px; filter: blur(0); }
  57% { opacity: 0.95; scale: 1; translate: 0 0; filter: blur(0); }
  86% { opacity: 0.85; scale: 1.05; translate: 40px -30px; filter: blur(0); }
  96%, 100% { opacity: 0; scale: 1.1; translate: 60px -50px; filter: blur(4px); }
}
@keyframes cobweb-moo { 0% { opacity: 0; } 52% { opacity: 1; } 82% { opacity: 0; } }
`,
  build: (moo) => [
    actor("cobweb-spider", el("div", { class: "cobweb-thread" }), el("span", { class: "cobweb-bug" }, "🕷️")),
    actor("cobweb-cloud", el("span", {}, "rebase?")),
    actor("cobweb", bubble(moo), cowWith(prop("cobweb-web cobweb-web-a", "🕸️"), prop("cobweb-web cobweb-web-b", "🕸️"), prop("cobweb-web cobweb-web-c", "🕸️"), prop("cobweb-puff", "💨"))),
  ],
};

/**
 * Past bedtime the stage dims. She shuffles in in a nightcap with a candle, stops for an enormous yawn, nods off for a
 * moment, and shuffles on.
 */
const nightShift: Show = {
  ms: 8500,
  css: `
.nightShift-dark { inset: 0; background: radial-gradient(ellipse at center, transparent 35%, #0d1330 100%); animation: nightShift-dark var(--show) both; }
.nightShift-sky { top: 28px; bottom: auto; left: auto; right: 56px; color: var(--fgColor-attention, #9a6700); font-size: 28px; letter-spacing: 10px; animation: nightShift-sky var(--show) both; }
.nightShift { animation: nightShift var(--show) both; }
.nightShift .moo { margin-bottom: 48px; animation: nightShift-moo var(--show) step-end both; }
.nightShift .cow { animation-duration: 700ms; }
.nightShift .body { transform-origin: 50% 100%; animation: nightShift-yawn var(--show) both; }
.nightShift .open { animation: nightShift-open var(--show) step-end both; }
.nightShift .shut { animation: nightShift-shut var(--show) step-end both; }
.nightShift-cap { position: absolute; left: 100px; top: -24px; width: 30px; height: 28px; rotate: -14deg; }
.nightShift-hat { position: absolute; inset: 0; background: var(--fgColor-accent, #0969da); clip-path: polygon(0 100%, 100% 100%, 12% 0); }
.nightShift-pom {
  position: absolute;
  left: -2px;
  top: -6px;
  width: 10px;
  height: 10px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 50%;
  background: var(--bgColor-default, #ffffff);
}
.nightShift-candle { position: absolute; left: 148px; top: 20px; display: flex; flex-direction: column; align-items: center; }
.nightShift-glow {
  position: absolute;
  left: -26px;
  top: -30px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--bgColor-attention-muted, #fff8c5), transparent 70%);
  animation: nightShift-flicker 420ms ease-in-out infinite alternate;
}
.nightShift-flame { position: relative; width: 8px; height: 13px; border-radius: 50% 50% 50% 50% / 70% 70% 30% 30%; background: var(--fgColor-attention, #9a6700); animation: nightShift-flicker 300ms ease-in-out infinite alternate; }
.nightShift-wax { position: relative; width: 8px; height: 24px; border: 1px solid var(--borderColor-default, #d1d9e0); border-radius: 2px; background: var(--bgColor-default, #ffffff); }
.nightShift-z { position: absolute; left: 150px; top: -14px; color: var(--fgColor-muted, #59636e); font: 700 16px/1 ${SANS}; white-space: nowrap; animation: nightShift-z var(--show) both; }
@keyframes nightShift-dark { 0% { opacity: 0; } 12%, 88% { opacity: 0.18; } 100% { opacity: 0; } }
@keyframes nightShift-sky { 0% { opacity: 0; } 14%, 86% { opacity: 1; } 100% { opacity: 0; } }
@keyframes nightShift {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  36%, 74% { transform: translateX(calc(50vw - 110px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes nightShift-yawn {
  0%, 38% { scale: 1; rotate: 0deg; }
  44%, 50% { scale: 1.05 1.12; rotate: -5deg; }
  54% { scale: 1; rotate: 0deg; }
  58%, 66% { rotate: 6deg; }
  70%, 100% { scale: 1; rotate: 0deg; }
}
@keyframes nightShift-open { 0% { opacity: 1; } 42% { opacity: 0; } 70% { opacity: 1; } }
@keyframes nightShift-shut { 0% { opacity: 0; } 42% { opacity: 1; } 70% { opacity: 0; } }
@keyframes nightShift-flicker { from { opacity: 0.7; scale: 0.92 1; } to { opacity: 1; scale: 1.05 1.08; } }
@keyframes nightShift-z { 0%, 54% { opacity: 0; translate: 0 0; } 58% { opacity: 1; } 68% { opacity: 1; translate: 16px -24px; } 72%, 100% { opacity: 0; translate: 20px -30px; } }
@keyframes nightShift-moo { 0% { opacity: 0; } 40% { opacity: 1; } 74% { opacity: 0; } }
`,
  build: (moo) => {
    const cap = prop("nightShift-cap show-hat");
    cap.append(prop("nightShift-hat"), prop("nightShift-pom"));
    const candle = prop("nightShift-candle");
    candle.append(prop("nightShift-glow"), prop("nightShift-flame"), prop("nightShift-wax"));
    return [
      actor("nightShift-dark"),
      actor("nightShift-sky", el("span", {}, "☾ ✦ ˚ ✧")),
      actor("nightShift", bubble(moo), cowWith(cap, candle, prop("nightShift-z", "z Z z"))),
    ];
  },
};

/**
 * It's a merge on a Friday afternoon. Red and blue lights wash over the stage, a siren sign pulses, and she runs in
 * circles with her back on fire before fleeing for the weekend.
 */
const panic: Show = {
  ms: 7500,
  css: `
.panic-red, .panic-blue { inset: 0; animation-duration: 1400ms; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
.panic-red { background: radial-gradient(circle at 0 0, var(--fgColor-danger, #d1242f), transparent 45%); animation-name: panic-red; }
.panic-blue { background: radial-gradient(circle at 100% 0, var(--fgColor-accent, #0969da), transparent 45%); animation-name: panic-blue; }
.panic-sign {
  top: 18vh;
  bottom: auto;
  left: calc(50vw - 120px);
  padding: 6px 16px;
  border: 2px solid var(--borderColor-danger-emphasis, #cf222e);
  border-radius: 12px;
  background: var(--bgColor-danger-muted, #ffebe9);
  color: var(--fgColor-danger, #d1242f);
  font: 800 20px/1.4 ${SANS};
  white-space: nowrap;
  animation: panic-sign 700ms ease-in-out infinite alternate;
}
.panic { transform: translateX(calc(50vw - 90px)); animation: panic var(--show) both, panic-run 1400ms ease-in-out infinite alternate; }
.panic .moo { margin-bottom: 22px; animation: panic-moo var(--show) step-end both; }
.panic .body { animation: panic-face 2800ms step-end infinite; }
.panic .cow { animation: trot 120ms ease-in-out infinite alternate, panic-depth 2800ms ease-in-out infinite; }
.panic-fire { position: absolute; font-size: 22px; animation: panic-fire 260ms ease-in-out infinite alternate; }
.panic-fire-a { left: 26px; top: -20px; }
.panic-fire-b { left: 52px; top: -26px; animation-delay: 130ms; }
.panic-fire-c { left: 78px; top: -18px; animation-delay: 60ms; }
.panic-sweat { position: absolute; left: 136px; top: -6px; font-size: 16px; }
@keyframes panic-red { 0%, 100% { opacity: 0.15; } 50% { opacity: 0; } }
@keyframes panic-blue { 0%, 100% { opacity: 0; } 50% { opacity: 0.15; } }
@keyframes panic-sign { from { scale: 1; } to { scale: 1.08; } }
@keyframes panic {
  0% { transform: translateX(calc(50vw - 90px)); opacity: 0; }
  5%, 84% { transform: translateX(calc(50vw - 90px)); opacity: 1; animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); opacity: 1; }
}
@keyframes panic-run { from { translate: -200px 0; } to { translate: 200px 0; } }
@keyframes panic-face { 0% { scale: 1 1; } 50% { scale: -1 1; } }
@keyframes panic-depth { 0%, 50%, 100% { scale: 1; } 25% { scale: 1.12; } 75% { scale: 0.82; } }
@keyframes panic-fire { from { scale: 0.9; rotate: -8deg; } to { scale: 1.15; rotate: 8deg; } }
@keyframes panic-moo { 0% { opacity: 0; } 8% { opacity: 1; } 92% { opacity: 0; } }
`,
  build: (moo) => [
    actor("panic-red"),
    actor("panic-blue"),
    actor("panic-sign", el("span", {}, "🚨 FRIDAY MERGE 🚨")),
    actor("panic", bubble(moo), cowWith(prop("panic-fire panic-fire-a", "🔥"), prop("panic-fire panic-fire-b", "🔥"), prop("panic-fire panic-fire-c", "🔥"), prop("panic-sweat", "💦"))),
  ],
};

/** The fence she crows from. */
const FENCE = "|=|=|=|=|\n| | | | |\n| | | | |";

/**
 * The sun comes up. She hops onto a fence, puffs out her chest under a rooster's comb and crows the first merge of the
 * morning, quite sure she is a rooster. Then she hops down and gets on with her day.
 */
const rooster: Show = {
  ms: 8000,
  css: `
.rooster-sky { inset: 0; background: linear-gradient(to top, var(--bgColor-attention-muted, #fff8c5), transparent 65%); animation: rooster-sky var(--show) both; }
.rooster-sun {
  left: 72vw;
  bottom: 0;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  /* The sun is the sun in either theme. */
  background: radial-gradient(circle, #ffd33d, #f0883e);
  box-shadow: 0 0 40px 12px rgba(255, 211, 61, 0.45);
  animation: rooster-sun var(--show) both;
}
.rooster-fence { left: calc(50vw - 30px); }
.rooster { animation: rooster var(--show) both; }
.rooster .moo { margin-bottom: 34px; animation: rooster-moo var(--show) step-end both; }
.rooster .body { transform-origin: 50% 100%; animation: rooster-puff var(--show) both; }
.rooster-comb {
  position: absolute;
  left: 104px;
  top: -12px;
  width: 8px;
  height: 9px;
  border-radius: 50% 50% 20% 20%;
  background: var(--fgColor-danger, #d1242f);
  box-shadow: 7px -3px 0 var(--fgColor-danger, #d1242f), 14px 0 0 var(--fgColor-danger, #d1242f);
}
.rooster-notes { position: absolute; left: 230px; top: -50px; color: var(--fgColor-accent, #0969da); font: 700 18px/1 ${SANS}; white-space: nowrap; animation: rooster-notes var(--show) both; }
@keyframes rooster-sky { 0% { opacity: 0; } 40%, 85% { opacity: 1; } 100% { opacity: 0; } }
@keyframes rooster-sun { 0% { translate: 0 110px; opacity: 1; animation-timing-function: ease-out; } 45%, 88% { translate: 0 -150px; opacity: 1; } 100% { translate: 0 -150px; opacity: 0; } }
@keyframes rooster {
  0% { transform: translate(var(--offstage-left), 0); animation-timing-function: ease-out; }
  24% { transform: translate(calc(50vw - 210px), 0); animation-timing-function: ease-out; }
  29% { transform: translate(calc(50vw - 130px), -84px); animation-timing-function: ease-in; }
  33%, 76% { transform: translate(calc(50vw - 66px), -42px); animation-timing-function: ease-out; }
  80% { transform: translate(calc(50vw + 10px), -84px); animation-timing-function: ease-in; }
  84% { transform: translate(calc(50vw + 80px), 0); }
  100% { transform: translate(var(--offstage-right), 0); }
}
@keyframes rooster-puff {
  0%, 35% { scale: 1; rotate: 0deg; }
  39%, 70% { scale: 1.12; rotate: -7deg; }
  74%, 100% { scale: 1; rotate: 0deg; }
}
@keyframes rooster-notes {
  0%, 39% { opacity: 0; translate: 0 0; }
  42% { opacity: 1; }
  70% { opacity: 1; translate: 30px -40px; }
  74%, 100% { opacity: 0; translate: 36px -48px; }
}
@keyframes rooster-moo { 0% { opacity: 0; } 38% { opacity: 1; } 76% { opacity: 0; } }
`,
  build: (moo) => [
    actor("rooster-sky"),
    actor("rooster-sun"),
    actor("rooster-fence", art(FENCE)),
    actor("rooster", bubble(moo), cowWith(prop("rooster-comb show-hat"), prop("rooster-notes", "♪ ♫ ♪"))),
  ],
};

/** The sparks of one firework, as shadows of one dot: eight around it, in the colour its rule sets as `--spark`. */
const SPARKS = [
  [0, -40],
  [28, -28],
  [40, 0],
  [28, 28],
  [0, 40],
  [-28, 28],
  [-40, 0],
  [-28, -28],
]
  .map(([x, y]) => `${x}px ${y}px var(--spark)`)
  .join(", ");

/**
 * The first merge of a new year: fireworks burst over the page, one after the other, and the year's number glows while
 * the merge cow, in a party hat, watches them from the middle.
 */
const newYear: Show = {
  ms: 8000,
  css: `
.newYear { left: calc(50vw - 100px); animation: newYear-in var(--show) both; }
.newYear .moo { margin-bottom: 26px; }
.newYear-hat {
  position: absolute;
  left: calc(12px + 7.7em);
  top: -1.4em;
  width: 0;
  height: 0;
  border-left: 0.7em solid transparent;
  border-right: 0.7em solid transparent;
  border-bottom: 1.6em solid var(--fgColor-done, #8250df);
}
.newYear-burst { position: absolute; width: 4px; height: 4px; border-radius: 50%; box-shadow: ${SPARKS}; opacity: 0; animation: newYear-burst 2.2s ease-out 3 both; }
.newYear-b1 { left: 22vw; top: 22vh; --spark: var(--fgColor-danger, #d1242f); }
.newYear-b2 { left: 62vw; top: 14vh; --spark: var(--fgColor-attention, #9a6700); animation-delay: 700ms; }
.newYear-b3 { left: 80vw; top: 32vh; --spark: var(--fgColor-done, #8250df); animation-delay: 1400ms; }
.newYear-year { left: calc(50vw - 60px); bottom: auto; top: 40vh; color: var(--fgColor-default, #1f2328); font: 800 34px/1 ${SANS}; animation: newYear-in var(--show) both; }
@keyframes newYear-in { 0% { opacity: 0; } 8%, 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes newYear-burst { 0% { opacity: 1; scale: 0.1; } 70% { opacity: 1; scale: 1; } 100% { opacity: 0; scale: 1.15; } }
`,
  build: (moo) => [
    el("span", { class: "newYear-burst newYear-b1" }),
    el("span", { class: "newYear-burst newYear-b2" }),
    el("span", { class: "newYear-burst newYear-b3" }),
    el("span", { class: "actor newYear-year" }, String(new Date().getFullYear())),
    actor("newYear", bubble(moo), cowWith(prop("newYear-hat show-hat"))),
  ],
};

/** How far up each cow of the stack's tower stands on the one below, in pixels: her height, give or take. */
const TOWER_STEP = 74;

/** The keyframes of the stack's tower, for each level up to {@link TOWER_MAX}: dropping in, and dropping a level. */
const TOWER_KEYFRAMES = Array.from({ length: TOWER_MAX }, (_, index) => {
  const level = index + 1;
  const from = 4 + index * 8;
  const land = from + 8;
  const up = -index * TOWER_STEP;
  return `
.stackTower-${level} { animation: stackTower-in-${level} var(--show) both, stackTower-fade var(--show) both; }
.stackTower-falls .stackTower-${level}:not(.stackTower-merged) { animation-name: stackTower-drop-${level}, stackTower-fade; }
@keyframes stackTower-in-${level} { 0%, ${from}% { translate: 0 -110vh; } ${land}%, 100% { translate: 0 ${up}px; } }
@keyframes stackTower-drop-${level} { 0%, ${from}% { translate: 0 -110vh; } ${land}%, 66% { translate: 0 ${up}px; } 74%, 100% { translate: 0 ${up + TOWER_STEP}px; } }`;
}).join("");

/**
 * A stack: one cow per layer drops onto the one below, each with her layer's sign, and the tower sways. The layer the
 * viewer opened is the one that speaks. When the bottom layer is already merged, she trots off and the rest drop a level.
 */
const stackTower: Show<[moo: string, ...signs: string[]]> = {
  ms: 9000,
  css: `
.stackTower-cow { left: calc(50vw - 110px); }
.stackTower-cow .cow { animation: none; }
.stackTower-cow:not(.stackTower-1) .body { transform-origin: 50% 100%; animation: stackTower-sway 1.6s ease-in-out infinite alternate; }
.stackTower-sign {
  position: absolute;
  left: calc(100% + 8px);
  top: 24px;
  padding: 2px 10px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 12px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 600 12px/1.4 ${SANS};
  white-space: nowrap;
}
.stackTower-merged .stackTower-sign { color: var(--fgColor-done, #8250df); }
.stackTower-here .stackTower-sign { border-color: var(--fgColor-accent, #0969da); }
.stackTower-here .moo { position: absolute; right: calc(100% + 8px); bottom: 28px; margin: 0; }
.stackTower-falls .stackTower-merged { animation: stackTower-in-1 var(--show) both, stackTower-off var(--show) both; }
@keyframes stackTower-sway { from { rotate: -1.5deg; } to { rotate: 1.5deg; } }
@keyframes stackTower-fade { 0%, 94% { opacity: 1; } 100% { opacity: 0; } }
@keyframes stackTower-off { 0%, 64% { transform: none; opacity: 1; } 70% { transform: none; opacity: 1; } 86%, 100% { transform: translateX(60vw); opacity: 0; } }
${TOWER_KEYFRAMES}
`,
  build: (moo, ...signs) => {
    const falls = signs[0]?.endsWith(TOWER_MERGED) ?? false;
    const cows = signs.map((sign, index) => {
      const here = sign.startsWith(TOWER_HERE);
      const merged = sign.endsWith(TOWER_MERGED);
      const body = here ? cowBody() : otherCow(cowBody());
      body.append(el("span", { class: "stackTower-sign" }, sign.slice(here ? TOWER_HERE.length : 0)));
      const cow = actor(`stackTower-cow stackTower-${index + 1}${here ? " stackTower-here" : ""}${merged ? " stackTower-merged" : ""}`, body);
      if (here) cow.prepend(bubble(moo));
      return cow;
    });
    const tower = el("div", { class: falls ? "stackTower-falls" : "" });
    tower.style.cssText = "position: absolute; inset: 0;";
    tower.append(...cows);
    return [tower];
  },
};

/**
 * A bot's pull request: a robot cow pulls up in a delivery van, unloads one crate labelled with what it brings, and
 * drives off again.
 */
const deliveryVan: Show<[moo: string, crate: string]> = {
  ms: 8500,
  css: `
.deliveryVan { animation: deliveryVan-drive var(--show) both; }
.deliveryVan pre { padding: 4px 8px; border: 1px solid var(--borderColor-default, #d1d9e0); border-radius: 8px; background: var(--bgColor-muted, #f6f8fa); }
.deliveryVan-cow { left: calc(50vw + 170px); animation: deliveryVan-cow var(--show) both; }
.deliveryVan-cow .cow { scale: -1 1; }
.deliveryVan-cow .moo { animation: deliveryVan-moo var(--show) step-end both; }
.deliveryVan-crate {
  left: calc(50vw - 100px);
  padding: 2px 10px;
  border: 1px solid var(--borderColor-attention-emphasis, #9a6700);
  border-radius: 6px;
  background: var(--bgColor-attention-muted, #fff8c5);
  color: var(--fgColor-default, #1f2328);
  font: 600 12px/1.4 ${SANS};
  white-space: nowrap;
  animation: deliveryVan-crate var(--show) both;
}
@keyframes deliveryVan-drive {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  20%, 80% { transform: translateX(calc(50vw - 300px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes deliveryVan-cow { 0%, 22% { opacity: 0; transform: translateX(-120px); } 30%, 72% { opacity: 1; transform: none; } 78%, 100% { opacity: 0; transform: translateX(-120px); } }
@keyframes deliveryVan-crate { 0%, 34% { opacity: 0; transform: translateY(-30px); } 40%, 94% { opacity: 1; transform: none; } 100% { opacity: 0; } }
@keyframes deliveryVan-moo { 0%, 38% { opacity: 0; } 40%, 72% { opacity: 1; } 74%, 100% { opacity: 0; } }
`,
  build: (moo, crate) => [
    actor("deliveryVan", art(String.raw` _________________
| UDDER UPDATES   |\___
|  [::]  bot  ->  |  __\
'-(o)----------(o)-----'`)),
    actor("deliveryVan-crate", el("span", {}, `📦 ${crate}`)),
    actor("deliveryVan-cow", bubble(moo), robot()),
  ],
};

/**
 * @param tag The release's tag, painted on the hull.
 * @returns The ship's lines, as wide as the tag needs: the mast's indent, the deck, the hull's sides either side of
 *   the tag, and the keel in the waves.
 */
function hull(tag: string): { mast: string; deck: string; left: string; right: string; keel: string } {
  const width = Math.max(10, tag.length + 4);
  const before = Math.floor((width - tag.length) / 2);
  return {
    mast: " ".repeat(2 + Math.floor((width + 2) / 2)),
    deck: `  ${"_".repeat(width + 2)}`,
    left: `  \\${" ".repeat(before)}`,
    right: `${" ".repeat(width - tag.length - before)}/`,
    keel: ` ~~\\${"_".repeat(width - 2)}/~~~`,
  };
}

/**
 * A release published within the day: a bottle swings on a rope and breaks on the bow of a ship named for its tag,
 * which slides down into the waves and sails off while the cow who launched it waves.
 */
const shipLaunch: Show<[moo: string, tag: string]> = {
  ms: 9000,
  css: `
.shipLaunch-sea {
  left: 0;
  right: 0;
  bottom: 0;
  height: 34px;
  background: repeating-linear-gradient(90deg, var(--fgColor-accent, #0969da) 0 20px, color-mix(in srgb, var(--fgColor-accent, #0969da) 55%, transparent) 20px 40px);
  opacity: 0.8;
  clip-path: polygon(0 40%, 5% 0, 10% 40%, 15% 0, 20% 40%, 25% 0, 30% 40%, 35% 0, 40% 40%, 45% 0, 50% 40%, 55% 0, 60% 40%, 65% 0, 70% 40%, 75% 0, 80% 40%, 85% 0, 90% 40%, 95% 0, 100% 40%, 100% 100%, 0 100%);
  animation: shipLaunch-in var(--show) both;
}
.shipLaunch-ship { left: calc(50vw - 60px); animation: shipLaunch-slide var(--show) both; }
.shipLaunch-ship pre { font-size: 14px; }
.shipLaunch-hull { color: var(--fgColor-accent, #0969da); }
.shipLaunch { left: calc(50vw - 270px); animation: shipLaunch-in var(--show) both; }
.shipLaunch .moo { animation: shipLaunch-moo var(--show) step-end both; }
.shipLaunch-bottle { position: absolute; right: -40px; top: 10px; font-size: 22px; transform-origin: 0 100%; animation: shipLaunch-swing var(--show) both; }
.shipLaunch-smash { left: calc(50vw - 90px); bottom: 70px; color: var(--fgColor-accent, #0969da); font: 700 18px/1 ${SANS}; animation: shipLaunch-smash var(--show) both; }
@keyframes shipLaunch-in { 0% { opacity: 0; } 6%, 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes shipLaunch-slide {
  0% { opacity: 0; transform: none; }
  6%, 40% { opacity: 1; transform: none; animation-timing-function: ease-in; }
  80% { opacity: 1; transform: translate(30vw, 26px) rotate(3deg); }
  100% { opacity: 0; transform: translate(45vw, 26px) rotate(3deg); }
}
@keyframes shipLaunch-swing { 0%, 18% { rotate: -60deg; opacity: 1; } 30% { rotate: 20deg; opacity: 1; } 32%, 100% { rotate: 20deg; opacity: 0; } }
@keyframes shipLaunch-smash { 0%, 30% { opacity: 0; scale: 0.6; } 34%, 48% { opacity: 1; scale: 1; } 56%, 100% { opacity: 0; scale: 1; } }
@keyframes shipLaunch-moo { 0%, 34% { opacity: 0; } 36%, 100% { opacity: 1; } }
`,
  build: (moo, tag) => {
    const ship = el("pre");
    const { mast, deck, left, right, keel } = hull(tag);
    ship.append(`${mast}|>\n${mast}|\n${deck}\n${left}`, el("span", { class: "shipLaunch-hull" }, tag), `${right}\n${keel}`);
    return [
      actor("shipLaunch-sea"),
      actor("shipLaunch-ship", ship),
      el("span", { class: "actor shipLaunch-smash" }, "SMASH!"),
      actor("shipLaunch", bubble(moo), cowWith(prop("shipLaunch-bottle", "🍾"))),
    ];
  },
};

/**
 * The shows that greet a pull request on arrival, or celebrate a merge in place of a trick, or a new release, by the
 * moment's name.
 */
export const PULL_SHOWS = {
  demolition,
  minimalist,
  timeMachine,
  /** Her line, then how many cows wait in line ahead of her, as the merge queue counts them. */
  milkBar,
  cobweb,
  nightShift,
  panic,
  rooster,
  newYear,
  /** Her line, then the crate's label, as {@link crateLabel} writes it. */
  deliveryVan,
  /** Her line, then the signs of the tower, bottom first, as {@link towerSigns} writes them. */
  stackTower,
  /** Her line, then the release's tag, painted on the ship's hull. */
  shipLaunch,
};

/** @returns The robot cow the bot sends with its crate: not her, so she wears nothing of hers. */
function robot(): HTMLElement {
  return otherCow(cowBody({ muzzle: el("span", {}, "[__]") }));
}

/** @param her The minimalist. @returns Her, her black turtleneck taking the place of what she wears round her neck. */
function turtleneck(her: HTMLElement): HTMLElement {
  her.classList.add("show-neck");
  return her;
}
