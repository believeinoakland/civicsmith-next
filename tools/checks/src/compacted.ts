// Whether a worker was compacted, and how large its context grew, read from the transcripts Claude Code keeps on the
// machine it ran on. What a compacted worker made isn't trusted (harvest map §6 items 482 and 486).
//
//   node tools/checks/src/compacted.ts              this session and every worker it started
//   node tools/checks/src/compacted.ts self         this session alone
//   node tools/checks/src/compacted.ts "<mark>"...  the workers whose prompts have the line "Worker mark: <mark>"
//
// One line each: OK, COMPACTED or NOT FOUND, the largest context in thousands of tokens, the label; with no arguments,
// a total last. Exits 0 if none was compacted, 3 if one was, 2 if a transcript wasn't found.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";

type Entry = {
  type?: string;
  subtype?: string;
  isCompactSummary?: boolean;
  message?: { id?: string; content?: string | { text?: string }[]; usage?: Record<string, unknown> };
};

/** A fall of the context by this much, from this size, is a compaction even where no entry says so. */
const FALL = 0.7;
const LARGE = 300_000;

const projects = join(process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), ".claude"), "projects");
const files = existsSync(projects)
  ? readdirSync(projects, { recursive: true, encoding: "utf8" })
      .filter((path) => path.endsWith(".jsonl") && basename(path) !== "journal.jsonl")
      .map((path) => join(projects, path))
  : [];
const workers = files.filter((path) => basename(path).startsWith("agent-"));

function entries(path: string): Entry[] {
  return readFileSync(path, "utf8")
    .split("\n")
    .flatMap((line) => {
      try {
        return [JSON.parse(line) as Entry];
      } catch {
        return []; // The last line, while it is being written.
      }
    });
}

/** The mark in a worker's own prompt, before its first answer: one that its later reading or output names isn't its.
 *  Claude Code may indent the prompt that a workflow gives. */
function markOf(path: string): string | undefined {
  for (const line of readFileSync(path, "utf8").split("\n", 100)) {
    const { type, message } = (line ? JSON.parse(line) : {}) as Entry;
    if (type === "assistant") return undefined;
    if (type !== "user") continue;
    const content = message?.content;
    const text = typeof content === "string" ? content : content?.map((part) => part.text ?? "").join("\n");
    const mark = text?.match(/^ *Worker mark: (.+)$/m)?.[1];
    if (mark) return mark;
  }
  return undefined;
}

function read(path: string): { peak: number; compacted: boolean } {
  let [peak, before, compacted] = [0, 0, false];
  const seen = new Set<string>();
  for (const { type, subtype, isCompactSummary, message } of entries(path)) {
    if (subtype === "compact_boundary" || isCompactSummary) compacted = true;
    // One message stands in several entries, each with the same usage.
    if (type !== "assistant" || !message?.usage || seen.has(message.id ?? "")) continue;
    if (message.id) seen.add(message.id);
    const { input_tokens, cache_read_input_tokens, cache_creation_input_tokens } = message.usage;
    const size = [input_tokens, cache_read_input_tokens, cache_creation_input_tokens]
      .map((n) => Number(n ?? 0))
      .reduce((a, b) => a + b);
    if (size === 0) continue;
    if (before > LARGE && size < before * FALL) compacted = true;
    before = size;
    peak = Math.max(peak, size);
  }
  return { peak, compacted };
}

/** The label Claude Code keeps beside a worker's transcript. */
function labelOf(path: string): string {
  const meta = path.replace(/\.jsonl$/, ".meta.json");
  const label = existsSync(meta) ? JSON.parse(readFileSync(meta, "utf8")).description : undefined;
  return markOf(path) ?? label ?? basename(path, ".jsonl");
}

const session = process.env.CLAUDE_CODE_SESSION_ID ?? "none";
const asked = process.argv.slice(2);
const own = files.filter((path) => basename(path) === `${session}.jsonl`);
const found: { label: string; paths: string[] }[] =
  asked.length === 0 || asked[0] === "self"
    ? [
        { label: "this session", paths: own },
        ...(asked.length > 0
          ? []
          : workers
              .filter((path) => dirname(path).split(/[\\/]/).includes(session))
              .map((path) => ({ label: labelOf(path), paths: [path] }))),
      ]
    : asked.map((mark) => ({ label: mark, paths: [] as string[] }));
if (asked.length > 0 && asked[0] !== "self")
  for (const path of workers) found.find(({ label }) => label === markOf(path))?.paths.push(path);

let [compacted, missing, largest] = [0, 0, 0];
for (const { label, paths } of found) {
  // A workflow that is resumed may start a worker again with the same prompt: each of them counts.
  const all = paths.map(read);
  const peak = Math.max(0, ...all.map((r) => r.peak));
  const state = peak === 0 ? "NOT FOUND" : all.some((r) => r.compacted) ? "COMPACTED" : "OK";
  if (state === "COMPACTED") compacted++;
  if (state === "NOT FOUND") missing++;
  largest = Math.max(largest, peak);
  console.log(`${state} ${Math.round(peak / 1000)}K ${label}`);
}
if (asked.length === 0)
  console.log(
    `${compacted} of ${found.length} compacted, ${missing} not found; the largest ${Math.round(largest / 1000)}K`,
  );
process.exitCode = missing > 0 ? 2 : compacted > 0 ? 3 : 0;
