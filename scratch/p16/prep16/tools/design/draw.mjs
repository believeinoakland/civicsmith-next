// Draws a screen as the approved design has it: node tools/design/draw.mjs <screen> <desktop|phone> <out.png> [light|dark]
// The screens' names are in docs/development/ux-substrate/screens/registry.json of the old repository, whose checkout
// OLD_REPO names (civicsmith-copy beside this repository, if it isn't set). It needs Playwright and its Chromium.
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const [screen, device, out, theme = "light"] = process.argv.slice(2);
if (!out || !["desktop", "phone"].includes(device) || !["light", "dark"].includes(theme)) {
  console.error("node tools/design/draw.mjs <screen> <desktop|phone> <out.png> [light|dark]");
  process.exit(2);
}
const old = process.env.OLD_REPO ?? join(import.meta.dirname, "../../../civicsmith-copy");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1700, height: 1400 } });
  await page.goto(pathToFileURL(join(old, "docs/development/ux-substrate/layouts.html")).href);
  await page.waitForFunction(() => window.CS_WALK);
  await page.evaluate(
    ([id, dev, look]) => {
      document.documentElement.dataset.theme = look;
      Object.assign(window.CS_WALK.st, { mode: "screen", id, ai: true, dev, step: 0 });
      window.CS_WALK.draw();
      // The design's page shows a screen in a small window: open it to its whole height and size.
      for (let e = document.querySelector("#vscale .mk-page"); e && e !== document.body; e = e.parentElement)
        Object.assign(e.style, { maxHeight: "none", height: "auto", overflow: "visible", transform: "none" });
    },
    [screen, device, theme],
  );
  await (await page.$("#vscale .mk-page")).screenshot({ path: out });
} finally {
  await browser.close();
}
