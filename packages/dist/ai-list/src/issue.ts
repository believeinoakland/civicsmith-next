// Making the list from what is held, signing it, and serving it.
import { AI_LIST_KEYS, normalizeKey } from "@civicsmith/found-signatures";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { type AiList, type AiPart, type ListedAi, type PartResult, readAiList } from "@civicsmith/slice-ai-accounts";
import type * as C from "../contract.ts";
import { jobsAcross, pooled, withInterval } from "./figures.ts";
import { must } from "./outcome.ts";
import { countingTests, ownTests, type Test } from "./results.ts";
import { byPart } from "./shapes.ts";
import { entries, heldFacts } from "./standings.ts";
import type { ServiceState } from "./state.ts";
import { ISSUE, SEALED, UNTOLD } from "./tables.ts";

/** Where the signed list is served from. */
export const LIST_FILE = "list.json";
/** The longest list, in characters: a copy takes one of up to 1,900,000. */
const TEXT_MAX = 1_800_000;

/** What a part's figures come to, and which test they are of. */
const judged = (state: ServiceState, part: AiPart, figures: C.PartFigures, { version, day }: Test): PartResult => ({
  ...state.given.judge(part, figures),
  tested: { version, day },
});
const NOT_TESTED: PartResult = { verdict: "not_tested", limits: [], tested: null };

/** A listed AI with its parts as Civicsmith's own newest test of each found them. */
// canon:1rzmzs — The first test gate decides which AIs Civicsmith offers, and does not gate a member's work
function listedAi(state: ServiceState, ai: C.AiFacts & Pick<ListedAi, "standing">): ListedAi {
  const tests = ownTests(state, ai.ai);
  const newest = <T>(of: (test: Test) => T | null): readonly [T, Test] | null => {
    for (const test of tests) {
      const found = of(test);
      if (found !== null) return [found, test];
    }
    return null;
  };
  return {
    ...ai,
    parts: byPart((part) => {
      const found = newest((test) => test.parts[part]);
      return found === null ? NOT_TESTED : judged(state, part, ...found);
    }),
    typical: byPart((part) => newest((test) => test.typical[part])?.[0] ?? null),
  };
}

/** What the counting tests of one AI together found; the first is the newest. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
// canon:npzxaq — Results other teams sent
function combined(state: ServiceState, tests: readonly [Test, ...Test[]], isListed: boolean): C.PublishedResult {
  const [first] = tests;
  const found = byPart((part) => {
    const newest = tests.find((test) => test.parts[part] !== null);
    if (newest === undefined) return { result: NOT_TESTED, figures: [] };
    const those = tests.filter((test) => test.version === newest.version);
    const figures = pooled(those.flatMap((test) => test.parts[part] ?? []));
    return { result: judged(state, part, figures, newest), figures: figures.groups.map(withInterval) };
  });
  return {
    ai: isListed ? first.ai : null,
    name: first.name,
    parts: byPart((part) => found[part].result),
    jobs: jobsAcross(tests.map((test) => test.jobs)),
    tests: tests.map(({ kind, team, day }) =>
      kind === "team" ? { by: team, day, grade: "reported" } : { by: "Civicsmith", day, grade: "confirmed" },
    ),
    // canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
    figures: byPart((part) => found[part].figures),
  };
}

type Says = Pick<AiList, "providers" | "plans" | "ais"> & { readonly results: readonly C.PublishedResult[] };

/** All the list says now, but for its number and instant; and how many AIs' results it had no room for. What is left
 *  out is the AIs longest untested, so that a mark is never held back by what teams sent. */
function saidNow(state: ServiceState): { readonly says: Says; readonly leftOut: number } {
  const { plans, ais } = entries(state);
  const listed = new Set(ais.map((ai) => ai.ai));
  const core = { providers: heldFacts(state).providers, plans, ais: ais.map((ai) => listedAi(state, ai)) };
  const byAi = new Map<string, [Test, ...Test[]]>();
  for (const test of countingTests(state)) {
    const held = byAi.get(test.ai);
    if (held === undefined) byAi.set(test.ai, [test]);
    else held.push(test);
  }
  let room = TEXT_MAX - JSON.stringify(core).length;
  const results: C.PublishedResult[] = [];
  for (const tests of byAi.values()) {
    const result = combined(state, tests, listed.has(tests[0].ai));
    room -= JSON.stringify(result).length + 1;
    if (room < 0) break;
    results.push(result);
  }
  return { says: { ...core, results }, leftOut: byAi.size - results.length };
}

type Issued = {
  readonly number: number;
  readonly issued: Instant;
  readonly says: string;
  readonly leftOut: number;
  readonly isServed: boolean;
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
  if (key === null) return waits("list_key_absent");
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
    try {
      await files.put(LIST_FILE, JSON.stringify(await key.sign(text)));
    } catch {
      return waits("files_unavailable");
    }
    if (newestIssue(state)?.number !== number) continue;
    state.write("rule", (put) => {
      put(sql`UPDATE ${ISSUE} SET served = 1 WHERE number = ${number}`);
      put(sql`DELETE FROM ${ISSUE} WHERE number < ${number}`);
    });
    return { number, waits: null };
  }
}

/** Whether the list being served is the newest made: the file may have been lost, or written over by a run cut short. */
export async function isServing(state: ServiceState): Promise<boolean> {
  const newest = newestIssue(state, true);
  if (newest === null) return true;
  try {
    const file = await state.given.files.get(LIST_FILE);
    if (file === null) return false;
    const read = readAiList((JSON.parse(await file.text()) as { readonly text: string }).text);
    return read.ok && read.value.number === newest.number;
  } catch {
    return false;
  }
}

export function serviceState(state: ServiceState, published: C.Published): C.ServiceState {
  const { key } = state.given;
  const newest = newestIssue(state, true);
  const { plans, ais, candidates } = entries(state);
  const shipped = AI_LIST_KEYS.map(normalizeKey);
  const count = (statement: Parameters<ServiceState["row"]>[0]) => Number(state.row(statement)?.n ?? 0);
  return {
    ...published,
    issued: newest?.issued ?? null,
    listKey: key === null ? null : { line: key.line, isShipped: shipped.includes(normalizeKey(key.line)) },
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
