import { el } from "./dom";
import { actor, art, bubble, cowBody, eyes, type Show } from "./cow-parts";

/**
 * The shows that come as the viewer watches a pull request change: its checks fail, run or recover, its reviewers
 * approve or request changes, its threads get resolved, it leaves draft, gets closed, or someone else merges the
 * viewer's own.
 */

/** The sans-serif type of signs and sound effects, as GitHub sets it. */
const SANS = `var(--fontStack-sansSerif, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif)`;

/**
 * @param className The prop's class, which places and moves it.
 * @param text What it shows.
 * @returns A prop made of a few characters or an emoji, for a show to place.
 */
function prop(className: string, text: string): HTMLElement {
  return el("span", { class: className }, text);
}

/** @param extra Props to hang on her body, like a stethoscope. @returns The cow, as {@link cowBody} draws her, with them. */
function cowWith(...extra: HTMLElement[]): HTMLElement {
  const body = cowBody();
  body.append(...extra);
  return body;
}

/**
 * The checks failed: a cow lies on her back with her legs in the air, twitching. The vet trots in, listens with a
 * stethoscope while a heartbeat line wobbles, gives the diagnosis and leaves.
 */
const vet: Show = {
  ms: 8000,
  css: `
.vet-patient { left: calc(50vw - 230px); animation: vet-patient var(--show) both; }
.vet-patient .body { transform-origin: 50% 60%; rotate: 180deg; translate: 0 -8px; }
.vet-patient .cow { animation: trot 300ms ease-in-out infinite alternate, vet-twitch 900ms ease-in-out infinite; }
.vet-patient .open { opacity: 0; }
.vet-patient .shut { opacity: 1; }
.vet-sign {
  left: calc(50vw - 200px);
  bottom: 190px;
  padding: 2px 10px;
  border: 1px solid var(--borderColor-danger-emphasis, #cf222e);
  border-radius: 12px;
  background: var(--bgColor-danger-muted, #ffebe9);
  color: var(--fgColor-danger, #d1242f);
  font: 700 13px/1.4 ${SANS};
  white-space: nowrap;
  animation: vet-patient var(--show) both;
}
.vet-doctor { animation: vet-doctor var(--show) both; }
.vet-doctor .cow { scale: -1 1; }
.vet-scope { position: absolute; left: -16px; top: 30px; font-size: 20px; transform-origin: 100% 0; animation: vet-listen var(--show) both; }
.vet-cap {
  position: absolute;
  left: 22px;
  top: -12px;
  padding: 0 4px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 6px 6px 2px 2px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-danger, #d1242f);
  font: 700 12px/1.2 ${SANS};
}
.vet-doctor .moo { position: absolute; right: 40px; bottom: calc(100% + 18px); margin: 0; animation: vet-moo var(--show) step-end both; }
.vet-pulse {
  left: calc(50vw - 210px);
  bottom: 130px;
  color: var(--fgColor-danger, #d1242f);
  font-weight: 700;
  animation: vet-pulse var(--show) both;
}
@keyframes vet-patient { 0% { opacity: 0; } 5%, 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes vet-twitch { 0%, 70%, 100% { transform: none; } 78% { transform: skewX(10deg); } 86% { transform: skewX(-10deg); } }
@keyframes vet-doctor {
  0%, 8% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  32%, 78% { transform: translateX(calc(50vw - 64px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes vet-listen {
  0%, 34%, 76%, 100% { rotate: 0deg; translate: 0 0; }
  40%, 48%, 56% { rotate: -25deg; translate: -14px 6px; }
  44%, 52%, 60% { rotate: -18deg; translate: -14px 6px; }
}
@keyframes vet-pulse {
  0%, 36% { opacity: 0; clip-path: inset(0 100% 0 0); }
  40% { opacity: 1; clip-path: inset(0 100% 0 0); }
  56% { opacity: 1; clip-path: inset(0 0 0 0); }
  62%, 100% { opacity: 0; clip-path: inset(0 0 0 0); }
}
@keyframes vet-moo { 0% { opacity: 0; } 60% { opacity: 1; } 80%, 100% { opacity: 0; } }
`,
  build: (moo) => [
    actor("vet-sign", el("span", {}, "✚ CI failed")),
    actor("vet-patient", cowBody()),
    actor("vet-pulse", art(VET_PULSE)),
    actor("vet-doctor", bubble(moo), cowWith(prop("vet-scope", "🩺"), prop("vet-cap", "✚"))),
  ],
};

const VET_PULSE = String.raw`___/\  __/\/\___ ?
      \/`;

/**
 * The checks recovered: the cow on her back kicks, flips onto her feet with a spark, says her line and gallops off,
 * while the vet takes a bow under a green sign.
 */
const cured: Show = {
  ms: 6500,
  css: `
.cured-patient { animation: cured-patient var(--show) both; }
.cured-patient .body { transform-origin: 50% 60%; animation: cured-flip var(--show) both; }
.cured-patient .moo { animation: cured-moo var(--show) step-end both; }
.cured-patient .open { animation: cured-eyes-open var(--show) step-end both; }
.cured-patient .shut { animation: cured-eyes-shut var(--show) step-end both; }
.cured-doctor { left: calc(50vw - 330px); animation: cured-doctor var(--show) both; }
.cured-doctor .body { transform-origin: 50% 100%; animation: cured-bow var(--show) both; }
.cured-scope { position: absolute; right: -14px; top: 30px; font-size: 20px; }
.cured-spark { left: calc(50vw - 20px); bottom: 110px; font-size: 28px; animation: cured-spark var(--show) both; }
.cured-sign {
  left: calc(50vw - 110px);
  bottom: 170px;
  padding: 4px 12px;
  border: 1px solid var(--borderColor-success-emphasis, #1f883d);
  border-radius: 12px;
  background: var(--bgColor-success-muted, #dafbe1);
  color: var(--fgColor-success, #1a7f37);
  font: 700 14px/1.4 ${SANS};
  white-space: nowrap;
  animation: cured-sign var(--show) both;
}
@keyframes cured-patient {
  0% { transform: translateX(calc(50vw - 90px)); opacity: 0; }
  5%, 55% { transform: translateX(calc(50vw - 90px)); opacity: 1; animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); opacity: 1; }
}
@keyframes cured-flip {
  0%, 10% { rotate: 180deg; translate: 0 -8px; }
  13% { rotate: 170deg; translate: 0 -8px; }
  16% { rotate: 190deg; translate: 0 -8px; }
  20% { rotate: 180deg; translate: 0 -8px; }
  27% { rotate: 270deg; translate: 0 -90px; }
  34%, 100% { rotate: 360deg; translate: 0 0; }
}
@keyframes cured-eyes-open { 0% { opacity: 0; } 30% { opacity: 1; } }
@keyframes cured-eyes-shut { 0% { opacity: 1; } 30% { opacity: 0; } }
@keyframes cured-moo { 0% { opacity: 0; } 36% { opacity: 1; } 70%, 100% { opacity: 0; } }
@keyframes cured-spark {
  0%, 30% { opacity: 0; scale: 0.2; }
  35% { opacity: 1; scale: 1.4; }
  45% { opacity: 0; scale: 1.8; }
  100% { opacity: 0; }
}
@keyframes cured-sign {
  0%, 32% { opacity: 0; scale: 0.4; }
  36% { opacity: 1; scale: 1.2; }
  40%, 88% { opacity: 1; scale: 1; }
  96%, 100% { opacity: 0; scale: 1; }
}
@keyframes cured-doctor { 0% { opacity: 0; } 6%, 90% { opacity: 1; } 100% { opacity: 0; } }
@keyframes cured-bow { 0%, 40%, 58%, 100% { rotate: 0deg; } 46%, 52% { rotate: 14deg; } }
`,
  build: (moo) => [
    actor("cured-sign", el("span", {}, "✓ All checks passed")),
    actor("cured-doctor", cowWith(prop("cured-scope", "🩺"))),
    actor("cured-patient", bubble(moo), cowBody()),
    actor("cured-spark", el("span", {}, "✨")),
  ],
};

/** The treadmill under her: its handrail, and a belt whose treads run as she jogs. */
function treadmillMachine(running: boolean): HTMLElement {
  const machine = el("pre", { class: "treadmill-machine" });
  const belt = el("span", { class: "treadmill-belt" });
  belt.append(el("span", { class: running ? "treadmill-tread" : "treadmill-tread treadmill-stopping" }, "=-".repeat(24)));
  machine.append(" (o", belt, "o)\n  /                  \\");
  return machine;
}

/** The handrail and console of the treadmill, in front of her, with what the checks show. */
const TREADMILL_RAIL = String.raw` _____
|CI ..|
|_____|
  ||
  ||
  ||`;

/** The styles both treadmill shows share: the corner, the size, the machine. */
const TREADMILL_CSS = `
/* Above FloHub's own floating pill in the same corner, which she would hide for as long as the checks run. */
.treadmill-rig { left: 16px; bottom: 72px; transform-origin: 0 100%; scale: 0.7; }
.treadmill-rig .moo { margin-left: 20px; font-size: 16px; }
.treadmill-stand { display: flex; align-items: flex-end; }
.treadmill-runner { display: flex; flex-direction: column; align-items: flex-start; }
.treadmill-runner .cow { margin-left: 8px; }
.treadmill-rail { margin-left: -6px; color: var(--fgColor-muted, #59636e); }
.treadmill-machine { margin-top: -2px; color: var(--fgColor-muted, #59636e); }
.treadmill-belt { display: inline-block; width: 20ch; overflow: hidden; vertical-align: bottom; }
.treadmill-tread { display: inline-block; animation: treadmill-belt 240ms linear infinite; }
@keyframes treadmill-belt { from { translate: 0 0; } to { translate: -2ch 0; } }
/* While she runs she catches the pointer, for her × to show only while the viewer hovers her. */
.treadmill-rig.treadmill { pointer-events: auto; }
.treadmill-dismiss {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 50%;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-muted, #59636e);
  font: 16px/1 var(--fontStack-sansSerif, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif);
  box-shadow: var(--shadow-floating-small, 0 1px 3px rgba(31, 35, 40, 0.12));
  cursor: pointer;
  opacity: 0;
  transition: opacity 150ms;
}
.treadmill-rig:hover .treadmill-dismiss { opacity: 0.7; }
.treadmill-rig .treadmill-dismiss:hover { opacity: 1; color: var(--fgColor-default, #1f2328); }
`;

/** The class of the × on the treadmill, which sends her off until the next run of checks. */
export const TREADMILL_DISMISS = "treadmill-dismiss";

/**
 * @param moo What she says.
 * @returns Her on the treadmill in the corner, a drop of sweat flying off her, with an × that shows while the viewer
 *   hovers her and sends her off.
 */
function treadmillRig(moo: string, running: boolean, className: string): HTMLElement {
  const runner = el("div", { class: "treadmill-runner" });
  runner.append(cowWith(prop("treadmill-sweat", "💦")), treadmillMachine(running));
  const stand = el("div", { class: "treadmill-stand" });
  stand.append(runner, art(TREADMILL_RAIL, "treadmill-rail"));
  const rig = actor(`treadmill-rig ${className}`, bubble(moo), stand);
  if (running) {
    // The stage is hidden from assistive tech, so the × stays out of the tab order too: it is for the mouse only.
    const title = "Send her off until the next run of checks";
    rig.append(el("button", { type: "button", class: TREADMILL_DISMISS, title, tabindex: "-1" }, "×"));
  }
  return rig;
}

/** The checks are running: small in the bottom-left corner, she jogs on a treadmill, round after round, and sweats. */
const treadmill: Show = {
  ms: 4000,
  loop: true,
  css: `${TREADMILL_CSS}
.treadmill .cow { animation-duration: 160ms; }
.treadmill .body { animation: treadmill-bob 480ms ease-in-out infinite; }
.treadmill .moo { animation: treadmill-moo var(--show) step-end infinite; }
.treadmill-sweat { position: absolute; left: 60px; top: 0; font-size: 12px; opacity: 0; animation: treadmill-sweat var(--show) ease-out infinite; }
@keyframes treadmill-bob { 0%, 100% { translate: 0 0; } 50% { translate: 4px 0; } }
@keyframes treadmill-moo { 0% { opacity: 1; } 45%, 100% { opacity: 0; } }
@keyframes treadmill-sweat {
  0%, 55% { opacity: 0; translate: 0 0; }
  60% { opacity: 1; translate: 0 0; }
  80% { opacity: 1; translate: -30px -14px; }
  90%, 100% { opacity: 0; translate: -46px 6px; }
}
`,
  build: (moo) => [treadmillRig(moo, true, "treadmill")],
};

/**
 * The checks are done: the belt flings her backwards off the treadmill. She lies on her back with her eyes shut,
 * huffing, and then the corner fades.
 */
const treadmillDone: Show = {
  ms: 4500,
  css: `
.treadmillDone { animation: treadmillDone-fade var(--show) both; }
.treadmillDone .body { transform-origin: 50% 50%; animation: treadmillDone-fall var(--show) both; }
.treadmillDone .cow { animation: treadmillDone-pant 500ms ease-in-out infinite alternate; }
.treadmillDone .open { animation: treadmillDone-open var(--show) step-end both; }
.treadmillDone .shut { animation: treadmillDone-shut var(--show) step-end both; }
.treadmillDone .moo { animation: treadmillDone-moo var(--show) step-end both; }
.treadmillDone .treadmill-tread { animation-duration: 600ms; animation-iteration-count: 3; animation-timing-function: ease-out; }
.treadmillDone .treadmill-sweat { display: none; }
@keyframes treadmillDone-fall {
  0%, 12% { rotate: 0deg; translate: 0 0; }
  20% { rotate: -50deg; translate: -20px -40px; }
  30% { rotate: -180deg; translate: 10px 110px; }
  34% { rotate: -170deg; translate: 10px 100px; }
  38%, 100% { rotate: -180deg; translate: 10px 110px; }
}
@keyframes treadmillDone-pant { from { scale: 1 1; } to { scale: 1 1.04; } }
@keyframes treadmillDone-open { 0% { opacity: 1; } 30% { opacity: 0; } }
@keyframes treadmillDone-shut { 0% { opacity: 0; } 30% { opacity: 1; } }
@keyframes treadmillDone-moo { 0% { opacity: 0; } 40% { opacity: 1; } 85%, 100% { opacity: 0; } }
@keyframes treadmillDone-fade { 0%, 80% { opacity: 1; } 100% { opacity: 0; } }
`,
  build: (moo) => [treadmillRig(moo, false, "treadmillDone")],
};

/**
 * Approved: she walks to the middle, a crown drops onto her head, a trumpeter plays a fanfare, and she curtsies, then
 * walks off wearing it.
 */
const coronation: Show = {
  ms: 7500,
  css: `
.coronation { animation: coronation var(--show) both; }
.coronation .body { transform-origin: 50% 100%; animation: coronation-curtsy var(--show) both; }
.coronation .moo { margin-bottom: 30px; animation: coronation-moo var(--show) step-end both; }
.coronation-crown { position: absolute; left: 96px; top: -24px; font-size: 26px; animation: coronation-crown var(--show) both; }
.coronation-herald { left: calc(50vw + 140px); animation: coronation-herald var(--show) both; }
.coronation-herald .cow { scale: -1 1; }
.coronation-herald .body { transform-origin: 50% 100%; animation: coronation-blow var(--show) both; }
.coronation-trumpet { position: absolute; left: -30px; top: 26px; font-size: 26px; }
.coronation-notes {
  left: calc(50vw + 70px);
  bottom: 110px;
  color: var(--fgColor-attention, #9a6700);
  font: 700 22px/1 ${SANS};
  animation: coronation-notes var(--show) both;
}
@keyframes coronation {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  24%, 74% { transform: translateX(calc(50vw - 150px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes coronation-crown {
  0%, 26% { opacity: 0; translate: 0 -70vh; animation-timing-function: ease-in; }
  27% { opacity: 1; translate: 0 -70vh; animation-timing-function: ease-in; }
  36% { translate: 0 0; rotate: 0deg; }
  38% { translate: 0 -10px; rotate: -8deg; }
  40%, 100% { opacity: 1; translate: 0 0; rotate: 0deg; }
}
@keyframes coronation-curtsy {
  0%, 54%, 68%, 100% { scale: 1 1; rotate: 0deg; }
  58%, 64% { scale: 1.04 0.86; rotate: 6deg; }
}
@keyframes coronation-moo { 0% { opacity: 0; } 42% { opacity: 1; } 76% { opacity: 0; } }
@keyframes coronation-herald { 0%, 14% { opacity: 0; } 20%, 76% { opacity: 1; } 84%, 100% { opacity: 0; } }
@keyframes coronation-blow {
  0%, 22%, 40%, 100% { scale: 1; }
  26%, 30%, 34% { scale: 1.08 0.96; }
  28%, 32%, 36% { scale: 0.98 1.04; }
}
@keyframes coronation-notes {
  0%, 22% { opacity: 0; translate: 0 0; }
  26% { opacity: 1; translate: 0 0; }
  42% { opacity: 1; translate: -20px -50px; }
  50%, 100% { opacity: 0; translate: -30px -80px; }
}
`,
  build: (moo) => [
    actor("coronation", bubble(moo), cowWith(prop("coronation-crown", "👑"))),
    actor("coronation-herald", cowWith(prop("coronation-trumpet", "📯"))),
    actor("coronation-notes", el("span", {}, "♪ ♫ ♪")),
  ],
};

/** @returns The judge in her wig, peering over the bench, eyes that can blink. */
function judgeArt(): HTMLElement {
  const judge = el("pre", { class: "judge-bench" });
  judge.append("     @@@^__^@@@\n    @@@ (", eyes(), ") @@@\n    @@@ (__) @@@\n ________________\n|    ⚖  COURT    |\n|________________|");
  return judge;
}

/**
 * Changes requested: the bench rises with the judge in her powdered wig. She bangs the gavel three times, gives the
 * verdict, and leaves slowly and dramatically, sinking with her bench.
 */
const judge: Show = {
  ms: 8000,
  css: `
.judge { left: calc(50vw - 90px); animation: judge var(--show) both; }
.judge pre { font-size: 14px; }
.judge .moo { margin: 0 0 10px 30px; animation: judge-moo var(--show) step-end both; }
.judge-gavel { position: absolute; right: -30px; bottom: 34px; font-size: 30px; transform-origin: 80% 80%; animation: judge-gavel var(--show) both; }
.judge-bang {
  position: absolute;
  left: calc(100% + 44px);
  bottom: 48px;
  white-space: nowrap;
  color: var(--fgColor-danger, #d1242f);
  font: 800 18px/1 ${SANS};
  animation: judge-bang var(--show) both;
}
.judge-doom {
  left: calc(50vw - 60px);
  bottom: 150px;
  color: var(--fgColor-muted, #59636e);
  font: italic 600 14px/1 ${SANS};
  animation: judge-doom var(--show) both;
}
.judge .open { animation: blink-open var(--show) step-end both; }
.judge .shut { animation: blink-shut var(--show) step-end both; }
@keyframes judge {
  0% { transform: translateY(130%); }
  12%, 72% { transform: translateY(0); rotate: 0deg; animation-timing-function: ease-in; }
  100% { transform: translate(160px, 130%); rotate: 12deg; }
}
@keyframes judge-gavel {
  0%, 16%, 21%, 26%, 31%, 100% { rotate: 0deg; }
  18%, 23%, 28% { rotate: -50deg; }
}
@keyframes judge-bang {
  0%, 17% { opacity: 0; scale: 0.5; }
  19% { opacity: 1; scale: 1.3; }
  31% { opacity: 1; scale: 1; }
  34%, 100% { opacity: 0; }
}
@keyframes judge-moo { 0% { opacity: 0; } 34% { opacity: 1; } 70%, 100% { opacity: 0; } }
@keyframes judge-doom { 0%, 70% { opacity: 0; } 74%, 94% { opacity: 1; } 100% { opacity: 0; } }
`,
  build: (moo) => {
    const bench = judgeArt();
    const box = el("div", { class: "body" });
    box.append(bench, prop("judge-gavel", "🔨"), prop("judge-bang", "BANG! BANG! BANG!"));
    return [
      actor("judge", bubble(moo), box),
      actor("judge-doom", el("span", {}, "dun dun DUNNN…")),
    ];
  },
};

/**
 * Asked to look again: she flies in spinning like a boomerang, sails out past the right edge, comes back the same way,
 * lands in the middle, says her line and spins off again.
 */
const boomerang: Show = {
  ms: 6500,
  css: `
.boomerang { animation: boomerang var(--show) both; }
.boomerang .body { transform-origin: 50% 50%; animation: boomerang-spin var(--show) both; }
.boomerang .moo { animation: boomerang-moo var(--show) step-end both; }
.boomerang-whoosh {
  color: var(--fgColor-muted, #59636e);
  font: 700 20px/1 ${SANS};
  animation: boomerang var(--show) both, boomerang-whoosh var(--show) step-end both;
}
@keyframes boomerang {
  0% { translate: var(--offstage-left) -10vh; animation-timing-function: ease-out; }
  20% { translate: 70vw -55vh; animation-timing-function: ease-in; }
  32% { translate: var(--offstage-right) -40vh; animation-timing-function: ease-out; }
  44% { translate: 70vw -15vh; animation-timing-function: ease-in-out; }
  58%, 82% { translate: calc(50vw - 90px) 0; animation-timing-function: ease-in; }
  100% { translate: var(--offstage-left) -30vh; }
}
@keyframes boomerang-spin {
  0% { rotate: 0deg; }
  56% { rotate: 1800deg; }
  58%, 82% { rotate: 1800deg; }
  100% { rotate: 1080deg; }
}
@keyframes boomerang-moo { 0% { opacity: 0; } 60% { opacity: 1; } 82%, 100% { opacity: 0; } }
@keyframes boomerang-whoosh { 0% { opacity: 1; } 56% { opacity: 0; } }
`,
  build: (moo) => [actor("boomerang-whoosh", el("span", {}, "~ ~ ~")), actor("boomerang", bubble(moo), cowBody())],
};

/** What the comment bubbles she eats say. */
const GRAZING_COMMENTS = ["nit: typo", "why?", "rename this"] as const;

/**
 * Every thread resolved: she walks along the bottom, stopping to eat each comment bubble lying there like grass. A
 * tiny ✓ sprouts where each was. Full, she burps and walks off.
 */
const grazing: Show = {
  ms: 8000,
  css: `
.grazing { animation: grazing var(--show) both; }
.grazing .body { transform-origin: 90% 100%; animation: grazing-munch var(--show) both; }
.grazing .moo { animation: grazing-moo var(--show) step-end both; }
.grazing-comment {
  bottom: 18px;
  padding: 2px 8px;
  border: 1px solid var(--borderColor-accent-muted, rgba(84, 174, 255, 0.4));
  border-radius: 10px 10px 10px 2px;
  background: var(--bgColor-accent-muted, #ddf4ff);
  color: var(--fgColor-accent, #0969da);
  font: 600 12px/1.4 ${SANS};
  white-space: nowrap;
  transform-origin: 0 100%;
}
.grazing-check { bottom: 20px; color: var(--fgColor-success, #1a7f37); font: 800 16px/1 ${SANS}; }
.grazing-c1, .grazing-k1 { left: 25vw; }
.grazing-c2, .grazing-k2 { left: 42vw; }
.grazing-c3, .grazing-k3 { left: 59vw; }
.grazing-c1 { animation: grazing-eat1 var(--show) both; }
.grazing-c2 { animation: grazing-eat2 var(--show) both; }
.grazing-c3 { animation: grazing-eat3 var(--show) both; }
.grazing-k1 { animation: grazing-sprout1 var(--show) both; }
.grazing-k2 { animation: grazing-sprout2 var(--show) both; }
.grazing-k3 { animation: grazing-sprout3 var(--show) both; }
@keyframes grazing {
  0% { transform: translateX(var(--offstage-left)); }
  16%, 24% { transform: translateX(calc(25vw - 150px)); }
  34%, 42% { transform: translateX(calc(42vw - 150px)); }
  52%, 82% { transform: translateX(calc(59vw - 150px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes grazing-munch {
  0%, 15%, 25%, 33%, 43%, 51%, 61%, 100% { rotate: 0deg; }
  18%, 22%, 36%, 40%, 54%, 58% { rotate: 7deg; }
  20%, 38%, 56% { rotate: 4deg; }
}
@keyframes grazing-moo { 0% { opacity: 0; } 64% { opacity: 1; } 84%, 100% { opacity: 0; } }
@keyframes grazing-eat1 { 0%, 17% { opacity: 1; scale: 1; } 21% { opacity: 1; scale: 0.5 0.6; } 23%, 100% { opacity: 0; scale: 0; } }
@keyframes grazing-eat2 { 0%, 35% { opacity: 1; scale: 1; } 39% { opacity: 1; scale: 0.5 0.6; } 41%, 100% { opacity: 0; scale: 0; } }
@keyframes grazing-eat3 { 0%, 53% { opacity: 1; scale: 1; } 57% { opacity: 1; scale: 0.5 0.6; } 59%, 100% { opacity: 0; scale: 0; } }
@keyframes grazing-sprout1 { 0%, 30% { opacity: 0; scale: 0; } 34% { opacity: 1; scale: 1.4; } 38%, 92% { opacity: 1; scale: 1; } 100% { opacity: 0; } }
@keyframes grazing-sprout2 { 0%, 48% { opacity: 0; scale: 0; } 52% { opacity: 1; scale: 1.4; } 56%, 92% { opacity: 1; scale: 1; } 100% { opacity: 0; } }
@keyframes grazing-sprout3 { 0%, 84% { opacity: 0; scale: 0; } 88% { opacity: 1; scale: 1.4; } 92% { opacity: 1; scale: 1; } 100% { opacity: 0; } }
`,
  build: (moo) => [
    ...GRAZING_COMMENTS.map((text, index) => actor(`grazing-comment grazing-c${index + 1}`, el("span", {}, `💬 ${text}`))),
    ...GRAZING_COMMENTS.map((_, index) => actor(`grazing-check grazing-k${index + 1}`, el("span", {}, "✓"))),
    actor("grazing", bubble(moo), cowBody()),
  ],
};

const SALON_CHAIR = String.raw`  ____________________
 [____________________]
        ||    ||
       _||____||_`;

/**
 * Lots of nits: a customer sits in the salon chair by a barber's pole. The hairdresser trots in with her scissors, snips
 * one single hair off the customer's head, says her line and leaves. The hair drifts to the floor.
 */
const salon: Show = {
  ms: 8000,
  css: `
.salon-chair { left: calc(50vw - 200px); animation: salon-fade var(--show) both; }
.salon-chair .cow { animation: none; }
.salon-seat { margin: -10px 0 0 -8px; color: var(--fgColor-muted, #59636e); }
.salon-hair { position: absolute; left: 104px; top: -14px; font: 700 14px/1 var(--fontStack-monospace, ui-monospace, monospace); color: var(--fgColor-default, #1f2328); animation: salon-hair var(--show) both; }
.salon-pole { left: calc(50vw - 250px); bottom: 20px; font-size: 32px; animation: salon-fade var(--show) both; }
.salon-snip-word {
  left: calc(50vw - 110px);
  bottom: 150px;
  color: var(--fgColor-accent, #0969da);
  font: 800 16px/1 ${SANS};
  animation: salon-word var(--show) both;
}
.salon-stylist { animation: salon-stylist var(--show) both; }
.salon-stylist .cow { scale: -1 1; }
.salon-stylist .moo { position: absolute; right: 30px; bottom: calc(100% + 30px); margin: 0; animation: salon-moo var(--show) step-end both; }
/* Her bell and beard would tangle with the scissors; visibility, since her rank sets display. */
.salon-chair .bell, .salon-chair .beard, .salon-stylist .bell, .salon-stylist .beard { visibility: hidden; }
.salon-scissors { position: absolute; left: -40px; top: -6px; font-size: 26px; transform-origin: 80% 50%; animation: salon-scissors var(--show) both; }
@keyframes salon-fade { 0% { opacity: 0; } 5%, 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes salon-stylist {
  0%, 6% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  30%, 74% { transform: translateX(calc(50vw - 20px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes salon-scissors {
  0%, 36% { rotate: 0deg; translate: 0 0; }
  40% { rotate: -20deg; translate: -14px -4px; }
  44% { rotate: 10deg; translate: -14px -4px; }
  46% { rotate: -20deg; translate: -14px -4px; }
  48% { rotate: 10deg; translate: -14px -4px; }
  52%, 100% { rotate: 0deg; translate: 0 0; }
}
@keyframes salon-hair {
  0%, 47% { translate: 0 0; rotate: 0deg; opacity: 1; }
  60% { translate: 14px 40px; rotate: 90deg; opacity: 1; }
  72% { translate: -8px 70px; rotate: 200deg; opacity: 1; }
  82% { translate: 6px 96px; rotate: 270deg; opacity: 1; }
  92%, 100% { translate: 6px 96px; rotate: 270deg; opacity: 0; }
}
@keyframes salon-word { 0%, 46% { opacity: 0; scale: 0.5; } 48% { opacity: 1; scale: 1.3; } 56% { opacity: 1; scale: 1; } 60%, 100% { opacity: 0; } }
@keyframes salon-moo { 0% { opacity: 0; } 54% { opacity: 1; } 76%, 100% { opacity: 0; } }
`,
  build: (moo) => [
    actor("salon-pole", el("span", {}, "💈")),
    actor("salon-chair", cowWith(prop("salon-hair", "ʃ")), art(SALON_CHAIR, "salon-seat")),
    actor("salon-snip-word", el("span", {}, "snip.")),
    actor("salon-stylist", bubble(moo), cowWith(prop("salon-scissors", "✂️"))),
  ],
};

/**
 * Out of draft: a red curtain parts, she struts down the runway towards the viewer, poses while cameras flash, says her
 * line and walks back behind the curtain as it closes.
 */
const debutante: Show = {
  ms: 8500,
  css: `
.debutante { left: calc(50vw - 90px); bottom: 26px; transform-origin: 50% 100%; animation: debutante var(--show) both; }
.debutante .body { transform-origin: 50% 100%; animation: debutante-pose var(--show) both; }
.debutante .moo { animation: debutante-moo var(--show) step-end both; }
.debutante-runway {
  left: calc(50vw - 240px);
  bottom: 8px;
  color: var(--fgColor-muted, #59636e);
  animation: debutante-fade var(--show) both;
}
.debutante-curtain {
  bottom: 16px;
  width: 170px;
  height: 180px;
  opacity: 0.85;
  background: repeating-linear-gradient(90deg, var(--bgColor-danger-emphasis, #cf222e) 0 18px, var(--fgColor-danger, #d1242f) 18px 26px);
  border-top: 8px solid var(--fgColor-attention, #9a6700);
}
.debutante-left { left: calc(50vw - 170px); transform-origin: 0 50%; border-radius: 0 0 40px 0; animation: debutante-left var(--show) both; }
.debutante-right { left: 50vw; transform-origin: 100% 50%; border-radius: 0 0 0 40px; animation: debutante-right var(--show) both; }
.debutante-camera { font-size: 26px; }
.debutante-flash {
  position: absolute;
  left: -14px;
  top: -16px;
  color: var(--fgColor-attention, #9a6700);
  font: 800 30px/1 ${SANS};
  opacity: 0;
}
.debutante-cam1 { left: calc(50vw - 330px); bottom: 40px; }
.debutante-cam2 { left: calc(50vw + 260px); bottom: 60px; }
.debutante-cam3 { left: calc(50vw - 290px); bottom: 170px; }
.debutante-cam4 { left: calc(50vw + 230px); bottom: 190px; }
.debutante-camera { animation: debutante-fade var(--show) both; }
.debutante-cam1 .debutante-flash { animation: debutante-flash1 var(--show) step-end both; }
.debutante-cam2 .debutante-flash { animation: debutante-flash2 var(--show) step-end both; }
.debutante-cam3 .debutante-flash { animation: debutante-flash3 var(--show) step-end both; }
.debutante-cam4 .debutante-flash { animation: debutante-flash4 var(--show) step-end both; }
@keyframes debutante {
  0%, 20% { scale: 0.6; opacity: 0.8; }
  44%, 80% { scale: 1.15; opacity: 1; }
  92%, 100% { scale: 0.6; opacity: 0; }
}
@keyframes debutante-pose {
  0%, 20%, 44%, 100% { rotate: 0deg; translate: 0 0; }
  24%, 32%, 40% { rotate: -4deg; translate: -8px 0; }
  28%, 36% { rotate: 4deg; translate: 8px 0; }
  52%, 60% { rotate: -8deg; translate: 0 0; }
  56% { rotate: 8deg; translate: 0 0; }
  64%, 80% { rotate: 0deg; translate: 0 0; }
}
@keyframes debutante-moo { 0% { opacity: 0; } 46% { opacity: 1; } 80%, 100% { opacity: 0; } }
@keyframes debutante-left { 0%, 6% { scale: 1 1; opacity: 0.85; } 18%, 82% { scale: 0.12 1; } 90% { scale: 1 1; opacity: 0.85; } 100% { scale: 1 1; opacity: 0; } }
@keyframes debutante-right { 0%, 6% { scale: 1 1; opacity: 0.85; } 18%, 82% { scale: 0.12 1; } 90% { scale: 1 1; opacity: 0.85; } 100% { scale: 1 1; opacity: 0; } }
@keyframes debutante-fade { 0% { opacity: 0; } 6%, 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes debutante-flash1 { 0% { opacity: 0; } 46% { opacity: 1; } 48% { opacity: 0; } 66% { opacity: 1; } 68% { opacity: 0; } }
@keyframes debutante-flash2 { 0% { opacity: 0; } 50% { opacity: 1; } 52% { opacity: 0; } 72% { opacity: 1; } 74% { opacity: 0; } }
@keyframes debutante-flash3 { 0% { opacity: 0; } 55% { opacity: 1; } 57% { opacity: 0; } }
@keyframes debutante-flash4 { 0% { opacity: 0; } 60% { opacity: 1; } 62% { opacity: 0; } 76% { opacity: 1; } 78% { opacity: 0; } }
`,
  build: (moo) => [
    actor("debutante-runway", art(DEBUTANTE_RUNWAY)),
    actor("debutante", bubble(moo), cowBody()),
    actor("debutante-curtain debutante-left"),
    actor("debutante-curtain debutante-right"),
    ...[1, 2, 3, 4].map((index) => {
      const camera = el("span", { class: "body" });
      camera.append(el("span", {}, "📸"), prop("debutante-flash", "✦"));
      return actor(`debutante-camera debutante-cam${index}`, camera);
    }),
  ],
};

const DEBUTANTE_RUNWAY = String.raw`  * . * . * . * . * . * . * . * . * . * . * . * . * . *
═══════════════════════════════════════════════════════════════`;

/** @param branch The branch's name. @returns The coffin, with the branch's name on its lid and a rose on top. */
function coffin(branch: string): string {
  const name = branch.length > 28 ? `${branch.slice(0, 27)}…` : branch;
  const width = name.length + 6;
  return [`${" ".repeat(Math.floor(width / 2))}🌹`, ` ${"_".repeat(width)}`, `/${" ".repeat(width)}\\`, `<   ${name}   >`, `\\${"_".repeat(width)}/`].join("\n");
}

/**
 * Closed without merging: a slow procession of tiny cows in black carries a coffin with the branch's name on it across
 * the page. A mourner trails behind, sobbing her line, her tears dripping.
 */
const funeral: Show<[moo: string, branch: string]> = {
  ms: 9000,
  css: `
.funeral { flex-direction: row; align-items: flex-end; gap: 28px; animation: funeral var(--show) linear both; }
.funeral .cow {
  padding: 3px 6px;
  background: var(--bgColor-emphasis, #25292e);
  color: var(--fgColor-onEmphasis, #ffffff);
  font-size: 7px;
  animation-duration: 700ms;
}
.funeral-mourner { display: flex; flex-direction: column; align-items: flex-start; }
.funeral-mourner .moo { margin-left: 10px; animation: funeral-moo var(--show) step-end both; }
.funeral-mourner .body { animation: funeral-sob 500ms ease-in-out infinite; }
.funeral-tear { position: absolute; left: 66px; top: 14px; font-size: 10px; animation: funeral-tear 900ms ease-in infinite; }
.funeral-bearers { display: flex; flex-direction: column; align-items: center; }
.funeral-coffin { color: var(--fgColor-default, #1f2328); font-weight: 700; margin-bottom: 6px; animation: funeral-bob 1400ms ease-in-out infinite; }
.funeral-row { display: flex; gap: 8px; }
/* Over ^__^, in the small cows' 7px type. */
.funeral-hat { position: absolute; left: 55px; top: -9px; font-size: 12px; }
/* Too small for her bell and beard, which would hang into the next cow; visibility, since her rank sets display. */
.funeral .bell, .funeral .beard { visibility: hidden; }
@keyframes funeral { from { transform: translateX(-100%); } to { transform: translateX(100vw); } }
@keyframes funeral-sob { 0%, 100% { translate: 0 0; } 50% { translate: 0 2px; } }
@keyframes funeral-tear { 0% { opacity: 1; translate: 0 0; } 100% { opacity: 0; translate: 0 26px; } }
@keyframes funeral-bob { 0%, 100% { translate: 0 0; } 50% { translate: 0 -2px; } }
@keyframes funeral-moo { 0% { opacity: 0; } 25% { opacity: 1; } 85%, 100% { opacity: 0; } }
`,
  build: (moo, branch) => {
    const mourner = el("div", { class: "funeral-mourner" });
    mourner.append(bubble(moo), cowWith(prop("funeral-tear", "💧"), prop("funeral-hat", "🎩")));
    const row = el("div", { class: "funeral-row" });
    row.append(...Array.from({ length: 4 }, () => cowWith(prop("funeral-hat", "🎩"))));
    const bearers = el("div", { class: "funeral-bearers" });
    bearers.append(art(coffin(branch), "funeral-coffin"), row);
    return [actor("funeral", mourner, bearers)];
  },
};

const STORK = String.raw`        __
   ____( o)\________________
==\ <_.  )/
   \____/
     \ \
      \ \
      _\ \_`;

const STORK_BUNDLE = String.raw`   \  /
 .-'  '-.
( (^__^) )
 \(o o) /
  '-__-'`;

/**
 * Someone else merged the viewer's pull request: a stork flies in carrying a bundle, drops it in the middle of the
 * page with her line, and flies off. In the bundle a tiny cow wriggles.
 */
const stork: Show = {
  ms: 7500,
  css: `
.stork { bottom: 96px; animation: stork-flight var(--show) both; }
.stork pre { font-size: 14px; font-weight: 700; }
.stork .body { animation: stork-flap 300ms ease-in-out infinite alternate; }
.stork .moo { margin-left: 10px; animation: stork-moo var(--show) step-end both; }
.stork-bundle { left: 200px; animation: stork-drop var(--show) both; }
.stork-bundle pre { color: var(--fgColor-accent, #0969da); font-weight: 700; }
.stork-bundle .body { transform-origin: 50% 100%; animation: stork-wriggle var(--show) both; }
.stork-tag {
  margin: 4px 0 0 6px;
  padding: 0 6px;
  border: 1px solid var(--borderColor-accent-muted, rgba(84, 174, 255, 0.4));
  border-radius: 6px;
  background: var(--bgColor-accent-muted, #ddf4ff);
  color: var(--fgColor-accent, #0969da);
  font: 600 11px/1.5 ${SANS};
  white-space: nowrap;
}
@keyframes stork-flight {
  0% { transform: translate(-260px, -55vh); animation-timing-function: linear; }
  40% { transform: translate(calc(50vw - 90px), -30vh); animation-timing-function: ease-in; }
  100% { transform: translate(110vw, -80vh); }
}
@keyframes stork-drop {
  0% { opacity: 1; transform: translate(-260px, -55vh); animation-timing-function: linear; }
  40% { transform: translate(calc(50vw - 90px), -30vh); animation-timing-function: ease-in; }
  52% { transform: translate(calc(50vw - 90px), 0); animation-timing-function: ease-out; }
  55% { transform: translate(calc(50vw - 90px), -18px); animation-timing-function: ease-in; }
  58%, 90% { opacity: 1; transform: translate(calc(50vw - 90px), 0); }
  100% { opacity: 0; transform: translate(calc(50vw - 90px), 0); }
}
@keyframes stork-flap { from { scale: 1 1; } to { scale: 1 0.9; } }
@keyframes stork-moo { 0% { opacity: 0; } 30% { opacity: 1; } 62%, 100% { opacity: 0; } }
@keyframes stork-wriggle {
  0%, 60%, 100% { rotate: 0deg; }
  64%, 72%, 80% { rotate: -8deg; }
  68%, 76%, 84% { rotate: 8deg; }
}
`,
  build: (moo) => {
    const bird = el("div", { class: "body" });
    bird.append(art(STORK));
    const bundle = el("div", { class: "body" });
    bundle.append(art(STORK_BUNDLE), el("span", { class: "stork-tag" }, "feature ✨"));
    return [actor("stork-bundle", bundle), actor("stork", bubble(moo), bird)];
  },
};

/** The shows that come for news about the pull request, by the moment's name. */
export const REVIEW_SHOWS = {
  vet,
  cured,
  /** She runs in the corner while the checks run, round after round. */
  treadmill,
  /** She falls off the treadmill, worn out, when the checks are done. */
  treadmillDone,
  coronation,
  judge,
  boomerang,
  grazing,
  salon,
  debutante,
  /** Her line, then the name of the branch they carry in the coffin. */
  funeral,
  stork,
};
