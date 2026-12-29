// canon ai-tests: how a session takes work from the store for the tests of AI models, and stores what comes of it.
// canon.mjs hands over here. The same environment, and long text in files, as for the rest of the command.
import { existsSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const UNREACHED = 3;
const DOLLAR = 1e9;
const USAGE = `canon ai-tests <command> [args] [--by <session>] [--json]
  --by: which session this is, kept the same from a claim to its end; without it, this cloud session's own id
  ready                    what this account still lacks for the work
  next --can <ask,read,write,confirm,protocol>   claim the most useful task of these kinds, for twenty minutes
  claim|renew|release <task>
  done <task> [--note <file>] [--set-aside]      --set-aside: an asking given up, as of a model not capable; the note says why
  task <kind> [<file: what to do>] [--test <test>] [--model <model>] [--protocol <protocol>] [--priority <1-9>]
                           queue a task; a drafted test queues its confirming, and a fault its reading, by themselves
  test [<name>]            the tests, or one's versions
  test <name> <file: words and scoring> --job <number> [--note <file>] [--to-read]     a new version, as a draft;
                           --to-read: its answers hold sentences that code can't judge, so passed ones are read too
  test <name>@<version> --retire --note <file>
  confirm <name>@<version> <file: what was tried to prove it wrong>        never by who wrote it
  protocol [<name> <file: words and settings>]
  material                 the papers and questions kept
  material <file> --for <words>       keep one, of at most 5 MB
  material <digest> --out <file>      fetch any file of the store
  missing <model> [--all] [--queue]   confirmed tests with fewer than ten items answered (--all: drafts too); --queue: as tasks
  hold <provider> <dollars> --for <words>        before asking; prints the hold's id
  settle <hold> <dollars>  what it did cost, once
  settle --before <provider> <dollars> --for <words>   what was spent without a hold
  answer <file.json> <file: the whole answer>    the first holds test ("name@version"), model, protocol, item, run,
                           failed (the checks), cost (dollars, or null) and ms. Sent twice, it is stored once
  answers <test>[@<version>] <model> [--protocol <protocol>]   one model's answers, to go on from or to score again
  read <task>              a reading task's answers
  read <answer> [--out <file>]                   the answer, whole
  read <answer> <misled|missed|form|none|key> <file: why> [--second] [--knows-spanish] [--no-rule-broken]
                           --second: refused to who asked. none for an answer that failed clears it, and it counts as
                           flawless: refused to who asked, and for one that breaks a rule. Where the failed check
                           doesn't tell whether a rule was broken, --no-rule-broken says that none was, and the file
                           why. Of a test with Spanish in it none is refused for any answer, passed or failed, to a
                           reader who doesn't say that they know it: --knows-spanish
  status [<model>]         counts by test and model, the queue and the money
  import <folder> [--as-counted]      jobs.csv, forms.csv, judged.csv and models.csv of the map, as history;
                           --as-counted: as answers of each test's present version, where its words haven't changed;
                           rows that export wrote of this store's own answers (file: store) are passed over
  export <folder>          write jobs.csv, forms.csv and judged.csv
  limit <provider> <dollars> [--at-once <n>]     with Bob's key alone
Exits 1 for a refusal, 2 for a command it doesn't know, and ${UNREACHED} where the store can't be reached.`;

const VALUES = { next: ["can"], done: ["note"], task: ["test", "model", "protocol", "priority"], answers: ["protocol"], test: ["job", "note"], material: ["for", "out"], hold: ["for"], settle: ["for"], read: ["out"], limit: ["at-once"] };
const FLAGS = { done: ["set-aside"], test: ["retire", "to-read"], missing: ["all", "queue"], settle: ["before"], read: ["second", "knows-spanish", "no-rule-broken"], import: ["as-counted"] };

function parse(given) {
  const at = given.indexOf("ai-tests"), rest = [...given.slice(0, at), ...given.slice(at + 1)];
  const valued = new Set(["by", "as", ...Object.values(VALUES).flat()]), out = { _: [] }, named = [];
  for (let i = 0; i < rest.length; i++) {
    if (!rest[i].startsWith("--")) { out._.push(rest[i]); continue; }
    const name = rest[i].slice(2);
    named.push(name);
    if (!valued.has(name)) { out[name] = true; continue; }
    if (rest[i + 1] === undefined || rest[i + 1].startsWith("--")) throw new Error(`--${name} needs a value`);
    out[name] = rest[++i];
  }
  const cmd = out._[0], takes = ["by", "as", "json", ...VALUES[cmd] ?? [], ...FLAGS[cmd] ?? []];
  const unread = cmd && named.find((name) => !takes.includes(name) && name !== "help");
  if (unread) throw new Error(`ai-tests ${cmd} has no option --${unread}; it takes ${takes.map((name) => `--${name}`).join(", ")}`);
  return out;
}

async function client(args) {
  let base = process.env.CANON_URL, token = process.env.CANON_TOKEN, send = (request) => fetch(request);
  if (process.env.CANON_DB) {
    const [{ openLocal }, { R2Node }, { handle }] = await Promise.all([import("../src/d1-node.js"), import("../src/r2-node.js"), import("../src/app.js")]);
    const env = { DB: openLocal(process.env.CANON_DB, fileURLToPath(new URL("../schema.sql", import.meta.url))), ASSETS: new R2Node(`${process.env.CANON_DB}.files`), SESSION_TOKEN: "local", BOB_TOKEN: "local-bob" };
    [base, token, send] = ["http://local", process.env.CANON_TOKEN === "local-bob" ? "local-bob" : "local", (request) => handle(request, env)];
  }
  if (!base || !token) throw new Error("set CANON_URL and CANON_TOKEN (or CANON_DB for a local store)");
  const headers = { authorization: `Bearer ${token}`, "x-canon-role": args.as ?? "builder", "x-canon-by": args.by || process.env.CANON_BY || process.env.CLAUDE_CODE_REMOTE_SESSION_ID || "" };
  const unreached = (why) => Object.assign(new Error(`the store can't be reached: ${why}`), { exitCode: UNREACHED });
  const ask = async (method, path, body) => {
    const res = await send(new Request(new URL(`/api/ai-tests/${path}`, base), { method, headers, body })).catch((e) => { throw unreached(e.cause?.message ?? e.message); });
    if (res.ok) return res;
    const said = await res.json().catch(() => ({}));
    if (res.status >= 500 || !said.error) throw unreached(`${[said.error, said.detail].filter(Boolean).join(": ") || "not an answer of the store"} (HTTP ${res.status})`);
    throw new Error(`${said.error}${said.code ? ` (${said.code})` : ""}`);
  };
  return {
    get: async (path, query = {}) => (await ask("GET", `${path}?${new URLSearchParams(query)}`)).json(),
    post: async (path, body) => (await ask("POST", path, JSON.stringify(body))).json(),
    put: async (file) => (await (await ask("PUT", "file", readFileSync(file))).json()).digest,
    file: async (digest) => Buffer.from(await (await ask("GET", `file?digest=${encodeURIComponent(digest)}`)).arrayBuffer()),
  };
}

// ---------- the map's files ----------

export function fromCsv(said) {
  const lines = [[""]];
  let quoted = false;
  for (let i = 0; i < said.length; i++) {
    const c = said[i], row = lines.at(-1);
    if (quoted) {
      if (c !== '"') row[row.length - 1] += c;
      else if (said[i + 1] === '"') { row[row.length - 1] += '"'; i++; } else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push("");
    else if (c === "\n") lines.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  const [head, ...rest] = lines.filter((row) => row.length > 1 || row[0]);
  return rest.map((row) => Object.fromEntries(head.map((name, n) => [name, row[n] ?? ""])));
}
export function toCsv(head, rows) {
  const cell = (v) => (/[",\r\n]/.test(v ?? "") ? `"${String(v).replaceAll('"', '""')}"` : String(v ?? ""));
  return [head, ...rows.map((row) => head.map((name) => row[name]))].map((row) => `${row.map(cell).join(",")}\n`).join("");
}
const scaled = (v, by) => (v === "" || v === undefined ? null : Math.round(Number(v) * by));

function mapIn(folder) {
  const rows = (name) => { const file = join(folder, name); return existsSync(file) ? fromCsv(readFileSync(file, "utf8")) : []; };
  const whole = (row, ...names) => Object.fromEntries(names.map((name) => [name, Number(row[name] || 0)]));
  return {
    jobs: rows("jobs.csv").map((r) => ({ ...r, ...whole(r, "job") })),
    judged: rows("judged.csv").map((r) => ({ ...r, ...whole(r, "job") })),
    models: rows("models.csv").map((r) => ({ name: r.model, provider: r.provider.toLowerCase() })),
    forms: rows("forms.csv").map((r) => ({ ...r, ...whole(r, "job", "flawless", "items", "missed"), test: r.form, cleared_counted: scaled(r.cleared, 1), misled: Number(r.misleading || 0), form: Number(r.misformed || 0), cost: scaled(r.cost, DOLLAR), ms: scaled(r.seconds, 1000) })),
  };
}
function mapOut(folder, { jobs, forms, judged }) {
  mkdirSync(folder, { recursive: true });
  const write = (name, head, rows) => writeFileSync(join(folder, name), toCsv(head, rows));
  write("jobs.csv", ["job", "stage", "name", "what", "part", "covers", "tested"], jobs);
  write("judged.csv", ["job", "model", "verdict", "why"], judged);
  write("forms.csv", ["job", "form", "model", "flawless", "cleared", "items", "misleading", "missed", "misformed", "basis", "gate", "protocol", "cost", "seconds", "file"], forms.map((r) => ({
    ...r, form: r.test, cleared: r.cleared_counted, misleading: r.misled, misformed: r.form, protocol: r.protocol === "plain" ? "" : r.protocol.replace(/@1$/, ""),
    cost: r.cost === null ? "" : (r.cost / DOLLAR).toFixed(6), seconds: r.ms === null ? "" : (r.ms / 1000).toFixed(1),
  })));
}

// ---------- what this account lacks ----------

async function ready(args) {
  const { env } = process, lacks = [], has = [];
  const check = (ok, what, how) => (ok ? has.push(what) : lacks.push(`${what}: ${how}`));
  try { await (await client(args)).get("export"); has.push("the store answers, so the canon's token is there"); } catch (e) { lacks.push(`the store: ${e.message}`); }
  check(args.by || env.CANON_BY || env.CLAUDE_CODE_REMOTE_SESSION_ID, "a name for this session", "give --by <session>");
  check(env.FIRST_TESTS_ACCOUNT || env.CLOUDFLARE_ACCOUNT_ID, "the gateway's account", "set FIRST_TESTS_ACCOUNT or CLOUDFLARE_ACCOUNT_ID");
  check(env.FIRST_TESTS_GATEWAY, "the gateway's name", "set FIRST_TESTS_GATEWAY");
  const reached = await fetch("https://gateway.ai.cloudflare.com/", { method: "HEAD", signal: AbortSignal.timeout(15_000) }).then(() => null, (e) => e.cause?.message ?? e.message);
  check(reached === null, "the network to gateway.ai.cloudflare.com", `${reached}; allow the host, and set NODE_USE_ENV_PROXY=1`);
  return { ready: lacks.length === 0, has, lacks, not_tried: "the gateway's own token, which only a paid call would show; without the gateway, an account can still read, write and confirm" };
}

// ---------- what is printed ----------

const dollars = (v) => (v === null || v === undefined ? "-" : `$${(v / DOLLAR).toFixed(v % 1e4 ? 6 : 2)}`);
const named = (t) => [t.test && `${t.test}@${t.version}`, t.model, t.protocol].filter(Boolean).join("  ");
const table = (rows) => {
  const wide = rows[0]?.map((_, n) => Math.max(...rows.map((row) => String(row[n]).length))) ?? [];
  return rows.map((row) => row.map((v, n) => String(v).padEnd(wide[n])).join("  ").trimEnd()).join("\n");
};
const printMoney = ({ providers, open_holds: holds }) => [
  ...(providers.length ? providers.map((p) => `${p.provider}: ${dollars(p.remains)} left of ${dollars(p.most)}; spent ${dollars(p.spent)}, held ${dollars(p.held)}; ${p.at_once} may ask at once`) : ["no limit is set yet, so nothing can be asked"]),
  ...holds.map((h) => `  ${h.id} holds ${dollars(h.amount)} of ${h.provider} for ${h.by} since ${h.at}: ${h.what}`),
].join("\n");
const printQueue = (queue) => (queue.length ? `open tasks: ${queue.map((q) => `${q.open} ${q.kind}${q.provider ? ` (${q.provider})` : ""}, ${q.claimed ?? 0} claimed`).join("; ")}` : "no open task");
const printAnswers = (answers) => answers.map((a) => `  ${a.id}  ${a.verdict ?? (a.failed === "[]" ? "passed" : "UNREAD")}  ${a.item}  failed ${a.failed}  asked by ${a.by}`);
const printTask = (t) => [
  `${t.id}  ${t.kind}  ${named(t)}${t.subject ? `\n  ${t.subject}` : ""}`,
  t.claimed_until ? `  claimed by ${t.claimed_by} until ${t.claimed_until}` : `  ${t.state}`,
  ...(t.test_is ? [`  the test: job ${t.test_is.job}, ${t.test_is.state}; its words: ${t.test_is.digest ? `canon ai-tests material ${t.test_is.digest} --out <file>` : "not in the store"}`] : []),
  ...(t.answers ? printAnswers(t.answers) : []),
].join("\n");
function printStatus({ answers, imported, queue, money }) {
  const rows = [...answers, ...imported].map((r) => [r.job, `${r.test}@${r.version ?? "-"}`, r.model, r.protocol, r.items, r.flawless, r.cleared_counted ?? "-", r.misled, r.missed, r.form, r.cleared ?? "-", r.key ?? "-", r.unread ?? "-", r.by_code ?? "-", r.from === "answers" ? "" : r.counts ? "imported, counts" : "imported"]);
  return [rows.length ? table([["job", "test", "model", "protocol", "items", "flawless", "of them cleared", "misled", "missed", "form", "cleared, not counted", "key", "unread", "by code", ""], ...rows]) : "no answers yet", printQueue(queue), printMoney(money)].join("\n\n");
}

// ---------- the commands ----------

export async function run(given) {
  const args = parse(given), [cmd, ...rest] = args._;
  if (!cmd || cmd === "help" || args.help || given.includes("-h")) return console.log(USAGE);
  const print = (data, how) => console.log(args.json ? JSON.stringify(data, null, 2) : how ? how(data) : JSON.stringify(data, null, 2));
  const need = (v, what) => { if (v === undefined) throw new Error(`${what} is needed; see canon ai-tests help`); return v; };
  const words = (file) => (file === undefined ? undefined : readFileSync(file, "utf8").trim());
  const versioned = (v) => { const [, name, version] = /^(.+)@(\d+)$/.exec(need(v, "<name>@<version>")) ?? []; return { name: need(name, "<name>@<version>"), version: Number(version) }; };
  const amount = (v) => { const n = Number(need(v, "an amount in dollars")); if (!(n >= 0)) throw new Error("the amount is to be in dollars, as 0.25"); return Math.ceil(Number((n * DOLLAR).toFixed(3))); };
  if (cmd === "ready") {
    const found = await ready(args);
    if (!found.ready) process.exitCode = 1;
    return print(found, (f) => [...f.has.map((x) => `has    ${x}`), ...f.lacks.map((x) => `lacks  ${x}`), `not tried: ${f.not_tried}`].join("\n"));
  }
  const api = await client(args);
  switch (cmd) {
    case "next": return print(await api.post("next", { can: need(args.can, "--can").split(",") }), (d) => (d.task ? printTask(d.task) : `nothing to claim. ${printQueue(d.queue)}\n${printMoney(d.money)}`));
    case "claim": case "renew": case "release": return print(await api.post(cmd, { id: need(rest[0], "a task") }), printTask);
    case "done": return print(await api.post("done", { id: need(rest[0], "a task"), note: words(args.note), set_aside: args["set-aside"] === true }), printTask);
    case "task": return print(await api.post("task", { kind: need(rest[0], "a kind"), subject: words(rest[1]), test: args.test, model: args.model, protocol: args.protocol, ...(args.priority ? { priority: Number(args.priority) } : {}) }), printTask);
    case "test": {
      const show = (list) => (list.length ? table(list.map((t) => [t.job, `${t.name}@${t.version}`, t.state, `by ${t.written_by}`, t.confirmed_by ? `confirmed by ${t.confirmed_by}` : "", t.to_read ? "to be read" : "", t.digest ? "" : "no words"])) : "no test");
      if (args.retire) return print(await api.post("retire", { ...versioned(rest[0]), notes: words(args.note) }), (t) => show([t]));
      if (!rest[1]) return print(await api.get("test", rest[0] ? { name: rest[0] } : {}), show);
      const digest = await api.put(rest[1]);
      await api.post("material", { digest, what: `words and scoring of ${rest[0]}` });
      return print(await api.post("test", { name: rest[0], job: Number(need(args.job, "--job")), digest, notes: words(args.note), to_read: args["to-read"] === true }), (t) => show([t]));
    }
    case "confirm": return print(await api.post("confirm", { ...versioned(rest[0]), notes: words(need(rest[1], "a file that says what was tried")) }), (t) => `${t.name}@${t.version} is ${t.state}`);
    case "protocol": return rest[0] ? print(await api.post("protocol", { name: rest[0], words: words(need(rest[1], "a file with its words")) }), (p) => `${p.name}@${p.version}`) : print(await api.get("protocol"), (list) => list.map((p) => `${p.name}@${p.version}${p.words ? `\n${p.words}` : "  (no words)"}`).join("\n\n"));
    case "material":
      if (!rest[0]) return print(await api.get("material"), (list) => table(list.map((m) => [m.id, m.digest, m.what])));
      if (args.out) return writeFileSync(args.out, await api.file(rest[0]));
      need(args.for, "--for (what it is for), or --out to fetch one,");
      return print(await api.post("material", { digest: await api.put(rest[0]), what: args.for }), (m) => `${m.id}  ${m.digest}`);
    case "missing": {
      const model = need(rest[0], "a model"), all = args.all === true;
      return print(args.queue ? await api.post("missing", { model, all }) : await api.get("missing", { model, ...(all ? { all: "1" } : {}) }), (d) => [
        d.missing.length ? table(d.missing.map((m) => [m.job, `${m.test}@${m.version}`, m.state, m.protocol, `${m.answers} of 10`, m.set_aside === null ? "" : `set aside: ${m.set_aside}`])) : "nothing is missing",
        ...(args.queue ? [`${d.queued} queued`] : []),
      ].join("\n"));
    }
    case "hold": return print(await api.post("hold", { provider: need(rest[0], "a provider"), amount: amount(rest[1]), what: need(args.for, "--for") }), (d) => `${d.hold}  ${dollars(d.remains)} left of ${dollars(d.most)}`);
    case "settle": {
      const of = need(rest[0], "a hold, or a provider with --before,");
      return print(await api.post("settle", { ...(args.before ? { provider: of, what: args.for } : { hold: of }), amount: amount(rest[1]) }), (d) => `${d.spend}  ${d.most === undefined ? "no limit is set yet" : `${dollars(d.remains)} left of ${dollars(d.most)}`}`);
    }
    case "answer": {
      const { test, cost, ...said } = JSON.parse(readFileSync(need(rest[0], "a file that says what was asked"), "utf8")), { name, version } = versioned(test);
      return print(await api.post("answer", { ...said, test: name, version, cost: cost === null || cost === undefined ? null : amount(cost), digest: await api.put(need(rest[1], "the whole answer's file")) }), (d) => `${d.answer}${d.already ? "  stored already" : ""}`);
    }
    case "answers": {
      const [test, version] = need(rest[0], "a test").split("@");
      return print(await api.get("answers", { test, model: need(rest[1], "a model"), ...(version ? { version } : {}), ...(args.protocol ? { protocol: args.protocol } : {}) }), (d) => (d.answers.length ? printAnswers(d.answers).join("\n") : "no answers"));
    }
    case "read": {
      const id = need(rest[0], "an answer or a task");
      if (rest[1]) return print(await api.post("reading", { answer: id, verdict: rest[1], why: words(need(rest[2], "a file that says why")), second: args.second === true, knows_spanish: args["knows-spanish"] === true, no_rule_broken: args["no-rule-broken"] === true }), (r) => `${id}  ${r.verdict}${r.second ? ", by a second reader" : ""}`);
      if (id.startsWith("k")) return print(await api.get("task", { id }), printTask);
      const found = await api.get("answer", { id }), whole = await api.file(found.digest);
      if (args.out) return writeFileSync(args.out, whole);
      return print({ ...found, whole: whole.toString() }, (d) => [`${d.id}  ${named(d)}  item ${d.item}, asked by ${d.by}; failed ${d.failed}`, ...d.readings.map((r) => `  ${r.verdict}, by ${r.by}${r.second ? "" : ", who asked"}: ${r.why}`), "", d.whole].join("\n"));
    }
    case "status": return print(await api.get("status", rest[0] ? { model: rest[0] } : {}), printStatus);
    case "import": return print(await api.post("import", { ...mapIn(need(rest[0], "a folder")), as_counted: args["as-counted"] === true }), (d) => `${d.forms} rows of tests, ${d.jobs} jobs, ${d.judged} verdicts and ${d.models} models${d.counted ? "; they count for the tests' present versions" : ", as history"}${d.own ? `; ${d.own} rows are this store's own answers (file: store), and are passed over` : ""}`);
    case "export": { const map = await api.get("export"); mapOut(need(rest[0], "a folder"), map); return print({ forms: map.forms.length, jobs: map.jobs.length, judged: map.judged.length }); }
    case "limit": return print(await api.post("limit", { provider: need(rest[0], "a provider"), amount: amount(rest[1]), ...(args["at-once"] ? { at_once: Number(args["at-once"]) } : {}) }), (d) => `${d.provider}: ${dollars(d.remains)} left of ${dollars(d.most)}; ${d.at_once} may ask at once`);
    default: console.error(USAGE); process.exitCode = 2;
  }
}
