import { el } from "./dom";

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
 *   own font's units, so they stay under her chin when a show draws her smaller.
 */
export function cowBody(): HTMLElement {
  const cow = el("pre", { class: "cow" });
  cow.append(
    "            ^__^\n    _______/(",
    eyes(),
    ")\n/\\/(       /(__)\n   | w----||\n   ||     ||",
    el("span", { class: "beard" }),
    el("span", { class: "bell" }, "🔔"),
  );
  const body = el("div", { class: "body" });
  body.append(cow);
  return body;
}

/** @returns Only her head, facing the viewer, with eyes that can shut like {@link cowBody}'s. */
export function cowHead(): HTMLElement {
  const head = el("pre", { class: "cow" });
  head.append(" ^__^\n (", eyes(), ")\n (__)");
  const body = el("div", { class: "body" });
  body.append(head);
  return body;
}

/** @returns Her eyes, open, with shut ones lying hidden over them. */
export function eyes(): HTMLElement {
  const both = el("span", { class: "eyes" });
  both.append(el("span", { class: "open" }, "oo"), el("span", { class: "shut" }, "--"));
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

/** @param tag An SVG element's name. @param attributes Its attributes. @returns The element, for a show to draw with. */
export function svg(tag: string, attributes: Record<string, string>): SVGElement {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
}
