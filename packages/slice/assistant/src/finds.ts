// What exploring found: what an AI says of each is judged by code before it is kept, and each is shown by the call's own
// sight of the question, of what was found, and of whatever the words of how it was judged may quote.
// canon:zq7qze — The system's judgment of a find is a labeled signal, never a grade, a stored score or a ranking
import type { Figure } from "@civicsmith/found-ai-gate";
import { documentFacts } from "@civicsmith/intake-capture";
import { heldLater } from "@civicsmith/intake-gathering";
import { composeId, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { SetAside } from "@civicsmith/kernel-work";
import type { FalseAlarms } from "@civicsmith/slice-ai-use";
import { type CheckedAgainst, checkProposed } from "@civicsmith/slice-answer-check";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import type { AtWork } from "./composed.ts";
import { ASSISTANT_LIMITS, act, FIND_ID, look } from "./declare.ts";
import { findSeen } from "./expunging.ts";
import { parseFinds, parseSetAside } from "./parsing.ts";
import { type Rests, rest, restsOf, seeing } from "./read.ts";
import { inSession, runAt } from "./runs.ts";
import { orderAfter, positionAt, runIn, State } from "./state.ts";
import { FIND, FIND_WORDS, PROPOSAL, RESTS, RUN } from "./tables.ts";
import {
  accept,
  asText,
  isObject,
  type Json,
  limitOf,
  lineOf,
  must,
  orNothing,
  readBack,
  refuse,
  written,
} from "./values.ts";

const BEARS = ["supports", "cuts_against", "unclear"] as const satisfies readonly C.FindSignal["bears"][];
/** How often the AI of a run was measured to raise a false alarm, as the account chosen said it: on the gate's own
 *  items, by which a part is let through, else on real matters. */
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
export function alarmsOf(state: State, n: number): Figure | null {
  const [row] = state.rows(sql`SELECT false_alarms FROM ${RUN} WHERE n = ${n}`);
  const kept = orNothing(row?.false_alarms, readBack<FalseAlarms>);
  return kept?.invented ?? kept?.matters ?? null;
}
/** A share of nothing counted, which may be any. */
const UNMEASURED: Figure = Object.freeze({ met: 0, of: 0, low: 0, high: 1 });

// ---- as a run says it ----

/** The form in which a run that explores says what it found, beside what it proposes. */
export const FINDS_FORM: JsonValue = {
  type: "array",
  description: "Each thing read that bears on the question and may not have been noticed, by its id.",
  items: {
    type: "object",
    properties: {
      found: { type: "string" },
      bears: { type: "string", enum: [...BEARS] },
      how: { type: "string" },
    },
    required: ["found", "bears", "how"],
    additionalProperties: false,
  },
};
type Said = { readonly found: Id<string>; readonly bears: C.FindSignal["bears"]; readonly how: string };

/** Judges what a run says it found: only a thing that it read counts, and how it bears is held to what any words that
 *  are proposed are. `null` for what is not in the form. */
// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
export function findsIn(
  state: State,
  run: AtWork,
  given: JsonValue | undefined,
  against: CheckedAgainst,
): { readonly pass: readonly Said[]; readonly failed: readonly Json[] } | null {
  if (run.openedBy !== "exploring") return { pass: [], failed: [] };
  if (!Array.isArray(given)) return null;
  const read = new Set<string>();
  for (const { documents, things, old } of restsOf(state, run, run.work.answer, "read").values())
    for (const id of old ? [] : [...documents, ...things]) read.add(id);
  if (run.over.kind !== "record") read.delete(run.over.item);
  const pass: Said[] = [];
  const failed: Json[] = [];
  for (const one of given as readonly JsonValue[]) {
    if (!isObject(one)) return null;
    const { found, bears, how } = one;
    if (typeof found !== "string" || typeof how !== "string" || !BEARS.some((way) => way === bears)) return null;
    const why = !read.has(found) ? ["not_read"] : lineOf(how, ASSISTANT_LIMITS.words) === null ? ["blank"] : [];
    const wrong = why.length > 0 ? why : checkProposed([how], against);
    if (wrong.length === 0) pass.push({ found: found as Id<string>, bears: bears as Said["bears"], how });
    else failed.push({ found, bears: String(bears), how, why: wrong as readonly string[] } as unknown as Json);
  }
  return { pass, failed };
}

/** Keeps what a run found, once for a question and a thing, with all that the run had read, which the words may quote. What
 *  it read in a file that gave way it was given no more as it wrote them (`enters`). */
export function keepFinds(state: State, tx: Transaction, run: AtWork, said: readonly Said[]): void {
  if (said.length === 0 || run.over.kind !== "question") return;
  const question = run.over.item;
  const year = Number(state.instant().slice(0, 4));
  const read = [...restsOf(state, run, run.work.answer, "read").values()].filter(({ old }) => !old);
  for (const { found, bears, how } of said) {
    const find = must(composeId(FIND_ID, year, state.drawn().slice(0, 16), null), "a find's id");
    const [kept] = runIn(
      tx,
      sql`INSERT INTO ${FIND} (find, question, found, bears, false_alarms, at) VALUES (${find}, ${question}, ${found}, ${bears}, ${written(alarmsOf(state, run.n) ?? UNMEASURED)}, ${state.instant()}) ON CONFLICT (question, found) DO NOTHING RETURNING find`,
    );
    if (kept === undefined) continue;
    runIn(tx, sql`INSERT INTO ${FIND_WORDS} (find, question, how) VALUES (${find}, ${question}, ${how})`);
    for (const of of read) rest(tx, run, run.work.answer, { role: "found", id: find }, of, of.read);
  }
}

// ---- as members read it ----

/** What a find's words, how it was judged and why it was set aside, may quote, and whether the call may see all of that;
 *  `null` where it is not kept, as in a copy put back. */
function restsFor(state: State, ctx: CallContext, find: string): { readonly of: Rests; readonly seen: boolean } | null {
  const [from] = state.rows(sql`SELECT n, answer FROM ${RESTS} WHERE role = 'found' AND id = ${find} LIMIT 1`);
  const run = from === undefined ? null : runAt(state, Number(from.n));
  if (from === undefined || run === null) return null;
  const of = restsOf(state, run, Number(from.answer), "found").get(find);
  return of === undefined ? null : { of, seen: seeing(state, ctx, run)(of) };
}
/** A find's words, where the call may see all that they may quote, and they are still held. Why it was set aside is a
 *  member's own, and stays where a letter that was read gave way to a newer file of it. */
function wordsTold(state: State, ctx: CallContext, find: string, rests = restsFor(state, ctx, find)) {
  if (rests === null || !rests.seen) return { how: null, why: null };
  const [words] = state.rows(sql`SELECT how, why FROM ${FIND_WORDS} WHERE find = ${find}`);
  return { how: rests.of.old ? null : orNothing(words?.how, asText), why: orNothing(words?.why, asText) };
}
/** Who set a find aside, when and why, or `null`. */
const asideOf = (row: Row, reason: string | null): SetAside | null =>
  row.aside_by === null ? null : { by: asText(row.aside_by) as Actor, at: asText(row.aside_at) as Instant, reason };
/** A document that holds what was found in a later or more final state, where the call may see one. */
async function laterThan(state: State, ctx: CallContext, found: Id<string>): Promise<Id<string> | null> {
  const [facts] = documentFacts(state.given.capturing, [found]);
  if (facts == null || facts.name === null) return null;
  const later = await heldLater(state.given.gathering, ctx, facts.name);
  return later === null || String(later.document) === String(found) ? null : (later.document as string as Id<string>);
}
async function findFrom(state: State, ctx: CallContext, row: Row): Promise<C.Find> {
  const find = asText(row.find) as C.FindId;
  const found = asText(row.found) as Id<string>;
  const { how, why } = wordsTold(state, ctx, find);
  return {
    find,
    question: asText(row.question) as QuestionId,
    found,
    heldLater: await laterThan(state, ctx, found),
    signal: {
      bears: asText(row.bears) as C.FindSignal["bears"],
      how,
      falseAlarms: readBack(row.false_alarms),
    },
    at: asText(row.at) as Instant,
    setAside: asideOf(row, why),
  };
}

const PAGE_MAX = 50;
const AT_ONCE = 100;
export const finds: typeof C.finds = look("finds", parseFinds);
/** A page is filled past what the call may not see, so that neither its length nor its position tells of that. */
// canon:m3nb22 — A count is a disclosure
export async function listsFinds(
  state: State,
  ctx: CallContext,
  {
    questions,
    aside,
    after,
    limit: asked,
  }: {
    readonly questions: readonly string[];
    readonly aside: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
) {
  if (!inSession(ctx)) return refuse("not_a_session");
  // One that the call may not see is not told: it finds nothing.
  const of = JSON.stringify(questions.filter((question) => questionOf(state.given.inquiries, ctx, question).ok));
  const list = JSON.stringify(["finds", ctx.caller, aside, questions]);
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const limit = limitOf(asked, PAGE_MAX);
  const found: Row[] = [];
  for (let before = from.value; found.length <= limit; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${FIND} WHERE question IN (SELECT value FROM json_each(${of})) AND (aside_at IS NOT NULL) = ${aside ? 1 : 0} AND n < ${before} ORDER BY n DESC LIMIT ${AT_ONCE}`,
    );
    for (const row of rows) if (findSeen(state, ctx, asText(row.find)) !== null) found.push(row);
    if (rows.length < AT_ONCE) break;
    before = Number(rows.at(-1)?.n);
  }
  const page = found.slice(0, limit);
  const items: C.Find[] = [];
  for (const row of page) items.push(await findFrom(state, ctx, row));
  const last = page.at(-1);
  return accept({
    items,
    next: found.length > limit && last !== undefined ? positionAt(state, list, Number(last.n)) : null,
  });
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setFindAside: typeof C.setFindAside = act("set_find_aside", parseSetAside, {
  rung: "reversible",
  neverUndone: false,
});
export async function setsAside(
  state: State,
  ctx: CallContext,
  { find, why: given }: { readonly find: string; readonly why: string | null },
) {
  if (!inSession(ctx)) return refuse("not_a_session");
  if (findSeen(state, ctx, find) === null) return refuse("find_absent");
  const why = given === null ? null : lineOf(given, ASSISTANT_LIMITS.words);
  if (given !== null && why === null) {
    const facts: NonNullable<OffendingItems["facts"]> = [
      { name: "field", value: "why" },
      ...([...given].length > ASSISTANT_LIMITS.words
        ? [
            { name: "size", value: [...given].length },
            { name: "bound", value: ASSISTANT_LIMITS.words },
          ]
        : []),
    ];
    return refuse("words_malformed", { facts });
  }
  state.transact(ctx, (tx) => {
    // Of two who set it aside the first did, and it is kept by whom and why.
    const [now] = runIn(
      tx,
      sql`UPDATE ${FIND} SET aside_by = ${ctx.caller}, aside_at = ${state.instant()} WHERE find = ${find} AND aside_at IS NULL RETURNING question`,
    );
    if (now !== undefined && why !== null)
      runIn(
        tx,
        sql`INSERT INTO ${FIND_WORDS} (find, question, why) VALUES (${find}, ${asText(now.question)}, ${why}) ON CONFLICT (find) DO UPDATE SET why = excluded.why`,
      );
    return accept(true);
  });
  const row = findSeen(state, ctx, find);
  return row === null ? refuse("find_absent") : accept(await findFrom(state, ctx, row));
}

/** Whether a project's work that was read is open to the context's own sight, which may be a project's and not its
 *  caller's. */
function isWorkOpen({ sight: { projects } }: CallContext, { work }: Rests): boolean {
  return work.every(({ project }) => projects === "all" || (projects as readonly string[]).includes(project));
}
const idsRead = ({ documents, things, work }: Rests): readonly Id<string>[] => [
  ...documents,
  ...things,
  ...work.map(({ what }) => what as Id<string>),
];

// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const findsAgainst: typeof C.findsAgainst = (assistant) => {
  const state = State.of(assistant);
  return (ctx, questions) => {
    const rows = state.rows(
      sql`SELECT * FROM ${FIND} WHERE question IN (SELECT value FROM json_each(${JSON.stringify(questions)})) AND bears = 'cuts_against' ORDER BY n`,
    );
    return rows.flatMap((row) => {
      const find = asText(row.find) as C.FindId;
      if (findSeen(state, ctx, find) === null) return [];
      const rests = restsFor(state, ctx, find);
      if (rests !== null && !(rests.seen && isWorkOpen(ctx, rests.of))) return [];
      const { how, why } = wordsTold(state, ctx, find, rests);
      return [
        {
          find,
          question: asText(row.question) as QuestionId,
          found: asText(row.found) as Id<string>,
          how,
          read: rests === null ? [] : idsRead(rests.of),
          cut: how === null,
          at: asText(row.at) as Instant,
          aside: asideOf(row, why),
        },
      ];
    });
  };
};

/** What a run read once a proposal had gone out, its words can't tell of; of what the run is over they may, though no use
 *  of a tool read it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const proposalsRead: typeof C.proposalsRead = (assistant) => {
  const state = State.of(assistant);
  return (ctx, proposals) => {
    const sent = new Map(
      state
        .rows(
          sql`SELECT n, answer, held_id, at FROM ${PROPOSAL} WHERE state = 'held' AND held_as = 'proposal' AND held_id IN (SELECT value FROM json_each(${JSON.stringify(proposals)}))`,
        )
        .map((row) => [asText(row.held_id), row]),
    );
    return proposals.map((proposal) => {
      const row = sent.get(proposal);
      const run = row === undefined ? null : runAt(state, Number(row.n));
      if (row === undefined || run === null) return { read: [], cut: true };
      const sees = seeing(state, ctx, run);
      const had = [...restsOf(state, run, Number(row.answer), "read").values()].filter(
        ({ read }) => Date.parse(read) <= Date.parse(asText(row.at)),
      );
      return sees(undefined) && had.every((of) => sees(of) && isWorkOpen(ctx, of))
        ? { read: [...new Set(had.flatMap(idsRead))], cut: had.some(({ old }) => old) }
        : null;
    });
  };
};
