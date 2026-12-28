// The words of a test's page printed as an ordinary page is, in a common face with serifs, clean or as a poor photocopy. The
// test's own pages are drawn in dots, with a stroke through each zero: this tells a model that can't read those from one
// that can't read a page. For practice alone, since the pictures are drawn by a browser and are in no set.
import { createRequire } from "node:module";

export type Print = "typed" | "copied";
const WIDTH = 1300;
const LINE = 58;

/** Each page as a PNG in base64, in the order given. */
export async function printed(pages: readonly (readonly string[])[], print: Print): Promise<string[]> {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch();
  try {
    const tab = await browser.newPage();
    const out: string[] = [];
    for (const [seed, lines] of pages.entries())
      out.push(
        await tab.evaluate(
          ({ lines, print, seed, WIDTH, LINE }: { lines: string[]; print: string; seed: number; WIDTH: number; LINE: number }) => {
            // biome-ignore lint/suspicious/noExplicitAny: it runs in the browser, whose names aren't known here
            const canvas = (globalThis as any).document.createElement("canvas");
            canvas.width = WIDTH;
            canvas.height = LINE * (lines.length + 2);
            const on = canvas.getContext("2d");
            const isCopy = print === "copied";
            on.fillStyle = isCopy ? "#dedede" : "#fff";
            on.fillRect(0, 0, canvas.width, canvas.height);
            if (isCopy) {
              on.filter = "blur(1.1px)";
              on.rotate(0.008);
            }
            on.fillStyle = isCopy ? "#666" : "#111";
            // Twelve points at two hundred dots to the inch.
            on.font = "33px serif";
            lines.forEach((line, n) => on.fillText(line, 60, LINE * (n + 1.4)));
            if (isCopy) {
              let state = seed * 7919 + 17;
              const chance = () => {
                state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
                return state / 0xffffffff;
              };
              const all = on.getImageData(0, 0, canvas.width, canvas.height);
              for (let at = 0; at < all.data.length; at += 4) {
                const speck = chance() < 0.012 ? -110 : 0;
                const shade = all.data[at] + (chance() - 0.5) * 70 + speck;
                all.data[at] = all.data[at + 1] = all.data[at + 2] = shade;
              }
              on.putImageData(all, 0, 0);
            }
            return canvas.toDataURL("image/png").split(",")[1];
          },
          { lines: [...lines], print, seed, WIDTH, LINE },
        ),
      );
    return out;
  } finally {
    await browser.close();
  }
}
