// What a run read and what its proposals name, kept beside each as the ids it is of, and judged anew at every showing and
// in every count by the call's own sight (rule: what a call may see of a run). The ids stand apart from the words, which
// they outlive.
//
// What a run was told of another run, in a turn of a conversation given back or by a look at what that one proposed, may
// tell of anything that one had read. So the ids of that stand among what this run read too, each marked by the run it
// was read in and with the instant at which that one read it.
import type { Bound } from "@civicsmith/fleet-agent";
import { documentFacts, INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import { type CallContext, type OpName, type RunId, type Sight, sightWithin } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import { bundleHeld, heldAndVisible, originalsOf, wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { RunReads } from "@civicsmith/kernel-work";
import type { ReadInRun } from "@civicsmith/slice-answer-check";
import { INQUIRY_ID } from "@civicsmith/slice-inquiry";
import { gate, type ThingSeen, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import type { WordsOf } from "@civicsmith/slice-run-kinds";
import { STEP_ID, stepOf } from "@civicsmith/slice-steps";
import { overSeen, type Run, runAt } from "./runs.ts";
import { spentBy } from "./spent.ts";
import { runIn, type State } from "./state.ts";
import { ANSWER, PROPOSAL, RESTS, RUN, USED } from "./tables.ts";
import { proposes, toolNamed } from "./tools.ts";
import { asText, orNothing } from "./values.ts";
import { allWordsOf } from "./words.ts";

/** Whether the ids are of what a use read; of what a proposal names; or of all that a run had read as it judged a find,
 *  whose words may quote any of it. */
export type Role = "read" | "names" | "found";
type At = { readonly role: Role; readonly id: string };

/** Whether what was read of a document at that instant was read in a file of it that gave way since, as a letter's does
 *  once a passage is taken out of it. The document stays, so nothing else tells. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const isOld = (state: State, document: string, read: Instant): boolean =>
  readBefore(state.given.record, document as Id<string>, read);

/** Keeps what a use's words, or a proposal, are of, in the transaction that keeps those. `read` is when that was read, no
 *  later than the asking for it, or sent. */
export function rest(
  tx: Transaction,
  run: Pick<Run, "n" | "project">,
  answer: number,
  at: At,
  of: WordsOf,
  read: Instant,
) {
  restAs(tx, run, answer, at, [
    ...of.documents.map((what) => ({ sort: "document", what, within: "", at: read }) as const),
    ...of.things.map((what) => ({ sort: "thing", what, within: "", at: read }) as const),
    ...of.work.map(({ project, what }) => ({ sort: "work", what, within: project, at: read }) as const),
  ]);
}

/** A thing that was read, as its row has it: `within` is the project of a piece of its work; and of a document or a thing
 *  the number of the run it was read in, where that is another than the one whose row it is, else blank. */
export type ReadRow = {
  readonly sort: "document" | "thing" | "work";
  readonly what: string;
  readonly within: string;
  readonly at: Instant;
};
const rowFrom = (row: Row): ReadRow => ({
  sort: asText(row.sort) as ReadRow["sort"],
  what: asText(row.what),
  within: asText(row.within),
  at: asText(row.at) as Instant,
});
/** Keeps such rows, each with its own instant; of two that are one, the earlier, since what was read first may be what
 *  gave way. */
export function restAs(
  tx: Transaction,
  run: Pick<Run, "n" | "project">,
  answer: number,
  { role, id }: At,
  rows: readonly ReadRow[],
) {
  for (const { sort, what, within, at } of rows)
    runIn(
      tx,
      sql`INSERT INTO ${RESTS} (n, answer, role, id, project, sort, what, within, at) VALUES (${run.n}, ${answer}, ${role}, ${id}, ${run.project}, ${sort}, ${what}, ${within}, ${at}) ON CONFLICT (n, role, id, sort, what, within) DO UPDATE SET at = min(at, excluded.at)`,
    );
}
/** All that a run has read for any of its answers, with what it was told of other runs' reads. */
export const rowsRead = (state: State, run: Pick<Run, "n">): readonly ReadRow[] =>
  state
    .rows(sql`SELECT sort, what, within, at FROM ${RESTS} WHERE n = ${run.n} AND role = 'read' ORDER BY rowid`)
    .map(rowFrom);
/** What rows are of, by which it is judged who may see them. */
export const wordsOfRows = (rows: readonly ReadRow[]): WordsOf => {
  const of = (sort: ReadRow["sort"]) => rows.filter((row) => row.sort === sort);
  return {
    documents: [...new Set(of("document").map(({ what }) => what as Id<string>))],
    things: [...new Set(of("thing").map(({ what }) => what as Id<string>))],
    work: of("work").map(({ what, within }) => ({ project: within as Id<string>, what })),
  };
};
/** The documents, and the things too, that a run read itself, and wasn't only told of by what another had made of them. */
export const readItself = (
  { rows }: Pick<Rests, "rows">,
  sorts: readonly ReadRow["sort"][] = ["document"],
): readonly Id<string>[] =>
  rows.filter(({ sort, within }) => sorts.includes(sort) && within === "").map(({ what }) => what as Id<string>);

/** What a use, a find or a proposal is of, with each row of it, and whether a document of it was read in a file that
 *  gave way since: then its words are answered to nobody and given to no AI, whoever sees the document. */
export type Rests = WordsOf & { readonly rows: readonly ReadRow[]; readonly old: boolean };
/** What each use, or each proposal, of an answer is of, by its id; one that names nothing is not among them. */
export function restsOf(state: State, run: Pick<Run, "n">, answer: number, role: Role): ReadonlyMap<string, Rests> {
  const by = new Map<string, ReadRow[]>();
  for (const row of state.rows(
    sql`SELECT id, sort, what, within, at FROM ${RESTS} WHERE n = ${run.n} AND answer = ${answer} AND role = ${role}`,
  )) {
    const rows = by.get(asText(row.id)) ?? [];
    rows.push(rowFrom(row));
    by.set(asText(row.id), rows);
  }
  return new Map([...by].map(([id, rows]) => [id, { ...wordsOfRows(rows), rows, old: rows.some(isOldRow(state)) }]));
}
export const isOldRow =
  (state: State) =>
  ({ sort, what, at }: ReadRow): boolean =>
    sort === "document" && isOld(state, what, at);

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
      ? [
          {
            documents: readItself(rests.get(id) ?? { rows: [] }),
            own: value.own,
            answered: value.answer,
            looked: value.looked,
          },
        ]
      : [],
  );
}

/** Whether a step is where a call may see it. A step on questions is there for whoever is told of one of them, which is
 *  asked of what runs had read: of this run's too, where it raised the question itself. So the call asks as the
 *  scheduler's own does, from which no words of an AI's are kept, in the call's sight; and of `slice/steps` itself, since
 *  the record, whose owner it is, may be asking. */
// canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
function stepStands(state: State, ctx: CallContext, step: Id<string>): ThingSeen {
  const isThere = (sight: Sight): boolean =>
    stepOf(state.given.steps, { ...ctx, class: "scheduler", sight } as CallContext, step).ok;
  if (ctx.class !== "stranger" && isThere(ctx.sight)) return "seen";
  // Of a step that is gone nothing says who could see it.
  return isThere({ projects: "all", skeleton: [], administers: false }) ? "withheld" : "untold";
}
/** How a question stands to a call, by the record alone. One is held no more only where it stood in an AI's words, which
 *  went with something that these rested on, or where it was purged: and nothing says then who could be told of it. The
 *  projects it was limited to don't, since it may have been kept from a member of them by its words. */
// canon:2fvj3r — Expunging
const questionStands = ({ given: { record } }: State, ctx: CallContext, question: Id<string>): ThingSeen =>
  heldAndVisible(record, ctx, question).ok ? "seen" : bundleHeld(record, question) ? "withheld" : "untold";

/** How what was read stands to a call: `true` where it may see all of it; `"gone"` where nothing of it is kept from the
 *  call, and something is there for nobody any more; and `false` where something is kept from it. */
export type Stands = ReturnType<ReturnType<RunReads["seen"]>>;
const least = (all: readonly Stands[]): Stands => !all.includes(false) && (all.includes("gone") ? "gone" : true);

/** Judges, for one call and one run, whether it may see all that some words are of. */
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
export function seeing(state: State, ctx: CallContext, run: Run): (of: WordsOf | undefined) => boolean {
  const stands = standingTo(state, ctx, run);
  return (of) => stands(of) === true;
}
/** Judges, for one call and one run, how what some words are of stands to it. What it asked once it doesn't ask again, so
 *  it lives no longer than the answer it is made for. */
function standingTo(state: State, ctx: CallContext, run: Run): (of: WordsOf | undefined) => Stands {
  const { stances } = state.given;
  /** How each thing stands, and not yet whether it may be told, which hangs on what it stands among. */
  const known = new Map<string, ThingSeen>();
  const projects = new Map<string, "seen" | "opened" | null>();
  let over: Stands | null = null;
  const standing = (ids: readonly Id<string>[]): readonly (ThingSeen | undefined)[] => {
    // A question is judged by the record alone. What an AI's words for it rest on stands among the run's own rows
    // (`carried.ts`); and who is told those words is asked of what runs had read, which is what is judged here, so that
    // a run which read a question it had raised itself would ask without end.
    for (const id of ids) {
      if (known.has(id)) continue;
      if (parseId(INQUIRY_ID, id).ok) known.set(id, questionStands(state, ctx, id));
      else if (parseId(STEP_ID, id).ok) known.set(id, stepStands(state, ctx, id));
    }
    const asked = ids.filter((id) => !known.has(id));
    if (asked.length > 0)
      thingsSeen(stances, ctx, asked).forEach((stands, at) => void known.set(asText(asked[at]), stands));
    return ids.map((id) => known.get(id));
  };
  // A document that stands among the things was gone before it was read, so no word of it is here: whoever could see it
  // as it went sees what rests on it. Of anything else gone it can't be told whether it was held as it was read, when
  // its words may stand here; and a document whose words were read stands among the documents.
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  const thingStands = (thing: Id<string>, stands: ThingSeen | undefined): Stands =>
    (stands === "gone" && parseId(INFORMATION_ID, thing).ok) || standsAs(stands);
  // Of what was purged, and of a row or a question that nobody has any more, nothing says who could see it. So that it
  // went is told to the run's own member alone, who would else lose what their run proposed; to anybody else it is as what
  // is hidden.
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  const standsAs = (stands: ThingSeen | undefined): Stands =>
    stands === "seen" || ((stands === "gone" || (stands === "untold" && ctx.caller === run.member)) && "gone");
  /** What the run is over. A question that the record shows, and whose words the call may not be told, is kept from it. */
  const overStands = (): Stands => {
    if (overSeen(state, ctx, run.over) === "seen") return true;
    if (run.over.kind !== "question") return false;
    const [stands] = standing([run.over.item]);
    return stands !== "seen" && standsAs(stands);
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
      over ??= overStands();
      return over;
    }
    const stand = standing([...of.documents, ...of.things]);
    return least([
      ...of.documents.map((_, at) => standsAs(stand[at])),
      ...of.things.map((thing, at) => thingStands(thing, stand[of.documents.length + at])),
      ...of.work.map(workSeen),
    ]);
  };
}

/** Whether a project's work that was read is open to the context's own sight, which may be a project's and not its
 *  caller's. */
export const isWorkOpen = ({ sight: { projects } }: CallContext, { work }: Pick<WordsOf, "work">): boolean =>
  work.every(({ project }) => projects === "all" || (projects as readonly string[]).includes(project));

/** All that a run had read, as one call may see it: from which instant on it had read something that is kept from the call,
 *  and something that is gone, either the blank one where that is what the run is over; and from which something in a file
 *  that gave way since. `null` for none. */
export type Had = {
  readonly rows: readonly ReadRow[];
  readonly unseen: string | null;
  readonly gone: string | null;
  readonly old: string | null;
};
const firstOf = (rows: readonly ReadRow[]): string | null =>
  rows.reduce<string | null>((first, { at }) => (first === null || at < first ? at : first), null);
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function hadRead(state: State, ctx: CallContext, run: Run): Had {
  const rows = rowsRead(state, run);
  const stands = standingTo(state, ctx, run);
  const inSight = (of: WordsOf): Stands => isWorkOpen(ctx, of) && stands(of);
  const { project } = run;
  const over = (project === null || isWorkOpen(ctx, { work: [{ project, what: project }] })) && stands(undefined);
  // Asked once of all, and one by one only where something isn't seen.
  const isAll = over === false || rows.length === 0 || inSight(wordsOfRows(rows)) === true;
  const first = (is: Stands): string | null =>
    over === is ? "" : isAll ? null : firstOf(rows.filter((row) => inSight(wordsOfRows([row])) === is));
  return { rows, unseen: first(false), gone: first("gone"), old: firstOf(rows.filter(isOldRow(state))) };
}
/** How all that a run had read by an instant stands to the call. What was read in a file that gave way is gone. */
export const standsAt = ({ unseen, gone, old }: Omit<Had, "rows">, at: string): Stands => {
  const isBy = (from: string | null): boolean => from !== null && from <= at;
  return !isBy(unseen) && (isBy(gone) || isBy(old) ? "gone" : true);
};
/** Whether it is known what a run read: of one that came with a team's copy taken before that travelled, nothing says. */
export const isKnown = (state: State, { n }: Pick<Run, "n">): boolean =>
  state.rows(sql`SELECT n FROM ${ANSWER} WHERE n = ${n} UNION ALL SELECT n FROM ${RESTS} WHERE n = ${n} LIMIT 1`)
    .length > 0;
/** From which instant on a run had read something that its AI may not have any more: gone, limited since, kept from AI, or
 *  read in a file that gave way. No row's owner is asked, since it may be that owner who asks here (`runReads`). */
// canon:hjk254 — The assistant never reads material under a keep-away limit
export function lostFrom(state: State, run: Pick<Run, "n" | "project">): string | null {
  const rows = rowsRead(state, run);
  const has = mayStillHave(state, null, run, [wordsOfRows(rows)]);
  return firstOf(rows.filter((row) => !has(wordsOfRows([row])) || isOldRow(state)(row)));
}

/** What a find's words, how it was judged and why it was set aside, may quote, and whether the call may see all of that;
 *  `null` where it is not kept, as in a team's copy taken before that travelled. */
export function restsFor(
  state: State,
  ctx: CallContext,
  find: string,
): { readonly of: Rests; readonly seen: boolean } | null {
  const [from] = state.rows(sql`SELECT n, answer FROM ${RESTS} WHERE role = 'found' AND id = ${find} LIMIT 1`);
  const run = from === undefined ? null : runAt(state, Number(from.n));
  if (from === undefined || run === null) return null;
  const of = restsOf(state, run, Number(from.answer), "found").get(find);
  return of === undefined ? null : { of, seen: seeing(state, ctx, run)(of) };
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
  /** Those whose words nobody may, read in a file that gave way: what is told of how many there were counts them. */
  readonly old: ReadonlySet<string>;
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
  const old = new Set(uses.map(({ id }) => asText(id)).filter((id) => read.get(id)?.old === true));
  const looks = uses.filter((row) => row.use === "read" && !unseen.has(asText(row.id)));
  // A proposal is none to whoever something is kept from that its run had read; and one that is an AI's own words is none
  // to anybody once some of that is gone. It is not known here which a member took up, so those are judged alike.
  let had: Had | null | undefined;
  const isTold = (row: Row): boolean => {
    if (had === undefined) had = isKnown(state, run) ? hadRead(state, ctx, run) : null;
    const stands = had !== null && standsAt(had, asText(row.at));
    if (stands !== "gone") return stands;
    const tool = toolNamed(state.given.tools, asText(row.op));
    return tool === null || !proposes(tool) || (tool.proposes.free?.whole.length ?? 0) === 0;
  };
  const proposals = state
    .rows(
      sql`SELECT id, op, state, held_as, held_id, at FROM ${PROPOSAL} WHERE n = ${run.n} AND answer = ${answer} AND state != 'refused' ORDER BY rowid`,
    )
    .filter((row) => sees(names.get(asText(row.id))) && isTold(row))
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
  return { did, hidden: SEEN_BOUNDS.some((bound) => spent[bound] > did[bound]), proposals, unseen, old };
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

/** The call as a run over that project alone sees: its own, where it is a run's; and else as its run would, which has
 *  the project whether or not the call sees it. One that the call only reads is only read still. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
function asRun(state: State, ctx: CallContext, { project }: Pick<Run, "project">): CallContext {
  if (ctx.run !== null) return ctx;
  const { projects } = ctx.sight;
  const others = projects === "all" ? [] : projects.filter((one) => one !== project);
  const keptAway = others.filter((one) => !state.given.materialForAi([one]).ok);
  const named = project === null ? [] : [project];
  const sight: Sight = { ...sightWithin(ctx.sight, named), projects: named, keptAway };
  return { ...ctx, sight } as CallContext;
}
/** Judges whether a run's AI may have, as things stand now, what some words are of, each of them among `all`: what it
 *  reads, what it is given again, and what its words are checked against all go by this one answer, or a step would
 *  begin anew for ever. A document goes by `aiMayHave`, and another project's work by whether that is kept from AI, since
 *  the run's own sight leaves out a project that its member hasn't joined. Of the things, one that the record holds goes
 *  by the projects it is limited to, as a document does; a document that stands among them was limited as it went, and
 *  goes by those; and of a row its owner is asked, in the run's sight, with the other project where it is of that one's
 *  work: the record knows no limit of a row. What is held no more is not had. Without a call no row's owner is asked. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function mayStillHave(
  state: State,
  ctx: CallContext | null,
  run: Pick<Run, "project">,
  all: readonly WordsOf[],
): (of: WordsOf) => boolean {
  const { record, materialForAi } = state.given;
  const documents = aiMayHave(state, run, [...new Set(all.flatMap((of) => of.documents))]);
  const own = ctx === null ? null : asRun(state, ctx, run);
  // No more than that: a row that rests on a paper limited to a third project since is had no more, whose work it is of.
  const withOthers = (others: readonly Id<string>[]): CallContext | null => {
    if (own === null || own.sight.projects === "all") return own;
    return {
      ...own,
      sight: { ...own.sight, projects: [...new Set([...own.sight.projects, ...others])] },
    } as CallContext;
  };
  const known = new Map<string, boolean>();
  const once = (name: string, judge: () => boolean): boolean => {
    const has = known.get(name) ?? judge();
    known.set(name, has);
    return has;
  };
  const isWithin = (limited: readonly Id<string>[]): boolean =>
    (limited.length === 0 || (run.project !== null && limited.includes(run.project))) && materialForAi(limited).ok;
  const hasThing = (thing: Id<string>, sees: CallContext | null): boolean => {
    const limited = wholeRestriction(record, thing);
    if (parseId(INFORMATION_ID, thing).ok) return limited !== null && isWithin(limited);
    if (bundleHeld(record, thing)) return isWithin(limited ?? []);
    return sees === null || heldAndVisible(record, sees, thing).ok;
  };
  return (of) => {
    const others = of.work.filter(({ project }) => project !== run.project);
    const whose = (thing: string) => others.filter(({ what }) => what === thing).map(({ project }) => project);
    return (
      of.documents.every((document) => documents.has(document)) &&
      of.work.every(({ project }) => once(project, () => materialForAi([project]).ok)) &&
      of.things.every((thing) => {
        const beside = whose(thing);
        return once([thing, ...beside].join(" "), () => hasThing(thing, withOthers(beside)));
      })
    );
  };
}

/** Whether what a run had of the web may still tell of a letter's file that it read and that gave way since. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function webIsOld(state: State, run: Pick<Run, "n">): boolean {
  const rows = state.rows(
    sql`SELECT what, min(at) AS at FROM ${RESTS} WHERE n = ${run.n} AND role = 'read' AND sort = 'document' GROUP BY what`,
  );
  return rows.some((row) => {
    const kept = state.kept(webGoneOf(asText(row.what)));
    const went = kept === null ? 0 : Date.parse(kept);
    return originalsOf(state.given.record, asText(row.what) as Id<string>).gone.some(
      ({ at }) => Date.parse(at) > went && Date.parse(at) >= Date.parse(asText(row.at)),
    );
  });
}
/** Under which name it is kept up to which file of a letter what the web had of it went. */
export const webGoneOf = (document: string): string => `web/${document}`;

/** Every run that had read a document, or was told what one that had read it made of it, with when it first was; with
 *  `until`, that had read it no later than then. One that came with a team's copy is among them. */
export const runsOver = (
  state: State,
  document: string,
  until: Instant | null,
): readonly { readonly n: number; readonly from: Instant }[] =>
  state
    .rows(
      sql`SELECT n, min(at) AS first FROM ${RESTS} WHERE what = ${document} AND sort = 'document' AND role = 'read' AND (${until} IS NULL OR at <= ${until}) GROUP BY n ORDER BY n`,
    )
    .map((row) => ({ n: Number(row.n), from: asText(row.first) as Instant }));
/** Every answer of a run that had read a document, or proposed something that names it, for whoever removes it; or those
 *  that had read it no later than an instant, at which a file of it gave way. */
export const answersOver = (
  state: State,
  document: string,
  until: Instant | null,
): readonly { readonly n: number; readonly run: RunId; readonly answer: number }[] =>
  state
    .rows(
      sql`SELECT DISTINCT a.n, r.run, a.answer FROM ${RESTS} s JOIN ${ANSWER} a ON a.n = s.n AND a.answer = s.answer JOIN ${RUN} r ON r.n = a.n WHERE s.what = ${document} AND s.sort = 'document' AND (${until} IS NULL OR (s.role = 'read' AND s.at <= ${until})) ORDER BY a.n, a.answer`,
    )
    .map((row) => ({ n: Number(row.n), run: asText(row.run) as RunId, answer: Number(row.answer) }));
