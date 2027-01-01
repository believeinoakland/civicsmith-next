#!/usr/bin/env node
// canon: the command every session uses to read the canon, and the architecture role uses to change it.
// Hosted: CANON_URL and CANON_TOKEN in the environment. Local (tests, offline work): CANON_DB=<file>.
// The role is given per session as an argument: --as architect | builder (default builder).
// Long text (a fold, a question, an answer) goes in a file, never on the command line.
import { readFileSync, writeFileSync, realpathSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { hostname } from "node:os";
import { join } from "node:path";

// The exit code where the canon gave no answer or failed to make one, so that `ci` can tell an outage from a refusal.
const UNREACHED = 3;

// What a search shows unless it is asked for all.
const FOUND_AT_ONCE = 20;

const USAGE = `canon <command> [args] [--as architect|builder] [--by <session>] [--json]
  ls [key]                 a group's children (the top branches without a key)
  show <key>[,<key>...] [--under] [--full]   entries as a builder needs them, each group's path and preamble once:
                           ask for many in one call. --under: with every entry beneath them; --full: with their
                           overlays, links, assets and last change too
  show <change>            what a change did, whom it gave notices, and whom it looked at and asked nothing
  why <key>                its reasons, upward to the principles
  find <words...>          full-text search
  history <key>            the record for a key
  sources <key>            where it came from in the old canon
  from <old id or passage> the entries recorded as coming from it (e.g. from strength.md R40)
  keys <package-key>       the entries a package implements
  questions [state]        open questions and challenges (or: answered, folded)
  pending                  changes waiting for Bob's approval
  fold <file.json>         apply a change (architecture role). Its "owes" names, for each entry it adds, changes in
                           substance or retires, and each that an implements link points to, the packages that still
                           owe something: {"<key or @ref>": [{"package": ..., "asks": "<one sentence>"}]}, or [].
                           One left out refuses the fold, listing the packages that cite or implement each
  back-out <change> --reason-file <file>
  withdraw <change> --reason-file <file>   take back a change of yours that waits for Bob
  ask <key|-> <file> [--kind question|challenge|lapse] [--also]
                           a question or challenge is refused where one is already open on the entry;
                           --also raises it all the same, once you have read the open one and yours differs
  answer <question> <file> [--folded]
  applied <question> <change>   mark an answered question as applied by that change
  cites <key>              code and tests that cite the key (from this repository)
  sync-cites [--since <sha>] [--from <package>]   send the packages' citations and uses to the canon (CI):
                           only the packages changed since <sha>, or every package without it; --from takes
                           up a sending that broke off, at the package it named
  stale <package>  [--local]   citations whose title differs from the entry's current title (--local: this
                           checkout's, for an unmerged branch)
  uses <package> [<item>]  who uses the package's contract items, or one of them, and where
  merged --base <sha> --head <sha> [--dry-run]   after a merge to main (CI, after sync-cites): notices for
                           entries it newly cites that changed after its branch left main, and for the packages
                           that the unit's page says must act on a contract change
  merged --dry-run         on a branch, once committed: the contract items it changed with the packages that use
                           each, and the contract notices that its merge would raise as its page now stands
  notices [package] [--take] [--state <state>]   a package's open notices with their diffs (--take: take them all;
                           --state: those of another state);
                           without a package, the packages that have open notices, lowest tier first
  notices --below <package>[,<package>...]   before a unit's code merges: the open notices that stand in its way, on
                           the packages it changes and on the items they use of others; exits 1 if there is one
  notice <package> <subject> <file> --kind flaw|contract [--packages <package>,...]
                           raise a flaw in a package's contract, or a contract change for the packages that use it
  notices-done <id>[,<id>...] --by <pr>   close notices, naming the pull request that did the work
  package-keys <package-dir>   rewrite the key list between the markers in the package's CLAUDE.md
  package-keys --check [<package-dir>...] [--since <sha>]   compare the lists and write nothing: those named, or
                           those of the packages changed since <sha> (CI), or all; exits 1 if one is out of date
                           or missing
  outline <package>        its contract in short: its head, and each item by name, kind and first sentence
  outline --for <package> <words...> [--all]   the items of the packages it declares in package.json that hold every
                           word (a word matches the beginning of one), the best ${FOUND_AT_ONCE} first; --all: every one
  item <package> <item>... [<package> <item>...]   items in full, with the declarations they refer to, one level
                           deep, and the rules of the contract's head they depend on. This and outline read the
                           checkout's contract files, and need no network and no canon
  tiers [<package>...]     whether a package depends on a higher tier; exits 1 if one does. Run on request
  coverage <package|tier>  of the entries a package owes, those neither its code nor a test cites, and those only
                           one of them cites. Computed from this checkout, on request
  coverage --unclaimed     the entries that ask something of code and that no package implements, on request
  ai-tests <command>       the store for the tests of AI models; canon ai-tests help lists its commands
A <package> is given by its key, its name (kernel/record) or its folder; one the canon does not have is refused.
Exits 1 for a refusal, an option the command doesn't have or a failed check, 2 for a command it doesn't know, and ${UNREACHED} where the canon can't be reached.`;

// Provisional citation form until the commenting standard is written: "canon:k7m2qx" or "canon k7m2qx".
export const CITE_RE = /\bcanon[: ]+([0-9a-hjkmnp-tv-z]{6})\b/g;

// The Worker binds one value for each key it is asked the title of, and D1 refuses a query of more than 100.
const TITLES_AT_ONCE = 100;
const SHOWN_AT_ONCE = 20;

// The Worker writes what one request brings in one D1 batch, which D1 refuses above 32 MiB, each row's statement
// counted, and binds one value for each package. So citations and uses go in parts of whole packages, well below both.
const PART_BYTES = 1 << 20;
const PART_PACKAGES = 90;
const PART_TRIES = 3;

// What each command reads beside what every one takes: an option with a value, and a flag, which has none.
const EVERYWHERE = { values: ["as", "by"], flags: ["json"] };
const OPTIONS = {
  show: { flags: ["under", "full"] },
  "back-out": { values: ["reason-file"] },
  withdraw: { values: ["reason-file"] },
  ask: { values: ["kind"], flags: ["also"] },
  answer: { flags: ["folded"] },
  "sync-cites": { values: ["since", "from"] },
  stale: { flags: ["local"] },
  merged: { values: ["base", "head"], flags: ["dry-run"] },
  notices: { values: ["below", "state"], flags: ["take"] },
  notice: { values: ["kind", "packages"] },
  "package-keys": { values: ["since"], flags: ["check"] },
  outline: { values: ["for"], flags: ["all"] },
  coverage: { flags: ["unclaimed"] },
};

// An option may stand anywhere, before the command too. One that the command doesn't read is refused, since the command
// would otherwise run without it: a misspelt --dry-run ran for real.
function parseArgs(argv) {
  const out = { _: [], as: "builder", json: false }, given = [];
  const all = [EVERYWHERE, ...Object.values(OPTIONS)], values = new Set(all.flatMap((o) => o.values ?? []));
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) { out._.push(a); continue; }
    const name = a.slice(2);
    given.push(name);
    if (!values.has(name)) { out[name] = true; continue; }
    if (argv[i + 1] === undefined || argv[i + 1].startsWith("--")) throw new Error(`--${name} needs a value`);
    out[name] = argv[++i];
  }
  const cmd = out._[0], own = OPTIONS[cmd] ?? {};
  const read = [...own.values ?? [], ...own.flags ?? [], ...EVERYWHERE.values, ...EVERYWHERE.flags];
  const unread = given.filter((name) => !read.includes(name));
  if (cmd && unread.length) throw new Error(`${cmd} has no option ${unread.map((name) => `--${name}`).join(", ")}; it takes ${read.map((name) => `--${name}`).join(", ")}`);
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
  const unreached = (why) => Object.assign(new Error(`the canon can't be reached: ${why}`), { exitCode: UNREACHED });
  const res = await send(req).catch((e) => { throw unreached(e.cause?.message ?? e.message); });
  const text = await res.text().catch((e) => { throw unreached(e.cause?.message ?? e.message); });
  let data = null;
  // Cloudflare itself answers in text or HTML, as when the Worker is stopped for its time or memory.
  try { data = JSON.parse(text); } catch { /* told below */ }
  if (!res.ok || data === null) {
    const said = data ? [data.error || res.statusText, data.detail].filter(Boolean).join(": ") : `not an answer of the canon: ${text.slice(0, 300)}`;
    const err = new Error(res.status >= 500 || !data ? `${said} (${method} ${path.split("?")[0]}, HTTP ${res.status})` : said);
    err.details = data?.details;
    err.refused = res.status >= 400 && res.status < 500;
    if (res.status >= 500 || !data) err.exitCode = UNREACHED;
    throw err;
  }
  return data;
}

const line = (e) => `${e.key}  ${e.kind.padEnd(11)} ${(e.standing || "").padEnd(11)} ${e.title}${e.children ? `  (${e.children})` : ""}`;

// Entries for whoever builds to them: what they ask, and the groups they stand in, told once a call. The overlays are the
// same few groups for nearly every entry, so they too are named once.
function printEntries(all) {
  const told = new Set(), overlays = new Map();
  const group = (g, path) => {
    const first = !told.has(g.key), said = [g.why, g.body?.replace(/\n/g, " ")].filter(Boolean).join(" ");
    told.add(g.key);
    return first ? `  in: ${path.map((x) => x.title).join(" › ")} (${g.key})${said ? `: ${said}` : ""}` : `  in: ${g.title}`;
  };
  const out = all.map((s) => {
    for (const o of s.overlays) overlays.set(o.key, o.title);
    const lines = [head(s)];
    if (s.preamble) lines.push(group(s.preamble, s.path));
    if (s.kind === "group") told.add(s.key);
    lines.push(...substance(s));
    for (const c of s.children) if (!all.some((e) => e.key === c.key)) lines.push(`    ${line(c)}`);
    if (s.open_questions) lines.push(`  open questions: ${s.open_questions}`);
    return lines.join("\n");
  });
  if (overlays.size) out.push(`These hold for them too: ${[...overlays].map(([k, t]) => `${k} ${t}`).join("; ")}`);
  return out.join("\n\n");
}

const head = (s) => `${s.key}  ${s.kind} · ${s.standing}${s.status === "retired" ? " · RETIRED" : ""}   ${s.title}`;

// `guarded` concerns only whoever changes the canon, so a builder isn't told it.
function substance(s, all) {
  const out = s.why ? [`  why: ${s.why}`] : [];
  if (s.body) out.push(...s.body.split("\n").map((l) => `  | ${l}`));
  const props = Object.entries(s.properties).filter(([n]) => all || n !== "guarded").map(([n, v]) => `${n}=${v.value}${v.from ? ` (from ${v.from})` : ""}`);
  if (props.length) out.push(`  properties: ${props.join("; ")}`);
  return out;
}

function printShow(s) {
  const out = [head(s)];
  if (s.path.length) out.push(`  in: ${s.path.map((x) => x.title).join(" › ")}`);
  out.push(...substance(s, true));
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

const CHANGE_ID = /^c[0-9a-hjkmnp-tv-z]{8}$/;
function printChange(c) {
  const out = [`${c.id}  ${c.state}  ${c.at.slice(0, 19)}  by ${c.by} (${c.authority})${c.backs_out ? `  undoes ${c.backs_out}` : ""}`, `  ${c.reason}`];
  for (const d of c.did) out.push(`  ${d.op} ${d.target}  ${d.key}  ${d.title ?? ""}`);
  for (const n of c.notices ?? []) {
    out.push(`  notices on ${n.key} ${n.title}:`, ...n.named.map((p) => `    ${p.name}: ${p.asks}`));
    if (n.looked_at.length) out.push(`    looked at, and asked nothing: ${n.looked_at.map((p) => p.name).join(", ")}`);
    else if (!n.named.length) out.push("    none");
  }
  if (c.owes) out.push("  owes:", indent(JSON.stringify(c.owes, null, 2)));
  return out.join("\n");
}

// A file under packages/<tier>/<name>/ belongs to the package entry whose title begins with `<tier>/<name>`.
export function packageOf(path, pkgs) {
  const m = /^packages\/([^/]+)\/([^/]+)\//.exec(path);
  if (!m) return null;
  const p = pkgs.find((e) => e.title.startsWith("`" + m[1] + "/" + m[2] + "`"));
  return p ? p.key : null;
}

// What an extraction found, in parts of whole packages, each small enough for one request, in the packages' order.
export function partsOf({ citations, uses, packages }) {
  const of = new Map(packages.map((p) => [p, { packages: [p], citations: [], uses: [] }]));
  for (const c of citations) of.get(c.package).citations.push(c);
  for (const u of uses) of.get(u.package).uses.push(u);
  const parts = [];
  let last = null, size = 0;
  for (const one of of.values()) {
    const bytes = Buffer.byteLength(JSON.stringify(one));
    if (last && size + bytes <= PART_BYTES && last.packages.length < PART_PACKAGES) {
      last.packages.push(...one.packages);
      for (const c of one.citations) last.citations.push(c);
      for (const u of one.uses) last.uses.push(u);
      size += bytes;
    } else {
      parts.push(last = one);
      size = bytes;
    }
  }
  return parts;
}

// Each part replaces its packages' rows whole, so one that failed is sent again as it is. One the canon refuses is not.
async function sendPart(api, part, wait = 2000) {
  for (let n = 1; ; n++) {
    try { return await api("POST", "/api/citations", part); } catch (e) {
      if (e.refused || n === PART_TRIES) throw e;
      console.error(`canon: ${e.message}; trying again`);
      await new Promise((done) => setTimeout(done, wait * n));
    }
  }
}

const FIELDS = ["title", "kind", "standing", "status", "why", "body"];
const indent = (t) => String(t ?? "").split("\n").map((l) => `      ${l}`).join("\n");

// One notice as a builder reads it: for a requirement, the entry before and now, field by field.
function printNotice(n) {
  const out = [`${n.id}  ${n.kind}  ${n.subject}${n.diff?.after ? `  ${n.diff.after.title}` : ""}  (${n.state}${n.taken_by ? ` by ${n.taken_by}` : ""})`];
  if (n.kind !== "requirement") {
    out.push(`  from: ${n.sources.join("; ")}`, indent(n.detail));
    return out.join("\n");
  }
  const { before, after, changes, sites } = n.diff;
  for (const c of changes) out.push(`  change ${c.id}: ${c.reason}`);
  if (!before) {
    out.push("  new entry:");
    for (const f of FIELDS) if (after[f]) out.push(`    ${f}:`, indent(after[f]));
  } else {
    const changed = FIELDS.filter((f) => String(before[f] ?? "") !== String(after?.[f] ?? ""));
    if (!changed.length) out.push("  the entry itself is unchanged (an implements link changed)");
    for (const f of changed) out.push(`    ${f} before:`, indent(before[f]), `    ${f} now:`, indent(after?.[f]));
  }
  out.push(`  cited at: ${sites.map(site).join(", ") || "(nowhere in this package)"}`);
  if (n.detail) out.push(indent(n.detail));
  return out.join("\n");
}

const site = (s) => (s.declaration ? `${s.path} (${s.declaration})` : `${s.path}:${s.line}`);
const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28 }).trim();
const extraction = () => import("./extract.mjs");
const checks = () => import("./checks.mjs");
const contracts = () => import("./contracts.mjs");
const stated = () => import("./stated.mjs");
const checkout = async () => (await extraction()).fsSource(git("rev-parse", "--show-toplevel"));

// The folder of a package entry in the checkout, and a package entry's name, from its title.
const nameOf = (e) => e?.title.match(/^`([^`]+)`/)?.[1] ?? null;
const folderOf = (key, pkgs) => `packages/${nameOf(pkgs.find((e) => e.key === key)) ?? key}`;

// Many entries whole, asked for a few at a time: the Worker reads each with several queries.
async function showAll(api, keys) {
  const out = [];
  for (let i = 0; i < keys.length; i += SHOWN_AT_ONCE) out.push(...await api("GET", `/api/show?key=${keys.slice(i, i + SHOWN_AT_ONCE).join(",")}`));
  return out;
}

// The package folders a range of commits touched, whatever folder this runs in.
async function changedDirs(base, head) {
  const { packageDir } = await extraction();
  return [...new Set(git("diff", "--name-only", base, head, "--", ":/packages").split("\n").map(packageDir).filter(Boolean))].sort();
}

// When the merged branch left main: for a merge commit, where its parents meet; otherwise the base.
function departure(base, head) {
  const parents = git("rev-list", "--parents", "-n", "1", head).split(" ").slice(1);
  const from = parents.length > 1 ? git("merge-base", "--octopus", ...parents) : base;
  return new Date(git("show", "-s", "--format=%cI", from)).toISOString();
}

// The lines on who must act that a range of commits brought: those of the units' pages it changed, but for the ones that
// already stood there.
async function statedLines(base, head) {
  const { PAGES, linesOf } = await stated();
  const pages = (sha) => git("diff", "--name-only", "--no-renames", `--diff-filter=${sha === head ? "AM" : "DM"}`, base, head, "--", `:/${PAGES}`).split("\n")
    .filter((f) => f.endsWith(".md") && f !== `${PAGES}/README.md`).flatMap((f) => linesOf(git("show", `${sha}:${f}`)));
  const before = new Set(pages(base));
  return [...new Set(pages(head))].filter((l) => !before.has(l));
}

// Whether only an item's doc comment changed.
const bare = (s) => s.replace(/\/\*\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").trim();
const sameCode = (c) => c.change === "changed" && bare(c.before) === bare(c.after);

// A package named by its entry's key, its name (`tier/name`) or its folder. One the canon does not have is refused:
// asked by a name it does not know, the server would answer that there is nothing.
function packageArg(arg, pkgs) {
  if (!arg) throw new Error("name the package, by its key, its name (<tier>/<name>) or its folder (packages/<tier>/<name>)");
  if (/^[0-9a-hjkmnp-tv-z]{6}$/.test(arg)) {
    if (!pkgs.some((e) => e.key === arg)) throw new Error(`no current package entry has the key ${arg}`);
    return arg;
  }
  const name = arg.replace(/^packages\//, "").replace(/\/+$/, "");
  const key = packageOf(`packages/${name}/`, pkgs);
  if (!key) throw new Error(`no package entry is titled for ${arg}`);
  return key;
}

// Bob reads each question beside its entry, so one asked twice there is refused, naming what already stands.
// Checked here and not by the Worker: two sessions asking at the same moment can still both get through.
function refuseSecond(key, open) {
  const standing = open.filter((q) => q.key === key && q.kind !== "lapse");
  if (!standing.length) return;
  const named = standing.map((q) => `  ${q.id} ${q.kind} by ${q.by}: ${q.text.trim().split("\n")[0]}`).join("\n");
  throw new Error(`not asked: ${key} already has an open question\n${named}\nRead it with \`canon questions\`. If yours is a different question, ask again with --also.`);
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

// A line helps to choose an item; whoever chose it reads the whole with `canon item`, so a long sentence is cut here.
const SAID_AT_MOST = 200;
const cut = (s) => (s.length > SAID_AT_MOST ? `${s.slice(0, SAID_AT_MOST).replace(/\s+\S*$/, "")} …` : s);
const itemLine = (i) => `${i.name}  ${i.kind}${i.says ? `  ${cut(i.says)}` : ""}`;

// The outline of one contract, or with `--for` the items found by words among a package's providers, and how each prints.
async function outlineOf(args, rest) {
  const { folderIn, outline, searchItems } = await contracts(), source = await checkout();
  if (!args.for) {
    return [outline(source, folderIn(source, rest[0])), ({ head, items }) => [head.join("\n\n"),
      ...items.flatMap((i, n) => [...(i.section && i.section !== items[n - 1]?.section ? [`\n---- ${i.section}`] : []), itemLine(i)])].join("\n").trim()];
  }
  const dir = folderIn(source, args.for), { uses, tests } = (await checks()).dependencies(source).get(dir);
  const found = searchItems(source, [...new Set([...uses, ...tests])], rest), shown = args.all ? found : found.slice(0, FOUND_AT_ONCE);
  return [{ found: found.length, items: shown }, (d) => [...d.items.map((i) => `${i.package}  ${itemLine(i)}`),
    ...(d.found > d.items.length ? [`(${d.found - d.items.length} more: add a word, or --all)`] : [])].join("\n") || "(no item of its providers holds all these words: try fewer, or their beginnings)"];
}

// `item <package> <item>... [<package> <item>...]`: what comes first, holds a slash or is a package's key names a package.
async function itemsOf(rest) {
  const { folderIn, folderKeyed, itemsIn } = await contracts(), source = await checkout(), asked = [];
  for (const [n, a] of rest.entries()) {
    if (!n || a.includes("/") || folderKeyed(source, a)) asked.push([folderIn(source, a), []]);
    else asked.at(-1)[1].push(...a.split(",").filter(Boolean));
  }
  if (!asked.length || asked.some(([, names]) => !names.length)) throw new Error("name a package, then its items: item <package> <item>...");
  return asked.map(([dir, names]) => itemsIn(source, dir, names));
}

const listed = (title, names) => (names.length ? [`${title}: ${names.join(", ")}`] : []);
const printItems = (d) => [
  `==== ${d.package}`, ...d.rules, ...d.items,
  ...(d.types.length ? ["---- what they refer to", ...d.types] : []),
  [...listed("not shown, of this contract", d.further),
    ...listed("of other contracts", Object.entries(d.elsewhere).map(([p, names]) => `${p} ${names.join(" ")}`)),
    ...listed("of the package's own files, not declared in its contract", d.inSource),
    ...listed("earlier sections with prose of their own, not shown", d.otherProse),
    ...listed("rules of the head they don't point to", d.otherRules),
    ...listed("rules they name that the head doesn't have", d.unnamed)].join("\n"),
].filter(Boolean).join("\n\n");

/** What the usage says of one command, or the whole of it where it names no such command. */
function usageOf(cmd) {
  const [head, ...lines] = USAGE.split("\n");
  const kept = [];
  let isIts = false;
  for (const line of lines) {
    if (/^ {2}\S/.test(line)) isIts = line.trim().split(/\s+/)[0] === cmd;
    if (isIts) kept.push(line);
  }
  return kept.length ? [head, ...kept].join("\n") : USAGE;
}

async function main() {
  const given = process.argv.slice(2);
  // The store for the tests of AI models has commands and options of its own.
  if (given.find((a) => !a.startsWith("-")) === "ai-tests") return (await import("./ai-tests.mjs")).run(given);
  // Asked for help, a command does nothing else, wherever the word stands.
  if (given.includes("--help") || given.includes("-h")) { console.log(usageOf(given.find((a) => !a.startsWith("-")))); return; }
  const args = parseArgs(given);
  const [cmd, ...rest] = args._;
  if (!cmd || cmd === "help") { console.log(USAGE); return; }
  if (cmd === "notices-done") { args.pr = args.by; delete args.by; } // here --by names the pull request, not the session
  const print = (data, text) => console.log(args.json ? JSON.stringify(data, null, 2) : text(data));
  if (cmd === "outline") return print(...await outlineOf(args, rest));
  if (cmd === "item") return print(await itemsOf(rest), (d) => d.map(printItems).join("\n\n"));
  const api = await client(args);
  const enc = encodeURIComponent;
  switch (cmd) {
    case "ls": return print(await api("GET", `/api/ls${rest[0] ? `?key=${enc(rest[0])}` : ""}`), (d) => d.map(line).join("\n") || "(empty)");
    case "show": {
      if (CHANGE_ID.test(rest[0])) return print(await api("GET", `/api/change?id=${enc(rest[0])}`), printChange);
      const show = async (keys) => {
        const got = [];
        // A few at a time: the database refuses a hundred entries read at once.
        for (let i = 0; i < keys.length; i += SHOWN_AT_ONCE) got.push(...await api("GET", `/api/show?key=${enc(keys.slice(i, i + SHOWN_AT_ONCE).join(","))}`));
        if (!args.under) return got;
        const under = [];
        for (const s of got) under.push(s, ...(s.children.length ? await show(s.children.map((c) => c.key)) : []));
        return under;
      };
      return print(await show(rest.join(",").split(",").filter(Boolean)), args.full ? (d) => d.map(printShow).join("\n\n") : printEntries);
    }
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
    case "ask": {
      const key = rest[0] === "-" ? null : rest[0], kind = args.kind || "question", text = readFileSync(rest[1], "utf8").trim();
      if (key && kind !== "lapse" && !args.also) refuseSecond(key, await api("GET", "/api/questions?state=open"));
      return print(await api("POST", "/api/ask", { key, kind, text }), (d) => d.asked);
    }
    case "answer": return print(await api("POST", "/api/answer", { id: rest[0], answer: readFileSync(rest[1], "utf8").trim(), folded: !!args.folded }), (d) => d.answered);
    case "applied": return print(await api("POST", "/api/applied", { id: rest[0], change: rest[1] }), (d) => d.applied);
    case "cites": return print(scanCitations().filter((c) => c.key === rest[0]), (d) => d.map((c) => `${c.path}:${c.line}`).join("\n") || "(not cited)");
    case "sync-cites": {
      // Item 139: incremental by package. With --since, only the packages changed since that commit are
      // extracted and replaced (a package removed is emptied); without it, every package is, and then the rows
      // of any package no longer there are removed.
      const { extract, fsSource } = await extraction();
      const pkgs = await api("GET", "/api/packages");
      const dirs = args.since ? await changedDirs(args.since, "HEAD") : null;
      if (dirs && !dirs.length) return print({ citations: 0, uses: 0, packages: 0 }, () => "no package changed");
      const x = extract(fsSource(git("rev-parse", "--show-toplevel")), (p) => packageOf(p, pkgs), dirs);
      for (const d of x.unmapped) console.error(`canon: ${d} has no package entry; its citations are not sent`);
      const from = args.from ? x.packages.indexOf(packageArg(args.from, pkgs)) : 0;
      if (from < 0) throw new Error(`${args.from} is not among the packages to send`);
      const going = new Set(x.packages.slice(from));
      const parts = partsOf({ citations: x.citations.filter((c) => going.has(c.package)), uses: x.uses.filter((u) => going.has(u.package)), packages: [...going] });
      if (!dirs) parts.push({ packages: [], citations: [], uses: [], keep: x.packages });
      const sent = { citations: 0, uses: 0, packages: dirs ? 0 : null, not_current: [] };
      let done = from;
      for (const part of parts) {
        let r;
        try { r = await sendPart(api, part); } catch (e) {
          const at = pkgs.find((p) => p.key === (part.packages[0] ?? x.packages.at(-1)));
          const again = at ? `; take it up again with: sync-cites${args.since ? ` --since ${args.since}` : ""} --from ${at.title.match(/^`([^`]+)`/)?.[1] ?? at.key}` : "";
          throw new Error(`${e.message}\n  ${done} of ${x.packages.length} packages were sent${again}`, { cause: e });
        }
        done += part.packages.length;
        sent.citations += r.citations;
        sent.uses += r.uses;
        if (dirs) sent.packages += r.packages;
        sent.not_current = r.not_current;
      }
      return print(sent, (d) => `${d.citations} citations and ${d.uses} uses${d.packages === null ? " (the whole index)" : ` in ${d.packages} packages`}; not current: ${d.not_current.join(", ") || "none"}`);
    }
    case "stale": {
      const pkgs = await api("GET", "/api/packages"), pkg = packageArg(rest[0], pkgs);
      let rows;
      if (args.local) {
        const { extract, fsSource } = await extraction();
        const dir = pkgs.find((e) => e.key === pkg)?.title.match(/^`([^`]+)`/)?.[1];
        if (!dir) throw new Error(`the package entry ${pkg} has no \`tier/name\` title`);
        const x = extract(fsSource(git("rev-parse", "--show-toplevel")), (p) => packageOf(p, pkgs), [`packages/${dir}`]);
        const keys = [...new Set(x.citations.map((c) => c.key))];
        const now = new Map();
        for (let i = 0; i < keys.length; i += TITLES_AT_ONCE)
          for (const e of await api("GET", `/api/titles?keys=${enc(keys.slice(i, i + TITLES_AT_ONCE).join(","))}`)) now.set(e.key, e);
        rows = x.citations.filter((c) => !now.has(c.key) || now.get(c.key).status !== "current" || now.get(c.key).title !== c.title)
          .map((c) => ({ key: c.key, path: c.path, line: c.line, declaration: c.declaration, written: c.title, title: now.get(c.key)?.title ?? null, status: now.get(c.key)?.status ?? null }));
      } else rows = await api("GET", `/api/stale?package=${enc(pkg)}`);
      return print(rows, (d) => d.map((r) => `${r.path}:${r.line} (${r.declaration ?? "?"})  canon:${r.key} — ${r.written ?? ""}\n      now: ${r.status === "current" ? r.title : r.status ? `${r.title} (${r.status})` : "(no such entry)"}`).join("\n") || "(no stale citations)");
    }
    case "uses": {
      const pkgs = await api("GET", "/api/packages"), pkg = packageArg(rest[0], pkgs), item = rest[1];
      // A whole-contract use (`*`) may be a use of any item, so it is told with each.
      const rows = (await api("GET", `/api/uses?package=${enc(pkg)}`)).filter((u) => !item || u.item === item || u.item === "*");
      // `*` rows stand beside any name, so only a use of the item itself shows that there is such an item.
      if (item && !rows.some((u) => u.item === item)) (await contracts()).itemsIn(await checkout(), folderOf(pkg, pkgs), [item]); // refuses a name the contract doesn't have
      return print(rows, (d) => d.map((u) => `${u.item}  ← ${u.package} ${u.title || ""}  ${u.path} (${u.declaration})`).join("\n") || `(no package uses ${item ?? "its contract"})`);
    }
    case "merged": {
      // Item 184, without a halt (item 191): run by CI on a push to main, after sync-cites.
      if (!args["dry-run"] && (!args.base || !args.head)) throw new Error("give --base <sha> and --head <sha>");
      const tip = args.head ?? "HEAD", from = args.base ?? git("merge-base", "origin/main", tip);
      const { mergeEffects, gitSource } = await extraction(), { statedNotices } = await stated();
      const root = git("rev-parse", "--show-toplevel"), pkgs = await api("GET", "/api/packages");
      const dirs = await changedDirs(from, tip), keyFor = (p) => packageOf(p, pkgs);
      const { cited, contract } = mergeEffects(gitSource(root, from), gitSource(root, tip), keyFor, dirs);
      const users = new Map();
      for (const p of new Set(contract.map((c) => c.provider))) users.set(p, (await api("GET", `/api/uses?package=${enc(p)}`)).filter((u) => u.package !== p));
      for (const c of contract) c.users = [...new Set(users.get(c.provider).filter((u) => u.item === c.item || u.item === "*").map((u) => u.package))];
      const source = `merge ${git("rev-parse", "--short=12", tip)}`, named = (key) => nameOf(pkgs.find((e) => e.key === key)) ?? key;
      const { notices, unread } = statedNotices({ contract, lines: await statedLines(from, tip), keyOf: (name) => keyFor(`packages/${name}/`), nameOf: named, source });
      const body = { source, departed_at: departure(from, tip), cited };
      const told = (list) => [...list.flatMap((n) => n.packages.map((p) => `contract notice on ${p} ${named(p)}: ${n.subject}`)), ...unread.map((l) => `can't be read, and names no package: ${l}`)];
      if (args["dry-run"]) {
        const here = new Set(dirs.map((d) => keyFor(`${d}/`)));
        return print({ ...body, contract, notices }, () => [
          ...contract.map((c) => `${named(c.provider)} ${c.item}  ${c.change}${sameCode(c) ? ", its comment alone" : ""}  ← ${c.users.map((u) => `${named(u)}${here.has(u) ? " (changed here)" : ""}`).join(", ") || "(no other package)"}`),
          "", ...(notices.length || unread.length ? ["The merge would raise:", ...told(notices)] : ["The merge would raise no contract notice."])].join("\n").trim());
      }
      const r = await api("POST", "/api/merged", body), sent = [];
      for (const n of notices) {
        // A rerun raises nothing new: a notice that already tells of this merge, open or closed, stands for it.
        const packages = [];
        for (const p of n.packages) {
          const { notices: had } = await api("GET", `/api/notices?limit=100&kind=contract&package=${enc(p)}`);
          if (!had.some((h) => h.subject === n.subject && h.detail.includes(`(${source})`))) packages.push(p);
        }
        if (!packages.length) continue;
        await api("POST", "/api/notice", { ...n, kind: "contract", packages });
        sent.push({ ...n, packages });
      }
      return print({ raised: r.raised, contract: sent }, () => [...r.raised.map((n) => `${n.kind} notice on ${n.package}: ${n.subject}`), ...told(sent)].join("\n") || "no notices to raise");
    }
    case "notices": {
      if ("below" in args) {
        const { dependencies, isOnItem, lostOf, standing } = await checks(), { usesOf } = await contracts(), { packageDir } = await extraction();
        const pkgs = await api("GET", "/api/packages"), source = await checkout(), deps = dependencies(source);
        const changed = (args.below ?? "").split(",").filter(Boolean).map((p) => folderOf(packageArg(p, pkgs), pkgs));
        if (!changed.length) throw new Error("name the packages the unit changes: --below <package>[,<package>...]");
        const missing = changed.filter((d) => !deps.has(d));
        if (missing.length) throw new Error(`not in this checkout: ${missing.join(", ")}`);
        const used = new Map(changed.map((d) => [d, null])), reader = new Map();
        for (const d of changed) for (const [file, { names }] of usesOf(source, d, reader)) {
          const of = packageDir(file);
          if (file === `${of}/contract.ts` && used.get(of) !== null) used.set(of, new Set([...(used.get(of) ?? []), ...names]));
        }
        const lost = [...lostOf(deps, changed), ...[...used.keys()].filter((d) => !packageOf(`${d}/`, pkgs)).map((d) => `${d} has no package entry`)];
        if (lost.length) throw new Error(`what it uses can't be told: ${lost.join("; ")}`);
        const reach = new Map([...used.keys()].map((d) => [packageOf(`${d}/`, pkgs), d])), open = [];
        for (const { package: k } of await api("GET", "/api/notices")) {
          if (!reach.has(k)) continue;
          const d = reach.get(k), its = await api("GET", `/api/notices?package=${enc(k)}`);
          open.push(...(used.get(d) ? its.filter((n) => isOnItem(n, `${d}/contract.ts`, used.get(d))) : its));
        }
        const found = { packages: reach.size, ...standing(open) };
        if (found.inTheWay.length) process.exitCode = 1;
        const where = (list) => [...reach].flatMap(([k, d]) => {
          const ids = list.filter((n) => n.package === k).map((n) => `${n.id} (${n.subject})`);
          return ids.length ? [`  ${k}  ${d.slice("packages/".length)}${changed.includes(d) ? ", which the unit changes" : ""}: ${ids.join(", ")}`] : [];
        });
        return print(found, (d) => [
          d.inTheWay.length ? `${d.inTheWay.length} open notices stand in the way of a merge:` : "no open notice stands in the way of a merge",
          ...where(d.inTheWay),
          ...(d.inTheWay.length ? ["Read each with `canon notices <package>`. Take those on a package the unit changes in the unit itself. Have the", "others settled first, and close each with `canon notices-done <id> --by <pr>`; then ask again."] : []),
          ...(d.askNothing ? [`${d.askNothing} ask nothing of the code: only a title, a reason or a place changed`] : []),
        ].join("\n"));
      }
      if (!rest[0]) return print(await api("GET", "/api/notices"), (d) => d.map((r) => `tier ${String(r.tier ?? "?").padEnd(6)} ${r.package}  ${r.notices} open  ${r.title || ""}`).join("\n") || "(no open notices)");
      const pkg = packageArg(rest[0], await api("GET", "/api/packages"));
      if (args.take) return print(await api("POST", "/api/notices/take", { package: pkg }), (d) => d.map(printNotice).join("\n\n") || "(no open notices)");
      return print(await api("GET", `/api/notices?package=${enc(pkg)}${args.state ? `&state=${enc(args.state)}` : ""}`), (d) => d.map(printNotice).join("\n\n") || "(no open notices)");
    }
    case "notice": {
      const pkgs = await api("GET", "/api/packages"), users = args.packages?.split(",").filter(Boolean).map((p) => packageArg(p, pkgs));
      return print(await api("POST", "/api/notice", { package: packageArg(rest[0], pkgs), subject: rest[1], kind: args.kind,
        detail: readFileSync(rest[2], "utf8").trim(), packages: users }), (d) => `raised for ${d.raised.join(", ")}`);
    }
    case "notices-done": return print(await api("POST", "/api/notices/done", { ids: rest.join(",").split(",").filter(Boolean), by: args.pr }), (d) => `${d.done} closed`);
    case "package-keys": {
      // The list a package's CLAUDE.md holds between its markers is made here and never written by hand.
      const { onlyPassesOn, withKeys } = await checks(), { packageDir } = await extraction();
      const pkgs = await api("GET", "/api/packages"), root = git("rev-parse", "--show-toplevel");
      const here = [...new Set((await checkout()).list("packages").map(packageDir).filter(Boolean))];
      const given = rest.map((p) => folderOf(packageArg(p, pkgs), pkgs));
      if (args.check && args.since === "") throw new Error("give --since <sha>");
      // a package that was removed has no list; one that is here has to have one
      const dirs = !args.check ? given.slice(0, 1) : given.length ? given : args.since ? (await changedDirs(args.since, "HEAD")).filter((d) => here.includes(d)) : here;
      if (!dirs.length && !args.check) throw new Error("name the package's folder");
      const lists = [], names = [];
      for (const dir of dirs) {
        const file = join(root, dir, "CLAUDE.md"), pkg = packageOf(`${dir}/`, pkgs);
        // A name made ahead of its package's entry (docs/engineering/slices/splits/ORDER.md) has no list to compare yet.
        if (!pkg && args.check && existsSync(join(root, dir, "contract.ts")) && onlyPassesOn(readFileSync(join(root, dir, "contract.ts"), "utf8"))) { names.push(dir); continue; }
        if (!pkg) throw new Error(`no package entry is titled for ${dir}`);
        if (!existsSync(file)) throw new Error(`${dir} has no CLAUDE.md. Write one that names its contract, with <!-- canon:keys --> and <!-- /canon:keys --> on lines of their own, then run \`node tools/canon/cli/canon.mjs package-keys ${dir}\``);
        const list = await api("GET", `/api/implements?key=${enc(pkg)}`), text = readFileSync(file, "utf8");
        const now = withKeys(text, pkgs.find((e) => e.key === pkg), list);
        if (now === null) throw new Error(`${dir}/CLAUDE.md has no <!-- canon:keys --> ... <!-- /canon:keys --> markers`);
        if (!args.check) writeFileSync(file, now);
        lists.push({ dir, keys: list.length, current: now === text });
      }
      if (!args.check) return print(lists, ([d]) => `${d.dir}/CLAUDE.md: ${d.keys} keys`);
      const old = lists.filter((l) => !l.current);
      if (old.length) process.exitCode = 1;
      return print(lists, () => old.length
        ? [`${old.length} of ${lists.length} key lists are not what the canon says. For each, run the command and commit what it writes:`,
          ...old.map((l) => `  node tools/canon/cli/canon.mjs package-keys ${l.dir}`)].join("\n")
        : [`${lists.length} key lists are what the canon says`, ...names.map((d) => `${d} has no package entry yet, and only passes on others' items: not compared`)].join("\n"));
    }
    case "tiers": {
      const { dependencies, lostOf, upward } = await checks();
      const pkgs = await api("GET", "/api/packages"), deps = dependencies(await checkout());
      const asked = rest.length ? new Set(rest.map((p) => folderOf(packageArg(p, pkgs), pkgs))) : null;
      const absent = asked ? [...asked].filter((d) => !deps.has(d)) : [];
      if (absent.length) throw new Error(`not in this checkout: ${absent.join(", ")}`);
      if (!deps.size) throw new Error("this checkout has no packages");
      const chosen = new Map([...deps].filter(([d]) => !asked || asked.has(d)));
      const here = new Set([...chosen].flatMap(([d, { uses, tests }]) => [d, ...uses, ...tests]));
      const entries = await showAll(api, pkgs.filter((e) => here.has(folderOf(e.key, pkgs))).map((e) => e.key));
      const tier = new Map(entries.map((e) => [`packages/${nameOf(e)}`, e.properties.tier?.value]));
      const found = { ...upward(chosen, (d) => tier.get(d)), lost: lostOf(chosen) };
      if (found.up.length || found.unknown.length || found.lost.length) process.exitCode = 1;
      return print(found, (d) => [
        `${chosen.size} packages, ${d.count} dependencies: ${d.up.length || "none"} on a higher tier`,
        ...d.up.map((u) => `  ${u.from} (${u.tiers[0]}) depends on ${u.to} (${u.tiers[1]})${u.testsOnly ? ", in its tests alone" : ""}`),
        ...(d.unknown.length ? [`the canon gives no tier for: ${d.unknown.join(", ")}`] : []),
        ...(d.lost.length ? [`no package here has the name: ${d.lost.join("; ")}`] : []),
      ].join("\n"));
    }
    case "coverage": {
      const { TIERS, owed, coverage, citationsOf, unclaimed } = await checks();
      if (!rest[0] && !args.unclaimed) throw new Error(`name a package, or a tier (${TIERS.join(", ")}), or give --unclaimed`);
      const pkgs = await api("GET", "/api/packages");
      if (args.unclaimed) {
        const implemented = new Set();
        for (const { key } of pkgs) for (const e of await api("GET", `/api/implements?key=${enc(key)}`)) implemented.add(e.key);
        return print(unclaimed(implemented, await api("GET", "/api/tree")), (d) => [`${d.length} entries ask something of code and no package implements them`, ...d.map((e) => `  ${line(e)}`)].join("\n"));
      }
      const source = await checkout(), files = source.list("packages");
      const built = pkgs.filter((e) => files.some((f) => f.startsWith(`${folderOf(e.key, pkgs)}/src/`)));
      const keys = TIERS.includes(rest[0])
        ? (await showAll(api, built.map((e) => e.key))).filter((e) => e.properties.tier?.value === rest[0]).map((e) => e.key)
        : [packageArg(rest[0], pkgs)];
      const tree = await api("GET", "/api/tree"), found = [];
      for (const key of keys) {
        const dir = folderOf(key, pkgs), implemented = (await api("GET", `/api/implements?key=${enc(key)}`)).map((e) => e.key);
        found.push({ package: key, dir, here: files.some((f) => f.startsWith(`${dir}/`)), ...coverage(owed(implemented, tree), tree, citationsOf(source, dir)) });
      }
      const part = (title, list) => (list.length ? [`  ${title} (${list.length})`, ...list.map((e) => `    ${line(e)}`)] : []);
      return print(found, (d) => d.map((c) => [
        `${c.dir}: ${c.both.length + c.code.length + c.test.length + c.neither.length} entries that ask something of code, ${c.both.length} cited by its code and by a test; ${c.asksNothing.length} ask nothing`,
        ...(c.here ? [] : ["  it has no folder in this checkout, so there was no code to read"]),
        ...part("cited by neither", c.neither), ...part("cited by code and by no test", c.code), ...part("cited by a test and by no code", c.test),
      ].join("\n")).join("\n\n"));
    }
    default: console.error(USAGE); process.exitCode = 2;
  }
}

// Run as a command, not when a test imports packageOf.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`canon: ${e.message}`);
    if (e.details) console.error(JSON.stringify(e.details, null, 2));
    process.exitCode = e.exitCode ?? 1;
  });
}
