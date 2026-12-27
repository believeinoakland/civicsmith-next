// What a run read and what its proposals name, kept beside each as the ids it is of, and judged anew at every showing and
// in every count by the call's own sight (rule: what a call may see of a run). The ids stand apart from the words, which
// they outlive.
import type { Bound } from "@civicsmith/fleet-agent";
import { documentFacts } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, OpName, RunId } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { ReadInRun } from "@civicsmith/slice-answer-check";
import { gate, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import type { WordsOf } from "@civicsmith/slice-run-kinds";
import { overSeen, type Run } from "./runs.ts";
import { spentBy } from "./spent.ts";
import { runIn, type State } from "./state.ts";
import { ANSWER, PROPOSAL, RESTS, RUN, USED } from "./tables.ts";
import { asText, orNothing } from "./values.ts";
import { allWordsOf } from "./words.ts";

/** Whether the ids are of what a use read; of what a proposal names; or of all that a run had read as it judged a find,
 *  whose words may quote any of it. */
export type Role = "read" | "names" | "found";
type At = { readonly role: Role; readonly id: string };

/** Keeps what a use's words, or a proposal, are of, in the transaction that keeps those. */
export function rest(tx: Transaction, run: Pick<Run, "n" | "project">, answer: number, at: At, of: WordsOf) {
  const rows = [
    ...of.documents.map((what) => ["document", what, ""]),
    ...of.things.map((what) => ["thing", what, ""]),
    ...of.work.map(({ project, what }) => ["work", what, project]),
  ];
  for (const [sort = "", what = "", within = ""] of rows)
    runIn(
      tx,
      sql`INSERT INTO ${RESTS} (n, answer, role, id, project, sort, what, within) VALUES (${run.n}, ${answer}, ${at.role}, ${at.id}, ${run.project}, ${sort}, ${what}, ${within}) ON CONFLICT DO NOTHING`,
    );
}

/** What each use, or each proposal, of an answer is of, by its id; one that names nothing is not among them. */
export function restsOf(state: State, run: Pick<Run, "n">, answer: number, role: Role): ReadonlyMap<string, WordsOf> {
  const by = new Map<string, { documents: Id<string>[]; things: Id<string>[]; work: WordsOf["work"][number][] }>();
  for (const row of state.rows(
    sql`SELECT id, sort, what, within FROM ${RESTS} WHERE n = ${run.n} AND answer = ${answer} AND role = ${role}`,
  )) {
    const of = by.get(asText(row.id)) ?? { documents: [], things: [], work: [] };
    by.set(asText(row.id), of);
    if (row.sort === "work") of.work.push({ project: asText(row.within) as Id<string>, what: asText(row.what) });
    else (row.sort === "document" ? of.documents : of.things).push(asText(row.what) as Id<string>);
  }
  return by;
}

/** What a run read toward an answer, as the check goes by it, of the uses that `keeps` lets stand: nothing of the open web. */
// canon:ej0xnp — The assistant answers only from what the team holds
export function readingsOf(
  state: State,
  run: Pick<Run, "n">,
  answer: number,
  keeps: (use: string) => boolean,
): readonly ReadInRun[] {
  const rests = restsOf(state, run, answer, "read");
  const reads = new Set(
    state
      .rows(
        sql`SELECT id FROM ${USED} WHERE n = ${run.n} AND answer = ${answer} AND use = 'read' AND state = 'answered'`,
      )
      .map(({ id }) => asText(id)),
  );
  return allWordsOf(state, run, answer, "used").flatMap(({ id, value }) =>
    reads.has(id) && keeps(id)
      ? [{ documents: rests.get(id)?.documents ?? [], own: value.own, answered: value.answer, looked: value.looked }]
      : [],
  );
}

/** Judges, for one call and one run, whether it may see what some words are of. What it asked once it doesn't ask again,
 *  so it lives no longer than the answer it is made for. */
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
export function seeing(state: State, ctx: CallContext, run: Run): (of: WordsOf | undefined) => boolean {
  const { stances } = state.given;
  const things = new Map<string, boolean>();
  const projects = new Map<string, "seen" | "opened" | null>();
  let over: boolean | null = null;
  const thingSeen = (ids: readonly Id<string>[]): boolean => {
    const asked = ids.filter((id) => !things.has(id));
    if (asked.length > 0)
      thingsSeen(stances, ctx, asked).forEach((stands, at) => void things.set(asText(asked[at]), stands === "seen"));
    return ids.every((id) => things.get(id) === true);
  };
  const workSeen = ({ project, what }: WordsOf["work"][number]): boolean => {
    if (!projects.has(project)) {
      const answered = gate(stances, ctx, project);
      projects.set(project, answered.ok ? (answered.value.reads === "opened" ? "opened" : "seen") : null);
    }
    const reads = projects.get(project);
    return reads === "seen" || (reads === "opened" && !tellsOfSource(stances, project, what, []));
  };
  return (of) => {
    if (of === undefined || of.documents.length + of.things.length + of.work.length === 0) {
      over ??= overSeen(state, ctx, run.over) === "seen";
      return over;
    }
    return thingSeen([...of.documents, ...of.things]) && of.work.every(workSeen);
  };
}

/** The bounds that count what a run looked at and proposed, each of which a call is told of what it may see alone. */
export const SEEN_BOUNDS = ["looks", "pages", "proposals"] as const satisfies readonly Bound[];
export const countsWhatWasSeen = (bound: Bound): bound is (typeof SEEN_BOUNDS)[number] =>
  (SEEN_BOUNDS as readonly Bound[]).includes(bound);
export type Counted = {
  readonly did: { readonly [B in (typeof SEEN_BOUNDS)[number]]: number };
  /** Whether something was counted that the call may not see, or of which it can't be told, as in a copy put back. */
  readonly hidden: boolean;
  /** The proposals it may see, in turn, as they stand. */
  readonly proposals: readonly Proposal[];
  /** The uses whose words it may not see. */
  readonly unseen: ReadonlySet<string>;
};
/** A proposal as its row has it. */
export type Proposal = {
  readonly id: string;
  readonly op: OpName;
  readonly state: "sending" | "held" | "was_done" | "refused" | "not_known";
  readonly as: { readonly proposal: string } | { readonly thing: string } | { readonly within: string } | null;
};
/** A use of a tool that counts: one given back does not. */
const COUNTS = ["asked", "answered"] as const;

/** Counts, of one answer, what the call may see. */
// canon:m3nb22 — A count is a disclosure
export function counted(state: State, ctx: CallContext, run: Run, answer: number): Counted {
  const sees = seeing(state, ctx, run);
  const read = restsOf(state, run, answer, "read");
  const names = restsOf(state, run, answer, "names");
  const uses = state
    .rows(sql`SELECT id, use, state, pages FROM ${USED} WHERE n = ${run.n} AND answer = ${answer}`)
    .filter((row) => (COUNTS as readonly string[]).includes(asText(row.state)));
  const unseen = new Set(uses.map(({ id }) => asText(id)).filter((id) => !sees(read.get(id))));
  const looks = uses.filter((row) => row.use === "read" && !unseen.has(asText(row.id)));
  const proposals = state
    .rows(
      sql`SELECT id, op, state, held_as, held_id FROM ${PROPOSAL} WHERE n = ${run.n} AND answer = ${answer} AND state != 'refused' ORDER BY rowid`,
    )
    .filter((row) => sees(names.get(asText(row.id))))
    .map((row) => {
      const held = orNothing(row.held_id, asText);
      return {
        id: asText(row.id),
        op: asText(row.op) as OpName,
        state: asText(row.state) as Proposal["state"],
        as: held === null ? null : ({ [asText(row.held_as)]: held } as Proposal["as"]),
      };
    });
  const did = {
    looks: looks.length,
    pages: looks.reduce((sum, row) => sum + Number(row.pages), 0),
    // One that its holder had already was given back.
    proposals: proposals.filter((one) => one.state !== "was_done").length,
  };
  const spent = spentBy(state, run, answer);
  return { did, hidden: SEEN_BOUNDS.some((bound) => spent[bound] > did[bound]), proposals, unseen };
}

/** The facts of each id in turn, `null` for one that is no document held. */
export function factsOf(state: State, ids: readonly Id<string>[]): ReturnType<typeof documentFacts> {
  const all: ReturnType<typeof documentFacts>[number][] = [];
  for (let at = 0; at < ids.length; at += 200)
    all.push(...documentFacts(state.given.capturing, ids.slice(at, at + 200)));
  return all;
}
/** Whether a run's AI may have a document's words as things stand now: it is held; it is limited to no project but with
 *  the run's own among them; and no project it is limited to keeps it from AI. One that can't be told is not had. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
export function aiMayHave(
  state: State,
  run: Pick<Run, "project">,
  documents: readonly Id<string>[],
): ReadonlySet<string> {
  const may = new Set<string>();
  factsOf(state, documents).forEach((facts, at) => {
    if (facts === null) return;
    const limited = facts.limitedTo;
    const within = limited === null || (run.project !== null && limited.includes(run.project));
    if (within && state.given.materialForAi(limited ?? []).ok) may.add(asText(documents[at]));
  });
  return may;
}

/** Every answer of a run that had read a document, or proposed something that names it, for whoever removes it. */
export const answersOver = (
  state: State,
  document: string,
): readonly { readonly n: number; readonly run: RunId; readonly answer: number }[] =>
  state
    .rows(
      sql`SELECT DISTINCT a.n, r.run, a.answer FROM ${RESTS} s JOIN ${ANSWER} a ON a.n = s.n AND a.answer = s.answer JOIN ${RUN} r ON r.n = a.n WHERE s.what = ${document} AND s.sort = 'document' ORDER BY a.n, a.answer`,
    )
    .map((row) => ({ n: Number(row.n), run: asText(row.run) as RunId, answer: Number(row.answer) }));
