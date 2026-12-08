import { el } from "./dom";
import { actor, bubble, cowBody, cowHead, cowWith, prop, SANS, type Show, svg } from "./cow-parts";

/**
 * The shows of the cows that celebrate an approval, one of them picked at random by its rarity each time a reviewer
 * approves the pull request. The mythic one, the Milky Way, lives in its own module.
 */

/** The monospace font GitHub uses. */
const MONO = "var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace)";

/** GitHub's colours for text, muted text, the page and its borders, with their light defaults. */
const FG = "var(--fgColor-default, #1f2328)";
const MUTED = "var(--fgColor-muted, #59636e)";
const BG = "var(--bgColor-default, #ffffff)";
const LINE = "var(--borderColor-default, #d1d9e0)";
const SHADOW = "var(--shadow-floating-small, 0 1px 3px rgba(31, 35, 40, 0.12))";

/**
 * @param selector The actor that is a hay bale.
 * @returns Its styles: straw, two strings of twine, and whatever it holds in the middle, above the twine.
 */
function hay(selector: string): string {
  return `
${selector} {
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  background: repeating-linear-gradient(100deg, #ecc85f 0 5px, #d8a93f 5px 8px, #f3d784 8px 13px);
  box-shadow: inset 0 -7px 0 rgba(90, 50, 0, 0.18), inset 0 0 0 2px #b8862a;
}
${selector}::before, ${selector}::after { content: ""; position: absolute; top: 0; bottom: 0; left: 26%; width: 5px; background: #8a5a1a; }
${selector}::after { left: auto; right: 26%; }
${selector} > * { position: relative; z-index: 1; }`;
}

/** @param body A cow, as {@link cowBody} draws her. @param glyph Her eyes, shut. @returns Her, her shut eyes drawn so. */
function shutEyes(body: HTMLElement, glyph: string): HTMLElement {
  const shut = body.querySelector(".shut");
  if (shut) shut.textContent = glyph;
  return body;
}

/**
 * @param body A cow, as {@link cowBody} draws her.
 * @param jaw What to draw in place of her muzzle, the (__) under her eyes.
 * @returns Her, with it, so a show can move her muzzle on its own.
 */
function withJaw(body: HTMLElement, jaw: HTMLElement): HTMLElement {
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    const at = text.data.indexOf("(__)");
    if (at === -1) continue;
    const rest = text.splitText(at);
    rest.data = rest.data.slice("(__)".length);
    rest.before(jaw);
    break;
  }
  return body;
}

/**
 * @param index Which of many things.
 * @param salt Which of its numbers.
 * @returns A number in [0, 1) that looks random but is the same every time, so a show looks the same every time.
 */
function scatter(index: number, salt: number): number {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43_758.5453;
  return x - Math.floor(x);
}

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

/**
 * Branding iron: a farmer cow walks up to a hay bale and presses a glowing iron to it. The smoke clears on APPROVED
 * burnt into the straw; she says her line and walks back the way she came.
 */
const brandingIron: Show = {
  ms: 7500,
  css: `
${hay(".brandingIron-bale")}
.brandingIron-bale { left: calc(50vw + 10px); width: 180px; height: 74px; animation: brandingIron-bale var(--show) both; }
.brandingIron-mark { font: 900 22px/1 ${SANS}; letter-spacing: 0.06em; rotate: -4deg; animation: brandingIron-mark var(--show) both; }
.brandingIron { animation: brandingIron var(--show) both; }
.brandingIron .body { animation: brandingIron-turn var(--show) step-end both; }
.brandingIron .moo { animation: brandingIron-moo var(--show) step-end both; }
.brandingIron-iron { position: absolute; left: 136px; top: 40px; font: 700 13px/1 ${MONO}; color: #6e7781; white-space: nowrap; }
.brandingIron-iron b { animation: brandingIron-hot var(--show) both; }
.brandingIron-smoke { left: calc(50vw + 14px); bottom: 64px; width: 70px; height: 40px; }
.brandingIron-smoke i {
  position: absolute;
  bottom: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(150, 150, 150, 0.75), rgba(150, 150, 150, 0) 70%);
  opacity: 0;
  animation: brandingIron-puff 1.8s ease-out both;
  animation-delay: calc(var(--show) * 0.35 + var(--d));
}
@keyframes brandingIron {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  28% { transform: translateX(calc(50vw - 200px)); }
  33% { transform: translateX(calc(50vw - 186px)); }
  38%, 72% { transform: translateX(calc(50vw - 200px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes brandingIron-turn { 0% { scale: 1 1; } 74% { scale: -1 1; } }
@keyframes brandingIron-moo { 0% { opacity: 0; } 42% { opacity: 1; } 72% { opacity: 0; } }
@keyframes brandingIron-hot {
  0%, 50% { color: #ff6a00; text-shadow: 0 0 8px #ff8c1a; }
  72%, 100% { color: #6e7781; text-shadow: none; }
}
@keyframes brandingIron-bale {
  0%, 4% { opacity: 0; translate: 0 20px; }
  12%, 90% { opacity: 1; translate: 0 0; }
  100% { opacity: 0; translate: 0 0; }
}
@keyframes brandingIron-mark {
  0%, 33% { opacity: 0; color: #ff7a00; text-shadow: 0 0 12px #ffb347; }
  35% { opacity: 1; color: #ff7a00; text-shadow: 0 0 14px #ffb347; }
  58%, 100% { opacity: 1; color: #5a2a0a; text-shadow: none; }
}
@keyframes brandingIron-puff {
  0% { opacity: 0; translate: 0 0; scale: 0.4; }
  20% { opacity: 1; }
  100% { opacity: 0; translate: var(--x) -80px; scale: 2.2; }
}
`,
  build: (moo) => {
    const iron = prop("brandingIron-iron", "━━━");
    iron.append(el("b", {}, "▮"));
    const puffs: [delay: number, x: number, left: number][] = [
      [0, -14, 0],
      [200, 8, 20],
      [400, -4, 40],
    ];
    return [
      actor("brandingIron-bale", el("b", { class: "brandingIron-mark" }, "APPROVED")),
      actor("brandingIron-smoke", ...puffs.map(([delay, x, left]) => el("i", { style: `--d: ${delay}ms; --x: ${x}px; left: ${left}px` }))),
      actor("brandingIron", bubble(moo), cowWith(iron)),
    ];
  },
};

/** More cowbell: two cows trot in from either side and clonk the bells round their necks together. */
const cowbell: Show = {
  ms: 7000,
  css: `
.cowbell-left { animation: cowbell-left var(--show) both; }
.cowbell-right { animation: cowbell-right var(--show) both; }
.cowbell-right .body { scale: -1 1; }
/* Each wears a cowbell of her own, so the gold one she may have earned stays out of the way. */
.cowbell-left .bell, .cowbell-right .bell { visibility: hidden; }
.cowbell-left .moo { animation: cowbell-moo var(--show) step-end both; }
.cowbell-bell { position: absolute; left: 102px; top: 52px; font-size: 17px; transform-origin: 50% 0; animation: cowbell-swing var(--show) both; }
.cowbell-clonk { left: calc(50vw - 52px); bottom: 132px; font: 900 28px/1 ${SANS}; color: var(--fgColor-attention, #9a6700); animation: cowbell-clonk var(--show) both; }
.cowbell-notes {
  left: calc(50vw - 10px);
  bottom: 160px;
  font: 700 20px/1 ${SANS};
  color: var(--fgColor-attention, #9a6700);
  animation: cowbell-notes var(--show) both;
}
@keyframes cowbell-left {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  28% { transform: translateX(calc(50vw - 150px)); animation-timing-function: ease-in; }
  33% { transform: translateX(calc(50vw - 120px)); }
  38%, 76% { transform: translateX(calc(50vw - 150px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes cowbell-right {
  0% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  28% { transform: translateX(calc(50vw + 10px)); animation-timing-function: ease-in; }
  33% { transform: translateX(calc(50vw - 20px)); }
  38%, 76% { transform: translateX(calc(50vw + 10px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes cowbell-swing {
  0%, 32% { rotate: 0deg; }
  35% { rotate: -38deg; }
  39% { rotate: 30deg; }
  43% { rotate: -20deg; }
  47% { rotate: 12deg; }
  51% { rotate: -6deg; }
  55%, 100% { rotate: 0deg; }
}
@keyframes cowbell-clonk {
  0%, 32% { opacity: 0; scale: 0.3; rotate: 0deg; }
  35% { opacity: 1; scale: 1.35; rotate: -8deg; }
  40%, 60% { opacity: 1; scale: 1; rotate: -4deg; }
  66%, 100% { opacity: 0; scale: 1; }
}
@keyframes cowbell-notes {
  0%, 34% { opacity: 0; translate: 0 0; }
  38% { opacity: 1; translate: 0 0; }
  54% { opacity: 1; translate: -20px -50px; }
  62%, 100% { opacity: 0; translate: -30px -80px; }
}
@keyframes cowbell-moo { 0% { opacity: 0; } 42% { opacity: 1; } 74% { opacity: 0; } }
`,
  build: (moo) => [
    actor("cowbell-left", bubble(moo), cowWith(prop("cowbell-bell", "🔔"))),
    actor("cowbell-right", cowWith(prop("cowbell-bell", "🔔"))),
    actor("cowbell-clonk", el("span", {}, "CLONK!")),
    actor("cowbell-notes", el("span", {}, "♪ ♫ ♪")),
  ],
};

/**
 * Happy cud: she stops in the middle and chews her cud, eyes shut with pleasure, her jaw grinding from side to side with
 * a blade of grass bobbing along. Hearts float up; she slurps the grass in, gulps, and walks off.
 */
const cud: Show = {
  ms: 7000,
  css: `
.cud { animation: cud var(--show) both; }
.cud .body { transform-origin: 50% 100%; animation: cud-gulp var(--show) both; }
.cud .moo { animation: cud-moo var(--show) step-end both; }
.cud .eyes .open { animation: cud-open var(--show) step-end both; }
.cud .eyes .shut { animation: cud-shut var(--show) step-end both; }
.cud-jaw { display: inline-block; position: relative; transform-origin: 50% 0; animation: cud-chew 440ms ease-in-out infinite; }
.cud-grass {
  position: absolute;
  right: -9px;
  top: 7px;
  width: 2px;
  height: 15px;
  border-radius: 2px;
  background: #2da44e;
  transform-origin: 50% 0;
  rotate: -58deg;
  animation: cud-grass var(--show) both;
}
.cud-grass + .cud-grass { right: -5px; top: 9px; height: 11px; rotate: -40deg; background: #1a7f37; }
.cud-heart {
  position: absolute;
  left: 104px;
  top: -6px;
  color: var(--fgColor-danger, #d1242f);
  font: 16px/1 ${SANS};
  opacity: 0;
  animation: cud-heart 1.7s ease-out both;
  animation-delay: calc(var(--show) * var(--at));
}
@keyframes cud {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  22%, 78% { transform: translateX(calc(50vw - 70px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes cud-chew {
  0%, 100% { translate: -2px 0; rotate: -5deg; }
  25% { translate: 0 1.5px; rotate: 0deg; }
  50% { translate: 2px 0; rotate: 5deg; }
  75% { translate: 0 0.5px; rotate: 0deg; }
}
@keyframes cud-grass {
  0%, 62% { opacity: 1; scale: 1 1; translate: 0 0; }
  68% { opacity: 1; scale: 1 0.3; translate: -5px 0; }
  70%, 100% { opacity: 0; scale: 1 0; }
}
@keyframes cud-open { 0% { opacity: 1; } 26% { opacity: 0; } 70% { opacity: 1; } }
@keyframes cud-shut { 0% { opacity: 0; } 26% { opacity: 1; } 70% { opacity: 0; } }
@keyframes cud-heart {
  0% { opacity: 0; translate: 0 0; scale: 0.5; }
  20% { opacity: 1; scale: 1.1; }
  100% { opacity: 0; translate: 10px -60px; scale: 0.9; }
}
@keyframes cud-gulp {
  0%, 70%, 76%, 100% { scale: 1 1; }
  72% { scale: 1 1.1; }
  74% { scale: 1.06 0.94; }
}
@keyframes cud-moo { 0% { opacity: 0; } 44% { opacity: 1; } 76% { opacity: 0; } }
`,
  build: (moo) => {
    const jaw = el("span", { class: "cud-jaw" }, "(__)");
    jaw.append(el("i", { class: "cud-grass" }), el("i", { class: "cud-grass" }));
    const body = withJaw(shutEyes(cowBody(), "^^"), jaw);
    body.append(...[0.26, 0.42, 0.58].map((at) => el("span", { class: "cud-heart", style: `--at: ${at}` }, "♥")));
    return [actor("cud", bubble(moo), body)];
  },
};

/** Dark, pale and plain straw. */
const STRAW_COLOURS = ["#c98a1a", "#f3d784", "#e3b94f"] as const;

/** The straw a burst bale throws: where each piece flies, how far it spins, and its colour. */
const STRAW = Array.from({ length: 32 }, (_, index) => {
  const angle = -Math.PI * (0.08 + 0.84 * scatter(index, 1));
  const reach = 70 + scatter(index, 2) * 120;
  const colour = STRAW_COLOURS[index % 5 === 0 ? 0 : (index % 3 === 0 ? 1 : 2)];
  return `--x: ${Math.round(Math.cos(angle) * reach)}px; --y: ${Math.round(Math.sin(angle) * reach)}px; --r: ${Math.round(scatter(index, 3) * 720 - 360)}deg; --c: ${colour}`;
});

/** Hay confetti: she charges a hay bale and headbutts it, and it bursts into straw that rains down. A little dizzy, she says her line. */
const hayConfetti: Show = {
  ms: 6500,
  css: `
${hay(".hayConfetti-bale")}
.hayConfetti-bale { left: calc(50vw + 10px); width: 120px; height: 64px; animation: hayConfetti-bale var(--show) both; }
.hayConfetti-burst { left: calc(50vw + 70px); bottom: 48px; width: 0; height: 0; }
.hayConfetti-burst i {
  position: absolute;
  width: 3px;
  height: 15px;
  border-radius: 2px;
  background: var(--c);
  opacity: 0;
  animation: hayConfetti-fly 2.6s both;
  animation-delay: calc(var(--show) * 0.36);
}
.hayConfetti { animation: hayConfetti var(--show) both; }
.hayConfetti .body { transform-origin: 50% 100%; animation: hayConfetti-lean var(--show) both; }
.hayConfetti .moo { animation: hayConfetti-moo var(--show) step-end both; }
.hayConfetti-dizzy {
  position: absolute;
  left: 88px;
  top: -18px;
  color: var(--fgColor-attention, #9a6700);
  font: 13px/1 ${SANS};
  white-space: nowrap;
  opacity: 0;
  animation: hayConfetti-dizzy var(--show) both;
}
@keyframes hayConfetti-bale { 0%, 4% { opacity: 0; } 10%, 35% { opacity: 1; scale: 1; } 37%, 100% { opacity: 0; scale: 1.2; } }
@keyframes hayConfetti-fly {
  0% { opacity: 0; translate: 0 0; rotate: 0deg; animation-timing-function: cubic-bezier(0.1, 0.7, 0.3, 1); }
  2% { opacity: 1; }
  40% { translate: var(--x) var(--y); rotate: var(--r); animation-timing-function: ease-in; }
  90% { opacity: 1; }
  100% { opacity: 0; translate: calc(var(--x) * 1.3) 30px; rotate: calc(var(--r) * 2); }
}
@keyframes hayConfetti {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  25% { transform: translateX(calc(50vw - 160px)); }
  31% { transform: translateX(calc(50vw - 196px)); animation-timing-function: ease-in; }
  36% { transform: translateX(calc(50vw - 126px)); }
  40%, 76% { transform: translateX(calc(50vw - 140px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes hayConfetti-lean { 0%, 26% { rotate: 0deg; } 31% { rotate: -5deg; } 36% { rotate: 6deg; } 40%, 100% { rotate: 0deg; } }
@keyframes hayConfetti-dizzy {
  0%, 38% { opacity: 0; rotate: 0deg; }
  42% { opacity: 1; rotate: -8deg; }
  52% { rotate: 8deg; }
  62% { opacity: 1; rotate: -8deg; }
  68%, 100% { opacity: 0; }
}
@keyframes hayConfetti-moo { 0% { opacity: 0; } 42% { opacity: 1; } 74% { opacity: 0; } }
`,
  build: (moo) => [
    actor("hayConfetti-bale"),
    actor("hayConfetti-burst", ...STRAW.map((style) => el("i", { style }))),
    actor("hayConfetti", bubble(moo), cowWith(prop("hayConfetti-dizzy", "✦ ✧ ✦"))),
  ],
};

/** Where the milk splashes when the glasses clink. */
const SPLASH: [x: number, y: number][] = [
  [-40, -50],
  [-20, -72],
  [0, -84],
  [20, -66],
  [40, -48],
  [8, -58],
];

/** Milk toast: two cows meet in the middle and clink glasses of milk, drink, and walk off with milk moustaches. */
const milkToast: Show = {
  ms: 7500,
  css: `
.milkToast-left { animation: milkToast-left var(--show) both; }
.milkToast-right { animation: milkToast-right var(--show) both; }
.milkToast-right .body { scale: -1 1; }
.milkToast-left .moo { animation: milkToast-moo var(--show) step-end both; }
.milkToast-glass { position: absolute; left: 132px; top: 4px; font-size: 22px; transform-origin: 30% 90%; animation: milkToast-tilt var(--show) both; }
.milkToast-stache {
  position: absolute;
  left: 100px;
  top: 47px;
  width: 28px;
  height: 6px;
  border-radius: 4px;
  background: #ffffff;
  box-shadow: 0 0 0 1px #b6c2cf;
  opacity: 0;
  animation: milkToast-stache var(--show) step-end both;
}
.milkToast-clink { left: calc(50vw - 24px); bottom: 146px; font: italic 700 16px/1 ${SANS}; color: ${MUTED}; animation: milkToast-clink var(--show) both; }
.milkToast-splash { left: 50vw; bottom: 110px; width: 0; height: 0; }
.milkToast-splash i {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 0 0 1px #b6c2cf;
  opacity: 0;
  animation: milkToast-drop 1.3s both;
  animation-delay: calc(var(--show) * 0.33);
}
@keyframes milkToast-left {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  28% { transform: translateX(calc(50vw - 170px)); animation-timing-function: ease-in; }
  33% { transform: translateX(calc(50vw - 150px)); }
  38%, 76% { transform: translateX(calc(50vw - 170px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-left)); }
}
@keyframes milkToast-right {
  0% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  28% { transform: translateX(calc(50vw + 30px)); animation-timing-function: ease-in; }
  33% { transform: translateX(calc(50vw + 10px)); }
  38%, 76% { transform: translateX(calc(50vw + 30px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes milkToast-tilt {
  0%, 28% { rotate: 0deg; translate: 0 0; }
  33% { rotate: 24deg; }
  38%, 48% { rotate: 0deg; translate: 0 0; }
  52% { rotate: -50deg; translate: -6px 10px; }
  58%, 100% { rotate: 0deg; translate: 0 0; }
}
@keyframes milkToast-stache { 0% { opacity: 0; } 56% { opacity: 1; } }
@keyframes milkToast-clink {
  0%, 32% { opacity: 0; scale: 0.3; }
  35% { opacity: 1; scale: 1.35; }
  40%, 56% { opacity: 1; scale: 1; }
  62%, 100% { opacity: 0; scale: 1; }
}
@keyframes milkToast-drop {
  0% { opacity: 1; translate: 0 0; animation-timing-function: ease-out; }
  45% { opacity: 1; translate: var(--x) var(--y); animation-timing-function: ease-in; }
  100% { opacity: 0; translate: calc(var(--x) * 1.4) 50px; }
}
@keyframes milkToast-moo { 0% { opacity: 0; } 60% { opacity: 1; } 80% { opacity: 0; } }
`,
  build: (moo) => [
    actor("milkToast-left", bubble(moo), cowWith(prop("milkToast-glass", "🥛"), prop("milkToast-stache"))),
    actor("milkToast-right", cowWith(prop("milkToast-glass", "🥛"), prop("milkToast-stache"))),
    actor("milkToast-clink", el("span", {}, "clink!")),
    actor("milkToast-splash", ...SPLASH.map(([x, y]) => el("i", { style: `--x: ${x}px; --y: ${y}px` }))),
  ],
};

/** What the inspector ticks off, and when, as a share of the show. */
const INSPECTION: [item: string, at: number][] = [
  ["Udder", 0.44],
  ["Moo", 0.5],
  ["Spots", 0.56],
];

/**
 * Udderly approved: a dairy inspector in a cap trots in, looks her over with a magnifying glass from udder to head,
 * ticks off a clipboard, stamps it GRADE A and gives her verdict.
 */
const inspector: Show = {
  ms: 8000,
  css: `
.inspector-cow { animation: inspector-cow var(--show) both; }
.inspector { animation: inspector var(--show) both; }
.inspector .body { scale: -1 1; }
.inspector .moo { animation: inspector-moo var(--show) step-end both; }
.inspector-board { position: absolute; left: 134px; top: 24px; font-size: 22px; }
.inspector-cap { position: absolute; left: 98px; top: -20px; font-size: 22px; }
.inspector-glass { font-size: 30px; animation: inspector-glass var(--show) both; }
.inspector-list {
  left: calc(50vw + 30px);
  bottom: 136px;
  min-width: 132px;
  padding: 8px 12px 10px;
  border: 1px solid ${LINE};
  border-radius: 8px;
  background: ${BG};
  color: ${FG};
  font: 13px/1.6 ${SANS};
  box-shadow: ${SHADOW};
  animation: inspector-list var(--show) both;
}
.inspector-title { font-weight: 700; font-size: 12px; color: ${MUTED}; }
.inspector-row { display: flex; gap: 8px; align-items: center; }
.inspector-box { position: relative; font-size: 15px; }
.inspector-tick {
  position: absolute;
  left: 1px;
  top: -3px;
  color: var(--fgColor-success, #1a7f37);
  font-size: 17px;
  opacity: 0;
  animation: inspector-tick 350ms ease-out both;
  animation-delay: calc(var(--show) * var(--at));
}
.inspector-stamp {
  position: absolute;
  right: -26px;
  bottom: -14px;
  padding: 0 6px;
  border: 3px solid var(--fgColor-danger, #d1242f);
  border-radius: 6px;
  color: var(--fgColor-danger, #d1242f);
  font: 900 15px/1.5 ${SANS};
  rotate: -12deg;
  opacity: 0;
  animation: inspector-stamp 400ms ease-in both;
  animation-delay: calc(var(--show) * 0.6);
}
@keyframes inspector-cow {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  18%, 82% { transform: translateX(calc(50vw - 220px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes inspector {
  0%, 6% { transform: translateX(var(--offstage-right)); animation-timing-function: ease-out; }
  24%, 78% { transform: translateX(calc(50vw + 10px)); animation-timing-function: ease-in; }
  94%, 100% { transform: translateX(var(--offstage-right)); }
}
@keyframes inspector-glass {
  0%, 24% { opacity: 0; transform: translate(calc(50vw - 190px), -14px); }
  27% { opacity: 1; transform: translate(calc(50vw - 190px), -14px); }
  32% { transform: translate(calc(50vw - 172px), -8px); }
  37% { transform: translate(calc(50vw - 190px), -16px); }
  43% { transform: translate(calc(50vw - 150px), -40px); }
  49% { opacity: 1; transform: translate(calc(50vw - 116px), -64px); }
  54%, 100% { opacity: 0; transform: translate(calc(50vw - 116px), -64px); }
}
@keyframes inspector-list {
  0%, 26% { opacity: 0; translate: 0 10px; }
  30%, 80% { opacity: 1; translate: 0 0; }
  84%, 100% { opacity: 0; translate: 0 0; }
}
@keyframes inspector-tick { from { opacity: 0; scale: 1.8; } to { opacity: 1; scale: 1; } }
@keyframes inspector-stamp { from { opacity: 0; scale: 2.4; } to { opacity: 0.95; scale: 1; } }
@keyframes inspector-moo { 0% { opacity: 0; } 62% { opacity: 1; } 80% { opacity: 0; } }
`,
  build: (moo) => {
    const list = actor("inspector-list", el("b", { class: "inspector-title" }, "Inspection"));
    for (const [item, at] of INSPECTION) {
      const box = el("span", { class: "inspector-box" }, "☐");
      box.append(el("b", { class: "inspector-tick", style: `--at: ${at}` }, "✓"));
      const row = el("div", { class: "inspector-row" });
      row.append(box, item);
      list.append(row);
    }
    list.append(el("b", { class: "inspector-stamp" }, "GRADE A"));
    return [
      actor("inspector-cow", cowBody()),
      actor("inspector", bubble(moo), cowWith(prop("inspector-board", "📋"), prop("inspector-cap", "🧢"))),
      actor("inspector-glass", el("span", {}, "🔍")),
      list,
    ];
  },
};

/** The barn's cream trim and red boards. */
const TRIM = "#f6f1e7";

/** The barn bell: a barn rises, the bell in its loft rings, and a head pops out of each window to moo in a round. */
const barnBell: Show = {
  ms: 8500,
  css: `
.barnBell-barn { left: calc(50vw - 160px); width: 320px; height: 230px; animation: barnBell-barn var(--show) both; }
.barnBell-shape { position: absolute; inset: 0; background: ${TRIM}; clip-path: polygon(0 34%, 50% 0, 100% 34%, 100% 100%, 0 100%); }
.barnBell-boards {
  position: absolute;
  inset: 7px 7px 0;
  background: repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.08) 0 2px, transparent 2px 22px), #b3261e;
  clip-path: polygon(0 34%, 50% 0, 100% 34%, 100% 100%, 0 100%);
}
.barnBell-loft { position: absolute; left: 128px; top: 62px; width: 64px; height: 54px; border: 4px solid ${TRIM}; background: #2a0f0b; display: flex; justify-content: center; }
.barnBell-bell { font-size: 24px; transform-origin: 50% 0; animation: barnBell-swing var(--show) both; }
.barnBell-window { position: absolute; bottom: 22px; width: 62px; height: 62px; border: 4px solid ${TRIM}; background: #2a0f0b; }
.barnBell-clip { position: absolute; inset: 0; overflow: hidden; }
.barnBell-clip .body { position: absolute; left: 50%; bottom: 2px; translate: -50% 110%; animation: barnBell-pop 900ms ease-out both; animation-delay: calc(var(--show) * var(--at)); }
.barnBell-clip .cow { padding: 0; border: 0; background: none; box-shadow: none; color: ${TRIM}; font-size: 11px; animation: none; }
.barnBell-say {
  position: absolute;
  left: 50%;
  top: -24px;
  translate: -50% 0;
  color: #ffffff;
  font: 700 13px/1 ${SANS};
  white-space: nowrap;
  opacity: 0;
  animation: barnBell-say 1.6s ease-out both;
  animation-delay: calc(var(--show) * var(--at) + 200ms);
}
.barnBell-ding { left: calc(50vw + 40px); bottom: 226px; font: 700 16px/1 ${SANS}; color: var(--fgColor-attention, #9a6700); animation: barnBell-ding var(--show) both; }
.barnBell { left: calc(50vw - 110px); bottom: 258px; }
.barnBell .moo { margin: 0; animation: barnBell-moo var(--show) step-end both; }
@keyframes barnBell-barn { 0% { translate: 0 260px; } 10%, 90% { translate: 0 0; } 100% { translate: 0 260px; } }
@keyframes barnBell-swing {
  0%, 10% { rotate: 0deg; }
  13% { rotate: -30deg; }
  17% { rotate: 28deg; }
  21% { rotate: -26deg; }
  25% { rotate: 22deg; }
  29% { rotate: -14deg; }
  33% { rotate: 8deg; }
  37%, 100% { rotate: 0deg; }
}
@keyframes barnBell-pop { 0% { translate: -50% 110%; } 50% { translate: -50% -6%; } 100% { translate: -50% 0; } }
@keyframes barnBell-say { 0% { opacity: 0; scale: 0.5; } 20% { opacity: 1; scale: 1.15; } 70% { opacity: 1; scale: 1; } 100% { opacity: 0; scale: 1; } }
@keyframes barnBell-ding { 0%, 10% { opacity: 0; translate: 0 0; } 14%, 30% { opacity: 1; } 36%, 100% { opacity: 0; translate: 10px -30px; } }
@keyframes barnBell-moo { 0% { opacity: 0; } 62% { opacity: 1; } 88% { opacity: 0; } }
`,
  build: (moo) => {
    const loft = el("div", { class: "barnBell-loft" });
    loft.append(prop("barnBell-bell", "🔔"));
    const barn = actor("barnBell-barn", el("div", { class: "barnBell-shape" }), el("div", { class: "barnBell-boards" }), loft);
    for (const index of [0, 1, 2, 3]) {
      const clip = el("div", { class: "barnBell-clip" });
      clip.append(cowHead());
      const window = el("div", { class: "barnBell-window", style: `left: ${18 + index * 74}px; --at: ${(0.3 + index * 0.08).toFixed(2)}` });
      window.append(el("span", { class: "barnBell-say" }, index < 3 ? "Moo." : "Moooo."), clip);
      barn.append(window);
    }
    return [barn, actor("barnBell-ding", el("span", {}, "ding ♪")), actor("barnBell", bubble(moo))];
  },
};

/** Where the audience sits along the front, as a share of the window's width; the middle stays free for the stage. */
const AUDIENCE = [5, 15, 26, 37, 63, 74, 85, 95];

/**
 * Udder applause: between red curtains she steps onto a little stage and bows. A row of cows rises in front and claps,
 * and a rose lands at her hooves.
 */
const udderApplause: Show = {
  ms: 8000,
  css: `
.udderApplause-boards {
  left: calc(50vw - 200px);
  bottom: 0;
  width: 400px;
  height: 64px;
  border-top: 4px solid #c9945b;
  background: repeating-linear-gradient(90deg, transparent 0 48px, rgba(0, 0, 0, 0.2) 48px 50px), linear-gradient(#a8743f, #7d532a);
  animation: udderApplause-fade var(--show) both;
}
.udderApplause-curtain {
  bottom: 0;
  width: 46px;
  height: 270px;
  border-radius: 0 0 18px 18px;
  background: repeating-linear-gradient(90deg, #9e1b14 0 8px, #c4291f 8px 16px);
  animation: udderApplause-fade var(--show) both;
}
.udderApplause-curtain:first-child { left: calc(50vw - 246px); }
.udderApplause-curtain + .udderApplause-curtain { left: calc(50vw + 200px); }
.udderApplause { bottom: 68px; animation: udderApplause var(--show) both; }
.udderApplause .body { transform-origin: 50% 100%; animation: udderApplause-bow var(--show) both; }
.udderApplause .moo { animation: udderApplause-moo var(--show) step-end both; }
.udderApplause-rose { font-size: 22px; animation: udderApplause-rose var(--show) both; }
.udderApplause-crowd { inset: auto 0 0; height: 90px; animation: udderApplause-crowd var(--show) both; }
.udderApplause-fan { position: absolute; bottom: -6px; display: flex; flex-direction: column; align-items: center; }
.udderApplause-fan .cow { padding: 3px 6px; animation: none; }
.udderApplause-clap { font-size: 18px; opacity: 0; animation: udderApplause-claps var(--show) step-end both; }
.udderApplause-clap i { display: block; font-style: normal; animation: udderApplause-clap 320ms ease-in-out infinite alternate; animation-delay: var(--d); }
@keyframes udderApplause-fade { 0% { opacity: 0; } 6%, 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes udderApplause {
  0%, 6% { opacity: 0; transform: translateX(calc(50vw - 200px)); }
  10% { opacity: 1; transform: translateX(calc(50vw - 196px)); animation-timing-function: ease-out; }
  26%, 80% { opacity: 1; transform: translateX(calc(50vw - 70px)); animation-timing-function: ease-in; }
  94% { opacity: 1; transform: translateX(calc(50vw + 60px)); }
  100% { opacity: 0; transform: translateX(calc(50vw + 70px)); }
}
@keyframes udderApplause-bow { 0%, 34%, 48%, 100% { scale: 1 1; rotate: 0deg; } 38%, 44% { scale: 1.04 0.84; rotate: 8deg; } }
@keyframes udderApplause-crowd { 0%, 12% { translate: 0 100px; } 22%, 86% { translate: 0 0; } 96%, 100% { translate: 0 100px; } }
@keyframes udderApplause-claps { 0% { opacity: 0; } 32% { opacity: 1; } 76% { opacity: 0; } }
@keyframes udderApplause-clap { from { translate: 0 0; scale: 1; } to { translate: 0 -6px; scale: 1.15; } }
@keyframes udderApplause-rose {
  0%, 56% { opacity: 0; transform: translate(20vw, -10px) rotate(0deg); animation-timing-function: ease-out; }
  57% { opacity: 1; transform: translate(20vw, -10px) rotate(0deg); animation-timing-function: ease-out; }
  61% { transform: translate(35vw, -150px) rotate(200deg); animation-timing-function: ease-in; }
  66%, 86% { opacity: 1; transform: translate(calc(50vw + 60px), -58px) rotate(380deg); }
  92%, 100% { opacity: 0; transform: translate(calc(50vw + 60px), -58px) rotate(380deg); }
}
@keyframes udderApplause-moo { 0% { opacity: 0; } 46% { opacity: 1; } 78% { opacity: 0; } }
`,
  build: (moo) => {
    const crowd = actor("udderApplause-crowd");
    for (const [index, x] of AUDIENCE.entries()) {
      const clap = el("span", { class: "udderApplause-clap" });
      clap.append(el("i", { style: `--d: ${(index * 0.09).toFixed(2)}s` }, "👏"));
      const fan = el("div", { class: "udderApplause-fan", style: `left: calc(${x}vw - 24px)` });
      fan.append(clap, cowHead());
      crowd.append(fan);
    }
    return [
      actor("udderApplause-curtain"),
      actor("udderApplause-curtain"),
      actor("udderApplause-boards"),
      actor("udderApplause", bubble(moo), cowBody()),
      actor("udderApplause-rose", el("span", {}, "🌹")),
      crowd,
    ];
  },
};

/**
 * First steps: a tiny calf wobbles away from her mother, sits down hard, gets up and makes it, and earns a tick. Her
 * mother watches with her eyes shut tight and cries happy tears.
 */
const firstSteps: Show = {
  ms: 9000,
  css: `
.firstSteps { animation: firstSteps var(--show) both; }
.firstSteps .moo { animation: firstSteps-moo var(--show) step-end both; }
.firstSteps .eyes .open { animation: firstSteps-open var(--show) step-end both; }
.firstSteps .eyes .shut { animation: firstSteps-shut var(--show) step-end both; }
.firstSteps-tear { position: absolute; left: 116px; top: 26px; font-size: 10px; opacity: 0; animation: firstSteps-tear 1.3s ease-in both; animation-delay: calc(var(--show) * var(--at)); }
.firstSteps-calf { animation: firstSteps-calf var(--show) both; }
.firstSteps-calf pre { font-size: 7px; }
.firstSteps-calf .body { transform-origin: 50% 100%; animation: firstSteps-wobble 550ms ease-in-out infinite alternate; }
.firstSteps-calf .cow { padding: 3px 6px; transform-origin: 50% 100%; animation: firstSteps-sit var(--show) both; }
.firstSteps-badge {
  position: absolute;
  left: 30px;
  top: -30px;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--bgColor-success-emphasis, #1f883d);
  color: #ffffff;
  font: 800 13px/1 ${SANS};
  opacity: 0;
  animation: firstSteps-badge var(--show) both;
}
.firstSteps-squeak { position: absolute; left: 60px; top: -20px; font: italic 600 11px/1 ${SANS}; color: ${MUTED}; opacity: 0; animation: firstSteps-squeak var(--show) step-end both; }
@keyframes firstSteps {
  0% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  18%, 84% { transform: translateX(calc(50vw - 280px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes firstSteps-calf {
  0%, 20% { opacity: 0; transform: translateX(calc(50vw - 200px)); }
  24% { opacity: 1; transform: translateX(calc(50vw - 200px)); }
  28%, 32% { transform: translateX(calc(50vw - 166px)); }
  36%, 46% { transform: translateX(calc(50vw - 130px)); }
  50%, 52% { transform: translateX(calc(50vw - 92px)); }
  56%, 86% { opacity: 1; transform: translateX(calc(50vw - 40px)); animation-timing-function: ease-in; }
  100% { opacity: 1; transform: translateX(var(--offstage-right)); }
}
@keyframes firstSteps-sit { 0%, 37% { scale: 1 1; translate: 0 0; } 39%, 44% { scale: 1.1 0.78; translate: 0 4px; } 47%, 100% { scale: 1 1; translate: 0 0; } }
@keyframes firstSteps-wobble { from { rotate: -7deg; } to { rotate: 7deg; } }
@keyframes firstSteps-badge { 0%, 56% { opacity: 0; scale: 0.3; } 60% { opacity: 1; scale: 1.3; } 64%, 84% { opacity: 1; scale: 1; } 88%, 100% { opacity: 0; scale: 1; } }
@keyframes firstSteps-squeak { 0% { opacity: 0; } 58% { opacity: 1; } 70% { opacity: 0; } }
@keyframes firstSteps-tear { 0% { opacity: 0; translate: 0 0; } 12% { opacity: 1; } 100% { opacity: 0; translate: 4px 52px; } }
@keyframes firstSteps-open { 0% { opacity: 1; } 46% { opacity: 0; } 82% { opacity: 1; } }
@keyframes firstSteps-shut { 0% { opacity: 0; } 46% { opacity: 1; } 82% { opacity: 0; } }
@keyframes firstSteps-moo { 0% { opacity: 0; } 48% { opacity: 1; } 84% { opacity: 0; } }
`,
  build: (moo) => {
    const mother = shutEyes(cowBody(), "TT");
    mother.append(...[0.48, 0.56, 0.64, 0.72].map((at) => el("span", { class: "firstSteps-tear", style: `--at: ${at}` }, "💧")));
    return [actor("firstSteps", bubble(moo), mother), actor("firstSteps-calf", cowWith(prop("firstSteps-badge", "✓"), prop("firstSteps-squeak", "moo!")))];
  },
};

/** The sheep and the pig that come second and third, both sulking. */
const SHEEP = String.raw`  ,@@@@,
(-_-)@@@@
   || ||`;
const PIG = String.raw` ^    ^
(-(oo)-)~
  w   w`;

/**
 * Blue ribbon: at the county fair she hops onto the top hay bale of the podium and a rosette drops onto her, under a
 * BEST IN SHOW banner, while a sheep and a pig sulk on the lower bales.
 */
const blueRibbon: Show = {
  ms: 9000,
  css: `
${hay(".blueRibbon-place")}
.blueRibbon-place { width: 160px; animation: blueRibbon-rise var(--show) both; }
.blueRibbon-place b { font: 800 22px/1 ${SANS}; color: #5a3a0a; }
.blueRibbon-place:nth-child(1) { left: calc(50vw - 250px); height: 40px; }
.blueRibbon-place:nth-child(2) { left: calc(50vw - 80px); height: 70px; }
.blueRibbon-place:nth-child(3) { left: calc(50vw + 90px); height: 24px; }
.blueRibbon-guest { align-items: center; animation: blueRibbon-guest var(--show) both; }
.blueRibbon-guest:nth-child(4) { left: calc(50vw - 226px); bottom: 56px; }
.blueRibbon-guest:nth-child(5) { left: calc(50vw + 116px); bottom: 40px; }
.blueRibbon-sulk { font: italic 600 12px/1.3 ${SANS}; color: ${MUTED}; opacity: 0; animation: blueRibbon-sulk var(--show) step-end both; }
.blueRibbon-banner { left: calc(50vw - 92px); bottom: 230px; animation: blueRibbon-banner var(--show) both; }
.blueRibbon-banner span {
  display: block;
  padding: 9px 28px;
  background: var(--bgColor-accent-emphasis, #0969da);
  color: #ffffff;
  font: 800 15px/1 ${SANS};
  letter-spacing: 0.04em;
  clip-path: polygon(0 0, 100% 0, 93% 50%, 100% 100%, 0 100%, 7% 50%);
}
.blueRibbon { animation: blueRibbon var(--show) both; }
.blueRibbon .moo { animation: blueRibbon-moo var(--show) step-end both; }
.blueRibbon-rosette { position: absolute; left: 100px; top: 46px; font-size: 22px; animation: blueRibbon-drop var(--show) both; }
@keyframes blueRibbon-rise { 0% { opacity: 0; translate: 0 30px; } 8%, 90% { opacity: 1; translate: 0 0; } 100% { opacity: 0; translate: 0 30px; } }
@keyframes blueRibbon-guest { 0%, 8% { opacity: 0; } 14%, 88% { opacity: 1; } 92%, 100% { opacity: 0; } }
@keyframes blueRibbon-sulk { 0% { opacity: 0; } 50% { opacity: 1; } 84% { opacity: 0; } }
@keyframes blueRibbon-banner { 0%, 40% { opacity: 0; scale: 0.6; } 44% { opacity: 1; scale: 1.08; } 48%, 84% { opacity: 1; scale: 1; } 88%, 100% { opacity: 0; scale: 1; } }
@keyframes blueRibbon {
  0% { transform: translate(var(--offstage-left), 0); animation-timing-function: ease-out; }
  24% { transform: translate(calc(50vw - 260px), 0); animation-timing-function: ease-out; }
  29% { transform: translate(calc(50vw - 150px), -120px); animation-timing-function: ease-in; }
  33% { transform: translate(calc(50vw - 70px), -70px); }
  35% { transform: translate(calc(50vw - 70px), -64px); }
  37%, 82% { transform: translate(calc(50vw - 70px), -70px); animation-timing-function: ease-out; }
  88% { transform: translate(calc(50vw + 140px), -130px); animation-timing-function: ease-in; }
  93% { transform: translate(calc(50vw + 280px), 0); }
  100% { transform: translate(var(--offstage-right), 0); }
}
@keyframes blueRibbon-drop {
  0%, 37% { opacity: 0; translate: 0 -180px; animation-timing-function: ease-in; }
  38% { opacity: 1; translate: 0 -180px; animation-timing-function: ease-in; }
  44% { translate: 0 0; }
  46% { translate: 0 -6px; }
  48%, 100% { opacity: 1; translate: 0 0; }
}
@keyframes blueRibbon-moo { 0% { opacity: 0; } 48% { opacity: 1; } 80% { opacity: 0; } }
`,
  build: (moo) => [
    actor("blueRibbon-place", el("b", {}, "2")),
    actor("blueRibbon-place", el("b", {}, "1")),
    actor("blueRibbon-place", el("b", {}, "3")),
    actor("blueRibbon-guest", el("span", { class: "blueRibbon-sulk" }, "hmph."), el("pre", {}, SHEEP)),
    actor("blueRibbon-guest", el("span", { class: "blueRibbon-sulk" }, "oink…"), el("pre", {}, PIG)),
    actor("blueRibbon-banner", el("span", {}, "BEST IN SHOW")),
    actor("blueRibbon", bubble(moo), cowWith(prop("blueRibbon-rosette", "🏅"))),
  ],
};

/** The wheel's rind and holes, drawn the same on the whole wheel and the cut one under it. */
const CHEESE = `radial-gradient(circle at 30% 35%, #d9a520 0 7px, transparent 8px), radial-gradient(circle at 65% 62%, #d9a520 0 10px, transparent 11px),
    radial-gradient(circle at 42% 76%, #d9a520 0 5px, transparent 6px), radial-gradient(circle at 72% 26%, #d9a520 0 4px, transparent 5px), #f6c945`;

/**
 * Cheese wheel: she rolls a giant wheel of cheese in. A wedge is cut out of it and tumbles out as a slice with an LGTM
 * party pick in it, then hops into her mouth. Nom. She rolls the bitten wheel off.
 */
const cheeseWheel: Show = {
  ms: 8000,
  css: `
.cheeseWheel { animation: cheeseWheel var(--show) both; }
.cheeseWheel .moo { animation: cheeseWheel-moo var(--show) step-end both; }
.cheeseWheel-wheel { position: absolute; left: 146px; bottom: 0; width: 96px; height: 96px; animation: cheeseWheel-roll var(--show) both; }
.cheeseWheel-wheel i { position: absolute; inset: 0; border-radius: 50%; background: ${CHEESE}; box-shadow: inset 0 0 0 6px #e0a92a; }
/* The wheel with the wedge cut out lies under a whole one, which goes the moment the wedge comes out. */
.cheeseWheel-wheel i:first-child { mask: conic-gradient(from 220deg, transparent 0 60deg, #000000 0); }
.cheeseWheel-wheel i + i { animation: cheeseWheel-cut var(--show) step-end both; }
.cheeseWheel-slice { font: 44px/1 ${SANS}; animation: cheeseWheel-slice var(--show) both; }
.cheeseWheel-pick {
  position: absolute;
  left: 22px;
  top: -30px;
  width: 2px;
  height: 34px;
  background: #8c959f;
  rotate: 12deg;
  transform-origin: 50% 100%;
  opacity: 0;
  animation: cheeseWheel-pick var(--show) both;
}
.cheeseWheel-pick b {
  position: absolute;
  left: 2px;
  top: 0;
  padding: 3px 5px;
  border-radius: 0 3px 3px 0;
  background: var(--bgColor-success-emphasis, #1f883d);
  color: #ffffff;
  font: 800 10px/1 ${SANS};
  white-space: nowrap;
}
.cheeseWheel-nom { left: calc(50vw - 120px); bottom: 118px; font: italic 800 18px/1 ${SANS}; color: var(--fgColor-attention, #9a6700); animation: cheeseWheel-nom var(--show) both; }
@keyframes cheeseWheel {
  0% { transform: translateX(calc(var(--offstage-left) - 120px)); animation-timing-function: linear; }
  36% { transform: translateX(calc(50vw - 200px)); animation-timing-function: ease-out; }
  40%, 78% { transform: translateX(calc(50vw - 190px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes cheeseWheel-roll {
  0% { rotate: 0deg; animation-timing-function: linear; }
  36% { rotate: 840deg; animation-timing-function: ease-out; }
  40%, 78% { rotate: 900deg; animation-timing-function: ease-in; }
  100% { rotate: 1560deg; }
}
@keyframes cheeseWheel-cut { 0% { opacity: 1; } 46% { opacity: 0; } }
@keyframes cheeseWheel-slice {
  0%, 45% { opacity: 0; transform: translate(calc(50vw - 8px), -46px) scale(0.7) rotate(0deg); }
  46% { opacity: 1; transform: translate(calc(50vw - 8px), -46px) scale(0.7) rotate(0deg); animation-timing-function: ease-out; }
  50% { transform: translate(calc(50vw + 50px), -96px) scale(1) rotate(-20deg); animation-timing-function: ease-in; }
  55% { transform: translate(calc(50vw + 92px), 0) scale(1) rotate(0deg); }
  57% { transform: translate(calc(50vw + 92px), -8px) scale(1) rotate(0deg); }
  59%, 68% { opacity: 1; transform: translate(calc(50vw + 92px), 0) scale(1) rotate(0deg); animation-timing-function: ease-out; }
  72% { transform: translate(calc(50vw - 20px), -150px) scale(0.9) rotate(-200deg); animation-timing-function: ease-in; }
  76% { opacity: 1; transform: translate(calc(50vw - 92px), -34px) scale(0.25) rotate(-340deg); }
  77%, 100% { opacity: 0; transform: translate(calc(50vw - 92px), -34px) scale(0) rotate(-340deg); }
}
@keyframes cheeseWheel-pick { 0%, 58% { opacity: 0; scale: 1 0; } 61%, 76% { opacity: 1; scale: 1 1; } 77%, 100% { opacity: 0; } }
@keyframes cheeseWheel-nom { 0%, 76% { opacity: 0; scale: 0.5; } 78% { opacity: 1; scale: 1.2; } 80%, 86% { opacity: 1; scale: 1; } 90%, 100% { opacity: 0; translate: 0 -14px; } }
@keyframes cheeseWheel-moo { 0% { opacity: 0; } 58% { opacity: 1; } 74% { opacity: 0; } }
`,
  build: (moo) => {
    const wheel = el("div", { class: "cheeseWheel-wheel" });
    wheel.append(el("i"), el("i"));
    const slice = actor("cheeseWheel-slice", prop("cheeseWheel-pick"), el("span", {}, "🧀"));
    slice.querySelector(".cheeseWheel-pick")?.append(el("b", {}, "LGTM"));
    return [slice, actor("cheeseWheel", bubble(moo), cowBody(), wheel), actor("cheeseWheel-nom", el("span", {}, "nom!"))];
  },
};

/** The gusts that blow past the weathervane: how high, and how far into their run they start. */
const GUSTS: [bottom: number, delay: string][] = [
  [60, "0s"],
  [120, "-0.5s"],
  [180, "-1s"],
  [250, "-0.25s"],
];

/**
 * Weathervane: a pole rises with a weathervane on top, a tiny cow sitting on its arrow. The wind spins it round and
 * round until it settles, pointing at ✓ merge.
 */
const weathervane: Show = {
  ms: 8500,
  css: `
.weathervane-pole { left: calc(50vw - 2px); width: 4px; height: 220px; background: ${MUTED}; transform-origin: 50% 100%; animation: weathervane-pole var(--show) both; }
.weathervane-arms { left: calc(50vw - 70px); bottom: 160px; width: 140px; height: 3px; background: ${MUTED}; animation: weathervane-show var(--show) both; }
.weathervane-arms span { position: absolute; top: -9px; color: ${FG}; font: 800 15px/1 ${SANS}; }
.weathervane-west { left: -16px; }
.weathervane-east { right: -16px; animation: weathervane-east var(--show) step-end both; }
.weathervane-merge { left: 146px; white-space: nowrap; color: var(--fgColor-success, #1a7f37) !important; opacity: 0; animation: weathervane-merge var(--show) both; }
.weathervane { left: calc(50vw - 40px); bottom: 234px; animation: weathervane-show var(--show) both; }
.weathervane .moo { margin-left: 0; animation: weathervane-moo var(--show) step-end both; }
.weathervane-tilt { transform-origin: 50% 100%; animation: weathervane-settle var(--show) both; }
.weathervane-spin { display: flex; flex-direction: column; align-items: center; animation: weathervane-spin 260ms linear 10 both; animation-delay: calc(var(--show) * 0.18); }
.weathervane-spin .cow { padding: 0; border: 0; background: none; box-shadow: none; font-size: 6px; line-height: 1.1; animation: none; }
.weathervane-arrow { font: 700 12px/1 ${MONO}; color: ${MUTED}; }
.weathervane-wind { inset: 0; animation: weathervane-wind var(--show) both; }
.weathervane-wind span { position: absolute; left: 0; color: ${MUTED}; font: 700 16px/1 ${MONO}; opacity: 0.7; animation: weathervane-gust 1.5s linear infinite; animation-delay: var(--d); }
@keyframes weathervane-pole { 0% { scale: 1 0; } 10%, 88% { scale: 1 1; } 100% { scale: 1 0; } }
@keyframes weathervane-show { 0%, 10% { opacity: 0; } 14%, 86% { opacity: 1; } 90%, 100% { opacity: 0; } }
@keyframes weathervane-spin { 0% { scale: 1 1; } 25% { scale: 0.05 1; } 50% { scale: -1 1; } 75% { scale: 0.05 1; } 100% { scale: 1 1; } }
@keyframes weathervane-settle { 0%, 49% { rotate: 0deg; } 51% { rotate: -6deg; } 53% { rotate: 4deg; } 55% { rotate: -2deg; } 57%, 100% { rotate: 0deg; } }
@keyframes weathervane-east { 0% { opacity: 1; } 58% { opacity: 0; } }
@keyframes weathervane-merge { 0%, 58% { opacity: 0; translate: -10px 0; } 62%, 100% { opacity: 1; translate: 0 0; } }
@keyframes weathervane-wind { 0%, 12% { opacity: 0; } 16%, 54% { opacity: 1; } 60%, 100% { opacity: 0; } }
@keyframes weathervane-gust { from { transform: translateX(-10vw); } to { transform: translateX(110vw); } }
@keyframes weathervane-moo { 0% { opacity: 0; } 58% { opacity: 1; } 84% { opacity: 0; } }
`,
  build: (moo) => {
    const spin = el("div", { class: "weathervane-spin" });
    spin.append(cowBody(), el("pre", { class: "weathervane-arrow" }, "»━━━━━━━━━►"));
    const tilt = el("div", { class: "weathervane-tilt" });
    tilt.append(spin);
    return [
      actor("weathervane-wind", ...GUSTS.map(([bottom, delay]) => el("span", { style: `bottom: ${bottom}px; --d: ${delay}` }, "∼∼∼∼"))),
      actor("weathervane-pole"),
      actor(
        "weathervane-arms",
        el("span", { class: "weathervane-west" }, "W"),
        el("span", { class: "weathervane-east" }, "E"),
        el("span", { class: "weathervane-merge" }, "✓ merge"),
      ),
      actor("weathervane", bubble(moo), tilt),
    ];
  },
};

/** Where the stars of her trail sparkle as she leaps the moon: across from the middle, up from the ground, and when. */
const MOON_TRAIL = Array.from({ length: 8 }, (_, index) => {
  const along = index / 7;
  return { x: Math.round(-250 + 500 * along), y: Math.round(62 + 170 * 4 * along * (1 - along)), at: (0.41 + 0.19 * along).toFixed(3) };
});

/** Over the moon: night falls, the moon rises, and she takes a run-up and leaps clean over it, trailing stars. */
const overTheMoon: Show = {
  ms: 8000,
  css: `
.overTheMoon-night { inset: 0; background: linear-gradient(#0b1838, #22356b); opacity: 0; animation: overTheMoon-night var(--show) both; }
.overTheMoon-moon { left: calc(50vw - 48px); font: 96px/1 ${SANS}; text-shadow: 0 0 34px rgba(255, 226, 140, 0.7); animation: overTheMoon-moon var(--show) both; }
.overTheMoon { animation: overTheMoon var(--show) both; }
.overTheMoon .cow { animation-duration: 150ms; }
.overTheMoon .body { transform-origin: 50% 100%; animation: overTheMoon-tilt var(--show) both; }
.overTheMoon .moo { animation: overTheMoon-moo var(--show) step-end both; }
.overTheMoon-star { color: #ffd84d; font: 16px/1 ${SANS}; opacity: 0; animation: overTheMoon-star 1.5s ease-out both; animation-delay: calc(var(--show) * var(--at)); }
.overTheMoon-dust { left: calc(50vw + 180px); bottom: 10px; color: #c9b38a; font: 700 20px/1 ${MONO}; opacity: 0; animation: overTheMoon-dust var(--show) both; }
@keyframes overTheMoon-night { 0% { opacity: 0; } 14%, 86% { opacity: 0.9; } 100% { opacity: 0; } }
@keyframes overTheMoon-moon { 0%, 6% { opacity: 0; translate: 0 180px; } 28%, 84% { opacity: 1; translate: 0 0; } 100% { opacity: 0; translate: 0 180px; } }
@keyframes overTheMoon {
  0%, 10% { transform: translate(var(--offstage-left), 0); animation-timing-function: linear; }
  40% { transform: translate(calc(50vw - 330px), 0); animation-timing-function: ease-out; }
  50% { transform: translate(calc(50vw - 70px), -170px); animation-timing-function: ease-in; }
  60% { transform: translate(calc(50vw + 190px), 0); animation-timing-function: ease-out; }
  65%, 84% { transform: translate(calc(50vw + 214px), 0); animation-timing-function: ease-in; }
  100% { transform: translate(var(--offstage-right), 0); }
}
@keyframes overTheMoon-tilt { 0%, 38% { rotate: 0deg; } 44% { rotate: -14deg; } 56% { rotate: 12deg; } 61% { rotate: -7deg; } 66%, 100% { rotate: 0deg; } }
@keyframes overTheMoon-star { 0% { opacity: 0; scale: 0.3; } 15% { opacity: 1; scale: 1.25; } 100% { opacity: 0; scale: 0.6; translate: 0 12px; } }
@keyframes overTheMoon-dust { 0%, 59% { opacity: 0; translate: 0 0; } 61% { opacity: 1; } 72%, 100% { opacity: 0; translate: 24px -6px; } }
@keyframes overTheMoon-moo { 0% { opacity: 0; } 65% { opacity: 1; } 86% { opacity: 0; } }
`,
  build: (moo) => [
    actor("overTheMoon-night"),
    actor("overTheMoon-moon", el("span", {}, "🌙")),
    ...MOON_TRAIL.map(({ x, y, at }) => {
      const star = actor("overTheMoon-star", el("span", {}, "✦"));
      star.setAttribute("style", `left: calc(50vw + ${x}px); bottom: ${y}px; --at: ${at}`);
      return star;
    }),
    actor("overTheMoon-dust", el("span", {}, "≋ ≋")),
    actor("overTheMoon", bubble(moo), cowBody()),
  ],
};

/** What the herd's cards spell, one card a cow; the last one comes late. */
const WAVE_CARDS = ["A", "P", "P", "R", "O", "V", "E", "D", "!"];

/**
 * The wave: the whole herd pops up in a row and does a stadium wave, twice. Then they hold up cards that spell
 * APPROVED!, the last cow a beat late, and she has the line.
 */
const herdWave: Show = {
  ms: 9000,
  css: `
.herdWave { animation: herdWave var(--show) both; animation-delay: calc(var(--i) * 40ms); }
.herdWave pre { font-size: 7px; }
.herdWave .cow { padding: 3px 6px; animation: none; }
.herdWave-first { animation: herdWave-jump 600ms ease-out both; animation-delay: calc(var(--show) * 0.16 + var(--i) * 90ms); }
.herdWave-second { position: relative; animation: herdWave-jump 600ms ease-out both; animation-delay: calc(var(--show) * 0.34 + var(--i) * 90ms); }
.herdWave-card {
  position: absolute;
  left: 22px;
  top: -46px;
  display: grid;
  place-items: center;
  width: 30px;
  height: 32px;
  border: 1px solid ${LINE};
  border-radius: 4px;
  background: ${BG};
  color: ${FG};
  font: 800 18px/1 ${SANS};
  box-shadow: ${SHADOW};
  transform: perspective(200px) rotateX(90deg);
  animation: herdWave-flip 450ms ease-out both;
  animation-delay: calc(var(--show) * 0.5 + var(--i) * 110ms + var(--late, 0ms));
}
.herdWave-card::after { content: ""; position: absolute; left: 50%; top: 100%; width: 2px; height: 12px; background: #8c959f; }
.herdWave-late { --late: 900ms; border-color: var(--bgColor-success-emphasis, #1f883d); background: var(--bgColor-success-emphasis, #1f883d); color: #ffffff; }
.herdWave .moo { margin: 0 0 60px -120px; animation: herdWave-moo var(--show) step-end both; }
@keyframes herdWave { 0% { translate: 0 140px; animation-timing-function: ease-out; } 10%, 90% { translate: 0 0; animation-timing-function: ease-in; } 100% { translate: 0 140px; } }
@keyframes herdWave-jump {
  0%, 100% { translate: 0 0; scale: 1 1; }
  15% { translate: 0 0; scale: 1.08 0.9; }
  45% { translate: 0 -34px; scale: 0.96 1.06; }
  75% { translate: 0 0; scale: 1.05 0.94; }
}
@keyframes herdWave-flip {
  from { transform: perspective(200px) rotateX(90deg); }
  70% { transform: perspective(200px) rotateX(-15deg); }
  to { transform: perspective(200px) rotateX(0deg); }
}
@keyframes herdWave-moo { 0% { opacity: 0; } 70% { opacity: 1; } 90% { opacity: 0; } }
`,
  build: (moo) =>
    WAVE_CARDS.map((letter, index) => {
      const late = index === WAVE_CARDS.length - 1;
      const second = el("div", { class: "herdWave-second" });
      second.append(el("span", { class: late ? "herdWave-card herdWave-late" : "herdWave-card" }, letter), cowBody());
      const first = el("div", { class: "herdWave-first" });
      first.append(second);
      const cow = late ? actor("herdWave", bubble(moo), first) : actor("herdWave", first);
      cow.setAttribute("style", `left: calc(50vw + ${(index - 4) * 84 - 40}px); --i: ${index}`);
      return cow;
    }),
};

/**
 * Crop circle: at night a saucer flown by a cow hovers over a wheat field and beams a giant ✓ in a circle into it, then
 * says her line and zooms off.
 */
const cropCircle: Show = {
  ms: 9500,
  css: `
.cropCircle-night { inset: 0; background: rgba(8, 16, 48, 0.6); animation: cropCircle-fade var(--show) both; }
.cropCircle-field { left: 0; bottom: 0; width: 100vw; height: 96px; perspective: 420px; animation: cropCircle-fade var(--show) both; }
.cropCircle-plane {
  position: absolute;
  left: -10%;
  right: -10%;
  bottom: 0;
  height: 240px;
  border-top: 6px solid #f0d27a;
  background: repeating-linear-gradient(90deg, #c99a2e 0 3px, #e6c15a 3px 7px);
  transform-origin: 50% 100%;
  transform: rotateX(66deg);
}
.cropCircle-plane svg { position: absolute; left: calc(50% - 200px); top: 30px; width: 400px; height: 180px; }
.cropCircle-ring, .cropCircle-check { fill: none; stroke: #8a6512; stroke-dasharray: 1; stroke-dashoffset: 1; stroke-linecap: round; }
.cropCircle-ring { stroke-width: 16; animation: cropCircle-ring var(--show) both; }
.cropCircle-check { stroke-width: 20; stroke-linejoin: round; animation: cropCircle-check var(--show) both; }
.cropCircle-beam {
  left: calc(50vw - 100px);
  bottom: 40px;
  width: 200px;
  height: 168px;
  background: linear-gradient(rgba(190, 255, 200, 0.75), rgba(190, 255, 200, 0.12));
  clip-path: polygon(38% 0, 62% 0, 100% 100%, 0 100%);
  animation: cropCircle-beam var(--show) both;
}
.cropCircle { bottom: 200px; align-items: center; animation: cropCircle var(--show) both; }
.cropCircle .moo { margin: 0 0 6px; animation: cropCircle-moo var(--show) step-end both; }
.cropCircle-craft { display: flex; flex-direction: column; align-items: center; animation: cropCircle-bob 1s ease-in-out infinite alternate; }
.cropCircle-dome {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  width: 66px;
  height: 40px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 40px 40px 0 0;
  background: rgba(190, 225, 255, 0.6);
}
.cropCircle-dome .cow { padding: 0; border: 0; background: none; box-shadow: none; color: #1f2328; font-size: 9px; animation: none; }
.cropCircle-saucer {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  width: 160px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(#d8dee4, #6e7781);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35);
}
.cropCircle-saucer i { width: 7px; height: 7px; border-radius: 50%; background: #7ee787; animation: cropCircle-blink 600ms steps(1) infinite; }
.cropCircle-saucer i:nth-child(2n) { background: #ffd84d; animation-delay: -300ms; }
@keyframes cropCircle-fade { 0% { opacity: 0; } 6%, 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes cropCircle {
  0% { transform: translate(calc(100vw + 80px), -80px); animation-timing-function: ease-out; }
  20% { transform: translate(calc(50vw - 80px), 0); }
  22% { transform: translate(calc(50vw - 80px), 6px); }
  24%, 82% { transform: translate(calc(50vw - 80px), 0); animation-timing-function: ease-in; }
  96%, 100% { transform: translate(-300px, -300px); }
}
@keyframes cropCircle-bob { from { translate: 0 0; } to { translate: 0 -6px; } }
@keyframes cropCircle-blink { 50% { opacity: 0.2; } }
@keyframes cropCircle-beam { 0%, 28% { opacity: 0; } 31% { opacity: 1; } 33% { opacity: 0.6; } 35%, 60% { opacity: 1; } 64%, 100% { opacity: 0; } }
@keyframes cropCircle-ring { 0%, 34% { stroke-dashoffset: 1; } 47%, 100% { stroke-dashoffset: 0; } }
@keyframes cropCircle-check { 0%, 47% { stroke-dashoffset: 1; } 58%, 100% { stroke-dashoffset: 0; } }
@keyframes cropCircle-moo { 0% { opacity: 0; } 62% { opacity: 1; } 82% { opacity: 0; } }
`,
  build: (moo) => {
    const field = svg("svg", { viewBox: "0 0 400 180", "aria-hidden": "true" });
    field.append(
      svg("circle", { class: "cropCircle-ring", pathLength: "1", cx: "200", cy: "90", r: "78" }),
      svg("path", { class: "cropCircle-check", pathLength: "1", d: "M156 92 L190 126 L248 58" }),
    );
    const plane = el("div", { class: "cropCircle-plane" });
    plane.append(field);
    const dome = el("div", { class: "cropCircle-dome" });
    dome.append(cowHead());
    const saucer = el("div", { class: "cropCircle-saucer" });
    saucer.append(el("i"), el("i"), el("i"), el("i"));
    const craft = el("div", { class: "cropCircle-craft" });
    craft.append(dome, saucer);
    return [actor("cropCircle-night"), actor("cropCircle-field", plane), actor("cropCircle-beam"), actor("cropCircle", bubble(moo), craft)];
  },
};

/** The shows of the cows that celebrate an approval, by the cow's name, all but the mythic one. */
export const APPROVAL_SHOWS = {
  coronation,
  brandingIron,
  cowbell,
  cud,
  hayConfetti,
  milkToast,
  inspector,
  barnBell,
  udderApplause,
  firstSteps,
  blueRibbon,
  cheeseWheel,
  weathervane,
  overTheMoon,
  herdWave,
  cropCircle,
};
