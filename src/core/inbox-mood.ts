import type { Inbox, InboxCategory } from "./inbox";

/** How many pips the hungry cow's meter has: all lit when she is full. */
export const FULL = 5;

/**
 * The categories of the viewer's turn that are reviews, which the hungry cow eats: their own pull requests, to fix, to
 * ask a review for or to merge, are no snack.
 */
export const REVIEW_CATEGORIES: readonly InboxCategory[] = ["rerequested", "requested", "replies", "pushed"];

/** How many reviews waiting on the viewer empty one pip. */
const REVIEWS_A_PIP = 2;

/**
 * @param waiting How many reviews wait on the viewer.
 * @returns How full the inbox's cow is, from {@link FULL} with nothing waiting down to 0, one pip less for every two
 *   reviews.
 */
export function fullness(waiting: number): number {
  return Math.max(0, FULL - Math.ceil(waiting / REVIEWS_A_PIP));
}

/**
 * @param inbox The inbox.
 * @returns Whether the sun shines over it: the viewer has open pull requests of their own, and none has failing
 *   checks. A stack layer by someone else doesn't count either way.
 */
export function sunny(inbox: Pick<Inbox, "viewer" | "mine">): boolean {
  const own = inbox.mine.flatMap((group) => group.pulls).filter((pull) => pull.author === inbox.viewer);
  return own.length > 0 && own.every((pull) => pull.label !== "Checks failed" && !pull.turn?.reasons.some((reason) => reason.code === "checks-failed"));
}
