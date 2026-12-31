// The tests' store (`canon ai-tests`, on `main` in tools/canon) as a run that asks uses it: it finds each form's test there,
// holds the run's ceiling at the provider, sends every whole answer as it comes, and settles the hold once with what the
// ledger counted, also after a failure or a stop. The guard on this machine stands behind it, and knows nothing of it.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { guard } from "./guard.ts";
import { saidOf } from "./protocols.ts";
import { inDollars, type Provider } from "./settings.ts";
import type { FormAsked } from "./test-file.ts";

/** Each provider by its name in the store. */
export const NAMED: { readonly [P in Provider]: string } = { openai: "openai", anthropic: "anthropic", "google-ai-studio": "google" };
const COMMAND_MS = 60_000;
/** The code with which a command ends that couldn't reach the store. */
export const UNREACHED = 3;
/** How long calls under way are waited for once a run is stopped. After that they count as all they could cost. */
const LAST_CALLS_MS = 5_000;
/** A stop may come by two ways at once, and only a second one after this is somebody's impatience. */
const IMPATIENT_MS = 1_000;
/** After so long a hold whose answer was lost was never made, where it doesn't stand in the store. */
const LATE_MS = 60_000;
const AT_ONCE = 8;

export type Told = { readonly code: number; readonly out: string; readonly why: string };
type Test = { readonly name: string; readonly version: number; readonly state: string; readonly digest: string; readonly to_read?: number };
/** Why the store's test isn't the one that this program asks by its form, or nothing. `words` are the test's own. */
export function isOf({ form, mark, read }: FormAsked, words: string, { to_read }: { readonly to_read?: number }): string | null {
  if (!words.includes(mark)) return `its words are of another question or scoring than this program's: bring this checkout up to date, or register the test anew (register.ts --to=<folder> --forms=${form}), and then take over what answers may be (rescore.ts --test=${form} --keep) before it is asked`;
  // Else what code let pass would count as flawless, with its sentences read by nobody.
  return read !== undefined && to_read !== 1 ? "its sentences are to be read, and it stands there as if code could judge them: retire it (ai-tests test <name>@<version> --retire --note <file>), then store its file again with --to-read" : null;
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

/** Where a run keeps what the store hasn't taken yet: answers, and which holds are open. `compared`: which answers of another
 *  state of the scoring `rescore.ts` found to turn nothing. */
export const keptAt = (isReal: boolean): { readonly folder: string; readonly holds: string; readonly compared: string } => {
  const at = isReal ? join(import.meta.dirname, "ledger") : tmpdir();
  return { folder: join(at, isReal ? "to-store" : "ai-trial-to-store"), holds: join(at, isReal ? "holds" : "ai-trial-holds"), compared: join(at, isReal ? "compared" : "ai-trial-compared") };
};
const dollars = (billionths: number): string => (billionths / 1e9).toFixed(9);
/** What this machine knows of a run's hold, from before it is asked for until it is settled: by the run's name it stands in
 *  the store, and by its step in the ledger. */
type Program = { readonly pid: number; readonly born: string | null };
type Known = Program & {
  readonly run: string;
  readonly step: string;
  readonly ledger: string;
  /** Where a run's calls are of other steps than its own, as those of programs that it starts: what the ledger counted before
   *  it. All that was counted since is then taken for its own, and never less than was spent. */
  readonly before?: number;
};
type OpenHold = { readonly id: string; readonly what: string; readonly by: string; readonly provider: string };
/** When a program began, by which it is told from a later one with its number, or `null` where it is gone. A system that
 *  doesn't tell says "there" of one that is. */
function bornOf(pid: number): string | null {
  if (existsSync("/proc/self/stat"))
    try {
      const [state, ...rest] = readFileSync(`/proc/${pid}/stat`, "utf8").split(") ").at(-1)?.split(" ") ?? [];
      // One that has ended may wait there for whoever began it.
      return state === "Z" || state === "X" ? null : (rest[18] ?? null);
    } catch {
      return null;
    }
  try {
    process.kill(pid, 0);
    return "there";
  } catch {
    return null;
  }
}
/** Whether a program that wrote down its number and when it began still runs. */
export const runsOn = ({ pid, born }: Program): boolean => born !== null && bornOf(pid) === born;
/** Settles the holds that runs on this machine left open, each with what the ledger counts for it: a call whose cost was
 *  never written counts as all it could cost. A run that goes on is left alone. Answers how many are still open. */
export async function settleLeft(command: ReturnType<typeof commandOf>, holds: string, own = ""): Promise<number> {
  const files = existsSync(holds) ? readdirSync(holds).filter((name) => name.endsWith(".json")).map((name) => join(holds, name)) : [];
  let left = 0;
  let open: readonly OpenHold[] | null = null;
  for (const file of files) {
    try {
      const { run, step, ledger, before, pid, born }: Known = JSON.parse(readFileSync(file, "utf8"));
      if (run !== own && runsOn({ pid, born })) continue;
      left += 1;
      if (open === null) {
        const { code, out, why } = await command("status", "--json");
        if (code !== 0) throw new Error(why);
        open = JSON.parse(out).money.open_holds as readonly OpenHold[];
      }
      const hold = open.find(({ what }) => what.startsWith(`${run}: `));
      if (hold === undefined && Date.now() - statSync(file).mtimeMs < LATE_MS) {
        // Nobody holds it now, and what was asked a moment ago may still be on its way there: a later run looks again.
        left -= 1;
        continue;
      }
      if (hold !== undefined) {
        const counted = guard({ ledger, stop: "" });
        const took = before === undefined ? counted.spent(step) : counted.spent() - before;
        const { code, why } = await command("settle", hold.id, dollars(took));
        if (code !== 0 && !/settled already/.test(why)) throw new Error(`${hold.id}: ${why}`);
        console.log(`the hold ${hold.id} that ${run} left open is settled with ${inDollars(took)}, by the ledger`);
      }
      rmSync(file, { force: true });
      left -= 1;
    } catch (failure) {
      console.error(`a hold that a run on this machine left open isn't settled yet: ${basename(file)}: ${failure instanceof Error ? failure.message : "unknown"}`);
    }
  }
  return left;
}

export function storeAt({ canon, provider, model, protocol, run, isPractice, folder, holds, ledger, step, before, task }: {
  /** The path of `canon.mjs`. */
  readonly canon: string;
  readonly provider: Provider;
  readonly model: string;
  /** By its name, or as `name@version`. */
  readonly protocol: string;
  readonly run: string;
  /** The store counts every answer it holds, so one to a practice item isn't sent. */
  readonly isPractice: boolean;
  /** Where an answer is kept until the store has it. */
  readonly folder: string;
  /** Where it is written down which holds are open. */
  readonly holds: string;
  readonly ledger: string;
  readonly step: string;
  /** As in `Known`. */
  readonly before?: number;
  /** The claimed task that this run is of, where it is of one. */
  readonly task: string | undefined;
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
   *  has a mark that tells its question and scoring from any other (`test-file.ts`), which stands in the words of its test. `versions`: where one is given, no
   *  other version will do. */
  async function find(forms: readonly FormAsked[], versions: ReadonlyMap<string, number>): Promise<void> {
    mkdirSync(folder, { recursive: true, mode: 0o700 });
    await needed("missing", model, "--json");
    if (protocol !== "plain") {
      const [name = "", asked] = protocol.split("@");
      const known: readonly { name: string; version: number; words: string }[] = JSON.parse(await needed("protocol", "--json"));
      const one = known.filter((other) => other.name === name && (asked === undefined || other.version === Number(asked))).sort((a, b) => b.version - a.version)[0];
      if (one === undefined) throw new Error(`the store has no protocol ${protocol}`);
      if (one.words !== saidOf(name)) throw new Error(`the store's ${name}@${one.version} has other words than protocols.ts, by which this run would ask`);
      way = `${name}@${one.version}`;
    }
    const all: readonly Test[] = JSON.parse(await needed("test", "--json"));
    const lacking: string[] = [];
    const left = [...forms];
    const look = async (): Promise<void> => {
      for (let next = left.shift(); next !== undefined; next = left.shift()) {
        const { form } = next;
        const present = all.filter(({ name }) => name === form).sort((a, b) => b.version - a.version)[0];
        if (present === undefined || present.state === "retired") lacking.push(`${form}: no test`);
        else if ((versions.get(form) ?? present.version) !== present.version) lacking.push(`${form}@${versions.get(form)}: the store has version ${present.version} by now`);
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
  /** Who asks, as the command takes it from here: an answer that another session's run sends later stays this one's, who may
   *  not clear it (`canon ai-tests read`). */
  const asker = process.env.CANON_BY || process.env.CLAUDE_CODE_REMOTE_SESSION_ID || undefined;
  /** Stands with the hold and with each answer that is kept, so that no other program takes them while this one goes on. */
  const self: Program = { pid: process.pid, born: bornOf(process.pid) };
  const record = join(holds, `${run}.json`);

  function loud(why: string): void {
    isTold = true;
    let amount = "what the ledger counted";
    try {
      amount = dollars(counted());
    } catch {}
    process.exitCode = 1;
    console.error(`\n!!! THE HOLD ${hold} IS NOT SETTLED (${why}). All of it counts as spent until the next run on this machine settles it by the ledger, or this same session does:\n!!!   canon ai-tests settle ${hold} ${amount}\n`);
  }
  /** Settles the hold with what the ledger counted. However often it is asked, it is done once. */
  function settle(): Promise<boolean> {
    settling ??= (async () => {
      const held = await holding;
      // A hold whose answer was lost may stand all the same, by this run's name.
      if (held?.code === UNREACHED) {
        await settleLeft(command, holds, run);
        return true;
      }
      if (held === null || held.code !== 0 || hold === null) {
        rmSync(record, { force: true });
        return true;
      }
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
          rmSync(record, { force: true });
          // To the last billionth, since `model.ts` adds these up.
          console.log(`the hold ${hold} is settled with $${dollars(took)}`);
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
   *  `stop` is to cut off what is still under way, and what `count` answers is what the hold is settled with. */
  async function take(ceiling: number, count: () => number, stop: () => void): Promise<void> {
    counted = count;
    let since = 0;
    const end = async (code: number): Promise<never> => {
      process.exitCode = code;
      isStopping = true;
      // What is under way is paid for: an answer that comes in time is kept, before all else is cut off.
      await Promise.race([Promise.allSettled([...calls]), new Promise((resolve) => setTimeout(resolve, LAST_CALLS_MS))]);
      await new Promise((resolve) => setTimeout(resolve, 100));
      stop();
      const isDone = await settle();
      await drain();
      process.exit(isDone ? code : 1);
    };
    for (const [signal, code] of [["SIGINT", 130], ["SIGTERM", 143], ["SIGHUP", 129]] as const)
      process.on(signal, () => {
        // A second one won't wait. The line below says what is open, and the next run settles it.
        if (since > 0 && Date.now() - since > IMPATIENT_MS) process.exit(code);
        since ||= Date.now();
        // By another signal, or by a failure, which this one only follows.
        if (isStopping) return;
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
    await settleLeft(command, holds);
    mkdirSync(holds, { recursive: true, mode: 0o700 });
    writeFileSync(record, JSON.stringify({ run, step, ledger, ...(before === undefined ? {} : { before }), ...self } satisfies Known), { mode: 0o600 });
    holding = command("hold", NAMED[provider], dollars(ceiling), "--for", `${run}: ${model}`).then((told) => {
      if (told.code === 0) hold = /^h\w+/.exec(told.out)?.[0] ?? null;
      return told;
    });
    const { code, out, why } = await holding;
    if (code !== 0) {
      await settle();
      throw new Error(`nothing is asked, since the store didn't hold ${inDollars(ceiling)}: ${why}`);
    }
    if (hold === null) throw new Error(`the store held the money, and its answer can't be read: ${out.slice(0, 200)}`);
    console.log(`${run}: ${inDollars(ceiling)} is held as ${hold}`);
    if (!(await isClaimed())) throw new Error("nothing is asked, since the claim on the test is lost");
  }
  /** Whether the task that this run is of is still claimed by this session, whose claim then holds for as long again. */
  async function isClaimed(): Promise<boolean> {
    if (task === undefined) return true;
    for (let tries = 0; tries < 3; tries++) {
      const { code } = await command("renew", task);
      if (code !== UNREACHED) return code === 0;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    return false;
  }

  /** Answers not in the store yet, each by its file, and why. */
  const unsent = new Map<string, string>();
  let sending: Promise<void> = Promise.resolve();
  let stored = 0;
  let practised = 0;
  type Written = { readonly name: string; readonly about: string; readonly whole: string };
  /** Those that can't be written down, as where the disk is full. */
  const unwritten: Written[] = [];
  let isFull = false;
  let spare: string | null = null;
  /** Writes an answer down, in another folder where its own takes nothing, and answers its path. */
  function write({ name, about, whole }: Written): string | null {
    for (const at of [() => folder, () => (spare ??= mkdtempSync(join(tmpdir(), "ai-answers-")))]) {
      let file = "";
      try {
        file = join(at(), name);
        // Under its own name it is whole, and with the short file it can be sent.
        for (const [end, text] of [[".whole.json", whole], [".json", about]] as const) {
          writeFileSync(`${file}${end}.part`, text, { mode: 0o600 });
          renameSync(`${file}${end}.part`, file + end);
        }
        return file;
      } catch (failure) {
        if (!isFull) console.error(`an answer can't be written down, so nothing more is asked: ${failure instanceof Error ? failure.message : "unknown"}`);
        isFull = true;
        // Half of it would be taken for an answer that nobody can lay to a test.
        for (const end of [".whole.json", ".whole.json.part", ".json.part"])
          try {
            rmSync(file + end, { force: true });
          } catch {}
      }
    }
    return null;
  }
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
    const name = `${run}-${item.replace(/[^\w.-]/g, "_")}`;
    const about = { test: tests.get(form), model, protocol: way, item, run, failed, cost: cost === null ? null : cost / 1e9, ms, ...self, by: asker };
    const written = { name, about: JSON.stringify(about), whole };
    const file = write(written);
    if (file === null) return void unwritten.push(written);
    unsent.set(file, "not sent yet");
    sending = sending.then(() => send(file));
  }
  let draining: Promise<void> | null = null;
  /** Waits for what is being sent, sends again what the store didn't take, and says what it still lacks. */
  function drain(): Promise<void> {
    draining ??= (async () => {
      await sending;
      for (let tries = 0; tries < 3 && unsent.size + unwritten.length > 0; tries++) {
        if (tries > 0) await new Promise((resolve) => setTimeout(resolve, 1_000 * tries));
        for (const one of unwritten.splice(0)) {
          const file = write(one);
          if (file === null) unwritten.push(one);
          else unsent.set(file, "not sent yet");
        }
        for (const file of [...unsent.keys()]) await send(file);
      }
      if (practised > 0) console.log(`practice: ${practised} answers are not sent to the store, which would count them`);
      if (stored > 0) console.log(`${stored} answers are in the store, as ${run}`);
      if (unwritten.length > 0) {
        process.exitCode = 1;
        console.error(`!!! ${unwritten.length} ANSWERS ARE LOST, which were paid for and could neither be written down nor sent: ${unwritten.map(({ name }) => name).join(", ")}`);
      }
      if (unsent.size === 0) return;
      process.exitCode = 1;
      console.error(`!!! ${unsent.size} ANSWERS ARE NOT IN THE STORE. They are kept; send each with canon ai-tests answer <it>.json <it>.whole.json${asker === undefined ? "" : ` --by ${asker}`}:`);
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
    isClaimed,
    /** Whether no other call may go out: the hold is about to be settled, or an answer couldn't be written down. */
    isStopping: (): boolean => isStopping || isFull,
    /** Whether the hold stands open, so that the ledger is still needed. */
    isOpen: (): boolean => existsSync(record),
    /** Ends a run that came to its end. */
    async close(): Promise<void> {
      await settle();
      await drain();
    },
  };
}
