import { describe, expect, test } from "bun:test";
import { type CowShow, isRetired, MOMENT_NAMES, rarityOf, TRICK_NAMES } from "./cow";
import { APPROVAL_NAMES, CONFLICT_NAMES, HAUL_NAMES } from "./cow-families";
import { BEARD_MERGES, BELL_MERGES, type CowDex, DEX_KEY, dexFrom, dexPages, firstMythic, rankOf, recordShow, witness } from "./cow-dex";

const EMPTY: CowDex = { seen: {}, merges: 0 };

/** @param names Shows. @returns The ones a page lists before they are found: all but the mythic and the retired ones. */
function unhidden(names: readonly CowShow[]): CowShow[] {
  return names.filter((name) => rarityOf(name) !== "mythic" && !isRetired(name));
}

describe("the cow collection", () => {
  test.each<[string, unknown]>([
    ["nothing stored", undefined],
    ["a string", "walk"],
    ["null", null],
    ["seen that isn't a record", { seen: "walk", merges: -3 }],
  ])("%s reads as an empty collection", (_, stored) => {
    expect(dexFrom(stored)).toEqual(EMPTY);
  });

  test("shows a later version dropped, and counts that aren't positive numbers, are left out", () => {
    const stored = { seen: { walk: 3, moonwalk: 2, vet: "1", bull: 0, toString: 4, abduction: 1.7 }, merges: 12.4 };
    expect(dexFrom(stored)).toEqual({ seen: { walk: 3, abduction: 1 }, merges: 12 });
  });

  test("witnessing a show counts it, and a merge counts the merge", () => {
    const once = witness(EMPTY, "walk", true);
    expect(once).toEqual({ seen: { walk: 1 }, merges: 1 });
    expect(witness(once, "walk", false)).toEqual({ seen: { walk: 2 }, merges: 1 });
    expect(witness(once, "vet", false)).toEqual({ seen: { walk: 1, vet: 1 }, merges: 1 });
  });

  test("witnessing leaves the collection it was given alone", () => {
    const dex: CowDex = { seen: { walk: 1 }, merges: 1 };
    witness(dex, "walk", true);
    expect(dex).toEqual({ seen: { walk: 1 }, merges: 1 });
  });

  test.each<[number, ReturnType<typeof rankOf>]>([
    [0, "calf"],
    [BELL_MERGES - 1, "calf"],
    [BELL_MERGES, "bell"],
    [BEARD_MERGES - 1, "bell"],
    [BEARD_MERGES, "beard"],
  ])("after %p merges she is a %p", (merges, rank) => {
    expect(rankOf(merges)).toBe(rank);
  });

  test("conflict and haul cows count, among them the two that came before the families did", () => {
    const stored = { seen: { conflict: 2, fridge: 1, partyHat: 1 }, merges: 0 };
    expect(dexFrom(stored)).toEqual(stored);
  });

  test("the pages list every trick, moment, approval cow, conflict cow and haul cow, unnamed until found", () => {
    const [tricks, moments, approvals, conflicts, hauls] = dexPages({
      seen: { abduction: 2, vet: 1, brandingIron: 1, partyHat: 1, fridge: 3, deadlift: 1 },
      merges: 2,
    });
    expect([tricks, moments, approvals, conflicts, hauls].map((page) => page?.title)).toEqual([
      "Merge tricks",
      "Moments",
      "Approvals",
      "Merge conflicts",
      "Heavy lifting",
    ]);
    expect(approvals!.cards.map((card) => card.name)).toEqual(unhidden(APPROVAL_NAMES));
    expect(approvals!.found).toBe(1);
    expect(approvals!.hidden).toBe(true);
    expect(tricks!.cards.map((card) => card.name)).toEqual(unhidden(TRICK_NAMES));
    expect(moments!.cards.map((card) => card.name)).toEqual(unhidden(MOMENT_NAMES));
    expect(conflicts!.cards.map((card) => card.name)).toEqual(unhidden(CONFLICT_NAMES));
    expect(hauls!.cards.map((card) => card.name)).toEqual(unhidden(HAUL_NAMES));
    expect([tricks, moments, conflicts, hauls].map((page) => page?.found)).toEqual([1, 1, 1, 2]);
    expect(tricks!.cards.find((card) => card.name === "abduction")).toEqual({ name: "abduction", label: "UFO abduction", count: 2, rarity: "rare" });
    expect(tricks!.cards.find((card) => card.name === "bull")).toEqual({ name: "bull", label: null, count: 0, rarity: "rare" });
    expect(conflicts!.cards.find((card) => card.name === "partyHat")).toEqual({ name: "partyHat", label: "The party hat", count: 1, rarity: "legendary" });
    expect(hauls!.cards.find((card) => card.name === "butler")).toEqual({ name: "butler", label: null, count: 0, rarity: "legendary" });
  });

  test("a coronation counted while she was one of the moments is found on the approvals page", () => {
    const [, moments, approvals] = dexPages(dexFrom({ seen: { coronation: 4 }, merges: 0 }));
    expect(moments!.cards.map((card) => card.name)).not.toContain("coronation");
    expect(approvals!.cards[0]).toEqual({ name: "coronation", label: "The coronation", count: 4, rarity: "common" });
  });

  test("a mythic card stays off its page until found, and the page only says something is hidden", () => {
    const [tricks, moments, , conflicts, hauls] = dexPages({ seen: { wedding: 1 }, merges: 0 });
    expect([tricks, moments, conflicts, hauls].map((page) => page?.hidden)).toEqual([true, false, true, true]);
    expect(conflicts!.cards.map((card) => card.name)).toContain("wedding");
    expect(conflicts!.cards.map((card) => card.name)).not.toContain("multiverse");
    expect(conflicts!.cards.find((card) => card.name === "wedding")).toEqual({ name: "wedding", label: "The wedding", count: 1, rarity: "mythic" });
    expect(tricks!.cards.map((card) => card.name)).not.toContain("parade");
  });

  test.each<[string, Parameters<typeof firstMythic>[0], number, boolean]>([
    ["a mythic cow seen for the first time", "wedding", 1, true],
    ["a mythic cow seen again", "wedding", 2, false],
    ["a legendary cow seen for the first time", "partyHat", 1, false],
    ["a mythic merge trick seen for the first time", "parade", 1, true],
  ])("%s is announced: %p", (_, show, count, announced) => {
    expect(firstMythic(show, count)).toBe(announced);
  });

  test("a retired moment keeps its card only for those who found it, and isn't hinted at for the rest", () => {
    const [, fresh] = dexPages(EMPTY);
    expect(fresh!.cards.map((card) => card.name)).not.toContain("hammock");
    expect(fresh!.cards.map((card) => card.name)).not.toContain("mailPile");
    expect(fresh!.hidden).toBe(false);
    const [, found] = dexPages({ seen: { hammock: 3 }, merges: 0 });
    expect(found!.cards.find((card) => card.name === "hammock")).toEqual({ name: "hammock", label: "Hammock", count: 3, rarity: "common" });
    expect(found!.cards.map((card) => card.name)).not.toContain("mailPile");
    expect(found!.found).toBe(1);
  });

  test("once every mythic card of a page is found, nothing is hidden on it", () => {
    const conflicts = dexPages({ seen: { wedding: 1, multiverse: 2 }, merges: 0 }).find((page) => page.title === "Merge conflicts");
    expect(conflicts!.hidden).toBe(false);
    expect(conflicts!.cards.map((card) => card.name)).toEqual(CONFLICT_NAMES);
  });
});

/** @returns A promise that settles a moment later, as a slow storage area would. */
async function later(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, 5);
  });
}

describe("counting shows in sync storage", () => {
  test("two shows counted at once both count, though storage answers slowly", async () => {
    const stored: Record<string, unknown> = {};
    (globalThis as { chrome?: unknown }).chrome = {
      storage: {
        sync: {
          get: async (key: string) => {
            await later();
            return { [key]: stored[key] };
          },
          set: async (items: Record<string, unknown>) => {
            await later();
            Object.assign(stored, items);
          },
        },
      },
    };
    await Promise.all([recordShow("treadmill", false), recordShow("walk", true)]);
    expect(dexFrom(stored[DEX_KEY])).toEqual({ seen: { treadmill: 1, walk: 1 }, merges: 1 });
  });
});
