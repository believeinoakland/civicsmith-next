// Runs the first tests: `node tools/ai-first-tests/run.ts`, with stand-ins and no AI. A real AI is asked only with
// `--real-ai`, and then nothing but the first call (README).
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type Guard, guard, newLedger } from "./guard.ts";
import { checkDoors, checkGuard, checkKept } from "./guard-checks.ts";
import { type Call, overHttps, type Send, sent } from "./send.ts";
import { BUDGET_TEST, CEILINGS, DESK_WRITES, inDollars } from "./settings.ts";
import { STAND_INS } from "./stand-ins.ts";

const here = dirname(fileURLToPath(import.meta.url));
// The runtime and the bundler that every package's tests use. This folder is no package, so that nothing runs it by itself.
const found = createRequire(join(here, "../workers-test/package.json"));
const { build } = found("esbuild");
const { convertV4MiniflareOptions, Miniflare } = found("miniflare");

const isReal = process.argv.includes("--real-ai");
const isBudget = process.argv.includes("--budget");
const LEDGER = join(here, "ledger", "real.jsonl");
const STOP = join(here, "ledger", "STOP");
const say = (line: string) => void process.stdout.write(`${line}\n`);

if (process.argv.includes("--new-ledger")) {
  mkdirSync(dirname(LEDGER), { recursive: true });
  newLedger(LEDGER);
  say(`a ledger was begun: ${LEDGER}`);
  process.exit(0);
}

type One = { readonly guard: Guard; readonly send: Send; readonly press: () => void; out: number; kept: number };
const scratch = mkdtempSync(join(tmpdir(), "ai-first-tests-"));

function real(): One {
  const { FIRST_TESTS_ACCOUNT: account, FIRST_TESTS_GATEWAY: gateway, FIRST_TESTS_KEY_ALIAS: key } = process.env;
  if (!account || !gateway || !key)
    throw new Error("FIRST_TESTS_ACCOUNT, FIRST_TESTS_GATEWAY and FIRST_TESTS_KEY_ALIAS are to be set: names, no secret");
  const before = guard({ ledger: LEDGER, stop: STOP }).spent();
  // The budget test has a run write as much as the desk lets it, and so a ceiling of its own over all its calls.
  const held = guard({
    ...{ ledger: LEDGER, stop: STOP },
    ...(isBudget ? { mostWritten: DESK_WRITES, ceilings: { ...CEILINGS, all: Math.min(CEILINGS.all, before + BUDGET_TEST) } } : {}),
  });
  // Read once before anything starts, so that one that can't be used is told of at once.
  say(`spent before, at the most: ${inDollars(held.spent())}`);
  return { guard: held, send: overHttps({ account, gateway, key }), press: () => writeFileSync(STOP, ""), out: 0, kept: 0 };
}
/** A provider that stands in, with a guard and a ledger of its own. */
function standIn(name: string): One {
  const file = join(scratch, name.replaceAll("/", "_"));
  const answers = STAND_INS[name.split("/")[0] ?? ""];
  if (answers === undefined) throw new Error(`no stand-in named ${name}`);
  newLedger(file);
  const press = () => writeFileSync(`${file}.stop`, "");
  const send: Send = async (_call, body) => answers(JSON.parse(body), press);
  return { guard: guard({ ledger: file, stop: `${file}.stop`, mostWritten: DESK_WRITES }), send, press, out: 0, kept: 0 };
}

const providers = new Map<string, One>();
let asReal: One | null = null;
function providerOf(name: string): One {
  if (isReal) {
    asReal ??= real();
    return asReal;
  }
  const one = providers.get(name) ?? standIn(name);
  providers.set(name, one);
  return one;
}

let next = "null";
/** All that the small world asks outside itself comes here, and nowhere else. */
async function outside(request: Request): Promise<Response> {
  const name = decodeURIComponent(new URL(request.url).pathname.slice(1));
  if (new URL(request.url).hostname !== "guard.invalid") return new Response(null, { status: 403 });
  if (name === "tell") {
    say(`  ${await request.text()}`);
    return new Response("ok");
  }
  if (name === "next") {
    const answer = next;
    next = request.method === "POST" ? await request.text() : "null";
    return new Response(answer, { headers: { "content-type": "application/json" } });
  }
  if (name.startsWith("heard/")) {
    const { out, kept } = providerOf(name.slice("heard/".length));
    return Response.json({ out, kept });
  }
  const one = providerOf(name);
  const call = (await request.json()) as Call;
  const send: Send = (...given) => {
    one.out += 1;
    return one.send(...given);
  };
  return sent(one.guard, send, call, (line) => {
    if (line.startsWith("not sent")) one.kept += 1;
    if (isReal || process.argv.includes("--each-call")) say(`    ${name}: ${line}`);
  });
}

async function cases(file: string): Promise<number> {
  const path = join(here, file);
  const of = (name: string) => join(here, "../../packages", name, "node_modules");
  const { outputFiles } = await build({
    stdin: {
      contents: `export { Cases } from ${JSON.stringify(path)}; export default { fetch: () => new Response(null) };`,
      resolveDir: here,
      loader: "ts",
    },
    ...{ bundle: true, format: "esm", platform: "neutral", target: "es2023", write: false, outfile: "script.js" },
    ...{ conditions: ["workerd", "worker", "import"], external: ["cloudflare:*", "node:*"] },
    nodePaths: [of("slice/assistant"), of("slice/ai-use"), of("fleet/agent")],
  });
  const runtime = new Miniflare(
    convertV4MiniflareOptions({
      modules: [{ type: "ESModule", path: "script.js", contents: outputFiles[0].text }],
      ...{ compatibilityDate: "2026-12-01", compatibilityFlags: ["nodejs_compat"], cf: false },
      durableObjects: { CASES: { className: "Cases", useSQLite: true } },
      r2Buckets: ["FILES"],
      outboundService: outside,
    }),
  );
  let [ran, failed] = [0, 0];
  try {
    const space = await runtime.getDurableObjectNamespace("CASES");
    const fresh = () => space.get(space.newUniqueId());
    const only = process.argv.find((one) => one.startsWith("--only="))?.slice(7);
    for (const name of await fresh().names()) {
      // One with a dash before it is asked for by another.
      if (name.startsWith("-") || (only !== undefined && !name.includes(only))) continue;
      say(name);
      ran += 1;
      try {
        await fresh().run(name);
      } catch (failure) {
        failed += 1;
        const { message, thrownAt } = failure as { message: string; thrownAt?: string };
        say(`  FAILED: ${message}\n${String(thrownAt ?? "").split("\n").slice(1, 5).join("\n")}`);
      }
    }
  } finally {
    await runtime.dispose();
  }
  if (ran === 0) throw new Error("no case has the words of --only");
  return failed;
}

try {
  if (isReal) providerOf("works");
  else {
    checkGuard(scratch, say);
    await checkKept(scratch, say);
    await checkDoors(say);
  }
  const failed = await cases(isBudget ? "budget.cases.ts" : isReal ? "first-call.cases.ts" : "step-1.cases.ts");
  say(failed === 0 ? "all as it should be" : `${failed} FAILED`);
  process.exitCode = failed === 0 ? 0 : 1;
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
