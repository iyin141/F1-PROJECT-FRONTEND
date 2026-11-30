import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

// Uses 2026 round 5: the only round with geometry and persisted telemetry for all five drivers the page loads.
// 2024 round 8 (Monaco) cannot be populated: FastF1 fails to load its race session (KeyError 44).
// The 3D replay draws with three.js on a WebGL canvas. Headless Chromium has no GPU, so it needs software GL.
test.use({ launchOptions: { args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] } });

const SHOTS = path.join(__dirname, "screenshots");
// react-three-fiber puts the aria-label on its wrapper div; the WebGL <canvas> sits inside it.
const CANVAS = '[aria-label="3D circuit with cars"] canvas';

// Counts distinct colours in the canvas pixels. A blank or cleared canvas has one or two; a drawn track has many.
async function distinctColours(page: Page): Promise<number> {
  const png = (await page.locator(CANVAS).screenshot()).toString("base64");
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    const seen = new Set<number>();
    for (let i = 0; i < d.length; i += 4 * 97) seen.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    return seen.size;
  }, png);
}

test("3D replay: the WebGL canvas renders a non-blank scene and is saved as a screenshot", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/race/2026/5/3d");

  // Phones, low-power devices and browsers without WebGL get a still poster; force the scene in that case.
  const canvas = page.locator(CANVAS);
  const force = page.getByRole("button", { name: "Load the 3D view anyway" });
  await expect(canvas.or(force)).toBeVisible({ timeout: 30_000 });
  if (await force.isVisible()) await force.click();

  await expect(canvas).toBeVisible({ timeout: 30_000 });
  const box = await canvas.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThan(200);
  expect(box?.height ?? 0).toBeGreaterThan(200);

  // Wait for at least one drawn frame, then check the pixels are not blank.
  await expect.poll(() => distinctColours(page), { timeout: 30_000 }).toBeGreaterThan(8);

  mkdirSync(SHOTS, { recursive: true });
  await canvas.screenshot({ path: path.join(SHOTS, "replay3d-2026-r5-desktop.png") });
});
