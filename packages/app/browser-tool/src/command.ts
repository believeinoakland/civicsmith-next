// The one command: it writes the tool's folder for each browser, to be loaded by hand by whoever tries it.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { parseToolVersion, type ToolBrowser } from "@civicsmith/tool-browser-capture";
import { buildTool } from "../contract.ts";

const BROWSERS: Readonly<Record<ToolBrowser, true>> = { chrome: true, edge: true, firefox: true, safari: true };

const [stated, folder] = process.argv.slice(2);
const version = parseToolVersion(stated);
if (!version.ok || folder === undefined) {
  console.error("build <version, such as 0.1> <folder>: writes the browser tool into <folder>/<browser>");
  process.exit(2);
}
for (const browser of Object.keys(BROWSERS) as ToolBrowser[])
  for (const [name, bytes] of await buildTool(browser, version.value)) {
    const path = resolve(folder, browser, name);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
  }
console.log(`Written: ${join(resolve(folder), `{${Object.keys(BROWSERS).join(",")}}`)}`);
