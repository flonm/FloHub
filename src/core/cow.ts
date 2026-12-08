import {
  APPROVALS,
  CONFLICTS,
  type CowApproval,
  type CowConflict,
  type CowHaul,
  HAULS,
  isApproval,
  isConflict,
  isHaul,
  pickWeighted,
  type Rarity,
} from "./cow-families";
import { pickByRoll } from "./fun";

/** Lines a cow can say in a show, one picked at random each time. */
type Lines = readonly [string, ...string[]];

/**
 * Each trick the merge cow knows, which she performs when the viewer watches a pull request join the merge queue or get
 * merged: its name in the cow collection, the lines she says doing it, one picked at random each time, and its weight,
 * how often a random pick lands on it next to the others, 1 unless it says otherwise. A trick with a weight below 1 is
 * rare, and shines in the collection.
 */
export const TRICKS = tricks({
  walk: {
    label: "Walk across",
    lines: [
      "Moo. Merged.",
      "MOOOOO-RGED!",
      "Another one for main.",
      "Ship it. Moo.",
      "I have seen your diff. It is good.",
      "Leader of the herd, you know her well.",
      "Finally back to kick some tail.",
    ],
  },
  backwards: {
    label: "Moonwalk backwards",
    lines: ["Smooth criminal. Smooth merge.", "Reverting… just kidding.", "git reset --hard? Never heard of her.", "Moonwalked it into main."],
  },
  gallop: {
    label: "Gallop past",
    lines: ["MOOOOOOOOOO—", "Gotta go fast.", "Faster than your CI.", "Can't stop, shipping."],
  },
  stare: {
    label: "Stop and stare",
    lines: ["…", "I know what you merged.", "Did you write tests? Moo.", "I'm watching you. Good merge."],
  },
  trip: {
    label: "Trip over",
    lines: ["Nobody saw that.", "I meant to do that.", "Flaky test, flaky legs.", "Still merged, though."],
  },
  peekaboo: {
    label: "Peekaboo",
    lines: ["Psst. Merged.", "Moo-ve along, nothing to see.", "Peekaboo!", "Don't mind me."],
  },
  stampede: {
    label: "Stampede",
    lines: ["Wait for meee!", "The whole herd approves.", "Did someone say merge?", "Moo ×7."],
  },
  abduction: {
    label: "UFO abduction",
    lines: ["Moo?!", "Take me to your maintainer.", "Beam me up, it's merged.", "Merged. Gotta go."],
    // Rare, so it stays a surprise.
    weight: 0.35,
  },
  skateboard: {
    label: "Skateboard kickflip",
    lines: ["Kickflip. Merged.", "Rad.", "Shred the diff.", "Ollie into main."],
  },
  parachute: {
    label: "Parachute drop",
    lines: ["Special delivery.", "Deployed. Literally.", "Airdrop for main.", "Stuck the landing."],
  },
  fence: {
    label: "Jump the fence",
    lines: ["Parkour!", "Over the wall, into main.", "Hurdles are for CI.", "Clean jump."],
  },
  tetris: {
    label: "Cow Tetris",
    lines: ["Line clear!", "Perfectly stacked.", "T-spin into main.", "Moo-tris."],
  },
  bulletTime: {
    label: "Bullet time",
    lines: ["Dodge this.", "There is no conflict.", "I know merge-fu.", "Whoa."],
  },
  rocket: {
    label: "Rocket launch",
    lines: ["3… 2… 1… MOO!", "Houston, we have a merge.", "One small step for cow.", "To the moon. And main."],
  },
  mitosis: {
    label: "Cow mitosis",
    lines: ["Moo. Moo. Moo. Moo.", "We are the herd now.", "Scaling horizontally.", "Fork me."],
  },
  milkCarton: {
    label: "Milk carton",
    lines: ["Have you seen this bug?", "Last seen in your diff.", "Missing since the merge.", "Reward: one cookie."],
  },
  synchro: {
    label: "Synchronized swimming",
    lines: ["Ten out of ten.", "Perfect sync. Unlike your fork.", "Splash merge.", "The judges are moo-ved."],
  },
  cannon: {
    label: "Cow cannon",
    lines: ["FIRE!", "Ready. Aim. Merge.", "Fast-forward merge, literally.", "Light the fuse."],
  },
  butter: {
    label: "Butter churn",
    lines: ["Smooth as butter.", "Churned into main.", "Squash and churn.", "Buttery merge."],
  },
  magician: {
    label: "The magician",
    lines: ["Ta-da!", "Nothing up my hooves.", "And for my next trick: main.", "It's cows all the way down."],
  },
  ghost: {
    label: "Ghost cow",
    lines: ["Boo. Merged.", "I haunt main now.", "Ghost of commits past.", "Mooo-oo-ooo…"],
  },
  dj: {
    label: "Cow DJ",
    lines: ["M-m-m-m-MERGED!", "Drop the base branch.", "Put your hooves in the air.", "This one's for main."],
  },
  flip3d: {
    label: "Cardboard flip",
    lines: ["You saw nothing.", "I'm a real cow. Mostly.", "2D or not 2D.", "Flat-out merged."],
  },
  hungry: {
    label: "Very hungry cow",
    lines: ["Nom. That button was green.", "Delicious merge.", "Tastes like main.", "Still hungry."],
  },
  balloon: {
    label: "Hot-air balloon",
    lines: ["Up, up and a-moo.", "Merge from above.", "Say nothing about the balloon.", "Floating into main."],
  },
  surf: {
    label: "Diff surfing",
    lines: ["Cowabunga!", "Riding the green wave.", "Gnarly diff.", "Hang ten, merge one."],
  },
  bull: {
    label: "The rival bull",
    lines: ["Hmph. Adequate.", "I've seen better merges.", "Your cow is too soft on you.", "Tests? Barely.", "Fine. It's merged."],
    // Rarer still than the UFO: he only drops by now and then to judge.
    weight: 0.2,
  },
  bake: {
    label: "化け: the pixel cow",
    lines: ["I'm… 16-bit?!", "Look at my shading!", "Merged, in glorious pixels.", "Moo. But crisper.", "Nobody said main does this."],
    // As rare as the UFO: a transformation lands harder as a surprise.
    weight: 0.35,
  },
  ascension: {
    label: "Ascension",
    lines: ["I have seen the light.", "Merged, and at peace.", "Up I go.", "Tell main I loved it."],
    // About once in a thousand merges, next to the others' weights.
    weight: 0.025,
    rarity: "mythic",
  },
  parade: {
    label: "The parade",
    lines: ["A parade? For me?", "Hooray for the merge!", "Strike up the band!", "Ticker tape, please."],
    weight: 0.025,
    rarity: "mythic",
  },
});

/**
 * Each moment a cow comes for, other than a merge trick, with its name in the cow collection and what is said in it.
 * `rare` moments shine in the collection.
 */
export const MOMENTS = moments({
  vet: { label: "The vet", lines: ["It's the flaky test again.", "Say moo. Hmm.", "Have you tried rerunning it?", "Red. Very red."] },
  cured: { label: "Cured", lines: ["I'm cured!", "It was just a flaky test.", "Green again!", "The vet is a genius."] },
  treadmill: { label: "Treadmill", lines: ["Waiting for CI…", "Still running…", "Cardio for checks.", "Huff. Puff."] },
  /** Five minutes on the treadmill and the checks still run: she gives up on it for a deckchair beside it. */
  deckchair: { label: "Deckchair", lines: ["Wake me when it's green.", "Five minutes is enough cardio.", "I'll wait here.", "Zzz…"] },
  /** The checks are done, and she falls off the treadmill, worn out. */
  treadmillDone: { label: "Off the treadmill", lines: ["Huff… puff… done.", "Checks done. So am I.", "Never again.", "Leg day: over."] },
  judge: { label: "The judge", lines: ["Objection. Line 42.", "Changes requested. Court adjourned.", "Guilty of a missing test.", "Sustained."] },
  boomerang: { label: "Boomerang", lines: ["I'm back!", "Again? Fine.", "Round two.", "Miss me?"] },
  grazing: { label: "Grazing", lines: ["*burp*", "All resolved. Delicious.", "Comments: eaten.", "Nothing left to chew on."] },
  salon: { label: "The salon", lines: ["Just a nit.", "A little off the top?", "Snip.", "Trim the nits."] },
  demolition: { label: "Demolition", lines: ["Beautiful.", "Less code, less bugs.", "Timber!", "Delete it all."] },
  minimalist: { label: "The minimalist", lines: ["Less is more.", "One line. Perfection.", "…", "Art."] },
  timeMachine: { label: "Time machine", lines: ["We don't need that commit.", "Great Scott!", "Back to the past.", "1.21 gigamoos!"] },
  milkBar: { label: "Milk bar queue", lines: ["Now serving…", "Take a number.", "Almost my turn.", "One milkshake for main."] },
  cobweb: { label: "Cobweb cow", lines: ["Achoo!", "How long was I here?", "Rebase?", "Is it still 2019?"] },
  nightShift: { label: "Night shift", lines: ["Go to bed.", "*yawn*", "Merge it tomorrow.", "The bugs come out at night."] },
  panic: { label: "Friday panic", lines: ["IT'S FRIDAY!", "Who merges on a Friday?!", "Hold my milk.", "See you Monday. Maybe."] },
  rooster: { label: "The rooster", lines: ["COCK-A-DOODLE-MOO!", "Rise and merge!", "First merge of the day!", "Good moo-rning!"] },
  newYear: { label: "New Year", lines: ["Happy new moo!", "New year, new main.", "Resolution: fewer nits.", "Three, two, one… merge!"] },
  debutante: { label: "The debutante", lines: ["Ready for review, darling.", "No photos, please.", "Hello, reviewers.", "Draft no more."] },
  funeral: { label: "The funeral", lines: ["It had so much potential.", "Gone too soon.", "Rest in main. Oh wait.", "*sniff*"] },
  stork: { label: "The stork", lines: ["It's a feature!", "Special delivery.", "Congratulations!", "Merged by a friend."] },
  deliveryVan: { label: "The delivery van", lines: ["Your udder update has arrived.", "Sign here, please.", "Fresh from the registry.", "Handle with care."] },
  stackTower: { label: "The stack tower", lines: ["We're a stack!", "Hold still down there!", "Don't look down.", "Layer by layer."] },
  shipLaunch: { label: "The ship launch", lines: ["I name this ship…", "Bon voyage!", "Anchors aweigh!", "May she ship well."] },
  hideAndSeek: { label: "Hide and seek", lines: ["You found me!", "Shh, I was reviewing.", "Tag, you're it.", "Moo. Busted."] },
  feedMe: { label: "Feed me", lines: ["Feed me reviews.", "Is that a review? For me?", "My tummy rumbles.", "Snack time?"] },
  fed: { label: "The fed cow", lines: ["Inbox zero. Burp.", "Full. Thank you.", "Couldn't eat another review.", "Nap time."] },
  sunny: { label: "Sunny weather", lines: ["Sunny over the pasture."] },
  hammock: { label: "Hammock", lines: ["Inbox zero. The merge cow is proud of you.", "Nothing to review. Hammock time.", "Coconut break."], retired: true },
  mailPile: { label: "Buried in mail", lines: ["Moo… help.", "So many reviews.", "Send cookies.", "I'm under here."], retired: true },
});

/**
 * A trick's name in the collection, what the merge cow says doing it, how often a random pick lands on it, and how
 * hard it is to find.
 */
interface Trick {
  label: string;
  lines: Lines;
  weight?: number;
  /** How hard it is to find, where it isn't only rare for its weight below 1. */
  rarity?: Rarity;
}

/** A moment's name in the collection, and what is said in it. */
interface Moment {
  label: string;
  lines: Lines;
  /** It doesn't come any more, so the collection keeps its card only for those who found it. */
  retired?: true;
}

/** @param table The tricks by name. @returns The same table, its names kept as a type and its tricks checked. */
function tricks<Name extends string>(table: Record<Name, Trick>): Record<Name, Trick> {
  return table;
}

/** @param table The moments by name. @returns The same table, its names kept as a type and its moments checked. */
function moments<Name extends string>(table: Record<Name, Moment>): Record<Name, Moment> {
  return table;
}

/** A trick the merge cow knows. */
export type CowTrick = keyof typeof TRICKS;

/** A moment a cow comes for. */
export type CowMoment = keyof typeof MOMENTS;

/** Anything a cow can show, which the collection counts. */
export type CowShow = CowTrick | CowMoment | CowConflict | CowHaul | CowApproval;

/** Every trick's name, in the order {@link TRICKS} lists them. */
export const TRICK_NAMES = Object.keys(TRICKS) as CowTrick[];

/** Every moment's name, in the order {@link MOMENTS} lists them. */
export const MOMENT_NAMES = Object.keys(MOMENTS) as CowMoment[];

/** @param name A show. @returns Its name in the cow collection. */
export function showLabel(name: CowShow): string {
  if (isTrick(name)) return TRICKS[name].label;
  if (isConflict(name)) return CONFLICTS[name].label;
  if (isApproval(name)) return APPROVALS[name].label;
  return isHaul(name) ? HAULS[name].label : MOMENTS[name].label;
}

/**
 * @param name A show.
 * @returns How hard it is to find: a conflict, haul or approval cow's own rarity, a trick's own where it names one, rare for
 *   another trick that comes less often than the others, and common for the rest.
 */
export function rarityOf(name: CowShow): Rarity {
  if (isConflict(name)) return CONFLICTS[name].rarity;
  if (isHaul(name)) return HAULS[name].rarity;
  if (isApproval(name)) return APPROVALS[name].rarity;
  if (!isTrick(name)) return "common";
  const trick: Trick = TRICKS[name];
  return trick.rarity ?? ((trick.weight ?? 1) < 1 ? "rare" : "common");
}

/** @param name A show. @returns Whether it is a moment that doesn't come any more, kept only for those who found it. */
export function isRetired(name: CowShow): boolean {
  if (!isMoment(name)) return false;
  const moment: Moment = MOMENTS[name];
  return moment.retired ?? false;
}

/** @param name A name. @returns Whether it is anything a cow can show. */
export function isShow(name: string): name is CowShow {
  return isTrick(name) || isMoment(name) || isConflict(name) || isHaul(name) || isApproval(name);
}

/** @param name A name. @returns Whether it is a trick the merge cow knows. */
export function isTrick(name: string): name is CowTrick {
  return Object.hasOwn(TRICKS, name);
}

/** @param name A name. @returns Whether it is a moment a cow comes for. */
export function isMoment(name: string): name is CowMoment {
  return Object.hasOwn(MOMENTS, name);
}

/**
 * @param show A trick or a moment.
 * @param roll A number in [0, 1), like `Math.random()`, that picks the line.
 * @returns What is said in it.
 */
export function lineFor(show: CowShow, roll: number): string {
  if (isTrick(show)) return pickByRoll(TRICKS[show].lines, roll);
  if (isConflict(show)) return pickByRoll(CONFLICTS[show].pairs, roll)[0];
  if (isApproval(show)) return pickByRoll(APPROVALS[show].lines, roll);
  return pickByRoll(isHaul(show) ? HAULS[show].lines : MOMENTS[show].lines, roll);
}

/**
 * @param previous The trick she performed last time, which she never repeats.
 * @param roll A number in [0, 1), like `Math.random()`, that picks the trick.
 * @returns A trick picked at random by the weights.
 */
export function pickTrick(previous: CowTrick | undefined, roll: number): CowTrick {
  return pickWeighted(TRICK_NAMES, (trick) => TRICKS[trick].weight ?? 1, previous, roll);
}

/** How the cows dress for the date: reindeer antlers all December, and on 1 April every cow is a horse. */
export type CowLook = "antlers" | "horse";

/** @param now The viewer's local time. @returns How the cows dress today, or null for no costume. */
export function lookOf(now: Date): CowLook | null {
  if (now.getMonth() === 11) return "antlers";
  if (now.getMonth() === 3 && now.getDate() === 1) return "horse";
  return null;
}

/** The keys of the Konami code, as `KeyboardEvent.key` names them, which call the stampede. */
export const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"] as const;

/**
 * @param progress How many keys of the code the viewer typed in a row so far.
 * @param key The key just pressed, as `KeyboardEvent.key` names it.
 * @returns How many keys of the code are typed now; the code's length when it is complete.
 */
export function konamiStep(progress: number, key: string): number {
  const typed = key.length === 1 ? key.toLowerCase() : key;
  if (KONAMI[progress] === typed) return progress + 1;
  // A wrong key may still start the code over, as a third ↑ after two does.
  return KONAMI[0] === typed ? (progress === 2 ? 2 : 1) : 0;
}
