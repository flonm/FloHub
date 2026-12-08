import { pickByRoll } from "./fun";

/**
 * The three families of collectible cows: the ones that squabble over a merge conflict, the ones that haul a huge diff
 * in, and the ones that celebrate an approval. Each time, one of a family comes, picked at random by its rarity, so
 * the viewer collects them over time.
 */

/**
 * How hard a collectible cow is to find. Rare ones shine in the collection, legendary ones shimmer like foil, and
 * mythic ones are a starry card that stays hidden until found.
 */
export type Rarity = "common" | "uncommon" | "rare" | "legendary" | "mythic";

/**
 * How often a random pick lands on a cow of each rarity, next to a common one. A family of 7 common, 4 uncommon, 3
 * rare, 2 legendary and 2 mythic cows brings each legendary one about once in a hundred, and each mythic one about once
 * in a thousand. A starting point; tune it once we see how often the viewer meets conflicts and huge diffs.
 */
const RARITY_WEIGHTS: Record<Rarity, number> = { common: 1, uncommon: 0.5, rare: 0.25, legendary: 0.1, mythic: 0.01 };

/** What the two squabbling cows say: the left one, then the right one. */
export type ConflictLines = [left: string, right: string];

/** A cow, or a pair of them, that squabbles over a merge conflict. */
interface Squabble {
  label: string;
  rarity: Rarity;
  pairs: readonly [ConflictLines, ...ConflictLines[]];
}

/** A cow that hauls a huge diff in. */
interface Haul {
  label: string;
  rarity: Rarity;
  lines: readonly [string, ...string[]];
}

/** A cow that celebrates an approval. */
interface Approval {
  label: string;
  rarity: Rarity;
  lines: readonly [string, ...string[]];
}

/** @param table The squabbles by name. @returns The same table, its names kept as a type. */
function squabbles<Name extends string>(table: Record<Name, Squabble>): Record<Name, Squabble> {
  return table;
}

/** @param table The hauls by name. @returns The same table, its names kept as a type. */
function hauls<Name extends string>(table: Record<Name, Haul>): Record<Name, Haul> {
  return table;
}

/** @param table The approval cows by name. @returns The same table, its names kept as a type. */
function approvals<Name extends string>(table: Record<Name, Approval>): Record<Name, Approval> {
  return table;
}

/** The cows that come for a merge conflict: two that squabble over something, as the two branches do. */
export const CONFLICTS = squabbles({
  conflict: {
    label: "Locked horns",
    rarity: "common",
    pairs: [
      ["Mine.", "No, mine."],
      ["I was here first.", "I'm newer."],
      ["Rebase.", "You rebase."],
      ["Accept current change.", "Accept incoming change."],
      ["<<<<<<< HEAD", ">>>>>>> main"],
    ],
  },
  tugOfWar: {
    label: "Tug of war",
    rarity: "common",
    pairs: [
      ["Pull!", "PULL HARDER!"],
      ["It's my branch.", "It's our branch."],
      ["On three.", "Which three?"],
      ["Heave!", "Ho!"],
    ],
  },
  rockPaperScissors: {
    label: "Rock, paper, scissors",
    rarity: "common",
    pairs: [
      ["Rock.", "Rock."],
      ["Best of three?", "Best of five."],
      ["Hooves can't do scissors.", "Exactly."],
      ["Again!", "Rock."],
    ],
  },
  pillowFight: {
    label: "Pillow fight",
    rarity: "common",
    pairs: [
      ["Take that!", "Oof. Soft."],
      ["This means war.", "Pillow war."],
      ["Feathers!", "Everywhere!"],
      ["My side of the bed.", "Our side of the bed."],
    ],
  },
  lastSlice: {
    label: "The last slice",
    rarity: "common",
    pairs: [
      ["Mine.", "It has my name on it."],
      ["I ordered it.", "I paid for it."],
      ["Cut it in half?", "Merge it, you mean."],
      ["The cheese!", "It's stretching!"],
    ],
  },
  tennis: {
    label: "Change, served",
    rarity: "common",
    pairs: [
      ["Your change.", "No, your change."],
      ["Fifteen, love.", "Deuce."],
      ["Out!", "It was in!"],
      ["Back to you.", "Back to you."],
    ],
  },
  baguetteDuel: {
    label: "Baguette duel",
    rarity: "common",
    pairs: [
      ["En garde!", "On guard!"],
      ["Touché.", "Crumbs."],
      ["Parry!", "Riposte!"],
      ["Fresh this morning.", "Stale by noon."],
    ],
  },
  beautyContest: {
    label: "Beauty contest",
    rarity: "uncommon",
    pairs: [
      ["I'm the prettier one.", "Says who?"],
      ["Look at these spots.", "Look at these lashes."],
      ["Mirror, mirror…", "…it's a tie."],
      ["Moo-gnificent.", "Moo-velous."],
    ],
  },
  danceOff: {
    label: "Dance-off",
    rarity: "uncommon",
    pairs: [
      ["Beat that.", "Watch this."],
      ["Moo-nwalk!", "Cow-ga line!"],
      ["Drop the beat.", "Drop the branch."],
      ["Your move.", "My moove."],
    ],
  },
  chess: {
    label: "Checkmate?",
    rarity: "uncommon",
    pairs: [
      ["Your move.", "I moved your piece."],
      ["Check.", "Check back."],
      ["That's my knight.", "That's my knight."],
      ["Stalemate.", "Stalemoot."],
    ],
  },
  sumo: {
    label: "Sumo",
    rarity: "uncommon",
    pairs: [
      ["Hnnngh.", "Hnnnnnngh."],
      ["Out of the ring!", "You first."],
      ["Push!", "Shove!"],
      ["Bow.", "After you."],
    ],
  },
  standoff: {
    label: "High noon",
    rarity: "rare",
    pairs: [
      ["This branch ain't big enough…", "…for the both of us."],
      ["Draw.", "…a banana?"],
      ["Reach.", "For the merge button."],
      ["Partner.", "Pardner."],
    ],
  },
  joust: {
    label: "The joust",
    rarity: "rare",
    pairs: [
      ["For main!", "For my feature branch!"],
      ["Charge!", "Charge!"],
      ["Lower your lance.", "Raise your standards."],
      ["A hit!", "A palpable hit!"],
    ],
  },
  wizardDuel: {
    label: "Wizards' duel",
    rarity: "rare",
    pairs: [
      ["Rebasius!", "Force-pushium!"],
      ["Begone, conflict!", "The conflict persists!"],
      ["By my staff!", "By my hooves!"],
      ["Abra-cow-dabra!", "Hocus moo-cus!"],
    ],
  },
  partyHat: {
    label: "The party hat",
    rarity: "legendary",
    pairs: [
      ["Give it!", "I saw it first!"],
      ["It's priceless!", "It's paper!"],
      ["Let go!", "You let go!"],
      ["Half each?", "…fine."],
    ],
  },
  colossi: {
    label: "Colossal clash",
    rarity: "legendary",
    pairs: [
      ["MOOOOOO!", "MOOOOOOOO!"],
      ["Mind the servers!", "Mind your tail!"],
      ["Stomp.", "Stomp harder."],
      ["The city of code!", "It had tests!"],
    ],
  },
  multiverse: {
    label: "The multiverse",
    rarity: "mythic",
    pairs: [
      ["In every universe, it's mine.", "Not in this one."],
      ["How many of us are there?", "One per branch."],
      ["Rebase all of them?", "Rebase the multiverse."],
      ["Which one is main?", "All of them. None of them."],
    ],
  },
  wedding: {
    label: "The wedding",
    rarity: "mythic",
    pairs: [
      ["I do.", "I do too."],
      ["Till rebase do us part.", "Fast-forward forever."],
      ["You complete my diff.", "You resolve me."],
      ["Speak now…", "…or forever hold your merge."],
    ],
  },
});

/** The cows that come for a huge diff: each hauls something far too heavy in. */
export const HAULS = hauls({
  fridge: { label: "The fridge", rarity: "common", lines: ["Small PR, they said.", "Lift with your legs.", "Who packed this?", "Just one more file…"] },
  deadlift: { label: "Dead lift", rarity: "common", lines: ["Light weight!", "One more rep.", "Spot me!", "Do you even diff?"] },
  packMule: { label: "Pack mule", rarity: "common", lines: ["I'm not a mule.", "Every file, all at once.", "Is that a whole folder?", "Mooo-ving on."] },
  forklift: { label: "Forklift", rarity: "common", lines: ["Beep. Beep. Beep.", "Certified forklift cow.", "Mind the pallet.", "Hard hats on."] },
  bigShop: { label: "The big shop", rarity: "common", lines: ["Just a few things.", "Do we need all this?", "Wobbly wheel!", "Clean up, aisle diff."] },
  wheelbarrow: { label: "Wheelbarrow", rarity: "common", lines: ["One load of many.", "Where does this go?", "Squeak. Squeak.", "Mind the bumps."] },
  blockTower: { label: "Block tower", rarity: "common", lines: ["Steady…", "Don't breathe.", "One more on top.", "It's fine. It's fine."] },
  piano: { label: "Moving day", rarity: "uncommon", lines: ["A little to the left.", "Mind the steps!", "Of course it's a grand.", "Easy… easy…"] },
  convoy: { label: "The convoy", rarity: "uncommon", lines: ["One file each.", "Left, right, left…", "Many hooves.", "Are we there yet?"] },
  crane: { label: "The crane", rarity: "uncommon", lines: ["Lower… lower…", "Stop! Stop!", "Container incoming.", "Hard hat zone."] },
  strongman: { label: "Strongman", rarity: "uncommon", lines: ["Pulling the whole train.", "Every commit aboard!", "Choo. Moo.", "Hnnngh."] },
  atlas: { label: "The world's weight", rarity: "rare", lines: ["I carry it all.", "Don't drop it.", "Heavy is the code.", "Someone review this!"] },
  uphill: { label: "Uphill", rarity: "rare", lines: ["Almost there…", "Not again.", "Back down it goes.", "Every. Single. Time."] },
  hoard: { label: "The hoard", rarity: "rare", lines: ["Gold! Lines of gold!", "All mine.", "So shiny.", "Heavy with treasure."] },
  butler: { label: "The butler", rarity: "legendary", lines: ["Your planks, madam.", "Back from the sawmill.", "Shall I fetch more?", "Very good, madam."] },
  liftoff: { label: "Liftoff", rarity: "legendary", lines: ["Too heavy for orbit.", "Three… two… moo!", "Payload: every file.", "More thrust!"] },
  pyramid: { label: "The pyramid", rarity: "mythic", lines: ["One more block!", "Built to last. Mostly.", "Heave, together!", "A wonder of the codebase."] },
  woodenCow: { label: "The wooden cow", rarity: "mythic", lines: ["Just a small refactor.", "Nothing to see here.", "Pay no mind to the hatch.", "Surprise!"] },
});

/**
 * The cows that come when a reviewer approves the pull request. Five common, five uncommon, three rare and three
 * legendary ones bring each common one about once in nine approvals, and the mythic one about once in 860.
 */
export const APPROVALS = approvals({
  coronation: { label: "The coronation", rarity: "common", lines: ["Approved. Bow, peasants.", "Long live the PR.", "Her Royal Moo-jesty.", "Crowned."] },
  brandingIron: { label: "Branding iron", rarity: "common", lines: ["Officially moo-ved.", "Branded.", "Certified grass-fed.", "Seal of approval. Hot."] },
  cowbell: { label: "More cowbell", rarity: "common", lines: ["Moo-tual agreement.", "LGTM: Lovely Grass, Tasty Meadow.", "More cowbell!", "Clonk of approval."] },
  cud: { label: "Happy cud", rarity: "common", lines: ["Chewed it over. Approved.", "Mmm, good diff.", "Ruminated. Approved.", "*chews approvingly*"] },
  hayConfetti: { label: "Hay confetti", rarity: "common", lines: ["Hay-hay!", "Hay, look: approved!", "Straw-some.", "Bale-ing out to merge."] },
  milkToast: { label: "Milk toast", rarity: "uncommon", lines: ["To main!", "Cheers, udderly.", "Here's to green checks.", "Bottoms up."] },
  inspector: { label: "Udderly approved", rarity: "uncommon", lines: ["Grade A.", "Fresh, pasteurised, approved.", "Udderly approved.", "Passes inspection."] },
  barnBell: { label: "The barn bell", rarity: "uncommon", lines: ["The herd has spoken.", "Everyone to the barn: approved!", "Ding dong, LGTM.", "Moo, moo, moo, moooo."] },
  udderApplause: { label: "Udder applause", rarity: "uncommon", lines: ["Udder applause.", "Thank you, thank you.", "You're too kind.", "Encore? Moo."] },
  firstSteps: { label: "First steps", rarity: "uncommon", lines: ["My baby's first LGTM.", "They grow up so fast.", "*sniff* Approved.", "Look, no hooves!"] },
  blueRibbon: { label: "Blue ribbon", rarity: "rare", lines: ["Best cow, best code.", "The sheep never stood a chance.", "I'd like to thank my reviewer.", "First prize, darling."] },
  cheeseWheel: { label: "Cheese wheel", rarity: "rare", lines: ["Aged to perfection.", "A gouda PR.", "Brie-lliant.", "Feta than ever."] },
  weathervane: { label: "Weathervane", rarity: "rare", lines: ["The wind says merge.", "Winds from the east: approved.", "Forecast: green.", "It's blowing my way."] },
  overTheMoon: { label: "Over the moon", rarity: "legendary", lines: ["Over the moon!", "Hey diddle diddle.", "Moon-shot: approved.", "Ad astra, ad main."] },
  herdWave: { label: "The wave", rarity: "legendary", lines: ["Sorry, I was late!", "The herd says LGTM!", "Wave for the merge!", "Again! Again!"] },
  cropCircle: { label: "Crop circle", rarity: "legendary", lines: ["Approved, earthlings.", "Take me to your main.", "We come in peace. And LGTM.", "Greetings from the herd planet."] },
  milkyWay: { label: "The Milky Way", rarity: "mythic", lines: ["Approved by the cosmos.", "Written in the milk.", "A small spill for a cow…", "The stars say LGTM."] },
});

/** A cow that comes for a merge conflict. */
export type CowConflict = keyof typeof CONFLICTS;

/** A cow that comes for a huge diff. */
export type CowHaul = keyof typeof HAULS;

/** A cow that comes for an approval. */
export type CowApproval = keyof typeof APPROVALS;

/** Every conflict cow's name, in the order {@link CONFLICTS} lists them. */
export const CONFLICT_NAMES = Object.keys(CONFLICTS) as CowConflict[];

/** Every haul cow's name, in the order {@link HAULS} lists them. */
export const HAUL_NAMES = Object.keys(HAULS) as CowHaul[];

/** Every approval cow's name, in the order {@link APPROVALS} lists them. */
export const APPROVAL_NAMES = Object.keys(APPROVALS) as CowApproval[];

/** @param name A name. @returns Whether it is a cow that comes for a merge conflict. */
export function isConflict(name: string): name is CowConflict {
  return Object.hasOwn(CONFLICTS, name);
}

/** @param name A name. @returns Whether it is a cow that comes for a huge diff. */
export function isHaul(name: string): name is CowHaul {
  return Object.hasOwn(HAULS, name);
}

/** @param name A name. @returns Whether it is a cow that comes for an approval. */
export function isApproval(name: string): name is CowApproval {
  return Object.hasOwn(APPROVALS, name);
}

/**
 * @param names The candidates, in a fixed order.
 * @param weightOf How often a pick lands on each, next to the others.
 * @param previous The one picked last time, which is never picked again right away, unless it is the only one.
 * @param roll A number in [0, 1), like `Math.random()`, that picks.
 * @returns One of the candidates, picked at random by the weights.
 */
export function pickWeighted<Name extends string>(names: readonly Name[], weightOf: (name: Name) => number, previous: Name | undefined, roll: number): Name {
  const others = names.filter((name) => name !== previous);
  const candidates = others.length > 0 ? others : names;
  const weights = candidates.map((name) => weightOf(name));
  let left = Math.min(Math.max(roll, 0), 1 - Number.EPSILON) * weights.reduce((sum, weight) => sum + weight, 0);
  for (const [index, name] of candidates.entries()) {
    left -= weights[index] ?? 0;
    if (left < 0) return name;
  }
  // Rounding may leave a sliver of the roll; the last candidate takes it.
  const last = candidates.at(-1);
  if (last === undefined) throw new Error("pickWeighted needs at least one name");
  return last;
}

/** @param previous The conflict cow that came last. @param roll Picks, in [0, 1). @returns The one that comes now. */
export function pickConflict(previous: CowConflict | undefined, roll: number): CowConflict {
  return pickWeighted(CONFLICT_NAMES, (name) => RARITY_WEIGHTS[CONFLICTS[name].rarity], previous, roll);
}

/** @param previous The haul cow that came last. @param roll Picks, in [0, 1). @returns The one that comes now. */
export function pickHaul(previous: CowHaul | undefined, roll: number): CowHaul {
  return pickWeighted(HAUL_NAMES, (name) => RARITY_WEIGHTS[HAULS[name].rarity], previous, roll);
}

/** @param previous The approval cow that came last. @param roll Picks, in [0, 1). @returns The one that comes now. */
export function pickApproval(previous: CowApproval | undefined, roll: number): CowApproval {
  return pickWeighted(APPROVAL_NAMES, (name) => RARITY_WEIGHTS[APPROVALS[name].rarity], previous, roll);
}

/**
 * @param name A conflict cow.
 * @param roll A number in [0, 1), like `Math.random()`, that picks the lines.
 * @returns What the two cows in it say, the left one first.
 */
export function conflictLinesFor(name: CowConflict, roll: number): ConflictLines {
  return [...pickByRoll(CONFLICTS[name].pairs, roll)];
}
