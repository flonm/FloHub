import { el } from "./dom";
import { actor, art, bubble, cowBody, cowWith, prop, SANS, type Show } from "./cow-parts";

/**
 * The cows that haul a huge diff in with everyday kit: a box, a cart, a barrow.
 */

/** She staggers in under a box the size of a fridge, the diff's size on its side, buckles in the middle and staggers on. */
const fridge: Show = {
  ms: 8000,
  css: `
.fridge { animation: fridge var(--show) both; }
.fridge .moo { animation: fridge-moo var(--show) step-end both; }
.fridge-load { position: relative; display: flex; flex-direction: column; align-items: flex-start; transform-origin: 50% 100%; animation: fridge-stagger 900ms ease-in-out infinite alternate; }
/* About four times her width and taller than she is, so it towers over her. */
.fridge-box {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 560px;
  height: 230px;
  margin: 0 0 -2px -205px;
  padding: 8px 14px;
  font-size: 20px;
  line-height: 1.5;
  border: 2px solid var(--fgColor-muted, #59636e);
  border-radius: 4px;
  background: var(--bgColor-attention-muted, #fff8c5);
  text-align: center;
  font-weight: 700;
  animation: fridge-sink var(--show) both;
}
.fridge-box .fridge-plus { color: var(--fgColor-success, #1a7f37); }
.fridge-box .fridge-minus { color: var(--fgColor-danger, #d1242f); }
.fridge .cow { transform-origin: 50% 100%; animation: trot 450ms ease-in-out infinite alternate, fridge-buckle var(--show) both; }
.fridge-sweat { position: absolute; left: 152px; top: 236px; font-size: 16px; animation: fridge-sweat var(--show) both; }
@keyframes fridge {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  40%, 62% { transform: translateX(calc(50vw - 110px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes fridge-stagger { from { rotate: -4deg; } to { rotate: 4deg; } }
@keyframes fridge-buckle { 0%, 42%, 60%, 100% { scale: 1 1; } 46%, 56% { scale: 1.06 0.78; } }
@keyframes fridge-sink { 0%, 42%, 60%, 100% { translate: 0 0; } 46%, 56% { translate: 0 18px; } }
@keyframes fridge-sweat { 0%, 44% { opacity: 0; translate: 0 0; } 48% { opacity: 1; } 70% { opacity: 1; translate: 6px 14px; } 74%, 100% { opacity: 0; translate: 6px 18px; } }
@keyframes fridge-moo { 0% { opacity: 0; } 44% { opacity: 1; } 82% { opacity: 0; } }
`,
  build: (moo) => {
    const box = el("pre", { class: "fridge-box" });
    const label = el("span");
    label.append(el("span", { class: "fridge-plus" }, "+2,847"), " ", el("span", { class: "fridge-minus" }, "−12"), "\n↑ THIS SIDE UP ↑\nFRAGILE · 214 FILES");
    box.append(label);
    const load = el("div", { class: "fridge-load" });
    load.append(box, cowBody(), prop("fridge-sweat", "💦"));
    return [actor("fridge", bubble(moo), load)];
  },
};

/** @param className Its class. @param text What it says, if anything. @returns A block of a prop, placed and drawn by its class. */
function part(className: string, text?: string): HTMLElement {
  return el("div", { class: className }, text);
}

/**
 * @param element A prop.
 * @param vars Custom properties its show's CSS reads, by name without the leading dashes.
 * @returns The prop, with them set.
 */
function withVars<Element extends HTMLElement>(element: Element, vars: Record<string, string>): Element {
  for (const [name, value] of Object.entries(vars)) element.style.setProperty(`--${name}`, value);
  return element;
}

/** @param label What a weight plate says. @param size How big it is. @returns The plate. */
function plate(label: string, size: "big" | "small"): HTMLElement {
  return part(`deadlift-plate deadlift-${size}`, label);
}

/** She walks up to a barbell with plates the size of the diff, heaves it overhead, trembles, buckles, and walks off with it still up. */
const deadlift: Show = {
  ms: 7500,
  css: `
.deadlift { animation: deadlift var(--show) both; }
.deadlift .moo { margin-bottom: 90px; animation: deadlift-moo var(--show) step-end both; }
.deadlift-rig { position: relative; }
.deadlift .body { animation: deadlift-in var(--show) both; }
.deadlift .cow { transform-origin: 50% 100%; animation: trot 300ms ease-in-out infinite alternate, deadlift-squat var(--show) both; }
/* The bar lies on the floor across her, its plates either side of her, until she lifts it. */
.deadlift-bar { position: absolute; left: -160px; bottom: 0; width: 470px; height: 92px; animation: deadlift-lift var(--show) both; }
.deadlift-shake { position: relative; display: flex; justify-content: space-between; align-items: center; height: 100%; animation: deadlift-tremble var(--show) linear both; }
.deadlift-rod { position: absolute; left: -12px; right: -12px; top: 43px; height: 6px; border-radius: 3px; background: var(--fgColor-muted, #59636e); }
/* Her front hooves, raised to hold the bar up; they only show once it is over her head. */
.deadlift-hoof { position: absolute; top: 47px; width: 5px; height: 34px; border-radius: 3px 3px 0 0; background: var(--fgColor-default, #1f2328); opacity: 0; animation: deadlift-hooves var(--show) step-end both; }
.deadlift-hoof::before { content: ""; position: absolute; left: -2px; top: -4px; width: 9px; height: 6px; border-radius: 2px; background: var(--fgColor-default, #1f2328); }
.deadlift-hoof { left: 208px; }
.deadlift-hoof + .deadlift-hoof { left: 268px; }
.deadlift-end { position: relative; display: flex; align-items: center; gap: 2px; }
.deadlift-plate {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  border: 3px solid var(--borderColor-default, #d1d9e0);
  border-radius: 50%;
  color: var(--fgColor-onEmphasis, #ffffff);
  font: 800 15px/1 ${SANS};
}
.deadlift-big { width: 92px; height: 92px; background: var(--bgColor-success-emphasis, #1f883d); }
.deadlift-small { width: 60px; height: 60px; background: var(--bgColor-danger-emphasis, #cf222e); font-size: 12px; }
.deadlift-sweat { position: absolute; left: 150px; bottom: 78px; font-size: 16px; opacity: 0; animation: deadlift-sweat var(--show) both; }
.deadlift-sweat + .deadlift-sweat { left: 86px; animation-name: deadlift-sweat-too; }
@keyframes deadlift {
  0%, 62% { transform: translateX(calc(50vw - 75px)); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(100vw + 190px)); }
}
@keyframes deadlift-in {
  0% { translate: calc(-50vw - 200px) 0; animation-timing-function: ease-out; }
  18%, 100% { translate: 0 0; }
}
@keyframes deadlift-squat {
  0%, 20% { scale: 1 1; }
  24%, 28% { scale: 1.05 0.84; }
  34% { scale: 0.97 1.07; }
  38%, 51% { scale: 1 1; }
  54%, 58% { scale: 1.08 0.78; }
  62%, 100% { scale: 1 1; }
}
@keyframes deadlift-lift {
  0%, 24% { translate: 0 0; }
  28% { translate: 0 -30px; }
  31% { translate: 0 -26px; animation-timing-function: ease-out; }
  36%, 51% { translate: 0 -54px; }
  54%, 58% { translate: 0 -40px; }
  62%, 100% { translate: 0 -54px; }
}
@keyframes deadlift-tremble {
  0%, 36% { rotate: 0deg; }
  37%, 39%, 41%, 43%, 45%, 47%, 49%, 51%, 55%, 57% { rotate: -1.5deg; }
  38%, 40%, 42%, 44%, 46%, 48%, 50%, 56%, 58% { rotate: 1.5deg; }
  52%, 54%, 60% { rotate: 0deg; }
  66%, 74%, 82%, 90%, 98% { rotate: 4deg; }
  70%, 78%, 86%, 94% { rotate: -4deg; }
  100% { rotate: 0deg; }
}
@keyframes deadlift-hooves { 0% { opacity: 0; } 34% { opacity: 1; } }
@keyframes deadlift-sweat { 0%, 40% { opacity: 0; translate: 0 0; } 42% { opacity: 1; } 52% { opacity: 1; translate: 26px 34px; } 55%, 100% { opacity: 0; translate: 30px 40px; } }
@keyframes deadlift-sweat-too { 0%, 46% { opacity: 0; translate: 0 0; } 48% { opacity: 1; } 58% { opacity: 1; translate: -22px 30px; } 61%, 100% { opacity: 0; translate: -24px 36px; } }
@keyframes deadlift-moo { 0% { opacity: 0; } 20% { opacity: 1; } 90% { opacity: 0; } }
`,
  build: (moo) => {
    const left = part("deadlift-end");
    left.append(plate("−12", "small"), plate("+2,847", "big"));
    const right = part("deadlift-end");
    right.append(plate("+2,847", "big"), plate("−12", "small"));
    const shake = part("deadlift-shake");
    shake.append(part("deadlift-rod"), part("deadlift-hoof"), part("deadlift-hoof"), left, right);
    const bar = part("deadlift-bar");
    bar.append(shake);
    const rig = part("deadlift-rig");
    rig.append(cowBody(), bar, prop("deadlift-sweat", "💦"), prop("deadlift-sweat", "💦"));
    return [actor("deadlift", bubble(moo), rig)];
  },
};

/**
 * The files in the heap on her back, from its left and bottom; the ones she drops say when, as the share of the show
 * gone by then, the top and back ones first.
 */
const MULE_HEAP: [file: string, left: number, bottom: number, dropAt?: number][] = [
  ["📄", 0, 0, 0.72],
  ["📁", 18, 0],
  ["📄", 36, 0],
  ["📝", 54, 0],
  ["📄", 72, 0],
  ["📄", 8, 17, 0.52],
  ["📄", 26, 17],
  ["📁", 44, 17],
  ["📄", 62, 17],
  ["📝", 16, 34, 0.32],
  ["📄", 34, 34, 0.62],
  ["📄", 52, 34],
  ["📄", 24, 51, 0.22],
  ["📁", 42, 51, 0.42],
  ["🗂️", 33, 67, 0.13],
];

/** How high the heap's bottom sits over the floor, on her back, which the files she drops fall from. */
const MULE_BACK = 40;

/** She trots across under a saddlebag heaped with files, which tumble off behind her one by one and lie where they land. */
const packMule: Show = {
  ms: 7000,
  css: `
.packMule { animation: packMule var(--show) linear both; }
.packMule .moo { margin-bottom: 52px; animation: packMule-moo var(--show) step-end both; }
.packMule-bag {
  position: absolute;
  left: 26px;
  top: 26px;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 74px;
  height: 32px;
  border: 2px solid var(--borderColor-severe-emphasis, #bc4c00);
  border-radius: 4px 4px 16px 16px;
  background: var(--bgColor-severe-muted, #fff1e5);
  color: var(--fgColor-severe, #bc4c00);
  font: 800 12px/1 ${SANS};
  transform-origin: 50% 0;
  animation: packMule-swing 450ms ease-in-out infinite alternate;
}
/* The flap over the bag's mouth, with its buckle. */
.packMule-bag::before { content: ""; position: absolute; left: 6px; right: 6px; top: -2px; height: 9px; border: 2px solid var(--borderColor-severe-emphasis, #bc4c00); border-top: 0; border-radius: 0 0 8px 8px; }
.packMule-heap { position: absolute; left: 10px; bottom: ${MULE_BACK}px; width: 96px; height: 90px; }
.packMule-file { position: absolute; font-size: 19px; line-height: 1; }
/* A dropped file falls behind her and then slides back exactly as fast as she trots on, so it lies still on the floor. */
.packMule-drop { animation: packMule-drop var(--show) linear both, packMule-gone var(--show) both; animation-delay: calc(var(--show) * var(--at)), 0s; }
@keyframes packMule { from { transform: translateX(-260px); } to { transform: translateX(var(--offstage-right)); } }
@keyframes packMule-swing { from { rotate: -3deg; } to { rotate: 3deg; } }
@keyframes packMule-drop {
  0% { translate: 0 0; rotate: 0deg; }
  3% { translate: calc((100vw + 280px) * -0.03 - 12px) -18px; rotate: -100deg; }
  7% { translate: calc((100vw + 280px) * -0.07 - 26px) var(--fall); rotate: -270deg; }
  100% { translate: calc((100vw + 280px) * -1 - 26px) var(--fall); rotate: -270deg; }
}
@keyframes packMule-gone { 0%, 88% { opacity: 1; } 96%, 100% { opacity: 0; } }
@keyframes packMule-moo { 0% { opacity: 0; } 10% { opacity: 1; } 90% { opacity: 0; } }
`,
  build: (moo) => {
    const heap = part("packMule-heap");
    for (const [file, left, bottom, dropAt] of MULE_HEAP) {
      const icon = withVars(prop(dropAt === undefined ? "packMule-file" : "packMule-file packMule-drop", file), { at: String(dropAt ?? 0), fall: `${MULE_BACK + bottom}px` });
      icon.style.left = `${left}px`;
      icon.style.bottom = `${bottom}px`;
      heap.append(icon);
    }
    return [actor("packMule", bubble(moo), cowWith(heap, prop("packMule-bag", "src/")))];
  },
};

/** The forklift, with her at the wheel and the mast at the front, facing right. */
const FORKLIFT = String.raw`     ___________      ||
    |  ^__^     |     ||
    |  (oo)  ___|     ||
    |  (__) /   |     ||
 ___|___________|_____||
|    MOO-LIFT 3000    ||
'--(@@)--------(@@)---'`;

/** How many beep signs pop up behind her as she backs up. */
const BEEPS = 4;

/** She drives a forklift in with a wobbling pallet of crates, overshoots, backs up beeping, raises the forks and drives on. */
const forklift: Show = {
  ms: 8000,
  css: `
.forklift { animation: forklift var(--show) both; }
.forklift .moo { margin-bottom: 16px; animation: forklift-moo var(--show) step-end both; }
.forklift-rig { position: relative; animation: forklift-rumble 110ms linear infinite alternate; }
.forklift-truck {
  padding: 4px 8px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 12px;
  background: var(--bgColor-default, #ffffff);
  box-shadow: var(--shadow-floating-small, 0 1px 3px rgba(31, 35, 40, 0.12));
}
.forklift-light {
  position: absolute;
  left: 60px;
  top: -9px;
  width: 18px;
  height: 10px;
  border-radius: 9px 9px 2px 2px;
  background: var(--bgColor-attention-emphasis, #9a6700);
  animation: forklift-flash 500ms step-end infinite;
}
/* The forks, on the mast at her front, and what rides on them. */
.forklift-fork { position: absolute; left: calc(100% - 4px); bottom: 14px; display: flex; flex-direction: column; align-items: center; width: 150px; animation: forklift-raise var(--show) both; }
.forklift-stack { display: flex; flex-direction: column; align-items: center; transform-origin: 50% 100%; animation: forklift-wobble var(--show) both; }
.forklift-row { display: flex; gap: 2px; margin-top: -1px; }
.forklift-crate {
  box-sizing: border-box;
  min-width: 64px;
  height: 32px;
  padding: 0 6px;
  border: 2px solid var(--borderColor-attention-emphasis, #9a6700);
  border-radius: 3px;
  background: var(--bgColor-attention-muted, #fff8c5);
  color: var(--fgColor-default, #1f2328);
  font: 800 12px/28px ${SANS};
  text-align: center;
  white-space: nowrap;
}
.forklift-crate.forklift-plus { color: var(--fgColor-success, #1a7f37); }
.forklift-top { translate: 9px 0; }
.forklift-pallet { width: 140px; height: 8px; margin-top: -1px; background: repeating-linear-gradient(90deg, var(--fgColor-severe, #bc4c00) 0 22px, transparent 22px 28px); }
.forklift-tines { width: 150px; height: 4px; border-radius: 0 2px 2px 0; background: var(--fgColor-muted, #59636e); }
.forklift-beep {
  position: absolute;
  right: calc(100% + 4px + var(--n) * 8px);
  bottom: calc(10px + var(--n) * 22px);
  padding: 1px 7px;
  border: 2px solid var(--borderColor-attention-emphasis, #9a6700);
  border-radius: 6px;
  background: var(--bgColor-attention-muted, #fff8c5);
  color: var(--fgColor-attention, #9a6700);
  font: 800 13px/1.3 ${SANS};
  opacity: 0;
  animation: forklift-beep var(--show) both;
  animation-delay: calc(var(--show) * 0.055 * var(--n));
}
@keyframes forklift {
  0% { transform: translateX(-360px); animation-timing-function: ease-out; }
  28%, 34% { transform: translateX(calc(50vw - 80px)); animation-timing-function: ease-in-out; }
  58%, 70% { transform: translateX(calc(50vw - 220px)); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(100vw + 20px)); }
}
@keyframes forklift-rumble { from { translate: 0 0; } to { translate: 0.6px -0.8px; } }
@keyframes forklift-flash {
  0% { opacity: 1; box-shadow: 0 -2px 14px 5px var(--bgColor-attention-emphasis, #9a6700); }
  50%, 100% { opacity: 0.35; box-shadow: none; }
}
@keyframes forklift-raise { 0%, 60% { translate: 0 0; } 67%, 100% { translate: 0 -30px; } }
@keyframes forklift-wobble {
  0%, 26% { rotate: 0deg; }
  30% { rotate: 8deg; }
  32% { rotate: -5deg; }
  34% { rotate: 3deg; }
  36% { rotate: -1deg; }
  39% { rotate: 4deg; }
  42%, 48%, 54% { rotate: 1deg; }
  45%, 51% { rotate: -1deg; }
  59% { rotate: -6deg; }
  61% { rotate: 4deg; }
  64% { rotate: -3deg; }
  68% { rotate: 2deg; }
  73% { rotate: -5deg; }
  77% { rotate: 3deg; }
  81% { rotate: -1deg; }
  85%, 100% { rotate: 0deg; }
}
@keyframes forklift-beep { 0%, 37% { opacity: 0; scale: 0.5; } 39% { opacity: 1; scale: 1.15; } 42% { opacity: 1; scale: 1; } 46%, 100% { opacity: 0; scale: 1; } }
@keyframes forklift-moo { 0% { opacity: 0; } 14% { opacity: 1; } 92% { opacity: 0; } }
`,
  build: (moo) => {
    const rows: [string, string][][] = [
      [["⚠ HEAVY", ""]],
      [["lib/", ""], ["test/", ""]],
      [["+2,847", "forklift-plus"], ["214 files", ""]],
    ];
    const stack = part("forklift-stack");
    for (const [index, row] of rows.entries()) {
      const line = part(index === 0 ? "forklift-row forklift-top" : "forklift-row");
      for (const [label, extra] of row) line.append(part(`forklift-crate ${extra}`.trim(), label));
      stack.append(line);
    }
    const fork = part("forklift-fork");
    fork.append(stack, part("forklift-pallet"), part("forklift-tines"));
    const rig = part("forklift-rig");
    rig.append(art(FORKLIFT, "forklift-truck"), prop("forklift-light"), fork);
    for (let n = 0; n < BEEPS; n++) rig.append(withVars(prop("forklift-beep", "BEEP"), { n: String(n) }));
    return [actor("forklift", bubble(moo), rig)];
  },
};

/** What fills the shopping cart, row by row from the top; the box that tumbles off sits on top of them all. */
const SHOP_ROWS = [[".lock", ".md"], [".json", ".ts", ".css"], [".ts", ".tsx", ".ts", ".yml"], [".svg", ".ts", ".json", ".ts"]];

/** She pushes in a shopping cart heaped with file boxes on a wobbly wheel; it jolts, the top box tumbles off, and she shoves it out ahead of the cart. */
const bigShop: Show = {
  ms: 7500,
  css: `
.bigShop { animation: bigShop var(--show) both; }
.bigShop .moo { margin-bottom: 96px; animation: bigShop-moo var(--show) step-end both; }
.bigShop .eyes .open { animation: blink-open var(--show) step-end both; }
.bigShop .eyes .shut { animation: blink-shut var(--show) step-end both; }
.bigShop-rig { display: flex; align-items: flex-end; }
.bigShop-cart { position: relative; flex: none; width: 170px; height: 84px; transform-origin: 85% 100%; animation: bigShop-jolt var(--show) both; }
.bigShop-basket {
  position: absolute;
  left: 0;
  bottom: 20px;
  box-sizing: border-box;
  width: 170px;
  height: 60px;
  border: 2px solid var(--fgColor-muted, #59636e);
  border-radius: 2px 2px 14px 14px;
  background:
    repeating-linear-gradient(90deg, transparent 0 14px, var(--fgColor-muted, #59636e) 14px 15.5px),
    repeating-linear-gradient(0deg, transparent 0 13px, var(--fgColor-muted, #59636e) 13px 14.5px);
}
.bigShop-handle { position: absolute; left: -24px; bottom: 76px; width: 30px; height: 5px; border-radius: 3px; background: var(--fgColor-default, #1f2328); transform-origin: 100% 50%; rotate: -14deg; }
.bigShop-frame { position: absolute; left: 16px; bottom: 14px; width: 138px; height: 3px; background: var(--fgColor-muted, #59636e); }
.bigShop-wheel { position: absolute; bottom: 0; box-sizing: border-box; width: 16px; height: 16px; border: 3px solid var(--fgColor-default, #1f2328); border-radius: 50%; background: var(--bgColor-default, #ffffff); }
.bigShop-back { left: 22px; }
/* The front wheel swivels from side to side, as a shopping cart's always does. */
.bigShop-wobbly { left: 132px; animation: bigShop-wobble 150ms ease-in-out infinite alternate; }
.bigShop-heap { position: absolute; left: 0; right: 0; bottom: 40px; display: flex; flex-direction: column; align-items: center; transform-origin: 50% 100%; animation: bigShop-sway 700ms ease-in-out infinite alternate; }
.bigShop-row { display: flex; gap: 2px; margin-top: -1px; }
.bigShop-box {
  box-sizing: border-box;
  height: 23px;
  padding: 0 7px;
  border: 1.5px solid var(--borderColor-default, #d1d9e0);
  border-radius: 3px;
  background: var(--bgColor-accent-muted, #ddf4ff);
  color: var(--fgColor-default, #1f2328);
  font: 700 12px/20px var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
}
.bigShop-row .bigShop-box:nth-child(3n + 2) { background: var(--bgColor-attention-muted, #fff8c5); }
.bigShop-row .bigShop-box:nth-child(3n) { background: var(--bgColor-done-muted, #fbefff); }
.bigShop-falls { position: absolute; left: 62px; bottom: 127px; background: var(--bgColor-success-muted, #dafbe1); animation: bigShop-tumble var(--show) both; }
@keyframes bigShop {
  0% { transform: translateX(-340px); animation-timing-function: ease-out; }
  38%, 62% { transform: translateX(calc(50vw - 200px)); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(100vw + 20px)); }
}
@keyframes bigShop-wobble { from { scale: 1 1; translate: -2px 0; } to { scale: 0.45 1; translate: 2px 0; } }
@keyframes bigShop-sway { from { rotate: -1.5deg; } to { rotate: 1.5deg; } }
@keyframes bigShop-jolt { 0%, 36% { rotate: 0deg; } 39% { rotate: -6deg; } 42% { rotate: 2deg; } 45%, 100% { rotate: 0deg; } }
@keyframes bigShop-tumble {
  0%, 38% { translate: 0 0; rotate: 0deg; }
  41% { translate: 34px -30px; rotate: 60deg; }
  44% { translate: 76px -22px; rotate: 160deg; }
  49% { translate: 118px 127px; rotate: 360deg; }
  51% { translate: 118px 117px; rotate: 360deg; }
  53%, 62% { translate: 118px 127px; rotate: 360deg; }
  /* Shoved along the floor ahead of the cart, it scrapes and judders. */
  70%, 80%, 90% { translate: 118px 127px; rotate: 364deg; }
  75%, 85%, 95%, 100% { translate: 118px 127px; rotate: 357deg; }
}
@keyframes bigShop-moo { 0% { opacity: 0; } 12% { opacity: 1; } 90% { opacity: 0; } }
`,
  build: (moo) => {
    const heap = part("bigShop-heap");
    for (const row of SHOP_ROWS) {
      const line = part("bigShop-row");
      for (const label of row) line.append(part("bigShop-box", label));
      heap.append(line);
    }
    const cart = part("bigShop-cart");
    cart.append(
      heap,
      part("bigShop-box bigShop-falls", ".json"),
      part("bigShop-basket"),
      part("bigShop-handle"),
      part("bigShop-frame"),
      prop("bigShop-wheel bigShop-back"),
      prop("bigShop-wheel bigShop-wobbly"),
    );
    const rig = part("bigShop-rig");
    rig.append(cowBody(), cart);
    return [actor("bigShop", bubble(moo), rig)];
  },
};

/** The two loads she wheels across, each heaped with added lines, the second bigger; top line first. */
const BARROW_LOADS = [
  ["+ });", "+ return diff;", "+ const a = b;", "+ import { x } from", "+ export function f()"],
  ["+ }", "+ });", "+ moo();", "+ return more;", "+ const load = 2;", "+ if (heavy) moo();", "+ export default all;", "+ import * as everything"],
];

/** She wheels a barrow heaped with lines of code across, squeaking and bumping, then comes back past with the next, bigger load. */
const wheelbarrow: Show = {
  ms: 9000,
  css: `
.wheelbarrow-trip .moo { margin-bottom: 64px; }
.wheelbarrow-1 { animation: wheelbarrow-one var(--show) linear both; }
.wheelbarrow-1 .moo { animation: wheelbarrow-moo-one var(--show) step-end both; }
.wheelbarrow-2 { animation: wheelbarrow-two var(--show) linear both; }
.wheelbarrow-2 .moo { margin-bottom: 100px; animation: wheelbarrow-moo-two var(--show) step-end both; }
.wheelbarrow-rig { display: flex; align-items: flex-end; }
.wheelbarrow-barrow { position: relative; flex: none; width: 150px; height: 60px; margin-left: 4px; animation: wheelbarrow-bump 1300ms ease-in-out infinite; }
.wheelbarrow-handle { position: absolute; left: -20px; bottom: 40px; width: 42px; height: 4px; border-radius: 2px; background: var(--fgColor-muted, #59636e); transform-origin: 0 50%; rotate: 14deg; }
.wheelbarrow-tray {
  position: absolute;
  left: 8px;
  bottom: 22px;
  display: grid;
  place-items: center;
  width: 136px;
  height: 32px;
  background: var(--bgColor-accent-emphasis, #0969da);
  color: var(--fgColor-onEmphasis, #ffffff);
  font: 700 10px/1 ${SANS};
  clip-path: polygon(0 0, 100% 0, 84% 100%, 12% 100%);
}
.wheelbarrow-leg { position: absolute; left: 30px; bottom: 0; width: 4px; height: 24px; background: var(--fgColor-muted, #59636e); }
.wheelbarrow-wheel {
  position: absolute;
  left: 104px;
  bottom: 0;
  box-sizing: border-box;
  width: 26px;
  height: 26px;
  border: 4px dashed var(--fgColor-default, #1f2328);
  border-radius: 50%;
  background: var(--bgColor-default, #ffffff);
  animation: wheelbarrow-roll 500ms linear infinite;
}
.wheelbarrow-load {
  position: absolute;
  left: 8px;
  bottom: 55px;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 136px;
  color: var(--fgColor-success, #1a7f37);
  font: 700 10px/1.2 var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
  white-space: pre;
  animation: wheelbarrow-bump 1300ms ease-in-out 70ms infinite;
}
.wheelbarrow-squeak { position: absolute; left: 130px; bottom: 24px; color: var(--fgColor-muted, #59636e); font: italic 700 12px/1 ${SANS}; opacity: 0; animation: wheelbarrow-squeak 1000ms ease-out infinite; }
.wheelbarrow-squeak + .wheelbarrow-squeak { left: 116px; bottom: 34px; animation-delay: 500ms; }
@keyframes wheelbarrow-one { 0% { transform: translateX(-340px); } 47%, 100% { transform: translateX(calc(100vw + 20px)); } }
@keyframes wheelbarrow-two { 0%, 50% { transform: translateX(-340px); } 100% { transform: translateX(calc(100vw + 20px)); } }
@keyframes wheelbarrow-roll { to { rotate: 360deg; } }
@keyframes wheelbarrow-bump { 0%, 70%, 100% { translate: 0 0; } 76% { translate: 0 -5px; } 82% { translate: 0 0; } 88% { translate: 0 -2px; } }
@keyframes wheelbarrow-squeak { 0%, 55% { opacity: 0; translate: 0 0; } 62% { opacity: 1; translate: 2px -4px; } 90%, 100% { opacity: 0; translate: 8px -14px; } }
@keyframes wheelbarrow-moo-one { 0% { opacity: 0; } 6% { opacity: 1; } 42% { opacity: 0; } }
@keyframes wheelbarrow-moo-two { 0% { opacity: 0; } 56% { opacity: 1; } 95% { opacity: 0; } }
`,
  build: (moo) =>
    BARROW_LOADS.map((lines, index) => {
      const load = part("wheelbarrow-load");
      for (const line of lines) load.append(el("span", {}, line));
      const barrow = part("wheelbarrow-barrow");
      barrow.append(
        part("wheelbarrow-handle"),
        load,
        part("wheelbarrow-tray", `LOAD ${index + 1} OF 38`),
        part("wheelbarrow-leg"),
        part("wheelbarrow-wheel"),
        prop("wheelbarrow-squeak", "squeak"),
        prop("wheelbarrow-squeak", "squeak"),
      );
      const rig = part("wheelbarrow-rig");
      rig.append(cowBody(), barrow);
      return actor(`wheelbarrow-trip wheelbarrow-${index + 1}`, bubble(moo), rig);
    }),
};

/** The blocks of the tower on her back, from the bottom up, and how far each sits off the one under it. */
const TOWER: [file: string, nudge: number][] = [
  ["package.json", 0],
  ["index.ts", 4],
  ["types.d.ts", -5],
  ["utils.ts", 3],
  ["README.md", -4],
  ["api.ts", 6],
  ["styles.css", -4],
  ["bun.lock", 2],
  ["config.ts", -3],
];

/** The colours the tower's blocks take in turn. */
const TOWER_TINTS = [
  "var(--bgColor-accent-muted, #ddf4ff)",
  "var(--bgColor-attention-muted, #fff8c5)",
  "var(--bgColor-success-muted, #dafbe1)",
  "var(--bgColor-done-muted, #fbefff)",
];

/** She tiptoes in with a tall tower of file blocks on her back; it sways wider and wider while she scurries under it, eyes shut, until it just about settles and she tiptoes off. */
const blockTower: Show = {
  ms: 8500,
  css: `
.blockTower { animation: blockTower var(--show) both; }
.blockTower .moo { position: absolute; left: 156px; bottom: 74px; margin: 0; animation: blockTower-moo var(--show) step-end both; }
.blockTower .cow { animation-duration: 600ms; }
.blockTower .eyes .open { animation: blockTower-peek var(--show) step-end both; }
.blockTower .eyes .shut { animation: blockTower-squeeze var(--show) step-end both; }
.blockTower-tower { position: absolute; left: 60px; bottom: 67px; width: 0; }
/* Each block stands on the one below and leans with it, so the whole tower bends as it sways. */
.blockTower-block {
  position: absolute;
  left: 0;
  bottom: 0;
  box-sizing: border-box;
  height: 22px;
  padding: 0 8px;
  border: 1.5px solid var(--borderColor-default, #d1d9e0);
  border-radius: 3px;
  background: var(--tint);
  color: var(--fgColor-default, #1f2328);
  font: 700 11px/19px var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
  white-space: nowrap;
  translate: -50% 0;
  transform-origin: 50% 100%;
  animation: blockTower-sway var(--show) both;
}
.blockTower-block .blockTower-block { left: calc(50% + var(--nudge)); bottom: calc(100% - 1px); }
.blockTower-gasp { position: absolute; left: 140px; bottom: 64px; color: var(--fgColor-danger, #d1242f); font: 900 22px/1 ${SANS}; opacity: 0; animation: blockTower-gasp var(--show) both; }
@keyframes blockTower {
  0% { transform: translateX(-260px); animation-timing-function: ease-out; }
  28%, 40% { transform: translateX(calc(50vw - 75px)); }
  45% { transform: translateX(calc(50vw - 100px)); }
  51% { transform: translateX(calc(50vw - 40px)); }
  56% { transform: translateX(calc(50vw - 88px)); }
  60% { transform: translateX(calc(50vw - 70px)); }
  64%, 70% { transform: translateX(calc(50vw - 75px)); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(100vw + 40px)); }
}
@keyframes blockTower-sway {
  0% { rotate: 0deg; }
  8%, 24% { rotate: 1deg; }
  16% { rotate: -1deg; }
  30% { rotate: -1.5deg; }
  36% { rotate: 2.5deg; }
  42% { rotate: -4deg; }
  48% { rotate: 6deg; }
  54% { rotate: -4.5deg; }
  59% { rotate: 3deg; }
  63% { rotate: -1.5deg; }
  67% { rotate: 0.8deg; }
  70% { rotate: 0deg; }
  76%, 88% { rotate: 1deg; }
  82%, 94% { rotate: -1deg; }
  100% { rotate: 0deg; }
}
@keyframes blockTower-peek { 0% { opacity: 1; } 43% { opacity: 0; } 55% { opacity: 1; } }
@keyframes blockTower-squeeze { 0% { opacity: 0; } 43% { opacity: 1; } 55% { opacity: 0; } }
@keyframes blockTower-gasp { 0%, 46% { opacity: 0; scale: 0.4; } 48% { opacity: 1; scale: 1.2; } 50%, 55% { opacity: 1; scale: 1; } 58%, 100% { opacity: 0; scale: 1; } }
@keyframes blockTower-moo { 0% { opacity: 0; } 8% { opacity: 1; } 92% { opacity: 0; } }
`,
  build: (moo) => {
    const tower = part("blockTower-tower");
    let under: HTMLElement = tower;
    for (const [index, [file, nudge]] of TOWER.entries()) {
      const block = withVars(part("blockTower-block", file), { nudge: `${nudge}px`, tint: TOWER_TINTS[index % TOWER_TINTS.length] ?? "" });
      under.append(block);
      under = block;
    }
    return [actor("blockTower", bubble(moo), cowWith(tower), prop("blockTower-gasp", "!!"))];
  },
};

/** She guides a grand piano lowered on a rope from above; it sways and creaks, lands with a plonk and a few notes, the rope reels up, and she pushes it off. */
const piano: Show = {
  ms: 9000,
  css: `
.piano { animation: piano var(--show) both; }
.piano .moo { animation: piano-moo var(--show) step-end both; }
.piano .body { transform-origin: 50% 100%; animation: piano-lean var(--show) both; }
.piano-load { animation: piano-load var(--show) both; }
.piano-drop { position: relative; width: 240px; height: 140px; transform-origin: 50% -50vh; animation: piano-drop var(--show) both, piano-sway var(--show) both; }
.piano-leg { position: absolute; bottom: 0; width: 9px; height: 58px; background: var(--fgColor-default, #1f2328); clip-path: polygon(0 0, 100% 0, 75% 100%, 25% 100%); left: 14px; }
.piano-leg + .piano-leg { left: 120px; }
.piano-leg + .piano-leg + .piano-leg { left: 212px; }
.piano-case { position: absolute; left: 0; bottom: 54px; width: 240px; height: 38px; border-radius: 6px 60px 30px 6px; background: var(--fgColor-default, #1f2328); }
.piano-keys {
  position: absolute;
  left: 8px;
  bottom: 58px;
  box-sizing: border-box;
  width: 112px;
  height: 17px;
  border: 1.5px solid var(--fgColor-default, #1f2328);
  background: repeating-linear-gradient(90deg, var(--bgColor-default, #ffffff) 0 8px, var(--fgColor-default, #1f2328) 8px 9.5px);
}
/* The black keys, in twos and threes, over the top half of the white ones. */
.piano-keys::after {
  content: "";
  position: absolute;
  inset: 0 0 50% 0;
  background: repeating-linear-gradient(90deg, transparent 0 6px, var(--fgColor-default, #1f2328) 6px 11px, transparent 11px 15.5px, var(--fgColor-default, #1f2328) 15.5px 20.5px, transparent 20.5px 33px, var(--fgColor-default, #1f2328) 33px 38px, transparent 38px 42.5px, var(--fgColor-default, #1f2328) 42.5px 47.5px, transparent 47.5px 52px, var(--fgColor-default, #1f2328) 52px 57px, transparent 57px 66.5px);
}
.piano-lid { position: absolute; left: 34px; bottom: 90px; width: 196px; height: 6px; border-radius: 3px; background: var(--fgColor-default, #1f2328); transform-origin: 0 100%; rotate: -15deg; }
.piano-stick { position: absolute; left: 188px; bottom: 90px; width: 3px; height: 40px; background: var(--fgColor-muted, #59636e); }
.piano-tag { position: absolute; left: 140px; bottom: 34px; padding: 2px 6px; border-radius: 4px; background: var(--bgColor-success-emphasis, #1f883d); color: var(--fgColor-onEmphasis, #ffffff); font: 800 11px/1.3 ${SANS}; white-space: nowrap; rotate: 6deg; }
/* The sling under the piano and the rope it hangs on, up past the top of the window. */
.piano-cable { position: absolute; left: 0; bottom: 90px; width: 240px; height: 72px; animation: piano-reel var(--show) both; }
.piano-strap { position: absolute; bottom: 0; width: 123px; height: 2px; background: var(--fgColor-muted, #59636e); }
.piano-strap:first-child { left: 20px; transform-origin: 0 50%; rotate: -35.8deg; }
.piano-strap:nth-child(2) { left: 97px; transform-origin: 100% 50%; rotate: 35.8deg; }
.piano-rope { position: absolute; left: 119px; bottom: 70px; height: 100vh; border-left: 3px solid var(--fgColor-muted, #59636e); }
.piano-hook { position: absolute; left: 113px; bottom: 64px; box-sizing: border-box; width: 14px; height: 14px; border: 3px solid var(--fgColor-muted, #59636e); border-radius: 50%; }
.piano-creak { position: absolute; left: 132px; bottom: 120px; color: var(--fgColor-muted, #59636e); font: italic 700 12px/1 ${SANS}; opacity: 0; animation: piano-creak var(--show) step-end both; }
.piano-plonk { position: absolute; left: -24px; bottom: 150px; color: var(--fgColor-default, #1f2328); font: 900 26px/1 ${SANS}; letter-spacing: 1px; opacity: 0; animation: piano-plonk var(--show) both; }
.piano-note { position: absolute; left: 30px; bottom: 80px; font-size: 20px; opacity: 0; animation: piano-note var(--show) both; }
.piano-note + .piano-note { left: 70px; animation-delay: calc(var(--show) * 0.025); }
.piano-note + .piano-note + .piano-note { left: 104px; animation-delay: calc(var(--show) * 0.05); }
@keyframes piano {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  20%, 26% { transform: translateX(calc(50vw - 300px)); }
  31% { transform: translateX(calc(50vw - 280px)); }
  37% { transform: translateX(calc(50vw - 310px)); }
  43% { transform: translateX(calc(50vw - 288px)); }
  49% { transform: translateX(calc(50vw - 304px)); }
  55%, 60% { transform: translateX(calc(50vw - 300px)); animation-timing-function: ease-in-out; }
  66%, 68% { transform: translateX(calc(50vw - 246px)); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(100vw + 104px)); }
}
@keyframes piano-load {
  0%, 68% { transform: translateX(calc(50vw - 90px)); animation-timing-function: ease-in; }
  100% { transform: translateX(calc(100vw + 260px)); }
}
@keyframes piano-lean { 0%, 64% { rotate: 0deg; } 68%, 96% { rotate: 4deg; } 100% { rotate: 0deg; } }
@keyframes piano-drop {
  0%, 4% { translate: 0 calc(-100vh - 20px); animation-timing-function: ease-out; }
  18% { translate: 0 -60vh; }
  20% { translate: 0 -64vh; }
  23% { translate: 0 -61vh; animation-timing-function: ease-in-out; }
  34% { translate: 0 -32vh; }
  36% { translate: 0 -35vh; }
  39% { translate: 0 -33vh; animation-timing-function: ease-in-out; }
  50% { translate: 0 -9vh; animation-timing-function: linear; }
  57% { translate: 0 -6px; animation-timing-function: ease-in; }
  58% { translate: 0 0; }
  59.5% { translate: 0 -7px; }
  61%, 100% { translate: 0 0; }
}
@keyframes piano-sway {
  0%, 4% { rotate: 0deg; }
  10% { rotate: 2deg; }
  16% { rotate: -2deg; }
  22% { rotate: 2.5deg; }
  28% { rotate: -2deg; }
  34% { rotate: 1.5deg; }
  40% { rotate: -1.5deg; }
  46% { rotate: 1deg; }
  52% { rotate: -0.5deg; }
  57%, 100% { rotate: 0deg; }
}
@keyframes piano-reel { 0%, 61% { translate: 0 0; } 72%, 100% { translate: 0 -100vh; } }
@keyframes piano-creak { 0% { opacity: 0; } 11% { opacity: 1; } 15% { opacity: 0; } 23% { opacity: 1; } 27% { opacity: 0; } 35% { opacity: 1; } 39% { opacity: 0; } }
@keyframes piano-plonk { 0%, 57.5% { opacity: 0; scale: 0.4; } 59% { opacity: 1; scale: 1.25; } 61%, 68% { opacity: 1; scale: 1; } 73%, 100% { opacity: 0; scale: 1; } }
@keyframes piano-note { 0%, 58% { opacity: 0; translate: 0 0; } 60% { opacity: 1; translate: 0 -6px; } 76% { opacity: 1; translate: 12px -70px; } 80%, 100% { opacity: 0; translate: 14px -84px; } }
@keyframes piano-moo { 0% { opacity: 0; } 16% { opacity: 1; } 92% { opacity: 0; } }
`,
  build: (moo) => {
    const cable = part("piano-cable");
    cable.append(part("piano-strap"), part("piano-strap"), part("piano-rope"), part("piano-hook"));
    const drop = part("piano-drop");
    drop.append(
      cable,
      part("piano-lid"),
      part("piano-stick"),
      part("piano-leg"),
      part("piano-leg"),
      part("piano-leg"),
      part("piano-case"),
      part("piano-keys"),
      part("piano-tag", "+2,847 · FRAGILE"),
      prop("piano-creak", "creak…"),
      prop("piano-plonk", "PLONK"),
      prop("piano-note", "🎵"),
      prop("piano-note", "🎶"),
      prop("piano-note", "🎵"),
    );
    return [actor("piano-load", drop), actor("piano", bubble(moo), cowBody())];
  },
};

/** The shows by the cow's name. */
export const HAUL_SHOWS = {
  fridge,
  deadlift,
  packMule,
  forklift,
  bigShop,
  wheelbarrow,
  blockTower,
  piano,
};
