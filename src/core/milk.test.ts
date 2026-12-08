import { describe, expect, test } from "bun:test";
import type { CowDex } from "./cow-dex";
import { buy, MILK_A_FIND, MILK_A_MERGE, milkEarned, milkLeft, refusal, shopCard, wear } from "./milk";
import { ITEMS, type Wardrobe } from "./wardrobe";

const BARE: Wardrobe = { owned: [], wearing: {}, spent: 0 };

/** @param merges Merges watched. @param seen Cards found. @returns A collection. */
function dex(merges: number, seen: CowDex["seen"] = {}): CowDex {
  return { merges, seen };
}

describe("milk", () => {
  test.each<[string, CowDex, number]>([
    ["nothing yet", dex(0), 0],
    ["a merge", dex(1), MILK_A_MERGE],
    ["a common card, seen many times, counts once", dex(0, { walk: 9 }), MILK_A_FIND.common],
    ["a rare and a mythic card", dex(0, { abduction: 1, wedding: 1 }), MILK_A_FIND.rare + MILK_A_FIND.mythic],
    ["a card a later version dropped earns nothing", dex(0, { moonwalk: 3 } as CowDex["seen"]), 0],
    ["merges and finds together", dex(10, { walk: 2 }), 10 * MILK_A_MERGE + MILK_A_FIND.common],
  ])("%s", (_name, collection, milk) => {
    expect(milkEarned(collection)).toBe(milk);
  });

  test("what the shop took is spent, and the wallet never runs below empty", () => {
    expect(milkLeft(dex(100), { ...BARE, spent: 150 })).toBe(50);
    expect(milkLeft(dex(10), { ...BARE, spent: 150 })).toBe(0);
  });

  test("the cheapest thing takes a month of a typical viewer's merges, the dearest a year, the whole wardrobe years", () => {
    const prices = Object.values(ITEMS).map((item) => item.price);
    const aMonth = 60 * MILK_A_MERGE;
    expect(Math.min(...prices)).toBeLessThanOrEqual(aMonth);
    expect(Math.max(...prices)).toBeGreaterThanOrEqual(12 * aMonth);
    expect(prices.reduce((sum, price) => sum + price, 0)).toBeGreaterThanOrEqual(36 * aMonth);
  });
});

describe("the shop", () => {
  test.each<[string, Parameters<typeof refusal>[0], CowDex, Wardrobe, ReturnType<typeof refusal>]>([
    ["enough milk", "bow", dex(50), BARE, null],
    ["not enough milk", "bow", dex(49), BARE, "milk"],
    ["hers already", "bow", dex(500), { owned: ["bow"], wearing: {}, spent: 100 }, "owned"],
    ["the top hat asks for the gold bell", "topHat", dex(99, { walk: 1, abduction: 1, wedding: 1 }), BARE, "bell"],
    ["the top hat, bell earned, milk short", "topHat", dex(100), BARE, "milk"],
    ["the top hat, bell earned and milk enough", "topHat", dex(350), BARE, null],
    ["the medal asks for the beard", "medal", dex(499), BARE, "beard"],
    ["the pixel shades ask for a legendary find", "pixelShades", dex(1000), BARE, "legendary"],
    ["the pixel shades, a legendary found", "pixelShades", dex(1000, { partyHat: 1 }), BARE, null],
    ["the crown asks for a mythic find", "crown", dex(1000, { partyHat: 1 }), BARE, "mythic"],
    ["the crown, a mythic found", "crown", dex(1000, { wedding: 1 }), BARE, null],
  ])("%s", (_name, item, collection, wardrobe, refused) => {
    expect(refusal(item, collection, wardrobe)).toBe(refused);
  });

  test("buying spends the milk, keeps the thing and puts it on in place of what was in its slot", () => {
    const wardrobe: Wardrobe = { owned: ["bow"], wearing: { neck: "bow" }, spent: 100 };
    expect(buy("scarf", dex(300), wardrobe)).toEqual({ owned: ["bow", "scarf"], wearing: { neck: "scarf" }, spent: 400 });
  });

  test("buying what can't be bought changes nothing", () => {
    expect(buy("crown", dex(10), BARE)).toBe(BARE);
  });
});

describe("wearing what is hers", () => {
  test("she puts on a thing she owns, and takes it off again", () => {
    const owned: Wardrobe = { owned: ["bow", "scarf"], wearing: { neck: "bow" }, spent: 400 };
    expect(wear("scarf", owned).wearing).toEqual({ neck: "scarf" });
    expect(wear("bow", owned).wearing).toEqual({});
  });

  test("a thing that isn't hers changes nothing", () => {
    expect(wear("crown", BARE)).toBe(BARE);
  });
});

describe("a thing's card in the shop", () => {
  const some: Wardrobe = { owned: ["bow", "scarf"], wearing: { neck: "bow" }, spent: 400 };
  test.each<[string, Parameters<typeof shopCard>[0], CowDex, Wardrobe, ReturnType<typeof shopCard>]>([
    ["worn", "bow", dex(200), some, { state: "wearing", note: "She wears it." }],
    ["hers, not worn", "scarf", dex(200), some, { state: "owned", note: "Hers." }],
    ["within reach", "cap", dex(300), some, { state: "buyable", note: "🥛 200" }],
    ["milk short", "cap", dex(250), some, { state: "short", note: "🥛 200 · 100 more to go." }],
    ["a requirement not met is told before the milk", "medal", dex(10), some, { state: "locked", note: "🥛 1200 · Needs her beard: 500 merges." }],
  ])("%s", (_name, item, collection, wardrobe, card) => {
    expect(shopCard(item, collection, wardrobe)).toEqual(card);
  });
});
