import { describe, expect, test } from "bun:test";
import { CHEERS, cowSeed, funFrom, pickByRoll, readViewerSeed, rollFor, VIEWER_SEED_KEY, viewerSeedFrom, withCheer } from "./fun";

describe("fun mode", () => {
  test.each<[unknown, boolean]>([
    [undefined, true],
    [true, true],
    [false, false],
    ["false", true],
    [null, true],
  ])("a stored %p means fun mode is %p: only an explicit false turns it off", (stored, on) => {
    expect(funFrom(stored)).toBe(on);
  });

  test("a cheer follows the message, the roll picks which", () => {
    expect(withCheer("Approved #7.", 0)).toBe(`Approved #7. ${CHEERS[0]}`);
    expect(withCheer("Approved #7.", 0.99)).toBe(`Approved #7. ${CHEERS.at(-1)}`);
  });

  test("a roll outside [0, 1) still picks a cheer", () => {
    expect(withCheer("Done.", 1)).toBe(`Done. ${CHEERS.at(-1)}`);
    expect(withCheer("Done.", -1)).toBe(`Done. ${CHEERS[0]}`);
  });

  test.each<[number, string]>([
    [0, "a"],
    [0.5, "b"],
    [0.99, "c"],
    [1, "c"],
    [-0.5, "a"],
  ])("a roll of %p picks %p from three: the roll's share of the list, and a roll outside [0, 1) the first or the last", (roll, picked) => {
    expect(pickByRoll(["a", "b", "c"], roll)).toBe(picked);
  });
});

describe("a roll that belongs to something", () => {
  test("the same seed rolls the same number every time, so a reload can't roll again", () => {
    expect(rollFor("octo-org/api#344 conflict")).toBe(rollFor("octo-org/api#344 conflict"));
  });

  test("another pull request or another topic rolls a number of its own", () => {
    const rolls = new Set(["octo-org/api#344 conflict", "octo-org/api#345 conflict", "octo-org/api#344 haul", "octo-org/web#344 conflict"].map((seed) => rollFor(seed)));
    expect(rolls.size).toBe(4);
  });

  test("an empty seed still rolls a number in [0, 1)", () => {
    expect(rollFor("")).toBeGreaterThanOrEqual(0);
    expect(rollFor("")).toBeLessThan(1);
  });

  test("over many pull requests the rolls spread evenly over [0, 1), so rare cows stay as rare as before", () => {
    const pulls = 100_000;
    const buckets = new Map<number, number>();
    let lowest = 1;
    for (let number = 1; number <= pulls; number++) {
      const roll = rollFor(`octo-org/api#${number} approval`);
      expect(roll).toBeGreaterThanOrEqual(0);
      expect(roll).toBeLessThan(1);
      const bucket = Math.floor(roll * 10);
      buckets.set(bucket, (buckets.get(bucket) ?? 0) + 1);
      lowest = Math.min(lowest, roll);
    }
    expect([...buckets.keys()].toSorted((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const count of buckets.values()) expect(Math.abs(count / pulls - 0.1)).toBeLessThan(0.005);
    // A mythic cow needs a roll in a sliver about a thousandth wide; the rolls reach that far down.
    expect(lowest).toBeLessThan(0.0001);
  });
});

/** @returns Sync storage held in a map, as the browser keeps it. */
function syncStorage(held: Record<string, unknown> = {}): Record<string, unknown> {
  (globalThis as { chrome?: unknown }).chrome = {
    storage: {
      sync: {
        get: async (key: string) => {
          await Promise.resolve();
          return { [key]: held[key] };
        },
        set: async (items: Record<string, unknown>) => {
          await Promise.resolve();
          Object.assign(held, items);
        },
      },
    },
  };
  return held;
}

describe("each viewer's own cows", () => {
  test("two viewers on the same pull request roll numbers of their own, so they don't see the same cows", () => {
    const pull = "octo-org/api#344";
    expect(rollFor(`${cowSeed("viewer-a", pull)} conflict`)).not.toBe(rollFor(`${cowSeed("viewer-b", pull)} conflict`));
  });

  test("over many viewers of one pull request the rolls spread evenly, so a mythic cow stays as rare per viewer", () => {
    const viewers = 100_000;
    const buckets = Array.from({ length: 10 }, () => 0);
    for (let viewer = 0; viewer < viewers; viewer++) buckets[Math.floor(rollFor(`${cowSeed(`viewer-${viewer}`, "octo-org/api#344")} approval`) * 10)]! += 1;
    for (const count of buckets) expect(Math.abs(count - viewers / 10)).toBeLessThan(viewers / 100);
  });

  test("the same viewer rolls the same number on every visit, so a reload can't roll again", () => {
    expect(rollFor(`${cowSeed("viewer-a", "octo-org/api#344")} haul`)).toBe(rollFor(`${cowSeed("viewer-a", "octo-org/api#344")} haul`));
  });

  test.each([undefined, null, "", 42])("a stored %p is no key", (stored) => {
    expect(viewerSeedFrom(stored)).toBeNull();
  });

  test("the first read makes a key and keeps it, and later reads return that key", async () => {
    const held = syncStorage();
    const first = await readViewerSeed();
    expect(first).not.toBe("");
    expect(held[VIEWER_SEED_KEY]).toBe(first);
    expect(await readViewerSeed()).toBe(first);
  });

  test("a key already in storage, synced from another browser, is the one used", async () => {
    syncStorage({ [VIEWER_SEED_KEY]: "synced-key" });
    expect(await readViewerSeed()).toBe("synced-key");
  });
});
