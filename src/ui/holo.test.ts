import { describe, expect, test } from "bun:test";
import { HOLO_REST, holoAt } from "./holo";

describe("the foil of a legendary card", () => {
  test("in the middle the card lies flat, the glare centred and the foil at its faintest", () => {
    expect(holoAt(0.5, 0.5)).toEqual({ ...HOLO_REST, "--holo-tilt-x": "0deg", "--holo-tilt-y": "0deg" });
  });

  test("the side under the pointer dips away, as far as 12 degrees at the edge", () => {
    expect(holoAt(1, 0.5)).toMatchObject({ "--holo-x": "100%", "--holo-tilt-y": "12deg", "--holo-tilt-x": "0deg" });
    expect(holoAt(0, 0.5)).toMatchObject({ "--holo-x": "0%", "--holo-tilt-y": "-12deg" });
    expect(holoAt(0.5, 0)).toMatchObject({ "--holo-y": "0%", "--holo-tilt-x": "12deg" });
    expect(holoAt(0.5, 1)).toMatchObject({ "--holo-y": "100%", "--holo-tilt-x": "-12deg" });
  });

  test("the foil brightens towards the corners", () => {
    expect(holoAt(0, 0)["--holo-reach"]).toBe("1");
    expect(holoAt(0.75, 0.5)["--holo-reach"]).toBe("0.35");
  });

  test("a pointer just outside the card, as a fast move reports it, counts as its edge", () => {
    expect(holoAt(1.2, -0.1)).toEqual(holoAt(1, 0));
  });
});
