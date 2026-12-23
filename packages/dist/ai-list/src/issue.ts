// Making the list from what is held, signing it, and serving it.
import { normalizeKey } from "@civicsmith/found-signatures";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { type AiId, type AiList, type ListedAi, readAiList, type SharedResult } from "@civicsmith/slice-ai-accounts";
import type * as C from "../contract.ts";
import { jobsAcross } from "./figures.ts";
import { must } from "./outcome.ts";
import { countingTests, formsOf, inForm, isSame, ownTests, type Test } from "./results.ts";
import { byPart, bytesOf, ENTRIES_MAX } from "./shapes.ts";
import { entries, heldFacts } from "./standings.ts";
import type { ServiceState } from "./state.ts";
import { ISSUE, SEALED, UNTOLD } from "./tables.ts";
import { combinedVerdicts, ownVerdicts } from "./verdicts.ts";

/** Where the signed list is served from. */
export const LIST_FILE = "list.json";
/** The longest list, in bytes: a copy takes one of up to 1,900,000, and marks add a little. */
const TEXT_MAX = 1_800_000;

/** A listed AI with its parts, in each form it is asked in, as Civicsmith's own tests in that form found them. */
// canon:1rzmzs — The first test gate decides which AIs Civicsmith offers, and does not gate a member's work
// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
function listedAi(state: ServiceState, ai: C.AiFacts & Pick<ListedAi, "standing">): ListedAi {
  const all = ownTests(state, ai);
  return {
    ...ai,
    forms: formsOf(ai).map((adapter) => {
      const tests = inForm(all, adapter);
      return {
        adapter,
        parts: ownVerdicts(tests, state.given.marks),
        typical: byPart((part) => tests.find((test) => test.typical[part] !== null)?.typical[part] ?? null),
      };
    }),
  };
}

/** What the counting tests of one AI in one form together found; the first is the newest. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
// canon:npzxaq — Results other teams sent
// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
function combined(state: ServiceState, tests: readonly [Test, ...Test[]], isListed: boolean): SharedResult {
  const [first] = tests;
  return {
    ai: isListed ? first.ai : null,
    name: first.name,
    adapter: first.adapter,
    parts: combinedVerdicts(tests, state.given.marks),
    jobs: jobsAcross(tests.map((test) => test.jobs)),
    tests: tests.slice(0, ENTRIES_MAX).map(({ kind, team, isNameChecked, day }) =>
      kind === "team"
        ? {
            by: isNameChecked ? team : null,
            nameUnchecked: team !== null && !isNameChecked,
            ...{ day, grade: "reported" },
          }
        : { by: "Civicsmith", nameUnchecked: false, day, grade: "confirmed" },
    ),
  };
}

/** What the list says beside results, which it says whatever else is left out. */
type Core = Pick<AiList, "providers" | "plans"> & { readonly ais: readonly ListedAi[] };
type Says = Core & { readonly results: readonly SharedResult[] };

/** The counting tests by the AI they are of, at one exact version and in one form, the most recently tested first. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
function testsByAi(state: ServiceState): readonly [Test, ...Test[]][] {
  const byAi = new Map<string, [Test, ...Test[]]>();
  for (const test of countingTests(state)) {
    const of = JSON.stringify([test.ai, test.provider, test.host, test.model, test.adapter]);
    const held = byAi.get(of);
    if (held === undefined) byAi.set(of, [test]);
    else held.push(test);
  }
  return [...byAi.values()];
}

/** Whether a copy can read a combined result: tests that each could be read may together name too much. */
const isReadable = ({ jobs }: SharedResult): boolean => jobs.length <= ENTRIES_MAX;

/** Whether what is held makes a list a copy takes: with every candidate admitted, and with the combined result of the AI
 *  named. Asked as each act is written, so that no list made later fails for what was let in. */
export function fits(state: ServiceState, of: AiId | null = null): boolean {
  const { plans, ais, candidates } = entries(state);
  const standing = { standing: "listed", from: state.now(), because: null } as const;
  const all = [...ais, ...candidates.map((ai) => ({ ...ai, standing }))];
  const core: Core = { providers: heldFacts(state).providers, plans, ais: all.map((ai) => listedAi(state, ai)) };
  return (
    bytesOf(JSON.stringify(core)) <= TEXT_MAX &&
    testsByAi(state).every((tests) => tests[0].ai !== of || isReadable(combined(state, tests, false)))
  );
}

/** All the list says now, but for its number and instant; and how many AIs' results it had no room for. Room goes to
 *  the AIs most recently tested, and one whose results do not fit keeps no other out; so a mark is never held back by
 *  what teams sent. */
function saidNow(state: ServiceState): { readonly says: Says; readonly leftOut: number } {
  const { plans, ais } = entries(state);
  const core: Core = { providers: heldFacts(state).providers, plans, ais: ais.map((ai) => listedAi(state, ai)) };
  const tested = testsByAi(state);
  let room = TEXT_MAX - bytesOf(JSON.stringify(core));
  const results: SharedResult[] = [];
  for (const tests of tested) {
    const [first] = tests;
    const result = combined(
      state,
      tests,
      ais.some((ai) => ai.ai === first.ai && isSame(ai, first)),
    );
    const length = bytesOf(JSON.stringify(result)) + 1;
    if (length > room || results.length === ENTRIES_MAX || !isReadable(result)) continue;
    room -= length;
    results.push(result);
  }
  return { says: { ...core, results }, leftOut: tested.length - results.length };
}

type Issued = {
  readonly number: number;
  readonly issued: Instant;
  readonly says: string;
  readonly leftOut: number;
  readonly isServed: boolean;
  /** The digest of the file served, once it was. */
  readonly file: string | null;
};
const newestIssue = (state: ServiceState, isServed = false): Issued | null => {
  const row = state.row(sql`SELECT * FROM ${ISSUE} WHERE served >= ${isServed ? 1 : 0} ORDER BY number DESC LIMIT 1`);
  return row === null
    ? null
    : {
        number: Number(row.number),
        issued: row.issued as Instant,
        says: String(row.says),
        leftOut: Number(row.left_out),
        isServed: Number(row.served) === 1,
        file: row.file === null ? null : String(row.file),
      };
};

/** Signs and serves a new list where what is held differs from what the newest one says, or where `again` asks for one
 *  whatever it says. Two may run at once: whichever finds, once its file is written, that a newer list was made writes
 *  the newest again, since the platform may finish the two writes in either order. */
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export async function publish(state: ServiceState, again = false): Promise<C.Published> {
  const { key, files } = state.given;
  const waits = (why: C.NotPublished | null): C.Published => ({
    number: newestIssue(state, true)?.number ?? null,
    waits: why,
  });
  if (typeof key === "string") return waits(key);
  for (let isForced = again; ; isForced = true) {
    const { says, leftOut } = saidNow(state);
    // A list of nothing would take the place of the one a copy shipped with.
    if (says.ais.length === 0) return waits("no_ai_admitted");
    const digest = sha256(`${key.line}\n${JSON.stringify(says)}`);
    const last = newestIssue(state);
    if (!isForced && last?.isServed === true && last.says === digest) return waits(null);
    // Numbers follow the clock, so that they go on growing even for a service set up afresh.
    const number = Math.max((last?.number ?? 0) + 1, Math.floor(state.nowMs() / 1000));
    const issued = state.now();
    state.write("rule", (put) =>
      put(
        sql`INSERT INTO ${ISSUE} (number, issued, says, left_out, served) VALUES (${number}, ${issued}, ${digest}, ${leftOut}, 0)`,
      ),
    );
    const text = JSON.stringify({ format: "civicsmith-ai-list/1", number, issued, ...says });
    const read = must(readAiList(text), "the service's own list");
    if (read.unread.length > 0 || read.results.length !== says.results.length)
      throw new TypeError("ai-list: the service's own list holds what a copy cannot read");
    const file = JSON.stringify(await key.sign(text));
    try {
      await files.put(LIST_FILE, file);
    } catch {
      return waits("files_unavailable");
    }
    if (newestIssue(state)?.number !== number) continue;
    state.write("rule", (put) => {
      put(sql`UPDATE ${ISSUE} SET served = 1, file = ${sha256(file)} WHERE number = ${number}`);
      put(sql`DELETE FROM ${ISSUE} WHERE number < ${number}`);
    });
    return { number, waits: null };
  }
}

/** Whether the file being served is the newest made, to the letter: it may have been lost or altered, or written over by
 *  a run cut short. */
export async function isServing(state: ServiceState): Promise<boolean> {
  const newest = newestIssue(state, true);
  if (newest === null) return true;
  try {
    const file = await state.given.files.get(LIST_FILE);
    return file !== null && sha256(await file.text()) === newest.file;
  } catch {
    return false;
  }
}

export function serviceState(state: ServiceState, published: C.Published): C.ServiceState {
  const { key, shippedKeys } = state.given;
  const newest = newestIssue(state, true);
  const { plans, ais, candidates } = entries(state);
  const shipped = shippedKeys.map(normalizeKey);
  const count = (statement: Parameters<ServiceState["row"]>[0]) => Number(state.row(statement)?.n ?? 0);
  return {
    ...published,
    issued: newest?.issued ?? null,
    listKey: typeof key === "string" ? null : { line: key.line, isShipped: shipped.includes(normalizeKey(key.line)) },
    candidates: candidates.map(({ ai, model }) => ({ ai, model })),
    standings: [
      ...plans.map(({ plan, standing }) => ({ of: "plan" as const, id: plan, ...standing })),
      ...ais.map(({ ai, standing }) => ({ of: "ai" as const, id: ai, ...standing })),
    ],
    waiting: count(sql`SELECT COUNT(*) AS n FROM ${SEALED} WHERE state = ${"waiting"}`),
    untold: count(sql`SELECT COUNT(*) AS n FROM ${UNTOLD}`),
    resultsLeftOut: newest?.leftOut ?? 0,
  };
}
