import { hidesHere } from "../core/cow-cues";
import { rollFor } from "../core/fun";
import { el } from "./dom";

/** The element she hides in, in a code cell of the diff. */
const TAG = "flohub-hiding-cow";

/**
 * The code cells she can hide in, of classic and React diffs alike, as `src/ui/diff-highlights.ts` finds them; never
 * a hunk header.
 */
const CELLS = "td.blob-code:not(.blob-code-hunk), td.diff-text-cell";

const STYLES = `
:host { position: absolute; right: 18%; bottom: -1px; z-index: 1; }
button {
  display: block;
  margin: 0;
  padding: 0 2px;
  border: 0;
  background: none;
  color: var(--fgColor-muted, #59636e);
  font: 7px/1 var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
  white-space: pre;
  cursor: pointer;
  animation: peek 7s ease-in-out infinite;
}
button:hover, button:focus-visible { color: var(--fgColor-default, #1f2328); animation-play-state: paused; translate: 0 0; opacity: 1; }
button:focus-visible { outline: 2px solid var(--focus-outlineColor, #0969da); outline-offset: 1px; }
@keyframes peek { 0%, 45%, 100% { translate: 0 6px; opacity: 0.15; } 55%, 85% { translate: 0 0; opacity: 1; } }
@media (prefers-reduced-motion: reduce) { button { animation: none; } }
`;

/**
 * @param found Called once the viewer clicks her.
 * @returns A tiny cow, three lines of seven-pixel type, peeking up from the bottom of a code cell now and then.
 */
function hidingCowElement(found: () => void): HTMLElement {
  const host = document.createElement(TAG);
  const shadow = host.attachShadow({ mode: "open" });
  const style = el("style");
  style.textContent = STYLES;
  const button = el("button", { type: "button", "aria-label": "A tiny cow is hiding here. Found her!", title: "A tiny cow!" }, "^__^\n(oo)\n(__)");
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    found();
  });
  shadow.append(style, button);
  return host;
}

/**
 * Hide and seek: now and then, a tiny cow hides in a code cell of the whole Files tab, for the viewer to spot and click.
 * The pull request's own rolls decide whether she hides in it, and where, so a reload can't call her into a pull
 * request she doesn't hide in. GitHub draws and redraws the diff as the viewer scrolls, so each sync puts her back if
 * she was taken away with her cell.
 */
export class HidingCow {
  /** The pull request the rolls belong to, or null off the Files tab. */
  private pull: string | null = null;
  /** Whether she hides in it, until she is found. */
  private hides = false;
  /** Where she hides, as a share of the cells on the page. */
  private spot = 0;
  private cow: HTMLElement | null = null;

  /** @param found Called once the viewer finds her. */
  constructor(private readonly found: () => void) {}

  /**
   * @param root Where the diff is: the document.
   * @param pull The pull request whose whole Files tab is on screen, by the seed of its rolls, or null anywhere else or
   *   with fun mode off.
   * @param roll Rolls a number in [0, 1) for a seed, the same one each time, like {@link rollFor}.
   */
  sync(root: ParentNode, pull: string | null, roll: (seed: string) => number = rollFor): void {
    if (pull !== this.pull) {
      this.cow?.remove();
      this.pull = pull;
      this.hides = pull !== null && hidesHere(roll(`${pull} hide`));
      this.spot = pull === null ? 0 : roll(`${pull} spot`);
    }
    if (!this.hides || this.cow?.isConnected) return;
    const cells = [...root.querySelectorAll<HTMLElement>(CELLS)];
    const cell = cells[Math.floor(this.spot * cells.length)];
    if (!cell) return;
    this.cow ??= hidingCowElement(() => {
      this.hides = false;
      this.cow?.remove();
      this.found();
    });
    if (getComputedStyle(cell).position === "static") cell.style.position = "relative";
    cell.append(this.cow);
  }
}
