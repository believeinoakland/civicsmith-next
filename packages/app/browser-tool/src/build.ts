// The tool made for one browser: its scripts bundled, and the rest laid beside them.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { BROWSER_TOOL_WORDS } from "@civicsmith/edge-words";
import {
  type ManifestWordKey,
  PRESSED_FILE,
  type ToolBrowser,
  type ToolVersion,
  toolManifest,
} from "@civicsmith/tool-browser-capture";
import { type AssetName, assetFile } from "@civicsmith/ui-assets";
import { type BuildOptions, build } from "esbuild";
import type { ToolFiles } from "../contract.ts";
import { PAGE } from "./browser.ts";
import { ICON_SIZES } from "./sizes.ts";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const iconOf = (size: number): string => `icons/${size}.png`;

const LOOK: readonly AssetName[] = ["look.css", "mark.svg"];

const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
const json = (value: unknown): Uint8Array => utf8(`${JSON.stringify(value, null, 2)}\n`);
const own = async (name: string): Promise<Uint8Array> => new Uint8Array(await readFile(new URL(name, import.meta.url)));

/** Bundles one script. The functions that the tool hands to a page go there as their own text, so nothing may be set
 *  here that writes a helper into each function (`keepNames`): the page has no such helper. */
async function script(entry: Pick<BuildOptions, "stdin" | "entryPoints">): Promise<Uint8Array> {
  const { outputFiles } = await build({
    ...entry,
    absWorkingDir: HERE,
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    target: "es2023",
    charset: "ascii",
    logLevel: "silent",
  });
  const [made] = outputFiles;
  if (made === undefined) throw new Error("the bundler made no script");
  return made.contents;
}

/** The page's script, begun with the browser and the words, which the program of a page doesn't bring by itself. */
const pageScript = (browser: ToolBrowser): Promise<Uint8Array> =>
  script({
    stdin: {
      contents: `import { openPage } from "./page.ts";
void openPage(${JSON.stringify(browser)}, ${JSON.stringify(BROWSER_TOOL_WORDS)});`,
      resolveDir: HERE,
      sourcefile: "tool.js",
    },
  });

/** The words of the manifest, as a browser reads them for the member's language. */
const messages = (): Uint8Array => {
  const keys: Readonly<Record<ManifestWordKey, true>> = { tool_name: true, tool_description: true };
  const said = (Object.keys(keys) as ManifestWordKey[]).map((key) => [key, { message: BROWSER_TOOL_WORDS[key] }]);
  return json(Object.fromEntries(said));
};

export async function buildTool(browser: ToolBrowser, version: ToolVersion): Promise<ToolFiles> {
  const manifest = toolManifest(browser, version);
  const icons = Object.fromEntries(ICON_SIZES.map((size) => [size, iconOf(size)]));
  const page = new TextDecoder().decode(await own(PAGE)).replaceAll("{tool_name}", BROWSER_TOOL_WORDS.tool_name);
  const files = new Map<string, Uint8Array>([
    ["manifest.json", json({ ...manifest, icons, action: { ...Object(manifest.action), default_icon: icons } })],
    ["_locales/en/messages.json", messages()],
    [PRESSED_FILE, await script({ entryPoints: ["pressed.ts"] })],
    ["tool.js", await pageScript(browser)],
    [PAGE, utf8(page)],
    ["tool.css", await own("tool.css")],
  ]);
  for (const name of LOOK) files.set(name, new Uint8Array(await readFile(assetFile(name))));
  for (const size of ICON_SIZES) files.set(iconOf(size), await own(iconOf(size)));
  return files;
}
