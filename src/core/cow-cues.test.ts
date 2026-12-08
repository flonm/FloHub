import { describe, expect, test } from "bun:test";
import {
  aheadInQueue,
  arrivalMoment,
  carryFacts,
  conflictDue,
  type CowArrival,
  type CowFacts,
  cowFactsOf,
  cowNews,
  countNits,
  crateLabel,
  dayOf,
  greetingFor,
  HIDE_ODDS,
  hidesHere,
  LAUNCH_MS,
  launchDue,
  markLaunched,
  mergeMoment,
  type MergeContext,
  newsCow,
  nightOf,
  type RawCowPull,
  markTower,
  STALE_MS,
  TOWER_HERE,
  TOWER_MERGED,
  towerMark,
  towerSigns,
} from "./cow-cues";
import type { StackEntry, StackView } from "./stack";

const OPEN: CowFacts = { state: "open", inMergeQueue: false, conflict: false, checks: "passed", verdict: null, unresolved: 0, queuePosition: null };

/** @param changes What differs from an open pull request with passing checks. @returns The facts. */
function facts(changes: Partial<CowFacts>): CowFacts {
  return { ...OPEN, ...changes };
}

const RAW: RawCowPull = {
  state: "OPEN",
  isDraft: false,
  mergeable: "MERGEABLE",
  reviewDecision: null,
  statusCheckRollup: null,
  latestOpinionatedReviews: { nodes: [] },
  reviewThreads: { nodes: [] },
};

describe("what the cows see of a pull request", () => {
  test.each<[RawCowPull["statusCheckRollup"], CowFacts["checks"]]>([
    [null, null],
    [{ state: "PENDING" }, "running"],
    [{ state: "EXPECTED" }, "running"],
    [{ state: "SUCCESS" }, "passed"],
    [{ state: "FAILURE" }, "failed"],
    [{ state: "ERROR" }, "failed"],
  ])("checks rolled up as %p stand %p", (rollup, checks) => {
    expect(cowFactsOf({ ...RAW, statusCheckRollup: rollup }, "open").checks).toBe(checks);
  });

  test.each<[RawCowPull["reviewDecision"], string[], CowFacts["verdict"]]>([
    ["APPROVED", [], "approved"],
    ["CHANGES_REQUESTED", [], "changes"],
    ["REVIEW_REQUIRED", ["APPROVED"], null],
    [null, ["APPROVED"], "approved"],
    [null, ["APPROVED", "CHANGES_REQUESTED"], "changes"],
    [null, ["COMMENTED"], null],
  ])("GitHub's decision %p with latest reviews %p is the verdict %p", (decision, reviews, verdict) => {
    const raw = { ...RAW, reviewDecision: decision, latestOpinionatedReviews: { nodes: reviews.map((state) => ({ state })) } };
    expect(cowFactsOf(raw, "open").verdict).toBe(verdict);
  });

  test("the unresolved threads are counted, the merge queue place and the conflict read", () => {
    const raw: RawCowPull = {
      ...RAW,
      mergeable: "CONFLICTING",
      isInMergeQueue: true,
      mergeQueueEntry: { position: 3 },
      reviewThreads: { nodes: [{ isResolved: true }, { isResolved: false }, { isResolved: false }] },
    };
    expect(cowFactsOf(raw, "open")).toEqual({ ...OPEN, conflict: true, inMergeQueue: true, queuePosition: 3, unresolved: 2, checks: null });
  });

  test("an overview cached before FloHub asked for the merge queue knows of none", () => {
    expect(cowFactsOf(RAW, "open")).toMatchObject({ inMergeQueue: false, queuePosition: null });
  });
});

describe("the news the cows come for", () => {
  test.each<[string, Partial<CowFacts>, Partial<CowFacts>, ReturnType<typeof cowNews>]>([
    ["an open one gets merged", {}, { state: "merged" }, "merged"],
    ["a draft gets merged", { state: "draft" }, { state: "merged" }, "merged"],
    ["a queued one gets merged", { inMergeQueue: true }, { state: "merged" }, "merged"],
    ["an open one joins the merge queue", {}, { inMergeQueue: true }, "queued"],
    ["an open one gets closed", {}, { state: "closed" }, "closed"],
    ["a draft gets closed", { state: "draft" }, { state: "closed" }, "closed"],
    ["a draft is marked ready", { state: "draft" }, {}, "ready"],
    ["checks fail", {}, { checks: "failed" }, "failed"],
    ["running checks fail", { checks: "running" }, { checks: "failed" }, "failed"],
    ["failed checks pass", { checks: "failed" }, { checks: "passed" }, "cured"],
    ["failed checks run again", { checks: "failed" }, { checks: "running" }, null],
    ["checks that passed pass", {}, {}, null],
    ["a reviewer requests changes", {}, { verdict: "changes" }, "changes"],
    ["a reviewer approves", { verdict: "changes" }, { verdict: "approved" }, "approved"],
    ["an approval stays", { verdict: "approved" }, { verdict: "approved" }, null],
    ["the last thread is resolved", { unresolved: 2 }, { unresolved: 0 }, "resolved"],
    ["a thread is resolved, others stay", { unresolved: 2 }, { unresolved: 1 }, null],
    ["it moves up the merge queue", { inMergeQueue: true, queuePosition: 4 }, { inMergeQueue: true, queuePosition: 2 }, "moved"],
    ["it moves down the merge queue", { inMergeQueue: true, queuePosition: 2 }, { inMergeQueue: true, queuePosition: 3 }, null],
    ["a closed one's checks fail", { state: "closed" }, { state: "closed", checks: "failed" }, null],
    ["it gets merged as its checks fail", {}, { state: "merged", checks: "failed" }, "merged"],
    ["it gets approved as its last thread is resolved", { unresolved: 1 }, { verdict: "approved", unresolved: 0 }, "approved"],
  ])("when %s, the news is %p", (_, before, after, news) => {
    expect(cowNews(facts(before), facts(after))).toBe(news);
  });

  test("opening a pull request is no news, nor is it going away", () => {
    expect(cowNews(undefined, facts({ state: "merged" }))).toBeNull();
    expect(cowNews(OPEN, null as unknown as undefined)).toBeNull();
  });

  test.each([
    ["ready", "debutante"],
    ["failed", "vet"],
    ["cured", "cured"],
    ["changes", "judge"],
    ["resolved", "grazing"],
    ["approved", "approval"],
  ] as const)("%p news brings %p, and only an approval brings an approval cow", (news, cow) => {
    expect(newsCow(news)).toBe(cow);
  });
});

describe("checks that run again", () => {
  test("a fix that runs before it passes cures failed checks", () => {
    const failed = carryFacts(undefined, facts({ checks: "failed" }));
    const running = carryFacts(failed, facts({ checks: "running" }));
    const passed = carryFacts(running, facts({ checks: "passed" }));
    expect(cowNews(failed, running)).toBeNull();
    expect(cowNews(running, passed)).toBe("cured");
  });

  test("checks that fail again after a rerun bring no second vet", () => {
    const failed = carryFacts(undefined, facts({ checks: "failed" }));
    const running = carryFacts(failed, facts({ checks: "running" }));
    expect(cowNews(running, carryFacts(running, facts({ checks: "failed" })))).toBeNull();
  });

  test("passing checks that run and then fail bring the vet", () => {
    const running = carryFacts(carryFacts(undefined, facts({ checks: "passed" })), facts({ checks: "running" }));
    expect(cowNews(running, carryFacts(running, facts({ checks: "failed" })))).toBe("failed");
  });

  test.each<[CowFacts["checks"], CowFacts["checks"], CowFacts["settled"]]>([
    ["failed", "running", "failed"],
    ["passed", "running", "passed"],
    ["running", "running", null],
    [null, "running", null],
    ["failed", "passed", "passed"],
    ["failed", null, null],
  ])("checks that were %p and are %p last finished %p", (before, after, settled) => {
    expect(carryFacts(facts({ checks: before }), facts({ checks: after })).settled).toBe(settled);
  });

  test("checks the viewer never saw finish have no last result", () => {
    expect(carryFacts(undefined, facts({ checks: "running" })).settled).toBeNull();
  });
});

describe("the conflict cows", () => {
  test.each<[string, Partial<CowFacts>, boolean, boolean]>([
    ["an open one conflicts", { conflict: true }, false, true],
    ["a draft conflicts", { state: "draft", conflict: true }, false, true],
    ["they already locked horns over it", { conflict: true }, true, false],
    ["it doesn't conflict, or GitHub hasn't worked it out yet", {}, false, false],
    ["a closed one conflicts", { state: "closed", conflict: true }, false, false],
    ["a merged one conflicts", { state: "merged", conflict: true }, false, false],
  ])("come when %s: %p", (_, changes, shown, due) => {
    expect(conflictDue(facts(changes), shown)).toBe(due);
  });
});

describe("the merge queue", () => {
  test.each<[number | null, number]>([
    [1, 0],
    [4, 3],
    [0, 0],
    [null, 0],
  ])("at place %p, %p wait ahead", (position, ahead) => {
    expect(aheadInQueue(position)).toBe(ahead);
  });
});

describe("the greeting", () => {
  const NIGHT = new Date(2026, 11, 1, 23, 30);
  const DAY = new Date(2026, 11, 1, 15, 0);

  test.each<[string, ReturnType<typeof arrivalMoment>, Date, string | null, ReturnType<typeof greetingFor>]>([
    ["a conflict at night", "conflict", NIGHT, null, { show: "conflict", night: null }],
    ["a huge diff on the first visit of a night", "fridge", NIGHT, null, { show: "nightShift", night: "2026-12-01" }],
    ["a huge diff later that night", "fridge", NIGHT, "2026-12-01", { show: "fridge", night: null }],
    ["nothing special on the first visit of a night", null, NIGHT, "2026-11-30", { show: "nightShift", night: "2026-12-01" }],
    ["a huge diff by day", "fridge", DAY, null, { show: "fridge", night: null }],
    ["nothing special by day", null, DAY, null, { show: null, night: null }],
  ])("for %s is %p", (_, arrival, now, lastNight, greeting) => {
    expect(greetingFor(arrival, now, lastNight)).toEqual(greeting);
  });
});

describe("the cow that greets a pull request", () => {
  const NOW = Date.parse("2026-12-01T12:00:00Z");
  const ARRIVAL: CowArrival = { facts: OPEN, title: "Add a thing", additions: 40, deletions: 10, createdAt: "2026-11-30T12:00:00Z", nits: 0, tower: [], bot: false };

  /** @param changes What differs from an ordinary open pull request. @returns The moment that greets it. */
  const greet = (changes: Partial<CowArrival>): ReturnType<typeof arrivalMoment> => arrivalMoment({ ...ARRIVAL, ...changes }, NOW);

  test.each<[string, Partial<CowArrival>, ReturnType<typeof arrivalMoment>]>([
    ["an ordinary one", {}, null],
    ["a conflict", { facts: facts({ conflict: true }) }, "conflict"],
    ["a revert", { title: 'Revert "Add a thing"' }, "timeMachine"],
    ["a title that only mentions a revert", { title: "Fix the revert button" }, null],
    ["a huge diff", { additions: 1900, deletions: 100 }, "fridge"],
    ["one line short of huge", { additions: 1900, deletions: 99 }, null],
    ["mostly deletions", { additions: 100, deletions: 600 }, "demolition"],
    ["many deletions, as many additions", { additions: 600, deletions: 600 }, null],
    ["a one-line change", { additions: 1, deletions: 1 }, "minimalist"],
    ["a one-line addition", { additions: 1, deletions: 0 }, "minimalist"],
    ["no change at all", { additions: 0, deletions: 0 }, null],
    ["an overview cached before the line counts", { additions: null, deletions: null }, null],
    ["one open for three weeks", { createdAt: new Date(NOW - STALE_MS).toISOString() }, "cobweb"],
    ["one open for a day less", { createdAt: new Date(NOW - STALE_MS + 86_400_000).toISOString() }, null],
    ["three nits", { nits: 3 }, "salon"],
    ["one in the merge queue", { facts: facts({ inMergeQueue: true }) }, "milkBar"],
    ["a conflicting revert", { facts: facts({ conflict: true }), title: 'Revert "x"' }, "conflict"],
    ["a huge revert", { title: 'Revert "x"', additions: 3000 }, "timeMachine"],
    ["a huge deletion", { additions: 0, deletions: 4000 }, "demolition"],
    ["a merged revert", { facts: facts({ state: "merged" }), title: 'Revert "x"' }, null],
    ["a closed huge one", { facts: facts({ state: "closed" }), additions: 3000 }, null],
    ["a draft revert", { facts: facts({ state: "draft" }), title: 'Revert "x"' }, "timeMachine"],
    ["one a bot opened", { bot: true }, "deliveryVan"],
    ["a bot's conflicting one", { bot: true, facts: facts({ conflict: true }) }, "conflict"],
    ["a bot's huge one", { bot: true, additions: 3000 }, "fridge"],
    ["a layer of a stack", { tower: ["#1 schema", "▸ #2 api"] }, "stackTower"],
    ["a stacked revert", { tower: ["#1 schema", "▸ #2 api"], title: 'Revert "x"' }, "timeMachine"],
    ["a stacked one with three nits", { tower: ["#1 schema", "▸ #2 api"], nits: 3 }, "salon"],
    ["a stacked one in the merge queue", { tower: ["#1 schema", "▸ #2 api"], facts: facts({ inMergeQueue: true }) }, "stackTower"],
  ])("%s gets %p", (_, changes, moment) => {
    expect(greet(changes)).toBe(moment);
  });

  test.each<[string, number]>([
    ["nit: rename this", 1],
    ["Nits below", 1],
    ["A few nitpicks, nothing big", 1],
    ["unit tests are missing", 0],
    ["the knitting module", 0],
    ["", 0],
  ])("%p counts as %p nits", (text, nits) => {
    expect(countNits([text])).toBe(nits);
  });
});

/** @param position Its place, from 1 at the base. @param changes What differs. @returns A layer of the stack. */
function layer(position: number, changes: Partial<StackEntry> = {}): StackEntry {
  return {
    number: 100 + position,
    title: `layer ${position}`,
    url: `https://github.com/o/r/pull/${100 + position}`,
    position,
    tone: "neutral",
    label: "Review required",
    detail: null,
    merged: false,
    current: false,
    resolvedThreads: 0,
    totalThreads: 0,
    lastActivity: "2026-12-01T12:00:00Z",
    ...changes,
  };
}

/** @param layers The layers, any order. @returns A stack of them, numbered 7. */
function stack(layers: StackEntry[], number: number | null = 7): StackView {
  return {
    number,
    baseRefName: "main",
    entries: layers.toSorted((a, b) => b.position - a.position),
    currentPosition: layers.find((entry) => entry.current)?.position ?? 1,
    size: layers.length,
  };
}

describe("the stack tower", () => {
  test("a stack of three stands bottom first, the opened layer marked", () => {
    expect(towerSigns(stack([layer(1), layer(2, { current: true }), layer(3)]))).toEqual(["#101 layer 1", `${TOWER_HERE}#102 layer 2`, "#103 layer 3"]);
  });

  test("a pull request in no stack gets no tower", () => {
    expect(towerSigns(stack([layer(1, { current: true })], null))).toEqual([]);
  });

  test("one open layer left over merged ones gets no tower", () => {
    expect(towerSigns(stack([layer(1, { merged: true }), layer(2, { current: true })]))).toEqual([]);
  });

  test("only the last merged layer stands under the open ones, to trot off", () => {
    expect(towerSigns(stack([layer(1, { merged: true }), layer(2, { merged: true }), layer(3, { current: true }), layer(4)]))).toEqual([
      `#102 layer 2${TOWER_MERGED}`,
      `${TOWER_HERE}#103 layer 3`,
      "#104 layer 4",
    ]);
  });

  test.each<[string, number, number[]]>([
    ["the bottom of eight", 1, [1, 2, 3, 4, 5]],
    ["the middle of eight", 5, [3, 4, 5, 6, 7]],
    ["the top of eight", 8, [4, 5, 6, 7, 8]],
  ])("a stack taller than five keeps five around %s", (_, here, kept) => {
    const layers = Array.from({ length: 8 }, (_slot, index) => layer(index + 1, { current: index + 1 === here }));
    expect(towerSigns(stack(layers)).map((sign) => Number(/#(\d+)/u.exec(sign)?.[1]) - 100)).toEqual(kept);
  });

  test("a tower stands once a day for each stack", () => {
    const monday = towerMark("o/r", 7, new Date(2026, 11, 7, 9, 0));
    const tuesday = towerMark("o/r", 7, new Date(2026, 11, 8, 9, 0));
    const marks = markTower(markTower([], monday), towerMark("o/r", 8, new Date(2026, 11, 7, 10, 0)));
    expect(marks).toEqual(["2026-12-07 o/r#7", "2026-12-07 o/r#8"]);
    expect(marks.includes(tuesday)).toBe(false);
    expect(markTower(marks, tuesday)).toEqual(["2026-12-08 o/r#7"]);
    expect(markTower(marks, monday)).toEqual(["2026-12-07 o/r#8", "2026-12-07 o/r#7"]);
  });
});

describe("the delivery van", () => {
  test.each<[string, string]>([
    ["chore(deps): bump lodash from 4.17.20 to 4.17.21", "bump lodash from 4.17.20 to 4.17.21"],
    ["build(deps-dev)!: bump typescript to 6", "bump typescript to 6"],
    ["Update dependency eslint to v10", "Update dependency eslint to v10"],
    ["chore(deps): update all non-major dependencies to their latest versions", "update all non-major dependencies to their …"],
  ])("%p's crate says %p", (title, label) => {
    expect(crateLabel(title)).toBe(label);
  });
});

describe("hide and seek", () => {
  test.each<[string, number, boolean]>([
    ["the lowest roll", 0, true],
    ["a roll just under the odds", 1 / HIDE_ODDS - 1e-9, true],
    ["a roll at the odds", 1 / HIDE_ODDS, false],
    ["the highest roll", 0.999, false],
  ])("%s hides a cow: %p", (_, roll, hides) => {
    expect(hidesHere(roll)).toBe(hides);
  });
});

describe("the ship launch", () => {
  const NOW_MS = Date.parse("2026-12-08T12:00:00Z");
  const RELEASE: { key: string; publishedAt: string | null } = { key: "o/r@v2.0.0", publishedAt: "2026-12-08T11:00:00Z" };

  test.each<[string, Partial<typeof RELEASE>, string[], boolean]>([
    ["a release published an hour ago", {}, [], true],
    ["one published a moment short of a day ago", { publishedAt: new Date(NOW_MS - LAUNCH_MS + 1000).toISOString() }, [], true],
    ["one published a day ago", { publishedAt: new Date(NOW_MS - LAUNCH_MS).toISOString() }, [], false],
    ["one already launched", {}, ["o/r@v2.0.0"], false],
    ["another repository's launched release of the same tag", {}, ["o/other@v2.0.0"], true],
    ["a draft, with no date", { publishedAt: null }, [], false],
    ["one dated in the future, by a skewed clock", { publishedAt: "2026-12-08T13:00:00Z" }, [], false],
  ])("%s launches: %p", (_, changes, launched, due) => {
    expect(launchDue({ ...RELEASE, ...changes }, launched, NOW_MS)).toBe(due);
  });

  test("the ship cow remembers the last twenty launches, the newest last", () => {
    const keys = Array.from({ length: 25 }, (_slot, index) => `o/r@v${index}`);
    let launched: string[] = [];
    for (const key of keys) launched = markLaunched(launched, key);
    expect(launched).toEqual(keys.slice(5));
    expect(markLaunched(launched, "o/r@v10").at(-1)).toBe("o/r@v10");
    expect(markLaunched(launched, "o/r@v10")).toHaveLength(20);
  });
});

describe("the time of day", () => {
  test.each<[string, Date, string | null]>([
    ["at 11 pm, the night is the evening's", new Date(2026, 11, 1, 23, 0), "2026-12-01"],
    ["at 2 am, the night is the evening before's", new Date(2026, 11, 2, 2, 0), "2026-12-01"],
    ["at 4:59 am, still that night", new Date(2026, 11, 2, 4, 59), "2026-12-01"],
    ["at 5 am, it is day", new Date(2026, 11, 2, 5, 0), null],
    ["at 10:59 pm, it is day", new Date(2026, 11, 1, 22, 59), null],
    ["past midnight on the 1st, the night is the last of the month before's", new Date(2026, 0, 1, 1, 0), "2025-12-31"],
  ])("%s", (_, now, night) => {
    expect(nightOf(now)).toBe(night);
  });

  test("a day is named by its local date", () => {
    expect(dayOf(new Date(2026, 2, 7, 23, 59))).toBe("2026-03-07");
  });
});

describe("the cow that celebrates a merge", () => {
  // 1 December 2026 is a Tuesday; 4 December a Friday; 1 January 2027 a Friday too.
  const CONTEXT: MergeContext = { now: new Date(2026, 11, 1, 15, 0), viewer: "mona", author: "mona", mergedBy: "mona", lastMergeDay: "2026-12-01" };

  test.each<[string, Partial<MergeContext>, ReturnType<typeof mergeMoment>]>([
    ["the viewer merges their own on a Tuesday afternoon", {}, null],
    ["someone else merges the viewer's", { mergedBy: "hubot" }, "stork"],
    ["someone else merges someone else's", { author: "octocat", mergedBy: "hubot" }, null],
    ["GitHub doesn't say who merged it", { mergedBy: null }, null],
    ["a Friday afternoon", { now: new Date(2026, 11, 4, 14, 0) }, "panic"],
    ["a Friday morning", { now: new Date(2026, 11, 4, 9, 0), lastMergeDay: "2026-12-04" }, null],
    ["the first merge of a morning", { now: new Date(2026, 11, 2, 9, 0) }, "rooster"],
    ["the first merge of an afternoon", { now: new Date(2026, 11, 2, 13, 0) }, null],
    ["the second merge of a morning", { now: new Date(2026, 11, 1, 9, 0) }, null],
    ["the first merge ever, in the morning", { now: new Date(2026, 11, 1, 9, 0), lastMergeDay: null }, "rooster"],
    ["someone else merges the viewer's on a Friday afternoon", { now: new Date(2026, 11, 4, 16, 0), mergedBy: "hubot" }, "stork"],
    ["the first merge of a Friday, after 2 pm", { now: new Date(2026, 11, 4, 15, 0), lastMergeDay: null }, "panic"],
    ["the first merge of 1 January, in the morning", { now: new Date(2027, 0, 1, 9, 0) }, "newYear"],
    ["the first merge of 1 January, on a Friday afternoon", { now: new Date(2027, 0, 1, 15, 0) }, "newYear"],
    ["the second merge of 1 January, in the morning", { now: new Date(2027, 0, 1, 9, 0), lastMergeDay: "2027-01-01" }, null],
    ["someone else merges the viewer's on 1 January", { now: new Date(2027, 0, 1, 9, 0), mergedBy: "hubot" }, "stork"],
    ["the first merge of 2 January, in the morning", { now: new Date(2027, 0, 2, 9, 0) }, "rooster"],
  ])("when %s, it is %p", (_, changes, moment) => {
    expect(mergeMoment({ ...CONTEXT, ...changes })).toBe(moment);
  });
});
