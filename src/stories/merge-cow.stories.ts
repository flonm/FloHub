import type { Meta, StoryObj } from "@storybook/html-vite";
import { CONFLICT_LINES, isTrick, lineFor, MOMENTS, TRICKS } from "../core/cow";
import type { CowRank } from "../core/cow-dex";
import { cowBody } from "../ui/cow-parts";
import { PULL_SHOWS } from "../ui/cow-pull-shows";
import { REVIEW_SHOWS } from "../ui/cow-review-shows";
import { TRICK_SHOWS } from "../ui/cow-tricks";
import { el } from "../ui/dom";
import { MergeCow, type ShowLines, type ShowName, SHOWS } from "../ui/merge-cow";

interface Args {
  show: ShowName;
  /** Where in the show to hold it still, from 0 to 1; -1 lets the show play. */
  moment: number;
  moo: string;
  rank: CowRank;
}

const shows = Object.keys(SHOWS) as ShowName[];

/**
 * @param show A show.
 * @param moo What the cow says, or empty for the show's first line.
 * @returns Every line the show takes, the extra ones filled in with an example.
 */
function linesFor<Name extends ShowName>(show: Name, moo: string): ShowLines<Name> {
  const first = (): string => (isTrick(show) ? TRICKS[show].lines[0] : lineFor(show, 0));
  const said = moo || first();
  const extra: Partial<Record<ShowName, string>> = {
    conflict: moo ? "No, mine." : CONFLICT_LINES[0][1],
    milkBar: "3",
    funeral: "feat/cow-pyramid",
  };
  const more = extra[show];
  return (more === undefined ? [said] : [moo || (show === "conflict" ? CONFLICT_LINES[0][0] : said), more]) as ShowLines<Name>;
}

let stage: MergeCow | undefined;

/**
 * @param args The show, the moment to hold, what she says and how she looks.
 * @returns A line that gives the canvas some height, with a button to play the show again, since the cows perform over
 *   the whole window.
 */
function cow({ show, moment, moo, rank }: Args): HTMLElement {
  stage?.stop();
  for (const previous of document.querySelectorAll("flohub-merge-cow")) previous.remove();
  stage = new MergeCow();
  stage.setRank(rank);
  const held = moment < 0 ? undefined : moment;
  stage.render(show, linesFor(show, moo), held);
  const again = el("button", { type: "button" }, "Play again");
  again.addEventListener("click", () => {
    stage?.stop();
    stage?.render(show, linesFor(show, moo));
  });
  const box = el("div");
  box.append(el("p", {}, `${show}: the cows perform over the whole window.`), again);
  return box;
}

const meta = {
  title: "Fun/Cows",
  tags: ["autodocs"],
  render: cow,
  args: { show: "walk", moment: -1, moo: "", rank: "calf" },
  argTypes: {
    show: { control: "select", options: shows },
    moment: { control: { type: "range", min: -1, max: 1, step: 0.01 }, description: "Where to hold the show, from 0 to 1; -1 plays it." },
    moo: { control: "text", description: "What the cow says; empty takes the show's first line." },
    rank: { control: "inline-radio", options: ["calf", "bell", "beard"], description: "Her look after 100 and 500 merges." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "In fun mode the cows come over the page: the merge cow performs a random trick when the viewer watches a pull request join the merge queue or get merged, and other cows come for moments: checks failing, running and recovering, verdicts, resolved threads, huge diffs, reverts, stale pull requests, the night shift and more. They perform for everyone, reduced motion or not.",
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

/** The groups of shows the gallery lists, as the extension brings them. */
const GALLERY: [title: string, note: string, names: ShowName[]][] = [
  ["Merge tricks", "One at random when a pull request joins the merge queue or gets merged.", Object.keys(TRICK_SHOWS) as ShowName[]],
  ["News", "When the viewer watches checks, reviews, threads or the state change.", Object.keys(REVIEW_SHOWS) as ShowName[]],
  ["Arrivals and special merges", "Greeting a pull request on opening it, or a merge at a special time.", Object.keys(PULL_SHOWS) as ShowName[]],
];

/**
 * @returns Every show with a button that plays it, the review page for the whole herd, and the merge cow standing by in
 *   each look she earns.
 */
function gallery(): HTMLElement {
  stage?.stop();
  const herdStage = new MergeCow();
  stage = herdStage;
  const box = el("div", { style: "display: grid; gap: 16px; max-width: 900px; color: var(--fgColor-default); font: 14px/1.5 sans-serif;" });
  const rank = el("select", { "aria-label": "Her look" });
  rank.append(el("option", { value: "calf" }, "Calf"), el("option", { value: "bell" }, "Gold bell (100 merges)"), el("option", { value: "beard" }, "Beard (500 merges)"));
  rank.addEventListener("change", () => {
    herdStage.setRank(rank.value as CowRank);
  });
  const herd = cowBody();
  herd.style.font = "12px/1.15 monospace";
  box.append(herd, rank);
  for (const [title, note, names] of GALLERY) {
    const group = el("section");
    group.append(el("h3", { style: "margin: 0 0 2px;" }, `${title} (${names.length})`), el("p", { style: "margin: 0 0 8px; color: var(--fgColor-muted);" }, note));
    const buttons = el("div", { style: "display: flex; flex-wrap: wrap; gap: 6px;" });
    for (const name of names) {
      const button = el("button", { type: "button" }, name);
      button.addEventListener("click", () => herdStage.show(name, linesFor(name, "")));
      buttons.append(button);
    }
    group.append(buttons);
    box.append(group);
  }
  return box;
}

/** Every show, a button each: click through the whole herd. */
export const Gallery: Story = { render: gallery, parameters: { controls: { disable: true } } };

// Merge tricks, one picked at random each time.

/** She walks across. */
export const Walk: Story = {};
/** She moonwalks from right to left, facing right. */
export const Backwards: Story = { args: { show: "backwards" } };
/** She dashes across so fast her words drag along behind her. */
export const Gallop: Story = { args: { show: "gallop" } };
/** She stops in the middle, leans in and blinks at the viewer. */
export const Stare: Story = { args: { show: "stare" } };
/** She trips, lands on her back with her legs in the air, and gets up. */
export const Trip: Story = { args: { show: "trip" } };
/** Only her head peeks up from the bottom edge. */
export const Peekaboo: Story = { args: { show: "peekaboo" } };
/** A herd thunders past; the last cow lags behind. The Konami code calls it too. */
export const Stampede: Story = { args: { show: "stampede" } };
/** A UFO beams her up. Rare. */
export const Abduction: Story = { args: { show: "abduction" } };
/** She kickflips a skateboard. */
export const Skateboard: Story = { args: { show: "skateboard" } };
/** She drifts down under a parachute. */
export const Parachute: Story = { args: { show: "parachute" } };
/** She jumps a fence. */
export const Fence: Story = { args: { show: "fence" } };
/** Cow-shaped blocks fall and clear a line in a splash of milk. */
export const Tetris: Story = { args: { show: "tetris" } };
/** She leans back in slow motion as conflict markers fly past. */
export const BulletTime: Story = { args: { show: "bulletTime" } };
/** A countdown, lift-off, and a flag on the moon. */
export const Rocket: Story = { args: { show: "rocket" } };
/** She splits into two, four, eight cows that moo in harmony. */
export const Mitosis: Story = { args: { show: "mitosis" } };
/** She walks past holding a "MISSING: this bug" milk carton. */
export const MilkCarton: Story = { args: { show: "milkCarton" } };
/** Water rises, three cows swim a routine, a judge holds up a 10. */
export const Synchro: Story = { args: { show: "synchro" } };
/** A cannon fires her into the right edge; she slides down. */
export const Cannon: Story = { args: { show: "cannon" } };
/** She churns the merged commits into butter labelled main. */
export const Butter: Story = { args: { show: "butter" } };
/** She pulls a smaller cow out of a hat, which pulls a smaller one, down to a tiny cow. */
export const Magician: Story = { args: { show: "magician" } };
/** A translucent ghost cow floats through the page. */
export const Ghost: Story = { args: { show: "ghost" } };
/** She scratches turntables while the page pulses. */
export const Dj: Story = { args: { show: "dj" } };
/** A 3D flip shows she is a flat cardboard cutout. */
export const Flip3d: Story = { args: { show: "flip3d" } };
/** She eats the merge button's green and walks off glowing. */
export const Hungry: Story = { args: { show: "hungry" } };
/** She floats past in a hot-air balloon. */
export const Balloon: Story = { args: { show: "balloon" } };
/** She surfs the biggest wave of the diff. */
export const Surf: Story = { args: { show: "surf" } };
/** The rival bull shows up instead and judges the merge harshly. Rarest of all. */
export const Bull: Story = { args: { show: "bull" } };
/** She shakes, asks what is happening to her, and bursts out of a starburst as a pixel-art cow. Rare. */
export const Bake: Story = { args: { show: "bake" } };
/** The transformation held at its flash, the moment the ASCII cow turns into the pixel cow. */
export const BakeFlash: Story = { args: { show: "bake", moment: 0.385 } };

// Moments: news the viewer watches happen.

/** Checks failed: a cow lies on her back, the vet listens. */
export const Vet: Story = { args: { show: "vet" } };
/** Checks recovered after failing: she jumps up, cured. */
export const Cured: Story = { args: { show: "cured" } };
/** Checks running: she jogs on a treadmill in the corner, round after round. */
export const Treadmill: Story = { args: { show: "treadmill" } };
/** The checks finished: she falls off the treadmill, worn out. */
export const TreadmillDone: Story = { args: { show: "treadmillDone" } };
/** Approved: a crown drops on her head and a trumpet plays. */
export const Coronation: Story = { args: { show: "coronation" } };
/** Changes requested: the judge bangs the gavel. */
export const Judge: Story = { args: { show: "judge" } };
/** The viewer asked a reviewer to look again: she flies back like a boomerang. */
export const Boomerang: Story = { args: { show: "boomerang" } };
/** Every thread resolved: she eats the comment bubbles like grass. */
export const Grazing: Story = { args: { show: "grazing" } };
/** A pull request full of nits: a trim at the salon. */
export const Salon: Story = { args: { show: "salon" } };
/** A draft marked ready for review: she walks the runway. */
export const Debutante: Story = { args: { show: "debutante" } };
/** Closed without merging: a tiny funeral for the branch. */
export const Funeral: Story = { args: { show: "funeral" } };
/** Someone else merged the viewer's pull request: the stork delivers it. */
export const Stork: Story = { args: { show: "stork" } };

// Moments: what a pull request is when the viewer opens it, and when a merge happens.

/** A pull request with a merge conflict: two cows lock horns. */
export const Conflict: Story = { args: { show: "conflict" } };
/** A huge diff: she staggers in under a fridge-sized box. */
export const Fridge: Story = { args: { show: "fridge" } };
/** Mostly deletions: the wrecking ball. */
export const Demolition: Story = { args: { show: "demolition" } };
/** A one-line pull request: the minimalist in a turtleneck. */
export const Minimalist: Story = { args: { show: "minimalist" } };
/** A revert: the time machine drives in backwards. */
export const TimeMachine: Story = { args: { show: "timeMachine" } };
/** In the merge queue: cows in line at the milk bar. */
export const MilkBar: Story = { args: { show: "milkBar" } };
/** Open for weeks: a cow covered in cobwebs sneezes. */
export const Cobweb: Story = { args: { show: "cobweb" } };
/** Past 11 pm: the night-shift cow yawns. */
export const NightShift: Story = { args: { show: "nightShift" } };
/** A merge on a Friday afternoon: panic. */
export const Panic: Story = { args: { show: "panic" } };
/** The first merge of a morning: she thinks she's a rooster. */
export const Rooster: Story = { args: { show: "rooster" } };

// Her look and her words.

/** After 100 merges she wears a gold bell. */
export const GoldBell: Story = { args: { rank: "bell", moment: 0.5 } };
/** After 500 merges she grows a beard too. */
export const Beard: Story = { args: { rank: "beard", moment: 0.5 } };
/** Any moment of any show, held still: pick the show and move the slider. */
export const Moment: Story = { args: { moment: 0.5 } };
/** The longest line of all, for the speech bubble's width. */
export const LongestMoo: Story = {
  args: {
    moment: 0.5,
    moo: [...Object.values(TRICKS), ...Object.values(MOMENTS)]
      .flatMap((entry): readonly string[] => entry.lines)
      .toSorted((a, b) => b.length - a.length)[0],
  },
};
