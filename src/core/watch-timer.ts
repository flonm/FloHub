/** What a {@link WatchTimer} reads the time from and schedules with; the page's own clock, unless a test pins it. */
export interface WatchClock {
  now: () => number;
  set: (run: () => void, ms: number) => unknown;
  clear: (handle: unknown) => void;
}

const PAGE_CLOCK: WatchClock = {
  now: () => performance.now(),
  set: (run, ms) => setTimeout(run, ms),
  clear: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
};

/**
 * Counts down only the time the viewer could watch, and calls back once that reaches the length it was given: a show
 * that waits while the tab is in the background, and resumes where it stopped once the viewer comes back.
 */
export class WatchTimer {
  /** How long it still has to run while watched, in milliseconds. */
  private left: number;
  /** When it last started running, or null while it is paused. */
  private since: number | null = null;
  private handle: unknown;
  private over = false;

  /**
   * @param ms How long it runs while watched.
   * @param done What it calls once it ran that long, unless cancelled first.
   * @param watched Whether the viewer is watching as it starts; it waits, paused, if not.
   * @param clock The clock it runs on.
   */
  constructor(
    ms: number,
    private readonly done: () => void,
    watched: boolean,
    private readonly clock: WatchClock = PAGE_CLOCK,
  ) {
    this.left = Math.max(0, ms);
    if (watched) this.resume();
  }

  /** Stops counting, as when the tab goes to the background. */
  pause(): void {
    if (this.over || this.since === null) return;
    this.clock.clear(this.handle);
    this.left = Math.max(0, this.left - (this.clock.now() - this.since));
    this.since = null;
  }

  /** Counts on from where it paused, as when the viewer comes back to the tab. */
  resume(): void {
    if (this.over || this.since !== null) return;
    this.since = this.clock.now();
    this.handle = this.clock.set(() => {
      this.over = true;
      this.done();
    }, this.left);
  }

  /** Ends it without calling back, as for a show that something cut short. */
  cancel(): void {
    if (this.over) return;
    this.over = true;
    this.clock.clear(this.handle);
  }
}
