import { writeFile } from "node:fs/promises";
import { expect, type Page, type TestInfo } from "@playwright/test";
import { shoes } from "@/data/shoes";

/** The hero shoes, in hero order: `name` is their image alt text, `id` their product page slug. */
export const HERO_SHOES = shoes
  .filter((shoe) => shoe.heroOrder !== undefined)
  .sort((a, b) => a.heroOrder! - b.heroOrder!);

// Helpers for tests that compare 3D model screenshots (#31, #32)

const MAX_DIFFERENT_PIXELS = 0.02; // 2%: room for anti-aliasing noise
// a pixel counts as different when its R+G+B values differ by more than this
const PIXEL_COLOR_TOLERANCE = 60;

/** The home page hero entrance animation blocks clicks until it ends. */
export async function waitForHeroReady(page: Page) {
  await page.waitForFunction(
    () => document.getElementById("hero")?.style.pointerEvents === "",
  );
}

/** Wait until the 3D canvas is there and its model has loaded. */
export async function waitForModel(page: Page) {
  const canvas = page.locator("canvas").first();
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Loading model")).toHaveCount(0, {
    timeout: 60_000,
  });
  // a new canvas starts at the browser default (300x150) until R3F sizes it
  // to its box; capturing before that compares two different sizes
  await page.waitForFunction(() => {
    const el = document.querySelector("canvas");
    const box = el?.parentElement?.getBoundingClientRect();
    return (
      !!el &&
      !!box &&
      box.width > 0 &&
      el.getBoundingClientRect().width === box.width
    );
  });
  return canvas;
}

/** Open a hero shoe, screenshot its 3D canvas, close it again. */
export async function openHeroShoeAndCapture(page: Page, name: string) {
  // clicking the shoe image opens (and closes) its panel; finding it by name
  // (its alt text) also checks that the right shoe is opened
  const panel = page.locator("#hero").getByRole("img", { name, exact: true });
  await panel.click();

  const canvas = await waitForModel(page);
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

/** Wait until a page's 3D model is loaded and its first frames have settled. */
export async function waitForModelSettled(page: Page) {
  const canvas = await waitForModel(page);
  await page.waitForTimeout(1_500);
  return canvas;
}

/** Screenshot a page's 3D canvas (product or Create page; header masked). */
export async function capturePageModel(page: Page) {
  const canvas = await waitForModelSettled(page);
  return canvas.screenshot({ mask: [page.locator("header")] });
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
    [
      a.toString("base64"),
      b.toString("base64"),
      PIXEL_COLOR_TOLERANCE,
    ] as const,
  );
}

/**
 * Expect two screenshots to look the same. Both are saved next to the test
 * results, so a failure can be seen, not only counted.
 */
export async function expectSameImage(
  page: Page,
  testInfo: TestInfo,
  [labelA, imageA]: [string, Buffer],
  [labelB, imageB]: [string, Buffer],
) {
  for (const [label, image] of [
    [labelA, imageA],
    [labelB, imageB],
  ] as const) {
    const path = testInfo.outputPath(`${label}.png`);
    await writeFile(path, image);
    await testInfo.attach(label, { path, contentType: "image/png" });
  }
  const ratio = await differentPixelRatio(page, imageA, imageB);
  expect(ratio, `${(ratio * 100).toFixed(1)}% of pixels differ`).toBeLessThan(
    MAX_DIFFERENT_PIXELS,
  );
}

/**
 * From the next page load on, record for every animation frame how much of
 * the 3D canvas is covered by the model (its non-transparent pixels; the page
 * background shows through the rest). Read the result with `canvasCoverage`.
 */
export async function recordCanvasCoverage(page: Page) {
  await page.addInitScript(() => {
    // keep each rendered frame readable after it is shown (test only)
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      attributes?: Record<string, unknown>,
    ) {
      if (type.startsWith("webgl"))
        attributes = { ...attributes, preserveDrawingBuffer: true };
      return Reflect.apply(getContext, this, [type, attributes]);
    } as typeof getContext;

    const w = window as unknown as { __coverage: number[] };
    w.__coverage = [];
    const small = document.createElement("canvas"); // downscaled copy: fast to count
    small.width = 80;
    small.height = 80;
    const ctx = small.getContext("2d", { willReadFrequently: true })!;
    const record = () => {
      const canvas = document.querySelector("canvas");
      if (canvas && canvas.width > 0) {
        ctx.clearRect(0, 0, 80, 80);
        ctx.drawImage(canvas, 0, 0, 80, 80);
        const px = ctx.getImageData(0, 0, 80, 80).data;
        let covered = 0;
        for (let i = 3; i < px.length; i += 4) if (px[i] > 0) covered++;
        w.__coverage.push(covered / (80 * 80));
      }
      requestAnimationFrame(record);
    };
    requestAnimationFrame(record);
  });
}

/** The per-frame canvas coverage recorded so far (see recordCanvasCoverage). */
export async function canvasCoverage(page: Page) {
  return page.evaluate(
    () => (window as unknown as { __coverage: number[] }).__coverage,
  );
}
