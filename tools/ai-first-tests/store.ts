// The tests' store (`canon ai-tests`, on `main` in tools/canon) as a run that asks uses it: it finds each form's test there,
// holds the run's ceiling at the provider, sends every whole answer as it comes, and settles the hold once with what the
// ledger counted, also after a failure or a stop. The guard on this machine stands behind it, and knows nothing of it.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { inDollars, type Provider } from "./settings.ts";
import type { FormAsked } from "./test-file.ts";

/** Each provider by its name in the store. */
export const NAMED: { readonly [P in Provider]: string } = { openai: "openai", anthropic: "anthropic", "google-ai-studio": "google" };
const COMMAND_MS = 60_000;
/** The code with which a command ends that couldn't reach the store. */
export const UNREACHED = 3;
/** How long calls under way are waited for once a run is stopped. After that they count as all they could cost. */
const LAST_CALLS_MS = 5_000;
const AT_ONCE = 8;

export type Told = { readonly code: number; readonly out: string; readonly why: string };
type Test = { readonly name: string; readonly version: number; readonly state: string; readonly digest: string; readonly to_read?: number };
/** Why the store's test isn't the one that this program asks by its form, or nothing. `words` are the test's own. */
export function isOf({ mark, read }: FormAsked, words: string, { to_read }: { readonly to_read?: number }): string | null {
  if (!words.includes(mark)) return "its words are of another question or scoring than this program's";
  // Else what code let pass would count as flawless, with its sentences read by nobody.
  return read !== undefined && to_read === 0 ? "its sentences are to be read, and it stands there as if code could judge them (--to-read)" : null;
}
export type Whole = {
  readonly form: string;
  readonly item: string;
  readonly failed: readonly string[];
  /** In billionths of a dollar. */
  readonly cost: number | null;
  readonly ms: number;
  readonly whole: string;
};
/** One `canon ai-tests` command, by the path of `canon.mjs`. */
export const commandOf = (canon: string) => (...args: string[]): Promise<Told> =>
  new Promise((resolve) => {
    // In a group of its own, so that a stop by the keyboard doesn't cut off what settles the hold.
    const child = spawn(process.execPath, ["--no-warnings", canon, "ai-tests", ...args], { detached: true, timeout: COMMAND_MS, stdio: ["ignore", "pipe", "pipe"] });
    const [out, err]: [Buffer[], Buffer[]] = [[], []];
    child.stdout.on("data", (some) => out.push(some));
    child.stderr.on("data", (some) => err.push(some));
    const over = (code: number, why: string) => resolve({ code, out: Buffer.concat(out).toString(), why: why.trim().slice(0, 1_000) });
    child.on("error", (failure) => over(1, failure.message));
    // One that was cut off may have done its work all the same, as one that couldn't reach the store may have.
    child.on("close", (code) => over(code ?? UNREACHED, Buffer.concat(err).toString() || `it ended with ${code ?? "no answer in time"}`));
  });
export type Store = ReturnType<typeof storeAt>;

export function storeAt({ canon, provider, model, protocol, run, isPractice, folder }: {
  /** The path of `canon.mjs`. */
  readonly canon: string;
  readonly provider: Provider;
  readonly model: string;
  readonly protocol: string;
  readonly run: string;
  /** The store counts every answer it holds, so one to a practice item isn't sent. */
  readonly isPractice: boolean;
  /** Where an answer is kept until the store has it. */
  readonly folder: string;
}) {
  const command = commandOf(canon);
  const needed = async (...args: string[]): Promise<string> => {
    const { code, out, why } = await command(...args);
    if (code !== 0) throw new Error(`the store: ${args[0]}: ${why}`);
    return out;
  };

  /** Each form's test as `name@version`. */
  const tests = new Map<string, string>();
  let way = "plain";
  /** Finds what the run needs in the store, and refuses the run where something isn't there. Each form
   *  has a mark that tells its question and scoring from any other (`test-file.ts`), which stands in the words of its test. */
  async function find(forms: readonly FormAsked[]): Promise<void> {
    mkdirSync(folder, { recursive: true, mode: 0o700 });
    await needed("missing", model, "--json");
    if (protocol !== "plain") {
      const known: readonly { name: string; version: number }[] = JSON.parse(await needed("protocol", "--json"));
      const version = Math.max(0, ...known.filter(({ name }) => name === protocol).map((one) => one.version));
      if (version === 0) throw new Error(`the store has no protocol ${protocol}`);
      way = `${protocol}@${version}`;
    }
    const all: readonly Test[] = JSON.parse(await needed("test", "--json"));
    const lacking: string[] = [];
    const left = [...forms];
    const look = async (): Promise<void> => {
      for (let next = left.shift(); next !== undefined; next = left.shift()) {
        const { form } = next;
        const present = all.filter(({ name }) => name === form).sort((a, b) => b.version - a.version)[0];
        if (present === undefined || present.state === "retired") lacking.push(`${form}: no test`);
        else if (present.digest === "") lacking.push(`${form}@${present.version}: its words aren't in the store`);
        else {
          const file = join(folder, `words-${run}-${form}`);
          await needed("material", present.digest, "--out", file);
          const words = readFileSync(file, "utf8");
          rmSync(file);
          const other = isOf(next, words, present);
          if (other === null) tests.set(form, `${form}@${present.version}`);
          else lacking.push(`${form}@${present.version}: ${other}`);
        }
      }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, look));
    if (lacking.length > 0) throw new Error(`nothing is asked, since the store lacks tests (register.ts makes their files):\n  ${lacking.sort().join("\n  ")}`);
  }

  let hold: string | null = null;
  let holding: Promise<Told> | null = null;
  let settling: Promise<boolean> | null = null;
  let isSettled = false;
  let isTold = false;
  let isStopping = false;
  let counted: () => number = () => 0;
  const calls = new Set<Promise<unknown>>();
  const dollars = (billionths: number): string => (billionths / 1e9).toFixed(9);

  function loud(why: string): void {
    isTold = true;
    let amount = "what the ledger counted";
    try {
      amount = dollars(counted());
    } catch {}
    process.exitCode = 1;
    console.error(`\n!!! THE HOLD ${hold} IS NOT SETTLED (${why}). All of it counts as spent until this same session settles it:\n!!!   canon ai-tests settle ${hold} ${amount}\n`);
  }
  /** Settles the hold with what the ledger counted. However often it is asked, it is done once. */
  function settle(): Promise<boolean> {
    settling ??= (async () => {
      const held = await holding;
      if (held === null || held.code !== 0 || hold === null) return true;
      let took: number;
      try {
        took = counted();
      } catch (failure) {
        loud(`the ledger can't be read: ${failure instanceof Error ? failure.message : "unknown"}`);
        return false;
      }
      let why = "";
      for (let tries = 0; tries < 3; tries++) {
        if (tries > 0) await new Promise((resolve) => setTimeout(resolve, 1_000 * tries));
        const told = await command("settle", hold, dollars(took));
        // Only this run knows the hold, so where it is settled already an earlier try came through.
        if (told.code === 0 || /settled already/.test(told.why)) {
          isSettled = true;
          console.log(`the hold ${hold} is settled with ${inDollars(took)}`);
          return true;
        }
        why = told.why;
      }
      loud(why);
      return false;
    })();
    return settling;
  }

  /** Holds the ceiling, and refuses the run where the store does. From then on a failure or a signal settles it too:
   *  `stop` is to let no other call out, and what `count` answers is what the hold is settled with. */
  async function take(ceiling: number, count: () => number, stop: () => void): Promise<void> {
    counted = count;
    const end = async (code: number): Promise<never> => {
      process.exitCode = code;
      isStopping = true;
      stop();
      await Promise.race([Promise.allSettled([...calls]), new Promise((resolve) => setTimeout(resolve, LAST_CALLS_MS))]);
      const isDone = await settle();
      await drain();
      process.exit(isDone ? code : 1);
    };
    for (const [signal, code] of [["SIGINT", 130], ["SIGTERM", 143], ["SIGHUP", 129]] as const)
      process.on(signal, () => {
        // A second one won't wait, and the line below still says what is open.
        if (isStopping) process.exit(code);
        console.error(`stopped by ${signal}`);
        void end(code);
      });
    let isBroken = false;
    process.on("uncaughtException", (failure) => {
      if (isBroken) return;
      isBroken = true;
      console.error(failure);
      void end(1);
    });
    process.on("exit", () => {
      if (hold !== null && !isSettled && !isTold) loud("the run ended before it was");
    });
    holding = command("hold", NAMED[provider], dollars(ceiling), "--for", `${run}: ${model}`).then((told) => {
      if (told.code === 0) hold = /^h\w+/.exec(told.out)?.[0] ?? null;
      return told;
    });
    const { code, out, why } = await holding;
    if (code !== 0) throw new Error(`nothing is asked, since the store didn't hold ${inDollars(ceiling)}: ${why}${code === UNREACHED ? "\nIf it held it all the same, `canon ai-tests status` shows the hold, to be settled with 0" : ""}`);
    if (hold === null) throw new Error(`the store held the money, and its answer can't be read: ${out.slice(0, 200)}`);
    console.log(`${run}: ${inDollars(ceiling)} is held as ${hold}`);
  }

  /** Answers not in the store yet, each by its file, and why. */
  const unsent = new Map<string, string>();
  let sending: Promise<void> = Promise.resolve();
  let stored = 0;
  let practised = 0;
  const send = async (file: string): Promise<void> => {
    const { code, why } = await command("answer", `${file}.json`, `${file}.whole.json`);
    if (code === 0) {
      stored += 1;
      unsent.delete(file);
      for (const end of [".json", ".whole.json"]) rmSync(file + end, { force: true });
    } else unsent.set(file, why);
  };
  /** Keeps an answer on disk and sends it, one after another, while the run goes on. */
  function answer({ form, item, failed, cost, ms, whole }: Whole): void {
    if (isPractice) {
      practised += 1;
      return;
    }
    const file = join(folder, `${run}-${item.replace(/[^\w.-]/g, "_")}`);
    const about = { test: tests.get(form), model, protocol: way, item, run, failed, cost: cost === null ? null : cost / 1e9, ms };
    writeFileSync(`${file}.whole.json`, whole, { mode: 0o600 });
    writeFileSync(`${file}.json`, JSON.stringify(about), { mode: 0o600 });
    unsent.set(file, "not sent yet");
    sending = sending.then(() => send(file));
  }
  let draining: Promise<void> | null = null;
  /** Waits for what is being sent, sends again what the store didn't take, and says what it still lacks. */
  function drain(): Promise<void> {
    draining ??= (async () => {
      await sending;
      for (let tries = 0; tries < 3 && unsent.size > 0; tries++) {
        if (tries > 0) await new Promise((resolve) => setTimeout(resolve, 1_000 * tries));
        for (const file of [...unsent.keys()]) await send(file);
      }
      if (practised > 0) console.log(`practice: ${practised} answers are not sent to the store, which would count them`);
      if (stored > 0) console.log(`${stored} answers are in the store, as ${run}`);
      if (unsent.size === 0) return;
      process.exitCode = 1;
      console.error(`!!! ${unsent.size} ANSWERS ARE NOT IN THE STORE. They are kept; send each with canon ai-tests answer <it>.json <it>.whole.json:`);
      for (const [file, why] of unsent) console.error(`!!!   ${file}: ${why}`);
    })();
    return draining;
  }

  return {
    find,
    take,
    answer,
    /** A call that is under way. */
    under<T>(call: Promise<T>): Promise<T> {
      calls.add(call);
      const over = () => calls.delete(call);
      call.then(over, over);
      return call;
    },
    /** Whether the hold is about to be settled, so that no other call may go out. */
    isStopping: (): boolean => isStopping,
    /** Ends a run that came to its end. */
    async close(): Promise<void> {
      await settle();
      await drain();
    },
  };
}
