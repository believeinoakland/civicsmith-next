// Draws the tool's icons from the mark of `ui/assets`: white on the accent's own color, so that it is seen on a light bar
// and a dark one. The mark's parts stay at every size. It is run by hand when the mark changes, by the command that
// `tools/checks/built-files.json` names, with Chromium as `CHROMIUM` says or where it is commonly found.
// canon:rjceq5 — The mark: the wordmark with a plumb bob
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assetFile, COLORS } from "@civicsmith/ui-assets";
import { ICON_SIZES } from "./sizes.ts";

const PROGRAM = [process.env.CHROMIUM, "/opt/pw-browsers/chromium", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(
  (path) => path !== undefined && existsSync(path),
);
if (PROGRAM === undefined) throw new Error("drawing the icons needs Chromium: name its program in CHROMIUM");

const { accent, "on-accent": white } = COLORS.light;
const mark = readFileSync(assetFile("mark.svg"), "utf8");
const [, shape] = /<path d="([^"]+)"/.exec(mark) ?? [];
const [, box] = /viewBox="([^"]+)"/.exec(mark) ?? [];
if (shape === undefined || box === undefined) throw new Error("the mark is not drawn as it was");
const [left, top, side] = box.split(" ");

/** The part of an icon's side that is left free on each side of the mark. */
const FREE = 0.06;
const page = `<!DOCTYPE html><pre></pre><script>
for (const size of ${JSON.stringify(ICON_SIZES)}) {
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  const to = canvas.getContext("2d");
  to.fillStyle = "${accent}";
  to.beginPath();
  to.roundRect(0, 0, size, size, size * 0.18);
  to.fill();
  to.translate(size * ${FREE}, size * ${FREE});
  to.scale((size * ${1 - 2 * FREE}) / ${side}, (size * ${1 - 2 * FREE}) / ${side});
  to.translate(-${left}, -${top});
  to.fillStyle = "${white}";
  to.fill(new Path2D("${shape}"));
  document.querySelector("pre").append(size + " " + canvas.toDataURL("image/png") + "\\n");
}
</script>`;

const folder = mkdtempSync(join(tmpdir(), "browser-tool-icons-"));
writeFileSync(join(folder, "icons.html"), page);
const says = execFileSync(
  PROGRAM,
  [
    "--headless",
    "--dump-dom",
    "--disable-background-networking",
    "--disable-component-update",
    `--user-data-dir=${join(folder, "profile")}`,
    ...(process.getuid?.() === 0 ? ["--no-sandbox"] : []),
    `file://${join(folder, "icons.html")}`,
  ],
  { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
);
rmSync(folder, { recursive: true, force: true });
const drawn = [...says.matchAll(/^(?:.*<pre>)?(\d+) data:image\/png;base64,(\S+)$/gm)];
if (drawn.length !== ICON_SIZES.length) throw new Error("the browser did not draw every icon");
for (const [, size, bytes = ""] of drawn)
  writeFileSync(new URL(`icons/${size}.png`, import.meta.url), Buffer.from(bytes, "base64"));
