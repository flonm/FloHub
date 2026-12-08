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
 * Her art: a column is 0.6em, a line 1.15em. Seen from the side her ears ^__^ are columns 12 to 15 of the first line,
 * her eyes columns 13 and 14 of the second, her neck below the ( at column 12 of the third. Seen from the front, the
 * head is columns 1 to 4. Each slot takes her own padding, whatever a show sets it to, and is placed from there.
 */
const PLACES = `
.wear {
  position: absolute; left: 0; top: 0; padding: inherit; display: none;
  line-height: 1; white-space: pre; pointer-events: none;
  /* Her own colour, which the horse turns transparent, would hide the things she wears. */
  color: var(--fgColor-default, #1f2328);
}
/* The span sits in her units; only the glyph drawn in it is larger. */
.wear::before { content: var(--wear); font-size: var(--size, 1em); }
.wear-head { margin: -1.15em 0 0 7.6em; --size: 1.5em; }
.wear-eyes { margin: calc(1em + var(--shift-y, 0em)) 0 0 calc(7.6em + var(--shift-x, 0em)); --size: 1.4em; }
.wear-neck { margin: 2.45em 0 0 6.4em; --size: 1.3em; }
.cow.head .wear-head { margin-left: 0.65em; }
.cow.head .wear-eyes { margin-left: calc(1em + var(--shift-x, 0em)); }
.cow.head .wear-neck { margin: 3.2em 0 0 0.75em; }
/*
 * She wears nothing of hers on another cow. A show that puts its own hat, glasses or collar on her marks it show-hat,
 * show-eyes or show-neck, on the prop inside her body or on her body itself, and hers in that slot gives way: only
 * on the body nearest to it, not on one around her and another cow.
 */
.other .wear,
.body:is(.show-hat, :has(.show-hat)):not(:has(.body .show-hat)) .wear-head,
.body:is(.show-eyes, :has(.show-eyes)):not(:has(.body .show-eyes)) .wear-eyes,
.body:is(.show-neck, :has(.show-neck)):not(:has(.body .show-neck)) .wear-neck { display: none !important; }
`;

/** The rules that dress her: where each slot sits, and one rule per thing, shown while the host says she wears it. */
export const WARDROBE_STYLES = `${PLACES}${ITEM_IDS.map((id) => {
    const { slot, glyph } = ITEMS[id];
    const attribute = `data-wear-${slot}="${id}"`;
    // A few characters rather than an emoji sit on her eyes in her own font, from the ( before them.
    const text = !/\p{Extended_Pictographic}/u.test(glyph);
    const shift = text ? " --size: 1em; --shift-x: -0.4em; --shift-y: 0.15em; font-weight: 700; color: var(--fgColor-default, #1f2328);" : "";
    return `:host([${attribute}]) .wear-${slot} { display: block; --wear: ${cssString(glyph)};${shift} }`;
}).join("\n")}
/* Her hat takes her antlers' place in December, while it shows: not on another cow, nor under a show's own hat. */
:host([data-wear-head]) .body:not(.other, .show-hat, :has(.show-hat)) .antlers { display: none !important; }
`;
