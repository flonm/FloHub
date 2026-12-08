import { describe, expect, test } from "bun:test";
import { ITEM_IDS, ITEMS, outfitFrom, SLOTS, toggle, wardrobeFrom } from "./wardrobe";

describe("the wardrobe", () => {
  test("every slot has something to wear, and every thing a slot", () => {
    for (const slot of SLOTS) expect(ITEM_IDS.some((id) => ITEMS[id].slot === slot)).toBe(true);
  });

  test("each slot lists its things cheapest first", () => {
    for (const slot of SLOTS) {
      const prices = ITEM_IDS.filter((id) => ITEMS[id].slot === slot).map((id) => ITEMS[id].price);
      expect(prices).toEqual(prices.toSorted((a, b) => a - b));
    }
  });

  test.each<[string, unknown, ReturnType<typeof outfitFrom>]>([
    ["nothing stored", undefined, {}],
    ["a string", "crown", {}],
    ["an outfit", { head: "crown", eyes: "shades", neck: "bow" }, { head: "crown", eyes: "shades", neck: "bow" }],
    ["a thing a later version dropped", { head: "fez", neck: "scarf" }, { neck: "scarf" }],
    ["a thing in the wrong slot", { eyes: "crown" }, {}],
  ])("%s reads as the outfit it holds", (_name, stored, outfit) => {
    expect(outfitFrom(stored)).toEqual(outfit);
  });

  test.each<[string, ReturnType<typeof outfitFrom>, Parameters<typeof toggle>[1], ReturnType<typeof outfitFrom>]>([
    ["putting on", {}, "cap", { head: "cap" }],
    ["putting on in place of what was in the slot", { head: "cap", eyes: "shades" }, "crown", { head: "crown", eyes: "shades" }],
    ["taking off", { head: "cap", eyes: "shades" }, "cap", { eyes: "shades" }],
  ])("%s", (_name, outfit, item, expected) => {
    expect(toggle(outfit, item)).toEqual(expected);
  });
});

describe("her stored wardrobe", () => {
  test.each<[string, unknown, ReturnType<typeof wardrobeFrom>]>([
    ["nothing stored", undefined, { owned: [], wearing: {}, spent: 0 }],
    ["a wardrobe", { owned: ["cap", "bow"], wearing: { head: "cap" }, spent: 300 }, { owned: ["cap", "bow"], wearing: { head: "cap" }, spent: 300 }],
    ["things a later version dropped, and twice the same", { owned: ["cap", "fez", "cap"], wearing: {}, spent: 0 }, { owned: ["cap"], wearing: {}, spent: 0 }],
    ["something worn that isn't hers", { owned: ["bow"], wearing: { head: "crown", neck: "bow" }, spent: 100 }, { owned: ["bow"], wearing: { neck: "bow" }, spent: 100 }],
    ["milk spent that isn't a count", { owned: [], wearing: {}, spent: -5 }, { owned: [], wearing: {}, spent: 0 }],
  ])("%s", (_name, stored, wardrobe) => {
    expect(wardrobeFrom(stored)).toEqual(wardrobe);
  });
});
