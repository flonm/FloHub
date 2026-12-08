import { describe, expect, test } from "bun:test";
import { ITEM_IDS, ITEMS } from "../core/wardrobe";
import { dressHost, WARDROBE_STYLES } from "./cow-wardrobe";

/** @returns A stand-in for the stage's host, keeping its attributes. */
function host(): { attributes: Map<string, string>; setAttribute: (name: string, value: string) => void; removeAttribute: (name: string) => void } {
  const attributes = new Map<string, string>([["data-wear-neck", "bow"]]);
  return {
    attributes,
    setAttribute: (name, value) => void attributes.set(name, value),
    removeAttribute: (name) => void attributes.delete(name),
  };
}

describe("her wardrobe on the stage", () => {
  test("dressing her says what she wears in each slot, and takes off what she no longer does", () => {
    const stage = host();
    dressHost(stage, { head: "crown", eyes: "shades" });
    expect(Object.fromEntries(stage.attributes)).toEqual({ "data-wear-head": "crown", "data-wear-eyes": "shades" });
  });

  test.each(ITEM_IDS)("%s has its rule, drawing its glyph in its slot", (id) => {
    const { slot, glyph } = ITEMS[id];
    expect(WARDROBE_STYLES).toContain(`:host([data-wear-${slot}="${id}"]) .wear-${slot} { display: block; --wear: ${JSON.stringify(glyph)};`);
  });

  test("a few characters over her eyes sit in her own font, a little to the left; an emoji doesn't", () => {
    expect(WARDROBE_STYLES).toMatch(/data-wear-eyes="pixelShades".*--shift-x/u);
    expect(WARDROBE_STYLES).not.toMatch(/data-wear-eyes="shades".*--shift-x/u);
  });

  test("another cow wears nothing of hers, and a show's own hat, glasses or collar win over hers", () => {
    expect(WARDROBE_STYLES).toContain(".other .wear,");
    for (const slot of ["hat", "eyes", "neck"]) expect(WARDROBE_STYLES).toContain(`.body:is(.show-${slot}, :has(.show-${slot}))`);
  });
});
