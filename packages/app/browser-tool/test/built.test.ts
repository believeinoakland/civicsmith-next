// The tool as it is built: what each browser is given, and Chromium running it as it is loaded by hand, its button
// pressed and its own page's buttons after it.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { BROWSER_TOOL_WORDS as WORDS } from "@civicsmith/edge-words";
import { GIVE_PATH, PRESSED_FILE, type ToolVersion } from "@civicsmith/tool-browser-capture";
import { build } from "esbuild";
import { buildTool } from "../contract.ts";
import { chromium, type Site, type Tab } from "./chromium.ts";

const VERSION = "1.0" as ToolVersion;

// canon:5xtc28 — `app/browser-tool`: the browser tool as each browser runs it
test("each browser is given every file that its manifest and page name, and Edge's names no other browser", async () => {
  for (const browser of ["chrome", "edge", "firefox", "safari"] as const) {
    const files = await buildTool(browser, VERSION);
    const text = (name: string): string => new TextDecoder().decode(files.get(name));
    const manifest = JSON.parse(text("manifest.json"));
    const linked = [...text("tool.html").matchAll(/(?:src|href)="([^"]+)"/g)].map(([, name = ""]) => name);
    for (const name of [PRESSED_FILE, ...Object.values<string>(manifest.icons), ...linked])
      assert.ok(files.has(name), `${browser}: ${name}`);
    if (browser === "edge")
      for (const name of files.keys())
        if (!name.endsWith(".png")) assert.doesNotMatch(text(name), /firefox|mozilla|gecko|safari|google/i, name);
  }
});

/** The least that stands for a team's page: it takes a copy as the real one does, and keeps what it was given. */
const GIVE = `
import { receiveCopy } from "@civicsmith/tool-browser-capture";
globalThis.views = [];
receiveCopy({
  opener: opener && { say: (says, to) => opener.postMessage(says, to) },
  onSaid: (listener) => addEventListener("message", ({ data, origin, source }) => source === opener && listener(data, origin)),
  signedIn: () => true,
  takesAddress: async (address) => ({ ok: true, value: { address, unprotected: false } }),
  after: (milliseconds, then) => { const timer = setTimeout(then, milliseconds); return () => clearTimeout(timer); },
  show: (view) => views.push(view),
});
`;
const [SOURCE, TEAM] = ["https://records.example.org", "https://team.example"];

/** Waits until the page's title says the state, and answers all that the page shows. */
async function shows(tab: Tab, at: keyof typeof WORDS): Promise<string> {
  for (const until = Date.now() + 30_000; ; await new Promise((resolve) => setTimeout(resolve, 20))) {
    if ((await tab.run("document.querySelector('h1')?.textContent")) === WORDS[at])
      return String(await tab.run("document.querySelector('main').innerText"));
    if (Date.now() > until) throw new Error(`${at} was never shown`);
  }
}

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
test("in Chromium a member keeps their team and gives it one page by one press", async () => {
  const folder = mkdtempSync(join(tmpdir(), "browser-tool-"));
  for (const [name, bytes] of await buildTool("chrome", VERSION)) {
    mkdirSync(dirname(join(folder, name)), { recursive: true });
    writeFileSync(join(folder, name), bytes);
  }
  const { outputFiles } = await build({
    stdin: { contents: GIVE, resolveDir: fileURLToPath(new URL("..", import.meta.url)) },
    bundle: true,
    minify: true,
    write: false,
    format: "iife",
  });
  const give = String(outputFiles[0]?.text).replaceAll("</script", "<\\/script");
  const browser = await chromium();
  try {
    const page =
      (body: string): Site =>
      (_, response) =>
        void response.writeHead(200, { "content-type": "text/html" }).end(`<!DOCTYPE html>${body}`);
    browser.sites.set("records.example.org", page("<title>Minutes</title><p>words</p><p hidden>secret</p>"));
    browser.sites.set("team.example", (request, response) =>
      page(request.url === GIVE_PATH ? `<script>${give}</script>` : '<meta name="civicsmith-team" content="The team">')(
        request,
        response,
      ),
    );

    type Target = { readonly targetId: string; readonly url: string };
    const { id } = await browser.send("Extensions.loadUnpacked", { path: folder });
    // A press before the tool's script has said that it hears one is lost.
    for (let hears = false; !hears; await new Promise((resolve) => setTimeout(resolve, 20))) {
      const { targetInfos } = await browser.send("Target.getTargets");
      const script = (targetInfos as readonly Target[]).find(({ url }) => url.endsWith(`/${PRESSED_FILE}`));
      if (script === undefined) continue;
      const { sessionId } = await browser.send("Target.attachToTarget", { targetId: script.targetId, flatten: true });
      const expression = "chrome.action.onClicked.hasListeners()";
      const { result } = await browser.send("Runtime.evaluate", { expression }, String(sessionId));
      hears = (result as { value?: unknown }).value === true;
      await browser.send("Target.detachFromTarget", { sessionId });
    }
    /** Presses the tool's button on a page, and answers the tool's own page. */
    const press = async (address: string): Promise<Tab> => {
      await browser.tab(address);
      const { targetInfos } = await browser.send("Target.getTargets", { filter: [{ type: "tab" }] });
      const tab = (targetInfos as readonly Target[]).find(({ url }) => url === address);
      await browser.send("Extensions.triggerAction", { id, targetId: tab?.targetId });
      return browser.appears((url) => url.includes("/tool.html"));
    };
    const act = (tab: Tab, name: string) => tab.run(`document.querySelector('[data-act="${name}"]').click()`);

    const keeps = await press(`${TEAM}/`);
    const found = await shows(keeps, "at.before");
    for (const said of [WORDS["team.none_kept"], WORDS["team.any_site_can_say"], "The team", TEAM])
      assert.ok(found.includes(said), said);
    await act(keeps, "keep");
    assert.ok((await shows(keeps, "at.cannot")).includes(WORDS["cannot.teams_own_page"]));

    const tool = await press(`${SOURCE}/minutes`);
    const before = await shows(tool, "at.before");
    for (const said of [
      "Minutes",
      `${SOURCE}/minutes`,
      WORDS["takes.words_shown"],
      WORDS["leaves.cookies_and_passwords"],
      WORDS["cost.source_sees_your_address"],
      TEAM,
    ])
      assert.ok(before.includes(said), said);
    await act(tool, `give ${TEAM}`);
    const team = await browser.appears((url) => url === TEAM + GIVE_PATH);
    assert.ok((await shows(tool, "at.given")).includes(`${WORDS["left_out.hidden"]}: 1`));
    const copy = String(await team.run("new TextDecoder().decode(views.at(-1).copy.bytes)"));
    assert.match(copy, /words/);
    assert.doesNotMatch(copy, /secret/);

    // Loaded again it has nothing to look at, one press being for one page, and says nothing of what was given.
    await tool.go(String(await tool.run("location.href")));
    assert.ok((await shows(tool, "at.cannot")).includes(WORDS["cannot.not_pressed"]));
  } finally {
    await browser.close();
    rmSync(folder, { recursive: true });
  }
});
