import { CONFLICT_LINES, type CowShow, type CowTrick, lineFor, pickTrick } from "../core/cow";
import type { CowRank } from "../core/cow-dex";
import type { Show } from "./cow-parts";
import { PULL_SHOWS } from "./cow-pull-shows";
import { REVIEW_SHOWS } from "./cow-review-shows";
import { TRICK_SHOWS } from "./cow-tricks";

/** Every show by its name: each of the merge cow's tricks, and each moment the cows come for on the stage. */
export const SHOWS = { ...TRICK_SHOWS, ...PULL_SHOWS, ...REVIEW_SHOWS };

/** A show the cows put on. */
export type ShowName = keyof typeof SHOWS;

/** @param name A trick or a moment. @returns Whether it plays on the stage, rather than only in the inbox. */
export function playsOnStage(name: CowShow): boolean {
  return Object.hasOwn(SHOWS, name);
}

/** What the cows say in a show. */
export type ShowLines<Name extends ShowName> = (typeof SHOWS)[Name] extends Show<infer Lines> ? Lines : never;

/**
 * What every show shares: the stage over the whole window, the bubble, the cow, her trot and her ASCII props. A show
 * reads its own length as `var(--show)`, and the spots just off either edge as `--offstage-left` and
 * `--offstage-right`.
 */
const STAGE_STYLES = `
:host {
  --offstage-left: -260px;
  --offstage-right: calc(100vw + 20px);
  position: fixed;
  inset: 0;
  z-index: 2147483001;
  overflow: hidden;
  pointer-events: none;
}
pre {
  margin: 0;
  color: var(--fgColor-default, #1f2328);
  font: 12px/1.15 var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
}
.stage, .corner { position: absolute; inset: 0; }
@media (prefers-reduced-motion: reduce) { .corner { display: none; } }
.actor {
  position: absolute;
  bottom: 16px;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.moo {
  margin: 0 0 4px 64px;
  padding: 4px 10px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 12px;
  background: var(--bgColor-default, #ffffff);
  color: var(--fgColor-default, #1f2328);
  font: 600 13px/1.4 var(--fontStack-sansSerif, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif);
  white-space: nowrap;
  box-shadow: var(--shadow-floating-small, 0 1px 3px rgba(31, 35, 40, 0.12));
}
.cow {
  padding: 6px 12px;
  border: 1px solid var(--borderColor-default, #d1d9e0);
  border-radius: 12px;
  background: var(--bgColor-default, #ffffff);
  box-shadow: var(--shadow-floating-small, 0 1px 3px rgba(31, 35, 40, 0.12));
  animation: trot 300ms ease-in-out infinite alternate;
}
.eyes { position: relative; }
/* Her gold bell and beard, which she earns with the merges she sees. */
/* Props a show hangs on her hang from her body, wherever the show moves it; her bell and beard from her. */
.body, .cow { position: relative; }
.bell, .beard { position: absolute; display: none; line-height: 1; }
/*
 * Both hang under her muzzle, the (__) in columns 12 to 15 of her third line, placed in her own font's units (a column
 * is 0.6em, a line 1.15em) so they follow a show that draws her smaller. The beard is a shaggy goatee; the bell hangs
 * from her collar, under the beard once she has one.
 */
.bell { left: calc(12px + 7.75em); top: calc(6px + 3.4em); }
.beard {
  left: calc(12px + 7.45em);
  top: calc(6px + 3.5em);
  width: 2em;
  height: 1.7em;
  /* Thin strands, like the lines she is drawn with, tapering to a point. */
  background: repeating-linear-gradient(90deg, var(--fgColor-muted, #59636e) 0 1.5px, transparent 1.5px 3.5px);
  clip-path: polygon(0 0, 100% 0, 88% 45%, 66% 80%, 50% 100%, 34% 80%, 12% 45%);
}
:host([data-rank="bell"]) .bell, :host([data-rank="beard"]) .bell, :host([data-rank="beard"]) .beard { display: block; }
:host([data-rank="beard"]) .bell { left: calc(12px + 9.6em); top: calc(6px + 3.5em); }
.eyes .shut { position: absolute; inset: 0; opacity: 0; }
@keyframes trot { from { translate: 0 0; } to { translate: 0 -3px; } }
/* Two blinks a little before and after the middle of a show, for her eyes to run over its length. */
@keyframes blink-open { 0% { opacity: 1; } 42% { opacity: 0; } 44% { opacity: 1; } 54% { opacity: 0; } 56% { opacity: 1; } }
@keyframes blink-shut { 0% { opacity: 0; } 42% { opacity: 1; } 44% { opacity: 0; } 54% { opacity: 1; } 56% { opacity: 0; } }
`;

/**
 * The cows' stage over the whole page. The merge cow performs a trick when the viewer watches a pull request join the
 * merge queue or get merged, and the cows come for other moments too. A show on the stage plays once; one in the corner,
 * like the treadmill, loops until the extension takes it away, and goes on beside a show on the stage. Every show on the
 * stage plays for everyone, reduced motion or not: they are a few seconds of decoration the viewer opted into with fun
 * mode. The corner's loop goes on for minutes, so it stays away for a viewer who asked for reduced motion.
 */
/** How long she runs on the treadmill, at the most, before she gives up on checks that don't finish. */
const TREADMILL_MAX_MS = 15 * 60_000;

export class MergeCow {
  private readonly host: HTMLElement;
  private readonly shadow: ShadowRoot;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private cornerTimer: ReturnType<typeof setTimeout> | undefined;
  /** The trick she performed last, which she doesn't repeat. */
  private last: CowTrick | undefined;
  /** Whether she gave up on the treadmill for this run of checks. */
  private tired = false;

  constructor() {
    this.host = document.createElement("flohub-merge-cow");
    // The cows are decoration; a toast says any news in words.
    this.host.setAttribute("aria-hidden", "true");
    this.shadow = this.host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = [STAGE_STYLES, ...Object.values(SHOWS).map((show) => show.css)].join("\n");
    this.shadow.append(style);
  }

  /** @param rank How the merge cow looks after the merges she saw: with a gold bell, a beard, or neither. */
  setRank(rank: CowRank): void {
    if (rank === "calf") delete this.host.dataset.rank;
    else this.host.dataset.rank = rank;
  }

  /**
   * Puts a show on the stage, or in the corner for one that loops, without clearing it afterwards. The other methods
   * are what the extension uses.
   * @param name The show.
   * @param lines What the cows in it say.
   * @param moment Where in the show to hold it still, from 0 at its start to 1 at its end, as a story pictures it;
   *   left out, the show plays.
   * @returns How long the show lasts, in milliseconds.
   */
  render<Name extends ShowName>(name: Name, lines: ShowLines<Name>, moment?: number): number {
    if (!this.host.isConnected) document.body.append(this.host);
    // The lines fit the show by its name; TypeScript can't follow a generic key into the table.
    const show = SHOWS[name] as unknown as Show<ShowLines<Name>>;
    const layer = show.loop ? "corner" : "stage";
    const stage = document.createElement("div");
    stage.className = layer;
    stage.dataset.show = name;
    stage.style.setProperty("--show", `${show.ms}ms`);
    stage.append(...show.build(...lines));
    this.shadow.querySelector(`.${layer}`)?.remove();
    this.shadow.append(stage);
    if (moment !== undefined) {
      const animations = stage.getAnimations({ subtree: true });
      for (const animation of animations) {
        animation.pause();
        animation.currentTime = moment * show.ms;
      }
    }
    return show.ms;
  }

  /** @returns The trick she performs, picked at random, never the one she did last time. */
  perform(): CowTrick {
    const trick = pickTrick(this.last, Math.random());
    this.last = trick;
    this.show(trick, [lineFor(trick, Math.random())]);
    return trick;
  }

  /**
   * Plays a show on the stage once, in place of the one there.
   * @param name The show.
   * @param lines What the cows in it say.
   */
  show<Name extends ShowName>(name: Name, lines: ShowLines<Name>): void {
    const ms = this.render(name, lines);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.clear("stage"), ms);
  }

  /**
   * Plays a show from the cow collection again, with example lines where it takes more than what its cow says.
   * @param name The show; one that only the inbox shows plays nothing here.
   */
  replay(name: CowShow): void {
    const moo = lineFor(name, Math.random());
    if (name === "conflict") {
      this.show("conflict", [...CONFLICT_LINES[0]]);
      return;
    }
    if (name === "milkBar" || name === "funeral") {
      this.show(name, [moo, name === "milkBar" ? "3" : "feature/my-branch"]);
      return;
    }
    if (name === "treadmill") {
      // The treadmill loops in the corner while checks run; here she runs two rounds, then falls off.
      this.treadmill(true, moo);
      clearTimeout(this.cornerTimer);
      this.cornerTimer = setTimeout(() => this.treadmill(false, lineFor("treadmillDone", Math.random())), 2 * SHOWS.treadmill.ms);
    } else if (name === "treadmillDone") {
      this.treadmill(true, lineFor("treadmill", Math.random()));
      this.treadmill(false, moo);
    } else if (name !== "hammock" && name !== "mailPile") {
      this.show(name, [moo]);
    }
  }

  /**
   * Keeps her on the treadmill in the corner while the checks run, and lets her fall off once they are done.
   * @param running Whether the checks are running.
   * @param moo What she says: on the treadmill while they run, falling off once they are done.
   * @returns The show she just started in the corner, if any, for the cow collection to count.
   */
  treadmill(running: boolean, moo: string): "treadmill" | "treadmillDone" | null {
    const on = this.shadow.querySelector<HTMLElement>(".corner")?.dataset.show;
    if (running) {
      // A check that never reports would keep her running for good; after a while she gives up until the next run.
      if (on === "treadmill" || this.tired) return null;
      clearTimeout(this.cornerTimer);
      this.render("treadmill", [moo]);
      this.cornerTimer = setTimeout(() => {
        this.tired = true;
        this.fallOff(lineFor("treadmillDone", Math.random()));
      }, TREADMILL_MAX_MS);
      return "treadmill";
    }
    this.tired = false;
    if (on !== "treadmill") return null;
    this.fallOff(moo);
    return "treadmillDone";
  }

  /** @param moo What she says, falling off the treadmill in the corner. */
  private fallOff(moo: string): void {
    clearTimeout(this.cornerTimer);
    const { ms } = SHOWS.treadmillDone;
    // She falls off where she ran, in the corner, while the stage stays free for other shows.
    this.shadow.querySelector(".corner")?.remove();
    const corner = document.createElement("div");
    corner.className = "corner";
    corner.dataset.show = "treadmillDone";
    corner.style.setProperty("--show", `${ms}ms`);
    corner.append(...SHOWS.treadmillDone.build(moo));
    this.shadow.append(corner);
    this.cornerTimer = setTimeout(() => this.clear("corner"), ms);
  }

  /** Ends every show, as when the viewer leaves the pull request they came for. */
  stop(): void {
    clearTimeout(this.timer);
    clearTimeout(this.cornerTimer);
    this.shadow.querySelector(".stage")?.remove();
    this.shadow.querySelector(".corner")?.remove();
    this.host.remove();
  }

  /** @param layer The layer whose show ended; the host leaves the page once both are empty. */
  private clear(layer: "stage" | "corner"): void {
    this.shadow.querySelector(`.${layer}`)?.remove();
    if (!this.shadow.querySelector(".stage, .corner")) this.host.remove();
  }
}
