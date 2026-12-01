import { describe, expect, test } from "bun:test";
import { PIXEL_COW_ANIMATIONS, PIXEL_COW_CELL, PIXEL_COW_FLASH_FRAME, PIXEL_COW_SHEET } from "./pixel-cow";

/** @returns The sheet's PNG bytes, out of its data URL. */
function png(): Buffer {
  const [prefix, data] = PIXEL_COW_SHEET.split(",", 2);
  expect(prefix).toBe("data:image/png;base64");
  return Buffer.from(data ?? "", "base64");
}

describe("the pixel cow's sheet", () => {
  test("is a PNG", () => {
    expect([...png().subarray(0, 8)]).toEqual([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  });

  test("holds a whole cell for every frame of every animation the show steps through", () => {
    // The header chunk follows the signature: its length and type, then the width and the height.
    const bytes = png();
    const width = bytes.readUInt32BE(16);
    const height = bytes.readUInt32BE(20);
    const animations = Object.values(PIXEL_COW_ANIMATIONS);
    expect(width).toBe(Math.max(...animations.map((animation) => animation.frames)) * PIXEL_COW_CELL);
    expect(height).toBe(animations.length * PIXEL_COW_CELL);
    expect(new Set(animations.map((animation) => animation.row)).size).toBe(animations.length);
  });

  test("flashes partway through the transformation, with frames left for her to pop out", () => {
    expect(PIXEL_COW_FLASH_FRAME).toBeGreaterThan(0);
    expect(PIXEL_COW_FLASH_FRAME).toBeLessThan(PIXEL_COW_ANIMATIONS.bake.frames - 1);
  });
});
