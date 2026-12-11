import { test, expect } from "@playwright/test";
import {
  expectSameImage,
  openHeroShoeAndCapture,
  waitForHeroReady,
  waitForModel,
} from "./helpers/model3d";

// Regression tests for #31:
// 1. a hero shoe's 3D model was framed wrong the first time it was opened, and
//    only looked right after reopening: compare first open with reopen
// 2. while scrolling, the model twitched for one frame on every scroll step:
//    track the "Drag to rotate" label, which drei moves with the camera

// hero shoe names (data/shoes.ts, heroOrder), used as image alt text
const HERO_SHOES = ["HAWAII", "JORDAN", "DUNK LOW"];
// largest allowed movement of the camera-driven label while scrolling
const MAX_LABEL_JUMP_PX = 3;

for (const name of HERO_SHOES) {
  test(`hero ${name}: 3D model looks the same on first open and reopen`, async ({
    page,
  }, testInfo) => {
    await page.goto("/");
    await waitForHeroReady(page);

    const firstOpen = await openHeroShoeAndCapture(page, name);
    const reopen = await openHeroShoeAndCapture(page, name);
    await expectSameImage(page, testInfo, ["first-open", firstOpen], ["reopen", reopen]);
  });
}

for (const name of HERO_SHOES) {
  test(`hero ${name}: 3D model does not twitch while scrolling`, async ({ page }) => {
    await page.goto("/");
    await waitForHeroReady(page);
    await page.locator("#hero").getByRole("img", { name, exact: true }).click();
    await waitForModel(page);
    await page.waitForTimeout(2_000); // let the open animation finish

    // record, on every animation frame, where the label sits inside the canvas
    await page.evaluate(() => {
      const w = window as unknown as { __labelOffsets: number[][]; __recording: boolean };
      w.__labelOffsets = [];
      w.__recording = true;
      const record = () => {
        const canvas = document.querySelector("canvas");
        // innermost div with the label text (outer wrappers contain it too)
        const label = [...document.querySelectorAll("div")]
          .filter((el) => el.textContent === "←Drag to rotate→")
          .pop();
        if (canvas && label) {
          const c = canvas.getBoundingClientRect();
          const l = label.getBoundingClientRect();
          w.__labelOffsets.push([l.left - c.left, l.top - c.top]);
        }
        if (w.__recording) requestAnimationFrame(record);
      };
      requestAnimationFrame(record);
    });

    // scroll down to the viewer in steps, like a mouse wheel
    await page.mouse.move(700, 450);
    for (let i = 0; i < 10; i++) {
      await page.mouse.wheel(0, 80);
      await page.waitForTimeout(250);
    }
    await page.waitForTimeout(1_000);

    const offsets = await page.evaluate(() => {
      const w = window as unknown as { __labelOffsets: number[][]; __recording: boolean };
      w.__recording = false;
      return w.__labelOffsets;
    });
    expect(offsets.length, "label frames recorded").toBeGreaterThan(10);

    const [x0, y0] = offsets[0];
    const biggestJump = Math.max(
      ...offsets.map(([x, y]) => Math.abs(x - x0) + Math.abs(y - y0)),
    );
    expect(biggestJump, `label moved up to ${biggestJump.toFixed(1)}px`).toBeLessThanOrEqual(
      MAX_LABEL_JUMP_PX,
    );
  });
}
