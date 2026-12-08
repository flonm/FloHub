import type { Meta, StoryObj } from "@storybook/html-vite";
import { MOMENT_NAMES, TRICK_NAMES } from "../core/cow";
import { APPROVAL_NAMES, CONFLICT_NAMES, HAUL_NAMES } from "../core/cow-families";
import { BEARD_MERGES, BELL_MERGES, type CowDex } from "../core/cow-dex";
import { renderCowDex } from "../ui/cow-dex-view";
import { renderHungryCow, renderSunny } from "../ui/inbox-cows";
import { buy } from "../core/milk";
import { toggle, type Wardrobe } from "../core/wardrobe";
import { renderShop } from "../ui/shop-view";
import { MergeCow, playsOnStage } from "../ui/merge-cow";
import { inOptions, inPopup } from "./shadow";

/** @param dex A collection. @returns It drawn as the options page does, its cards playing their shows. */
function collection(dex: CowDex): HTMLElement {
  const cow = new MergeCow();
  return inOptions(
    renderCowDex(dex, (name) => cow.replay(name), playsOnStage),
  );
}

const meta = {
  title: "Fun/Cow collection",
  parameters: {
    docs: {
      description: {
        component:
          "The options page lists every trick and moment the viewer has seen, with a button to see it again, and a blank card for each one still out there. Uncommon ones have a coloured edge, rare ones shine, and legendary ones are foil that follows the pointer. Mythic ones are a starry card with a flowing edge, and stay off the page until found: the page only hints at them with +?. The merge cow earns a gold bell after 100 merges and a beard after 500.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/** A fresh install: every card blank. */
export const NothingFound: Story = { render: () => collection({ seen: {}, merges: 0 }) };

/** A few found, one of them the rare UFO, which shines. */
export const SomeFound: Story = {
  render: () => collection({ seen: { walk: 4, gallop: 2, abduction: 1, conflict: 3, vet: 2, treadmill: 9, fed: 1, fridge: 2 }, merges: 7 }),
};

/** A few approval cows found on their own page, the mythic Milky Way among them. */
export const ApprovalsFound: Story = {
  render: () => collection({ seen: { coronation: 6, cowbell: 2, firstSteps: 1, cheeseWheel: 1, herdWave: 1, milkyWay: 1 }, merges: 4 }),
};

/** One card of each rarity in the conflict and haul families; hover the legendary ones to see the foil follow the pointer. Mythic ones not found stay hidden. */
export const EveryRarity: Story = {
  render: () =>
    collection({
      seen: { conflict: 5, chess: 2, joust: 1, partyHat: 1, colossi: 1, fridge: 4, piano: 2, hoard: 1, butler: 1, liftoff: 1 },
      merges: 3,
    }),
};

/** Two mythic cows found, a conflict and a merge trick, among a few others; the rest stay hidden. Hover them. */
export const MythicFound: Story = {
  render: () => collection({ seen: { walk: 9, wedding: 1, parade: 1, conflict: 4, partyHat: 1, fridge: 2, butler: 1 }, merges: 30 }),
};

/** Every card found, the merge cow bearded. */
export const AllFound: Story = {
  render: () =>
    collection({
      seen: Object.fromEntries([...TRICK_NAMES, ...MOMENT_NAMES, ...APPROVAL_NAMES, ...CONFLICT_NAMES, ...HAUL_NAMES].map((name, index) => [name, (index % 5) + 1])),
      merges: BEARD_MERGES,
    }),
};

/** A hundred merges in: the gold bell. */
export const GoldBell: Story = { render: () => collection({ seen: { walk: 60, rooster: 40, bull: 1 }, merges: BELL_MERGES }) };

/** In fun mode, with no reviews waiting on the viewer, the merge cow at the top of the inbox is fed and content. */
export const Fed: Story = { render: () => inPopup(renderHungryCow(0)) };

/** Three reviews wait on the viewer: she is peckish, her meter two pips down. */
export const Peckish: Story = { render: () => inPopup(renderHungryCow(3)) };

/** Twelve reviews wait: she is starving, her meter empty. */
export const Starving: Story = { render: () => inPopup(renderHungryCow(12)) };

/** One review waits: the line says so in the singular. */
export const OneReview: Story = { render: () => inPopup(renderHungryCow(1)) };

/** While none of the viewer's own pull requests has failing checks, the sun shines over the inbox. */
export const Sunny: Story = { render: () => inPopup(renderSunny()) };

/**
 * @param dex The collection, which earns the milk.
 * @param start Her wardrobe to begin with.
 * @returns The milk shop as the options page draws it, its buttons working on a wardrobe kept in the story, trying on
 *   and buying walking her across.
 */
function shop(dex: CowDex, start: Wardrobe): HTMLElement {
  const cow = new MergeCow();
  let wardrobe = start;
  const box = document.createElement("div");
  const draw = (): void => {
    cow.setOutfit(wardrobe.wearing);
    box.replaceChildren(
      renderShop(dex, wardrobe, {
        buy: (item) => {
          wardrobe = buy(item, dex, wardrobe);
          draw();
          cow.replay("walk");
        },
        wear: (item) => {
          wardrobe = { ...wardrobe, wearing: toggle(wardrobe.wearing, item) };
          draw();
        },
        tryOn: (outfit) => {
          cow.setOutfit(outfit);
          cow.replay("walk");
        },
      }),
    );
  };
  draw();
  return inOptions(box);
}

/** A fresh install: no milk yet, everything to earn. */
export const ShopNothingYet: Story = { render: () => shop({ seen: {}, merges: 0 }, { owned: [], wearing: {}, spent: 0 }) };

/** Some months in: the bow bought and worn, the cap within reach, the top hat waiting for the gold bell. */
export const ShopSomeMilk: Story = {
  render: () => shop({ seen: { walk: 9, vet: 3, abduction: 1 }, merges: 90 }, { owned: ["bow"], wearing: { neck: "bow" }, spent: 100 }),
};

/** Years in, a mythic cow found: the crown within reach, a wardrobe to pick from. */
export const ShopYearsIn: Story = {
  render: () =>
    shop(
      { seen: { walk: 60, abduction: 2, partyHat: 1, wedding: 1 }, merges: 900 },
      { owned: ["bow", "scarf", "cap", "shades", "topHat"], wearing: { head: "topHat", eyes: "shades", neck: "scarf" }, spent: 1550 },
    ),
};