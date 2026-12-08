import type { Meta, StoryObj } from "@storybook/html-vite";
import { el } from "../ui/dom";
import { HidingCow } from "../ui/hiding-cow";

/** A few lines of a diff, as GitHub's React Files tab draws them: a line number cell, then a code cell. */
const LINES: [sign: "+" | "-" | " ", text: string][] = [
  [" ", "export function total(rows: Row[]): number {"],
  ["-", "  let sum = 0;"],
  ["-", "  for (const row of rows) sum += row.amount;"],
  ["-", "  return sum;"],
  ["+", "  return rows.reduce((sum, row) => sum + row.amount, 0);"],
  [" ", "}"],
  [" ", ""],
  [" ", "export function average(rows: Row[]): number {"],
  ["+", "  if (rows.length === 0) return 0;"],
  [" ", "  return total(rows) / rows.length;"],
  [" ", "}"],
];

const BACKGROUND = { "+": "var(--bgColor-success-muted, #dafbe1)", "-": "var(--bgColor-danger-muted, #ffebe9)", " ": "transparent" };

/**
 * @param spot Where she hides, as a share of the code cells, from 0 to 1.
 * @returns A file's diff with the tiny cow hiding in it, as the whole Files tab would show her once in a while.
 */
function diff(spot: number): HTMLElement {
  const box = el("div", { style: "max-width: 760px; border: 1px solid var(--borderColor-default); border-radius: 6px; overflow: hidden;" });
  const header = el("div", { style: "padding: 8px 12px; background: var(--bgColor-muted); font: 12px monospace; color: var(--fgColor-default);" }, "src/totals.ts");
  const table = el("table", { "aria-label": "Diff for: src/totals.ts", style: "width: 100%; border-collapse: collapse; font: 12px/20px monospace; color: var(--fgColor-default);" });
  for (const [index, [sign, text]] of LINES.entries()) {
    const row = el("tr", { style: `background: ${BACKGROUND[sign]};` });
    const number = el("td", { class: "new-diff-line-number", "data-diff-side": sign === "-" ? "left" : "right", "data-line-number": String(40 + index), style: "width: 44px; padding-right: 8px; text-align: right; color: var(--fgColor-muted);" }, String(40 + index));
    row.append(number, el("td", { class: "diff-text-cell", style: "white-space: pre;" }, `${sign} ${text}`));
    table.append(row);
  }
  box.append(header, table);
  const found = el("p", { style: "color: var(--fgColor-muted); font: 14px sans-serif;" }, "She peeks up now and then. Click her.");
  const wrap = el("div");
  wrap.append(found, box);
  // Hide her in it once the story is on the page, the way the extension does on GitHub's.
  queueMicrotask(() => {
    const rolls = [0, spot];
    new HidingCow(() => {
      found.textContent = "You found a hiding cow! She's in your cow collection now.";
    }).sync(table, "story", () => rolls.shift() ?? 0);
  });
  return wrap;
}

const meta = {
  title: "Fun/Hiding cow",
  parameters: {
    docs: {
      description: {
        component:
          "About once in 150 visits to the whole Files tab in fun mode, a tiny cow hides in a code cell of the diff and peeks up now and then. Clicking her adds her to the cow collection; she never plays on the stage.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/** She hides in an added line. Hover or click her. */
export const Peeking: Story = { render: () => diff(0.4) };

/** She hides in the last line of the file. */
export const LastLine: Story = { render: () => diff(0.99) };
