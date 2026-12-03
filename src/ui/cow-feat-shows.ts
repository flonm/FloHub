import { el } from "./dom";
import { actor, art, bubble, cowBody, cowHead, cowWith, prop, SANS, type Show } from "./cow-parts";

/**
 * The cows that haul a huge diff in by a feat of strength or wonder, the legendary ones among them.
 */

/** The monospace font GitHub uses, for labels that read like code. */
const MONO = "var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace)";

/** The files the little cows of the convoy carry, one each, the last one the heaviest. */
const CONVOY_FILES = ["index.ts", "api.ts", "README.md", "schema.sql", "app.css", "utils.ts", "main.go", "Dockerfile", "ci.yml"];

/** @param file What it carries. @param className Its class. @returns A tiny cow with one file on her back. */
function ant(file: string, className = "convoy-ant"): HTMLElement {
  const tiny = cowBody();
  tiny.classList.add(className);
  tiny.firstElementChild?.append(el("span", { class: "convoy-file" }, `📄 ${file}`));
  return tiny;
}

/** She leads a long file of tiny cows across like ants, each with one file on its back and a straggler with the lock file. */
const convoy: Show = {
  ms: 9000,
  css: `
.convoy { flex-direction: row; align-items: flex-end; gap: 16px; animation: convoy var(--show) linear both; }
.convoy-lead { display: flex; flex-direction: column; align-items: flex-start; margin-left: 10px; }
.convoy-flag { position: absolute; left: 40px; top: -20px; font-size: 26px; line-height: 1; transform-origin: 0 100%; animation: convoy-wave 600ms ease-in-out infinite alternate; }
.convoy-ant .cow { font-size: 8px; padding: 4px 8px; border-radius: 9px; animation-duration: 180ms; }
.convoy-ant:nth-child(even) .cow { animation-delay: -90ms; }
.convoy-file {
  position: absolute;
  left: -8px;
  bottom: calc(100% - 21px);
  padding: 1px 4px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 3px;
  background: var(--bgColor-muted, #f6f8fa);
  color: var(--fgColor-default, #1f2328);
  font: 600 9px/1.3 ${SANS};
  white-space: nowrap;
  rotate: -4deg;
  transform-origin: 100% 100%;
}
.convoy-ant:nth-child(even) .convoy-file { rotate: 3deg; }
.convoy-straggler { margin-right: 70px; }
.convoy-straggler .cow { animation-duration: 120ms; }
.convoy-straggler .convoy-file { left: -40px; padding: 2px 6px; font-size: 11px; line-height: 1.2; white-space: pre; text-align: center; background: var(--bgColor-attention-muted, #fff8c5); border-color: var(--borderColor-attention-emphasis, #9a6700); rotate: -7deg; }
.convoy-straggler .body { animation: convoy-lag 1400ms ease-in-out infinite alternate; }
@keyframes convoy { from { transform: translateX(-100%); } to { transform: translateX(calc(100vw + 80px)); } }
@keyframes convoy-wave { from { rotate: -10deg; } to { rotate: 8deg; } }
@keyframes convoy-lag { from { translate: 0 0; } to { translate: -30px 0; } }
`,
  build: (moo) => {
    const straggler = ant("", "convoy-straggler");
    const card = straggler.querySelector(".convoy-file");
    if (card) card.textContent = "📄📄📄\npackage-\nlock.json";
    straggler.classList.add("convoy-ant");
    const lead = el("div", { class: "convoy-lead" });
    lead.append(bubble(moo), cowWith(prop("convoy-flag", "🚩")));
    return [actor("convoy", straggler, ...CONVOY_FILES.map((file) => ant(file)), lead)];
  },
};

/** A tower crane lowers a shipping container with the diff's size on it onto her back, and she wobbles off under it. */
const crane: Show = {
  ms: 8000,
  css: `
.crane { animation: crane var(--show) both; }
.crane .moo { margin-bottom: 68px; }
.crane .body { transform-origin: 50% 100%; animation: crane-wobble var(--show) both; }
.crane-rig { inset: 0; animation: crane-scene var(--show) both; }
.crane-rig > * { position: absolute; box-sizing: border-box; }
/* A lattice of crossed struts in safety yellow, between two rails. */
.crane-mast {
  left: calc(50vw + 250px);
  top: 9vh;
  bottom: 0;
  width: 30px;
  border: 3px solid var(--fgColor-attention, #9a6700);
  border-width: 0 3px;
  background:
    repeating-linear-gradient(45deg, transparent 0 11px, var(--fgColor-attention, #9a6700) 11px 13px),
    repeating-linear-gradient(-45deg, transparent 0 11px, var(--fgColor-attention, #9a6700) 11px 13px);
}
.crane-jib {
  left: calc(50vw - 140px);
  width: 520px;
  top: 9vh;
  height: 18px;
  border: 3px solid var(--fgColor-attention, #9a6700);
  border-width: 3px 0;
  background:
    repeating-linear-gradient(45deg, transparent 0 9px, var(--fgColor-attention, #9a6700) 9px 11px),
    repeating-linear-gradient(-45deg, transparent 0 9px, var(--fgColor-attention, #9a6700) 9px 11px);
}
.crane-peak { left: calc(50vw + 243px); top: calc(9vh - 44px); width: 44px; height: 44px; background: var(--fgColor-attention, #9a6700); clip-path: polygon(50% 0, 100% 100%, 85% 100%, 50% 18%, 15% 100%, 0 100%); }
.crane-weight {
  left: calc(50vw + 310px);
  top: calc(9vh + 18px);
  width: 54px;
  height: 34px;
  border: 2px solid var(--fgColor-muted, #59636e);
  background: repeating-linear-gradient(-45deg, var(--bgColor-muted, #f6f8fa) 0 6px, var(--bgColor-neutral-muted, #818b981f) 6px 12px), var(--bgColor-default, #ffffff);
}
.crane-cab {
  left: calc(50vw + 206px);
  top: calc(9vh + 18px);
  width: 46px;
  height: 36px;
  padding-top: 5px;
  border: 3px solid var(--fgColor-attention, #9a6700);
  border-radius: 0 0 0 10px;
  background: var(--bgColor-default, #ffffff);
  font: 700 9px/1 ${MONO};
  text-align: center;
  white-space: pre;
  color: var(--fgColor-default, #1f2328);
}
.crane-trolley { left: calc(50vw - 16px); top: calc(9vh + 18px); width: 32px; height: 8px; border-radius: 0 0 4px 4px; background: var(--fgColor-default, #1f2328); }
.crane-cable {
  left: calc(50vw - 1px);
  top: calc(9vh + 26px);
  bottom: 200px;
  border-left: 2px solid var(--fgColor-default, #1f2328);
  animation: crane-reel var(--show) both, crane-scene var(--show) both;
}
.crane-load { left: calc(50vw - 90px); bottom: 72px; align-items: center; transform-origin: 50% 0; animation: crane-lower var(--show) both, crane-sway var(--show) both, crane-scene var(--show) both; }
.crane-hook { box-sizing: border-box; width: 14px; height: 13px; margin-bottom: 1px; border: 3px solid var(--fgColor-default, #1f2328); border-top: 0; border-radius: 0 0 8px 8px; }
.crane-sling {
  width: 180px;
  height: 30px;
  background:
    linear-gradient(to top left, transparent calc(50% - 1.5px), var(--fgColor-default, #1f2328) calc(50% - 1.5px) calc(50% + 1.5px), transparent calc(50% + 1.5px)) 0 0 / 50% 100% no-repeat,
    linear-gradient(to top right, transparent calc(50% - 1.5px), var(--fgColor-default, #1f2328) calc(50% - 1.5px) calc(50% + 1.5px), transparent calc(50% + 1.5px)) 100% 0 / 50% 100% no-repeat;
}
/* Corrugated steel in the orange of a shipping line, with its size stencilled on. */
.crane-box {
  display: grid;
  place-content: center;
  box-sizing: border-box;
  width: 180px;
  height: 84px;
  border: 3px solid var(--fgColor-severe, #bc4c00);
  border-radius: 3px;
  background:
    repeating-linear-gradient(90deg, transparent 0 9px, var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4)) 9px 12px),
    var(--bgColor-attention-muted, #fff8c5);
  background-color: var(--bgColor-default, #ffffff);
  color: var(--fgColor-severe, #bc4c00);
  font: 800 20px/1.15 ${MONO};
  text-align: center;
  white-space: pre;
}
.crane-box small { font: 700 10px/1.3 ${SANS}; letter-spacing: 1px; }
.crane-load .crane-box { animation: crane-hang var(--show) step-end both; }
.crane-carried { position: absolute; left: -88px; bottom: 56px; opacity: 0; animation: crane-carry var(--show) step-end both; }
.crane-bump { position: absolute; left: 132px; top: -6px; font-size: 18px; opacity: 0; animation: crane-oof var(--show) both; }
@keyframes crane {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  24%, 62% { transform: translateX(calc(50vw - 2px)); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(100vw + 120px)); }
}
@keyframes crane-lower {
  0%, 20% { transform: translateY(calc(268px - 91vh)); animation-timing-function: ease-in-out; }
  33% { transform: translateY(-110px); animation-timing-function: ease-out; }
  38% { transform: translateY(-40px); }
  40% { transform: translateY(-52px); animation-timing-function: ease-in; }
  46%, 50% { transform: translateY(0); animation-timing-function: ease-in-out; }
  62%, 100% { transform: translateY(calc(268px - 91vh)); }
}
@keyframes crane-reel {
  0%, 20% { clip-path: inset(0 0 calc(91vh - 268px) 0); animation-timing-function: ease-in-out; }
  33% { clip-path: inset(0 0 110px 0); animation-timing-function: ease-out; }
  38% { clip-path: inset(0 0 40px 0); }
  40% { clip-path: inset(0 0 52px 0); animation-timing-function: ease-in; }
  46%, 50% { clip-path: inset(0 0 0 0); animation-timing-function: ease-in-out; }
  62%, 100% { clip-path: inset(0 0 calc(91vh - 268px) 0); }
}
@keyframes crane-sway { 0% { rotate: 3deg; } 8% { rotate: -3deg; } 16% { rotate: 2deg; } 24% { rotate: -2deg; } 33% { rotate: 1deg; } 40%, 100% { rotate: 0deg; } }
@keyframes crane-hang { 0% { opacity: 1; } 46% { opacity: 0; } }
@keyframes crane-carry { 0% { opacity: 0; } 46% { opacity: 1; } }
@keyframes crane-wobble {
  0%, 45% { scale: 1 1; rotate: 0deg; }
  48% { scale: 1.06 0.84; rotate: 0deg; }
  53% { scale: 1 1; rotate: 0deg; }
  60% { rotate: -3deg; } 68% { rotate: 3deg; } 76% { rotate: -4deg; } 84% { rotate: 3deg; } 92% { rotate: -3deg; } 100% { scale: 1 1; rotate: 2deg; }
}
@keyframes crane-oof { 0%, 46% { opacity: 0; translate: 0 0; } 48% { opacity: 1; } 58% { opacity: 1; translate: 0 -14px; } 62%, 100% { opacity: 0; translate: 0 -18px; } }
@keyframes crane-scene { 0% { opacity: 0; } 6%, 88% { opacity: 1; } 98%, 100% { opacity: 0; } }
`,
  build: (moo) => {
    const carried = el("div", { class: "crane-carried" });
    carried.append(craneBox());
    const rig = actor(
      "crane-rig",
      el("div", { class: "crane-mast" }),
      el("div", { class: "crane-peak" }),
      el("div", { class: "crane-jib" }),
      el("div", { class: "crane-weight" }),
      el("div", { class: "crane-cab" }, "^__^\n(oo)"),
      el("div", { class: "crane-trolley" }),
    );
    return [
      rig,
      actor("crane-cable"),
      actor("crane-load", el("div", { class: "crane-hook" }), el("div", { class: "crane-sling" }), craneBox()),
      actor("crane", bubble(moo), cowWith(carried, prop("crane-bump", "💫"))),
    ];
  },
};

/** @returns The shipping container, the diff's size stencilled on its side. */
function craneBox(): HTMLElement {
  const steel = el("div", { class: "crane-box" });
  steel.append("+2,418\nLINES\n", el("small", {}, "HEAVY · DIFF LINE"));
  return steel;
}

/** The short commit hashes on the freight wagons she pulls. */
const WAGONS = [
  ["e81b07d", "+604"],
  ["3f9a2c1", "+512"],
  ["a4c9f10", "+733"],
  ["77d02be", "+418"],
];

/** She hauls a whole freight train of commits by a rope, gets stuck straining in the middle, then heaves it off. */
const strongman: Show = {
  ms: 9000,
  css: `
.strongman { flex-direction: row; align-items: flex-end; animation: strongman var(--show) both; }
.strongman-loco { position: relative; width: 130px; height: 96px; margin-right: 14px; }
.strongman-loco > *, .strongman-wagon > * { position: absolute; box-sizing: border-box; }
.strongman-cab { left: 0; bottom: 16px; width: 48px; height: 62px; border: 3px solid var(--fgColor-default, #1f2328); border-radius: 6px 6px 0 0; background: var(--bgColor-danger-muted, #ffebe9); background-color: var(--bgColor-default, #ffffff); }
.strongman-cab::after { content: ""; position: absolute; left: 9px; top: 8px; width: 24px; height: 18px; border: 2px solid var(--fgColor-default, #1f2328); border-radius: 3px; background: var(--bgColor-accent-muted, #ddf4ff); }
.strongman-boiler { left: 45px; bottom: 16px; width: 82px; height: 40px; border: 3px solid var(--fgColor-default, #1f2328); border-radius: 0 20px 20px 0; background: linear-gradient(90deg, transparent 22px, var(--fgColor-danger, #d1242f) 22px 27px, transparent 27px 50px, var(--fgColor-danger, #d1242f) 50px 55px, transparent 55px), var(--bgColor-default, #ffffff); }
.strongman-chimney { left: 100px; bottom: 53px; width: 18px; height: 24px; border: 3px solid var(--fgColor-default, #1f2328); border-bottom: 0; border-radius: 6px 6px 0 0; background: var(--bgColor-default, #ffffff); }
.strongman-wheel { bottom: 0; width: 24px; height: 24px; border: 3px solid var(--fgColor-default, #1f2328); border-radius: 50%; background: radial-gradient(circle, var(--fgColor-default, #1f2328) 0 3px, var(--bgColor-default, #ffffff) 3px); animation: strongman-roll 700ms linear infinite; }
.strongman-wheel::after { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; border-left: 2px solid var(--fgColor-default, #1f2328); }
.strongman-steam { left: 96px; bottom: 74px; width: 26px; height: 26px; border-radius: 50%; background: radial-gradient(circle, var(--fgColor-muted, #59636e) 0 35%, transparent 70%); opacity: 0; animation: strongman-steam 1500ms ease-out infinite; }
.strongman-steam:nth-of-type(2) { animation-delay: -500ms; }
.strongman-steam:nth-of-type(3) { animation-delay: -1000ms; }
.strongman-wagon { position: relative; width: 112px; height: 72px; margin-right: 14px; }
.strongman-car {
  left: 0;
  bottom: 16px;
  display: grid;
  place-content: center;
  width: 112px;
  height: 54px;
  border: 3px solid var(--fgColor-muted, #59636e);
  border-radius: 4px;
  background: repeating-linear-gradient(90deg, transparent 0 16px, var(--bgColor-neutral-muted, #818b981f) 16px 18px), var(--bgColor-muted, #f6f8fa);
  background-color: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 700 14px/1.2 ${MONO};
  text-align: center;
}
.strongman-car small { color: var(--fgColor-success, #1a7f37); font-size: 12px; }
.strongman-loco::after, .strongman-wagon::after { content: ""; position: absolute; right: -14px; bottom: 30px; width: 14px; border-top: 3px solid var(--fgColor-default, #1f2328); }
.strongman-rope {
  width: 94px;
  height: 4px;
  margin: 0 -4px 36px 0;
  border-radius: 2px;
  background: repeating-linear-gradient(60deg, var(--fgColor-severe, #bc4c00) 0 4px, var(--fgColor-attention, #9a6700) 4px 7px);
  rotate: -5deg;
}
.strongman-lead { display: flex; flex-direction: column; align-items: flex-start; }
.strongman .body { transform-origin: 100% 100%; animation: strongman-lean var(--show) both; }
.strongman .cow { animation-duration: 150ms; }
.strongman-harness { position: absolute; left: 30px; top: 28px; width: 5px; height: 40px; border-radius: 2px; background: var(--fgColor-severe, #bc4c00); rotate: 10deg; }
.strongman-puff { position: absolute; left: 130px; top: 32px; font-size: 16px; opacity: 0; scale: -1 1; animation: strongman-puff 700ms ease-out calc(var(--show) * 0.3) infinite; }
.strongman-sweat { position: absolute; left: 76px; top: -16px; font-size: 15px; opacity: 0; animation: strongman-sweat var(--show) both; }
@keyframes strongman {
  0% { transform: translateX(-100%); animation-timing-function: ease-out; }
  36% { transform: translateX(calc(80vw - 100%)); animation-timing-function: ease-in-out; }
  41% { transform: translateX(calc(80vw - 100% + 10px)); }
  45% { transform: translateX(calc(80vw - 100% + 2px)); }
  50% { transform: translateX(calc(80vw - 100% + 14px)); }
  54% { transform: translateX(calc(80vw - 100% + 5px)); }
  59% { transform: translateX(calc(80vw - 100% + 18px)); }
  63% { transform: translateX(calc(80vw - 100% + 10px)); animation-timing-function: ease-in; }
  100% { transform: translateX(100vw); }
}
@keyframes strongman-lean { 0% { rotate: 3deg; } 36% { rotate: 4deg; } 41%, 61% { rotate: 9deg; } 70% { rotate: 4deg; } 100% { rotate: 3deg; } }
@keyframes strongman-roll { to { rotate: 360deg; } }
@keyframes strongman-steam { 0% { opacity: 0; translate: 0 0; scale: 0.5; } 15% { opacity: 0.55; } 100% { opacity: 0; translate: -46px -54px; scale: 2.4; } }
@keyframes strongman-puff { 0% { opacity: 0; translate: 0 0; } 20% { opacity: 1; } 100% { opacity: 0; translate: 26px -6px; } }
@keyframes strongman-sweat { 0%, 38% { opacity: 0; translate: 0 0; } 42% { opacity: 1; } 52% { opacity: 1; translate: -8px 18px; } 54% { opacity: 0; translate: -8px 20px; } 55% { translate: 0 0; } 57% { opacity: 1; } 64% { opacity: 1; translate: -8px 18px; } 66%, 100% { opacity: 0; translate: -8px 20px; } }
`,
  build: (moo) => {
    const loco = el("div", { class: "strongman-loco" });
    loco.append(
      el("span", { class: "strongman-steam" }),
      el("span", { class: "strongman-steam" }),
      el("span", { class: "strongman-steam" }),
      el("span", { class: "strongman-chimney" }),
      el("span", { class: "strongman-cab" }),
      el("span", { class: "strongman-boiler" }),
      ...[6, 56, 98].map((left) => wheel(left)),
    );
    const wagons = WAGONS.map(([hash, lines]) => {
      const wagon = el("div", { class: "strongman-wagon" });
      const car = el("span", { class: "strongman-car" });
      car.append(hash ?? "", el("br"), el("small", {}, lines));
      wagon.append(car, wheel(12), wheel(76));
      return wagon;
    });
    const lead = el("div", { class: "strongman-lead" });
    lead.append(bubble(moo), cowWith(prop("strongman-harness"), prop("strongman-puff", "💨"), prop("strongman-sweat", "💦")));
    return [actor("strongman", loco, ...wagons, el("div", { class: "strongman-rope" }), lead)];
  },
};

/** @param left Where the wheel sits on its car, in pixels. @returns A spoked wheel that turns. */
function wheel(left: number): HTMLElement {
  const round = el("span", { class: "strongman-wheel" });
  round.style.left = `${left}px`;
  return round;
}

/** The outline of the land on the globe, `#` for land: code fills it in, so the continents are made of code. */
const GLOBE_MAP = [
  " ".repeat(46),
  "     ######            ##                     ",
  "   ###########       ######        ####       ",
  "  ##############    #########   ##########    ",
  "   ##############   ######   ##############   ",
  "    ############     ####   ###############   ",
  "     #########       #####   #############    ",
  "       ######       ########  ##########      ",
  "        ####       ##########   ######        ",
  "         ####      ##########    ###          ",
  "          #####     ########       ##   #     ",
  "          #######    ######            ###    ",
  "           ######     #####          ######   ",
  "            ####       ###           #######  ",
  "            ###         ##            #####   ",
  "            ##                         ##     ",
  " ".repeat(46),
];

/** The code the globe's land is made of. */
const GLOBE_CODE = "if(diff.huge){review(it);}const world=files.map(f=>f.lines);for(let i=0;i<n;i++){carry(i);}return merge(main,pr);";

/** @returns The globe's land: its outline filled with code, twice side by side, so it can turn round and round. */
function globeLand(): string {
  let next = 0;
  return GLOBE_MAP.map((row) => {
    const filled = row.replaceAll("#", () => GLOBE_CODE[next++ % GLOBE_CODE.length] ?? "#");
    return filled + filled;
  }).join("\n");
}

/** Between two marble columns, a globe made of code comes down on her back; she sinks under it, nearly drops it, and carries it off. */
const atlas: Show = {
  ms: 10_000,
  css: `
.atlas { animation: atlas var(--show) both; }
.atlas .moo { margin: 0 0 -6px 150px; animation: atlas-moo var(--show) step-end both; }
.atlas .body { animation: atlas-strain 90ms linear calc(var(--show) * 0.31) infinite alternate; }
.atlas .cow { transform-origin: 50% 100%; animation: trot 300ms ease-in-out 8 alternate, atlas-kneel var(--show) both; }
.atlas-hold { position: absolute; z-index: -1; left: -30px; bottom: 58px; width: 164px; height: 164px; transform-origin: 50% 100%; animation: atlas-drop var(--show) both; }
.atlas-glow { position: absolute; inset: -18px; border-radius: 50%; background: radial-gradient(circle, var(--bgColor-accent-muted, #ddf4ff) 55%, transparent 70%); animation: atlas-pulse 1600ms ease-in-out infinite alternate; }
.atlas-globe {
  position: absolute;
  inset: 0;
  overflow: hidden;
  box-sizing: border-box;
  border: 3px solid var(--fgColor-accent, #0969da);
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 28%, var(--bgColor-default, #ffffff) 0 6%, transparent 38%),
    linear-gradient(var(--bgColor-accent-muted, #ddf4ff), var(--bgColor-accent-muted, #ddf4ff)),
    var(--bgColor-default, #ffffff);
}
.atlas-land {
  position: absolute;
  top: -6px;
  left: 0;
  margin: 0;
  color: var(--fgColor-success, #1a7f37);
  font: 800 10px/1.12 ${MONO};
  white-space: pre;
  animation: atlas-spin 9s linear infinite;
}
/* A meridian and the shade of the night side, so it reads as a ball. */
.atlas-globe::before { content: ""; position: absolute; inset: -2px 46px; border: 1px solid var(--fgColor-accent, #0969da); border-radius: 50%; opacity: 0.5; }
.atlas-globe::after { content: ""; position: absolute; inset: 0; border-radius: 50%; box-shadow: inset -26px -20px 28px -6px var(--bgColor-neutral-muted, rgba(129, 139, 152, 0.3)); }
.atlas-star { position: absolute; color: var(--fgColor-attention, #9a6700); font-size: 16px; animation: atlas-twinkle 900ms ease-in-out infinite alternate; }
.atlas-star:nth-of-type(1) { left: -22px; top: 10px; }
.atlas-star:nth-of-type(2) { left: 176px; top: 30px; animation-delay: -300ms; }
.atlas-star:nth-of-type(3) { left: 70px; top: -30px; animation-delay: -600ms; font-size: 20px; }
.atlas-star:nth-of-type(4) { left: 160px; top: -14px; animation-delay: -450ms; font-size: 12px; }
.atlas-sweat { position: absolute; left: 132px; top: 4px; font-size: 15px; opacity: 0; animation: atlas-sweat var(--show) both; }
/* Two marble columns, fluted, that rise from the ground for her and sink again. */
.atlas-column { align-items: center; bottom: 16px; animation: atlas-rise var(--show) both; }
.atlas-column.atlas-left { left: calc(50vw - 300px); }
.atlas-column.atlas-right { left: calc(50vw + 156px); }
.atlas-column > * { box-sizing: border-box; border: 3px solid var(--fgColor-muted, #59636e); background: var(--bgColor-default, #ffffff); }
.atlas-capital { position: relative; width: 104px; height: 24px; border-radius: 4px; }
.atlas-capital::before, .atlas-capital::after { content: ""; position: absolute; top: 6px; width: 16px; height: 16px; border: 3px solid var(--fgColor-muted, #59636e); border-radius: 50%; background: var(--bgColor-default, #ffffff); }
.atlas-capital::before { left: -14px; }
.atlas-capital::after { right: -14px; }
.atlas-shaft { width: 70px; height: 220px; margin-top: -3px; border-width: 0 3px; background: repeating-linear-gradient(90deg, transparent 0 9px, var(--borderColor-default, #d1d9e0) 9px 12px), var(--bgColor-default, #ffffff); }
.atlas-base { width: 92px; height: 12px; }
.atlas-plinth { width: 112px; height: 14px; margin-top: -3px; }
@keyframes atlas {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  22%, 78% { transform: translateX(calc(50vw - 67px)); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(100vw + 120px)); }
}
@keyframes atlas-drop {
  0%, 21% { translate: 0 -100vh; rotate: 0deg; animation-timing-function: ease-in; }
  31% { translate: 0 0; rotate: 0deg; }
  33% { translate: 0 14px; }
  38% { translate: 0 9px; }
  44% { rotate: 4deg; } 50% { rotate: -3deg; }
  56% { translate: 0 9px; rotate: 5deg; animation-timing-function: ease-in; }
  60% { translate: -16px 22px; rotate: -16deg; animation-timing-function: ease-out; }
  66% { translate: 0 9px; rotate: 3deg; }
  72% { rotate: -2deg; } 76% { translate: 0 9px; rotate: 1deg; }
  82% { translate: 0 3px; } 86% { rotate: -3deg; } 94% { rotate: 3deg; } 100% { translate: 0 3px; rotate: -2deg; }
}
@keyframes atlas-kneel {
  0%, 30% { scale: 1 1; }
  33% { scale: 1.08 0.8; }
  38%, 56% { scale: 1.04 0.88; }
  60% { scale: 1.06 0.74; }
  66%, 76% { scale: 1.04 0.88; }
  82%, 100% { scale: 1 0.96; }
}
@keyframes atlas-strain { from { translate: -1px 0; } to { translate: 1px 0; } }
@keyframes atlas-spin { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes atlas-pulse { from { opacity: 0.4; scale: 0.96; } to { opacity: 1; scale: 1.06; } }
@keyframes atlas-twinkle { from { opacity: 0.2; scale: 0.6; } to { opacity: 1; scale: 1.15; } }
@keyframes atlas-sweat { 0%, 36% { opacity: 0; translate: 0 0; } 40% { opacity: 1; } 52% { opacity: 1; translate: 6px 22px; } 54% { opacity: 0; translate: 6px 24px; } 56% { translate: 0 0; } 60% { opacity: 1; } 72% { opacity: 1; translate: 6px 22px; } 74%, 100% { opacity: 0; translate: 6px 24px; } }
@keyframes atlas-rise { 0% { transform: translateY(110%); animation-timing-function: ease-out; } 14%, 84% { transform: translateY(0); animation-timing-function: ease-in; } 98%, 100% { transform: translateY(110%); } }
@keyframes atlas-moo { 0% { opacity: 0; } 34% { opacity: 1; } }
`,
  build: (moo) => {
    const globe = el("div", { class: "atlas-globe" });
    globe.append(art(globeLand(), "atlas-land"));
    const hold = el("div", { class: "atlas-hold" });
    hold.append(el("div", { class: "atlas-glow" }), globe, prop("atlas-star", "✦"), prop("atlas-star", "✦"), prop("atlas-star", "✦"), prop("atlas-star", "✦"));
    return [atlasColumn("atlas-left"), atlasColumn("atlas-right"), actor("atlas", bubble(moo), cowWith(hold, prop("atlas-sweat", "💦")))];
  },
};

/** @param side Which side it stands on. @returns A marble column. */
function atlasColumn(side: string): HTMLElement {
  return actor(`atlas-column ${side}`, el("div", { class: "atlas-capital" }), el("div", { class: "atlas-shaft" }), el("div", { class: "atlas-base" }), el("div", { class: "atlas-plinth" }));
}

/** Where the hill starts, and how much it climbs for every bit it runs. */
const SLOPE_START = "34vw";
const SLOPE = 0.36;

/**
 * @param vw How far past the foot of the hill the thing's middle is, in vw.
 * @param px And in pixels, on top.
 * @param half Half the thing's width, in pixels, to place its left edge.
 * @param lift How far above the slope it is, in pixels.
 * @returns A translate that stands it on the slope at that point.
 */
function onSlope(vw: number, px: number, half: number, lift = 0): string {
  // Short of the foot of the hill, it stands on the flat ground.
  const rise = vw === 0 && px < 0 ? `${-lift}px` : `calc(${-SLOPE * vw}vw + ${-SLOPE * px - lift}px)`;
  return `translate: calc(${SLOPE_START} + ${vw}vw + ${px - half}px) ${rise};`;
}

/** She pushes a boulder up a hill to the summit, it rolls back down over her, and she sighs and trudges after it. */
const uphill: Show = {
  ms: 10_000,
  css: `
.uphill { animation: uphill var(--show) both; }
.uphill .moo { margin-left: 0; }
.uphill .body { transform-origin: 50% 100%; animation: uphill-tilt var(--show) both; }
.uphill .cow { transform-origin: 50% 100%; animation: trot 300ms ease-in-out infinite alternate, uphill-flat var(--show) both; }
.uphill-hill {
  left: ${SLOPE_START};
  bottom: 0;
  width: calc(100vw - ${SLOPE_START});
  height: calc(${SLOPE * 46}vw + 16px);
  background: var(--fgColor-success, #1a7f37);
  clip-path: polygon(0 100%, 0 calc(100% - 16px), 46vw 0, 54vw 0, 66vw 45%, 66vw 100%);
  animation: uphill-hill var(--show) both;
}
.uphill-turf {
  position: absolute;
  inset: 3px 0 -3px;
  background: repeating-linear-gradient(-20deg, transparent 0 14px, var(--borderColor-success-muted, rgba(74, 194, 107, 0.4)) 14px 16px), var(--bgColor-success-muted, #dafbe1);
  background-color: var(--bgColor-default, #ffffff);
  clip-path: inherit;
}
.uphill-sign { left: calc(${SLOPE_START} + 48vw); bottom: calc(${SLOPE * 46}vw + 14px); align-items: center; animation: uphill-hill var(--show) both; }
.uphill-sign span { padding: 3px 8px; border: 2px solid var(--fgColor-success, #1a7f37); border-radius: 4px; background: var(--bgColor-default, #ffffff); color: var(--fgColor-success, #1a7f37); font: 700 12px/1.3 ${SANS}; white-space: nowrap; }
.uphill-sign i { width: 3px; height: 26px; background: var(--fgColor-muted, #59636e); }
.uphill-rock { animation: uphill-rock var(--show) both; }
.uphill-ball {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 130px;
  height: 130px;
  border: 3px solid var(--fgColor-muted, #59636e);
  border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
  background:
    radial-gradient(circle at 30% 28%, var(--bgColor-default, #ffffff) 0 10%, transparent 45%),
    radial-gradient(circle at 70% 75%, var(--bgColor-neutral-muted, rgba(129, 139, 152, 0.3)) 0 35%, transparent 60%),
    var(--bgColor-muted, #f6f8fa);
  background-color: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 800 17px/1.2 ${MONO};
  text-align: center;
  white-space: pre;
  animation: uphill-roll var(--show) both;
}
.uphill-ball::after { content: ""; position: absolute; left: 20px; top: 22px; width: 24px; height: 10px; border-top: 2px solid var(--fgColor-muted, #59636e); border-radius: 50%; rotate: -30deg; }
.uphill-sigh { position: absolute; left: 140px; top: 10px; font-size: 20px; opacity: 0; animation: uphill-sigh var(--show) both; }
.uphill-stars { position: absolute; left: 40px; top: -8px; color: var(--fgColor-attention, #9a6700); font-size: 16px; letter-spacing: 6px; opacity: 0; animation: uphill-stars var(--show) step-end both; }
@keyframes uphill {
  0% { translate: var(--offstage-left) 0; }
  14% { ${onSlope(0, -136, 70)} }
  20% { ${onSlope(0, 0, 70)} }
  32% { ${onSlope(18, -136, 70)} }
  36% { ${onSlope(17, -136, 70)} }
  50% { ${onSlope(32, -136, 70)} }
  58% { ${onSlope(41, -136, 70)} }
  62%, 76% { ${onSlope(43, -136, 70)} animation-timing-function: ease-in-out; }
  92% { ${onSlope(0, 0, 70)} animation-timing-function: linear; }
  100% { translate: var(--offstage-left) 0; }
}
@keyframes uphill-tilt {
  0%, 20% { rotate: 0deg; scale: 1 1; }
  24%, 76% { rotate: -${(Math.atan(SLOPE) * 180) / Math.PI}deg; scale: 1 1; }
  77%, 89% { rotate: -${(Math.atan(SLOPE) * 180) / Math.PI}deg; scale: -1 1; }
  92%, 100% { rotate: 0deg; scale: -1 1; }
}
@keyframes uphill-flat { 0%, 64% { scale: 1 1; } 66%, 69% { scale: 1.3 0.25; } 71% { scale: 0.9 1.15; } 73%, 100% { scale: 1 1; } }
@keyframes uphill-rock {
  0% { translate: -200px 0; }
  14% { ${onSlope(0, 0, 65)} }
  20% { ${onSlope(0, 136, 65)} }
  32% { ${onSlope(18, 0, 65)} }
  36% { ${onSlope(17, 0, 65)} }
  50% { ${onSlope(32, 0, 65)} }
  58% { ${onSlope(41, 0, 65)} }
  62% { ${onSlope(43, 0, 65)} }
  63% { ${onSlope(43.6, 0, 65)} animation-timing-function: ease-in; }
  64% { ${onSlope(43, 0, 65)} animation-timing-function: ease-in; }
  67% { ${onSlope(43, -136, 65, 22)} }
  74% { ${onSlope(12, 0, 65)} }
  79% { ${onSlope(0, 0, 65)} animation-timing-function: ease-out; }
  90%, 100% { translate: -220px 0; }
}
@keyframes uphill-roll {
  0% { rotate: 0deg; } 14% { rotate: 320deg; } 20% { rotate: 420deg; } 32% { rotate: 560deg; } 36% { rotate: 540deg; }
  50% { rotate: 760deg; } 58% { rotate: 880deg; } 62% { rotate: 905deg; } 63% { rotate: 912deg; } 64% { rotate: 905deg; }
  67% { rotate: 820deg; } 74% { rotate: 470deg; } 79% { rotate: 310deg; } 90%, 100% { rotate: -40deg; }
}
@keyframes uphill-hill { 0% { opacity: 0; translate: 0 40px; } 8%, 92% { opacity: 1; translate: 0 0; } 100% { opacity: 0; translate: 0 40px; } }
@keyframes uphill-sigh { 0%, 74% { opacity: 0; translate: 0 0; } 76% { opacity: 1; } 84% { opacity: 1; translate: 14px -10px; } 87%, 100% { opacity: 0; translate: 18px -14px; } }
@keyframes uphill-stars { 0% { opacity: 0; } 69% { opacity: 1; } 77% { opacity: 0; } }
`,
  build: (moo) => {
    const hill = actor("uphill-hill", el("div", { class: "uphill-turf" }));
    const sign = actor("uphill-sign", el("span", {}, "✓ APPROVED"), el("i"));
    const rock = actor("uphill-rock", el("div", { class: "uphill-ball" }, "+3,104\n−87"));
    return [hill, sign, actor("uphill", bubble(moo), cowWith(prop("uphill-sigh", "💨"), prop("uphill-stars", "✶✶✶"))), rock];
  },
};

/** Where the coins she spills land, and when, as a share of the show: some on her way in, some on her way out. */
const HOARD_SPILLS: { left: string; at: number }[] = [
  ...[0.42, 0.55, 0.68, 0.8, 0.92].map((share) => ({ left: `calc(-320px + ${share * 50}vw + ${share * 140}px)`, at: 0.34 * share })),
  ...[0.12, 0.26, 0.4, 0.54].map((share) => ({ left: `calc(50vw - 180px + ${share * 50}vw + ${share * 220}px)`, at: 0.62 + 0.38 * share })),
];

/** Where the coins she shakes loose while she admires the hoard fly, and when. */
const HOARD_FOUNTAIN: { dx: number; at: number }[] = [
  { dx: -120, at: 0.42 },
  { dx: -60, at: 0.45 },
  { dx: 80, at: 0.47 },
  { dx: -170, at: 0.5 },
  { dx: 40, at: 0.53 },
];

/**
 * @param className Its class: a coin she spills, or one that flies out of the chest.
 * @param at When it falls, as a share of the show.
 * @param place Where it lands, as custom properties and styles.
 * @returns A gold coin.
 */
function coin(className: string, at: number, place: Record<string, string>): HTMLElement {
  const spot = actor(className, el("span", { class: "hoard-gold" }));
  spot.style.setProperty("--at", String(at));
  for (const [name, value] of Object.entries(place)) spot.style.setProperty(name, value);
  return spot;
}

/** @returns The heap of gold in the chest: rows of coins, a crown and a gem on top. */
function hoardPile(): HTMLElement {
  const pile = el("div", { class: "hoard-pile" });
  const crown = el("div");
  crown.append(el("span", {}, "💎"), el("span", {}, "👑"));
  pile.append(crown);
  for (const coins of [3, 5, 6, 7]) {
    const row = el("div");
    for (let index = 0; index < coins; index++) row.append(el("span", { class: "hoard-gold" }));
    pile.append(row);
  }
  return pile;
}

/** She drags a treasure chest heaped with glowing gold, spilling coins behind her, and stops to gaze at it with dollar eyes. */
const hoard: Show = {
  ms: 10_000,
  css: `
.hoard { flex-direction: row; align-items: flex-end; animation: hoard var(--show) linear both; }
.hoard-chest { position: relative; width: 130px; height: 120px; transform-origin: 0 100%; animation: hoard-skid 260ms ease-in-out infinite alternate; }
.hoard-chest > * { position: absolute; box-sizing: border-box; }
.hoard-box {
  left: 0;
  bottom: 0;
  width: 130px;
  height: 52px;
  border: 3px solid var(--fgColor-severe, #bc4c00);
  border-radius: 4px;
  background:
    linear-gradient(90deg, transparent 16px, var(--fgColor-attention, #9a6700) 16px 24px, transparent 24px 100px, var(--fgColor-attention, #9a6700) 100px 108px, transparent 108px),
    repeating-linear-gradient(0deg, var(--bgColor-attention-muted, #fff8c5) 0 11px, var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4)) 11px 13px);
  background-color: var(--bgColor-default, #ffffff);
}
.hoard-lock { left: 55px; bottom: 22px; width: 20px; height: 20px; border-radius: 4px; background: var(--fgColor-attention, #9a6700); }
.hoard-lock::after { content: ""; position: absolute; left: 7px; top: 5px; width: 6px; height: 9px; border-radius: 3px 3px 1px 1px; background: var(--bgColor-default, #ffffff); }
/* The lid stands open on its hinge at the back, and flies wide when she turns to look. */
.hoard-lid {
  left: -2px;
  bottom: 49px;
  width: 134px;
  height: 30px;
  border: 3px solid var(--fgColor-severe, #bc4c00);
  border-radius: 60px 60px 2px 2px / 30px 30px 2px 2px;
  background: linear-gradient(90deg, transparent 18px, var(--fgColor-attention, #9a6700) 18px 26px, transparent 26px 104px, var(--fgColor-attention, #9a6700) 104px 112px, transparent 112px), var(--bgColor-attention-muted, #fff8c5);
  background-color: var(--bgColor-default, #ffffff);
  transform-origin: 3px 100%;
  animation: hoard-lid var(--show) both;
}
.hoard-pile { left: 3px; bottom: 42px; display: flex; flex-direction: column; align-items: center; width: 124px; font-size: 18px; line-height: 1; animation: hoard-glow 900ms ease-in-out infinite alternate; }
.hoard-pile div { display: flex; gap: 1px; margin-bottom: -5px; }
.hoard-pile div:first-child { font-size: 22px; margin-bottom: -2px; }
/* A gold coin: a disc in the theme's gold with a paler ring stamped in it. */
.hoard-gold {
  display: inline-block;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  border: 1px solid var(--borderColor-attention-emphasis, #9a6700);
  border-radius: 50%;
  background: radial-gradient(circle, transparent 0 34%, var(--bgColor-attention-muted, #fff8c5) 36% 48%, transparent 50%), var(--fgColor-attention, #9a6700);
}
.hoard-sparkle { font-size: 14px; animation: hoard-twinkle 700ms ease-in-out infinite alternate; }
.hoard-sparkle:nth-of-type(1) { left: -10px; bottom: 96px; }
.hoard-sparkle:nth-of-type(2) { left: 116px; bottom: 104px; animation-delay: -250ms; }
.hoard-sparkle:nth-of-type(3) { left: 56px; bottom: 124px; animation-delay: -500ms; font-size: 18px; }
.hoard-sparkle:nth-of-type(4) { left: 134px; bottom: 60px; animation-delay: -120ms; font-size: 11px; }
.hoard-rope { width: 60px; height: 4px; margin: 0 -2px 34px; border-radius: 2px; background: repeating-linear-gradient(60deg, var(--fgColor-severe, #bc4c00) 0 4px, var(--fgColor-attention, #9a6700) 4px 7px); }
.hoard-lead { display: flex; flex-direction: column; align-items: flex-start; }
.hoard .body { animation: hoard-look var(--show) step-end both; }
.hoard-dollars {
  position: absolute;
  left: calc(12px + 7.8em);
  top: calc(6px + 1.15em);
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-attention, #9a6700);
  font-weight: 800;
  opacity: 0;
  scale: -1 1;
  animation: hoard-dollars var(--show) step-end both;
}
.hoard-coin, .hoard-fountain { bottom: 16px; filter: drop-shadow(0 0 3px var(--fgColor-attention, #9a6700)); animation: hoard-keep var(--show) both; }
.hoard-coin .hoard-gold { animation: hoard-drop 700ms ease-in calc(var(--show) * var(--at)) both; }
.hoard-fountain { left: calc(50vw - 150px); }
.hoard-fountain .hoard-gold { width: 18px; height: 18px; animation: hoard-fly 900ms linear calc(var(--show) * var(--at)) both; }
.hoard-burst { left: calc(50vw - 250px); bottom: 100px; font-size: 30px; letter-spacing: 34px; white-space: nowrap; animation: hoard-burst var(--show) both; }
@keyframes hoard {
  0% { transform: translateX(-340px); }
  34%, 62% { transform: translateX(calc(50vw - 200px)); }
  100% { transform: translateX(calc(100vw + 20px)); }
}
@keyframes hoard-skid { from { rotate: -2deg; translate: 0 0; } to { rotate: 1deg; translate: 0 -2px; } }
@keyframes hoard-lid { 0%, 36% { rotate: -42deg; } 40%, 58% { rotate: -100deg; } 64%, 100% { rotate: -42deg; } }
@keyframes hoard-glow { from { filter: drop-shadow(0 0 3px var(--fgColor-attention, #9a6700)); } to { filter: drop-shadow(0 0 12px var(--fgColor-attention, #9a6700)); } }
@keyframes hoard-twinkle { from { opacity: 0.2; scale: 0.5; rotate: 0deg; } to { opacity: 1; scale: 1.2; rotate: 30deg; } }
@keyframes hoard-look { 0% { scale: 1 1; } 38% { scale: -1 1; } 58% { scale: 1 1; } }
@keyframes hoard-dollars { 0% { opacity: 0; } 40% { opacity: 1; } 58% { opacity: 0; } }
@keyframes hoard-keep { 0%, 88% { opacity: 1; } 98%, 100% { opacity: 0; } }
@keyframes hoard-drop { 0% { opacity: 0; translate: 10px -46px; scale: 0.2 1; } 10% { opacity: 1; } 30% { scale: 1 1; } 45% { scale: 0.2 1; } 60% { translate: -4px 0; scale: 1 1; } 80% { translate: -8px -10px; } 100% { opacity: 1; translate: -10px 0; scale: 1 1; } }
@keyframes hoard-fly { 0% { opacity: 0; translate: 0 -60px; scale: 1 1; } 8% { opacity: 1; animation-timing-function: ease-out; } 25% { scale: 0.2 1; } 45% { translate: calc(var(--dx) * 0.5) -170px; scale: 1 1; animation-timing-function: ease-in; } 70% { scale: 0.2 1; } 100% { opacity: 1; translate: var(--dx) 0; scale: 1 1; } }
@keyframes hoard-burst { 0%, 38% { opacity: 0; scale: 0.4; } 42% { opacity: 1; scale: 1.1; } 50% { opacity: 0.6; scale: 0.9; } 54% { opacity: 1; scale: 1.1; } 60%, 100% { opacity: 0; scale: 1.3; } }
`,
  build: (moo) => {
    const chest = el("div", { class: "hoard-chest" });
    chest.append(
      hoardPile(),
      el("span", { class: "hoard-lid" }),
      el("span", { class: "hoard-box" }),
      el("span", { class: "hoard-lock" }),
      prop("hoard-sparkle", "✨"),
      prop("hoard-sparkle", "✨"),
      prop("hoard-sparkle", "✨"),
      prop("hoard-sparkle", "✨"),
    );
    const cow = cowBody();
    cow.firstElementChild?.append(prop("hoard-dollars", "$$"));
    const lead = el("div", { class: "hoard-lead" });
    lead.append(bubble(moo), cow);
    return [
      ...HOARD_SPILLS.map(({ left, at }) => coin("hoard-coin", at, { left })),
      ...HOARD_FOUNTAIN.map(({ dx, at }) => coin("hoard-fountain", at, { "--dx": `${dx}px` })),
      actor("hoard-burst", el("span", {}, "✨✨✨✨✨")),
      actor("hoard", chest, el("div", { class: "hoard-rope" }), lead),
    ];
  },
};

/**
 * @param at When it puffs, as a share of the show.
 * @param left Where its left edge is.
 * @param big Whether it is the grand one that takes everything away.
 * @returns A puff of smoke with a glint of gold, for the butler to come and go in.
 */
function butlerPoof(at: number, left: string, big = false): HTMLElement {
  const cloud = actor(`butler-poof${big ? " butler-poof-big" : ""}`);
  for (let index = 0; index < 7; index++) cloud.append(el("span", { class: "butler-puff" }));
  cloud.append(prop("butler-glint", "✨"), prop("butler-glint", "✨"), prop("butler-glint", "✨"));
  cloud.style.setProperty("--at", String(at));
  cloud.style.left = left;
  return cloud;
}

/** A plank stack, tied with twine and tagged with the lines it brings. @param lines The tag. @returns The stack. */
function planks(lines: string): HTMLElement {
  const stack = el("div", { class: "butler-planks" });
  for (let index = 0; index < 4; index++) stack.append(el("span", { class: "butler-plank" }));
  stack.append(el("span", { class: "butler-tag" }, lines));
  return stack;
}

/** A cow butler in tails comes in a puff of smoke with a stack of planks, bows, fetches a second from the sawmill, and is gone. */
const butler: Show = {
  ms: 12_000,
  css: `
.butler { animation: butler var(--show) both, butler-here var(--show) step-end both; }
.butler .moo { margin-bottom: 58px; }
.butler .cow { animation: none; }
.butler .body { transform-origin: 50% 100%; animation: butler-bow var(--show) both; }
.butler .eyes .open { animation: butler-eyes-open var(--show) step-end both; }
.butler .eyes .shut { animation: butler-eyes-shut var(--show) step-end both; }
/*
 * Tails, placed on her in her own font's units like her bell (a column is 0.6em, a line 1.15em): a dark coat over her
 * back that ends in two points behind, a white shirt front, a bow tie, and white gloves on her front hooves.
 */
.butler-coat { position: absolute; left: calc(12px + 2.3em); top: calc(6px + 1.95em); width: 4.4em; height: 1.7em; border-radius: 0.6em 0.2em 0.2em 0.3em; background: var(--bgColor-emphasis, #25292e); clip-path: polygon(0 0, 100% 0, 100% 15%, 72% 100%, 0 100%); }
.butler-tails { position: absolute; left: calc(12px + 2.3em); top: calc(6px + 3.4em); width: 1.5em; height: 2.2em; background: var(--bgColor-emphasis, #25292e); clip-path: polygon(0 0, 100% 0, 100% 15%, 70% 100%, 52% 25%, 28% 90%, 0 15%); }
.butler-chain { position: absolute; left: calc(12px + 4em); top: calc(6px + 2.4em); width: 1.3em; height: 0.5em; border-bottom: 2px dotted var(--fgColor-attention, #9a6700); border-radius: 0 0 50% 50%; }
.butler-shirt { position: absolute; left: calc(12px + 5.65em); top: calc(6px + 2em); width: 1.1em; height: 1.6em; background: var(--bgColor-white, #ffffff); clip-path: polygon(0 0, 100% 0, 50% 100%); filter: drop-shadow(0 0 1px var(--fgColor-muted, #59636e)); }
.butler-tie { position: absolute; left: calc(12px + 5.6em); top: calc(6px + 1.85em); width: 1.2em; height: 0.6em; background: var(--bgColor-emphasis, #25292e); clip-path: polygon(0 0, 42% 32%, 58% 32%, 100% 0, 100% 100%, 58% 68%, 42% 68%, 0 100%); }
.butler-glove { position: absolute; left: calc(12px + 5.95em); top: calc(6px + 5.05em); width: 0.7em; height: 0.65em; box-sizing: border-box; border: 1px solid var(--fgColor-muted, #59636e); border-radius: 45% 45% 30% 30%; background: var(--bgColor-white, #ffffff); }
.butler-glove + .butler-glove { left: calc(12px + 6.6em); }
.butler-held { position: absolute; left: -6px; bottom: 84px; animation: butler-carry var(--show) both, butler-carrying var(--show) step-end both; }
.butler-planks { position: relative; display: flex; flex-direction: column; gap: 1px; width: 150px; }
.butler-plank {
  height: 11px;
  border: 1px solid var(--fgColor-severe, #bc4c00);
  border-radius: 2px;
  background: repeating-linear-gradient(90deg, transparent 0 22px, var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4)) 22px 24px, transparent 24px 37px), var(--bgColor-attention-muted, #fff8c5);
  background-color: var(--bgColor-default, #ffffff);
}
.butler-plank:nth-child(2) { margin-left: 4px; }
.butler-plank:nth-child(3) { margin-right: 3px; }
/* Twine round the stack, with a gold tag that says what it brings. */
.butler-planks::before, .butler-planks::after { content: ""; position: absolute; top: -2px; bottom: -2px; width: 3px; background: var(--fgColor-attention, #9a6700); }
.butler-planks::before { left: 28px; }
.butler-planks::after { right: 28px; }
.butler-tag {
  position: absolute;
  right: -10px;
  top: 10px;
  padding: 0 5px;
  border: 1px solid var(--fgColor-attention, #9a6700);
  border-radius: 3px;
  background: var(--bgColor-attention-muted, #fff8c5);
  background-color: var(--bgColor-default, #ffffff);
  color: var(--fgColor-attention, #9a6700);
  font: 700 10px/1.4 ${MONO};
  rotate: 8deg;
}
.butler-pile { left: calc(50vw - 25px); bottom: 16px; animation: butler-pile var(--show) step-end both; }
.butler-pile .butler-planks:first-child { animation: butler-second var(--show) step-end both; }
.butler-pile .butler-planks + .butler-planks { margin-top: 1px; }
.butler-shine { left: calc(50vw - 40px); bottom: 20px; width: 180px; height: 150px; animation: butler-shine var(--show) both; }
.butler-shine span { position: absolute; color: var(--fgColor-attention, #9a6700); font-size: 18px; animation: butler-sparkle 700ms ease-in-out infinite alternate; }
.butler-away {
  left: calc(50vw - 230px);
  bottom: 60px;
  padding: 6px 12px;
  border: 1px solid var(--borderColor-attention-emphasis, #9a6700);
  border-radius: 6px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: italic 600 13px/1.4 ${SANS};
  white-space: nowrap;
  box-shadow: var(--shadow-floating-small, 0 1px 3px rgba(31, 35, 40, 0.12));
  animation: butler-away var(--show) both;
}
/* A red carpet with gold edges that rolls out for her, and goes with her in the last puff. */
.butler-carpet {
  left: calc(50vw - 290px);
  bottom: 10px;
  width: 470px;
  height: 7px;
  border: 2px solid var(--fgColor-attention, #9a6700);
  border-width: 2px 0;
  background: var(--fgColor-danger, #d1242f);
  animation: butler-carpet var(--show) both;
}
.butler-poof { bottom: 6px; width: 170px; height: 130px; }
.butler-puff {
  position: absolute;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--fgColor-muted, #59636e) 0 40%, transparent 71%);
  opacity: 0;
  animation: butler-puff 1100ms ease-out calc(var(--show) * var(--at)) both;
}
.butler-puff:nth-child(1) { left: 50px; top: 40px; width: 76px; height: 76px; }
.butler-puff:nth-child(2) { left: 12px; top: 56px; --to: -24px 6px; }
.butler-puff:nth-child(3) { left: 96px; top: 56px; --to: 24px 6px; }
.butler-puff:nth-child(4) { left: 28px; top: 18px; width: 58px; height: 58px; --to: -16px -18px; }
.butler-puff:nth-child(5) { left: 86px; top: 14px; width: 56px; height: 56px; --to: 18px -20px; }
.butler-puff:nth-child(6) { left: 58px; top: 0; width: 50px; height: 50px; --to: 0 -26px; }
.butler-puff:nth-child(7) { left: 52px; top: 78px; width: 70px; height: 50px; --to: 0 8px; }
.butler-glint { position: absolute; font-size: 18px; opacity: 0; animation: butler-glint 1100ms ease-out calc(var(--show) * var(--at)) both; }
.butler-glint:nth-of-type(1) { left: 10px; top: 0; }
.butler-glint:nth-of-type(2) { left: 140px; top: 20px; }
.butler-glint:nth-of-type(3) { left: 80px; top: -20px; }
/* The last puff is wide enough to take her and both stacks away. */
.butler-poof-big { width: 360px; height: 190px; }
.butler-poof-big .butler-puff { width: 120px; height: 120px; animation-duration: 1500ms; }
.butler-poof-big .butler-puff:nth-child(1) { left: 120px; top: 60px; width: 140px; height: 130px; }
.butler-poof-big .butler-puff:nth-child(2) { left: 10px; top: 80px; }
.butler-poof-big .butler-puff:nth-child(3) { left: 230px; top: 80px; }
.butler-poof-big .butler-puff:nth-child(4) { left: 50px; top: 20px; }
.butler-poof-big .butler-puff:nth-child(5) { left: 190px; top: 20px; }
.butler-poof-big .butler-puff:nth-child(6) { left: 125px; top: -10px; }
.butler-poof-big .butler-puff:nth-child(7) { left: 110px; top: 110px; width: 160px; height: 90px; }
.butler-poof-big .butler-glint { font-size: 24px; animation-duration: 1500ms; }
.butler-poof-big .butler-glint:nth-of-type(2) { left: 320px; }
.butler-poof-big .butler-glint:nth-of-type(3) { left: 170px; top: -30px; }
@keyframes butler {
  0%, 6% { transform: translateX(calc(50vw - 270px)); animation-timing-function: ease-in-out; }
  13%, 100% { transform: translateX(calc(50vw - 200px)); }
}
@keyframes butler-here { 0% { opacity: 0; } 4% { opacity: 1; } 32% { opacity: 0; } 48% { opacity: 1; } 85% { opacity: 0; } }
@keyframes butler-bow {
  0%, 22% { rotate: 0deg; } 25%, 28% { rotate: 14deg; } 31% { rotate: 0deg; }
  62% { rotate: 0deg; } 65%, 68% { rotate: 14deg; } 71% { rotate: 0deg; }
  76% { rotate: -4deg; } 80%, 100% { rotate: 0deg; }
}
@keyframes butler-eyes-open { 0% { opacity: 1; } 25% { opacity: 0; } 29% { opacity: 1; } 65% { opacity: 0; } 69% { opacity: 1; } }
@keyframes butler-eyes-shut { 0% { opacity: 0; } 25% { opacity: 1; } 29% { opacity: 0; } 65% { opacity: 1; } 69% { opacity: 0; } }
@keyframes butler-carry {
  0%, 14% { translate: 0 0; animation-timing-function: ease-out; }
  17% { translate: 90px -22px; animation-timing-function: ease-in; }
  21% { translate: 185px 92px; }
  22%, 50% { translate: 0 0; animation-timing-function: ease-out; }
  55% { translate: 90px -22px; animation-timing-function: ease-in; }
  59%, 100% { translate: 185px 43px; }
}
@keyframes butler-carrying { 0% { opacity: 1; } 21% { opacity: 0; } 46% { opacity: 1; } 59% { opacity: 0; } }
@keyframes butler-pile { 0% { opacity: 0; } 21% { opacity: 1; } 85% { opacity: 0; } }
@keyframes butler-second { 0% { opacity: 0; } 59% { opacity: 1; } }
@keyframes butler-shine { 0%, 70% { opacity: 0; } 73%, 83% { opacity: 1; } 86%, 100% { opacity: 0; } }
@keyframes butler-sparkle { from { opacity: 0.2; scale: 0.5; rotate: 0deg; } to { opacity: 1; scale: 1.2; rotate: 40deg; } }
@keyframes butler-carpet { 0%, 4% { clip-path: inset(0 100% 0 0); opacity: 1; } 12%, 84% { clip-path: inset(0 0 0 0); opacity: 1; } 86%, 100% { clip-path: inset(0 0 0 0); opacity: 0; } }
@keyframes butler-away { 0%, 34% { opacity: 0; translate: 0 6px; } 36%, 45% { opacity: 1; translate: 0 0; } 47%, 100% { opacity: 0; translate: 0 -6px; } }
@keyframes butler-puff { 0% { opacity: 0; scale: 0.2; translate: 0 0; } 18% { opacity: 0.6; scale: 1.15; } 60% { opacity: 0.5; } 100% { opacity: 0; scale: 1.25; translate: var(--to, 0 -10px); } }
@keyframes butler-glint { 0% { opacity: 0; scale: 0.3; } 25% { opacity: 1; scale: 1.2; } 100% { opacity: 0; scale: 0.6; translate: 0 -24px; } }
`,
  build: (moo) => {
    const held = el("div", { class: "butler-held" });
    held.append(planks("+1,204"));
    const body = cowWith(held);
    body.firstElementChild?.append(
      prop("butler-tails"),
      prop("butler-coat"),
      prop("butler-shirt"),
      prop("butler-chain"),
      prop("butler-tie"),
      prop("butler-glove"),
      prop("butler-glove"),
    );
    const shine = actor("butler-shine");
    for (const [left, top, delay] of [
      [0, 40, 0],
      [60, 0, -200],
      [130, 30, -400],
      [170, 90, -100],
      [30, 100, -500],
      [100, 70, -300],
    ] as const) {
      const sparkle = el("span", {}, "✦");
      sparkle.setAttribute("style", `left: ${left}px; top: ${top}px; animation-delay: ${delay}ms`);
      shine.append(sparkle);
    }
    return [
      actor("butler-carpet"),
      actor("butler-pile", planks("+1,198"), planks("+1,204")),
      shine,
      actor("butler-away", el("span", {}, "🪚 To the sawmill…")),
      actor("butler", bubble(moo), body),
      butlerPoof(0.02, "calc(50vw - 285px)"),
      butlerPoof(0.305, "calc(50vw - 215px)"),
      butlerPoof(0.465, "calc(50vw - 215px)"),
      butlerPoof(0.83, "calc(50vw - 225px)", true),
    ];
  },
};

/** The crates strapped to the rocket, by the folder they hold. */
const PAYLOAD = ["src/", "lib/", "api/", "tests/", "+3,912", "docs/", "ui/", "db/", "i18n/"];

/** Where the smoke billows out from under the rocket, and when. */
const SMOKE: { dx: number; dy: number; size: number; at: number }[] = [
  { dx: -90, dy: -10, size: 70, at: 0.39 },
  { dx: 90, dy: -10, size: 70, at: 0.395 },
  { dx: -170, dy: -30, size: 90, at: 0.42 },
  { dx: 170, dy: -30, size: 90, at: 0.425 },
  { dx: -250, dy: -14, size: 110, at: 0.45 },
  { dx: 250, dy: -14, size: 110, at: 0.455 },
  { dx: -60, dy: -60, size: 90, at: 0.48 },
  { dx: 60, dy: -60, size: 90, at: 0.485 },
  { dx: -330, dy: -40, size: 120, at: 0.51 },
  { dx: 330, dy: -40, size: 120, at: 0.515 },
  { dx: -150, dy: -100, size: 110, at: 0.55 },
  { dx: 150, dy: -100, size: 110, at: 0.555 },
  { dx: -400, dy: -20, size: 130, at: 0.6 },
  { dx: 400, dy: -20, size: 130, at: 0.605 },
  { dx: -30, dy: -30, size: 140, at: 0.66 },
  { dx: 30, dy: -30, size: 140, at: 0.665 },
];

/** She pilots a little rocket under a mountain of strapped-on crates: countdown, billowing smoke, a wobbly climb, and away. */
const liftoff: Show = {
  ms: 12_000,
  css: `
.liftoff { left: calc(50vw - 95px); bottom: 34px; width: 190px; align-items: center; animation: liftoff var(--show) both; }
.liftoff .moo { position: absolute; left: calc(100% + 6px); top: 166px; margin: 0; animation: liftoff-moo var(--show) step-end both; }
.liftoff-ship { display: flex; flex-direction: column; align-items: center; transform-origin: 50% 100%; animation: liftoff-wobble var(--show) both; }
.liftoff-rumble { display: flex; flex-direction: column; align-items: center; animation: liftoff-rumble 70ms linear calc(var(--show) * 0.38) infinite alternate; }
.liftoff-nose { width: 54px; height: 44px; background: var(--fgColor-danger, #d1242f); clip-path: polygon(50% 0, 72% 30%, 100% 100%, 0 100%, 28% 30%); }
.liftoff-payload { position: relative; display: grid; grid-template-columns: repeat(3, 60px); gap: 2px; margin-bottom: -2px; }
.liftoff-crate {
  display: grid;
  place-items: center;
  height: 40px;
  box-sizing: border-box;
  border: 2px solid var(--fgColor-severe, #bc4c00);
  border-radius: 2px;
  background:
    linear-gradient(to top right, transparent calc(50% - 1.5px), var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4)) calc(50% - 1.5px) calc(50% + 1.5px), transparent calc(50% + 1.5px)),
    var(--bgColor-attention-muted, #fff8c5);
  background-color: var(--bgColor-default, #ffffff);
  color: var(--fgColor-severe, #bc4c00);
  font: 800 11px/1 ${MONO};
}
.liftoff-crate:nth-child(5) { color: var(--fgColor-success, #1a7f37); }
.liftoff-crate:nth-child(3) { transform-origin: 0 100%; animation: liftoff-loose var(--show) both; }
/* Straps round the whole heap, buckled. */
.liftoff-strap { position: absolute; left: -4px; right: -4px; height: 5px; border-radius: 2px; background: var(--fgColor-default, #1f2328); }
.liftoff-strap.liftoff-high { top: 39px; }
.liftoff-strap.liftoff-low { top: 81px; }
.liftoff-hull {
  position: relative;
  box-sizing: border-box;
  width: 78px;
  height: 140px;
  border: 3px solid var(--fgColor-default, #1f2328);
  border-radius: 10px 10px 4px 4px;
  background: linear-gradient(transparent 104px, var(--fgColor-danger, #d1242f) 104px 112px, transparent 112px), var(--bgColor-default, #ffffff);
}
.liftoff-window {
  position: absolute;
  left: 7px;
  top: 16px;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 58px;
  height: 58px;
  overflow: hidden;
  border: 4px solid var(--fgColor-muted, #59636e);
  border-radius: 50%;
  background: var(--bgColor-accent-muted, #ddf4ff);
  background-color: var(--bgColor-default, #ffffff);
}
.liftoff-window .cow { padding: 0; border: 0; border-radius: 0; background: none; box-shadow: none; font-size: 11px; animation: liftoff-nervous 260ms ease-in-out infinite alternate; }
.liftoff-hull::after { content: "DIFF-1"; position: absolute; left: 0; right: 0; top: 82px; color: var(--fgColor-muted, #59636e); font: 800 10px/1 ${MONO}; text-align: center; }
.liftoff-fin { position: absolute; bottom: -2px; width: 34px; height: 54px; background: var(--fgColor-danger, #d1242f); }
.liftoff-fin:nth-of-type(1) { left: -34px; clip-path: polygon(100% 0, 100% 100%, 0 100%, 0 70%); }
.liftoff-fin:nth-of-type(2) { right: -34px; clip-path: polygon(0 0, 100% 70%, 100% 100%, 0 100%); }
.liftoff-nozzle { width: 44px; height: 14px; background: var(--bgColor-emphasis, #25292e); clip-path: polygon(12% 0, 88% 0, 100% 100%, 0 100%); }
.liftoff-flame {
  position: absolute;
  left: 50%;
  top: 100%;
  width: 40px;
  height: 90px;
  margin-left: -20px;
  border-radius: 50% 50% 50% 50% / 30% 30% 70% 70%;
  background: radial-gradient(ellipse at 50% 15%, var(--bgColor-attention-muted, #fff8c5) 0 14%, var(--fgColor-attention, #9a6700) 34%, var(--fgColor-severe, #bc4c00) 58%, var(--fgColor-danger, #d1242f) 78%, transparent 80%);
  transform-origin: 50% 0;
  animation: liftoff-flame var(--show) both, liftoff-flicker 90ms steps(2) infinite;
}
.liftoff-ship-base { position: relative; }
.liftoff-pad { left: calc(50vw - 170px); bottom: 16px; width: 340px; height: 18px; box-sizing: border-box; border: 3px solid var(--fgColor-muted, #59636e); border-radius: 3px; background: repeating-linear-gradient(-45deg, var(--bgColor-attention-muted, #fff8c5) 0 10px, var(--bgColor-default, #ffffff) 10px 20px); animation: liftoff-scene var(--show) both; }
.liftoff-tower { left: calc(50vw - 190px); bottom: 34px; animation: liftoff-scene var(--show) both; }
.liftoff-tower > * { position: absolute; box-sizing: border-box; }
.liftoff-mast {
  left: 0;
  bottom: 0;
  width: 34px;
  height: 330px;
  border: 3px solid var(--fgColor-muted, #59636e);
  border-width: 0 3px;
  background:
    repeating-linear-gradient(45deg, transparent 0 12px, var(--fgColor-muted, #59636e) 12px 14px),
    repeating-linear-gradient(-45deg, transparent 0 12px, var(--fgColor-muted, #59636e) 12px 14px);
}
.liftoff-arm { left: 31px; bottom: 210px; width: 70px; height: 10px; border: 2px solid var(--fgColor-muted, #59636e); background: var(--bgColor-default, #ffffff); transform-origin: 0 50%; animation: liftoff-arm var(--show) both; }
.liftoff-board {
  left: -118px;
  bottom: 250px;
  display: grid;
  place-items: center;
  width: 104px;
  height: 64px;
  border: 3px solid var(--fgColor-muted, #59636e);
  border-radius: 6px;
  background: var(--bgColor-emphasis, #25292e);
  color: var(--fgColor-onEmphasis, #ffffff);
  font: 800 26px/1 ${MONO};
}
.liftoff-board::after { content: ""; position: absolute; right: -27px; top: 26px; width: 24px; border-top: 3px solid var(--fgColor-muted, #59636e); }
.liftoff-board span { position: absolute; opacity: 0; }
.liftoff-board span:nth-child(1) { opacity: 1; font-size: 14px; animation: liftoff-ready var(--show) step-end both; }
.liftoff-board span:nth-child(2) { animation: liftoff-three var(--show) step-end both; }
.liftoff-board span:nth-child(3) { animation: liftoff-two var(--show) step-end both; }
.liftoff-board span:nth-child(4) { animation: liftoff-one var(--show) step-end both; }
.liftoff-board span:nth-child(5) { font-size: 22px; animation: liftoff-go var(--show) step-end both, liftoff-blink 300ms steps(2) calc(var(--show) * 0.38) infinite; }
.liftoff-lamp { left: 13px; bottom: 334px; width: 10px; height: 10px; border-radius: 50%; background: var(--fgColor-danger, #d1242f); animation: liftoff-blink 500ms steps(2) infinite; }
.liftoff-smoke { left: 50vw; bottom: 10px; animation: liftoff-scene var(--show) both; }
.liftoff-cloud {
  position: absolute;
  left: calc(var(--size) / -2);
  bottom: 0;
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: radial-gradient(circle, var(--fgColor-muted, #59636e) 0 38%, transparent 71%);
  opacity: 0;
  animation: liftoff-billow 3600ms ease-out calc(var(--show) * var(--at)) both;
}
.liftoff-trail {
  left: calc(50vw - 30px);
  bottom: 30px;
  width: 60px;
  height: 100vh;
  border-radius: 30px;
  background: linear-gradient(to top, var(--bgColor-neutral-muted, rgba(129, 139, 152, 0.3)), transparent);
  transform-origin: 50% 100%;
  animation: liftoff-trail var(--show) both;
}
@keyframes liftoff {
  0% { transform: translateY(calc(100% + 40px)); animation-timing-function: ease-out; }
  8%, 48% { transform: translateY(0); animation-timing-function: ease-in-out; }
  56% { transform: translateY(-40px); }
  62% { transform: translateY(-70px); }
  68% { transform: translateY(-120px); animation-timing-function: cubic-bezier(0.6, 0, 1, 0.6); }
  80%, 100% { transform: translateY(-130vh); }
}
@keyframes liftoff-wobble {
  0%, 49% { rotate: 0deg; } 52% { rotate: -3deg; } 55% { rotate: 3deg; } 58% { rotate: -4deg; } 61% { rotate: 4deg; }
  64% { rotate: -3deg; } 67% { rotate: 2deg; } 70%, 100% { rotate: 0deg; }
}
@keyframes liftoff-rumble { from { translate: -1px 0; } to { translate: 1px 1px; } }
@keyframes liftoff-nervous { from { translate: -1px 0; } to { translate: 1px 0; } }
@keyframes liftoff-loose {
  0%, 52% { translate: 0 0; rotate: 0deg; opacity: 1; }
  55% { translate: 6px -6px; rotate: 12deg; }
  58% { translate: 4px 0; rotate: -4deg; }
  61% { translate: 8px -4px; rotate: 18deg; opacity: 1; animation-timing-function: ease-in; }
  68% { translate: 120px 160px; rotate: 160deg; opacity: 1; }
  71%, 100% { translate: 150px 260px; rotate: 220deg; opacity: 0; }
}
@keyframes liftoff-flame { 0%, 38% { transform: scale(0, 0); } 41% { transform: scale(0.6, 0.5); } 48% { transform: scale(1, 1); } 66% { transform: scale(1.15, 1.3); } 72%, 100% { transform: scale(1.4, 2.4); } }
@keyframes liftoff-flicker { from { scale: 1 1; } to { scale: 0.88 1.12; } }
@keyframes liftoff-arm { 0%, 30% { rotate: 0deg; } 36%, 100% { rotate: -75deg; } }
@keyframes liftoff-ready { 0% { opacity: 1; } 14% { opacity: 0; } }
@keyframes liftoff-three { 0% { opacity: 0; } 14% { opacity: 1; } 22% { opacity: 0; } }
@keyframes liftoff-two { 0% { opacity: 0; } 22% { opacity: 1; } 30% { opacity: 0; } }
@keyframes liftoff-one { 0% { opacity: 0; } 30% { opacity: 1; } 38% { opacity: 0; } }
@keyframes liftoff-go { 0% { opacity: 0; } 38% { opacity: 1; } }
@keyframes liftoff-blink { from { opacity: 1; } to { opacity: 0.2; } }
@keyframes liftoff-billow { 0% { opacity: 0; scale: 0.2; translate: 0 0; } 15% { opacity: 0.6; } 55% { opacity: 0.55; scale: 1.2; } 100% { opacity: 0; scale: 1.6; translate: var(--dx) var(--dy); } }
@keyframes liftoff-trail { 0%, 68% { opacity: 0; scale: 1 0; } 76% { opacity: 1; scale: 1 1; } 82% { opacity: 1; scale: 1.6 1; } 96%, 100% { opacity: 0; scale: 2.4 1; } }
@keyframes liftoff-scene { 0% { opacity: 0; translate: 0 30px; } 6%, 86% { opacity: 1; translate: 0 0; } 98%, 100% { opacity: 0; translate: 0 30px; } }
@keyframes liftoff-moo { 0% { opacity: 0; } 10% { opacity: 1; } }
`,
  build: (moo) => {
    const payload = el("div", { class: "liftoff-payload" });
    payload.append(...PAYLOAD.map((folder) => el("span", { class: "liftoff-crate" }, folder)), el("span", { class: "liftoff-strap liftoff-high" }), el("span", { class: "liftoff-strap liftoff-low" }));
    const window = el("div", { class: "liftoff-window" });
    window.append(cowHead());
    const hull = el("div", { class: "liftoff-hull" });
    hull.append(window, el("span", { class: "liftoff-fin" }), el("span", { class: "liftoff-fin" }));
    const base = el("div", { class: "liftoff-ship-base" });
    base.append(el("div", { class: "liftoff-nozzle" }), el("span", { class: "liftoff-flame" }));
    const rumble = el("div", { class: "liftoff-rumble" });
    rumble.append(el("div", { class: "liftoff-nose" }), payload, hull, base);
    const ship = el("div", { class: "liftoff-ship" });
    ship.append(rumble);
    const board = el("div", { class: "liftoff-board" });
    board.append(el("span", {}, "READY"), el("span", {}, "T−3"), el("span", {}, "T−2"), el("span", {}, "T−1"), el("span", {}, "MOO!"));
    const tower = actor("liftoff-tower", el("div", { class: "liftoff-mast" }), el("div", { class: "liftoff-arm" }), board, el("span", { class: "liftoff-lamp" }));
    const smoke = actor("liftoff-smoke");
    for (const { dx, dy, size, at } of SMOKE) {
      const cloud = el("span", { class: "liftoff-cloud" });
      cloud.setAttribute("style", `--dx: ${dx}px; --dy: ${dy}px; --size: ${size}px; --at: ${at}`);
      smoke.append(cloud);
    }
    return [actor("liftoff-trail"), tower, actor("liftoff-pad"), actor("liftoff", bubble(moo), ship), smoke];
  },
};

/** The shows by the cow's name. */
export const FEAT_SHOWS = {
  convoy,
  crane,
  strongman,
  atlas,
  uphill,
  hoard,
  butler,
  liftoff,
};
