/**
 * The foil a legendary card in the cow collection shows under the pointer: a rainbow sheen and a glare that follow it,
 * and a slight tilt towards it, like a holographic trading card turned in the hand.
 */

/** How far the card tilts at its edges, in degrees. */
const MAX_TILT = 12;

/** @param value A number. @returns It rounded to two decimals, to keep the CSS short. */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Where the pointer is over a card, and how the card answers it, as the CSS properties its styles read. */
export interface Holo {
  /** Where the glare sits, as a percentage of the card's width and height. */
  "--holo-x": string;
  "--holo-y": string;
  /** How far the card turns around its horizontal and its vertical axis. */
  "--holo-tilt-x": string;
  "--holo-tilt-y": string;
  /** How far the pointer is from the card's middle, from 0 there to 1 in a corner, which brightens the foil. */
  "--holo-reach": string;
}

/** The foil at rest, with no pointer over the card. */
export const HOLO_REST: Holo = { "--holo-x": "50%", "--holo-y": "50%", "--holo-tilt-x": "0deg", "--holo-tilt-y": "0deg", "--holo-reach": "0" };

/**
 * @param x Where the pointer is across the card, from 0 at its left edge to 1 at its right; clamped to that.
 * @param y Where it is down the card, from 0 at the top to 1 at the bottom; clamped to that.
 * @returns How the foil follows it: the glare under the pointer, and the card tilted so the side under it dips away.
 */
export function holoAt(x: number, y: number): Holo {
  const across = Math.min(Math.max(x, 0), 1);
  const down = Math.min(Math.max(y, 0), 1);
  const fromMiddleX = across - 0.5;
  const fromMiddleY = down - 0.5;
  const reach = Math.min(Math.hypot(fromMiddleX, fromMiddleY) / Math.SQRT1_2, 1);
  return {
    "--holo-x": `${round(across * 100)}%`,
    "--holo-y": `${round(down * 100)}%`,
    "--holo-tilt-x": `${round(-fromMiddleY * 2 * MAX_TILT)}deg`,
    "--holo-tilt-y": `${round(fromMiddleX * 2 * MAX_TILT)}deg`,
    "--holo-reach": String(round(reach)),
  };
}

/** @param card The card. @param holo How its foil looks. Sets the properties its styles read. */
function paint(card: HTMLElement, holo: Holo): void {
  for (const [name, value] of Object.entries(holo) as [keyof Holo, string][]) card.style.setProperty(name, value);
}

/** @param card A legendary card. Makes its foil follow the pointer, and settle once the pointer leaves. */
export function followPointer(card: HTMLElement): void {
  paint(card, HOLO_REST);
  card.addEventListener("pointermove", (event) => {
    const box = card.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return;
    card.dataset.holo = "on";
    paint(card, holoAt((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height));
  });
  card.addEventListener("pointerleave", () => {
    delete card.dataset.holo;
    paint(card, HOLO_REST);
  });
}
