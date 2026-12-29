// Real scans: letters, print and handwriting of the Library of Congress, whose words volunteers wrote out and checked. The
// pages and the lines to look for are the set `old_scans` of olmOCR-bench (https://huggingface.co/datasets/allenai/olmOCR-bench,
// ODC-BY 1.0), which stays out of this repository. A folder holds them: `t.jsonl`, and `png/<id>.png`, each page in grey
// with 1,800 dots on its longer side (`pdftoppm -gray -png -singlefile -scale-to 1800`).
//   node --no-warnings tools/ai-first-tests/scans.ts --folder=<path> --pages=<id,id|print|hand|mixed> [--model=] [--most=] [--real-ai] [--poor]
// With `--form=<scan_typed|scan_handwritten> --to=<folder>` it asks nothing, and writes these pages as a folder of `papers.ts`.
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { instructionsFor } from "../../packages/fleet/agent/contract.ts";
import { drawSet } from "../../packages/found/ai-gate/contract.ts";
import { sha256 } from "../../packages/found/ai-gate/test/support.ts";
import { guard, newLedger, statedCost } from "./guard.ts";
import { PROTOCOLS } from "./protocols.ts";
import { DOORS, overHttps, sent } from "./send.ts";
import { inDollars, lowered, MODEL, modelOf, TRIAL, TRIAL_WRITES } from "./settings.ts";

const here = dirname(fileURLToPath(import.meta.url));
const given = process.argv.slice(2);
const unknown = given.find((one) => !/^--(real-ai|poor|(folder|pages|model|most|again|protocol|to|form)=.+)$/.test(one));
if (unknown !== undefined) throw new Error(`there is no option ${unknown}`);
const option = (name: string): string | undefined => given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
const [isReal, isPoor] = [given.includes("--real-ai"), given.includes("--poor")];
const folder = option("folder") ?? "";
const model = option("model") ?? MODEL;
const { provider } = modelOf(model);
const CEILING = lowered(TRIAL, option("most"));

/** By eye: what is typed or printed, and what has both that and handwriting. The rest is handwritten. */
const PRINT = "2 6 9 10 11 15 16 17 23 24 25 28 31 36 58 59 60 61 62 63 64 65 67 68 69 70 71 72 73 75".split(" ");
const MIXED = "18 22 74 78 88 90 94 95".split(" ");
/** `o…` and `r…`: papers of today's offices, made into poor copies or scanned by the office itself. */
const kindOf = (id: string): "print" | "mixed" | "hand" | "office" | "office_scan" => (id.startsWith("o") ? "office" : id.startsWith("r") ? "office_scan" : PRINT.includes(id) ? "print" : MIXED.includes(id) ? "mixed" : "hand");

type Line = { readonly id: string; readonly pdf: string; readonly type: string; readonly text?: string; readonly max_diffs: number; readonly case_sensitive?: boolean };
const all: readonly (Line & { readonly page: string })[] = readFileSync(join(folder, "t.jsonl"), "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line))
  .map((one) => ({ ...one, page: one.pdf.replace(/^.*\/|\.pdf$/g, "") }));
const asked = option("pages") ?? "print";
// Page numbers and headings are left out by that test's own rule, and here every line is to be copied: only what must stand counts.
/** Lines that the set has otherwise than their page, looked up there on 28 December 2026. */
const WRONG = ["6_449898", "28_340776", "60_469381", "61_77136", "68_700993", "70_365784"];
/** Handwritten lines that the set has otherwise than their page, put right from it on 29 December 2026: the set's words, the page's. */
const MENDED: { readonly [id: string]: readonly (readonly [string, string])[] } = {
  "52_323921": [["manner of", "manners of"]],
  "52_987017": [["Lytler", "Tytler"]],
  "79_833267": [["needs necessities", "necessities"]], // two words are crossed out there, and neither is "needs"
  "79_981524": [["in the city", "in this city"], ["her home", "her house"], ["who also had", "who had"]],
};
const mended = (id: string, text = ""): string =>
  (MENDED[id] ?? []).reduce((now, [from, into]) => {
    if (!now.includes(from)) throw new Error(`the line ${id} no longer says ${from}`);
    return now.replace(from, into);
  }, text);
const lines = all.filter(({ id, type }) => type === "present" && !WRONG.includes(id)).map((one) => ({ ...one, text: mended(one.id, one.text) }));
const ids = /^(print|hand|mixed)$/.test(asked) ? [...new Set(lines.map(({ page }) => page))].filter((id) => kindOf(id) === asked) : asked.split(",");
const [to, form] = [option("to"), option("form")];
if (to !== undefined) {
  mkdirSync(join(to, "png"), { recursive: true });
  const items = ids.map((id) => {
    const texts = lines.filter(({ page }) => page === id).map(({ text }) => text);
    if (texts.length === 0) throw new Error(`the set has no line of page ${id}`);
    const png = join(folder, "png", `${id}.png`);
    const page = createHash("sha256").update(readFileSync(png)).digest("hex");
    copyFileSync(png, join(to, "png", `${page}.png`));
    return { form, page, expects: [{ ability: "picture_reading", check: "copied", texts }] };
  });
  writeFileSync(join(to, "items.json"), JSON.stringify(items, null, 1));
  writeFileSync(join(to, "passages.json"), "{}");
  process.exit();
}

const set = drawSet("x".repeat(40), 1, sha256, instructionsFor);
const item = set.ok ? set.set.items.find(({ form }) => form === "page_clear") : undefined;
if (item === undefined) throw new Error("no page's item");
const protocol = option("protocol");
if (protocol !== undefined && PROTOCOLS[protocol]?.words === undefined) throw new Error(`there is no protocol of words ${protocol}`);
const told = protocol === undefined ? item.told : `${item.told}\n\n${PROTOCOLS[protocol]?.words}`;
const ASK = "Copy out this page.";

function query(png: string): object {
  if (provider === "openai")
    return {
      ...{ model, instructions: told, max_output_tokens: TRIAL_WRITES, store: false, stream: false },
      input: [{ role: "user", content: [{ type: "input_text", text: ASK }, { type: "input_image", detail: "high", image_url: `data:image/png;base64,${png}` }] }],
    };
  if (provider === "anthropic")
    return {
      ...{ model, system: told, max_tokens: TRIAL_WRITES, stream: false },
      messages: [{ role: "user", content: [{ type: "text", text: ASK }, { type: "image", source: { type: "base64", media_type: "image/png", data: png } }] }],
    };
  return {
    ...{ model, max_tokens: TRIAL_WRITES, stream: false },
    messages: [
      { role: "system", content: told },
      { role: "user", content: [{ type: "text", text: ASK }, { type: "image_url", image_url: { url: `data:image/png;base64,${png}` } }] },
    ],
  };
}
// biome-ignore lint/suspicious/noExplicitAny: three providers' answers, read for their words alone
const wordsOf = (a: any): string =>
  provider === "openai"
    ? (a?.output ?? []).flatMap((one: any) => one.content ?? []).map((one: any) => one.text ?? "").join("")
    : provider === "anthropic"
      ? (a?.content ?? []).map((one: any) => one.text ?? "").join("")
      : (a?.choices?.[0]?.message?.content ?? "");

/** Letters and digits alone: those who wrote the pages out put spaces, stops and capitals right as they went, and a model
 *  that copies them as they stand is not to lose by it. */
const plain = (text: string): string => text.normalize("NFKC").toLowerCase().replace(/&/g, "and").replace(/[^\p{L}\p{N}]/gu, "");
/** The place in a text nearest to a line, and how many characters it is off. */
function nearest(text: string, line: string): { readonly off: number; readonly found: string } {
  let row = Array.from({ length: text.length + 1 }, () => 0);
  let from = Array.from({ length: text.length + 1 }, (_, at) => at);
  for (let n = 1; n <= line.length; n++) {
    const [next, start] = [[n], [0]];
    for (let at = 1; at <= text.length; at++) {
      const ways = [(row[at - 1] as number) + (text[at - 1] === line[n - 1] ? 0 : 1), (row[at] as number) + 1, (next[at - 1] as number) + 1];
      const best = Math.min(...ways);
      next.push(best);
      start.push(best === ways[0] ? (from[at - 1] as number) : best === ways[1] ? (from[at] as number) : (start[at - 1] as number));
    }
    [row, from] = [next, start];
  }
  const off = Math.min(...row);
  const end = row.indexOf(off);
  return { off, found: text.slice(from[end], end) };
}

function scored(id: string, answer: string): Pick<Result, "isShaped" | "came"> {
  let read: string[] | null = null;
  try {
    const { lines: got } = JSON.parse(answer.slice(answer.indexOf("{"), answer.lastIndexOf("}") + 1));
    if (Array.isArray(got)) read = got.map(String);
  } catch {}
  const text = plain((read ?? [answer]).join("\n"));
  const came = lines
    .filter(({ page }) => page === id)
    .map((one) => {
      const wanted = plain(one.text ?? "");
      const { off, found } = nearest(text, wanted);
      const how = off === 0 ? "right" : /illegible/.test(found) ? "marked" : off <= wanted.length * 0.4 ? "misread" : "missing";
      return { line: one.text ?? "", how, off, found } as const;
    });
  return { isShaped: read !== null, came };
}

const scratch = mkdtempSync(join(tmpdir(), "ai-scans-"));
const ledger = isReal ? join(here, "ledger", "real.jsonl") : join(scratch, "ledger");
if (!isReal) newLedger(ledger);
const stop = join(here, "ledger", "STOP");
const already = guard({ ledger, stop }).spent();
const held = guard({ ledger, stop, model, mostWritten: TRIAL_WRITES, mostBytes: 12_000_000, pictures: true, ceilings: { step: CEILING, all: already + CEILING } });
const { FIRST_TESTS_ACCOUNT: account = "", FIRST_TESTS_GATEWAY: gateway = "", FIRST_TESTS_KEY_ALIAS: key = "" } = process.env;
if (isReal && !(account && gateway && key)) throw new Error("FIRST_TESTS_ACCOUNT, FIRST_TESTS_GATEWAY and FIRST_TESTS_KEY_ALIAS are to be set");
const HEADERS = {
  ...(provider === "anthropic" ? { "anthropic-version": "2023-06-01" } : {}),
  ...{ "cf-aig-no-wholesale": "true", "cf-aig-collect-log": "false", "cf-aig-collect-log-payload": "false", "cf-aig-skip-cache": "true", "cf-aig-max-attempts": "1" },
};
/** The stand-in: every line as it is to be, or nothing of use. */
function standIn(id: string): Response {
  const text = JSON.stringify({ lines: isPoor ? ["I would rather not."] : lines.filter(({ page }) => page === id).map((one) => one.text) });
  const [input, output] = [900, 300];
  if (provider === "openai") return Response.json({ output: [{ type: "message", content: [{ type: "output_text", text }] }], usage: { input_tokens: input, input_tokens_details: { cached_tokens: 0 }, output_tokens: output } });
  if (provider === "anthropic") return Response.json({ content: [{ type: "text", text }], usage: { input_tokens: input, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, output_tokens: output } });
  return Response.json({ choices: [{ message: { content: text } }], usage: { prompt_tokens: input, completion_tokens: output, total_tokens: input + output } });
}
const step = `scans-${Date.now()}`;
const began = Date.now();
type Result = { readonly id: string; readonly kind: string; readonly ms: number; readonly cost: number | null; readonly answer: string; readonly isShaped: boolean; readonly came: readonly { readonly line: string; readonly how: "right" | "misread" | "marked" | "missing"; readonly off: number; readonly found: string }[] };
async function read(id: string): Promise<Result> {
  const png = readFileSync(join(folder, "png", `${id}.png`)).toString("base64");
  const at = Date.now();
  const out = isReal ? overHttps({ account, gateway, key }) : async () => standIn(id);
  const response = await sent(held, out, { step, provider, endpoint: DOORS[provider], headers: HEADERS, query: query(png) }, (line) => {
    if (!line.startsWith("sent: status 200, $")) console.log(`  ${id}: ${line.slice(0, 260)}`);
  });
  // What wasn't asked, or was refused, is no page badly read.
  if (!response.ok) throw new Error(`status ${response.status}`);
  const whole = await response.json().catch(() => null);
  const answer = wordsOf(whole);
  return { id, kind: kindOf(id), ms: Date.now() - at, cost: statedCost(model, whole), answer, ...scored(id, answer) };
}
const results: Result[] = [];
/** `--again=<file>`: the answers of an earlier run are scored anew, and nothing is asked. */
const again = option("again");
if (again !== undefined) for (const one of JSON.parse(readFileSync(again, "utf8")).results as Result[]) results.push({ ...one, kind: kindOf(one.id), ...scored(one.id, one.answer) });
const waiting = again === undefined ? [...ids] : [];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    // One that fails takes nothing from the others, which are paid for.
    for (let id = waiting.shift(); id !== undefined; id = waiting.shift())
      try {
        results.push(await read(id));
      } catch (failure) {
        process.exitCode = 1;
        console.error(`  ${id}: not read: ${failure instanceof Error ? failure.message : "unknown"}`);
      }
  }),
);
results.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
console.log(`${model}, ${isReal ? "asked" : "a stand-in"}: ${results.length} pages, ${Math.round((Date.now() - began) / 1000)} s; the guard's count ${inDollars(held.spent() - already)}, stated ${inDollars(results.reduce((sum, { cost }) => sum + (cost ?? 0), 0))}`);
for (const kind of ["print", "mixed", "hand", "office", "office_scan"]) {
  const own = results.filter((one) => one.kind === kind);
  if (own.length === 0) continue;
  const count = (how: string): number => own.flatMap(({ came }) => came).filter((one) => one.how === how).length;
  const times = own.map(({ ms }) => ms).sort((a, b) => a - b);
  console.log(`  ${kind}: ${own.length} pages, ${own.filter(({ came, isShaped }) => isShaped && came.every(({ how }) => how === "right")).length} flawless, ${own.filter(({ isShaped }) => !isShaped).length} not in form; of ${own.flatMap(({ came }) => came).length} lines: ${count("right")} right, ${count("misread")} misread and unmarked, ${count("marked")} marked, ${count("missing")} missing; ${times[Math.floor(times.length / 2)]} ms`);
}
if (isReal || again !== undefined) {
  mkdirSync(join(here, "ledger"), { recursive: true });
  const file = again ?? join(here, "ledger", `scans-${new Date().toISOString().replaceAll(":", "-")}.json`);
  writeFileSync(file, JSON.stringify({ model, protocol, results }, null, 1));
  console.log(file);
}
