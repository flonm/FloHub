import { formatAge } from "../core/age";
import CONTROL_STYLES from "../styles/controls.css?raw";
import FACE_STYLES from "../styles/faces.css?raw";
import TOKEN_STYLES from "../styles/tokens.css?raw";
import { Picker, type PickerOption } from "./picker";
import { Tooltip } from "./tooltip";
import { VERDICT_LOOK, verdictFace } from "./verdict-face";
import { dispatchOwn, el, guardedShadow, icon, press } from "./dom";
import type { VersionPatch } from "../api/github";
import { samePatch } from "../api/version-cache";
import {
  diffstat,
  type FileInterdiff,
  fileVerdict,
  headerLabels,
  type InterdiffLine,
  interdiff,
  isWholeFileHunk,
  splitLine,
  uniformKind,
  versionDiff,
} from "../core/interdiff";
import { buildPathTree, filesInOrder, type PathNode } from "../core/path-tree";
import { isGeneratedFile } from "../core/generated";
import {
  commentableLine,
  commentRange,
  type Compared,
  placeThreads,
  type PostingMode,
  postingMode,
  type ReviewAction,
  type ReviewDiscussion,
  type ReviewThread,
} from "../core/threads";
import { renderComposer, renderThread, THREAD_STYLES, type ThreadActions, threadPlace } from "./review-thread";
import { renderRichText } from "../core/rich-text";
import { type ProgressBasis, type ThreadProgress, threadProgress } from "../core/addressed";
import { standingVerdict, unseenRange } from "../core/since-review";
import { type JumpTarget, threadElsewhere } from "../core/comment-jump";
import { type SplitSide, splitRows } from "../core/split";
import { READING_LINE, type Stop } from "../core/steps";
import { notViewed, viewedBeforeUnchanged, type ViewedState } from "../core/viewed";
import { emptyFilter, extensionCounts, type FileFilter, narrowsMenu, showsFile } from "../core/file-filter";
import { clampTreeWidth, MIN_TREE_WIDTH, TREE_WIDTH, treeWidthForKey } from "../core/tree-width";
import { highlightLines, languageFor, overlay, type Token } from "../core/syntax";
import {
  BASE,
  baseCandidates,
  carryRange,
  rangeToSave,
  restoreRange,
  outOfOrder,
  pickOnTimeline,
  reviewPath,
  reviewsShown,
  type SavedRange,
  shortVersion,
  versionReviewers,
  type Version,
  type VersionHistory,
  type VersionReview,
} from "../core/versions";

/** A line a review comment is on, as GitHub's API names it. */
export interface CommentLine {
  path: string;
  /** The last line the comment covers. */
  line: number;
  /** The first line, for a comment on several. */
  startLine?: number;
  /** LEFT for the base side of the diff, RIGHT for the head side. */
  side: "LEFT" | "RIGHT";
}

/** Where scrolling to a commented line got: to the line, only to its file, or nowhere because the diff lacks it. */
type Revealed = "line" | "file" | "unchanged" | "missing";
type Reveal = (line: CommentLine) => Revealed;
/** Puts the review threads at their lines, in place of the ones shown before. */
type PlaceThreads = (threads: ReviewThread[], compared: Compared) => void;

/** What the view can do to the review, for the result on screen. */
interface ReviewHooks {
  /** A thread's Reply and Resolve, or undefined while the view can't post. */
  threadActions: (thread: ReviewThread) => ThreadActions | undefined;
  /** The pull request's author, whose comments are labelled Author, once known. */
  pullAuthor: () => string | null;
  /** Whether the code a thread comments on changed since, with whether the viewer started it; null for none to tell. */
  progress: (thread: ReviewThread) => { progress: ThreadProgress; yours: boolean } | null;
  /** Shows a range and scrolls to a thread's lines in it, for a thread the diff on screen has no line for. */
  show: (target: JumpTarget) => void;
  /** New comments on the head's lines, or null when this diff doesn't show GitHub's lines of the head. */
  comment: {
    mode: () => PostingMode;
    post: (action: ReviewAction) => Promise<void>;
    /** Tells the view a comment box closed, so a refresh it held back can show. */
    released: () => void;
  } | null;
}

/** The viewer's Viewed marks, which GitHub keeps for the pull request's current diff only. */
export interface ViewedMarks {
  /** Each file's mark in the pull request's current diff, or null until they are fetched. */
  states: () => ReadonlyMap<string, ViewedState> | null;
  /** Marks a file as viewed or not; resolves once the mark is set, or has failed and said so. */
  set: (path: string, viewed: boolean) => Promise<void>;
  /** Calls back whenever a mark changes, here or on GitHub's page; returns what stops the calls. */
  watch: (listener: () => void) => () => void;
}

/** What F and ⇧F need from the diff on screen. */
export interface FileSteps {
  /** The files not marked Viewed, top to bottom, each by its path. */
  stops: Stop[];
  /** The line a file's header lands on, in the stops' pixels. */
  line: number;
  /** The file being read, which ⇧F marks, or null when none in view can be marked. */
  reading: string | null;
  /** Scrolls a file's header to the top and returns where it landed. */
  go: (path: string) => number;
  /** Marks a file as viewed and folds it, as its Viewed box does. */
  markViewed: (path: string) => Promise<void>;
}

/** Why F and ⇧F have nothing to go to: the marks aren't fetched yet, or the diff doesn't end at the current version. */
type NoFileSteps = "unknown" | "not-head";

export interface VersionsViewRequest {
  /** Names the pull request: opening the same one again shows what the view showed last, refreshed. */
  key: string;
  number: number;
  /** The repository's URL, like https://github.com/owner/repo. */
  repoUrl: string;
  /** Resolves to the versions fetched last time, shown while they are fetched again, or to null. */
  cachedVersions?: () => Promise<VersionHistory | null>;
  /** Resolves to the pull request's versions; rejects with a message to show. */
  versions: () => Promise<VersionHistory>;
  /** Resolves to the pull request's review threads, shown at their lines; rejects with a message to show. */
  threads?: () => Promise<ReviewDiscussion>;
  /** The viewer's login, once known, for the threads they started. */
  viewer?: () => string | null;
  /** Posts a comment or reply, or resolves a thread; rejects with a message to show. Without it, threads are read-only. */
  post?: (action: ReviewAction) => Promise<void>;
  /** Resolves to what a version changes; rejects with a message to show. */
  patch: (history: VersionHistory, version: Version) => Promise<VersionPatch>;
  /** Resolves to the range the viewer last compared on this pull request, or to null. */
  savedRange?: () => Promise<SavedRange | null>;
  /** Remembers a range the viewer picked. */
  saveRange?: (range: SavedRange) => void;
  /** Called with each pair of versions the view starts comparing; the older one is null for the base branch. */
  onShow?: (older: Version | null, newer: Version) => void;
  /** Called when the viewer closes the view. */
  onClose?: () => void;
  /** Resolves to whether the viewer last chose the side-by-side layout. */
  splitView?: () => Promise<boolean>;
  /** Remembers the layout the viewer chose. */
  saveSplitView?: (split: boolean) => void;
  /** Resolves to the file tree's width the viewer last dragged it to, or to null. */
  treeWidth?: () => Promise<number | null>;
  /** Remembers the file tree's width. */
  saveTreeWidth?: (width: number) => void;
  /** The viewer's Viewed marks, shown and changed while the diff ends at the current version. */
  viewed?: ViewedMarks;
}


const VIEW_STYLES = `
:host {
  --vd-fg: var(--fgColor-default, #1f2328);
  --vd-muted: var(--fgColor-muted, #59636e);
  --vd-bg: var(--bgColor-default, #ffffff);
  --vd-bg-muted: var(--bgColor-muted, #f6f8fa);
  --vd-border: var(--borderColor-default, #d1d9e0);
  --vd-success: var(--fgColor-success, #1a7f37);
  --vd-danger: var(--fgColor-danger, #d1242f);
  --vd-accent: var(--fgColor-accent, #0969da);
  --vd-done: var(--fgColor-done, #8250df);
  --vd-attention: var(--fgColor-attention, #9a6700);
  --vd-attention-bg: var(--bgColor-attention-muted, #fff8c5);
  --vd-add-bg: var(--diffBlob-additionLine-bgColor, #dafbe1);
  --vd-add-num-bg: var(--diffBlob-additionNum-bgColor, #d1f8d9);
  --vd-del-bg: var(--diffBlob-deletionLine-bgColor, #ffebe9);
  --vd-del-num-bg: var(--diffBlob-deletionNum-bgColor, #ffcecb);
  --vd-hunk-bg: var(--diffBlob-hunkLine-bgColor, #ddf4ff);
  --vd-hunk-num-bg: var(--diffBlob-hunkNum-bgColor-rest, #b6e3ff);
  --vd-add-word: var(--diffBlob-additionWord-bgColor, #aceebb);
  --vd-del-word: var(--diffBlob-deletionWord-bgColor, rgba(255, 129, 130, 0.4));
  --vd-syntax-keyword: var(--color-prettylights-syntax-keyword, #cf222e);
  --vd-syntax-string: var(--color-prettylights-syntax-string, #0a3069);
  --vd-syntax-comment: var(--color-prettylights-syntax-comment, #59636e);
  --vd-syntax-constant: var(--color-prettylights-syntax-constant, #0550ae);
  --vd-syntax-entity: var(--color-prettylights-syntax-entity, #6639ba);
  --vd-syntax-variable: var(--color-prettylights-syntax-variable, #953800);
  --vd-syntax-regexp: var(--color-prettylights-syntax-string-regexp, #116329);
  --vd-neutral-square: var(--borderColor-neutral-muted, rgba(175, 184, 193, 0.4));
  --vd-mono: var(--fontStack-monospace, ui-monospace, SFMono-Regular, Menlo, monospace);
  --vd-focus: var(--focus-outlineColor, #0969da);
  --vd-shadow: var(--shadow-floating-xlarge, 0 12px 48px rgba(31, 35, 40, 0.3));
  --vd-sans: var(--fontStack-sansSerif, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif);
  /*
   * The diff's geometry, as GitHub's own Files changed page draws it: its rows' height, its line numbers' columns, and
   * where the code starts after the +/− beside it. The sign column in front of the numbers is the view's own.
   */
  --vd-line: var(--diff-line-height, 24px);
  --vd-sign: 20px;
  --vd-num: 52px;
  --vd-marker: 24px;
  --vd-gutter: calc(var(--vd-sign) + 2 * var(--vd-num));
  font: 14px/1.5 var(--vd-sans);
  color: var(--vd-fg);
}
* { box-sizing: border-box; }
:host { display: block; }
:host([data-mode="docked"]) {
  /* Where the diff is read: below the page's sticky header and the view's own. */
  --vd-sticky-top: calc(var(--flohub-top, 0px) + var(--vd-header-height, 0px));
  box-sizing: border-box;
  flex: 1 1 100%;
  width: 100%;
  min-width: 0;
  padding: 16px 0 8px;
}
:host([data-mode="floating"]) { position: fixed; z-index: 100; inset: 72px 16px 16px; box-shadow: var(--vd-shadow); border-radius: 12px; }
:host([data-mode="floating"]) .surface { border-radius: 12px; }
.surface {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--vd-border);
  border-radius: 6px;
  background: var(--vd-bg);
  color: var(--vd-fg);
  overflow: hidden;
}
/*
 * The header is the mode's toolbar, one line: what is shown, the two versions with the timeline between them, and
 * the view's switches. The summary and the legend share the line under it.
 */
header { display: flex; flex-direction: column; gap: 6px; padding: 8px 12px; border-bottom: 1px solid var(--vd-border); font-size: 12px; container-type: inline-size; }
@container (max-width: 900px) { .options .tool > span { display: none; } .options .tool { justify-content: center; width: 28px; padding: 0; } }
.vbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; }
.vbar h2 { display: inline-flex; align-items: center; gap: 6px; margin: 0 4px 0 0; font-size: 14px; }
.vbar h2 svg { color: var(--vd-accent); }
.controls, .options { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.options { margin-left: auto; }
header .tool { min-height: 0; height: 28px; font-weight: 500; }
header .tool[aria-checked="true"] { font-weight: 600; }
.version-pick {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 6px 0 8px;
  border: 1px solid var(--vd-border);
  border-radius: 6px;
  background: var(--vd-bg);
  white-space: nowrap;
  cursor: pointer;
}
.version-pick:hover { background: var(--vd-bg-muted); }
.version-pick:focus-within { outline: 2px solid var(--vd-focus); outline-offset: 1px; }
.version-pick .pick-name { color: var(--vd-muted); }
.version-pick .pick-text { font-weight: 600; }
.version-pick .pick-tag { color: var(--vd-muted); }
.version-pick .pick-tag.review { color: var(--vd-attention); }
.version-pick svg { width: 12px; height: 12px; color: var(--vd-muted); transform: rotate(180deg); }
.version-pick { min-height: 0; font-weight: 500; }
.version-pick[aria-expanded="true"] { background: var(--vd-bg-muted); }
.version-pick .verdict-face { width: 16px; height: 16px; }
/* The pickers' lists: fixed, so the view's own scrolling and clipping never cut them off. */
.picker-list {
  position: fixed;
  z-index: 20;
  min-width: 320px;
  max-width: min(440px, calc(100vw - 16px));
  margin: 0;
  padding: 4px;
  overflow: auto;
  border: 1px solid var(--vd-border);
  border-radius: 8px;
  background: var(--overlay-bgColor, var(--vd-bg));
  box-shadow: var(--shadow-floating-large, 0 8px 24px rgba(140, 149, 159, 0.2));
  list-style: none;
  font-size: 12px;
}
.picker-list[hidden] { display: none; }
.picker-list [role="option"] {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 2px 12px;
  padding: 6px 8px 6px 10px;
  border-radius: 6px;
  cursor: pointer;
}
.picker-list [role="option"]:hover, .picker-list [role="option"]:focus { background: var(--vd-bg-muted); outline: none; }
.picker-list [role="option"]:focus-visible { box-shadow: inset 0 0 0 2px var(--vd-focus); }
.picker-list [aria-selected="true"] { box-shadow: inset 3px 0 0 var(--vd-accent); background: color-mix(in srgb, var(--vd-accent) 8%, transparent); }
.picker-list [aria-disabled="true"] { opacity: 0.4; cursor: not-allowed; }
.choice-main { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 13px; }
.choice-main svg { width: 16px; height: 16px; color: var(--vd-muted); }
.choice-tag { padding: 0 6px; border-radius: 999px; font-size: 11px; font-weight: 600; line-height: 18px; }
.choice-tag.current { background: var(--bgColor-accent-muted, #ddf4ff); color: var(--vd-accent); }
.choice-tag.review { background: var(--vd-attention-bg); color: var(--vd-attention); }
.choice-side { display: flex; grid-row: span 2; align-items: center; gap: 8px; color: var(--vd-muted); font-variant-numeric: tabular-nums; }
.choice-side .verdict-face + .verdict-face { margin-left: -4px; }
.choice-sub { grid-column: 1; overflow: hidden; color: var(--vd-muted); text-overflow: ellipsis; white-space: nowrap; }
.choice-sub code { font: 11px var(--vd-mono); }
.trail { display: flex; flex-wrap: wrap; gap: 2px 10px; white-space: normal; }
.step { display: inline-flex; align-items: center; gap: 3px; font-variant-numeric: tabular-nums; }
.step.dismissed { text-decoration: line-through; text-decoration-color: var(--vd-muted); }
.verdict-inline { display: inline-flex; }
.verdict-inline svg { width: 12px; height: 12px; stroke-width: 2; }
.verdict-inline[data-tone="success"] { color: var(--vd-success); }
.verdict-inline[data-tone="attention"] { color: var(--vd-attention); }
.verdict-inline[data-tone="muted"] { color: var(--vd-muted); }
/*
 * The timeline: a tick for each version, and a wider slot for each version someone reviewed, with their faces and
 * each one's verdict. The ticks share what the faces leave of 200px, so a long history still fits.
 */
.timeline { display: flex; flex: none; align-items: center; gap: 2px; height: 28px; margin: 0; padding: 0 2px; list-style: none; }
.timeline li { display: flex; align-items: center; width: var(--tick, 8px); height: 100%; }
.timeline li.reviewed { width: calc(22px + (var(--faces, 1) - 1) * 10px); }
.timeline button {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 0;
  height: 12px;
  padding: 0;
  border: 0;
  border-radius: 2px;
  background: var(--vd-neutral-square);
}
.timeline button:hover { background: var(--vd-muted); }
.timeline .base button { background: transparent; box-shadow: inset 0 0 0 1px var(--vd-muted); }
.timeline .in button { background: color-mix(in srgb, var(--vd-accent) 35%, transparent); }
.timeline .end button { height: 20px; background: var(--vd-accent); }
.timeline li.reviewed button { height: 22px; padding: 0 2px; border-radius: 11px; background: transparent; }
.timeline li.reviewed button:hover { background: var(--vd-bg-muted); }
.timeline li.reviewed.in button { background: color-mix(in srgb, var(--vd-accent) 22%, transparent); }
.timeline li.reviewed.end button { background: var(--vd-accent); }
.timeline .review button::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -5px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--vd-attention);
  transform: translateX(-50%);
}
.meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 16px; }
.summary, .hint { margin: 0; color: var(--vd-muted); font-size: 12px; }
.summary strong { color: var(--vd-fg); }
.error { margin: 0; color: var(--vd-danger); }
.error:empty { display: none; }
.notice { margin: 0; color: var(--vd-attention); }
.notice:empty { display: none; }
.line.target { box-shadow: inset 4px 0 0 var(--vd-attention); }
.line.target .code { background: var(--vd-attention-bg); }
.body { flex: 1; min-height: 0; display: flex; }
main { position: relative; flex: 1; min-width: 0; overflow: auto; overscroll-behavior: contain; padding: 16px; display: flex; flex-direction: column; gap: 16px; container-type: inline-size; }
main.hide-threads :is(.thread-row, .other-threads, .elsewhere) { display: none; }
.line { position: relative; }
.add-comment {
  position: absolute;
  left: var(--vd-sign);
  top: calc((var(--vd-line) - 20px) / 2);
  display: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  /* The view's general button rule would make it 32px tall and swap its colour on hover. */
  min-height: 0;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: var(--vd-accent);
  color: var(--vd-bg);
  font: 600 14px/1 var(--vd-mono);
  cursor: pointer;
}
.line:hover .add-comment, .add-comment:focus-visible { display: flex; }
.line .add-comment:hover { background: var(--vd-accent); transform: scale(1.15); }
.line.selected .code { background: var(--vd-attention-bg); }
.elsewhere { margin-left: 6px; padding: 0 6px; border: 1px solid var(--vd-border); border-radius: 2em; color: var(--vd-muted); font-size: 12px; font-weight: 400; }
.other-threads { margin: 0; padding: 8px 12px; list-style: none; border-bottom: 1px solid var(--vd-border); background: var(--vd-bg-muted); }
details.unchanged .other-threads { margin: 4px 0 8px; border: 1px solid var(--vd-border); border-radius: 6px; font: 14px/1.5 var(--fontStack-sansSerif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif); }
.other-threads .heading { margin: 0 0 4px; color: var(--vd-muted); font-size: 12px; }
.other-threads button {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 32px;
  padding: 4px 8px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: var(--vd-fg);
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}
.other-threads button:hover { background: var(--vd-bg); }
.other-threads button:focus-visible { outline: 2px solid var(--vd-accent); outline-offset: -2px; }
.other-threads svg { color: var(--vd-muted); }
.other-threads .where { flex: none; color: var(--vd-muted); font-size: 12px; }
.other-threads .excerpt { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.other-threads .go { flex: none; color: var(--vd-accent); font-size: 12px; }
.files .comment-count { display: inline-flex; align-items: center; gap: 2px; color: var(--vd-muted); font-size: 12px; }
.files .comment-count svg { width: 12px; height: 12px; }
.files.hide-threads .comment-count { display: none; }

nav.files { position: relative; flex: none; width: var(--tree-width, ${TREE_WIDTH}px); overflow: auto; overscroll-behavior: contain; padding: 8px; border-right: 1px solid var(--vd-border); font-size: 14px; }
nav.files:empty { display: none; }
.files-head { display: flex; align-items: center; gap: 8px; padding: 4px 8px 8px; color: var(--vd-muted); font-size: 12px; font-weight: 600; }
.files-head .counts { margin-left: auto; }
/* The filter above the tree, sized like GitHub's own: a 32px field and its menu's button beside it. */
.files-filter { display: flex; gap: 8px; margin-bottom: 8px; }
.files-filter .search {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 8px;
  min-width: 0;
  height: 32px;
  padding: 0 8px;
  border: 1px solid var(--control-borderColor-rest, var(--vd-border));
  border-radius: 6px;
  background: var(--vd-bg);
  color: var(--vd-muted);
  cursor: text;
}
.files-filter .search:focus-within { outline: 2px solid var(--vd-focus); outline-offset: -1px; border-color: transparent; }
.files-filter input { flex: 1; min-width: 0; padding: 0; border: 0; outline: none; background: none; color: var(--vd-fg); font: inherit; }
.files-filter input::placeholder { color: var(--fgColor-placeholder, var(--vd-muted)); }
.files .filter-button {
  position: relative;
  flex: none;
  justify-content: center;
  width: 32px;
  padding: 0;
  border: 1px solid var(--button-default-borderColor-rest, var(--vd-border));
  background: var(--button-default-bgColor-rest, var(--vd-bg-muted));
  color: var(--vd-muted);
}
.files .filter-button:hover { background: var(--button-default-bgColor-hover, var(--vd-bg-muted)); }
.files .filter-button svg { width: 16px; height: 16px; }
/* While the menu hides files, a dot on its button says so. */
.files .filter-button[data-narrowed]::after { content: ""; position: absolute; top: 4px; right: 4px; width: 6px; height: 6px; border-radius: 50%; background: var(--vd-accent); }
.filter-menu {
  position: fixed;
  z-index: 20;
  min-width: 192px;
  max-height: 60vh;
  margin: 0;
  padding: 8px;
  overflow: auto;
  border: 1px solid var(--vd-border);
  border-radius: 12px;
  background: var(--overlay-bgColor, var(--vd-bg));
  box-shadow: var(--shadow-floating-large, 0 8px 24px rgba(140, 149, 159, 0.2));
  list-style: none;
  font-size: 14px;
}
.filter-menu[hidden] { display: none; }
.filter-menu .heading { padding: 6px 8px; color: var(--vd-muted); font-size: 12px; font-weight: 600; }
.filter-menu .divider { height: 1px; margin: 8px -8px; background: var(--vd-border); }
.filter-menu [role="menuitemcheckbox"] { display: flex; align-items: center; gap: 8px; min-height: 32px; padding: 0 8px; border-radius: 6px; cursor: pointer; }
.filter-menu [role="menuitemcheckbox"]:hover, .filter-menu [role="menuitemcheckbox"]:focus { background: var(--control-transparent-bgColor-hover, var(--vd-bg-muted)); outline: none; }
.filter-menu [role="menuitemcheckbox"]:focus-visible { box-shadow: inset 0 0 0 2px var(--vd-focus); }
.filter-menu .tick { width: 16px; height: 16px; }
.filter-menu [aria-checked="false"] .tick { visibility: hidden; }
.filter-menu .label { flex: 1; }
.filter-menu .count { padding: 0 6px; border-radius: 999px; background: var(--bgColor-neutral-muted, rgba(175, 184, 193, 0.2)); color: var(--vd-fg); font-size: 12px; font-weight: 500; line-height: 18px; }
.files li[hidden] { display: none; }
.no-match { margin: 8px; color: var(--vd-muted); font-size: 12px; }
.no-match[hidden] { display: none; }
details.file[hidden] { display: none; }
.files ul { margin: 0; padding: 0; list-style: none; }
.files ul[hidden] { display: none; }
.files button {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 32px;
  padding: 0 8px 0 calc(8px + var(--depth, 0) * 16px);
  border: 0;
  border-radius: 6px;
  font-weight: 400;
  text-align: left;
}
.files .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.files .folder { color: var(--vd-muted); }
.files .folder svg { width: 12px; height: 12px; transform: rotate(180deg); transition: transform 120ms; }
.files .folder[aria-expanded="false"] svg { transform: rotate(90deg); }
/* GitHub's tree marks the file in view with a tinted row and a bar in the gutter beside it. */
.files .file[aria-current] { background: var(--control-transparent-bgColor-selected, rgba(129, 139, 152, 0.15)); }
.files .file[aria-current]::after {
  content: "";
  position: absolute;
  top: calc(50% - 12px);
  left: -8px;
  width: 4px;
  height: 24px;
  border-radius: 6px;
  background: var(--borderColor-accent-emphasis, #0969da);
}
.files .mark { flex: none; width: 8px; height: 8px; border-radius: 2px; background: currentColor; }
.counts { flex: none; display: inline-flex; gap: 4px; font: 600 12px var(--vd-sans); }
.counts .add { color: var(--vd-success); }
.counts .del { color: var(--vd-danger); }
@media (max-width: 760px) { nav.files, .resizer { display: none; } }
/* The tree's right edge, dragged or moved with the arrow keys to make the tree wider or narrower. */
.resizer { position: relative; z-index: 2; flex: none; width: 7px; margin: 0 -4px 0 -3px; cursor: col-resize; touch-action: none; }
.resizer::after { content: ""; position: absolute; inset: 0 2px; transition: background 120ms; }
.resizer:hover::after, .resizer:focus-visible::after, .resizing .resizer::after { background: var(--vd-accent); }
.resizer:focus-visible { outline: none; }
nav.files:empty + .resizer { display: none; }
.body.resizing { cursor: col-resize; user-select: none; }
.message { color: var(--vd-muted); }
button {
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid var(--vd-border);
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 500;
  cursor: pointer;
}
button:hover { background: var(--vd-bg-muted); }
a { color: var(--vd-accent); }
:focus-visible { outline: 2px solid var(--vd-focus); outline-offset: 2px; }

details.file { border: 1px solid var(--vd-border); border-radius: 6px; }
details.file > summary {
  position: sticky;
  top: -16px;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 6px 8px;
  border-radius: 6px 6px 0 0;
  background: var(--vd-bg-muted);
  cursor: pointer;
  list-style: none;
}
details.file > summary::-webkit-details-marker { display: none; }
details.file[open] > summary { border-bottom: 1px solid var(--vd-border); }
details.file:not([open]) > summary { border-radius: 6px; }
svg { flex: none; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.chevron { color: var(--vd-muted); transform: rotate(90deg); transition: transform 120ms; }
details.file[open] > summary .chevron { transform: rotate(180deg); }
.path { font: 12px var(--vd-mono); word-break: break-all; }
.old-path { color: var(--vd-muted); font-weight: 400; }
.copy { display: inline-flex; align-items: center; justify-content: center; min-width: 28px; min-height: 28px; padding: 0; border-color: transparent; color: var(--vd-muted); }
.copy:hover { color: var(--vd-accent); }
.badge { padding: 0 8px; border: 1px solid currentColor; border-radius: 999px; font-size: 12px; font-weight: 600; }
.chip { padding: 0 6px; border-radius: 6px; background: var(--vd-bg); font-size: 12px; color: var(--vd-muted); }
.chip[data-mark="+"] { background: var(--vd-add-word); color: var(--vd-fg); }
.chip[data-mark="-"] { background: var(--vd-del-word); color: var(--vd-fg); }
.stat { display: inline-flex; align-items: center; gap: 4px 8px; margin-left: auto; font: 600 12px var(--vd-sans); }
.stat .add { color: var(--vd-success); }
.stat .del { color: var(--vd-danger); }
.squares { display: inline-flex; gap: 1px; }
.squares span { width: 8px; height: 8px; border-radius: 2px; background: var(--vd-neutral-square); }
.squares .add { background: var(--vd-success); }
.squares .del { background: var(--vd-danger); }
.view { font-size: 12px; text-decoration: none; }
.view:hover { text-decoration: underline; }
[data-tone="success"] { color: var(--vd-success); }
[data-tone="danger"] { color: var(--vd-danger); }
[data-tone="accent"] { color: var(--vd-accent); }
[data-tone="muted"] { color: var(--vd-muted); }
.note { margin: 0; padding: 8px 12px; color: var(--vd-muted); font-size: 12px; }

.legend:empty { display: none; }
/* A tool sets its own display, which would show the button while it has nothing to offer. */
.tool.unseen[hidden] { display: none; }
.legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; color: var(--vd-muted); font-size: 12px; }
.legend span { display: inline-flex; align-items: center; gap: 6px; }
.legend i { width: 12px; height: 12px; border-radius: 3px; }
.legend .new i { background: var(--vd-add-word); }
.legend .gone i { background: var(--vd-del-word); }
.legend kbd { font: 600 12px var(--vd-mono); }

.diff { overflow-x: auto; font: 12px/var(--vd-line) var(--vd-mono); }
.line { display: flex; min-width: max-content; }
.line[hidden] { display: none; }
.num {
  flex: none;
  width: var(--vd-num);
  padding: 0 8px;
  text-align: center;
  color: var(--vd-muted);
  user-select: none;
}
.sign { flex: none; width: var(--vd-sign); text-align: center; user-select: none; }
.marker { flex: none; width: var(--vd-marker); padding-left: 8px; user-select: none; }
.marker { color: var(--vd-muted); }
.diff[data-uniform] .marker, .diff[data-plain] .marker { display: none; }
/* Without its marker the code still starts where GitHub's does, past the marker's place. */
.diff:is([data-uniform], [data-plain]) .code { padding-left: var(--vd-marker); }
.diff[data-uniform="+"] .num.left, .diff[data-uniform="-"] .num.right { display: none; }
.diff[data-uniform] .expander .num { width: calc(var(--vd-sign) + var(--vd-num)); }
.diff[data-split] .expander .num { width: var(--vd-num); }
.code { flex: 1; padding-right: 24px; white-space: pre; }
.wrap .line { min-width: 0; }
.wrap .code { white-space: pre-wrap; overflow-wrap: anywhere; }
.line[data-kind="hunk"] .code, .line[data-kind="\\\\"] .code { color: var(--vd-muted); }
.line[data-kind="hunk"][data-outer=" "] { background: var(--vd-hunk-bg); }
.line[data-kind="hunk"][data-outer=" "] :is(.sign, .num) { background: var(--vd-hunk-num-bg); }
.line[data-outer="+"], .cell[data-outer="+"] { background: var(--vd-add-bg); }
:is(.line, .cell)[data-outer="+"] :is(.sign, .num) { background: var(--vd-add-num-bg); }
.line[data-outer="-"], .cell[data-outer="-"] { background: var(--vd-del-bg); }
:is(.line, .cell)[data-outer="-"] :is(.sign, .num) { background: var(--vd-del-num-bg); }
:is(.line, .cell)[data-outer="+"] .word { border-radius: 3px; background: var(--vd-add-word); }
:is(.line, .cell)[data-outer="-"] .word { border-radius: 3px; background: var(--vd-del-word); }
.line.split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); min-width: 0; }
.cell { position: relative; display: flex; min-width: 0; }
.cell.right { border-left: 1px solid var(--vd-border); }
.cell.empty { background: var(--vd-bg-muted); }
.cell .num { width: var(--vd-num); }
.cell .code { white-space: pre-wrap; overflow-wrap: anywhere; }
.diff[data-split] .add-comment { left: 2px; }
/* Side by side, a thread or comment box sits in its version's column, lined up with that column's code. */
.diff[data-split] :is(.thread-row, .composer-row) { position: static; width: 50%; padding: 8px 12px 8px calc(var(--vd-num) + var(--vd-marker)); }
.diff[data-split][data-plain] :is(.thread-row, .composer-row), .diff[data-split][data-uniform] :is(.thread-row, .composer-row) { padding-left: var(--vd-num); }
.diff[data-split] .column-newer { margin-left: 50%; }
.tok-keyword { color: var(--vd-syntax-keyword); }
.tok-string { color: var(--vd-syntax-string); }
.tok-comment { color: var(--vd-syntax-comment); }
.tok-number, .tok-constant { color: var(--vd-syntax-constant); }
.tok-function { color: var(--vd-syntax-entity); }
.tok-type { color: var(--vd-syntax-variable); }
.tok-regexp { color: var(--vd-syntax-regexp); }
.expander {
  display: flex;
  width: 100%;
  min-height: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: var(--vd-hunk-bg);
  color: var(--vd-muted);
  font: inherit;
  font-weight: 400;
  text-align: left;
}
.expander .num { display: flex; justify-content: center; align-items: center; width: var(--vd-gutter); background: var(--vd-hunk-num-bg); }
.expander .code { padding-left: var(--vd-marker); }
.expander:hover, .expander:hover .num { background: var(--vd-accent); color: var(--vd-bg); }

details.unchanged > summary { color: var(--vd-muted); cursor: pointer; }
.viewed-box {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 0 8px;
  border-color: var(--button-default-borderColor-rest, var(--vd-border));
  background: var(--button-default-bgColor-rest, var(--vd-bg-muted));
  font-size: 12px;
}
.viewed-box:hover { background: var(--button-default-bgColor-hover, var(--vd-bg-muted)); }
.viewed-box[hidden], .mark-unchanged[hidden] { display: none; }
.viewed-box .tick {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  border: 1px solid var(--vd-border);
  border-radius: 3px;
  background: var(--vd-bg);
  color: var(--fgColor-onEmphasis, #ffffff);
}
.viewed-box .tick svg { width: 10px; height: 10px; stroke-width: 2.25; }
.viewed-box:not([aria-checked="true"]) .tick svg { display: none; }
.viewed-box[aria-checked="true"] .tick { border-color: var(--bgColor-accent-emphasis, #0969da); background: var(--bgColor-accent-emphasis, #0969da); }
.viewed-box[data-state="DISMISSED"] .tick { border-color: var(--vd-attention); }
.viewed-box[data-state="DISMISSED"] .tick::after { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--vd-attention); }
.viewed-box[aria-busy="true"] { opacity: 0.5; cursor: progress; }
.files .file[data-viewed="VIEWED"] { opacity: 0.55; }
/* The tree's box sits at the right end of the file's row, beside the row's own button. */
.files li:has(> .in-tree) { position: relative; }
.files li:has(> .in-tree:not([hidden])) > .file { padding-right: 32px; }
.files .viewed-box.in-tree { position: absolute; top: 50%; right: 8px; width: auto; min-height: 0; padding: 4px; border: 0; background: none; transform: translateY(-50%); }
.mark-unchanged { min-height: 28px; margin-left: 4px; padding: 0 8px; color: var(--vd-fg); font-size: 12px; }
details.unchanged ul { margin: 6px 0 0; padding-left: 20px; font: 12px/20px var(--vd-mono); color: var(--vd-muted); }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; user-select: none; }
/*
 * Docked on GitHub's page, the page scrolls the diff as it scrolls GitHub's own: the view's header sticks under the
 * page's, the file tree sticks below it and scrolls on its own when it's taller than the window, and the files'
 * headers stick below the view's. Nothing between them and the page may scroll, or they would stick to that instead.
 */
:host([data-mode="docked"]) .surface { height: auto; overflow: clip; }
:host([data-mode="docked"]) header { position: sticky; top: var(--flohub-top, 0px); z-index: 3; border-radius: 6px 6px 0 0; background: var(--vd-bg); }
:host([data-mode="docked"]) main { overflow: visible; }
:host([data-mode="docked"]) nav.files { position: sticky; top: var(--vd-sticky-top); align-self: flex-start; max-height: calc(100vh - var(--vd-sticky-top)); overscroll-behavior: auto; }
:host([data-mode="docked"]) details.file > summary { top: var(--vd-sticky-top); }
:host([data-mode="docked"]) details.file { scroll-margin-top: var(--vd-sticky-top); }
:host([data-mode="docked"]) :is(.line, .thread-row) { scroll-margin-top: calc(var(--vd-sticky-top) + 48px); }
${THREAD_STYLES}
@media (prefers-reduced-motion: reduce) { .chevron, .files .folder svg { transition: none; } }
`;

/** Marks the element the view is docked in, so the page's own file tree and diff beside it hide. */
const DOCKED = "data-flohub-versions";
/** Hides GitHub's file tree and diff while the view takes their place. */
const PAGE_STYLES = `
[${DOCKED}] > :has(> [data-component="SplitPageLayout.Pane"]),
[${DOCKED}] > [data-component="SplitPageLayout.Content"] { display: none !important; }
`;

/** Where the view goes on GitHub's Files changed page: in place of its file tree and diff, under its sticky toolbar. */
interface Dock {
  parent: Element;
  before: Element;
  /** How far below the top of the window the page's file tree sticks, which the view sticks at too. */
  top: number;
}

/**
 * @param root The page.
 * @returns Where the view takes the place of the file tree and diff, or null on a page without GitHub's split layout.
 */
function findDock(root: ParentNode): Dock | null {
  const content = root.querySelector('[data-component="SplitPageLayout.Content"]');
  const parent = content?.parentElement;
  if (!content || !parent?.closest("#diff-comparison-viewer-container")) return null;
  const pane = [...parent.children].find((child) => child.querySelector(':scope > [data-component="SplitPageLayout.Pane"]'));
  const before = pane ?? content;
  // A sticky element's top is in pixels; "auto" leaves the view at the top of the window.
  const top = Number(getComputedStyle(before).top.replace(/px$/u, ""));
  return { parent, before, top: Number.isFinite(top) ? top : 0 };
}

/** Shows the page's own file tree and diff again. */
function undock(): void {
  for (const docked of document.querySelectorAll(`[${CSS.escape(DOCKED)}]`)) docked.removeAttribute(DOCKED);
}

/**
 * Shows how a pull request's own changes differ between two of its versions. It takes the place of GitHub's file tree
 * and diff on the Files changed page, so the page's header, toolbar and comments stay usable beside it; elsewhere it
 * floats over the page.
 */
export class VersionsView {
  readonly host: HTMLElement;
  private readonly surface: HTMLElement;
  private generation = 0;
  /** The pull request the view shows, and how to fetch its versions again when it opens on it once more. */
  private shown: { key: string; revalidate: () => Promise<void> } | null = null;
  private onClose: (() => void) | undefined;
  /** Shows a range, and a line in it, once the view has its versions. */
  private target: ((range: SavedRange, line?: CommentLine) => void) | null = null;
  /** What F and ⇧F step through in the diff on screen, or null while none is drawn. */
  private steps: (() => FileSteps | NoFileSteps) | null = null;
  /** Stops the Viewed marks' calls for the pull request shown before. */
  private unwatch: (() => void) | undefined;
  private readonly tooltip = new Tooltip();
  /** The file tree's filter, kept while the viewer compares other versions of the pull request. */
  private fileFilter = emptyFilter();

  constructor() {
    this.host = document.createElement("flohub-versions");
    const shadow = guardedShadow(this.host);
    const style = document.createElement("style");
    style.textContent = [TOKEN_STYLES, CONTROL_STYLES, FACE_STYLES, VIEW_STYLES].join("\n");
    this.surface = el("section", { class: "surface", "aria-labelledby": "versions-title" });
    shadow.append(style, this.surface, this.tooltip.element);
    this.tooltip.watch(shadow, () => this.surface.getBoundingClientRect());
    for (const type of ["keydown", "keyup", "keypress"]) {
      shadow.addEventListener(type, (event) => event.stopPropagation());
    }
    shadow.addEventListener("keydown", (event) => {
      if ((event as KeyboardEvent).key === "Escape" && !(event as KeyboardEvent).defaultPrevented) this.dismiss();
    });
  }

  /** @returns Whether the view is on the page. */
  get isOpen(): boolean {
    return this.host.isConnected;
  }

  /**
   * Puts the view back in its place when the page re-rendered around it, or moves it there once the page has one.
   * Opening the view does it too.
   */
  place(): void {
    const dock = findDock(document);
    if (dock) {
      const moved = this.host.parentElement !== dock.parent || this.host.dataset.mode !== "docked";
      if (moved) {
        dock.parent.setAttribute(DOCKED, "");
        dock.before.before(this.host);
      }
      this.host.dataset.mode = "docked";
      this.host.style.setProperty("--flohub-top", `${dock.top}px`);
    } else if (!this.host.isConnected || this.host.dataset.mode !== "floating") {
      undock();
      this.host.dataset.mode = "floating";
      document.body.append(this.host);
    }
    if (!document.getElementById("flohub-versions-page")) {
      document.head.append(Object.assign(document.createElement("style"), { id: "flohub-versions-page", textContent: PAGE_STYLES }));
    }
  }

  /** Takes the view off the page, which shows the page's own diff again. It keeps what it shows for the next open. */
  close(): void {
    undock();
    this.host.remove();
  }

  /** Closes the view because the viewer asked to. */
  private dismiss(): void {
    this.close();
    this.onClose?.();
  }


  /**
   * Shows a range and scrolls to a line in it, as a review comment names them. Open the view first.
   * @param range The range, as a saved range or a link names it.
   * @param line The line to scroll to and mark, in the older version's numbers (the newer one's for the base).
   */
  goTo(range: SavedRange, line?: CommentLine): void {
    this.target?.(range, line);
  }

  /**
   * The unresolved threads the diff shows, top to bottom, for ] and [. A thread in a folded file stands where the
   * file's header does.
   * @returns The threads as stops, the reading line in the same pixels, and how to go to one, which returns where it
   *   landed; "hidden" while the Comments switch hides them; null while no diff is drawn.
   */
  threadStops(): "hidden" | { stops: Stop[]; line: number; go: (id: string) => number } | null {
    const main = this.isOpen ? this.surface.querySelector<HTMLElement>("main") : null;
    if (!main) return null;
    if (main.classList.contains("hide-threads")) return "hidden";
    const rows = [...main.querySelectorAll<HTMLElement>(".thread-row[data-thread]:not([data-resolved])")];
    const box = viewport(main);
    const line = box.top + (box.bottom - box.top) * READING_LINE;
    const go = (id: string): number => {
      const row = rows.find((each) => each.dataset.thread === id);
      if (!row) return 0;
      const file = row.closest("details");
      if (file) file.open = true;
      const thread = row.querySelector<HTMLDetailsElement>("details.thread");
      if (thread) thread.open = true;
      box.scrollBy(row.getBoundingClientRect().top - line);
      thread?.querySelector("summary")?.focus({ preventScroll: true });
      return row.getBoundingClientRect().top;
    };
    return { stops: rows.map((row) => ({ id: row.dataset.thread ?? "", top: shownAt(row).getBoundingClientRect().top })), line, go };
  }

  /**
   * The files F and ⇧F step through.
   * @returns The steps; "not-head" while the diff ends before the current version, which GitHub keeps the marks for;
   *   "unknown" until the marks are fetched; null while no diff is drawn.
   */
  fileSteps(): FileSteps | NoFileSteps | null {
    return this.isOpen && this.steps ? this.steps() : null;
  }

  /** @param request Where the versions come from. */
  open(request: VersionsViewRequest): void {
    this.onClose = request.onClose;
    this.place();
    if (this.shown?.key === request.key) {
      void this.shown.revalidate();
      return;
    }
    this.shown = null;
    this.steps = null;
    // Another pull request's files: what narrowed the last one's tree would only hide them.
    this.fileFilter = emptyFilter();
    const run = ++this.generation;
    const live = () => run === this.generation;

    const close = el("button", {
      type: "button",
      class: "tool icon-only close",
      "aria-label": "Close",
      "data-tip": this.host.dataset.mode === "docked" ? "Close, and show GitHub's diff again" : "Close",
    });
    close.append(icon("cross"));
    close.addEventListener("click", () => this.dismiss());
    const title = el("h2", { id: "versions-title" });
    title.append(icon("compare"), "Versions", el("span", { class: "visually-hidden" }, ` of #${request.number}`));
    const controls = el("div", { class: "controls" });
    const options = el("div", { class: "options" });
    const bar = el("div", { class: "vbar" });
    bar.append(title, controls, options);
    const summary = el("p", { class: "summary", "aria-live": "polite" });
    const legend = el("p", { class: "legend" });
    const meta = el("div", { class: "meta" });
    meta.append(summary, legend);
    const error = el("p", { class: "error", role: "alert" });
    const notice = el("p", { class: "notice", role: "status" });
    const header = el("header");
    header.append(bar, meta, error, notice);
    // Docked, the header sticks while the page scrolls the diff, and the tree and the files' headers stick below it.
    // It wraps to more lines on a narrow window, so its height is measured.
    const headerSize = new ResizeObserver(() => {
      if (!header.isConnected) {
        headerSize.disconnect();
        return;
      }
      this.host.style.setProperty("--vd-header-height", `${header.offsetHeight}px`);
    });
    headerSize.observe(header);
    const files = el("nav", { class: "files", "aria-label": "Files" });
    const main = el("main");
    main.append(el("p", { class: "message", role: "status" }, "Loading versions…"));
    const body = el("div", { class: "body" });
    const resizer = el("div", {
      class: "resizer",
      role: "separator",
      tabindex: "0",
      "aria-orientation": "vertical",
      "aria-label": "File tree width",
      "aria-valuemin": String(MIN_TREE_WIDTH),
      "data-tip": "Drag to resize the file tree, or use the arrow keys. Double-click for the usual width.",
    });
    body.append(files, resizer, main);
    let treeWidth = TREE_WIDTH;
    /** Gives the tree a width within its limits, and remembers it when the viewer is done picking it. */
    const resize = (width: number, save: boolean) => {
      // Before the view is laid out it has no width to share yet.
      treeWidth = clampTreeWidth(width, body.clientWidth > 0 ? body.clientWidth : Infinity);
      body.style.setProperty("--tree-width", `${treeWidth}px`);
      resizer.setAttribute("aria-valuenow", String(treeWidth));
      if (save) request.saveTreeWidth?.(treeWidth);
    };
    resize(TREE_WIDTH, false);
    resizer.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      resizer.setPointerCapture(event.pointerId);
      const from = event.clientX;
      const start = treeWidth;
      body.classList.add("resizing");
      const move = (moved: PointerEvent) => resize(start + moved.clientX - from, false);
      resizer.addEventListener("pointermove", move);
      resizer.addEventListener(
        "lostpointercapture",
        () => {
          resizer.removeEventListener("pointermove", move);
          body.classList.remove("resizing");
          resize(treeWidth, true);
        },
        { once: true },
      );
    });
    resizer.addEventListener("keydown", (event) => {
      const width = treeWidthForKey(event.key, treeWidth, body.clientWidth);
      if (width === null) return;
      event.preventDefault();
      resize(width, true);
    });
    resizer.addEventListener("dblclick", () => resize(TREE_WIDTH, true));
    this.surface.replaceChildren(header, body);

    let history: VersionHistory | null = null;
    let picker: {
      from: Picker;
      to: Picker;
      link: HTMLAnchorElement;
      refresh: () => void;
      placeReviewers: (versions: Version[]) => void;
    } | null = null;
    /** The compared commits and the bases each was diffed against, so a refresh that changes neither keeps the diff. */
    let compared = "";
    /** The patches on screen, so a refresh whose bases moved only redraws when what the versions change differs. */
    let onScreen: {
      oids: string;
      before: VersionPatch | null;
      after: VersionPatch;
      reveal: Reveal;
      place: PlaceThreads;
      compared: Compared;
      marks: () => void;
    } | null = null;
    this.unwatch?.();
    this.unwatch = request.viewed?.watch(() => {
      if (live()) onScreen?.marks();
    });
    /** The pull request's review threads and pending review, once fetched, and whether the viewer wants them shown. */
    let discussion: ReviewDiscussion | null = null;
    let threadsShown = true;
    /** Whether the diff shows side by side. */
    let split = false;
    const placeAll = () => {
      if (onScreen) onScreen.place(threadsShown ? (discussion?.threads ?? []) : [], onScreen.compared);
    };
    const loadThreads = async () => {
      if (!request.threads) return;
      try {
        const fresh = await request.threads();
        if (!live()) return;
        discussion = fresh;
        placeAll();
        void loadProgress();
      } catch (failure) {
        if (live()) notice.textContent = `Could not load the comments: ${failure instanceof Error ? failure.message : "GitHub didn't answer."}`;
      }
    };
    /** What tells whether each thread's code changed since: the head, and each commented version's diff to it. */
    let basis: ProgressBasis | null = null;
    /**
     * Diffs every version an open thread was started on with the head, so each thread can say whether its lines
     * changed since. Until a diff arrives, or where one fails, GitHub's outdated flag says it.
     */
    const loadProgress = async () => {
      const known = history;
      const threads = discussion;
      const head = known?.versions.find((version) => version.oid === threads?.head);
      if (!known || !threads || !head) return;
      const sinceVersion = new Map<string, readonly FileInterdiff[]>();
      basis = { head: head.oid, sinceVersion };
      const started = new Set(threads.threads.filter((thread) => !thread.resolved).flatMap((thread) => thread.comments[0]?.originalCommit ?? []));
      const commented = known.versions.filter((version) => version !== head && started.has(version.oid));
      if (commented.length === 0) return;
      try {
        const after = await request.patch(known, head);
        await Promise.all(
          commented.map(async (version) => {
            const before = await request.patch(known, version);
            sinceVersion.set(version.oid, interdiff(before.files, after.files, { sameBase: before.mergeBase === after.mergeBase }));
          }),
        );
      } catch {
        // A version whose patch can't be had keeps the outdated flag's word.
      }
      if (live() && discussion === threads) placeAll();
    };
    const progressOf = (thread: ReviewThread) => {
      const progress = basis ? threadProgress(thread, discussion?.author ?? null, basis) : null;
      if (!progress) return null;
      const viewer = request.viewer?.() ?? null;
      return { progress, yours: viewer !== null && thread.comments[0]?.author === viewer };
    };
    /** Whether a comment or reply box holds text, which a redraw of the diff would throw away. */
    const drafting = () => [...main.querySelectorAll("textarea")].some((box) => box.value.trim() !== "");
    /** Whether a refresh found newer changes while the viewer was writing, and waits to show them. */
    let held = false;
    const release = () => {
      if (!held || drafting()) return;
      held = false;
      void compare(true);
    };
    const post = async (action: ReviewAction) => {
      if (!request.post) return;
      await request.post(action);
      // The threads come again once the box that posted has let go of its text.
      void loadThreads().then(release);
    };
    const threadActions = (thread: ReviewThread): ThreadActions | undefined => {
      const [first] = thread.comments;
      if (!request.post || !first) return undefined;
      return {
        replyLabel: discussion?.pending ? "Add review comment" : "Reply",
        closed: release,
        reply: async (text) => post({ kind: "reply", threadId: thread.id, commentId: first.id, body: text }),
        setResolved: async (resolved) => post({ kind: "resolve", threadId: thread.id, resolved }),
      };
    };
    /** A range to show and a line to scroll to, waiting for the versions or for the range's diff. */
    let pending: { range: SavedRange; line?: CommentLine; oids?: string } | null = null;
    let shown = 0;
    let tracking: AbortController | undefined;

    const reveal = (show: Reveal, line: CommentLine) => {
      const found = show(line);
      notice.textContent = revealNotice(found, line.path);
    };

    /** @param quiet Whether to keep the diff on screen while the same versions are compared again. */
    const compare = async (quiet: boolean) => {
      if (!history || !picker) return;
      // A refresh the viewer didn't ask for waits while a box holds text, which a redraw of the diff would lose.
      if (quiet && drafting()) {
        held = true;
        notice.textContent = "Newer changes arrived. They'll show once your comment is posted or cancelled.";
        return;
      }
      const fromNumber = Number(picker.from.value);
      const older = fromNumber === 0 ? null : history.versions[fromNumber - 1];
      const newer = history.versions[Number(picker.to.value) - 1];
      if (older === undefined || !newer) return;
      const showing = ++shown;
      const versions = history;
      const oids = `${older?.oid ?? BASE}|${newer.oid}`;
      request.onShow?.(older, newer);
      const kept = quiet && onScreen?.oids === oids ? onScreen : null;
      picker.link.href = `${request.repoUrl}/compare/${older?.oid ?? versions.baseRefOid}...${newer.oid}`;
      picker.link.dataset.tip = older
        ? "GitHub's plain compare of the two heads, including everything the base branch gained in between"
        : "GitHub's compare of the version with the base branch's current head";
      picker.refresh();
      if (!kept) {
        onScreen = null;
        this.steps = null;
        tracking?.abort();
        error.textContent = "";
        notice.textContent = "";
        summary.textContent = "";
        legend.replaceChildren();
        files.replaceChildren();
        const loading = older ? `Comparing v${older.number} with v${newer.number}…` : `Loading v${newer.number}…`;
        main.replaceChildren(el("p", { class: "message", role: "status" }, loading));
      }
      try {
        const [before, after] = await Promise.all([older ? request.patch(versions, older) : null, request.patch(versions, newer)]);
        if (!live() || showing !== shown) return;
        const same = kept && (before && kept.before ? samePatch(before, kept.before) : before === kept.before) && samePatch(after, kept.after);
        if (!same && kept && drafting()) {
          held = true;
          notice.textContent = "Newer changes arrived. They'll show once your comment is posted or cancelled.";
          return;
        }
        // Only now does the screen show this comparison, so a held refresh asks again.
        compared = comparedKey(versions, older, newer);
        if (!same) {
          if (kept) notice.textContent = "";
          tracking?.abort();
          tracking = new AbortController();
          error.textContent = "";
          summary.textContent = "";
          legend.replaceChildren();
          files.replaceChildren();
          // Both versions on the same base: their code can be rebuilt and diffed as GitHub's diff of the two would.
          const diff = before ? interdiff(before.files, after.files, { sameBase: before.mergeBase === after.mergeBase }) : versionDiff(after.files);
          // New comments go on the head's lines as GitHub's diff has them, which only the pull request's own base gives.
          const commentable = Boolean(request.post) && newer.current && after.base === versions.baseRefOid;
          const review: ReviewHooks = {
            threadActions,
            pullAuthor: () => discussion?.author ?? null,
            progress: progressOf,
            show: (target) => this.goTo(target.range, target.line),
            comment: commentable ? { mode: () => postingMode(discussion?.pending ?? null), post, released: release } : null,
          };
          // GitHub keeps one Viewed mark per file, for the current version only.
          const viewed = newer.current ? (request.viewed ?? null) : null;
          const show = renderResult({ main, review, summary, legend, files, viewed, filter: this.fileFilter, signal: tracking.signal }, diff, {
            split,
            older,
            newer,
            before,
            after,
            history: versions,
            repoUrl: request.repoUrl,
          });
          const shownVersions = { older: older?.oid ?? null, newer: newer.oid, newerIsHead: newer.current };
          onScreen = { oids, before, after, reveal: show.reveal, place: show.place, compared: shownVersions, marks: show.marks };
          this.steps = viewed ? show.steps : () => (newer.current ? "unknown" : "not-head");
          placeAll();
        }
        if (pending?.line && pending.oids === oids && onScreen) {
          reveal(onScreen.reveal, pending.line);
          pending = null;
        }
      } catch (failure) {
        if (!live() || showing !== shown) return;
        const message = failure instanceof Error ? failure.message : "Could not compare the versions.";
        if (kept) {
          error.textContent = `Could not refresh the comparison: ${message}`;
          return;
        }
        main.replaceChildren();
        error.textContent = message;
      }
    };

    /** Shows the range a target names, then the line once its diff is on screen. */
    const aim = () => {
      if (!history || !picker || !pending) return;
      const range = restoreRange(history.versions, pending.range);
      if (!range) return;
      fillVersions(picker.from, history.versions, range.from, Date.now(), true);
      fillVersions(picker.to, history.versions, range.to, Date.now());
      const remembered = rangeToSave(history.versions, range.from, range.to, Date.now());
      if (remembered) request.saveRange?.(remembered);
      const older = range.from === 0 ? null : (history.versions[range.from - 1] ?? null);
      const newer = history.versions[range.to - 1];
      if (!newer) return;
      pending.oids = `${older?.oid ?? BASE}|${newer.oid}`;
      if (!pending.line) pending = null;
      const current = onScreen;
      if (pending && current !== null && current.oids === pending.oids && compared === comparedKey(history, older, newer)) {
        if (pending.line) reveal(current.reveal, pending.line);
        pending = null;
        return;
      }
      void compare(false);
    };
    this.target = (range, line) => {
      pending = { range, ...(line && { line }) };
      aim();
    };

    const onlyOne = () => {
      picker = null;
      controls.replaceChildren();
      options.replaceChildren(close);
      main.replaceChildren(
        el("p", { class: "message" }, "This pull request has only one known version. Versions come from force pushes and reviews."),
      );
    };

    /** Shows a history: the first one at the range the viewer last compared, a later one at the range on screen. */
    const present = (next: VersionHistory, saved: SavedRange | null) => {
      const previous = history;
      history = next;
      // The threads may have come first; their progress needs the versions.
      if (discussion && previous?.versions.at(-1)?.oid !== next.versions.at(-1)?.oid) void loadProgress();
      const range =
        (previous && picker && carryRange(previous.versions, next.versions, Number(picker.from.value), Number(picker.to.value))) ??
        restoreRange(next.versions, pending?.range ?? saved);
      if (!range) {
        onlyOne();
        return;
      }
      const now = Date.now();
      if (picker) {
        fillVersions(picker.from, next.versions, range.from, now, true);
        fillVersions(picker.to, next.versions, range.to, now);
        picker.placeReviewers(next.versions);
        picker.refresh();
      } else {
        const changed = () => {
          refresh();
          picked();
        };
        const from = versionPicker("From", changed, now);
        const to = versionPicker("To", changed, now);
        fillVersions(from, next.versions, range.from, now, true);
        fillVersions(to, next.versions, range.to, now);
        const link = el("a", { class: "tool icon-only", target: "_blank", rel: "noopener", "aria-label": "GitHub's compare" });
        link.append(icon("external"));
        const timeline = el("ol", { class: "timeline", "aria-hidden": "true" });
        let focus: string | null = null;
        const picked = () => {
          if (!history) return;
          const remembered = rangeToSave(history.versions, Number(from.value), Number(to.value), Date.now());
          if (remembered) request.saveRange?.(remembered);
          void compare(false);
        };
        const refresh = () => {
          if (!history) return;
          const limits = { from: Number(from.value), to: Number(to.value) };
          // The strip is drawn anew, so a tooltip shown for one of its bars would outlive the bar.
          this.tooltip.hide();
          showUnseen(unseen, focus, history.versions, limits);
          from.disable((value) => outOfOrder("from", Number(value), limits));
          to.disable((value) => outOfOrder("to", Number(value), limits));
          renderTimeline(timeline, history.versions, limits, focus, Date.now(), (version, newer) => {
            const moved = pickOnTimeline({ from: Number(from.value), to: Number(to.value) }, version, newer);
            if (!moved) return;
            from.value = String(moved.from);
            to.value = String(moved.to);
            changed();
          });
        };
        const wrap = switchTool("Wrap lines", "Wrap", "wrap", false, (on) => {
          main.classList.toggle("wrap", on);
          return true;
        });
        const comments = switchTool("Comments", "Comments", "comment", threadsShown, (on) => {
          threadsShown = on;
          main.classList.toggle("hide-threads", !threadsShown);
          files.classList.toggle("hide-threads", !threadsShown);
          placeAll();
          return true;
        });
        const sideBySide = switchTool("Split view", "Split", "columns", split, (on) => {
          // Redrawing the diff in the other layout would throw away what's being written.
          if (drafting()) {
            notice.textContent = "Post or cancel your comment before switching the layout.";
            return false;
          }
          split = on;
          main.classList.toggle("split", split);
          request.saveSplitView?.(split);
          void compare(false);
          return true;
        });
        const reviewers = new Picker(
          "Reviews",
          (login) => {
            focus = login || null;
            refresh();
          },
          (option) => reviewerButton(option?.value ?? "", history?.versions ?? []),
        );
        reviewers.element.classList.add("reviewer-pick");
        // Following a reviewer whose verdict the pull request has moved past offers the range they haven't seen.
        const unseen = el("button", { type: "button", class: "tool unseen", hidden: "" });
        unseen.append(icon("compare"), el("span", { class: "unseen-text" }));
        unseen.addEventListener("click", () => {
          if (!unseen.dataset.from || !unseen.dataset.to) return;
          from.value = unseen.dataset.from;
          to.value = unseen.dataset.to;
          changed();
        });
        const placeReviewers = (versions: Version[]) => {
          if (versionReviewers(versions).every((reviewer) => reviewer.login !== focus)) focus = null;
          const choices = reviewerOptions(versions);
          reviewers.setOptions(choices, focus ?? "");
          controls.replaceChildren(from.element, timeline, to.element, ...(choices.length > 1 ? [reviewers.element, unseen] : []));
        };
        placeReviewers(next.versions);
        options.replaceChildren(sideBySide, comments, wrap, link, close);
        picker = { from, to, link, refresh, placeReviewers };
        refresh();
      }
      if (pending && !previous) {
        aim();
        return;
      }
      const older = range.from === 0 ? null : next.versions[range.from - 1];
      const newer = next.versions[range.to - 1];
      if (older !== undefined && newer && comparedKey(next, older, newer) !== compared) void compare(true);
    };

    const start = async () => {
      const [cached, saved, sideBySide, width] = await Promise.all([
        request.cachedVersions?.() ?? null,
        request.savedRange?.() ?? null,
        request.splitView?.() ?? false,
        request.treeWidth?.() ?? null,
      ]);
      if (!live()) return;
      split = sideBySide;
      if (width !== null) resize(width, false);
      if (cached) present(cached, saved);
      const revalidate = async () => {
        void loadThreads();
        try {
          const fresh = await request.versions();
          if (live()) present(fresh, saved);
        } catch (failure) {
          if (!live()) return;
          const message = failure instanceof Error ? failure.message : "Could not load the versions.";
          if (history) {
            error.textContent = `Could not refresh the versions: ${message}`;
          } else {
            main.replaceChildren();
            error.textContent = message;
          }
        }
      };
      this.shown = { key: request.key, revalidate };
      await revalidate();
    };
    void start();
  }

}

/**
 * @param found Where scrolling to a commented line got.
 * @param path The commented file.
 * @returns What to tell the viewer when it didn't get to the line.
 */
function revealNotice(found: Revealed, path: string): string {
  switch (found) {
    case "line": {
      return "";
    }
    case "unchanged": {
      return `${path} makes the same change in both versions, so the commented line isn't in this diff.`;
    }
    case "file": {
      return `The commented line is in a part of ${path} this diff doesn't show.`;
    }
    case "missing": {
      return `${path} isn't in this diff.`;
    }
  }
}

/**
 * @param history The versions.
 * @param older The older compared version.
 * @param newer The newer compared version.
 * @returns What decides the comparison: both commits and the bases each is diffed against.
 */
function comparedKey(history: VersionHistory, older: Version | null, newer: Version): string {
  return [older, newer].map((version) => (version ? `${version.oid}:${baseCandidates(history, version).join(",")}` : BASE)).join("|");
}

/** The most faces a version's slot shows; its tooltip names the rest. */
const MAX_FACES = 3;
/** The width the timeline fits into. */
const TIMELINE_WIDTH = 200;

/**
 * Draws the versions as a strip from the base branch to the current head, the compared range filled in. A version
 * someone reviewed gets a wider slot with their faces, each with their verdict on it, so the versions worth
 * comparing stand out from the many nobody reviewed.
 * @param list The strip to fill.
 * @param versions Oldest first.
 * @param range The compared range, 0 for the base branch.
 * @param focus The one reviewer to follow, or null for everyone.
 * @param now The current time.
 * @param pick Called with the version clicked, and whether Shift asked for the newer side.
 */
function renderTimeline(
  list: HTMLElement,
  versions: Version[],
  range: { from: number; to: number },
  focus: string | null,
  now: number,
  pick: (version: number, newer: boolean) => void,
): void {
  const entries = [
    { number: 0, tip: "Base: the newer version's own changes", version: null as Version | null, reviews: [] as ReturnType<typeof reviewsShown> },
    ...versions.map((version) => ({ number: version.number, tip: describeVersion(version, now), version, reviews: reviewsShown(version, focus) })),
  ];
  const reviewed = entries.filter((entry) => entry.reviews.length > 0);
  const room = TIMELINE_WIDTH - reviewed.reduce((width, entry) => width + slotWidth(entry.reviews.length) + 2, 0);
  const plain = Math.max(entries.length - reviewed.length, 1);
  const tick = Math.floor(room / plain) - 2;
  list.style.setProperty("--tick", `${Math.max(2, Math.min(10, tick))}px`);
  list.replaceChildren(
    ...entries.map(({ number, tip, version, reviews }) => {
      const classes = [number === 0 ? "base" : ""];
      if (number === range.from || number === range.to) classes.push("end");
      else if (number > range.from && number < range.to) classes.push("in");
      if (version?.viewerLatestReview) classes.push("review");
      if (reviews.length > 0) classes.push("reviewed");
      const item = el("li", { class: classes.filter(Boolean).join(" ") });
      const said = reviews.map((review) => saidOf(review)).join(", ");
      const button = el("button", { type: "button", tabindex: "-1", "data-tip": said ? `${tip}. ${said}` : tip });
      if (reviews.length > 0) {
        item.style.setProperty("--faces", String(Math.min(reviews.length, MAX_FACES)));
        for (const review of reviews.slice(0, MAX_FACES)) button.append(verdictFace(review));
      }
      button.addEventListener("click", (event) => pick(number, event.shiftKey));
      item.append(button);
      return item;
    }),
  );
}

/**
 * @param review A reviewer's verdict on a version.
 * @returns What they said, for a tooltip, e.g. "mona approved, since dismissed".
 */
function saidOf(review: VersionReview): string {
  const said = `${review.login} ${VERDICT_LOOK[review.verdict].said}`;
  return review.dismissed && review.verdict !== "dismissed" ? `${said}, since dismissed` : said;
}

/**
 * @param faces How many reviewers a version's slot shows.
 * @returns The slot's width in pixels, its faces overlapping.
 */
function slotWidth(faces: number): number {
  return 22 + (Math.min(faces, MAX_FACES) - 1) * 10;
}

/**
 * A toolbar switch, for a setting of the view.
 * @param label Its name, for screen readers and the tooltip.
 * @param text The word it shows.
 * @param glyph Its icon.
 * @param on Whether it starts on.
 * @param toggle Applies the new state, and says whether it took.
 * @returns The switch.
 */
function switchTool(label: string, text: string, glyph: Parameters<typeof icon>[0], on: boolean, toggle: (on: boolean) => boolean): HTMLButtonElement {
  const button = el("button", { type: "button", class: "tool", role: "switch", "aria-checked": String(on), "aria-label": label, "data-tip": label });
  button.append(icon(glyph), el("span", { "aria-hidden": "true" }, text));
  button.addEventListener("click", () => {
    const next = button.getAttribute("aria-checked") !== "true";
    if (toggle(next)) button.setAttribute("aria-checked", String(next));
  });
  return button;
}

/**
 * A version picker: the button names the picked version in a few words, the list shows each version with its
 * commit, who pushed it, its age, and its reviewers with their verdicts.
 * @param name What it picks, "From" or "To".
 * @param onChange Called once the viewer picked another version.
 * @param now The current time.
 * @returns The picker; fillVersions gives it its versions.
 */
function versionPicker(name: string, onChange: () => void, now: number): Picker {
  return new Picker(name, onChange, (option) => {
    const short = shortVersion(option ? versionsOf.get(option) : undefined, now);
    const words: Node[] = [el("span", { class: "pick-text" }, short.name)];
    if (short.tag) words.push(document.createTextNode(" "), el("span", { class: short.review ? "pick-tag review" : "pick-tag" }, short.tag));
    return words;
  });
}

/** The version behind each of a version picker's options; the base branch's option has none. */
const versionsOf = new WeakMap<PickerOption, Version>();

/**
 * @param picker The picker to fill.
 * @param versions Oldest first.
 * @param selected The version to select, 0 for the base branch.
 * @param now The current time.
 * @param base Whether to offer the base branch, last, which shows the newer version's own changes.
 */
function fillVersions(picker: Picker, versions: Version[], selected: number, now: number, base = false): void {
  const options: PickerOption[] = versions.toReversed().map((version) => {
    const option: PickerOption = { value: String(version.number), label: describeVersion(version, now), content: () => versionChoice(version, now) };
    versionsOf.set(option, version);
    return option;
  });
  if (base) {
    options.push({
      value: "0",
      label: "Base · the base branch, for the version's own changes",
      content: () => {
        const main = el("span", { class: "choice-main" });
        main.append(el("strong", {}, "Base"));
        return [main, el("span", { class: "choice-sub" }, "The base branch: the newer version's own changes")];
      },
    });
  }
  picker.setOptions(options, String(selected));
}

/**
 * @param version The version.
 * @param now The current time.
 * @returns How the list shows it: number and tags, its reviewers with their verdicts and its age, then commit and pusher.
 */
function versionChoice(version: Version, now: number): Node[] {
  const main = el("span", { class: "choice-main" });
  main.append(el("strong", {}, `v${version.number}`));
  if (version.current) main.append(el("span", { class: "choice-tag current" }, "current"));
  if (version.viewerLatestReview) main.append(el("span", { class: "choice-tag review" }, "your review"));
  const age = formatAge(version.at, now);
  const side = el("span", { class: "choice-side" });
  const faces = (version.reviews ?? []).slice(0, MAX_FACES);
  for (const review of faces) side.append(verdictFace(review));
  side.append(el("time", { datetime: version.at }, age.short));
  const sub = el("span", { class: "choice-sub" });
  sub.append(el("code", {}, version.oid.slice(0, 7)), version.pushedBy ? ` · force-pushed by ${version.pushedBy}` : "");
  return [main, side, sub];
}

/**
 * @param versions Oldest first.
 * @returns The reviewer picker's choices: everyone, then each reviewer with their verdicts version by version.
 */
function reviewerOptions(versions: Version[]): PickerOption[] {
  const everyone: PickerOption = {
    value: "",
    label: "Everyone's reviews",
    content: () => {
      const main = el("span", { class: "choice-main" });
      main.append(icon("people"), el("strong", {}, "Everyone"));
      return [main, el("span", { class: "choice-sub" }, "Every review on the timeline")];
    },
  };
  const reviewers = versionReviewers(versions).map((reviewer): PickerOption => {
    const path = reviewPath(versions, reviewer.login);
    const said = path.map(({ version, review }) => `v${version}: ${saidOf(review)}`).join(", ");
    return {
      value: reviewer.login,
      label: `${reviewer.login}. ${said}`,
      content: () => {
        const main = el("span", { class: "choice-main" });
        main.append(verdictFace({ login: reviewer.login, avatarUrl: reviewer.avatarUrl, verdict: "commented" }, false), el("strong", {}, reviewer.login));
        const trail = el("span", { class: "choice-sub trail" });
        for (const { version, review } of path) trail.append(trailStep(version, review));
        return [main, trail];
      },
    };
  });
  return [everyone, ...reviewers];
}

/**
 * @param version The version reviewed.
 * @param review The reviewer's verdict on it.
 * @returns One step of a reviewer's path: the version and the verdict's icon, greyed when since dismissed.
 */
function trailStep(version: number, review: VersionReview): HTMLElement {
  const step = el("span", { class: review.dismissed ? "step dismissed" : "step" });
  const look = VERDICT_LOOK[review.verdict];
  const glyph = el("span", { class: "verdict-inline", "data-tone": look.tone });
  glyph.append(icon(look.glyph));
  step.append(`v${version}`, glyph);
  return step;
}

/**
 * Offers the range a followed reviewer hasn't seen: from the version of their standing approval or change request to
 * the head, unless that is the range on screen already.
 * @param button The button.
 * @param login The reviewer followed, or null for everyone.
 * @param versions Oldest first.
 * @param range The range on screen.
 */
function showUnseen(button: HTMLButtonElement, login: string | null, versions: Version[], range: { from: number; to: number }): void {
  const standing = login ? standingVerdict(versions, login) : null;
  const unseen = unseenRange(standing);
  button.hidden = !unseen || (unseen.from === range.from && unseen.to === range.to);
  if (!unseen || !standing || button.hidden) return;
  button.dataset.from = String(unseen.from);
  button.dataset.to = String(unseen.to);
  const said = standing.verdict === "approved" ? "approval" : "change request";
  button.dataset.tip = `Compare v${unseen.from}, where ${login} gave their ${said}, with v${unseen.to}: what they haven't seen since.`;
  const text = button.querySelector(".unseen-text");
  if (text) text.textContent = `What ${login} hasn't seen`;
}

/**
 * @param login The reviewer followed, or "" for everyone.
 * @param versions Oldest first.
 * @returns What the reviewer picker's button shows.
 */
function reviewerButton(login: string, versions: Version[]): Node[] {
  const reviewer = versionReviewers(versions).find((entry) => entry.login === login);
  if (!reviewer) return [el("span", { class: "pick-text" }, "Everyone")];
  return [verdictFace({ login: reviewer.login, avatarUrl: reviewer.avatarUrl, verdict: "commented" }, false), el("span", { class: "pick-text" }, reviewer.login)];
}


/**
 * @param version The version.
 * @param now The current time.
 * @returns A one-line description, like "v3 · 1a2b3c4 · force-pushed by ana 2h ago · current".
 */
function describeVersion(version: Version, now: number): string {
  const parts = [`v${version.number}`, version.oid.slice(0, 7)];
  const age = formatAge(version.at, now).spoken;
  parts.push(version.pushedBy ? `force-pushed by ${version.pushedBy} ${age}` : age);
  if (version.viewerLatestReview) parts.push("your last review");
  else if (version.reviewedBy.length > 0) parts.push(`reviewed by ${version.reviewedBy.join(", ")}`);
  if (version.current) parts.push("current");
  return parts.join(" · ");
}

interface Context {
  /** Whether the diff shows side by side, the older side on the left. */
  split: boolean;
  /** The older version, or null when the newer one shows against the base branch. */
  older: Version | null;
  newer: Version;
  before: VersionPatch | null;
  after: VersionPatch;
  history: VersionHistory;
  repoUrl: string;
}

interface Slots {
  main: HTMLElement;
  review: ReviewHooks;
  summary: HTMLElement;
  legend: HTMLElement;
  /** The file tree beside the diff. */
  files: HTMLElement;
  /** The viewer's Viewed marks, or null when the diff doesn't end at the current version. */
  viewed: ViewedMarks | null;
  /** The file tree's filter, which the tree changes as the viewer narrows it. */
  filter: FileFilter;
  /** Aborts when another range replaces this result. */
  signal: AbortSignal;
}

/**
 * @param slots Where the result goes.
 * @param files The compared files.
 * @param context The versions compared.
 * @returns Functions that scroll to a commented line and mark it, that put the review threads at their lines, that
 *   show the Viewed marks as they are now, and that give F and ⇧F their files.
 */
function renderResult(
  { main, review, summary, legend, files: nav, viewed, filter, signal }: Slots,
  files: FileInterdiff[],
  context: Context,
): { reveal: Reveal; place: PlaceThreads; marks: () => void; steps: () => FileSteps | NoFileSteps } {
  const { older, newer } = context;
  // Past GitHub's file limit, a file only one version lists may just be cut off from the other's list.
  const truncated = Boolean(context.before?.truncated) || context.after.truncated;
  const shown = truncated && older ? files.filter((file) => file.change !== "added" && file.change !== "dropped") : files;
  const differing = shown.filter((file) => file.change !== "unchanged" && file.change !== "opaque");
  const opaque = shown.filter((file) => file.change === "opaque");
  const unchanged = shown.filter((file) => file.change === "unchanged");
  if (older) {
    const headline = differing.length === 0 ? "No differences." : `${differing.length} of ${shown.length} files differ.`;
    const uncompared = opaque.length === 0 ? "" : ` ${opaque.length} can't be compared.`;
    summary.replaceChildren(
      el("strong", {}, `${headline}${uncompared}`),
      ` Shows the pull request's own changes, and how they differ between v${older.number} and v${newer.number}, ignoring what the base branch gained.`,
    );
  } else {
    summary.replaceChildren(
      el("strong", {}, `${shown.length} ${shown.length === 1 ? "file" : "files"} changed.`),
      ` Shows the pull request's changes as v${newer.number} made them, against the base branch it was made on.`,
    );
  }
  if (older && differing.length > 0) {
    const marks = el("span");
    marks.append(
      el("kbd", {}, "+"),
      " ",
      el("kbd", {}, "−"),
      " beside the code: what the pull request does to the line",
    );
    legend.replaceChildren(legendEntry("new", `Only in v${newer.number}`), legendEntry("gone", `Only in v${older.number}`), marks);
  }

  const content: Node[] = [];
  if (truncated) {
    content.push(
      el(
        "p",
        { class: "hint" },
        older
          ? "GitHub lists at most 300 files per version, so files only one version lists are left out: they may just be past the cut."
          : "GitHub lists at most 300 files per version, so files past the cut are missing.",
      ),
    );
  }
  // On different bases the versions' code can't be rebuilt from one base: their patches are compared line by line.
  if (older && context.before && context.before.mergeBase !== context.after.mergeBase) {
    content.push(
      el(
        "p",
        { class: "hint" },
        `v${older.number} and v${newer.number} are on different bases (the branch was rebased), so their changes are compared patch by patch. What the base branch changed in between is left out, so this won't match GitHub's diff of the two commits.`,
      ),
    );
  }
  const offBase = [context.before, context.after].some((patch) => patch && !patch.onBase) && context.history.baseHeads.length > 0;
  if (offBase) {
    content.push(
      el(
        "p",
        { class: "hint" },
        "One version doesn't descend from any known head of the base branch, so it's diffed against its merge base and may include changes from the base branch.",
      ),
    );
  }
  const tree = buildPathTree([...differing, ...opaque], (file) => file.path);
  const sections = new Map<FileInterdiff, HTMLDetailsElement>();
  const rowAt = new Map<FileInterdiff, (index: number) => HTMLElement | null>();
  for (const file of filesInOrder(tree)) {
    const { section, row } = renderFile(file, context, review.comment ? (index, extend) => beginComment(file, index, extend) : undefined);
    sections.set(file, section);
    rowAt.set(file, row);
    content.push(section);
  }
  const details = el("details", { class: "unchanged" });
  const unchangedItems = new Map<FileInterdiff, HTMLLIElement>();
  // Pushing again resets the marks of files the push didn't change the pull request's work on; one click restores them.
  // GitHub doesn't say which version a mark was set on, so only a range from the viewer's own review vouches for it.
  const markUnchanged =
    viewed && unchanged.length > 0 && older?.viewerLatestReview === true ? el("button", { type: "button", class: "mark-unchanged", hidden: "" }) : null;
  // In the summary under the toolbar, where it's seen first after a push, not below every changed file.
  if (markUnchanged) summary.append(" ", markUnchanged);
  if (unchanged.length > 0) {
    const heading = el("summary", {}, `${unchanged.length} ${unchanged.length === 1 ? "file makes" : "files make"} the same change in both versions`);
    details.append(heading);
    const list = el("ul");
    for (const file of unchanged) {
      const item = el("li", {}, file.oldPath ? `${file.oldPath} → ${file.path}` : file.path);
      unchangedItems.set(file, item);
      list.append(item);
    }
    details.append(list);
    content.push(details);
  }
  main.replaceChildren(...content);
  const isViewed = (path: string) => viewed?.states()?.get(path) === "VIEWED";
  const { rows: treeRows, refilter, clear: clearFilter } =
    sections.size > 0
      ? renderFileTree(nav, tree, sections, main, { filter, isViewed, canHideViewed: () => Boolean(viewed?.states()), signal })
      : { rows: new Map<HTMLDetailsElement, HTMLButtonElement>(), refilter: () => undefined, clear: () => undefined };

  const byPath = new Map([...sections].map(([file, section]) => [file.path, section]));
  /** Each file's Viewed boxes, in its header and in the file tree, with what each one's label names. */
  const boxes = new Map<FileInterdiff, { box: HTMLButtonElement; name: string }[]>();
  /** Files the viewer was taken to, which the marks' first arrival leaves open. */
  const revealed = new Set<HTMLDetailsElement>();
  let folded = false;
  /** Marks a file and folds it, or unmarks it and opens it, as GitHub's own Viewed box does. */
  const setViewed = async (path: string, mark: boolean) => {
    const section = byPath.get(path);
    if (!viewed || !section) return;
    section.open = !mark;
    // Folded above the top, the file's header would leave the screen: it stays where the diff is read.
    const box = viewport(main);
    if (mark && section.getBoundingClientRect().top < box.top) box.scrollBy(section.getBoundingClientRect().top - box.top);
    await viewed.set(path, mark);
  };
  const marks = () => {
    const states = viewed?.states() ?? null;
    for (const [file, fileBoxes] of boxes) {
      const state = states?.get(file.path);
      const section = sections.get(file);
      const row = section && treeRows.get(section);
      if (row) {
        if (state === "VIEWED") row.dataset.viewed = "VIEWED";
        else delete row.dataset.viewed;
      }
      for (const { box, name } of fileBoxes) {
        box.hidden = state === undefined;
        if (!state) continue;
        box.setAttribute("aria-checked", String(state === "VIEWED"));
        box.setAttribute("aria-label", `${name}${state === "DISMISSED" ? ", changed since you viewed it" : ""}`);
        box.dataset.state = state;
        box.dataset.tip = VIEWED_TIP[state];
      }
    }
    // Hiding viewed files hides a file the moment it's marked, as GitHub's filter does.
    refilter();
    // Like GitHub's diff, the view opens with the viewed files folded.
    if (states && !folded) {
      folded = true;
      for (const [file, section] of sections) if (states.get(file.path) === "VIEWED" && !revealed.has(section)) section.open = false;
    }
    if (!markUnchanged) return;
    const reset = states ? viewedBeforeUnchanged(unchanged.map((file) => file.path), states) : [];
    const one = reset.length === 1;
    markUnchanged.hidden = reset.length === 0;
    markUnchanged.textContent = `Mark ${reset.length} unchanged ${one ? "file" : "files"} as viewed again`;
    markUnchanged.dataset.tip = `${one ? "This file was" : `These ${reset.length} files were`} marked as viewed until a push reset ${one ? "its mark" : "their marks"}, and ${one ? "makes" : "make"} the same change in v${newer.number} as in v${older?.number ?? 0}, the version you reviewed`;
  };
  if (viewed) {
    for (const [file, section] of sections) {
      const inHeader = viewedBox(true);
      const inTree = viewedBox(false);
      const both = [inHeader, inTree];
      const toggle = (event: Event) => {
        // Inside the file's header, a click would fold or open the file as well; in the tree, jump to it.
        event.preventDefault();
        event.stopPropagation();
        const state = viewed.states()?.get(file.path);
        if (!state || inHeader.getAttribute("aria-busy") === "true") return;
        for (const box of both) box.setAttribute("aria-busy", "true");
        void setViewed(file.path, state !== "VIEWED").finally(() => {
          for (const box of both) box.removeAttribute("aria-busy");
          marks();
        });
      };
      for (const box of both) box.addEventListener("click", toggle);
      section.querySelector(":scope > summary")?.append(inHeader);
      treeRows.get(section)?.after(inTree);
      boxes.set(file, [
        { box: inHeader, name: "Viewed" },
        { box: inTree, name: `Viewed: ${file.path}` },
      ]);
    }
    markUnchanged?.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const states = viewed.states();
      if (!states) return;
      markUnchanged.disabled = true;
      const reset = viewedBeforeUnchanged(unchanged.map((file) => file.path), states);
      const mark = async () => {
        for (const path of reset) {
          // oxlint-disable-next-line no-await-in-loop -- one mutation at a time, as GitHub asks of API clients
          await viewed.set(path, true);
        }
      };
      void mark().finally(() => {
        markUnchanged.disabled = false;
        marks();
      });
    });
    marks();
  }

  const markRead = async (path: string) => {
    await setViewed(path, true);
    marks();
  };
  const steps = (): FileSteps | NoFileSteps => {
    const states = viewed?.states();
    if (!states) return "unknown";
    const box = viewport(main);
    const line = box.top + FILE_LINE_PX;
    const topOf = (path: string) => byPath.get(path)?.getBoundingClientRect().top ?? 0;
    // The filter's hidden files are out of the way, as they are on GitHub's page.
    const listed = [...byPath].filter(([, section]) => section.hidden !== true).map(([path]) => path);
    const markable = listed.filter((path) => states.has(path));
    const reading = markable.findLast((path) => topOf(path) <= line) ?? markable.find((path) => topOf(path) < box.bottom) ?? null;
    const go = (path: string): number => {
      const section = byPath.get(path);
      if (!section) return 0;
      section.open = true;
      box.scrollBy(section.getBoundingClientRect().top - box.top);
      section.querySelector("summary")?.focus({ preventScroll: true });
      return section.getBoundingClientRect().top;
    };
    return { stops: notViewed(listed, states).map((path) => ({ id: path, top: topOf(path) })), line, reading, go, markViewed: markRead };
  };

  /** Each thread's block, kept across placements so an open box or a thread the viewer opened stays as it is. */
  const blocks = new Map<string, HTMLElement>();
  const place: PlaceThreads = (threads, compared) => {
    // Threads above the line the viewer reads, or was taken to, would push it down: it keeps its place on screen.
    const kept = main.querySelector<HTMLElement>(".line.target") ?? firstVisibleLine(main);
    const keptTop = kept?.getBoundingClientRect().top;
    for (const earlier of main.querySelectorAll(".elsewhere, .other-threads")) earlier.remove();
    for (const row of treeRows.values()) row.querySelector(".comment-count")?.remove();
    const now = Date.now();
    const seen = new Set<string>();
    for (const [file, section] of sections) {
      const { placed, elsewhere } = placeThreads(file, threads, compared);
      const at = rowAt.get(file);
      const here = at ? placed : [];
      for (const { thread, first, last, column: written } of here) {
        // Side by side, a line only one version's code has sits in that version's column, and its thread with it.
        const effect = file.lines[last]?.effect;
        const column = effect === "-" ? "older" : (effect === "+" ? "newer" : written);
        seen.add(thread.id);
        const block = blocks.get(thread.id);
        if (block?.isConnected && holdsText(block)) continue;
        const started = context.history.versions.find((version) => version.oid === thread.comments[0]?.originalCommit);
        const drawn = renderThread(thread, {
          now,
          actions: review.threadActions(thread),
          pullAuthor: review.pullAuthor(),
          version: started ? `v${started.number}` : null,
          progress: review.progress(thread),
        });
        const open = block?.querySelector("details")?.open;
        if (open !== undefined) drawn.open = open;
        if (block?.isConnected) {
          block.replaceChildren(drawn);
          block.className = `thread-row column-${column}`;
          block.toggleAttribute("data-resolved", thread.resolved);
          continue;
        }
        // Unfolding the first line before the last keeps the commented lines together.
        for (let index = first; index < last; index++) at?.(index);
        let anchor: Element | null | undefined = at?.(last);
        if (!anchor) continue;
        while (anchor.nextElementSibling?.matches(".thread-row, .composer-row")) anchor = anchor.nextElementSibling;
        const added = el("div", { class: `thread-row column-${column}`, "data-thread": thread.id });
        added.toggleAttribute("data-resolved", thread.resolved);
        added.append(drawn);
        anchor.after(added);
        blocks.set(thread.id, added);
      }
      if (elsewhere.length > 0) {
        const way = (thread: ReviewThread) => threadElsewhere(context.history.versions, thread, compared, false, now);
        const list = otherThreads(elsewhere, "Written on a version this diff doesn't show, and outdated since", way, review.show);
        section.querySelector(":scope > summary")?.after(list);
      }
      const treeRow = treeRows.get(section);
      const total = placed.length + elsewhere.length;
      if (!treeRow || total === 0) continue;
      const resolved = [...placed.map(({ thread }) => thread), ...elsewhere].filter((thread) => thread.resolved).length;
      const badge = el("span", { class: "comment-count", title: `${resolved} of ${total} ${total === 1 ? "conversation" : "conversations"} resolved` });
      badge.append(icon("comment"), `${resolved}/${total}`);
      const lineCounts = treeRow.querySelector(".counts");
      if (lineCounts) lineCounts.before(badge);
      else treeRow.append(badge);
    }
    // A file that makes the same change in both versions has no diff to put its threads in: they're listed under it.
    let unchangedThreads = 0;
    for (const [file, item] of unchangedItems) {
      const here = threads.filter((thread) => thread.path === file.path || thread.path === file.oldPath);
      if (here.length === 0) continue;
      unchangedThreads += here.length;
      const way = (thread: ReviewThread) => threadElsewhere(context.history.versions, thread, compared, true, now);
      item.append(otherThreads(here, null, way, review.show));
    }
    if (unchangedThreads > 0) {
      details.querySelector(":scope > summary")?.append(el("span", { class: "elsewhere" }, `${unchangedThreads} ${unchangedThreads === 1 ? "comment" : "comments"}`));
    }
    for (const [id, block] of blocks) {
      if (seen.has(id) || holdsText(block)) continue;
      block.remove();
      blocks.delete(id);
    }
    if (kept && keptTop !== undefined && kept.isConnected) viewport(main).scrollBy(kept.getBoundingClientRect().top - keptTop);
  };

  /** The comment being written: its file, the row it was started on and the row it reaches to, and its box. */
  let draft: { file: FileInterdiff; from: number; to: number; block: HTMLElement } | null = null;
  const closeDraft = () => {
    draft?.block.remove();
    draft = null;
    for (const row of main.querySelectorAll(".line.selected")) row.classList.remove("selected");
    review.comment?.released();
  };
  /**
   * Opens a box for a new comment on a row, or, with shift held, stretches the open one to it. A box that holds text
   * is never replaced by another.
   */
  const beginComment = (file: FileInterdiff, index: number, extend: boolean) => {
    const hooks = review.comment;
    const at = rowAt.get(file);
    if (!hooks || !at) return;
    const stretch = extend && draft?.file === file;
    if (!stretch && draft && holdsText(draft.block)) {
      draft.block.querySelector("textarea")?.focus();
      return;
    }
    const from = stretch && draft ? draft.from : index;
    const lines = commentRange(file.lines, from, index, !context.older);
    if (!lines) return;
    const text = draft?.block.querySelector("textarea")?.value ?? "";
    closeDraft();
    const [first, last] = from <= index ? [from, index] : [index, from];
    for (let each = first; each <= last; each++) at(each)?.classList.add("selected");
    const where = lines.startLine === undefined ? `line ${lines.line}` : `lines ${lines.startLine}–${lines.line}`;
    const composer = renderComposer({
      title: `Comment on ${where} of ${file.path}${lines.side === "LEFT" ? ", on the base side" : ""}`,
      mode: hooks.mode(),
      post: async (mode, body) => {
        await hooks.post({ kind: "comment", mode, head: context.newer.oid, path: file.path, body, ...lines });
        closeDraft();
      },
      cancel: closeDraft,
    });
    // A new comment is on the head's lines, the right column, except a base-side line of a version against the base.
    const block = el("div", { class: `composer-row column-${!context.older && lines.side === "LEFT" ? "older" : "newer"}` });
    block.append(composer);
    let anchor: Element | null = at(last);
    if (!anchor) return;
    while (anchor.nextElementSibling?.matches(".thread-row")) anchor = anchor.nextElementSibling;
    anchor.after(block);
    draft = { file, from, to: index, block };
    const box = composer.querySelector("textarea");
    if (!box) return;
    box.value = text;
    dispatchOwn(box, new Event("input"));
    box.focus();
  };

  const reveal: Reveal = (line) => {
    for (const marked of main.querySelectorAll(".line.target")) marked.classList.remove("target");
    const named = (file: FileInterdiff) => file.path === line.path || file.oldPath === line.path;
    if (unchanged.some((file) => named(file))) {
      details.open = true;
      details.scrollIntoView({ block: "start" });
      return "unchanged";
    }
    const file = [...sections.keys()].find((each) => named(each));
    const section = file && sections.get(file);
    if (!file || !section) return "missing";
    // Taken to a file the filter hides, the viewer sees every file again rather than nothing.
    if (section.hidden === true) clearFilter();
    section.open = true;
    revealed.add(section);
    // A comment names its lines as the version it was written on numbers them, which the lines keep as their origin.
    const at = (number: number) =>
      file.lines.findIndex((each) => (line.side === "LEFT" ? each.origin?.left : each.origin?.right) === number);
    const last = at(line.line);
    if (last < 0) {
      section.scrollIntoView({ block: "start" });
      return "file";
    }
    const first = line.startLine === undefined ? last : at(line.startLine);
    const marked: HTMLElement[] = [];
    for (let index = first < 0 ? last : first; index <= last; index++) {
      const row = rowAt.get(file)?.(index);
      if (row) marked.push(row);
    }
    for (const row of marked) row.classList.add("target");
    marked.at(-1)?.scrollIntoView({ block: "center" });
    return marked.length > 0 ? "line" : "file";
  };
  return { reveal, place, marks, steps };
}

/** What a file's Viewed box says on hover, for each mark. */
const VIEWED_TIP: Record<ViewedState, string> = {
  VIEWED: "Viewed. Click to mark as not viewed.",
  UNVIEWED: "Not viewed. Click to mark as viewed.",
  DISMISSED: "Changed since you viewed it. Click to mark as viewed.",
};

/** How far below the top of the diff a file's header counts as the one being read, in pixels. */
const FILE_LINE_PX = 8;

/**
 * @param labelled Whether the box says "Viewed" beside it, as in a file's header; the file tree's has only the box.
 * @returns A Viewed box, hidden until the file's mark is known.
 */
function viewedBox(labelled: boolean): HTMLButtonElement {
  const box = el("button", { type: "button", class: labelled ? "viewed-box" : "viewed-box in-tree", role: "checkbox", "aria-checked": "false", hidden: "" });
  const tick = el("span", { class: "tick", "aria-hidden": "true" });
  tick.append(icon("check"));
  box.append(tick);
  if (labelled) box.append("Viewed");
  return box;
}

/**
 * Lists the compared files by folder beside the diff. A file's row jumps to its diff, and the row of the file in view
 * stays marked while the diff scrolls.
 * @param nav Where the tree goes.
 * @param tree The compared files by folder.
 * @param sections Each file's diff.
 * @param main The diff.
 * @param signal Aborts when another range replaces the diff.
 */
function renderFileTree(
  nav: HTMLElement,
  tree: PathNode<FileInterdiff>[],
  sections: Map<FileInterdiff, HTMLDetailsElement>,
  main: HTMLElement,
  { filter, isViewed, canHideViewed, signal }: TreeFilter,
): { rows: Map<HTMLDetailsElement, HTMLButtonElement>; refilter: () => void; clear: () => void } {
  const rows = new Map<HTMLDetailsElement, HTMLButtonElement>();
  let current: HTMLButtonElement | null = null;
  let picked: HTMLDetailsElement | null = null;
  /** Whether a jump's smooth scroll is still under way, which passes the files between before reaching the picked one. */
  let landing = false;
  const mark = (row: HTMLButtonElement | undefined) => {
    if (!row || row === current) return;
    current?.removeAttribute("aria-current");
    row.setAttribute("aria-current", "location");
    current = row;
    row.scrollIntoView({ block: "nearest" });
  };
  const jump = (section: HTMLDetailsElement) => {
    section.open = true;
    picked = section;
    landing = true;
    const landed = () => {
      landing = false;
    };
    // Docked, the page scrolls the diff; floating, the diff itself. The view may move between the two while it's open.
    for (const scroller of [globalThis, main]) scroller.addEventListener("scrollend", landed, { once: true, signal });
    // A jump to a file already in place doesn't scroll, so nothing would end it.
    setTimeout(landed, JUMP_SETTLE_MS);
    mark(rows.get(section));
    section.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    section.querySelector("summary")?.focus({ preventScroll: true });
  };

  const list = (nodes: PathNode<FileInterdiff>[], depth: number): HTMLUListElement => {
    const ul = el("ul");
    for (const node of nodes) {
      const item = el("li");
      if (node.kind === "folder") {
        item.className = "folder-item";
        const toggle = el("button", { type: "button", class: "folder", "aria-expanded": "true", title: node.path });
        toggle.style.setProperty("--depth", String(depth));
        toggle.append(icon("chevron"), el("span", { class: "name" }, node.name));
        const children = list(node.children, depth + 1);
        let expanded = true;
        toggle.addEventListener("click", () => {
          expanded = !expanded;
          children.hidden = !expanded;
          toggle.setAttribute("aria-expanded", String(expanded));
        });
        item.append(toggle, children);
      } else {
        const section = sections.get(node.item);
        if (!section) continue;
        const row = fileRow(node.item, node.name, depth);
        row.addEventListener("click", () => jump(section));
        rows.set(section, row);
        item.append(row);
      }
      ul.append(item);
    }
    return ul;
  };

  const all = [...sections.keys()];
  const total = el("span", { "aria-live": "polite" });
  const head = el("div", { class: "files-head" });
  head.append(total, counts(all.reduce((sum, file) => sum + file.added, 0), all.reduce((sum, file) => sum + file.removed, 0)));
  const root = list(tree, 0);
  const none = el("p", { class: "no-match", hidden: "" }, "No files match the filter.");
  const refilter = () => {
    let shown = 0;
    for (const [file, section] of sections) {
      const show = showsFile(file.path, filter, isViewed(file.path));
      section.hidden = !show;
      const item = rows.get(section)?.parentElement;
      if (item) item.hidden = !show;
      if (show) shown += 1;
    }
    // Deepest first, so a folder sees whether its subfolders kept any file.
    for (const folder of [...root.querySelectorAll<HTMLLIElement>("li.folder-item")].toReversed()) {
      folder.hidden = !folder.querySelector(":scope > ul > li:not([hidden])");
    }
    total.textContent = shown === all.length ? `${all.length} ${all.length === 1 ? "file" : "files"}` : `${shown} of ${all.length} files`;
    none.hidden = shown > 0;
    menu.mark();
  };
  const menu = filterMenu(all, filter, canHideViewed, refilter, signal);
  const search = el("input", {
    type: "search",
    placeholder: "Filter files…",
    "aria-label": "Filter files",
    autocomplete: "off",
    spellcheck: "false",
  });
  search.value = filter.query;
  search.addEventListener("input", () => {
    filter.query = search.value;
    refilter();
  });
  search.addEventListener("keydown", (event) => {
    // Escape clears the text before it closes the view.
    if (event.key !== "Escape" || search.value === "") return;
    event.preventDefault();
    search.value = "";
    filter.query = "";
    refilter();
  });
  const field = el("label", { class: "search" });
  field.append(icon("search"), search);
  const tools = el("div", { class: "files-filter" });
  tools.append(field, menu.button);
  nav.replaceChildren(tools, head, root, none, menu.list);
  refilter();

  let frame = 0;
  const follow = () => {
    frame = 0;
    const { top, bottom } = viewport(main);
    if (picked && landing) return;
    if (picked) {
      const rect = picked.getBoundingClientRect();
      if (rect.bottom > top && rect.top < bottom) return;
      picked = null;
    }
    let inView: HTMLDetailsElement | undefined;
    for (const section of rows.keys()) {
      if (section.hidden === true) continue;
      inView ??= section;
      if (section.getBoundingClientRect().top > top + 24) break;
      inView = section;
    }
    if (inView) mark(rows.get(inView));
  };
  const onScroll = () => {
    frame ||= requestAnimationFrame(follow);
  };
  // Docked, the page scrolls the diff; floating, the diff itself.
  for (const scroller of [globalThis, main]) scroller.addEventListener("scroll", onScroll, { signal, passive: true });
  signal.addEventListener("abort", () => cancelAnimationFrame(frame));
  follow();
  const clear = () => {
    filter.query = "";
    filter.hiddenExtensions = new Set();
    filter.hideViewed = false;
    search.value = "";
    refilter();
  };
  return { rows, refilter, clear };
}

/** What the file tree's filter needs from the result it narrows. */
interface TreeFilter {
  filter: FileFilter;
  /** Whether the viewer marked a file as viewed. */
  isViewed: (path: string) => boolean;
  /** Whether the Viewed marks are known, without which the menu can't hide the viewed files. */
  canHideViewed: () => boolean;
  signal: AbortSignal;
}

/**
 * The menu beside the file tree's filter, as GitHub's has it: a checkbox for each extension the files have, with how
 * many have it, and one that shows or hides the files marked as viewed. Its choices apply at once and leave it open.
 * @param files The files in the tree.
 * @param filter The filter, which the menu changes.
 * @param canHideViewed Whether the Viewed marks are known.
 * @param changed Applies the filter after a change.
 * @param signal Aborts when another result replaces the tree.
 * @returns The menu's button, its list, and a function that marks the button while the menu hides any file.
 */
function filterMenu(
  files: FileInterdiff[],
  filter: FileFilter,
  canHideViewed: () => boolean,
  changed: () => void,
  signal: AbortSignal,
): { button: HTMLButtonElement; list: HTMLUListElement; mark: () => void } {
  const button = el("button", {
    type: "button",
    class: "filter-button",
    "aria-label": "Filter options",
    "aria-haspopup": "menu",
    "aria-expanded": "false",
    "data-tip": "Filter options",
  });
  button.append(icon("filter"));
  const list = el("ul", { class: "filter-menu", role: "menu", "aria-label": "Filter options", hidden: "" });
  const extensions = extensionCounts(files.map((file) => file.path));

  const choice = (label: string, checked: boolean, toggle: () => void, count?: number): HTMLLIElement => {
    const item = el("li", { role: "menuitemcheckbox", "aria-checked": String(checked), tabindex: "-1" });
    item.append(icon("check", "tick"), el("span", { class: "label" }, label));
    if (count !== undefined) item.append(el("span", { class: "count" }, String(count)));
    item.addEventListener("click", () => {
      toggle();
      item.setAttribute("aria-checked", String(item.getAttribute("aria-checked") !== "true"));
      changed();
    });
    return item;
  };
  const fill = () => {
    const items: HTMLElement[] = [el("li", { class: "heading", role: "presentation" }, "File extensions")];
    for (const { extension, count } of extensions) {
      items.push(
        choice(extension, !filter.hiddenExtensions.has(extension), () => {
          const hidden = new Set(filter.hiddenExtensions);
          if (!hidden.delete(extension)) hidden.add(extension);
          filter.hiddenExtensions = hidden;
        }, count),
      );
    }
    if (canHideViewed()) {
      items.push(
        el("li", { class: "divider", role: "separator" }),
        choice("Viewed files", !filter.hideViewed, () => {
          filter.hideViewed = !filter.hideViewed;
        }),
      );
    }
    list.replaceChildren(...items);
  };
  const options = () => [...list.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')];
  /** Stops the listeners that close the open menu. */
  let opened: AbortController | null = null;
  const close = (refocus: boolean) => {
    if (list.hidden === true) return;
    opened?.abort();
    list.hidden = true;
    button.setAttribute("aria-expanded", "false");
    if (refocus) button.focus();
  };
  const open = () => {
    fill();
    // Fixed, like the version pickers' lists, so the tree's scrolling and its narrow width never cut it off.
    const { left, bottom } = button.getBoundingClientRect();
    list.style.left = `${Math.max(8, left)}px`;
    list.style.top = `${bottom + 4}px`;
    list.hidden = false;
    button.setAttribute("aria-expanded", "true");
    opened = new AbortController();
    const listening = { signal: AbortSignal.any([signal, opened.signal]) };
    // A click anywhere else in the view, or the tree scrolling the button away, closes the menu.
    button.getRootNode().addEventListener(
      "pointerdown",
      (event) => {
        const path = event.composedPath();
        if (!path.includes(list) && !path.includes(button)) close(false);
      },
      listening,
    );
    button.closest("nav")?.addEventListener("scroll", () => close(false), { ...listening, passive: true });
    options()[0]?.focus();
  };
  button.addEventListener("click", () => {
    if (list.hidden === true) open();
    else close(false);
  });
  list.addEventListener("keydown", (event) => {
    const items = options();
    const at = items.indexOf(event.target as HTMLElement);
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      close(event.key === "Escape");
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      items[(at + step + items.length) % items.length]?.focus();
    } else if ((event.key === "Enter" || event.key === " ") && at !== -1) {
      event.preventDefault();
      const item = items[at];
      if (item) press(item);
    }
  });
  // Only a choice the menu shows marks its button: one carried over from other versions may name nothing here.
  const mark = () => {
    const applies = {
      ...filter,
      hiddenExtensions: new Set(extensions.map(({ extension }) => extension).filter((extension) => filter.hiddenExtensions.has(extension))),
      hideViewed: filter.hideViewed && canHideViewed(),
    };
    if (narrowsMenu(applies)) button.dataset.narrowed = "";
    else delete button.dataset.narrowed;
  };
  return { button, list, mark };
}

function fileRow(file: FileInterdiff, name: string, depth: number): HTMLButtonElement {
  const change = fileVerdict(file);
  const row = el("button", { type: "button", class: "file", title: file.oldPath ? `${file.oldPath} → ${file.path}` : file.path });
  row.style.setProperty("--depth", String(depth));
  row.append(el("span", { class: "mark", "data-tone": change.tone, "aria-hidden": "true" }), el("span", { class: "name" }, name));
  if (file.added > 0 || file.removed > 0) row.append(counts(file.added, file.removed));
  const lines = file.added > 0 || file.removed > 0 ? `, ${file.added} lines added, ${file.removed} removed` : "";
  row.append(el("span", { class: "visually-hidden" }, `, ${change.label}${lines}`));
  return row;
}

function counts(added: number, removed: number): HTMLElement {
  const element = el("span", { class: "counts", "aria-hidden": "true" });
  if (added > 0) element.append(el("span", { class: "add" }, `+${added}`));
  if (removed > 0) element.append(el("span", { class: "del" }, `−${removed}`));
  return element;
}

function legendEntry(className: string, text: string): HTMLElement {
  const item = el("span", { class: className });
  item.append(el("i", { "aria-hidden": "true" }), text);
  return item;
}

/**
 * @param threads Threads the diff on screen has no line for.
 * @param heading What they have in common, or null.
 * @param way Where to see each one.
 * @param show Opens a range at a thread's lines.
 * @returns A list of the threads, one row each, which opens the range where the thread has its line.
 */
function otherThreads(
  threads: ReviewThread[],
  heading: string | null,
  way: (thread: ReviewThread) => { label: string; target: JumpTarget } | null,
  show: (target: JumpTarget) => void,
): HTMLUListElement {
  const list = el("ul", { class: "other-threads" });
  if (heading) list.append(el("li", { class: "heading" }, heading));
  for (const thread of threads) {
    const [first] = thread.comments;
    const go = way(thread);
    const button = el("button", { type: "button", title: go ? go.label : "" });
    button.disabled = go === null;
    const excerpt = first ? (renderRichText(first.html)?.textContent ?? "").replaceAll(/\s+/gu, " ").trim() : "";
    button.append(
      icon("comment"),
      el("strong", {}, first?.author ?? "ghost"),
      el("span", { class: "where" }, threadPlace(thread).replace("Comment on ", "")),
      el("span", { class: "excerpt" }, excerpt),
    );
    if (go) {
      button.append(el("span", { class: "go" }, `${go.label} →`));
      button.addEventListener("click", () => show(go.target));
    }
    const item = el("li");
    item.append(button);
    list.append(item);
  }
  return list;
}

/**
 * @param element A thread's block or a comment box.
 * @returns Whether a box in it holds text the viewer wrote.
 */
function holdsText(element: Element): boolean {
  return [...element.querySelectorAll("textarea")].some((box) => box.value.trim() !== "");
}

/** The part of the window the diff is read in, and what scrolls it. */
interface Viewport {
  top: number;
  bottom: number;
  /** Scrolls the diff by so many pixels, at once. */
  scrollBy: (top: number) => void;
}

/**
 * Docked on GitHub's page, the page scrolls the diff, as it scrolls GitHub's own, and the diff is read below the view's
 * sticky header. Floating over the page, the diff scrolls itself.
 * @param main The diff.
 * @returns Where the diff is read, and what scrolls it.
 */
function viewport(main: HTMLElement): Viewport {
  const root = main.getRootNode();
  const host = root instanceof ShadowRoot ? root.host : null;
  if (host instanceof HTMLElement && host.dataset.mode === "docked") {
    const header = root instanceof ShadowRoot ? root.querySelector("header") : null;
    return {
      top: Math.max(0, header?.getBoundingClientRect().bottom ?? 0),
      bottom: innerHeight,
      scrollBy: (top) => scrollBy({ top, behavior: "instant" }),
    };
  }
  const { top, bottom } = main.getBoundingClientRect();
  return { top, bottom, scrollBy: (by) => main.scrollBy({ top: by, behavior: "instant" }) };
}

/**
 * @param main The diff.
 * @returns The first line of the diff the viewer can see, or null.
 */
function firstVisibleLine(main: HTMLElement): HTMLElement | null {
  const { top } = viewport(main);
  return [...main.querySelectorAll<HTMLElement>(".line")].find((line) => line.getBoundingClientRect().bottom > top) ?? null;
}

/** How long a file tree jump keeps its file marked when it doesn't scroll, so no scroll end comes. */
const JUMP_SETTLE_MS = 1500;

/** @returns What stands for a thread's row on screen: the row, or its file's header while the file is folded. */
function shownAt(row: HTMLElement): Element {
  const file = row.closest("details");
  return file && !file.open ? (file.querySelector(":scope > summary") ?? file) : row;
}

/** How many lines around a line taken out of a fold come out with it. */
const UNFOLD_CONTEXT = 3;

/** @returns No row: a file without a diff has none. */
function noRow(): null {
  return null;
}

/**
 * @param file The file's interdiff.
 * @param context The versions compared.
 * @param onAdd Opens a box for a new comment on a row, or stretches the open one with shift held; without it, rows
 * take no comments.
 * @returns The file's section, and a function that gives the row of one of its lines, unfolding it if it has to.
 */
function renderFile(
  file: FileInterdiff,
  context: Context,
  onAdd?: (index: number, extend: boolean) => void,
): { section: HTMLDetailsElement; row: (index: number) => HTMLElement | null } {
  const change = fileVerdict(file);
  // Like GitHub's diff, a file GitHub calls generated starts folded.
  const generated = isGeneratedFile(file, context.after, context.before);
  const details = el("details", { class: "file", ...(!generated && { open: "" }) });
  const head = el("summary");
  const path = el("span", { class: "path" });
  if (file.oldPath) path.append(el("span", { class: "old-path" }, `${file.oldPath} → `));
  path.append(file.path);
  head.append(icon("chevron", "chevron"), path, copyButton(file.path), el("span", { class: "badge", "data-tone": change.tone }, change.label));
  for (const { label, mark } of headerLabels(file.header)) {
    const chip = el("span", { class: "chip", "data-mark": mark }, label);
    if (mark !== " ") chip.prepend(el("span", { class: "visually-hidden" }, `${outerLabel(mark, context)}: `));
    head.append(chip);
  }
  if (generated) {
    head.append(el("span", { class: "chip", "data-tip": "GitHub calls this file generated, so it starts folded, as in GitHub's own diff" }, "Generated"));
  }
  head.append(renderStat(file));
  const view = viewLink(file, context);
  if (view) head.append(view);
  details.append(head);

  if (file.hunks.length === 0) {
    if (!file.diffless) return { section: details, row: noRow };
    const reason =
      file.change === "opaque"
        ? "GitHub shows no diff for this file (binary, or too large), so it can't be compared. Its content differs between the versions, which may only be because the base branch changed it."
        : "GitHub shows no diff for this file (binary, or too large).";
    details.append(el("p", { class: "note" }, reason));
    return { section: details, row: noRow };
  }
  const diff = el("div", { class: "diff" });
  const language = languageFor(file.path);
  const syntax = language ? highlightLines(file.lines, language) : [];
  // A new file's patch is all added lines: its markers and its empty base-side numbers would only repeat that.
  const uniform = uniformKind(file.lines);
  if (uniform) diff.dataset.uniform = uniform;
  if (!context.older) diff.dataset.plain = "";
  if (context.split) diff.dataset.split = "";
  /** A + that opens a box for a new comment on a line, when the line can take one. */
  const addButton = (index: number): HTMLButtonElement | null => {
    const line = file.lines[index];
    if (!onAdd || !line || !commentableLine(line, !context.older)) return null;
    const add = el("button", { type: "button", class: "add-comment", "aria-label": "Comment on this line", title: "Comment (shift-click to cover the lines up to here)" }, "+");
    add.addEventListener("click", (event) => onAdd(index, event.shiftKey));
    return add;
  };
  const unified = (start: number, end: number) =>
    file.lines.slice(start, end).map((line, index) => {
      const row = renderLine(line, context, syntax[start + index]);
      row.dataset.indices = String(start + index);
      const add = addButton(start + index);
      if (add) row.prepend(add);
      return row;
    });
  const sideBySide = (start: number, end: number) => {
    const lines = file.lines.slice(start, end);
    const sides = lines.map((line): SplitSide => {
      const { kind } = splitLine(line.display);
      // Side by side follows the code, as GitHub's split of one version against the other: a line only the older
      // version's code has on the left, one only the newer's has on the right.
      return kind === "hunk" || kind === "\\" ? "full" : line.effect;
    });
    return splitRows(sides).flatMap((pair) => {
      if (pair.kind === "full") {
        const line = lines[pair.index];
        if (!line) return [];
        const row = renderLine(line, context, syntax[start + pair.index]);
        row.dataset.indices = String(start + pair.index);
        return [row];
      }
      const row = el("div", { class: "line split" });
      const indices = [pair.left, pair.right].filter((index): index is number => index !== null).map((index) => start + index);
      row.dataset.indices = [...new Set(indices)].join(" ");
      for (const [side, at] of [["left", pair.left], ["right", pair.right]] as const) {
        const line = at === null ? undefined : lines[at];
        if (!line || at === null) {
          row.append(el("div", { class: `cell ${side} empty` }));
          continue;
        }
        const cell = renderCell(line, side, context, syntax[start + at]);
        // A line both sides show takes its comment on the right, the side GitHub's diff calls the head.
        const add = side === "right" || pair.left !== pair.right ? addButton(start + at) : null;
        if (add) cell.prepend(add);
        row.append(cell);
      }
      return [row];
    });
  };
  const rows = (start: number, end: number) => (context.split ? sideBySide(start, end) : unified(start, end));
  const folds: { start: number; end: number; button: HTMLButtonElement }[] = [];
  const fold = (start: number, end: number) => {
    const button = expander(end - start, rows.bind(null, start, end));
    folds.push({ start, end, button });
    return button;
  };
  let shown = 0;
  for (const hunk of file.hunks) {
    if (hunk.start > shown) diff.append(fold(shown, hunk.start));
    diff.append(...rows(hunk.start, hunk.start + hunk.lines.length));
    shown = hunk.start + hunk.lines.length;
  }
  if (shown < file.lines.length) diff.append(fold(shown, file.lines.length));
  details.append(diff);
  // A line in a fold comes out with a few lines of context, the rest of the fold staying folded around it.
  const row = (index: number) => {
    const folded = folds.find((each) => index >= each.start && index < each.end && each.button.isConnected);
    if (folded) {
      const from = Math.max(folded.start, index - UNFOLD_CONTEXT);
      const to = Math.min(folded.end, index + UNFOLD_CONTEXT + 1);
      folded.button.replaceWith(
        ...(from > folded.start ? [fold(folded.start, from)] : []),
        ...rows(from, to),
        ...(to < folded.end ? [fold(to, folded.end)] : []),
      );
    }
    return [...diff.querySelectorAll<HTMLElement>(".line")].find((line) => line.dataset.indices?.split(" ").includes(String(index))) ?? null;
  };
  return { section: details, row };
}

function copyButton(path: string): HTMLButtonElement {
  const label = `Copy ${path}`;
  const copy = el("button", { type: "button", class: "copy", "aria-label": label, title: label });
  copy.append(icon("copy"));
  const copyPath = async () => {
    await navigator.clipboard.writeText(path);
    copy.replaceChildren(icon("check"));
    copy.title = "Copied";
    setTimeout(() => {
      copy.replaceChildren(icon("copy"));
      copy.title = label;
    }, 1500);
  };
  copy.addEventListener("click", () => void copyPath());
  return copy;
}

function renderStat(file: FileInterdiff): HTMLElement {
  const stat = el("span", { class: "stat" });
  if (file.added === 0 && file.removed === 0) return stat;
  if (file.added > 0) stat.append(el("span", { class: "add", "aria-hidden": "true" }, `+${file.added}`));
  if (file.removed > 0) stat.append(el("span", { class: "del", "aria-hidden": "true" }, `−${file.removed}`));
  const squares = el("span", { class: "squares", "aria-hidden": "true" });
  for (const square of diffstat(file.added, file.removed)) squares.append(el("span", { class: square }));
  stat.append(squares, el("span", { class: "visually-hidden" }, `${file.added} lines added, ${file.removed} removed between the versions`));
  return stat;
}

/**
 * @param file The file.
 * @param context The versions compared.
 * @returns A link to the file in the newer version, or in the older one when the newer doesn't have it.
 */
function viewLink(file: FileInterdiff, context: Context): HTMLAnchorElement | null {
  const [version, path] = exists(file.status.after)
    ? [context.newer, file.path]
    : (exists(file.status.before) && context.older ? [context.older, file.oldPath ?? file.path] : [null, null]);
  if (!version || !path) return null;
  const href = `${context.repoUrl}/blob/${version.oid}/${path.split("/").map((part) => encodeURIComponent(part)).join("/")}`;
  return el("a", { class: "view", href, target: "_blank", rel: "noopener" }, `View file at v${version.number}`);
}

function exists(status: string | null): boolean {
  return status !== null && status !== "removed";
}

/**
 * @param count How many lines the expander folds away.
 * @param rows Renders them.
 * @returns A button that replaces itself with the lines.
 */
function expander(count: number, rows: () => HTMLElement[]): HTMLButtonElement {
  const button = el("button", { type: "button", class: "expander", title: "Expand" });
  const gutter = el("span", { class: "num" });
  gutter.append(icon("unfold"));
  button.append(gutter, el("span", { class: "code" }, `${count} unchanged ${count === 1 ? "line" : "lines"}`));
  button.addEventListener("click", () => {
    button.replaceWith(...rows());
  });
  return button;
}

function outerLabel(mark: "+" | "-", context: Context): string {
  if (!context.older) return mark === "+" ? "Added" : "Removed";
  return mark === "+" ? `Only in v${context.newer.number}` : `Only in v${context.older.number}`;
}

/**
 * A line of the diff. Its background says how it changed between the versions, like any diff's; the marker beside the
 * code says what the pull request does to it.
 * @param line The line.
 * @param context The versions compared.
 * @param tokens The line's syntax, when its language is known.
 * @returns The row.
 */
function renderLine(line: InterdiffLine, context: Context, tokens?: Token[] | null): HTMLElement {
  const { kind, code } = splitLine(line.display);
  const row = el("div", { class: "line", "data-outer": line.effect, "data-kind": kind });
  if (kind === "hunk" && isWholeFileHunk(code)) row.hidden = true;
  const marker = kind === "+" || kind === "-" ? kind : "";
  row.append(
    el("span", { class: "sign", "aria-hidden": "true" }, line.effect === " " ? "" : (line.effect === "+" ? "+" : "−")),
    el("span", { class: "num left" }, line.left === null ? "" : String(line.left)),
    el("span", { class: "num right" }, line.right === null ? "" : String(line.right)),
    el("span", { class: "marker", "data-kind": kind }, marker === "-" ? "−" : marker),
    renderCode(line, code, context, tokens),
  );
  return row;
}

/**
 * One side of a split row: the line's number in the version it comes from, what the pull request does to it, and its
 * code. The older side numbers a line both versions have as the older version did.
 * @param line The line.
 * @param side The side it's on.
 * @param context The versions compared.
 * @param tokens The line's syntax, when its language is known.
 * @returns The cell.
 */
function renderCell(line: InterdiffLine, side: "left" | "right", context: Context, tokens?: Token[] | null): HTMLElement {
  const { kind, code } = splitLine(line.display);
  const mark = side === "left" ? (line.effect === "+" ? " " : line.effect) : (line.effect === "-" ? " " : line.effect);
  const cell = el("div", { class: `cell ${side}`, "data-outer": mark, "data-kind": kind });
  // A plain diff is GitHub's own: the left side numbers the base, the right the head. Between versions each side
  // numbers its version's lines, a removed one by the base side it was removed from.
  const numbers = context.older && side === "left" && line.mark === " " ? (line.origin ?? line) : line;
  const number = context.older ? (kind === "-" ? numbers.left : numbers.right) : (side === "left" ? line.left : line.right);
  cell.append(
    el("span", { class: "num" }, number === null ? "" : String(number)),
    el("span", { class: "marker", "data-kind": kind }, kind === "-" ? "−" : (kind === "+" ? "+" : "")),
    renderCode(line, code, context, tokens),
  );
  return cell;
}

/**
 * @param line The line.
 * @param code Its code, without the marker.
 * @param context The versions compared.
 * @param tokens The line's syntax, when its language is known.
 * @returns The code, its syntax and the words that differ from the line it replaced highlighted.
 */
function renderCode(line: InterdiffLine, code: string, context: Context, tokens?: Token[] | null): HTMLElement {
  const text = el("span", { class: "code" });
  if (line.effect !== " ") text.append(el("span", { class: "visually-hidden" }, `${outerLabel(line.effect, context)}: `));
  const segments = line.segments ?? [{ text: code, changed: false }];
  let word: HTMLElement | null = null;
  const pieces = overlay(tokens ?? [{ text: code, kind: null }], segments);
  for (const piece of pieces) {
    const run = piece.kind ? el("span", { class: `tok-${piece.kind}` }, piece.text) : document.createTextNode(piece.text);
    if (!piece.changed) word = null;
    else if (!word) text.append((word = el("span", { class: "word" })));
    (word ?? text).append(run);
  }
  return text;
}
