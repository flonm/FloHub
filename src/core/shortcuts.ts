import type { StateIntent } from "./pull-state";

export type ReviewEvent = "APPROVE" | "REQUEST_CHANGES" | "COMMENT";

type ShortcutAction =
  | { type: "navigate"; direction: 1 | -1 }
  | { type: "review"; event: Exclude<ReviewEvent, "COMMENT">; withComment: boolean }
  | { type: "comment" }
  | { type: "copy"; what: CopyTarget }
  | { type: "state"; intent: StateIntent }
  | { type: "thread"; direction: 1 | -1 }
  | { type: "file"; markViewed: boolean }
  | { type: "versions" }
  | { type: "hideCow" }
  | { type: "ask"; who: AskTarget }
  | { type: "help" };

/** What C then C, C then G or C then B copies: the `gh pr checkout` command, the pull request's link, or its branch. */
export type CopyTarget = "checkout" | "link" | "branch";

/** Whom R then R or P then P asks: reviewers whose verdict is on an older version, or reviewers who haven't answered yet. */
export type AskTarget = "stale" | "waiting";

interface ShortcutMatch {
  /** The action the key completes, if any. */
  action: ShortcutAction | null;
  /** Whether to keep the key from the page's own shortcuts. */
  claim: boolean;
}

export interface KeyInput {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  repeat: boolean;
  /** Whether the key went to a text field, where shortcuts must not fire. */
  editable: boolean;
  /** Milliseconds, any monotonic clock. */
  time: number;
}

export const CHORD_TIMEOUT_MS = 1500;

const REVIEW_CHORDS: Record<string, ShortcutAction> = {
  r: { type: "ask", who: "stale" },
  y: { type: "review", event: "APPROVE", withComment: false },
  a: { type: "review", event: "APPROVE", withComment: true },
  n: { type: "review", event: "REQUEST_CHANGES", withComment: true },
  c: { type: "comment" },
};

const NAVIGATION: Record<string, ShortcutAction> = {
  ArrowUp: { type: "navigate", direction: 1 },
  ArrowDown: { type: "navigate", direction: -1 },
};

/**
 * The keys typed so far of each chord that goes on, whether the page may still see its first key, and the keys that
 * complete it. A chord of three keys has an entry for its first key and one for its first two, and a key that only
 * comes in fun mode says so.
 */
const CHORDS: Record<string, { claimFirstKey: boolean; next: Record<string, ShortcutAction>; fun?: true }> = {
  r: { claimFirstKey: false, next: REVIEW_CHORDS },
  c: {
    claimFirstKey: true,
    next: { c: { type: "copy", what: "checkout" }, g: { type: "copy", what: "link" }, b: { type: "copy", what: "branch" } },
  },
  // GitHub binds no D or P on a pull request, so their first key is claimed like C's.
  d: { claimFirstKey: true, next: { d: { type: "state", intent: "toggle-draft" } } },
  p: { claimFirstKey: true, next: { p: { type: "ask", who: "waiting" } } },
  // GitHub opens its milestone picker on M, which would take the O's; in fun mode M O O is the cow's, so M is claimed.
  m: { claimFirstKey: true, next: {}, fun: true },
  mo: { claimFirstKey: true, next: { o: { type: "hideCow" } }, fun: true },
};

/** Single keys, which GitHub binds to nothing on a pull request. */
const SINGLE_KEYS: Record<string, ShortcutAction> = {
  v: { type: "versions" },
  f: { type: "file", markViewed: false },
};

/**
 * The keys that type a symbol, by the symbol. A German Mac types ] and [ with ⌥ and ? with ⇧, and NeoQwertz its
 * brackets on the third layer, so only ⌘ and Ctrl rule them out.
 */
const SYMBOL_KEYS: Record<string, ShortcutAction> = {
  "]": { type: "thread", direction: 1 },
  "[": { type: "thread", direction: -1 },
  "?": { type: "help" },
};

const MODIFIER_KEYS = new Set(["Shift", "Meta", "Control", "Alt", "CapsLock"]);

const NO_MATCH: ShortcutMatch = { action: null, claim: false };

/**
 * Creates a matcher for Graphite's shortcuts: ⌘⇧↑/↓ (Ctrl⇧↑/↓ elsewhere) move through the stack,
 * R followed within {@link CHORD_TIMEOUT_MS} by Y, A or N reviews the pull request, R then C sends the draft comments
 * as a comment review, C then C
 * copies the checkout command and C then G the pull request's link. GitHub binds a plain C itself, so the C that starts a chord is claimed;
 * the R is not, so quote-reply on selected text keeps working. On macOS, ⌘Esc closes the pull request, as on Graphite,
 * and ⌘⇧Esc reopens it; Windows keeps Ctrl+Esc and Ctrl+⇧Esc for itself, so elsewhere they have no key. D then D
 * turns a pull request into a draft, or a draft ready for review. ] and [ step through the unresolved threads, V shows
 * or hides the versions view, F goes to the next file not marked Viewed and ⇧F marks the one in view first. C then B
 * copies the branch, R then R asks again everyone whose verdict is on an older version, and P then P pokes everyone
 * who hasn't answered. In fun mode, M then O then O sends off a cow that stays on screen. ? shows the list of them all, but that one.
 * @param mac Whether the viewer is on macOS.
 * @param fun Whether fun mode is on now, which the chords only it has need.
 * @returns A function that takes each keydown and returns what it completes and whether to claim it.
 */
export function createShortcutMatcher(mac: boolean, fun: () => boolean = () => false): ShortcutMatcher {
  let chord: { prefix: string; at: number } | null = null;
  /** @param typed The keys typed so far, lower case. @returns The chord they start, if it is one the viewer has now. */
  const chordFor = (typed: string): (typeof CHORDS)[string] | undefined => {
    const found = CHORDS[typed];
    return found && (!found.fun || fun()) ? found : undefined;
  };

  const match = (input: KeyInput): ShortcutMatch => {
    if (input.editable || input.repeat) {
      chord = null;
      return NO_MATCH;
    }
    if (MODIFIER_KEYS.has(input.key)) return NO_MATCH;

    if (mac && input.key === "Escape" && input.metaKey && !input.ctrlKey && !input.altKey) {
      chord = null;
      return { action: { type: "state", intent: input.shiftKey ? "reopen" : "close" }, claim: true };
    }
    if ((input.metaKey || input.ctrlKey) && input.shiftKey && !input.altKey) {
      chord = null;
      const action = NAVIGATION[input.key] ?? null;
      return { action, claim: action !== null };
    }
    const symbol = input.metaKey || input.ctrlKey ? undefined : SYMBOL_KEYS[input.key];
    if (symbol) {
      chord = null;
      return { action: symbol, claim: true };
    }
    if (input.shiftKey && input.key.toLowerCase() === "f" && !input.metaKey && !input.ctrlKey && !input.altKey) {
      chord = null;
      return { action: { type: "file", markViewed: true }, claim: true };
    }
    if (input.metaKey || input.ctrlKey || input.altKey || input.shiftKey) {
      chord = null;
      return NO_MATCH;
    }

    const key = input.key.toLowerCase();
    const open = chord !== null && input.time - chord.at <= CHORD_TIMEOUT_MS ? chord.prefix : null;
    chord = null;
    const completed = open ? CHORDS[open]?.next[key] : undefined;
    if (completed) return { action: completed, claim: true };
    const further = open ? chordFor(open + key) : undefined;
    if (further) {
      chord = { prefix: open + key, at: input.time };
      return { action: null, claim: true };
    }
    const single = SINGLE_KEYS[key];
    if (single) return { action: single, claim: true };
    const prefix = chordFor(key);
    if (!prefix) return NO_MATCH;
    chord = { prefix: key, at: input.time };
    return { action: null, claim: prefix.claimFirstKey };
  };
  return Object.assign(match, {
    pending: (time: number) => (chord !== null && time - chord.at <= CHORD_TIMEOUT_MS ? chord.prefix : null),
    hold: () => {
      if (chord) chord.at = Infinity;
    },
    cancel: () => {
      chord = null;
    },
  });
}

/** A matcher: a function that takes each keydown, and asks after the chord it may have started. */
export type ShortcutMatcher = ((input: KeyInput) => ShortcutMatch) & {
  /**
   * @param time Now, on the clock the keys' times are on.
   * @returns The first key of the chord waiting for its second, lower case, or null.
   */
  pending: (time: number) => string | null;
  /** Keeps the waiting chord open until the next key, while its hint shows what may follow. */
  hold: () => void;
  /** Drops the waiting chord. */
  cancel: () => void;
};

/**
 * What may follow the keys of a chord typed so far, as the hint lists it after a pause.
 * @param prefix The keys typed so far, lower case, one character each.
 * @param mac Whether the viewer is on macOS.
 * @returns The keys still to type, as the shortcut list names them, and what they do; empty for keys that start no
 *   chord.
 */
export function chordHints(prefix: string, mac: boolean): { key: string; action: string }[] {
  const typed = prefix.split("");
  return [...shortcutHelp(mac), ...SECRET_SHORTCUTS]
    .filter((row) => row.join === "then" && row.keys.length > typed.length && typed.every((key, index) => row.keys[index]?.toLowerCase() === key))
    .map((row) => ({ key: row.keys.slice(typed.length).join(" "), action: row.action }));
}

/**
 * The shortcuts the list keeps to itself, as the cows are a surprise: only the hint after a pause names them, to someone
 * who already typed their first key.
 */
export const SECRET_SHORTCUTS: readonly ShortcutHelp[] = [
  { keys: ["M", "O", "O"], join: "then", action: "In fun mode: send off a cow that stays on screen, until it would leave anyway" },
];

/** One row of the shortcut list: the keys, pressed one after the other or as alternatives, and what they do. */
export interface ShortcutHelp {
  keys: string[];
  /** How the keys go together: "then" for a sequence, "or" for alternatives, null for a single key or chord. */
  join: "then" | "or" | null;
  action: string;
}

/**
 * The shortcuts FloHub adds on a pull request, as the options page and the bar's list show them.
 * @param mac Whether the viewer is on macOS, where the stack moves with ⌘ rather than Ctrl.
 * @returns The list, most used first.
 */
export function shortcutHelp(mac: boolean): ShortcutHelp[] {
  const mod = mac ? "⌘" : "Ctrl+";
  return [
    { keys: [`${mod}⇧↑`, `${mod}⇧↓`], join: "or", action: "Go to the pull request above or below in the stack" },
    { keys: ["R", "Y"], join: "then", action: "Approve right away, without a comment" },
    { keys: ["R", "A"], join: "then", action: "Approve with a comment" },
    { keys: ["R", "N"], join: "then", action: "Request changes, with or without a comment" },
    { keys: ["R", "C"], join: "then", action: "Send your draft comments as a comment, on your own pull request too" },
    { keys: ["C", "C"], join: "then", action: "Copy gh pr checkout <number>" },
    { keys: ["C", "G"], join: "then", action: "Copy the pull request's link" },
    { keys: ["C", "B"], join: "then", action: "Copy the pull request's branch" },
    { keys: ["]", "["], join: "or", action: "Go to the next or previous unresolved thread" },
    { keys: ["F"], join: null, action: "Go to the next file you haven't marked Viewed" },
    { keys: ["⇧F"], join: null, action: "Mark the file in view as Viewed, and go to the next" },
    { keys: ["V"], join: null, action: "Show or hide the versions view" },
    { keys: ["R", "R"], join: "then", action: "Re-request review from everyone whose verdict is on an older version" },
    { keys: ["P", "P"], join: "then", action: "Poke every requested reviewer who hasn't answered yet" },
    ...(mac
      ? [
          { keys: ["⌘Esc"], join: null, action: "Close the pull request" },
          { keys: ["⌘⇧Esc"], join: null, action: "Reopen the pull request" },
        ]
      : []),
    { keys: ["D", "D"], join: "then", action: "Convert to draft, or mark a draft ready for review" },
    { keys: ["1", "2", "3"], join: null, action: "In the menu a comment's file link opens: pick a way to see its code" },
    { keys: ["?"], join: null, action: "Show this list" },
    { keys: ["Esc"], join: null, action: "Close a menu, a dialog or the versions view" },
  ];
}

/**
 * GitHub's own keys for moving through a native stack, ⇧K up and ⇧J down, which it answers without reloading the page.
 * ⌘⇧↑ and ⌘⇧↓ press them for the viewer.
 * @param direction 1 for the pull request above, -1 for the one below.
 * @returns The key and its physical code, as GitHub's handler reads them.
 */
export function githubStackKey(direction: 1 | -1): { key: string; code: string } {
  return direction === 1 ? { key: "K", code: "KeyK" } : { key: "J", code: "KeyJ" };
}

/** @returns Whether the browser runs on macOS, from what it says of its platform. */
export function isMac(platform: string): boolean {
  return /mac/iu.test(platform);
}
