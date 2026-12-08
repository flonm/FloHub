import { el } from "./dom";
import { actor, bubble, cowWith, prop, SANS, type Show } from "./cow-parts";

/** The monospace font GitHub uses, for the counter and labels that read like code. */
const MONO = "var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace)";

/** The files the little cows carry out of her belly, one each. */
const CREW_FILES = [
  "api.ts",
  "index.ts",
  "README.md",
  "schema.sql",
  "app.css",
  "utils.ts",
  "main.go",
  "ci.yml",
  "Dockerfile",
  "auth.ts",
  "router.ts",
  "types.ts",
  "config.json",
  "logo.svg",
  "store.ts",
  "theme.css",
  "server.ts",
  "cli.ts",
  "hooks.ts",
  "db.ts",
  "migrate.sql",
  "test.ts",
  "i18n.json",
  "Makefile",
  "build.sh",
  "lock.yaml",
];

/** What the counter in the corner shows as the files pour out, the first while she waits at the gate. */
const COUNTS = ["3", "5", "9", "17", "42", "88", "163", "301", "512", "807", "1,164", "1,520", "1,893", "2,113"];

/** When the counter starts and stops ticking, in percent of the show. */
const COUNT_FROM = 65;
const COUNT_TO = 85;

/** When the first little cow climbs out, the gap between two of them, and how long one takes, in milliseconds. */
const CREW_START = 9750;
const CREW_GAP = 85;
const CREW_CLIMB = 1000;

/** @param value A share of the show. @returns It as a keyframe selector. */
function pct(value: number): string {
  return `${Number(value.toFixed(2))}%`;
}

/** @returns The keyframes that show each count in turn, each until the next one takes over. */
function countFrames(): string {
  const step = (COUNT_TO - COUNT_FROM) / (COUNTS.length - 1);
  return COUNTS.map((_, index) => {
    const from = index === 0 ? "0% { opacity: 1; }" : `0% { opacity: 0; } ${pct(COUNT_FROM + (index - 1) * step)} { opacity: 1; }`;
    const to = index === COUNTS.length - 1 ? "" : ` ${pct(COUNT_FROM + index * step)} { opacity: 0; }`;
    return `@keyframes woodenCow-count-${index} { ${from}${to} }
.woodenCow-num > :nth-child(${index + 1}) { animation: woodenCow-count-${index} var(--show) step-end both; }`;
  }).join("\n");
}

/** @param from Where she starts rolling. @param to Where she stops. @returns Small bumps of her cart in between. */
function bumps(from: number, to: number): string {
  return Array.from({ length: Math.round((to - from) / 1.5) }, (_, index) => `${pct(from + index * 1.5)} { rotate: ${index % 2 === 0 ? 0.5 : -0.4}deg; }`).join(" ");
}

/** @returns A rocking keyframe: small bumps while she rolls, a lurch where she stops. */
function rockFrames(): string {
  return `@keyframes woodenCow-rock {
  0% { rotate: 0deg; } ${bumps(4, 22)}
  23% { rotate: 0deg; } 24.5% { rotate: -1.6deg; } 26% { rotate: 0.8deg; } 27.5%, 46% { rotate: 0deg; }
  ${bumps(47, 56)}
  57% { rotate: 0deg; } 58.5% { rotate: -1.4deg; } 60% { rotate: 0.6deg; } 61.5% { rotate: 0deg; }
  61.6% { rotate: 0.4deg; } 62% { rotate: -0.3deg; } 62.4%, 100% { rotate: 0deg; }
}`;
}

/**
 * @param count How many planks.
 * @param className Its classes.
 * @returns A part of her built from planks, laid flat unless its class stands them up.
 */
function wood(count: number, className: string): HTMLElement {
  const part = el("div", { class: `woodenCow-wood ${className}` });
  part.append(...Array.from({ length: count }, () => el("i", { class: "woodenCow-plank" })));
  return part;
}

/** @returns The wooden cow on her cart, the pusher behind her, and everything hung on her. */
function giant(moo: string): HTMLElement {
  const body = wood(4, "woodenCow-body");
  const hatch = el("div", { class: "woodenCow-hatch" });
  const peek = el("span", { class: "woodenCow-peek" }, "o o  o o\n o o");
  const door = wood(3, "woodenCow-door woodenCow-tall");
  door.append(el("b", { class: "woodenCow-ring" }));
  hatch.append(peek, door);
  body.append(prop("woodenCow-spot"), prop("woodenCow-spot woodenCow-spot2"), hatch);

  const head = wood(3, "woodenCow-head");
  head.append(prop("woodenCow-spot woodenCow-spot3"), prop("woodenCow-eye"));

  const tag = el("div", { class: "woodenCow-tag" });
  const card = el("div", { class: "woodenCow-card" });
  const front = el("div", { class: "woodenCow-face" });
  front.append(el("b", {}, "Small refactor"), el("span", {}, "· 3 lines ·"));
  const back = el("div", { class: "woodenCow-face woodenCow-back" });
  back.append(el("b", { class: "woodenCow-plus" }, "+2,847"), el("b", { class: "woodenCow-minus" }, "−12"));
  card.append(front, back);
  tag.append(card);

  const pusher = el("div", { class: "woodenCow-pusher" });
  pusher.append(bubble(moo), cowWith(prop("woodenCow-halo"), prop("woodenCow-note", "♪"), prop("woodenCow-note woodenCow-note2", "♫")));

  const legs = ["far1", "far2", "near1", "near2"].map((leg) => wood(2, `woodenCow-leg woodenCow-tall woodenCow-${leg}`));
  const wheels = Array.from({ length: 4 }, () => el("i", { class: "woodenCow-wheel" }));
  return actor(
    "woodenCow woodenCow-giant",
    prop("woodenCow-tail"),
    ...legs,
    body,
    wood(1, "woodenCow-cart"),
    ...wheels,
    wood(2, "woodenCow-neck woodenCow-tall"),
    prop("woodenCow-band"),
    prop("woodenCow-ear"),
    prop("woodenCow-horn"),
    prop("woodenCow-horn woodenCow-horn2"),
    head,
    prop("woodenCow-snout"),
    tag,
    prop("woodenCow-bow"),
    prop("woodenCow-ladder"),
    prop("woodenCow-dust"),
    prop("woodenCow-dust woodenCow-dust2"),
    prop("woodenCow-sfx woodenCow-creak", "creeeak…"),
    prop("woodenCow-sfx woodenCow-shh", "shh!"),
    pusher,
  );
}

/** @returns The guard on the battlement, facing the road, in her helmet. */
function guard(): HTMLElement {
  const face = el("span", { class: "woodenCow-eyes" });
  face.append(el("span", {}, "oo"), el("span", {}, "--"), el("span", {}, "OO"));
  const muzzle = el("span", { class: "woodenCow-muzzle" });
  muzzle.append(el("span", {}, "(__)"), el("span", {}, "(  )"), el("span", {}, "(__)"));
  const art = el("pre", { class: "cow woodenCow-sentry" });
  art.append(" ^__^\n (", face, ")\\_______\n ", muzzle, "\\       )\\/\\\n     ||----w |\n     ||     ||", prop("woodenCow-helmet"));
  const say = ["Hmm…", "Looks small.", "!!!"].map((line) => el("span", { class: "woodenCow-say" }, line));
  const figure = el("div", { class: "woodenCow-figure" });
  figure.append(...say, art);
  return actor("woodenCow woodenCow-guard", figure);
}

/** @returns The clipboard she reads, the stamp that lands on it, and the approval it gets. */
function clipboard(): HTMLElement {
  const flip = el("div", { class: "woodenCow-flip" });
  const front = el("div", { class: "woodenCow-sheet" });
  front.append(
    el("b", {}, "REVIEW"),
    ...["≤ 10 lines", "tests", "scope"].map((row) => el("span", {}, `☐ ${row}`)),
    el("em", { class: "woodenCow-ok" }, "APPROVED"),
  );
  const back = el("div", { class: "woodenCow-sheet woodenCow-blank" }, "(page 2\nis blank)");
  flip.append(front, back);
  return actor(
    "woodenCow woodenCow-board",
    flip,
    prop("woodenCow-stamp"),
    prop("woodenCow-approved", "✓ APPROVED"),
  );
}

/** @returns The gatehouse in front of her: stone with an arch cut through, its sign, flag and battlement. */
function gate(): HTMLElement {
  const wall = el("div", { class: "woodenCow-wall" });
  wall.append(...Array.from({ length: 15 }, () => el("i", {})), prop("woodenCow-rim"), prop("woodenCow-slit"), prop("woodenCow-slit woodenCow-slit2"));
  const merlons = el("div", { class: "woodenCow-merlons" });
  merlons.append(...Array.from({ length: 5 }, () => el("i", {})));
  return actor(
    "woodenCow woodenCow-gate",
    wall,
    merlons,
    prop("woodenCow-key"),
    prop("woodenCow-sign", "Small changes only"),
    prop("woodenCow-pole"),
    prop("woodenCow-flag", "main"),
    prop("woodenCow-lamp"),
    prop("woodenCow-sfx woodenCow-clank", "clank clank clank"),
    prop("woodenCow-sfx woodenCow-thud", "clack!"),
  );
}

/** @returns The passage behind the arch, with the portcullis that rises into the wall. */
function gateway(): HTMLElement {
  return actor("woodenCow woodenCow-gateway", prop("woodenCow-passage"), prop("woodenCow-portcullis"));
}

/** @returns The road, two trees outside the wall, and the rooftops of the town behind it. */
function land(): HTMLElement {
  const town = el("div", { class: "woodenCow-town" });
  town.append(...[7, 9, 6, 8, 5, 7].map((height) => el("i", { style: `--h: ${height}` })));
  return actor("woodenCow woodenCow-land", prop("woodenCow-road"), prop("woodenCow-tree"), prop("woodenCow-tree woodenCow-tree2"), town);
}

/** @returns The little cows that pour out, each carrying a file, each with where it mills and where it runs. */
function crew(): HTMLElement {
  return actor(
    "woodenCow woodenCow-crew",
    ...CREW_FILES.map((file, index) => {
      const angle = ((index * 137.508 + 20) % 180) * (Math.PI / 180);
      const dx = Math.cos(angle) * 95;
      const dy = -Math.sin(angle) * 105;
      const x = -26 + ((index * 19.3) % 52);
      const style = `--i: ${index}; --x: calc(${x.toFixed(1)} * var(--u)); --y: ${-(index % 3) * 5}px; --dx: ${dx.toFixed(1)}vw; --dy: ${dy.toFixed(1)}vh`;
      const tiny = cowWith();
      if (dx < 0) tiny.classList.add("woodenCow-west");
      const climber = el("div", { class: "woodenCow-climber" });
      climber.append(el("span", { class: "woodenCow-file" }, `📄 ${file}`), tiny);
      const runner = el("div", { class: "woodenCow-runner", style });
      runner.append(climber);
      return runner;
    }),
  );
}

/** @returns The files-changed counter in the corner, every count it ticks through stacked in one place. */
function counter(): HTMLElement {
  const number = el("div", { class: "woodenCow-num" });
  number.append(...COUNTS.map((count, index) => el("span", { class: index >= 10 ? "woodenCow-huge" : "" }, count)));
  const bar = el("div", { class: "woodenCow-bar" });
  bar.append(...Array.from({ length: 5 }, () => el("i", {})));
  const row = el("div", { class: "woodenCow-row" });
  row.append(number, bar);
  return actor("woodenCow woodenCow-counter", el("span", { class: "woodenCow-label" }, "Files changed"), row);
}

/** @param x Units from the wall's left. @param y Units up from its foot. @returns The point, in percent of the 18 by 30 wall. */
function point(x: number, y: number): string {
  return `${Number(((x / 18) * 100).toFixed(2))}% ${Number(((1 - y / 30) * 100).toFixed(2))}%`;
}

/** @returns The outline of the gatehouse wall with its round-topped arch cut out, as polygon points. */
function archPolygon(): string {
  // The wall is 18 by 30 units; the arch is 9 wide, its sides rise 20.5 before its half circle.
  const curve = Array.from({ length: 19 }, (_, index) => {
    const angle = (index / 18) * Math.PI;
    return point(9 + 4.5 * Math.cos(angle), 20.5 + 4.5 * Math.sin(angle));
  });
  return ["0 0", "100% 0", "100% 100%", point(13.5, 0), ...curve, point(4.5, 0), "0 100%"].join(", ");
}

/**
 * A guard cow on a city gate waves through a giant wooden cow on wheels tagged as a three-line refactor, until its
 * belly hatch opens and over two thousand files climb out on the backs of little cows and scatter in every direction.
 */
export const woodenCow: Show = {
  ms: 15_000,
  css: `
.woodenCow {
  --u: clamp(8px, 0.94vw, 12px);
  --wl: var(--fgColor-attention, #9a6700);
  --stone: var(--bgColor-muted, #f6f8fa);
  --mortar: var(--borderColor-default, #d1d9e0);
  font-size: var(--u);
  animation: woodenCow-scene var(--show) both;
}
.woodenCow-land { z-index: 1; left: 0; bottom: 0; width: 100vw; height: 40vh; }
.woodenCow-gateway { z-index: 2; }
.woodenCow-giant { z-index: 3; }
.woodenCow-gate { z-index: 4; }
.woodenCow-guard, .woodenCow-board { z-index: 5; }
.woodenCow-crew { z-index: 6; }
.woodenCow-counter { z-index: 7; }
.woodenCow i, .woodenCow b, .woodenCow em { font-style: normal; }
@keyframes woodenCow-scene { 0% { opacity: 0; } 3%, 93% { opacity: 1; } 99%, 100% { opacity: 0; } }

/* The land: a road, two trees outside the wall, the town's rooftops behind it. */
.woodenCow-land > * { position: absolute; }
.woodenCow-road { left: 0; right: 0; bottom: 14px; border-top: 2px dashed var(--borderColor-default, #d1d9e0); }
.woodenCow-tree { left: 3vw; bottom: 16px; width: 0.9em; height: 6em; background: var(--fgColor-muted, #59636e); opacity: 0.6; }
.woodenCow-tree::before {
  content: "";
  position: absolute;
  left: -2.6em;
  bottom: 4.4em;
  width: 6em;
  height: 6em;
  border-radius: 50% 50% 45% 45%;
  background: radial-gradient(circle at 35% 35%, var(--bgColor-success-muted, #dafbe1) 0 30%, transparent 31%), var(--fgColor-success, #1a7f37);
}
.woodenCow-tree2 { left: 12vw; scale: 0.7; transform-origin: 50% 100%; }
.woodenCow-town { left: calc(48vw + 10 * var(--u)); right: 0; bottom: 16px; display: flex; align-items: flex-end; justify-content: space-around; opacity: 0.55; }
.woodenCow-town i {
  position: relative;
  width: 5em;
  height: calc(var(--h) * 1em);
  margin-top: 3em;
  border: 0.15em solid var(--fgColor-muted, #59636e);
  border-bottom: 0;
  background:
    linear-gradient(90deg, transparent 0.9em, var(--bgColor-attention-muted, #fff8c5) 0.9em 2.1em, transparent 2.1em 2.9em, var(--bgColor-attention-muted, #fff8c5) 2.9em 4.1em, transparent 4.1em) 0 1em / 100% 1.4em no-repeat,
    linear-gradient(var(--fgColor-muted, #59636e), var(--fgColor-muted, #59636e)) 50% 100% / 1.4em 2.2em no-repeat,
    var(--stone);
}
.woodenCow-town i::before {
  content: "";
  position: absolute;
  left: -0.8em;
  right: -0.8em;
  bottom: 100%;
  height: 3em;
  background: var(--fgColor-danger, #d1242f);
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
}

/* Wood: planks with grain, a knot here and there, butt joints and rivets, laid flat or stood up. */
.woodenCow-wood { position: absolute; display: flex; flex-direction: column; box-sizing: border-box; overflow: hidden; border: 0.2em solid var(--wl); background: var(--bgColor-default, #ffffff); }
.woodenCow-tall { flex-direction: row; }
.woodenCow-plank {
  flex: 1;
  border-bottom: 0.14em solid var(--wl);
  background:
    radial-gradient(circle at 0.55em 50%, var(--fgColor-muted, #59636e) 0 0.17em, transparent 0.21em) 0 0 / 7em 100%,
    radial-gradient(circle at 6.45em 50%, var(--fgColor-muted, #59636e) 0 0.17em, transparent 0.21em) 0 0 / 7em 100%,
    linear-gradient(90deg, var(--wl) 0 0.14em, transparent 0.14em) 0 0 / 7em 100%,
    radial-gradient(ellipse 1em 0.3em at 62% 55%, var(--wl) 0 25%, var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4)) 30% 65%, transparent 70%),
    repeating-linear-gradient(178.6deg, transparent 0 0.34em, var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4)) 0.34em 0.44em),
    repeating-linear-gradient(181.2deg, transparent 0 0.57em, var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4)) 0.57em 0.64em),
    linear-gradient(var(--bgColor-attention-muted, #fff8c5), var(--bgColor-attention-muted, #fff8c5));
}
.woodenCow-plank:nth-child(even) { background-position: 3.5em 0, 3.5em 0, 3.5em 0, -3em 0, 0 0, 0 0, 0 0; background-color: var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4)); }
.woodenCow-plank:last-child { border: 0; }
.woodenCow-tall .woodenCow-plank {
  border-bottom: 0;
  border-right: 0.14em solid var(--wl);
  background:
    radial-gradient(circle at 50% 0.6em, var(--fgColor-muted, #59636e) 0 0.17em, transparent 0.21em) 0 0 / 100% 6em,
    repeating-linear-gradient(88.6deg, transparent 0 0.34em, var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4)) 0.34em 0.44em),
    repeating-linear-gradient(91.2deg, transparent 0 0.57em, var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4)) 0.57em 0.64em),
    linear-gradient(var(--bgColor-attention-muted, #fff8c5), var(--bgColor-attention-muted, #fff8c5));
}
.woodenCow-tall .woodenCow-plank:nth-child(even) { background-color: var(--borderColor-attention-muted, rgba(212, 167, 44, 0.4)); }
.woodenCow-tall .woodenCow-plank:last-child { border: 0; }

/* The wooden cow, 26 units long, on a cart of four spoked wheels. */
.woodenCow-giant { width: 26em; height: 25em; animation: woodenCow-roll var(--show) both, woodenCow-rock var(--show) both, woodenCow-scene var(--show) both; transform-origin: 50% 100%; }
.woodenCow-giant > * { position: absolute; }
.woodenCow-cart { left: 0.4em; bottom: 2.2em; width: 25.2em; height: 1.6em; border-radius: 0.3em; }
.woodenCow-wheel {
  bottom: 0;
  width: 3.8em;
  height: 3.8em;
  box-sizing: border-box;
  border: 0.4em solid var(--wl);
  border-radius: 50%;
  background:
    radial-gradient(circle, var(--fgColor-muted, #59636e) 0 0.35em, var(--wl) 0.36em 0.65em, transparent 0.66em),
    repeating-conic-gradient(var(--wl) 0 7deg, transparent 7deg 45deg),
    var(--bgColor-default, #ffffff);
  animation: woodenCow-spin var(--show) both;
}
.woodenCow-wheel:nth-of-type(1) { left: 1.2em; }
.woodenCow-wheel:nth-of-type(2) { left: 6.4em; }
.woodenCow-wheel:nth-of-type(3) { left: 15.6em; }
.woodenCow-wheel:nth-of-type(4) { left: 20.8em; }
.woodenCow-leg { bottom: 3.6em; width: 2.2em; height: 5.6em; border-bottom: 0.9em solid var(--fgColor-muted, #59636e); border-radius: 0.2em 0.2em 0.4em 0.4em; }
.woodenCow-far1 { left: 5.2em; filter: brightness(0.85); }
.woodenCow-far2 { left: 18.4em; filter: brightness(0.85); }
.woodenCow-near1 { left: 3.4em; }
.woodenCow-near2 { left: 16.4em; }
.woodenCow-body { left: 1.8em; bottom: 8.6em; width: 19.4em; height: 8.6em; border-width: 0.25em; border-radius: 1.8em 1.2em 1.5em 1.6em; }
.woodenCow-neck { left: 16.6em; bottom: 14em; width: 4.4em; height: 6.4em; transform: skewX(-14deg); transform-origin: 50% 100%; }
.woodenCow-head { left: 17.6em; bottom: 18.6em; width: 7.6em; height: 5em; border-radius: 1em 0.8em 0.6em 1.6em; }
.woodenCow-snout {
  left: 23em;
  bottom: 18.2em;
  width: 3em;
  height: 3.6em;
  box-sizing: border-box;
  border: 0.2em solid var(--wl);
  border-radius: 0.8em 1.2em 1.4em 1em;
  background:
    radial-gradient(ellipse 0.3em 0.45em at 35% 62%, var(--fgColor-default, #1f2328) 90%, transparent 100%),
    radial-gradient(ellipse 0.3em 0.45em at 72% 62%, var(--fgColor-default, #1f2328) 90%, transparent 100%),
    var(--bgColor-danger-muted, #ffebe9);
  background-color: var(--bgColor-default, #ffffff);
}
.woodenCow-snout::after { content: ""; position: absolute; left: 0.4em; right: 0.5em; bottom: 0.4em; height: 0.5em; border-bottom: 0.15em solid var(--fgColor-default, #1f2328); border-radius: 0 0 50% 50%; }
/* A painted eye, wide and innocent, with three lashes. */
.woodenCow-eye { position: absolute; left: 3.4em; top: 1em; width: 1.3em; height: 1.3em; box-sizing: border-box; border: 0.15em solid var(--fgColor-default, #1f2328); border-radius: 50%; background: radial-gradient(circle at 60% 55%, var(--fgColor-default, #1f2328) 0 0.28em, transparent 0.3em), var(--bgColor-default, #ffffff); animation: woodenCow-eye var(--show) step-end both; }
.woodenCow-eye::before { content: ""; position: absolute; left: 0; top: -0.6em; width: 1.1em; height: 0.5em; background: repeating-linear-gradient(100deg, transparent 0 0.25em, var(--fgColor-default, #1f2328) 0.25em 0.37em); }
.woodenCow-ear { left: 16.4em; bottom: 22em; width: 2.8em; height: 1.3em; border: 0.2em solid var(--wl); border-radius: 50% 10% 50% 50%; background: var(--bgColor-danger-muted, #ffebe9); background-color: var(--bgColor-default, #ffffff); rotate: -24deg; }
.woodenCow-horn { left: 19.4em; bottom: 23.2em; width: 0.9em; height: 1.9em; border-radius: 60% 40% 10% 10%; background: var(--fgColor-muted, #59636e); rotate: -12deg; }
.woodenCow-horn2 { left: 21.6em; rotate: 14deg; }
.woodenCow-spot { position: absolute; left: 3em; top: 1.2em; width: 4.4em; height: 3em; border-radius: 48% 52% 40% 60% / 55% 40% 60% 45%; background: var(--fgColor-default, #1f2328); opacity: 0.7; }
.woodenCow-spot2 { left: 12.4em; top: 3.6em; width: 3.4em; height: 2.6em; rotate: 30deg; }
.woodenCow-spot3 { left: 0.6em; top: 0.4em; width: 2.2em; height: 1.8em; }
.woodenCow-tail { left: -0.6em; bottom: 12.6em; width: 2.4em; height: 3.4em; border: 0.32em solid var(--wl); border-color: var(--wl) transparent transparent var(--wl); border-radius: 50%; rotate: -20deg; animation: woodenCow-wag 900ms ease-in-out infinite alternate; transform-origin: 100% 0; }
.woodenCow-tail::after { content: ""; position: absolute; left: -0.6em; bottom: -0.6em; width: 0.9em; height: 1.4em; border-radius: 50% 50% 40% 40%; background: repeating-linear-gradient(90deg, var(--wl) 0 0.15em, transparent 0.15em 0.28em); }
/* A gift ribbon round her neck, tied in a bow, with the tag hanging from it. */
.woodenCow-band { left: 16.2em; bottom: 16.4em; width: 5.2em; height: 1em; background: var(--fgColor-danger, #d1242f); transform: skewX(-14deg); }
.woodenCow-bow { left: 18.6em; bottom: 15.6em; width: 3.4em; height: 2.4em; }
.woodenCow-bow::before, .woodenCow-bow::after {
  content: "";
  position: absolute;
  top: 0.3em;
  width: 1.6em;
  height: 1.4em;
  box-sizing: border-box;
  border: 0.35em solid var(--fgColor-danger, #d1242f);
  border-radius: 50%;
}
.woodenCow-bow::before { left: 0; rotate: -20deg; }
.woodenCow-bow::after { right: 0; rotate: 20deg; }
.woodenCow-tag { left: 15.2em; bottom: 7.4em; width: 10.4em; height: 8.6em; transform-origin: 50% 0; animation: woodenCow-sway 1400ms ease-in-out infinite alternate; }
.woodenCow-tag::before { content: ""; position: absolute; left: calc(50% - 0.08em); top: 0; height: 5.2em; border-left: 0.16em solid var(--fgColor-muted, #59636e); }
.woodenCow-card { position: absolute; left: 0; right: 0; bottom: 0; height: 3.6em; transform-style: preserve-3d; animation: woodenCow-flipTag var(--show) both; }
.woodenCow-face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 0.15em solid var(--fgColor-muted, #59636e);
  border-radius: 0.3em 0.3em 0.3em 0.3em;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 600 1em/1.25 ${SANS};
  backface-visibility: hidden;
}
.woodenCow-face b { font-weight: 800; font-size: 1.15em; }
.woodenCow-face span { color: var(--fgColor-muted, #59636e); }
.woodenCow-face::before { content: ""; position: absolute; left: calc(50% - 0.3em); top: 0.25em; width: 0.6em; height: 0.6em; box-sizing: border-box; border: 0.12em solid var(--fgColor-muted, #59636e); border-radius: 50%; }
.woodenCow-back { flex-direction: row; gap: 0.6em; transform: rotateY(180deg); font: 800 1.35em/1 ${MONO}; border-color: var(--fgColor-danger, #d1242f); }
.woodenCow-plus { color: var(--fgColor-success, #1a7f37); }
.woodenCow-minus { color: var(--fgColor-danger, #d1242f); }
/* The hatch in her belly, its door, and who peeks out of the dark behind it. */
.woodenCow-hatch { position: absolute; left: 4.8em; bottom: 0.5em; width: 5.6em; height: 4.4em; box-sizing: border-box; border: 0.18em solid var(--wl); background: var(--wl); perspective: 14em; }
.woodenCow-peek { position: absolute; left: 0.6em; top: 0.6em; margin: 0; color: var(--bgColor-default, #ffffff); font: 800 1.1em/1.1 ${MONO}; white-space: pre; animation: woodenCow-peek var(--show) both; }
.woodenCow-door { inset: -0.18em; border-width: 0.18em; transform-origin: 0 50%; animation: woodenCow-door var(--show) both; }
.woodenCow-ring { position: absolute; right: 0.5em; top: calc(50% - 0.5em); width: 0.8em; height: 0.8em; box-sizing: border-box; border: 0.18em solid var(--fgColor-muted, #59636e); border-radius: 50%; }
.woodenCow-ladder {
  left: 7.4em;
  bottom: 0;
  width: 2.6em;
  height: 9.4em;
  box-sizing: border-box;
  border: solid var(--wl);
  border-width: 0 0.22em;
  background: repeating-linear-gradient(0deg, transparent 0 1em, var(--wl) 1em 1.3em);
  transform-origin: 50% 0;
  animation: woodenCow-ladder var(--show) both;
}
.woodenCow-dust { left: -1em; bottom: 0; width: 5em; height: 2.4em; border-radius: 50%; background: radial-gradient(circle at 30% 60%, var(--fgColor-muted, #59636e) 0 20%, transparent 45%), radial-gradient(circle at 65% 50%, var(--fgColor-muted, #59636e) 0 18%, transparent 42%); animation: woodenCow-dust var(--show) both; }
.woodenCow-dust2 { left: 19em; }
.woodenCow-sfx { color: var(--fgColor-muted, #59636e); font: italic 700 1.2em/1 ${SANS}; white-space: nowrap; opacity: 0; }
.woodenCow-creak { left: 1em; bottom: 6.2em; rotate: -6deg; animation: woodenCow-creak var(--show) both; }
.woodenCow-shh { left: 7.6em; bottom: 13.8em; animation: woodenCow-shh var(--show) both; }

/* The innocent cow who pushes her, halo on, whistling. */
.woodenCow-pusher { right: 100%; bottom: 0; display: flex; flex-direction: column; align-items: flex-start; font-size: 12px; animation: woodenCow-pusher var(--show) both; }
.woodenCow-pusher .body { transform-origin: 100% 100%; animation: woodenCow-push var(--show) both; }
.woodenCow-pusher .moo { margin-left: 30px; animation: woodenCow-moo var(--show) both; }
.woodenCow-halo { position: absolute; left: calc(12px + 7.1em); top: calc(6px - 0.7em); width: 2.8em; height: 0.75em; box-sizing: border-box; border: 0.22em solid var(--fgColor-attention, #9a6700); border-radius: 50%; animation: woodenCow-halo 700ms ease-in-out infinite alternate; }
.woodenCow-note { position: absolute; left: calc(12px + 10.4em); top: 0; color: var(--fgColor-accent, #0969da); font: 700 14px/1 ${SANS}; animation: woodenCow-note 1200ms ease-out infinite; }
.woodenCow-note2 { animation-delay: -600ms; left: calc(12px + 11.4em); }

/* The gatehouse: the passage and portcullis behind her, the stone front with its arch in front of her. */
.woodenCow-gateway, .woodenCow-gate { left: calc(48vw - 9 * var(--u)); width: 18em; }
.woodenCow-gateway { height: 25.2em; overflow: hidden; }
.woodenCow-gateway > *, .woodenCow-gate > * { position: absolute; }
.woodenCow-passage {
  left: 4.5em;
  bottom: 0;
  width: 9em;
  height: 25em;
  background:
    radial-gradient(ellipse 3.2em 9em at 50% 100%, var(--bgColor-default, #ffffff) 0 60%, transparent 100%),
    repeating-linear-gradient(0deg, var(--mortar) 0 0.12em, transparent 0.12em 2em),
    var(--bgColor-neutral-muted, rgba(129, 139, 152, 0.2));
  background-color: var(--stone);
}
.woodenCow-portcullis {
  left: 4.4em;
  bottom: 0;
  width: 9.2em;
  height: 25.4em;
  background:
    repeating-linear-gradient(90deg, transparent 0 1em, var(--fgColor-muted, #59636e) 1em 1.5em),
    repeating-linear-gradient(0deg, transparent 0 2em, var(--fgColor-muted, #59636e) 2em 2.45em);
  clip-path: polygon(0 0, 100% 0, 100% 97%, 95% 100%, 89% 97%, 83% 100%, 77% 97%, 71% 100%, 65% 97%, 59% 100%, 53% 97%, 47% 100%, 41% 97%, 35% 100%, 29% 97%, 23% 100%, 17% 97%, 11% 100%, 5% 97%, 0 100%);
  animation: woodenCow-raise var(--show) both;
}
.woodenCow-gate { height: 32.4em; }
.woodenCow-wall {
  left: 0;
  bottom: 0;
  width: 18em;
  height: 30em;
  display: flex;
  flex-direction: column;
  background: var(--stone);
  clip-path: polygon(${archPolygon()});
}
.woodenCow-wall > i { flex: 1; border-bottom: 0.16em solid var(--mortar); background: repeating-linear-gradient(90deg, var(--mortar) 0 0.16em, transparent 0.16em 3.6em); }
.woodenCow-wall > i:nth-child(even) { background-position: 1.8em 0; }
.woodenCow-wall::after { content: ""; position: absolute; inset: 0; box-shadow: inset 0 0 0 0.25em var(--fgColor-muted, #59636e); }
.woodenCow-rim, .woodenCow-slit { position: absolute; }
.woodenCow-rim { left: 3.7em; bottom: 0; width: 10.6em; height: 25.8em; box-sizing: border-box; border: 0.8em solid var(--fgColor-muted, #59636e); border-bottom: 0; border-radius: 5.3em 5.3em 0 0; opacity: 0.85; }
.woodenCow-key { left: 8.1em; bottom: 24.6em; width: 1.8em; height: 1.8em; background: var(--fgColor-muted, #59636e); clip-path: polygon(0 0, 100% 0, 80% 100%, 20% 100%); }
.woodenCow-slit { left: 1.6em; bottom: 15em; width: 0.7em; height: 3.2em; border-radius: 0.35em; background: var(--fgColor-muted, #59636e); }
.woodenCow-slit2 { left: auto; right: 1.6em; }
.woodenCow-merlons { left: 0; bottom: 29.8em; width: 18em; height: 2.6em; display: flex; justify-content: space-between; }
.woodenCow-merlons i { width: 2.6em; box-sizing: border-box; border: 0.25em solid var(--fgColor-muted, #59636e); border-bottom: 0; background: linear-gradient(transparent calc(50% - 0.06em), var(--mortar) calc(50% - 0.06em) calc(50% + 0.06em), transparent calc(50% + 0.06em)), var(--stone); }
.woodenCow-sign {
  left: 2.6em;
  bottom: 26.6em;
  width: 12.8em;
  padding: 0.35em 0;
  border: 0.2em solid var(--wl);
  border-radius: 0.3em;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 800 1.05em/1.1 ${SANS};
  text-align: center;
  white-space: nowrap;
  transform-origin: 0.6em 0.4em;
  animation: woodenCow-sign var(--show) both;
}
.woodenCow-sign::before, .woodenCow-sign::after { content: ""; position: absolute; top: 0.25em; width: 0.4em; height: 0.4em; border-radius: 50%; background: var(--fgColor-muted, #59636e); }
.woodenCow-sign::before { left: 0.25em; }
.woodenCow-sign::after { right: 0.25em; }
.woodenCow-pole { right: 0.8em; bottom: 32.2em; height: 7em; border-left: 0.25em solid var(--fgColor-muted, #59636e); }
.woodenCow-flag {
  right: -4.8em;
  bottom: 36.4em;
  width: 5.6em;
  padding: 0.3em 0 0.3em 0.6em;
  box-sizing: border-box;
  background: var(--fgColor-accent, #0969da);
  color: var(--bgColor-default, #ffffff);
  font: 700 1.1em/1 ${MONO};
  clip-path: polygon(0 0, 100% 0, 82% 50%, 100% 100%, 0 100%);
  transform-origin: 0 50%;
  animation: woodenCow-flag 800ms ease-in-out infinite alternate;
}
.woodenCow-lamp { left: -1.2em; bottom: 12em; width: 1.1em; height: 1.6em; border: 0.18em solid var(--fgColor-muted, #59636e); border-radius: 0.3em 0.3em 0.1em 0.1em; background: var(--bgColor-attention-muted, #fff8c5); box-shadow: 0 0 1.2em 0.3em var(--bgColor-attention-muted, #fff8c5); }
.woodenCow-clank { left: 18.6em; bottom: 26em; color: var(--fgColor-muted, #59636e); animation: woodenCow-clank var(--show) both; }

/* The guard on the battlement, facing the road, in a helmet with a plume. */
.woodenCow-guard { left: calc(48vw - 6.4 * var(--u)); bottom: calc(16px + 32.2 * var(--u)); }
.woodenCow-figure { position: relative; transform-origin: 50% 100%; animation: woodenCow-guard var(--show) both; }
.woodenCow-sentry { font-size: calc(var(--u) * 0.92); animation: none; }
.woodenCow-eyes, .woodenCow-muzzle { position: relative; }
.woodenCow-eyes > :not(:first-child), .woodenCow-muzzle > :not(:first-child) { position: absolute; left: 0; top: 0; opacity: 0; }
.woodenCow-eyes > :nth-child(1) { animation: woodenCow-open var(--show) step-end both; }
.woodenCow-eyes > :nth-child(2) { animation: woodenCow-squint var(--show) step-end both; }
.woodenCow-eyes > :nth-child(3) { animation: woodenCow-shock var(--show) step-end both; font-weight: 800; }
.woodenCow-muzzle > :nth-child(1) { animation: woodenCow-calm var(--show) step-end both; }
.woodenCow-muzzle > :nth-child(2) { animation: woodenCow-shock var(--show) step-end both; }
.woodenCow-muzzle > :nth-child(3) { top: 1.15em; animation: woodenCow-shock var(--show) step-end both, woodenCow-jaw var(--show) both; }
.woodenCow-helmet {
  position: absolute;
  left: calc(12px + 0.25em);
  top: calc(6px - 0.55em);
  width: 3.3em;
  height: 1.3em;
  border-radius: 1.6em 1.6em 0.15em 0.15em;
  background: linear-gradient(transparent 70%, var(--fgColor-default, #1f2328) 70% 85%, transparent 85%), radial-gradient(circle at 35% 30%, var(--bgColor-default, #ffffff) 0 12%, transparent 30%), var(--fgColor-muted, #59636e);
  animation: woodenCow-helmet var(--show) both;
}
.woodenCow-helmet::before { content: ""; position: absolute; left: 0.9em; bottom: 90%; width: 1.6em; height: 1em; border-radius: 1em 1em 0.2em 0.2em; background: var(--fgColor-danger, #d1242f); rotate: -14deg; }
.woodenCow-say {
  position: absolute;
  right: calc(100% + 5.6 * var(--u));
  top: -1em;
  padding: 0.25em 0.6em;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 1em;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 600 1.1em/1.3 ${SANS};
  white-space: nowrap;
  opacity: 0;
}
.woodenCow-say:nth-child(1) { animation: woodenCow-hmm var(--show) both; }
.woodenCow-say:nth-child(2) { animation: woodenCow-fine var(--show) both; }
.woodenCow-say:nth-child(3) { right: auto; left: 4em; top: -2.6em; color: var(--fgColor-danger, #d1242f); font-weight: 800; animation: woodenCow-gasp var(--show) both; }

/* Her clipboard, the stamp, and the approval. */
.woodenCow-board { left: calc(48vw - 12.4 * var(--u)); bottom: calc(16px + 32.8 * var(--u)); width: 6em; height: 7.8em; animation: woodenCow-board var(--show) both, woodenCow-scene var(--show) both; }
.woodenCow-board > * { position: absolute; }
.woodenCow-flip { inset: 0; transform-style: preserve-3d; animation: woodenCow-flip var(--show) both; }
.woodenCow-sheet {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25em;
  padding: 1.2em 0.5em 0.4em;
  box-sizing: border-box;
  border: 0.35em solid var(--wl);
  border-radius: 0.4em;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-muted, #59636e);
  font: 600 0.82em/1.1 ${SANS};
  white-space: nowrap;
  backface-visibility: hidden;
}
.woodenCow-sheet b { color: var(--fgColor-default, #1f2328); font: 800 1.15em/1 ${SANS}; letter-spacing: 0.05em; text-align: center; }
.woodenCow-sheet::before { content: ""; position: absolute; left: calc(50% - 1.1em); top: -0.6em; width: 2.2em; height: 1em; border-radius: 0.3em; background: var(--fgColor-muted, #59636e); }
.woodenCow-blank { display: grid; place-items: center; text-align: center; white-space: pre; font-style: italic; transform: rotateY(180deg); }
.woodenCow-ok { position: absolute; left: 0.1em; top: 3.6em; padding: 0.1em 0.2em; border: 0.15em solid var(--fgColor-success, #1a7f37); border-radius: 0.2em; color: var(--fgColor-success, #1a7f37); background: var(--bgColor-default, #ffffff); font: 800 1em/1 ${MONO}; rotate: -16deg; animation: woodenCow-ok var(--show) both; }
.woodenCow-stamp { left: 1.6em; top: -6em; width: 2.8em; height: 4em; opacity: 0; animation: woodenCow-stamp var(--show) both; }
.woodenCow-stamp::before { content: ""; position: absolute; left: 0.8em; top: 0; width: 1.2em; height: 2.8em; border-radius: 0.6em 0.6em 0.2em 0.2em; background: var(--wl); }
.woodenCow-stamp::after { content: ""; position: absolute; left: 0; bottom: 0; width: 2.8em; height: 1.2em; border-radius: 0.2em; background: var(--fgColor-success, #1a7f37); }
.woodenCow-approved {
  left: -6em;
  top: -4.4em;
  padding: 0.25em 0.6em;
  border: 0.25em solid var(--fgColor-success, #1a7f37);
  border-radius: 0.4em;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-success, #1a7f37);
  font: 800 1.8em/1 ${MONO};
  white-space: nowrap;
  rotate: -10deg;
  opacity: 0;
  animation: woodenCow-approved var(--show) both;
}
.woodenCow-thud { left: -11em; bottom: 8.4em; animation: woodenCow-thud var(--show) both; }

/* The crew: each little cow climbs down the ladder, mills on the road, then runs. */
.woodenCow-crew { left: calc(48vw + 15.8 * var(--u)); width: 0; height: 0; }
.woodenCow-runner { position: absolute; left: 0; bottom: 0; animation: woodenCow-scatter var(--show) calc(var(--i) * 14ms) both; }
.woodenCow-climber {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: woodenCow-climb ${CREW_CLIMB}ms ease-in-out calc(${CREW_START}ms + var(--i) * ${CREW_GAP}ms) both;
}
.woodenCow-climber .cow { padding: calc(var(--u) * 0.2) calc(var(--u) * 0.45); border-radius: calc(var(--u) * 0.5); font-size: calc(var(--u) * 0.5); animation-duration: 160ms; }
.woodenCow-west .cow { scale: -1 1; }
.woodenCow-file {
  margin-bottom: -2px;
  padding: 0 0.3em;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 0.25em;
  background: var(--bgColor-muted, #f6f8fa);
  color: var(--fgColor-default, #1f2328);
  font: 600 0.68em/1.35 ${SANS};
  white-space: nowrap;
  rotate: -4deg;
}
.woodenCow-runner:nth-child(even) .woodenCow-file { rotate: 5deg; }

/* The counter in the corner. */
.woodenCow-counter {
  top: 16px;
  right: 16px;
  bottom: auto;
  left: auto;
  gap: 2px;
  padding: 8px 14px 10px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 10px;
  background: var(--bgColor-default, #ffffff);
  box-shadow: var(--shadow-floating-small, 0 1px 3px rgba(31, 35, 40, 0.12));
  font-size: 12px;
  animation: woodenCow-counter var(--show) both;
}
.woodenCow-label { color: var(--fgColor-muted, #59636e); font: 600 12px/1.3 ${SANS}; }
.woodenCow-row { display: flex; align-items: center; gap: 12px; }
.woodenCow-num { display: grid; min-width: 5ch; color: var(--fgColor-default, #1f2328); font: 800 28px/1 ${MONO}; animation: woodenCow-tick 160ms steps(2) calc(var(--show) * ${COUNT_FROM / 100}) 30 alternate both; }
.woodenCow-num > * { grid-area: 1 / 1; opacity: 0; }
.woodenCow-num .woodenCow-huge { color: var(--fgColor-danger, #d1242f); }
.woodenCow-bar { display: flex; gap: 2px; }
.woodenCow-bar i { width: 10px; height: 10px; border-radius: 2px; background: var(--bgColor-neutral-muted, rgba(129, 139, 152, 0.2)); animation: woodenCow-green var(--show) step-end both; }
.woodenCow-bar i:nth-child(1) { animation: none; background: var(--fgColor-success, #1a7f37); }
.woodenCow-bar i:nth-child(3) { animation-delay: calc(var(--show) * 0.05); }
.woodenCow-bar i:nth-child(4) { animation-delay: calc(var(--show) * 0.1); }
.woodenCow-bar i:nth-child(5) { animation-delay: calc(var(--show) * 0.15); }
${countFrames()}
${rockFrames()}

@keyframes woodenCow-roll {
  0%, 3% { transform: translateX(calc(-26em - 220px)); animation-timing-function: cubic-bezier(0.45, 0, 0.4, 1); }
  24%, 46% { transform: translateX(calc(48vw - 36em)); animation-timing-function: cubic-bezier(0.45, 0, 0.4, 1); }
  58%, 100% { transform: translateX(calc(48vw + 10em)); }
}
@keyframes woodenCow-spin {
  0%, 3% { rotate: 0deg; animation-timing-function: cubic-bezier(0.45, 0, 0.4, 1); }
  24%, 46% { rotate: 1500deg; animation-timing-function: cubic-bezier(0.45, 0, 0.4, 1); }
  58%, 100% { rotate: 2160deg; }
}
@keyframes woodenCow-wag { from { rotate: -30deg; } to { rotate: -8deg; } }
@keyframes woodenCow-sway { from { rotate: -5deg; } to { rotate: 5deg; } }
@keyframes woodenCow-flipTag { 0%, 79% { transform: perspective(30em) rotateY(0deg); } 81.5% { transform: perspective(30em) rotateY(200deg); } 83%, 100% { transform: perspective(30em) rotateY(180deg); } }
@keyframes woodenCow-eye { 0% { scale: 1 1; } 62% { scale: 1 0.15; } 63% { scale: 1 1; } }
@keyframes woodenCow-door {
  0%, 30% { transform: rotateY(0deg); }
  30.6% { transform: rotateY(-14deg); } 31.2% { transform: rotateY(0deg); } 31.8% { transform: rotateY(-10deg); } 32.4% { transform: rotateY(0deg); }
  60% { transform: rotateY(0deg); } 61% { transform: rotateY(-28deg); } 61.8% { transform: rotateY(-20deg); }
  63.4% { transform: rotateY(-118deg); } 64.2%, 100% { transform: rotateY(-108deg); }
}
@keyframes woodenCow-peek { 0%, 30% { opacity: 0; } 30.6%, 32.4% { opacity: 1; } 33%, 61% { opacity: 0; } 62%, 66% { opacity: 1; } 66.5%, 100% { opacity: 0.4; } }
@keyframes woodenCow-ladder { 0%, 63.4% { transform: scaleY(0); opacity: 0; } 63.5% { opacity: 1; } 65.2% { transform: scaleY(1.06); } 66%, 100% { transform: scaleY(1); opacity: 1; } }
@keyframes woodenCow-dust {
  0%, 22% { opacity: 0; scale: 0.4; } 24% { opacity: 0.5; scale: 1; } 28% { opacity: 0; scale: 1.5; }
  56% { opacity: 0; scale: 0.4; } 58% { opacity: 0.5; scale: 1; } 62%, 100% { opacity: 0; scale: 1.5; }
}
@keyframes woodenCow-creak { 0%, 60% { opacity: 0; translate: 0 0; } 61% { opacity: 1; } 65% { opacity: 1; translate: -0.4em -0.6em; } 67%, 100% { opacity: 0; } }
@keyframes woodenCow-shh { 0%, 30.4% { opacity: 0; scale: 0.6; } 31% { opacity: 1; scale: 1; } 34% { opacity: 1; } 35.5%, 100% { opacity: 0; } }
@keyframes woodenCow-pusher { 0%, 87% { translate: 0 0; } 95%, 100% { translate: 85vw 0; } }
@keyframes woodenCow-push { 0%, 3% { rotate: 0deg; } 5%, 23% { rotate: 7deg; } 26%, 45% { rotate: 0deg; } 47%, 57% { rotate: 7deg; } 60%, 86% { rotate: 0deg; } 88%, 100% { rotate: -6deg; } }
@keyframes woodenCow-moo { 0%, 12% { opacity: 0; scale: 0.6; } 13.5% { opacity: 1; scale: 1; } 33% { opacity: 1; } 35%, 100% { opacity: 0; } }
@keyframes woodenCow-halo { from { translate: 0 0; } to { translate: 0 -3px; } }
@keyframes woodenCow-note { from { opacity: 1; translate: 0 0; } to { opacity: 0; translate: 10px -28px; } }
@keyframes woodenCow-raise {
  0%, 40% { transform: translateY(0); }
  41% { transform: translateY(-3em); } 41.6% { transform: translateY(-2.4em); }
  45.5% { transform: translateY(-24.8em); } 46%, 100% { transform: translateY(-24.4em); }
}
@keyframes woodenCow-clank { 0%, 40% { opacity: 0; } 41%, 45% { opacity: 1; } 46.5%, 100% { opacity: 0; } }
@keyframes woodenCow-sign {
  0%, 77% { rotate: 0deg; }
  78.5% { rotate: 34deg; animation-timing-function: ease-out; } 80% { rotate: 18deg; } 81.5% { rotate: 28deg; } 83%, 100% { rotate: 24deg; }
}
@keyframes woodenCow-flag { from { transform: skewY(-4deg) scaleX(0.94); } to { transform: skewY(4deg) scaleX(1); } }

@keyframes woodenCow-guard {
  0%, 2% { transform: translateY(30px); opacity: 0; } 5% { transform: translateY(0); opacity: 1; }
  20% { transform: rotate(0deg); } 23%, 29% { transform: rotate(-7deg) translateX(-6px); }
  34% { transform: rotate(0deg); } 34.8% { transform: translateY(-6px); } 35.6% { transform: translateY(0); } 36.4% { transform: translateY(-6px); } 37.2% { transform: translateY(0); }
  75.8% { transform: translateY(0); } 76.6% { transform: translateY(-16px); } 77.6% { transform: translateY(0); }
  87% { transform: translateY(0) rotate(0deg); opacity: 1; }
  88% { transform: translateY(-6px) rotate(8deg); }
  92%, 100% { transform: translateY(70px) rotate(70deg); opacity: 0; }
}
@keyframes woodenCow-open { 0% { opacity: 1; } 24% { opacity: 0; } 33% { opacity: 1; } 76% { opacity: 0; } }
@keyframes woodenCow-squint { 0% { opacity: 0; } 24% { opacity: 1; } 33% { opacity: 0; } }
@keyframes woodenCow-shock { 0% { opacity: 0; } 76% { opacity: 1; } }
@keyframes woodenCow-calm { 0% { opacity: 1; } 76% { opacity: 0; } }
@keyframes woodenCow-jaw { 0%, 76% { translate: 0 -0.5em; } 77.5%, 100% { translate: 0 0.15em; } }
@keyframes woodenCow-helmet { 0%, 76% { translate: 0 0; rotate: 0deg; } 77% { translate: 0 -1.4em; rotate: -12deg; } 78.5%, 100% { translate: 0 -0.2em; rotate: 8deg; } }
@keyframes woodenCow-hmm { 0%, 23% { opacity: 0; } 24%, 29.5% { opacity: 1; } 30.5%, 100% { opacity: 0; } }
@keyframes woodenCow-fine { 0%, 34% { opacity: 0; } 34.6%, 39.5% { opacity: 1; } 40.5%, 100% { opacity: 0; } }
@keyframes woodenCow-gasp { 0%, 76% { opacity: 0; scale: 0.5; } 77% { opacity: 1; scale: 1.3; } 78%, 86% { opacity: 1; scale: 1; } 87.5%, 100% { opacity: 0; } }

@keyframes woodenCow-board {
  0%, 2% { transform: translateY(30px); } 5% { transform: none; }
  23% { transform: none; } 25%, 29% { transform: rotate(-10deg) translateX(-4px); } 34%, 76.6% { transform: none; }
  80.6% { transform: translate(calc(-2 * var(--u)), calc(33.6 * var(--u))) rotate(-250deg); animation-timing-function: ease-out; }
  81.8% { transform: translate(calc(-2.4 * var(--u)), calc(32.6 * var(--u))) rotate(-262deg); animation-timing-function: ease-in; }
  82.8%, 100% { transform: translate(calc(-2.6 * var(--u)), calc(33.6 * var(--u))) rotate(-270deg); }
}
@keyframes woodenCow-flip { 0%, 29.5% { transform: perspective(24em) rotateY(0deg); } 31% { transform: perspective(24em) rotateY(180deg); } 32.5% { transform: perspective(24em) rotateY(180deg); } 34%, 100% { transform: perspective(24em) rotateY(360deg); } }
@keyframes woodenCow-stamp { 0%, 35% { opacity: 0; translate: 0 -2em; } 36% { opacity: 1; translate: 0 -2em; animation-timing-function: ease-in; } 37.4% { translate: 0 5.4em; } 37.8% { translate: 0 5.2em; } 39% { opacity: 1; translate: 0 -2em; } 40%, 100% { opacity: 0; translate: 0 -3em; } }
@keyframes woodenCow-ok { 0%, 37.3% { opacity: 0; scale: 1.6; } 37.4% { opacity: 1; scale: 1.2; } 38%, 100% { opacity: 1; scale: 1; } }
@keyframes woodenCow-approved { 0%, 37.4% { opacity: 0; scale: 2.2; } 38.2% { opacity: 1; scale: 0.95; } 38.8% { scale: 1.05; } 39.4%, 43% { opacity: 1; scale: 1; } 45%, 100% { opacity: 0; scale: 1.1; } }
@keyframes woodenCow-thud { 0%, 82.6% { opacity: 0; scale: 0.5; } 83% { opacity: 1; scale: 1.2; } 86% { opacity: 1; scale: 1; } 88%, 100% { opacity: 0; } }

@keyframes woodenCow-climb {
  0% { transform: translate(calc(var(--u) * 0.8), calc(var(--u) * -9.6)) scale(0.2); opacity: 0; }
  10% { transform: translate(calc(var(--u) * 0.8), calc(var(--u) * -10.8)) scale(1); opacity: 1; }
  16% { transform: translate(0, calc(var(--u) * -9.4)) rotate(0deg); }
  23% { transform: translate(0, calc(var(--u) * -7.4)) rotate(7deg); }
  30% { transform: translate(0, calc(var(--u) * -5.2)) rotate(-7deg); }
  37% { transform: translate(0, calc(var(--u) * -2.8)) rotate(7deg); }
  44% { transform: translate(0, 0) rotate(0deg); }
  100% { transform: translate(var(--x), var(--y)); opacity: 1; }
}
@keyframes woodenCow-scatter {
  0%, 87% { translate: 0 0; opacity: 1; }
  96% { translate: var(--dx) var(--dy); opacity: 1; }
  97%, 100% { translate: var(--dx) var(--dy); opacity: 0; }
}
@keyframes woodenCow-counter { 0%, 4% { opacity: 0; translate: 0 -20px; } 6%, 95% { opacity: 1; translate: 0 0; } 98%, 100% { opacity: 0; translate: 0 -20px; } }
@keyframes woodenCow-tick { from { translate: 0 0; } to { translate: 0 -2px; } }
@keyframes woodenCow-green { 0% { background: var(--bgColor-neutral-muted, rgba(129, 139, 152, 0.2)); } 70% { background: var(--fgColor-success, #1a7f37); } }
`,
  build: (moo) => [land(), gateway(), giant(moo), gate(), guard(), clipboard(), crew(), counter()],
};
