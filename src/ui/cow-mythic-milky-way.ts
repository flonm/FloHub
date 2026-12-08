import { el } from "./dom";
import { actor, bubble, cowWith, prop, type Show, svg } from "./cow-parts";

/** The stars that come out over the night sky: across, down, and when, as a share of the show. */
const SKY = Array.from({ length: 48 }, (_, index) => {
  const x = (index * 37 + 11) % 100;
  const y = (index * 53 + 7) % 72;
  return `left: ${x}%; top: ${y}%; --at: ${(0.33 + ((index * 13) % 20) / 100).toFixed(2)}`;
});

/** The constellation of a cow's head, in a 200 by 160 box: its lines, its stars, and its two eyes, the right one winks. */
const LINES = "M20 34 L56 52 L62 108 L82 142 L118 142 L138 108 L144 52 L180 34 M56 52 L144 52 M72 52 L62 18 M128 52 L138 18";
const STARS: [x: number, y: number][] = [
  [20, 34],
  [56, 52],
  [62, 108],
  [82, 142],
  [118, 142],
  [138, 108],
  [144, 52],
  [180, 34],
  [62, 18],
  [138, 18],
  [92, 124],
  [108, 124],
];

/**
 * The Milky Way, a mythic approval cow: night falls, she tips a bucket of milk into the sky, and it spills into a
 * galaxy. The stars join up into the head of a cow, which winks.
 */
export const milkyWay: Show = {
  ms: 12_000,
  css: `
.milkyWay-night { inset: 0; background: linear-gradient(#060a1c, #121a40 70%, #1d2550); opacity: 0; animation: milkyWay-night var(--show) both; }
.milkyWay-night i {
  position: absolute;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: #ffffff;
  opacity: 0;
  animation: milkyWay-twinkle 1.4s ease-out both;
  animation-delay: calc(var(--show) * var(--at));
}
.milkyWay-galaxy {
  inset: 2vh auto auto -10vw;
  width: 120vw;
  height: 46vh;
  background: radial-gradient(ellipse at center, rgba(255, 255, 255, 0.95) 0, rgba(228, 234, 255, 0.6) 14%, rgba(160, 175, 255, 0.25) 36%, transparent 64%);
  filter: blur(5px);
  rotate: -14deg;
  transform-origin: 28% 80%;
  animation: milkyWay-galaxy var(--show) both;
}
.milkyWay-stream {
  left: calc(50vw - 132px);
  bottom: 62px;
  width: 8px;
  height: 300px;
  border-radius: 4px;
  background: linear-gradient(to top, #ffffff, rgba(255, 255, 255, 0.15));
  box-shadow: 0 0 14px #ffffff;
  transform-origin: 50% 100%;
  rotate: 30deg;
  animation: milkyWay-stream var(--show) both;
}
.milkyWay-sky { inset: 5vh auto auto calc(50vw + 40px); width: 210px; height: 168px; animation: milkyWay-sky var(--show) both; }
.milkyWay-sky svg { width: 100%; height: 100%; overflow: visible; }
.milkyWay-lines { fill: none; stroke: rgba(255, 255, 255, 0.75); stroke-width: 1.4; stroke-dasharray: 1; stroke-dashoffset: 1; animation: milkyWay-draw var(--show) both; }
.milkyWay-sky circle { fill: #ffffff; filter: drop-shadow(0 0 4px #ffffff); }
.milkyWay-sky .milkyWay-wink { transform-box: fill-box; transform-origin: center; animation: milkyWay-wink var(--show) both; }
.milkyWay-spark { fill: #ffe38a; font-size: 14px; opacity: 0; animation: milkyWay-spark var(--show) both; }
.milkyWay { animation: milkyWay var(--show) both; }
.milkyWay .moo { animation: milkyWay-moo var(--show) step-end both; }
.milkyWay-bucket { position: absolute; left: 134px; top: 20px; font-size: 22px; transform-origin: 20% 80%; animation: milkyWay-tip var(--show) both; }
@keyframes milkyWay-night { 0% { opacity: 0; } 12%, 90% { opacity: 0.97; } 100% { opacity: 0; } }
@keyframes milkyWay-twinkle { 0% { opacity: 0; scale: 0.2; } 30% { opacity: 1; scale: 1.8; } 100% { opacity: 0.85; scale: 1; } }
@keyframes milkyWay-galaxy { 0%, 28% { opacity: 0; scale: 0.04; } 50% { opacity: 1; scale: 1; } 88% { opacity: 1; scale: 1.03; } 100% { opacity: 0; scale: 1.03; } }
@keyframes milkyWay-stream {
  0%, 25% { opacity: 0; scale: 1 0; }
  27% { opacity: 1; scale: 1 0; }
  35% { opacity: 1; scale: 1 1; }
  44% { opacity: 0.6; scale: 1 1; }
  50%, 100% { opacity: 0; scale: 1 1; }
}
@keyframes milkyWay-sky { 0%, 50% { opacity: 0; } 53%, 90% { opacity: 1; } 100% { opacity: 0; } }
@keyframes milkyWay-draw { 0%, 52% { stroke-dashoffset: 1; } 68%, 100% { stroke-dashoffset: 0; } }
@keyframes milkyWay-wink { 0%, 76% { scale: 1 1; } 78%, 80% { scale: 1.4 0.12; } 83%, 100% { scale: 1 1; } }
@keyframes milkyWay-spark { 0%, 77% { opacity: 0; } 79% { opacity: 1; } 86%, 100% { opacity: 0; } }
@keyframes milkyWay {
  0%, 6% { transform: translateX(var(--offstage-left)); animation-timing-function: ease-out; }
  20%, 88% { transform: translateX(calc(50vw - 270px)); animation-timing-function: ease-in; }
  100% { transform: translateX(var(--offstage-right)); }
}
@keyframes milkyWay-tip { 0%, 22% { rotate: 0deg; translate: 0 0; } 28%, 36% { rotate: -115deg; translate: -4px -24px; } 44%, 100% { rotate: 0deg; translate: 0 0; } }
@keyframes milkyWay-moo { 0% { opacity: 0; } 58% { opacity: 1; } 86% { opacity: 0; } }
`,
  build: (moo) => {
    const drawing = svg("svg", { viewBox: "0 0 200 160", "aria-hidden": "true" });
    drawing.append(svg("path", { class: "milkyWay-lines", pathLength: "1", d: LINES }));
    drawing.append(...STARS.map(([x, y]) => svg("circle", { cx: String(x), cy: String(y), r: "2.6" })));
    const spark = svg("text", { class: "milkyWay-spark", x: "126", y: "74" });
    spark.textContent = "✦";
    drawing.append(svg("circle", { cx: "82", cy: "82", r: "4" }), svg("circle", { class: "milkyWay-wink", cx: "118", cy: "82", r: "4" }), spark);
    return [
      actor("milkyWay-night", ...SKY.map((style) => el("i", { style }))),
      actor("milkyWay-galaxy"),
      actor("milkyWay-stream"),
      actor("milkyWay-sky", drawing),
      actor("milkyWay", bubble(moo), cowWith(prop("milkyWay-bucket", "🪣"))),
    ];
  },
};
