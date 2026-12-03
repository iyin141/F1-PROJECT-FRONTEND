// Click test with the Camoufox browser of the Firecrawl stack (VM). Run from its image:
// docker run --rm --network host -e BASE=<url> -v "$PWD/scripts/clicktest_camoufox.mjs":/usr/src/app/clicktest.mjs:ro -w /usr/src/app --entrypoint node firecrawl-camoufox-service clicktest.mjs
import { Camoufox } from "camoufox-js";
const BASE = process.env.BASE ?? "http://127.0.0.1:3999";
const browser = await Camoufox({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(30000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
let failed = 0;
const check = async (name, fn) => {
  try { await fn(); console.log("PASS", name); } catch (e) { failed++; console.log("FAIL", name, "-", e.message.split("\n")[0].slice(0, 200)); }
};
const until = async (fn, what) => {
  for (let i = 0; i < 60; i++) { if (await fn()) return; await page.waitForTimeout(250); }
  throw new Error("timed out: " + what);
};
const go = async (path) => { await page.goto(BASE + path, { waitUntil: "load" }); await page.waitForTimeout(3000); };
const width = () => page.$eval("aside", (a) => Math.round(a.getBoundingClientRect().width));

await go("/about");
const card = page.locator('[aria-label="The API"]');
const backShown = () => card.evaluate((c) => [...c.querySelectorAll("a")].some((a) => !a.closest('[aria-hidden="true"]')));
await check("card: click flips to the back, click again flips to the front", async () => {
  await until(async () => !(await backShown()), "front first");
  await card.click({ position: { x: 40, y: 200 } });
  await until(backShown, "back after click");
  await page.waitForTimeout(1200);
  await card.click({ position: { x: 40, y: 30 } });
  await until(async () => !(await backShown()), "front after second click");
});
await check("card: Enter key flips it", async () => {
  await card.focus(); await page.keyboard.press("Enter");
  await until(backShown, "back after Enter");
});
await check("top bar: hamburger collapses and expands the sidebar", async () => {
  await until(async () => (await width()) === 240, "open at 240");
  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await until(async () => (await width()) === 56, "collapsed to 56");
  await page.getByRole("button", { name: "Expand sidebar" }).click();
  await until(async () => (await width()) === 240, "expanded again");
});
await check("top bar: theme button switches theme", async () => {
  const dark = () => page.evaluate(() => document.documentElement.classList.contains("dark"));
  const before = await dark();
  await page.locator("header button[aria-label^='Switch to']").click();
  await until(async () => (await dark()) !== before, "class changed");
  await page.locator("header button[aria-label^='Switch to']").click();
  await until(async () => (await dark()) === before, "changed back");
});
await check("top bar: API docs link", async () => {
  const href = await page.locator("header a", { hasText: "API DOCS" }).getAttribute("href");
  if (!href?.includes("/api/docs") && !href?.includes("f1-control-room-docs")) throw new Error("href " + href);
});
await check("top bar: season link opens that season", async () => {
  await page.locator('header nav[aria-label="Season"] a', { hasText: "2025" }).click();
  await until(async () => page.url().endsWith("/season/2025"), "url");
});
await check("sidebar: About link and the season hub button", async () => {
  await page.locator("aside nav").getByRole("link", { name: "ABOUT" }).click();
  await until(async () => page.url().endsWith("/about"), "about url");
  await page.getByRole("link", { name: /Open the season hub/ }).click();
  await until(async () => new URL(page.url()).pathname === "/", "home url");
});
await check("race hub: Ctrl+wheel zooms the map and Reset zoom restores it", async () => {
  await go("/race/2024/8");
  const sector = page.locator('[data-sector="0"]');
  await sector.waitFor();
  const svg = page.locator("svg:has([data-sector])");
  const tf = () => svg.evaluate((s) => s.querySelector("g[transform]")?.getAttribute("transform") ?? "");
  await svg.hover();
  await page.keyboard.down("Control"); await page.mouse.wheel(0, -400); await page.keyboard.up("Control");
  await until(async () => /scale\((?!1\))/.test(await tf()), "zoomed: " + (await tf()));
  await page.getByRole("button", { name: "Reset zoom" }).click();
  await until(async () => /scale\(1\)/.test(await tf()), "reset: " + (await tf()));
});
await check("phone: top bar hidden, scroll nav has About", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await go("/about");
  if (await page.locator("header button[aria-label='Collapse sidebar']").isVisible()) throw new Error("top bar visible");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "ABOUT" }).waitFor({ state: "attached" });
});
console.log("page errors:", errors.length, errors.slice(0, 3));
console.log("failed:", failed);
await browser.close();
