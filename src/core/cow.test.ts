import { describe, expect, test } from "bun:test";
import {
  type CowTrick,
  isMoment,
  isShow,
  isTrick,
  KONAMI,
  konamiStep,
  lineFor,
  lookOf,
  MOMENT_NAMES,
  MOMENTS,
  pickTrick,
  rarityOf,
  showLabel,
  TRICK_NAMES,
  TRICKS,
} from "./cow";
import { APPROVAL_NAMES, CONFLICT_NAMES, HAUL_NAMES } from "./cow-families";

const tricks = TRICK_NAMES;

describe("the merge cow", () => {
  test.each(tricks)("the roll picks what she says doing %p, from her own lines", (trick) => {
    const lines: readonly string[] = TRICKS[trick].lines;
    expect(lineFor(trick, 0)).toBe(lines[0]!);
    expect(lineFor(trick, 0.999)).toBe(lines.at(-1)!);
  });

  test.each(MOMENT_NAMES)("the roll picks what is said in the moment %p, from its own lines", (moment) => {
    const lines: readonly string[] = MOMENTS[moment].lines;
    expect(lineFor(moment, 0)).toBe(lines[0]!);
    expect(lineFor(moment, 0.999)).toBe(lines.at(-1)!);
  });

  test("a random pick can land on every trick", () => {
    const picked = new Set(Array.from({ length: 10_000 }, (_, index) => pickTrick(undefined, index / 10_000)));
    expect(new Set(tricks)).toEqual(picked);
  });

  test.each(tricks)("a random pick never repeats %p, whatever the roll", (previous) => {
    for (let roll = 0; roll < 1; roll += 0.01) expect(pickTrick(previous, roll)).not.toBe(previous);
  });

  test("the UFO and the pixel cow come about a third as often as any other trick, the rival bull a fifth", () => {
    const picks = Array.from({ length: 10_000 }, (_, index) => pickTrick(undefined, index / 10_000));
    const count = (trick: CowTrick): number => picks.filter((picked) => picked === trick).length;
    expect(count("abduction") / count("walk")).toBeCloseTo(0.35, 2);
    expect(count("bake") / count("walk")).toBeCloseTo(0.35, 2);
    expect(count("bull") / count("walk")).toBeCloseTo(0.2, 1);
  });

  test("a roll outside [0, 1) still picks a trick", () => {
    expect(tricks).toContain(pickTrick("walk", 1));
    expect(tricks).toContain(pickTrick("walk", -1));
  });

  test("only the tricks that come less often are rare, and shine in the collection; moments are all common", () => {
    expect([...tricks, ...MOMENT_NAMES].filter((name) => rarityOf(name) === "rare")).toEqual(["abduction", "bull", "bake"]);
    expect(MOMENT_NAMES.filter((name) => rarityOf(name) !== "common")).toEqual([]);
  });

  test("a trick that names its own rarity keeps it: ascension and the parade are mythic", () => {
    expect(tricks.filter((name) => rarityOf(name) === "mythic")).toEqual(["ascension", "parade"]);
  });

  test("a mythic trick comes about once in a thousand merges", () => {
    const rolls = 100_000;
    const picks = Array.from({ length: rolls }, (_, index) => pickTrick(undefined, index / rolls));
    for (const mythic of ["ascension", "parade"] as const) {
      expect(picks.filter((picked) => picked === mythic).length / rolls).toBeCloseTo(0.001, 3);
    }
  });

  test("conflict and haul cows keep their own rarity, label and lines", () => {
    expect(rarityOf("partyHat")).toBe("legendary");
    expect(rarityOf("deadlift")).toBe("common");
    expect(showLabel("butler")).toBe("The butler");
    expect(showLabel("conflict")).toBe("Locked horns");
    expect(lineFor("conflict", 0)).toBe("Mine.");
    expect(lineFor("fridge", 0)).toBe("Small PR, they said.");
  });

  test("approval cows keep their own rarity, label and lines, the coronation among them rather than the moments", () => {
    expect(rarityOf("milkyWay")).toBe("mythic");
    expect(rarityOf("herdWave")).toBe("legendary");
    expect(rarityOf("coronation")).toBe("common");
    expect(showLabel("coronation")).toBe("The coronation");
    expect(showLabel("inspector")).toBe("Udderly approved");
    expect(lineFor("cheeseWheel", 0)).toBe("Aged to perfection.");
    expect(lineFor("coronation", 0.999)).toBe("Crowned.");
    expect(isMoment("coronation")).toBe(false);
  });

  test("every show has a name of its own, so the collection counts each apart", () => {
    const names = [...tricks, ...MOMENT_NAMES, ...CONFLICT_NAMES, ...HAUL_NAMES, ...APPROVAL_NAMES];
    expect(new Set(names).size).toBe(names.length);
    expect(names.filter((name) => !isShow(name))).toEqual([]);
    expect(isShow("toString")).toBe(false);
  });

  test("tricks and moments have different names, so the collection counts each apart", () => {
    expect(tricks.filter((name) => isMoment(name))).toEqual([]);
    expect(MOMENT_NAMES.filter((name) => isTrick(name))).toEqual([]);
  });

  test("names that only look like a trick or moment, from Object's prototype, are neither", () => {
    expect(isTrick("toString")).toBe(false);
    expect(isMoment("constructor")).toBe(false);
  });

  test("a show's label in the collection is its trick's or its moment's", () => {
    expect(showLabel("abduction")).toBe("UFO abduction");
    expect(showLabel("vet")).toBe("The vet");
  });
});

/** @param keys Keys pressed in a row. @returns How far into the Konami code they get. */
function type(keys: readonly string[]): number {
  let progress = 0;
  for (const key of keys) progress = konamiStep(progress, key);
  return progress;
}

describe("how the cows dress for the date", () => {
  test.each<[string, Date, ReturnType<typeof lookOf>]>([
    ["the last day of November", new Date(2026, 10, 30, 23, 59), null],
    ["the first of December", new Date(2026, 11, 1, 0, 0), "antlers"],
    ["New Year's Eve", new Date(2026, 11, 31, 23, 59), "antlers"],
    ["New Year's Day", new Date(2027, 0, 1, 0, 0), null],
    ["the last day of March", new Date(2027, 2, 31, 23, 59), null],
    ["April Fools' Day", new Date(2027, 3, 1, 12, 0), "horse"],
    ["the second of April", new Date(2027, 3, 2, 0, 0), null],
  ])("on %s, the look is %p", (_, now, look) => {
    expect(lookOf(now)).toBe(look);
  });
});

describe("the Konami code", () => {
  test("the whole code, in order, completes it", () => {
    expect(type(KONAMI)).toBe(KONAMI.length);
  });

  test("B and A count with Caps Lock or Shift held", () => {
    expect(type([...KONAMI.slice(0, 8), "B", "A"])).toBe(KONAMI.length);
  });

  test("a wrong key starts over", () => {
    expect(type(["ArrowUp", "ArrowUp", "ArrowDown", "x"])).toBe(0);
  });

  test("a wrong key that is the code's first starts it again", () => {
    expect(type(["ArrowUp", "ArrowUp", "ArrowDown", "ArrowUp"])).toBe(1);
  });

  test("a third ↑ keeps the two before it", () => {
    expect(type(["ArrowUp", "ArrowUp", "ArrowUp", ...KONAMI.slice(2)])).toBe(KONAMI.length);
  });
});
