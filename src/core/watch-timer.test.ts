import { describe, expect, test } from "bun:test";
import { type WatchClock, WatchTimer } from "./watch-timer";

/** A clock a test moves by hand, firing what falls due as it goes. */
function fakeClock(): WatchClock & { advance: (ms: number) => void } {
  let now = 0;
  let next = 0;
  const due = new Map<number, { at: number; run: () => void }>();
  return {
    now: () => now,
    set(run, ms) {
      next += 1;
      due.set(next, { at: now + ms, run });
      return next;
    },
    clear(handle) {
      due.delete(handle as number);
    },
    advance(ms) {
      now += ms;
      for (const [handle, entry] of due) {
        if (entry.at > now) continue;
        due.delete(handle);
        entry.run();
      }
    },
  };
}

function timer(ms: number, watched: boolean) {
  const clock = fakeClock();
  let calls = 0;
  const watch = new WatchTimer(ms, () => calls++, watched, clock);
  return { clock, watch, calls: () => calls };
}

describe("WatchTimer", () => {
  test("a show watched to its end counts once", () => {
    const { clock, calls } = timer(1000, true);
    clock.advance(999);
    expect(calls()).toBe(0);
    clock.advance(1);
    expect(calls()).toBe(1);
    clock.advance(5000);
    expect(calls()).toBe(1);
  });

  test("a show that starts in a background tab waits for the viewer", () => {
    const { clock, watch, calls } = timer(1000, false);
    clock.advance(10_000);
    expect(calls()).toBe(0);
    watch.resume();
    clock.advance(999);
    expect(calls()).toBe(0);
    clock.advance(1);
    expect(calls()).toBe(1);
  });

  test("time in the background doesn't count towards the end", () => {
    const { clock, watch, calls } = timer(1000, true);
    clock.advance(600);
    watch.pause();
    clock.advance(10_000);
    expect(calls()).toBe(0);
    watch.resume();
    clock.advance(399);
    expect(calls()).toBe(0);
    clock.advance(1);
    expect(calls()).toBe(1);
  });

  test("a show cut short never counts", () => {
    const { clock, watch, calls } = timer(1000, true);
    clock.advance(500);
    watch.cancel();
    watch.resume();
    clock.advance(5000);
    expect(calls()).toBe(0);
  });

  test("pausing or resuming twice changes nothing", () => {
    const { clock, watch, calls } = timer(1000, true);
    watch.resume();
    clock.advance(400);
    watch.pause();
    watch.pause();
    clock.advance(400);
    watch.resume();
    watch.resume();
    clock.advance(599);
    expect(calls()).toBe(0);
    clock.advance(1);
    expect(calls()).toBe(1);
  });
});
