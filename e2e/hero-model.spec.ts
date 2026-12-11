import { writeFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";

// Regression tests for #31:
// 1. a hero shoe's 3D model was framed wrong the first time it was opened, and
//    only looked right after reopening: compare first open with reopen
// 2. while scrolling, the model twitched for one frame on every scroll step:
//    track the "Drag to rotate" label, which drei moves with the camera

// hero shoe names (data/shoes.ts, heroOrder), used as image alt text
const HERO_SHOES = ["HAWAII", "JORDAN", "DUNK LOW"];
const MAX_DIFFERENT_PIXELS = 0.02; // 2%: room for anti-aliasing noise
// a pixel counts as different when its R+G+B values differ by more than this
const PIXEL_COLOR_TOLERANCE = 60;
// largest allowed movement of the camera-driven label while scrolling
const MAX_LABEL_JUMP_PX = 3;

async function waitForHeroReady(page: Page) {
  await page.goto("/");
  // the entrance animation blocks clicks (pointer-events: none) until it ends
  await page.waitForFunction(
    () => document.getElementById("hero")?.style.pointerEvents === "",
  );
}

async function openAndCapture(page: Page, name: string) {
  // clicking the shoe image opens (and closes) its panel; finding it by name
  // (its alt text) also checks that the right shoe is opened
  const panel = page.locator("#hero").getByRole("img", { name, exact: true });
  await panel.click();

  const canvas = page.locator("canvas").first();
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Loading model")).toHaveCount(0, {
    timeout: 60_000,
  });
  // let the panel expand animation (0.5 s) finish before capturing
  await page.waitForTimeout(2_000);

  // same scroll position for every capture: scrolling drives the header style
  // and the shoe title animation, which sit on top of the 3D canvas
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await page.waitForTimeout(1_000);
  const image = await canvas.screenshot({
    // hide page elements drawn over the canvas: compare the 3D shoe only
    mask: [
      page.locator("header"),
      page.locator("[data-shoe-title]"),
      page.getByRole("button", { name: "Back to top" }),
    ],
  });

  await panel.click(); // close
  await expect(canvas).toHaveCount(0);
  // let the close animation (0.5 s) and scroll back to top finish
  await page.waitForTimeout(1_500);
  return image;
}

// Share of pixels that differ noticeably between two same-size PNGs.
// Done in the browser to avoid extra image libraries.
async function differentPixelRatio(page: Page, a: Buffer, b: Buffer) {
  return page.evaluate(
    async ([first, second, tolerance]) => {
      const load = async (base64: string) => {
        const img = new Image();
        img.src = `data:image/png;base64,${base64}`;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, img.width, img.height).data;
      };
      const [p1, p2] = await Promise.all([load(first), load(second)]);
      if (p1.length !== p2.length) return 1;
      let different = 0;
      for (let i = 0; i < p1.length; i += 4) {
        const delta =
          Math.abs(p1[i] - p2[i]) +
          Math.abs(p1[i + 1] - p2[i + 1]) +
          Math.abs(p1[i + 2] - p2[i + 2]);
        if (delta > tolerance) different++;
      }
      return different / (p1.length / 4);
    },
    [a.toString("base64"), b.toString("base64"), PIXEL_COLOR_TOLERANCE] as const,
  );
}

for (const name of HERO_SHOES) {
  test(`hero ${name}: 3D model looks the same on first open and reopen`, async ({
    page,
  }, testInfo) => {
    await waitForHeroReady(page);

    const firstOpen = await openAndCapture(page, name);
    const reopen = await openAndCapture(page, name);
    // saved next to the results, so a failure can be seen, not only counted
    for (const [label, image] of [["first-open", firstOpen], ["reopen", reopen]] as const) {
      const path = testInfo.outputPath(`${label}.png`);
      await writeFile(path, image);
      await testInfo.attach(label, { path, contentType: "image/png" });
    }

    const ratio = await differentPixelRatio(page, firstOpen, reopen);
    expect(ratio, `${(ratio * 100).toFixed(1)}% of pixels differ`).toBeLessThan(
      MAX_DIFFERENT_PIXELS,
    );
  });
}

for (const name of HERO_SHOES) {
  test(`hero ${name}: 3D model does not twitch while scrolling`, async ({ page }) => {
    await waitForHeroReady(page);
    await page.locator("#hero").getByRole("img", { name, exact: true }).click();
    await expect(page.locator("canvas").first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Loading model")).toHaveCount(0, { timeout: 60_000 });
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
