import { describe, expect, test } from "bun:test";
import {
  APPROVAL_NAMES,
  APPROVALS,
  CONFLICT_NAMES,
  conflictLinesFor,
  CONFLICTS,
  type CowApproval,
  type CowConflict,
  type CowHaul,
  HAUL_NAMES,
  HAULS,
  isApproval,
  pickApproval,
  pickConflict,
  pickHaul,
  pickWeighted,
  type Rarity,
} from "./cow-families";

/** @param pick Picks one of a family. @returns How often 20,000 evenly spread rolls land on each. */
function spread<Name extends string>(pick: (roll: number) => Name): Map<Name, number> {
  const counts = new Map<Name, number>();
  for (let index = 0; index < 20_000; index++) {
    const name = pick(index / 20_000);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return counts;
}

/** @param rarities Each cow's rarity. @returns How many of each rarity there are. */
function tally(rarities: Rarity[]): Record<Rarity, number> {
  const counts: Record<Rarity, number> = { common: 0, uncommon: 0, rare: 0, legendary: 0, mythic: 0 };
  for (const rarity of rarities) counts[rarity]++;
  return counts;
}

describe("the collectible cows", () => {
  test("each family holds the cow it began with and 17 more: 7 common, 4 uncommon, 3 rare, 2 legendary and 2 mythic", () => {
    const expected = { common: 7, uncommon: 4, rare: 3, legendary: 2, mythic: 2 };
    expect(CONFLICT_NAMES[0]).toBe("conflict");
    expect(HAUL_NAMES[0]).toBe("fridge");
    expect(tally(CONFLICT_NAMES.map((name) => CONFLICTS[name].rarity))).toEqual(expected);
    expect(tally(HAUL_NAMES.map((name) => HAULS[name].rarity))).toEqual(expected);
  });

  test("the rarer a cow, the less often she comes: a legendary one a tenth as often as a common one, a mythic one a hundredth", () => {
    const conflicts = spread((roll) => pickConflict(undefined, roll));
    const ratio = (rare: CowConflict, common: CowConflict): number => (conflicts.get(rare) ?? 0) / (conflicts.get(common) ?? 1);
    expect(ratio("chess", "tugOfWar")).toBeCloseTo(0.5, 1);
    expect(ratio("joust", "tugOfWar")).toBeCloseTo(0.25, 1);
    expect(ratio("partyHat", "tugOfWar")).toBeCloseTo(0.1, 1);
    expect(ratio("wedding", "tugOfWar")).toBeCloseTo(0.01, 2);
    const hauls = spread((roll) => pickHaul(undefined, roll));
    expect((hauls.get("butler") ?? 0) / (hauls.get("deadlift") ?? 1)).toBeCloseTo(0.1, 1);
    expect((hauls.get("pyramid") ?? 0) / (hauls.get("deadlift") ?? 1)).toBeCloseTo(0.01, 2);
  });

  test("the approval cows start with the coronation, and hold 5 common, 5 uncommon, 3 rare, 3 legendary and 1 mythic", () => {
    expect(APPROVAL_NAMES[0]).toBe("coronation");
    expect(tally(APPROVAL_NAMES.map((name) => APPROVALS[name].rarity))).toEqual({ common: 5, uncommon: 5, rare: 3, legendary: 3, mythic: 1 });
  });

  test("an approval brings a common cow about once in nine, and the mythic one about once in 860", () => {
    const approvals = spread((roll) => pickApproval(undefined, roll));
    const share = (name: CowApproval): number => (approvals.get(name) ?? 0) / 20_000;
    expect(share("coronation")).toBeCloseTo(1 / 8.56, 2);
    expect((approvals.get("herdWave") ?? 0) / (approvals.get("cud") ?? 1)).toBeCloseTo(0.1, 1);
    expect(share("milkyWay")).toBeCloseTo(1 / 856, 3);
  });

  test("every cow of a family can come", () => {
    expect(new Set(spread((roll) => pickConflict(undefined, roll)).keys())).toEqual(new Set(CONFLICT_NAMES));
    expect(new Set(spread((roll) => pickHaul(undefined, roll)).keys())).toEqual(new Set(HAUL_NAMES));
    expect(new Set(spread((roll) => pickApproval(undefined, roll)).keys())).toEqual(new Set(APPROVAL_NAMES));
  });

  test.each<CowApproval>(["coronation", "milkyWay"])("the same approval cow never comes twice in a row: not %p", (previous) => {
    for (let roll = 0; roll < 1; roll += 0.01) expect(pickApproval(previous, roll)).not.toBe(previous);
  });

  test("only the approval cows are approval cows, not a name from Object's prototype", () => {
    expect(APPROVAL_NAMES.every((name) => isApproval(name))).toBe(true);
    expect(isApproval("fridge")).toBe(false);
    expect(isApproval("toString")).toBe(false);
  });

  test.each<CowHaul>(["fridge", "butler"])("a random pick never brings %p twice in a row, whatever the roll", (previous) => {
    for (let roll = 0; roll < 1; roll += 0.01) expect(pickHaul(previous, roll)).not.toBe(previous);
  });

  test("a roll outside [0, 1) still picks a cow of the family", () => {
    expect(CONFLICT_NAMES).toContain(pickConflict("conflict", 1));
    expect(CONFLICT_NAMES).toContain(pickConflict("conflict", -1));
  });

  test("a family of one brings that one again, rather than none", () => {
    expect(pickWeighted(["only"], () => 1, "only", 0.5)).toBe("only");
  });

  test("the roll picks what the two squabbling cows say, as a pair from their own lines", () => {
    expect(conflictLinesFor("conflict", 0)).toEqual(["Mine.", "No, mine."]);
    expect(conflictLinesFor("conflict", 0.999)).toEqual(["<<<<<<< HEAD", ">>>>>>> main"]);
    expect(conflictLinesFor("partyHat", 0)).toEqual(["Give it!", "I saw it first!"]);
  });
});
