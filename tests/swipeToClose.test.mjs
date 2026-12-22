import assert from "node:assert/strict";
import { test } from "node:test";
import { shouldCloseOnSwipe } from "../src/swipeToClose.ts";

const event = (y, velocity, zoomScale = 1) => ({
  contentOffset: { x: 0, y },
  velocity: velocity === undefined ? undefined : { x: 0, y: velocity },
  zoomScale,
});

test("a deliberate swipe in either direction closes even without velocity", () => {
  assert.equal(shouldCloseOnSwipe(event(-270), -150, true), true);
  assert.equal(shouldCloseOnSwipe(event(-30, 0), -150, true), true);
});

test("slow iOS releases measured with centered content dismiss in both directions", () => {
  assert.equal(shouldCloseOnSwipe(event(-438.67, -0.037), -303, true), true);
  assert.equal(shouldCloseOnSwipe(event(-53.33, 0.019), -180.33, true), true);
});

test("a fast short drag closes, but incidental or small drags do not", () => {
  assert.equal(shouldCloseOnSwipe(event(-180, -2), -150, true), true);
  assert.equal(shouldCloseOnSwipe(event(-155, -2), -150, true), false);
  assert.equal(shouldCloseOnSwipe(event(-180), -150, true), false);
});

test("a zoom completion is not mistaken for a vertical drag", () => {
  assert.equal(shouldCloseOnSwipe(event(-300), null, true), false);
  assert.equal(shouldCloseOnSwipe(event(-300, -2, 2), -150, true), false);
});

test("swipe dismissal respects the disabled setting", () => {
  assert.equal(shouldCloseOnSwipe(event(-300, -2), -150, false), false);
});

test("Android keeps its fast-swipe threshold and can close without release velocity", () => {
  const thresholds = { distance: 120, minDistance: 75, velocity: 1.75 };
  assert.equal(shouldCloseOnSwipe(event(680), 800, true, thresholds), true);
  assert.equal(shouldCloseOnSwipe(event(920, 0), 800, true, thresholds), true);
  assert.equal(shouldCloseOnSwipe(event(740, -2), 800, true, thresholds), false);
  assert.equal(shouldCloseOnSwipe(event(720, -2), 800, true, thresholds), true);
});
