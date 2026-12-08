import { type CowLook, type CowShow, type CowTrick, lineFor, pickTrick } from "../core/cow";
import { type ConflictLines, conflictLinesFor, type CowApproval, type CowConflict, type CowHaul, isConflict } from "../core/cow-families";
import type { CowRank } from "../core/cow-dex";
import { TOWER_HERE } from "../core/cow-cues";
import { WatchTimer } from "../core/watch-timer";
import type { Show } from "./cow-parts";
import { dressHost, WARDROBE_STYLES } from "./cow-wardrobe";
import type { Outfit } from "../core/wardrobe";
import { APPROVAL_SHOWS } from "./cow-approval-shows";
import { DUEL_SHOWS } from "./cow-duel-shows";
import { milkyWay } from "./cow-mythic-milky-way";
import { multiverse } from "./cow-mythic-multiverse";
import { pyramid } from "./cow-mythic-pyramid";
import { wedding } from "./cow-mythic-wedding";
import { woodenCow } from "./cow-mythic-wooden-cow";
import { FEAT_SHOWS } from "./cow-feat-shows";
import { HAUL_SHOWS } from "./cow-haul-shows";
import { PULL_SHOWS } from "./cow-pull-shows";
import { REVIEW_SHOWS } from "./cow-review-shows";
import { SQUABBLE_SHOWS } from "./cow-squabble-shows";
import { TRICK_SHOWS } from "./cow-tricks";

/** The shows of the cows that squabble over a merge conflict, one for each of them. */
const CONFLICT_SHOWS = { ...SQUABBLE_SHOWS, ...DUEL_SHOWS, multiverse, wedding } satisfies Record<CowConflict, Show<ConflictLines>>;

/** The shows of the cows that haul a huge diff in, one for each of them. */
const HAUL_FAMILY_SHOWS = { ...HAUL_SHOWS, ...FEAT_SHOWS, pyramid, woodenCow } satisfies Record<CowHaul, Show>;

/** The shows of the cows that celebrate an approval, one for each of them. */
const APPROVAL_FAMILY_SHOWS = { ...APPROVAL_SHOWS, milkyWay } satisfies Record<CowApproval, Show>;

/**
 * Every show by its name: each of the merge cow's tricks, each moment the cows come for on the stage, and each of the
 * collectible cows that come for a merge conflict, a huge diff or an approval.
 */
export const SHOWS = { ...TRICK_SHOWS, ...PULL_SHOWS, ...REVIEW_SHOWS, ...CONFLICT_SHOWS, ...HAUL_FAMILY_SHOWS, ...APPROVAL_FAMILY_SHOWS };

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
/*
 * The date's look. In December she wears reindeer antlers over her ^__^ (columns 12 to 15 of her first line) and a red
 * nose on her muzzle, placed in her own font's units like the bell. On 1 April every cow is a horse: her own lines turn
 * invisible and a horse is drawn over them in the same box, so every show's poses and props still move her. The rival
 * bull and the wooden cow's sentry stay what they are: they are other animals drawn in her box.
 */
.antlers, .nose { position: absolute; display: none; line-height: 1; }
.antlers { left: calc(12px + 6em); top: calc(6px - 1.05em); color: var(--fgColor-attention, #9a6700); font-weight: 700; white-space: pre; }
.nose { left: calc(12px + 7.95em); top: calc(6px + 2.45em); width: 0.55em; height: 0.55em; border-radius: 50%; background: #d1242f; box-shadow: 0 0 6px #ff4d4d; }
:host([data-look="antlers"]) .antlers, :host([data-look="antlers"]) .nose { display: block; }
:host([data-look="horse"]) .cow:not(.bull-hide, .woodenCow-sentry) { color: transparent; }
:host([data-look="horse"]) .cow:not(.bull-hide, .woodenCow-sentry)::before {
  content: "           ,/|\\A     _____/ o \\\\\\A ~~~(        /_)\\A    | ,----||\\A    ||     ||";
  position: absolute;
  inset: 0 auto auto 0;
  /* Her own padding, so the horse lands on her lines in every show, also those that draw her without any. */
  padding: inherit;
  color: var(--fgColor-default, #1f2328);
  white-space: pre;
}
:host([data-look="horse"]) .cow.head::before { content: "  ,/|\\A / o \\\\\\A(_  /"; }
.eyes .shut { position: absolute; inset: 0; opacity: 0; }
@keyframes trot { from { translate: 0 0; } to { translate: 0 -3px; } }
/* Two blinks a little before and after the middle of a show, for her eyes to run over its length. */
@keyframes blink-open { 0% { opacity: 1; } 42% { opacity: 0; } 44% { opacity: 1; } 54% { opacity: 0; } 56% { opacity: 1; } }
@keyframes blink-shut { 0% { opacity: 0; } 42% { opacity: 1; } 44% { opacity: 0; } 54% { opacity: 1; } 56% { opacity: 0; } }
${WARDROBE_STYLES}`;

/** How long she stays in the corner, at the most, before she gives up on checks that don't finish. */
const TREADMILL_MAX_MS = 15 * 60_000;

/** How long the viewer watches her run on the treadmill before she gives up on it for a deckchair beside it. */
const DECKCHAIR_MS = 5 * 60_000;

/** @returns Whether the viewer asked for reduced motion, which keeps the corner away. */
function reducedMotion(): boolean {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** @returns Whether the viewer can see the page, rather than it waiting in a background tab or a minimised window. */
function watching(): boolean {
  return document.visibilityState === "visible";
}

/**
 * The cows' stage over the whole page. The merge cow performs a trick when the viewer watches a pull request join the
 * merge queue or get merged, and the cows come for other moments too. A show on the stage plays once; one in the corner,
 * like the treadmill, loops until the extension takes it away, and goes on beside a show on the stage. Every show on the
 * stage plays for everyone, reduced motion or not: they are a few seconds of decoration the viewer opted into with fun
 * mode. The corner's loop goes on for minutes, so it stays away for a viewer who asked for reduced motion.
 *
 * A show plays only while the viewer can see the page: one that comes while the tab is in the background waits for
 * them, and one under way holds still while they are away and goes on once they are back. A show tells whoever started
 * it once the viewer saw it to its end, for the cow collection to count; one cut short never does.
 */
export class MergeCow {
  private readonly host: HTMLElement;
  private readonly shadow: ShadowRoot;
  /** Runs the show on the stage to its end. */
  private stageTimer: WatchTimer | undefined;
  /** Runs the show in the corner: her first lap on the treadmill, or her fall off it. */
  private cornerTimer: WatchTimer | undefined;
  /** Ends the treadmill after a while, however long the viewer watched. */
  private treadmillTimer: ReturnType<typeof setTimeout> | undefined;
  /** Ends a replay of the treadmill after two laps the viewer saw. */
  private replayTimer: WatchTimer | undefined;
  /** Moves her from the treadmill to the deckchair once the viewer watched her run long enough. */
  private deckchairTimer: WatchTimer | undefined;
  /** The animations {@link hold} paused while the viewer was away, which it plays on once they are back. */
  private readonly held = new Set<Animation>();
  /** The trick she performed last, which she doesn't repeat. */
  private last: CowTrick | undefined;
  /** Whether she is off the treadmill for this run of checks: she gave up on checks that don't finish, or the viewer sent her off. */
  private benched = false;

  constructor() {
    this.host = document.createElement("flohub-merge-cow");
    // The cows are decoration; a toast says any news in words.
    this.host.setAttribute("aria-hidden", "true");
    this.shadow = this.host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = [STAGE_STYLES, ...Object.values(SHOWS).map((show) => show.css)].join("\n");
    this.shadow.append(style);
    document.addEventListener("visibilitychange", () => {
      this.hold("stage", this.stageTimer);
      this.hold("corner", this.cornerTimer);
      if (watching()) {
        this.replayTimer?.resume();
        this.deckchairTimer?.resume();
        // What is still held belonged to a show that left the page while the viewer was away.
        this.held.clear();
      } else {
        this.replayTimer?.pause();
        this.deckchairTimer?.pause();
      }
    });
  }

  /** @param outfit What she wears from the shop, in every show from now on; never on another cow. */
  setOutfit(outfit: Outfit): void {
    dressHost(this.host, outfit);
  }

  /** @param look How the cows dress for the date, or null for no costume. */
  setLook(look: CowLook | null): void {
    if (look) this.host.dataset.look = look;
    else delete this.host.dataset.look;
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

  /**
   * @param watched Called with the trick once the viewer saw it to its end.
   * @returns The trick she performs, picked at random, never the one she did last time.
   */
  perform(watched?: (trick: CowTrick) => void): CowTrick {
    const trick = pickTrick(this.last, Math.random());
    this.last = trick;
    this.show(trick, [lineFor(trick, Math.random())], () => watched?.(trick));
    return trick;
  }

  /**
   * Plays a show on the stage once, in place of the one there, as soon as the viewer can see it.
   * @param name The show.
   * @param lines What the cows in it say.
   * @param watched Called once the viewer saw it to its end; never if another show or leaving the page cuts it short.
   */
  show<Name extends ShowName>(name: Name, lines: ShowLines<Name>, watched?: () => void): void {
    this.stageTimer?.cancel();
    const ms = this.render(name, lines);
    this.stageTimer = this.run("stage", ms, () => {
      this.stageTimer = undefined;
      this.clear("stage");
      watched?.();
    });
  }

  /**
   * Plays a show from the cow collection again, with example lines where it takes more than what its cow says.
   * @param name The show; one that only the inbox shows, or the cow hiding in a diff, plays nothing here.
   */
  replay(name: CowShow): void {
    // A replay is asked for, so it plays even if she was sent off the treadmill before.
    this.benched = false;
    const moo = lineFor(name, Math.random());
    if (isConflict(name)) {
      this.show(name, conflictLinesFor(name, Math.random()));
      return;
    }
    if (name === "milkBar" || name === "funeral") {
      this.show(name, [moo, name === "milkBar" ? "3" : "feature/my-branch"]);
      return;
    }
    if (name === "deliveryVan") {
      this.show(name, [moo, "bump left-pad from 1.0.0 to 1.0.1"]);
      return;
    }
    if (name === "shipLaunch") {
      this.show(name, [moo, "v2.0.0"]);
      return;
    }
    if (name === "stackTower") {
      this.show(name, [moo, "#1 the schema", `${TOWER_HERE}#2 the api`, "#3 the tests"]);
      return;
    }
    if (name === "deckchair") {
      // She lies in the deckchair two rounds, then the corner clears.
      this.endCorner();
      this.render(name, [moo]);
      this.replayTimer = new WatchTimer(2 * SHOWS.deckchair.ms, () => this.clear("corner"), watching());
      return;
    }
    if (name === "treadmill" || name === "treadmillDone") {
      // A corner replay starts from an empty corner, so one still up, the deckchair's among them, gives way to it.
      this.endCorner();
      this.shadow.querySelector(".corner")?.remove();
    }
    if (name === "treadmill") {
      // The treadmill loops in the corner while checks run; here she runs two rounds, then falls off.
      this.treadmill(true, moo);
      clearTimeout(this.treadmillTimer);
      this.replayTimer = new WatchTimer(2 * SHOWS.treadmill.ms, () => this.treadmill(false, lineFor("treadmillDone", Math.random())), watching());
    } else if (name === "treadmillDone") {
      this.treadmill(true, lineFor("treadmill", Math.random()));
      this.treadmill(false, moo);
    } else if (name !== "hammock" && name !== "mailPile" && name !== "feedMe" && name !== "fed" && name !== "sunny" && name !== "hideAndSeek") {
      this.show(name, [moo]);
    }
  }

  /**
   * Keeps her on the treadmill in the corner while the checks run, and lets her fall off once they are done. After
   * five minutes the viewer watched her run, she gives up on it and lies in a deckchair beside it instead; once the
   * checks are done, she leaves the deckchair without a fall.
   * @param running Whether the checks are running.
   * @param moo What she says: on the treadmill while they run, falling off once they are done.
   * @param watched Called with the show in the corner once the viewer saw it: a whole lap on the treadmill, a whole
   *   round in the deckchair, or her fall to its end. Never for a viewer who asked for reduced motion, who doesn't see
   *   the corner.
   */
  treadmill(running: boolean, moo: string, watched?: (show: "treadmill" | "deckchair" | "treadmillDone") => void): void {
    const on = this.shadow.querySelector<HTMLElement>(".corner")?.dataset.show;
    if (running) {
      // A check that never reports would keep her in the corner for good; after a while she gives up until the next run.
      if (on === "treadmill" || on === "deckchair" || this.benched) return;
      this.endCorner();
      this.render("treadmill", [moo]);
      this.cornerTimer = this.run("corner", SHOWS.treadmill.ms, () => {
        if (!reducedMotion()) watched?.("treadmill");
      });
      this.deckchairTimer = new WatchTimer(DECKCHAIR_MS, () => this.deckchair(watched), watching());
      this.treadmillTimer = setTimeout(() => {
        this.benched = true;
        this.leaveCorner(lineFor("treadmillDone", Math.random()));
      }, TREADMILL_MAX_MS);
      return;
    }
    this.benched = false;
    this.leaveCorner(moo, () => watched?.("treadmillDone"));
  }

  /**
   * Moves her from the treadmill to the deckchair beside it, where she stays until the checks are done.
   * @param watched Called with "deckchair" once the viewer saw a whole round of her in it.
   */
  private deckchair(watched?: (show: "deckchair") => void): void {
    this.cornerTimer?.cancel();
    this.deckchairTimer = undefined;
    this.render("deckchair", [lineFor("deckchair", Math.random())]);
    this.cornerTimer = this.run("corner", SHOWS.deckchair.ms, () => {
      if (!reducedMotion()) watched?.("deckchair");
    });
  }

  /**
   * Takes her out of the corner: off the treadmill with a fall, or out of the deckchair without one.
   * @param moo What she says, falling off the treadmill.
   * @param watched Called once the viewer saw her fall to its end.
   */
  private leaveCorner(moo: string, watched?: () => void): void {
    const on = this.shadow.querySelector<HTMLElement>(".corner")?.dataset.show;
    if (on === "treadmill") this.fallOff(moo, watched);
    else if (on === "deckchair") {
      this.endCorner();
      this.clear("corner");
    }
  }

  /**
   * Takes her off the treadmill at once, without the fall, when the viewer types M O O. She stays away until these
   * checks finish, and comes back for the next run of them or the next pull request. It counts for nothing in the cow
   * collection.
   */
  dismissTreadmill(): void {
    this.benched = true;
    this.endCorner();
    this.clear("corner");
  }

  /**
   * @param moo What she says, falling off the treadmill in the corner.
   * @param watched Called once the viewer saw her fall to its end.
   */
  private fallOff(moo: string, watched?: () => void): void {
    this.endCorner();
    const { ms } = SHOWS.treadmillDone;
    // She falls off where she ran, in the corner, while the stage stays free for other shows.
    this.shadow.querySelector(".corner")?.remove();
    const corner = document.createElement("div");
    corner.className = "corner";
    corner.dataset.show = "treadmillDone";
    corner.style.setProperty("--show", `${ms}ms`);
    corner.append(...SHOWS.treadmillDone.build(moo));
    this.shadow.append(corner);
    this.cornerTimer = this.run("corner", ms, () => {
      this.cornerTimer = undefined;
      this.clear("corner");
      if (!reducedMotion()) watched?.();
    });
  }

  /** Ends every show, as when the viewer leaves the pull request they came for. */
  stop(): void {
    this.benched = false;
    this.stageTimer?.cancel();
    this.stageTimer = undefined;
    this.endCorner();
    this.shadow.querySelector(".stage")?.remove();
    this.shadow.querySelector(".corner")?.remove();
    this.host.remove();
  }

  /**
   * Runs the show just put in a layer: right away if the viewer can see it, or held still until they can.
   * @param layer Where the show is.
   * @param ms How long it runs.
   * @param done What follows once the viewer watched it that long.
   * @returns The timer that runs it.
   */
  private run(layer: "stage" | "corner", ms: number, done: () => void): WatchTimer {
    const timer = new WatchTimer(ms, done, watching());
    this.hold(layer, timer);
    return timer;
  }

  /**
   * Holds a layer's show still while the viewer can't see the page, and plays it on once they can.
   * @param layer The layer.
   * @param timer What runs its show; a layer without one is a story's still picture, which stays as it is.
   */
  private hold(layer: "stage" | "corner", timer: WatchTimer | undefined): void {
    if (!timer) return;
    const visible = watching();
    if (visible) timer.resume();
    else timer.pause();
    const animations = this.shadow.querySelector(`.${layer}`)?.getAnimations({ subtree: true }) ?? [];
    for (const animation of animations) {
      // Playing a finished animation would start it over, so only the ones held here play on.
      if (visible && this.held.delete(animation)) animation.play();
      else if (!visible && animation.playState === "running") {
        animation.pause();
        this.held.add(animation);
      }
    }
  }

  /** Ends the show in the corner, the move to the deckchair and the treadmill's time limit, without clearing the corner. */
  private endCorner(): void {
    this.cornerTimer?.cancel();
    this.cornerTimer = undefined;
    this.replayTimer?.cancel();
    this.replayTimer = undefined;
    this.deckchairTimer?.cancel();
    this.deckchairTimer = undefined;
    clearTimeout(this.treadmillTimer);
  }

  /** @param layer The layer whose show ended; the host leaves the page once both are empty. */
  private clear(layer: "stage" | "corner"): void {
    this.shadow.querySelector(`.${layer}`)?.remove();
    if (!this.shadow.querySelector(".stage, .corner")) this.host.remove();
  }
}
