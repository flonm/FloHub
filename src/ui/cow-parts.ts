import { el } from "./dom";
import { SLOTS } from "../core/wardrobe";

/**
 * A show a cow puts on: what it puts on the stage, its keyframes, and how long it lasts. Its lines are what the cows in
 * it say: one for most, more where a show takes more, like the left cow's and the right one's when two squabble over a merge conflict.
 */
export interface Show<Lines extends string[] = [moo: string]> {
  /**
   * How long it lasts, in milliseconds, after which the stage is cleared; its CSS reads it as `var(--show)`. For a
   * show that loops, how long one round takes.
   */
  ms: number;
  /**
   * The keyframes and rules of this show. Every class and keyframe name it adds starts with the show's own name, since
   * all shows share one style sheet; what they share lives in the stage's styles.
   */
  css: string;
  /** @param lines What the cows say. @returns The actors, each placed on the full-window stage by its own class. */
  build: (...lines: Lines) => HTMLElement[];
  /** Whether it plays in the corner, round after round, until the extension takes it away, rather than once. */
  loop?: boolean;
}

/**
 * @returns The cow, facing right, the way she walks. Her eyes can shut: `.eyes .shut` lies over `.eyes .open`, hidden
 *   until a show blinks them. She trots in `.cow`; a show turns, flips or lifts her by `.body` around it, so a pose never
 *   fights the trot. Her gold bell and beard hang hidden under her chin until she earns them, placed in her
 *   own font's units, so they stay under her chin when a show draws her smaller; her reindeer antlers and red nose
 *   wait hidden the same way for December, and what she wears from the shop, see {@link wearSpans}.
 */
export function cowBody(look: { shut?: string; muzzle?: Node } = {}): HTMLElement {
  const cow = el("pre", { class: "cow" });
  cow.append(
    "            ^__^\n    _______/(",
    eyes(look.shut),
    ")\n/\\/(       /",
    look.muzzle ?? "(__)",
    "\n   | w----||\n   ||     ||",
    el("span", { class: "beard" }),
    el("span", { class: "bell" }, "🔔"),
    el("span", { class: "antlers" }, String.raw`\|/  \|/`),
    el("span", { class: "nose" }),
    ...wearSpans(),
  );
  const body = el("div", { class: "body" });
  body.append(cow);
  return body;
}

/** @returns Only her head, facing the viewer, with eyes that can shut like {@link cowBody}'s. */
export function cowHead(): HTMLElement {
  const head = el("pre", { class: "cow head" });
  head.append(" ^__^\n (", eyes(), ")\n (__)", ...wearSpans());
  const body = el("div", { class: "body" });
  body.append(head);
  return body;
}

/** @param shut How her shut eyes look. @returns Her eyes, open, with shut ones lying hidden over them. */
export function eyes(shut = "--"): HTMLElement {
  const both = el("span", { class: "eyes" });
  both.append(el("span", { class: "open" }, "oo"), el("span", { class: "shut" }, shut));
  return both;
}

/**
 * @param className The actor's class, which places and moves it.
 * @param parts What the actor is made of, top first.
 * @returns An actor on the stage.
 */
export function actor(className: string, ...parts: Element[]): HTMLElement {
  const element = el("div", { class: `actor ${className}` });
  element.append(...parts);
  return element;
}

/** @param moo What she says. @returns Her speech bubble. */
export function bubble(moo: string): HTMLElement {
  return el("div", { class: "moo" }, moo);
}

/** @param text ASCII art. @param className Its class, if any. @returns The art, as a prop on the stage. */
export function art(text: string, className?: string): HTMLElement {
  return el("pre", className ? { class: className } : {}, text);
}

/** The monospace font GitHub uses, for code and ASCII art. */
export const MONO = "var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace)";

/** @param seed Any number. @returns A number from 0 to 1 that looks random but is the same every time, so a show looks the same every time. */
export function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43_758.5453;
  return x - Math.floor(x);
}

/** The sans-serif font GitHub uses, for signs. */
export const SANS = `var(--fontStack-sansSerif, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif)`;

/**
 * @param className The prop's class, which places it on her.
 * @param text What it shows, if anything.
 * @returns A prop she wears or holds, placed over her by its class inside her `.body`.
 */
export function prop(className: string, text?: string): HTMLElement {
  return el("span", { class: className }, text);
}

/**
 * @param parts Props to add to her.
 * @returns The cow with the props on her, placed by their own classes, so they move with every pose.
 */
export function cowWith(...parts: HTMLElement[]): HTMLElement {
  const body = cowBody();
  body.append(...parts);
  return body;
}

/** @param parts What it wears or holds. @returns A cow besides her, who wears nothing of hers, see {@link otherCow}. */
export function otherCowWith(...parts: HTMLElement[]): HTMLElement {
  return otherCow(cowWith(...parts));
}

/**
 * @returns Where her outfit hangs on her: one empty span per slot, which the stage's styles fill with what she wears,
 *   like her bell. They sit in her own font's units, so they follow every pose and a show that draws her smaller.
 */
function wearSpans(): HTMLElement[] {
  return SLOTS.map((slot) => el("span", { class: `wear wear-${slot}`, "aria-hidden": "true" }));
}

/**
 * @param body A cow a show draws besides her: one of a pair in a conflict, the herd in a parade.
 * @returns The same cow, marked as another, who wears nothing of hers.
 */
export function otherCow(body: HTMLElement): HTMLElement {
  body.classList.add("other");
  return body;
}
