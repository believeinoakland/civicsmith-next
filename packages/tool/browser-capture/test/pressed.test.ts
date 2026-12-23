// The tool as Chromium runs it: bundled, installed with its own manifest, pressed by the member, and handing the page
// over to a team's page in another tab. What stands here for the tool's entry and for the team's page is the least that
// binds the two sides to a browser.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { GIVE_PATH, PRESSED_FILE, type ToolVersion, toolManifest } from "../contract.ts";
import { chromium, type Tab } from "./chromium.ts";

const CONTRACT = fileURLToPath(new URL("../contract.ts", import.meta.url));

const TOOL = `
import { readPublicAddress } from "@civicsmith/intake-fetch";
import { startTool } from ${JSON.stringify(CONTRACT)};
const tabId = Number(new URLSearchParams(location.search).get("tab"));
let team = null;
globalThis.views = [];
globalThis.given = [];
globalThis.tool = startTool({
  browser: "chrome",
  version: chrome.runtime.getManifest().version,
  privateWindow: chrome.extension.inIncognitoContext,
  inPage: async (func, args) => {
    try {
      const [{ result }] = await chrome.scripting.executeScript({ target: { tabId }, func, args });
      return { ok: true, value: result };
    } catch (error) {
      return { ok: false, code: /No tab/.test(error.message) ? "page_gone" : "closed_to_tools" };
    }
  },
  readAddress: readPublicAddress,
  open: (address) => {
    team = window.open(address);
    return team && { say: (says, to) => team.postMessage(says, to), closed: () => team.closed };
  },
  onSaid: (listener) => addEventListener("message", ({ data, origin, source }) => source === team && listener(data, origin)),
  onClosing: (listener) => addEventListener("pagehide", listener),
  kept: async () => (await chrome.storage.local.get("teams")).teams ?? null,
  keep: (teams) => chrome.storage.local.set({ teams }).then(() => true, () => false),
  save: async () => false,
  after: (milliseconds, then) => { const timer = setTimeout(then, milliseconds); return () => clearTimeout(timer); },
  show: (view) => views.push(view),
  clock: Date,
  randomness: { fill: (bytes) => crypto.getRandomValues(bytes) },
});
globalThis.looked = tool.look();
`;
const PRESSED = `chrome.action.onClicked.addListener((tab) => chrome.tabs.create({ url: "tool.html?tab=" + tab.id }));`;
const GIVE = `
import { readPublicAddress } from "@civicsmith/intake-fetch";
import { receiveCopy } from ${JSON.stringify(CONTRACT)};
globalThis.views = [];
receiveCopy({
  opener: opener && { say: (says, to) => opener.postMessage(says, to) },
  onSaid: (listener) => addEventListener("message", ({ data, origin, source }) => source === opener && listener(data, origin)),
  signedIn: () => true,
  takesAddress: async (address) => {
    const read = readPublicAddress(address);
    return read.ok ? { ok: true, value: { address: read.value, unprotected: false } } : read;
  },
  after: (milliseconds, then) => { const timer = setTimeout(then, milliseconds); return () => clearTimeout(timer); },
  show: (view) => views.push(view),
});
`;

const bundled = async (contents: string): Promise<string> => {
  const { outputFiles } = await build({
    stdin: { contents, resolveDir: fileURLToPath(new URL("..", import.meta.url)) },
    bundle: true,
    minify: true,
    write: false,
    format: "iife",
    target: "es2023",
  });
  return outputFiles[0]?.text ?? "";
};

const folder = mkdtempSync(join(tmpdir(), "browser-capture-tool-"));
writeFileSync(join(folder, "manifest.json"), JSON.stringify(toolManifest("chrome", "1.0" as ToolVersion)));
writeFileSync(join(folder, PRESSED_FILE), PRESSED);
writeFileSync(join(folder, "tool.html"), '<!DOCTYPE html><script src="tool.js"></script>');
writeFileSync(join(folder, "tool.js"), await bundled(TOOL));
mkdirSync(join(folder, "_locales/en"), { recursive: true });
writeFileSync(
  join(folder, "_locales/en/messages.json"),
  JSON.stringify({ tool_name: { message: "tool_name" }, tool_description: { message: "tool_description" } }),
);
const give = await bundled(GIVE);

const browser = await chromium();
after(async () => {
  await browser.close();
  rmSync(folder, { recursive: true });
});
const [SOURCE, TEAM] = ["https://records.example.org", "https://team.example"];
const REPORT = Buffer.concat([
  Buffer.from("%PDF-1.4\n"),
  Buffer.alloc(5_000_000, "0123456789"),
  Buffer.from("\n%%EOF"),
]);
browser.sites.set("records.example.org", (request, response) => {
  if (request.url === "/report.pdf") response.writeHead(200, { "content-type": "application/pdf" }).end(REPORT);
  else
    response
      .writeHead(200, {
        "content-type": "text/html",
        "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'",
      })
      .end(`<!DOCTYPE html><title>Minutes</title><p>words</p><p hidden>secret</p><my-part></my-part>
        <script>document.querySelector("my-part").attachShadow({ mode: "closed" }).innerHTML = "<p>within a closed part</p>"</script>`);
});
browser.sites.set("team.example", (request, response) => {
  response.writeHead(200, { "content-type": "text/html" });
  if (request.url === GIVE_PATH)
    response.end(`<!DOCTYPE html><script>${give.replaceAll("</script", "<\\/script")}</script>`);
  else response.end('<!DOCTYPE html><meta name="civicsmith-team" content="The team">');
});

type Target = { readonly targetId: string; readonly url: string };
const { id } = await browser.send("Extensions.loadUnpacked", { path: folder });
// A press before the tool's script has said that it hears one is lost.
for (let hears = false; !hears; await new Promise((resolve) => setTimeout(resolve, 20))) {
  const { targetInfos } = await browser.send("Target.getTargets");
  const script = (targetInfos as readonly Target[]).find(
    ({ url }) => url === `chrome-extension://${id}/${PRESSED_FILE}`,
  );
  if (script === undefined) continue;
  const { sessionId } = await browser.send("Target.attachToTarget", { targetId: script.targetId, flatten: true });
  const expression = "chrome.action.onClicked.hasListeners()";
  const { result } = await browser.send("Runtime.evaluate", { expression }, String(sessionId));
  hears = (result as { value?: unknown }).value === true;
  await browser.send("Target.detachFromTarget", { sessionId });
}

/** Presses the tool's button on a page, as the member does: the browser grants that tab by this alone. */
async function press(address: string): Promise<Tab> {
  await browser.tab(address);
  const { targetInfos } = await browser.send("Target.getTargets", { filter: [{ type: "tab" }] });
  const tab = (targetInfos as readonly Target[]).find(({ url }) => url === address);
  await browser.send("Extensions.triggerAction", { id, targetId: tab?.targetId });
  const page = await browser.appears((url) => url.includes("/tool.html"));
  // The browser names a page's address before it has left the empty one, which is complete and has no script.
  for (const until = Date.now() + 30_000; (await page.run("'looked' in globalThis")) !== true; ) {
    if (Date.now() > until) throw new Error("the tool's page never ran its script");
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  await page.run("looked");
  return page;
}
const lastView = async (tab: Tab): Promise<{ readonly at: string; readonly [key: string]: unknown }> =>
  JSON.parse(
    String(
      await tab.run(
        "JSON.stringify(views.at(-1), (key, one) => key === 'bytes' && typeof one === 'object' ? undefined : one)",
      ),
    ),
  );

/** Gives the page, and answers what each side shows once it is over, and the bytes the team's page has. */
async function given(tool: Tab) {
  await tool.run(`tool.give("${TEAM}")`);
  const team = await browser.appears((url) => url === TEAM + GIVE_PATH);
  await tool.run(
    "new Promise((resolve) => { const ask = () => /given|stopped/.test(views.at(-1).at) ? resolve() : setTimeout(ask, 20); ask() })",
  );
  const bytes = String(
    await team.run(`(async () => {
      const url = URL.createObjectURL(new Blob([views.at(-1).copy.bytes]));
      const read = new FileReader();
      read.readAsDataURL(await (await fetch(url)).blob());
      await new Promise((resolve) => { read.onload = resolve });
      return read.result.split(",")[1];
    })()`),
  );
  return { tool: await lastView(tool), team: await lastView(team), bytes: Buffer.from(bytes, "base64") };
}

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
test("a member keeps their team by a press on its page, then gives it a page and a file by a press on each", async () => {
  const kept = await press(`${TEAM}/`);
  assert.equal((await lastView(kept)).at, "before");
  assert.deepEqual(await kept.run("tool.keepTeam()"), { ok: true, value: true });
  assert.equal((await lastView(kept)).why, "teams_own_page");

  const page = await given(await press(`${SOURCE}/minutes`));
  assert.equal(page.tool.at, "given");
  assert.equal(page.team.at, "received");
  const { offered } = page.team.copy as { offered: { name: string; address: string; left: unknown } };
  assert.deepEqual([offered.name, offered.address], ["Minutes.html", `${SOURCE}/minutes`]);
  assert.deepEqual(offered.left, [
    { what: "scripts", count: 1 },
    { what: "hidden", count: 1 },
  ]);
  const text = page.bytes.toString();
  assert.match(text, /words.*within a closed part/s);
  assert.doesNotMatch(text, /secret/);

  const file = await given(await press(`${SOURCE}/report.pdf`));
  assert.deepEqual([file.tool.at, file.team.at], ["given", "received"]);
  assert.ok(file.bytes.equals(REPORT));
});

test("the browser's own pages are closed to the tool", async () => {
  const tool = await press("chrome://version/");
  assert.deepEqual(await lastView(tool), { at: "cannot", why: "closed_to_tools", found: null });
});
