#!/usr/bin/env node
// canon: the command every session uses to read the canon, and the architecture role uses to change it.
// Hosted: CANON_URL and CANON_TOKEN in the environment. Local (tests, offline work): CANON_DB=<file>.
// The role is given per session as an argument: --as architect | builder (default builder).
// Long text (a fold, a question, an answer) goes in a file, never on the command line.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { hostname } from "node:os";

const USAGE = `canon <command> [args] [--as architect|builder] [--by <session>] [--json]
  ls [key]                 a group's children (the top branches without a key)
  show <key>[,<key>...]    an entry with its path, preamble, properties, overlays, links and last change
  why <key>                its reasons, upward to the principles
  find <words...>          full-text search
  history <key>            the record for a key
  sources <key>            where it came from in the old canon
  from <old id or passage> the entries recorded as coming from it (e.g. from strength.md R40)
  keys <package-key>       the entries a package implements
  questions [state]        open questions and challenges (or: answered, folded)
  pending                  changes waiting for Bob's approval
  fold <file.json>         apply a change (architecture role)
  back-out <change> --reason-file <file>
  withdraw <change> --reason-file <file>   take back a change of yours that waits for Bob
  ask <key|-> <file> [--kind question|challenge|lapse]
  answer <question> <file> [--folded]
  applied <question> <change>   mark an answered question as applied by that change
  cites <key>              code and tests that cite the key (from this repository)
  sync-cites               send this repository's citations to the canon (CI)`;

// Provisional citation form until the commenting standard is written: "canon:k7m2qx" or "canon k7m2qx".
export const CITE_RE = /\bcanon[: ]+([0-9a-hjkmnp-tv-z]{6})\b/g;

function parseArgs(argv) {
  const out = { _: [], as: "builder", json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") out.json = true;
    else if (a === "--folded") out.folded = true;
    else if (a.startsWith("--")) out[a.slice(2)] = argv[++i];
    else out._.push(a);
  }
  return out;
}

async function client(args) {
  const who = { role: args.as, by: args.by || process.env.CANON_BY || `${hostname()}:${process.pid}` };
  if (process.env.CANON_DB) {
    const { openLocal } = await import("../src/d1-node.js");
    const { handle } = await import("../src/app.js");
    const schema = fileURLToPath(new URL("../schema.sql", import.meta.url));
    const env = { DB: openLocal(process.env.CANON_DB, schema), SESSION_TOKEN: "local", BOB_TOKEN: "local-bob" };
    return (method, path, body) => call((req) => handle(req, env), "http://local", "local", who, method, path, body);
  }
  const base = process.env.CANON_URL, token = process.env.CANON_TOKEN;
  if (!base || !token) throw new Error("set CANON_URL and CANON_TOKEN (or CANON_DB for a local canon)");
  return (method, path, body) => call((req) => fetch(req), base, token, who, method, path, body);
}

async function call(send, base, token, who, method, path, body) {
  const req = new Request(new URL(path, base), {
    method,
    headers: { authorization: `Bearer ${token}`, "x-canon-role": who.role, "x-canon-by": who.by, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const res = await send(req);
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.error || res.statusText);
    err.details = data.details;
    throw err;
  }
  return data;
}

const line = (e) => `${e.key}  ${e.kind.padEnd(11)} ${(e.standing || "").padEnd(11)} ${e.title}${e.children ? `  (${e.children})` : ""}`;

function printShow(s) {
  const out = [`${s.key}  ${s.kind} · ${s.standing}${s.status === "retired" ? " · RETIRED" : ""}   ${s.title}`];
  if (s.path.length) out.push(`  in: ${s.path.map((x) => x.title).join(" › ")}`);
  if (s.why) out.push(`  why: ${s.why}`);
  if (s.body) out.push(...s.body.split("\n").map((l) => `  | ${l}`));
  const props = Object.entries(s.properties).map(([n, v]) => `${n}=${v.value}${v.from ? ` (from ${v.from})` : ""}`);
  if (props.length) out.push(`  properties: ${props.join("; ")}`);
  for (const o of s.overlays) out.push(`  overlay: ${o.key} ${o.title}`);
  for (const l of s.links) out.push(`  ${l.rel} → ${l.key} ${l.title}`);
  for (const l of s.linked_from) out.push(`  ${l.rel} ← ${l.key} ${l.title}`);
  for (const a of s.assets) out.push(`  asset: ${a.kind} ${a.object}${a.caption ? ` — ${a.caption}` : ""}`);
  if (s.preamble) out.push(`  group ${s.preamble.key} ${s.preamble.title}: ${s.preamble.why}${s.preamble.body ? ` ${s.preamble.body.replace(/\n/g, " ")}` : ""}`);
  for (const c of s.children) out.push(`    ${line(c)}`);
  if (s.last_change) out.push(`  last change: ${s.last_change.id} ${s.last_change.at.slice(0, 10)} (${s.last_change.authority}) ${s.last_change.reason}`);
  if (s.open_questions) out.push(`  open questions: ${s.open_questions}`);
  return out.join("\n");
}

function scanCitations() {
  let out = "";
  try {
    out = execFileSync("git", ["grep", "-n", "-I", "-E", "canon[: ]+[0-9a-hjkmnp-tv-z]{6}", "--", ".", ":!tools/canon/test"], { encoding: "utf8", maxBuffer: 1 << 28 });
  } catch (e) { if (e.status !== 1) throw e; }
  const cites = [];
  for (const row of out.split("\n").filter(Boolean)) {
    const [path, ln, ...rest] = row.split(":");
    for (const m of rest.join(":").matchAll(CITE_RE)) cites.push({ key: m[1], path, line: Number(ln) });
  }
  return cites;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const [cmd, ...rest] = args._;
  if (!cmd || cmd === "help") { console.log(USAGE); return; }
  const api = await client(args);
  const enc = encodeURIComponent;
  const print = (data, text) => console.log(args.json ? JSON.stringify(data, null, 2) : text(data));
  switch (cmd) {
    case "ls": return print(await api("GET", `/api/ls${rest[0] ? `?key=${enc(rest[0])}` : ""}`), (d) => d.map(line).join("\n") || "(empty)");
    case "show": return print(await api("GET", `/api/show?key=${enc(rest.join(","))}`), (d) => d.map(printShow).join("\n\n"));
    case "why": return print(await api("GET", `/api/why?key=${enc(rest[0])}`), (d) => d.map((r) => `${"  ".repeat(r.depth - 1)}${r.rel} → ${r.key} ${r.kind} ${r.title}`).join("\n") || "(no linked reasons)");
    case "find": return print(await api("GET", `/api/find?q=${enc(rest.join(" "))}`), (d) => d.map((r) => `${line(r)}\n      in: ${r.path}`).join("\n") || "(nothing found)");
    case "history": return print(await api("GET", `/api/history?key=${enc(rest[0])}`), (d) => d.map((h) => `${h.at.slice(0, 19)} ${h.id} ${h.state} ${h.authority} ${h.role} ${h.op} ${h.target}: ${h.reason}`).join("\n") || "(no history)");
    case "from": return print(await api("GET", `/api/from?q=${enc(rest.join(" "))}`), (d) => d.map((s) => `${s.key}  ${s.kind.padEnd(11)} ${s.title}${s.status === "current" ? "" : " (" + s.status + ")"}\n      from: ${s.document} ${s.locator}`).join("\n") || "(nothing recorded from it)");
    case "sources": return print(await api("GET", `/api/sources?key=${enc(rest[0])}`), (d) => d.map((s) => `${s.document} ${s.locator}`).join("\n") || "(no sources)");
    case "keys": return print(await api("GET", `/api/implements?key=${enc(rest[0])}`), (d) => d.map(line).join("\n") || "(none)");
    case "questions": return print(await api("GET", `/api/questions?state=${enc(rest[0] || "open")}`), (d) => d.map((x) => `${x.id} ${x.kind} on ${x.key || "the canon"} ${x.title ? `(${x.title}) ` : ""}by ${x.by}: ${x.text}`).join("\n") || "(none)");
    case "pending": return print(await api("GET", "/api/pending"), (d) => d.map((c) => `${c.id} ${c.at.slice(0, 19)} ${c.by}: ${c.reason}`).join("\n") || "(none)");
    case "fold": return print(await api("POST", "/api/fold", JSON.parse(readFileSync(rest[0], "utf8"))), (d) => JSON.stringify(d, null, 2));
    case "back-out": return print(await api("POST", "/api/back-out", { change: rest[0], reason: readFileSync(args["reason-file"], "utf8").trim() }), (d) => JSON.stringify(d));
    case "withdraw": return print(await api("POST", "/api/withdraw", { id: rest[0], reason: readFileSync(args["reason-file"], "utf8").trim() }), (d) => JSON.stringify(d));
    case "ask": return print(await api("POST", "/api/ask", { key: rest[0] === "-" ? null : rest[0], kind: args.kind || "question", text: readFileSync(rest[1], "utf8").trim() }), (d) => d.asked);
    case "answer": return print(await api("POST", "/api/answer", { id: rest[0], answer: readFileSync(rest[1], "utf8").trim(), folded: !!args.folded }), (d) => d.answered);
    case "applied": return print(await api("POST", "/api/applied", { id: rest[0], change: rest[1] }), (d) => d.applied);
    case "cites": return print(scanCitations().filter((c) => c.key === rest[0]), (d) => d.map((c) => `${c.path}:${c.line}`).join("\n") || "(not cited)");
    case "sync-cites": return print(await api("POST", "/api/citations", { citations: scanCitations() }), (d) => `${d.citations} citations; not current: ${d.not_current.join(", ") || "none"}`);
    default: console.error(USAGE); process.exitCode = 2;
  }
}

main().catch((e) => {
  console.error(`canon: ${e.message}`);
  if (e.details) console.error(JSON.stringify(e.details, null, 2));
  process.exitCode = 1;
});
