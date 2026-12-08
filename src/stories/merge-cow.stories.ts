import type { Meta, StoryObj } from "@storybook/html-vite";
import { type CowLook, isTrick, lineFor, MOMENTS, TRICKS } from "../core/cow";
import { TOWER_HERE, TOWER_MERGED } from "../core/cow-cues";
import { APPROVALS, conflictLinesFor, CONFLICTS, HAULS, isConflict } from "../core/cow-families";
import type { CowRank } from "../core/cow-dex";
import { type ItemId, ITEM_IDS, ITEMS, type Outfit, outfitFrom, type Slot, SLOTS } from "../core/wardrobe";
import { APPROVAL_SHOWS } from "../ui/cow-approval-shows";
import { DUEL_SHOWS } from "../ui/cow-duel-shows";
import { FEAT_SHOWS } from "../ui/cow-feat-shows";
import { ascension } from "../ui/cow-mythic-ascension";
import { milkyWay } from "../ui/cow-mythic-milky-way";
import { multiverse } from "../ui/cow-mythic-multiverse";
import { parade } from "../ui/cow-mythic-parade";
import { pyramid } from "../ui/cow-mythic-pyramid";
import { wedding } from "../ui/cow-mythic-wedding";
import { woodenCow } from "../ui/cow-mythic-wooden-cow";
import { HAUL_SHOWS } from "../ui/cow-haul-shows";
import { cowBody } from "../ui/cow-parts";
import { PULL_SHOWS } from "../ui/cow-pull-shows";
import { REVIEW_SHOWS } from "../ui/cow-review-shows";
import { SQUABBLE_SHOWS } from "../ui/cow-squabble-shows";
import { TRICK_SHOWS } from "../ui/cow-tricks";
import { el } from "../ui/dom";
import { MergeCow, type ShowLines, type ShowName, SHOWS } from "../ui/merge-cow";

interface Args {
  show: ShowName;
  /** Where in the show to hold it still, from 0 to 1; -1 lets the show play. */
  moment: number;
  moo: string;
  rank: CowRank;
  /** How the cows dress for the date: none, December's antlers, or April Fools' horse. */
  look: CowLook | "none";
  /** What a show that takes more than her line says besides it; left out, an example. */
  extras?: string[];
  /** What she wears from the shop, in each slot. */
  head?: ItemId | "none";
  eyes?: ItemId | "none";
  neck?: ItemId | "none";
}

/** @param slot A slot. @returns The things that go in it, after none. */
function slotOptions(slot: Slot): string[] {
  return ["none", ...ITEM_IDS.filter((id) => ITEMS[id].slot === slot)];
}

/** @param args The story's slots. @returns Her outfit. */
function outfitOf({ head, eyes, neck }: Pick<Args, "head" | "eyes" | "neck">): Outfit {
  return outfitFrom({ head, eyes, neck });
}

const shows = Object.keys(SHOWS) as ShowName[];

/**
 * @param show A show.
 * @param moo What the cow says, or empty for the show's first line.
 * @returns Every line the show takes, the extra ones filled in with an example.
 */
function linesFor<Name extends ShowName>(show: Name, moo: string, extras?: string[]): ShowLines<Name> {
  const first = (): string => (isTrick(show) ? TRICKS[show].lines[0] : lineFor(show, 0));
  const said = moo || first();
  if (isConflict(show)) {
    const [left, right] = conflictLinesFor(show, 0);
    return [moo || left, right] as ShowLines<Name>;
  }
  const more = (extras ?? EXTRAS[show]) ?? [];
  return [said, ...more] as ShowLines<Name>;
}

/** What the shows that take more than her line say besides it, by example. */
const EXTRAS: Partial<Record<ShowName, string[]>> = {
  milkBar: ["3"],
  funeral: ["feat/cow-pyramid"],
  deliveryVan: ["bump lodash from 4.17.20 to 4.17.21"],
  shipLaunch: ["v2.0.0"],
  stackTower: ["#480 Add the export schema", `${TOWER_HERE}#482 Wire the export API`, "#484 Add tests for the export"],
};

let stage: MergeCow | undefined;

/**
 * @param args The show, the moment to hold, what she says and how she looks.
 * @returns A line that gives the canvas some height, with a button to play the show again, since the cows perform over
 *   the whole window.
 */
function cow({ show, moment, moo, rank, look, extras, ...outfit }: Args): HTMLElement {
  stage?.stop();
  for (const previous of document.querySelectorAll("flohub-merge-cow")) previous.remove();
  stage = new MergeCow();
  stage.setRank(rank);
  stage.setLook(look === "none" ? null : look);
  stage.setOutfit(outfitOf(outfit));
  const held = moment < 0 ? undefined : moment;
  stage.render(show, linesFor(show, moo, extras), held);
  const again = el("button", { type: "button" }, "Play again");
  again.addEventListener("click", () => {
    stage?.stop();
    stage?.render(show, linesFor(show, moo, extras));
  });
  const box = el("div");
  box.append(el("p", {}, `${show}: the cows perform over the whole window.`), again);
  return box;
}

const meta = {
  title: "Fun/Cows",
  tags: ["autodocs"],
  render: cow,
  args: { show: "walk", moment: -1, moo: "", rank: "calf", look: "none", head: "none", eyes: "none", neck: "none" },
  argTypes: {
    show: { control: "select", options: shows },
    moment: { control: { type: "range", min: -1, max: 1, step: 0.01 }, description: "Where to hold the show, from 0 to 1; -1 plays it." },
    moo: { control: "text", description: "What the cow says; empty takes the show's first line." },
    rank: { control: "inline-radio", options: ["calf", "bell", "beard"], description: "Her look after 100 and 500 merges." },
    look: { control: "inline-radio", options: ["none", "antlers", "horse"], description: "How the cows dress for the date: antlers all December, a horse on 1 April." },
    head: { control: "select", options: slotOptions("head"), description: "What she wears on her head, from the shop." },
    eyes: { control: "select", options: slotOptions("eyes"), description: "What she wears over her eyes." },
    neck: { control: "select", options: slotOptions("neck"), description: "What she wears round her neck." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "In fun mode the cows come over the page: the merge cow performs a random trick when the viewer watches a pull request join the merge queue or get merged, and other cows come for moments: checks failing, running and recovering, verdicts, resolved threads, merge conflicts and huge diffs (each a family of collectible cows of four rarities), reverts, stale pull requests, the night shift and more. They perform for everyone, reduced motion or not.",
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
  ["Merge conflicts", "One at random, by rarity, when a pull request conflicts with its base.", Object.keys({ ...SQUABBLE_SHOWS, ...DUEL_SHOWS, multiverse, wedding }) as ShowName[]],
  ["Heavy lifting", "One at random, by rarity, on opening a pull request of 2,000 changed lines or more.", Object.keys({ ...HAUL_SHOWS, ...FEAT_SHOWS, pyramid, woodenCow }) as ShowName[]],
  ["Approvals", "One at random, by rarity, when the viewer watches a reviewer approve the pull request.", Object.keys({ ...APPROVAL_SHOWS, milkyWay }) as ShowName[]],
  [
    "Mythic",
    "About once in a thousand: two for merge conflicts, two for huge diffs, two merge tricks, one for approvals.",
    Object.keys({ multiverse, wedding, pyramid, woodenCow, ascension, parade, milkyWay }) as ShowName[],
  ],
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
  const look = el("select", { "aria-label": "The date's look" });
  look.append(el("option", { value: "" }, "No costume"), el("option", { value: "antlers" }, "Antlers (December)"), el("option", { value: "horse" }, "Horse (1 April)"));
  look.addEventListener("change", () => {
    herdStage.setLook(look.value === "" ? null : (look.value as CowLook));
  });
  let outfit: Outfit = {};
  const wardrobe = SLOTS.map((slot) => {
    const pick = el("select", { "aria-label": `What she wears: ${slot}` });
    pick.append(...slotOptions(slot).map((id) => el("option", { value: id }, id === "none" ? `Nothing (${slot})` : ITEMS[id as ItemId].name)));
    pick.addEventListener("change", () => {
      outfit = outfitFrom({ ...outfit, [slot]: pick.value });
      herdStage.setOutfit(outfit);
    });
    return pick;
  });
  const herd = cowBody();
  herd.style.font = "12px/1.15 monospace";
  box.append(herd, rank, look, ...wardrobe);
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
/** Mythic: a beam of light, a choir, wings, and she rises to become a constellation. */
export const Ascension: Story = { args: { show: "ascension" } };
/** Mythic: a ticker-tape parade with a marching band and her on a float. */
export const Parade: Story = { args: { show: "parade" } };
/** The transformation held at its flash, the moment the ASCII cow turns into the pixel cow. */
export const BakeFlash: Story = { args: { show: "bake", moment: 0.385 } };

// Moments: news the viewer watches happen.

/** Checks failed: a cow lies on her back, the vet listens. */
export const Vet: Story = { args: { show: "vet" } };
/** Checks recovered after failing: she jumps up, cured. */
export const Cured: Story = { args: { show: "cured" } };
/** Checks running: she jogs on a treadmill in the corner, round after round; M O O sends her off until the next run. */
export const Treadmill: Story = { args: { show: "treadmill" } };
/** Five minutes on the treadmill and the checks still run: she lies in a deckchair beside it until they are done. */
export const Deckchair: Story = { args: { show: "deckchair" } };
/** The checks finished: she falls off the treadmill, worn out. */
export const TreadmillDone: Story = { args: { show: "treadmillDone" } };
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
/** The first merge of 1 January: fireworks, and the merge cow in a party hat. */
export const NewYear: Story = { args: { show: "newYear" } };
/** A release published within the day, on the releases page: the ship named for its tag slides into the sea. */
export const ShipLaunch: Story = { args: { show: "shipLaunch" } };
/** A long tag: the ship grows to fit it. */
export const ShipLaunchLongTag: Story = { args: { show: "shipLaunch", extras: ["web-app@12.0.0-beta.3"] } };
/** A bot's pull request: the delivery van brings the crate the title names. */
export const DeliveryVan: Story = { args: { show: "deliveryVan" } };
/** A layer of a stack of three: the tower stands, the opened layer speaks. Once a day for each stack. */
export const StackTower: Story = { args: { show: "stackTower" } };
/** A stack of two, the bottom layer opened. */
export const StackTowerOfTwo: Story = { args: { show: "stackTower", extras: [`${TOWER_HERE}#480 Add the export schema`, "#482 Wire the export API"] } };
/** A stack of eight: the five layers around the opened one stand. */
export const StackTowerOfFive: Story = {
  args: { show: "stackTower", extras: ["#483 Four", "#484 Five", `${TOWER_HERE}#485 Six`, "#486 Seven", "#487 Eight"] },
};
/** The bottom layer is merged already: she trots off, and the rest drop a level. */
export const StackTowerMergedBelow: Story = {
  args: { show: "stackTower", extras: [`#480 Add the export schema${TOWER_MERGED}`, `${TOWER_HERE}#482 Wire the export API`, "#484 Add tests for the export"] },
};

// A merge conflict: one of these, at random by rarity.

/** Common: two cows lock horns. */
export const Conflict: Story = { args: { show: "conflict" } };
/** Common: a tug of war until the rope snaps. */
export const TugOfWar: Story = { args: { show: "tugOfWar" } };
/** Common: rock, paper, scissors, and both throw rock, twice. */
export const RockPaperScissors: Story = { args: { show: "rockPaperScissors" } };
/** Common: a pillow fight that ends in a cloud of feathers. */
export const PillowFight: Story = { args: { show: "pillowFight" } };
/** Common: both bite the last slice, and the cheese stretches until it snaps. */
export const LastSlice: Story = { args: { show: "lastSlice" } };
/** Common: a conflict marker volleyed over a net, until both miss. */
export const Tennis: Story = { args: { show: "tennis" } };
/** Common: fencing with baguettes, down to the stubs. */
export const BaguetteDuel: Story = { args: { show: "baguetteDuel" } };
/** Uncommon: a catwalk, a mirror and the judges' tie. */
export const BeautyContest: Story = { args: { show: "beautyContest" } };
/** Uncommon: a dance-off under a disco ball. */
export const DanceOff: Story = { args: { show: "danceOff" } };
/** Uncommon: both reach for the same knight. */
export const Chess: Story = { args: { show: "chess" } };
/** Uncommon: sumo, both pushed out at once. */
export const Sumo: Story = { args: { show: "sumo" } };
/** Rare: high noon, and they draw a banana and a chick. */
export const Standoff: Story = { args: { show: "standoff" } };
/** Rare: a joust on hobby horses, ending in a double backflip. */
export const Joust: Story = { args: { show: "joust" } };
/** Rare: two beams meet at a crackling ball that bursts into stars. */
export const WizardDuel: Story = { args: { show: "wizardDuel" } };
/** Legendary: a glowing paper crown floats down, and they rip it in half. */
export const PartyHat: Story = { args: { show: "partyHat" } };
/** Legendary: two giant cows lock horns over a city of code. */
export const Colossi: Story = { args: { show: "colossi" } };
/** Mythic: a rift opens on a hall of mirrored universes, each with its own squabbling pair, and folds back into one. */
export const Multiverse: Story = { args: { show: "multiverse" } };
/** Mythic: the squabble ends in love, at a wedding with a cake labelled main. */
export const Wedding: Story = { args: { show: "wedding" } };

// A huge diff: one of these, at random by rarity.

/** Common: she staggers in under a fridge-sized box. */
export const Fridge: Story = { args: { show: "fridge" } };
/** Common: a barbell with the diff's size on its plates, pressed overhead. */
export const Deadlift: Story = { args: { show: "deadlift" } };
/** Common: a saddlebag of files, shedding them as she trots. */
export const PackMule: Story = { args: { show: "packMule" } };
/** Common: a forklift with a wobbling pallet, beeping as it backs up. */
export const Forklift: Story = { args: { show: "forklift" } };
/** Common: a shopping cart heaped with file boxes on a wobbly wheel. */
export const BigShop: Story = { args: { show: "bigShop" } };
/** Common: a barrow of code, load one of many, then load two. */
export const Wheelbarrow: Story = { args: { show: "wheelbarrow" } };
/** Common: a swaying tower of file blocks on her back. */
export const BlockTower: Story = { args: { show: "blockTower" } };
/** Uncommon: a grand piano lowered on a rope. */
export const Piano: Story = { args: { show: "piano" } };
/** Uncommon: a line of tiny cows, each with one file. */
export const Convoy: Story = { args: { show: "convoy" } };
/** Uncommon: a crane drops a shipping container on her back. */
export const Crane: Story = { args: { show: "crane" } };
/** Uncommon: she pulls a freight train of commits. */
export const Strongman: Story = { args: { show: "strongman" } };
/** Rare: a globe of code on her back, between marble columns. */
export const Atlas: Story = { args: { show: "atlas" } };
/** Rare: a boulder up a hill, and back down over her. */
export const Uphill: Story = { args: { show: "uphill" } };
/** Rare: a treasure chest of gold, spilling coins. */
export const Hoard: Story = { args: { show: "hoard" } };
/** Legendary: a cow butler brings planks from the sawmill, twice, in puffs of smoke. */
export const Butler: Story = { args: { show: "butler" } };
/** Legendary: a rocket under a heap of crates, counted down and launched. */
export const Liftoff: Story = { args: { show: "liftoff" } };
/** Mythic: a crew hauls the last block up a pyramid of code, and the golden capstone lights it up. */
export const Pyramid: Story = { args: { show: "pyramid" } };
/** Mythic: a giant wooden cow, tagged as a small refactor, gets past review and lets out every file. */
export const WoodenCow: Story = { args: { show: "woodenCow" } };

// The approval cows, one picked by rarity when a reviewer approves.

/** Common: a crown drops on her head and a trumpet plays. */
export const Coronation: Story = { args: { show: "coronation" } };
/** Common: a farmer cow brands APPROVED into a hay bale. */
export const BrandingIron: Story = { args: { show: "brandingIron" } };
/** Common: two cows clonk their cowbells together. */
export const Cowbell: Story = { args: { show: "cowbell" } };
/** Common: she chews her cud, jaw grinding, a blade of grass bobbing, then gulps. */
export const Cud: Story = { args: { show: "cud" } };
/** Common: she headbutts a hay bale into straw confetti. */
export const HayConfetti: Story = { args: { show: "hayConfetti" } };
/** Uncommon: two cows clink glasses of milk and get milk moustaches. */
export const MilkToast: Story = { args: { show: "milkToast" } };
/** Uncommon: a dairy inspector checks her over and stamps her GRADE A. */
export const Inspector: Story = { args: { show: "inspector" } };
/** Uncommon: a barn's bell rings and heads pop out of its windows to moo in a round. */
export const BarnBell: Story = { args: { show: "barnBell" } };
/** Uncommon: she bows on a stage while a row of cows claps. */
export const UdderApplause: Story = { args: { show: "udderApplause" } };
/** Uncommon: a calf's first wobbly steps, and her mother's happy tears. */
export const FirstSteps: Story = { args: { show: "firstSteps" } };
/** Rare: first prize at the county fair, a sheep and a pig sulking below. */
export const BlueRibbon: Story = { args: { show: "blueRibbon" } };
/** Rare: a slice with an LGTM pick tumbles out of a cheese wheel and into her mouth. */
export const CheeseWheel: Story = { args: { show: "cheeseWheel" } };
/** Rare: a weathervane with a cow on it spins and settles on ✓ merge. */
export const Weathervane: Story = { args: { show: "weathervane" } };
/** Legendary: at night she leaps clean over the moon. */
export const OverTheMoon: Story = { args: { show: "overTheMoon" } };
/** Legendary: the herd does a stadium wave and spells APPROVED!, the last card late. */
export const HerdWave: Story = { args: { show: "herdWave" } };
/** Legendary: a saucer flown by a cow beams a ✓ into a wheat field. */
export const CropCircle: Story = { args: { show: "cropCircle" } };
/** Mythic: milk tipped into the night sky becomes a galaxy, and a cow constellation winks. */
export const MilkyWay: Story = { args: { show: "milkyWay" } };

// Her look and her words.

/** After 100 merges she wears a gold bell. */
export const GoldBell: Story = { args: { rank: "bell", moment: 0.5 } };
/** After 500 merges she grows a beard too. */
export const Beard: Story = { args: { rank: "beard", moment: 0.5 } };
/** All December every cow wears reindeer antlers and a red nose. */
export const Antlers: Story = { args: { look: "antlers", moment: 0.5 } };
/** December's antlers on a news cow: the vet and her patient. */
export const AntlersAtTheVet: Story = { args: { show: "vet", look: "antlers", moment: 0.5 } };
/** On 1 April every cow is a horse. Nobody says so. */
export const Horse: Story = { args: { look: "horse", moo: "Moo.", moment: 0.5 } };
/** April Fools' horses lock horns over a merge conflict, cows' heads and all. */
export const HorsesInAConflict: Story = { args: { show: "conflict", look: "horse", moment: 0.5 } };

// What she wears from the shop.

/** A hat, sunglasses and a scarf: she wears them in every show. */
export const Dressed: Story = { args: { head: "topHat", eyes: "shades", neck: "scarf", moment: 0.5 } };

/** The crown, the pixel shades and the medal, the dearest of each slot. */
export const DressedToTheNines: Story = { args: { head: "crown", eyes: "pixelShades", neck: "medal", rank: "beard", moment: 0.5 } };

/** At the vet, lying down: what she wears follows her pose. */
export const DressedAtTheVet: Story = { args: { show: "vet", head: "cap", eyes: "shades", neck: "bow", moment: 0.5 } };

/** In a conflict only she wears her things; the other cow wears nothing of hers. */
export const DressedInAConflict: Story = { args: { show: "conflict", head: "topHat", eyes: "shades", neck: "scarf", moment: 0.5 } };

/** The coronation puts its own crown on her: her hat gives way to it, her sunglasses stay. */
export const DressedForTheCoronation: Story = { args: { show: "coronation", head: "topHat", eyes: "shades", neck: "bow", moment: 0.6 } };

/** In a duel only she, on the left, wears her things. */
export const DressedForADuel: Story = { args: { show: "standoff", head: "cap", eyes: "pixelShades", neck: "scarf", moment: 0.4 } };

/** The weathervane draws her small and without padding: what she wears still sits on her. */
export const DressedOnTheWeathervane: Story = { args: { show: "weathervane", head: "cap", eyes: "pixelShades", neck: "bow", moment: 0.5 } };

/** On 1 April the horse wears her things too. */
export const DressedAsAHorse: Story = { args: { look: "horse", head: "topHat", eyes: "shades", neck: "scarf", moment: 0.5 } };

/** In December her hat replaces the antlers. */
export const DressedInDecember: Story = { args: { look: "antlers", head: "flower", neck: "bow", moment: 0.5 } };
/** Any moment of any show, held still: pick the show and move the slider. */
export const Moment: Story = { args: { moment: 0.5 } };
/** The longest line of all, for the speech bubble's width. */
export const LongestMoo: Story = {
  args: {
    moment: 0.5,
    moo: [...Object.values(TRICKS), ...Object.values(MOMENTS), ...Object.values(HAULS), ...Object.values(APPROVALS), ...Object.values(CONFLICTS).map((entry) => entry.pairs.flat())]
      .flatMap((entry): readonly string[] => ("lines" in entry ? entry.lines : entry))
      .toSorted((a, b) => b.length - a.length)[0],
  },
};
