import { ITEM_IDS, ITEMS, type Outfit, SLOTS } from "../core/wardrobe";

/**
 * @param host The stage's host element.
 * @param outfit What she wears.
 */
export function dressHost(host: Pick<Element, "setAttribute" | "removeAttribute">, outfit: Outfit): void {
  for (const slot of SLOTS) {
    const item = outfit[slot];
    if (item) host.setAttribute(`data-wear-${slot}`, item);
    else host.removeAttribute(`data-wear-${slot}`);
  }
}

/** @param text A glyph. @returns It as a CSS string. */
function cssString(text: string): string {
  return JSON.stringify(text);
}

/*
 * Her art: a column is 0.6em, a line 1.15em, inside 6px 12px of padding. Seen from the side her ears ^__^ are columns
 * 12 to 15 of the first line, her eyes columns 13 and 14 of the second, her neck below the ( at column 12 of the third.
 * Seen from the front, the head is columns 1 to 4.
 */
const PLACES = `
.wear { position: absolute; display: none; line-height: 1; white-space: pre; pointer-events: none; }
/* The span sits in her units; only the glyph drawn in it is larger. */
.wear::before { content: var(--wear); font-size: var(--size, 1em); }
.wear-head { left: calc(12px + 7.6em); top: calc(6px - 1.15em); --size: 1.5em; }
.wear-eyes { left: calc(12px + 7.6em + var(--shift-x, 0em)); top: calc(6px + 1em + var(--shift-y, 0em)); --size: 1.4em; }
.wear-neck { left: calc(12px + 6.4em); top: calc(6px + 2.45em); --size: 1.3em; }
.cow.head .wear-head { left: calc(12px + 0.65em); }
.cow.head .wear-eyes { left: calc(12px + 1em + var(--shift-x, 0em)); }
.cow.head .wear-neck { left: calc(12px + 0.75em); top: calc(6px + 3.2em); }
/*
 * She wears nothing of hers on another cow. A show that puts its own hat, glasses or collar on her marks it show-hat,
 * show-eyes or show-neck, on the prop inside her body or on her body itself, and hers in that slot gives way.
 */
.other .wear,
.body:is(.show-hat, :has(.show-hat)) .wear-head,
.body:is(.show-eyes, :has(.show-eyes)) .wear-eyes,
.body:is(.show-neck, :has(.show-neck)) .wear-neck { display: none !important; }
`;

/** The rules that dress her: where each slot sits, and one rule per thing, shown while the host says she wears it. */
export const WARDROBE_STYLES = `${PLACES}${ITEM_IDS.map((id) => {
    const { slot, glyph } = ITEMS[id];
    const attribute = `data-wear-${slot}="${id}"`;
    // A few characters rather than an emoji sit on her eyes in her own font, a little to the left to cover both.
    const text = !/\p{Extended_Pictographic}/u.test(glyph);
    const shift = text ? " --size: 1em; --shift-x: -0.35em; --shift-y: 0.1em; font-weight: 700; color: var(--fgColor-default, #1f2328);" : "";
    return `:host([${attribute}]) .wear-${slot} { display: block; --wear: ${cssString(glyph)};${shift} }`;
}).join("\n")}
:host([data-wear-head]) .antlers { display: none !important; }
`;
