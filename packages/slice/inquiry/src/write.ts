// Writing a question: its document and the file beside it, the edges they make, and the rows by which questions are
// found from what they rest on, all in the act's own transaction.
import {
  canonicalJson,
  type FrontMatterFields,
  type Id,
  type Instant,
  type Outcome,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  type EdgeKind,
  type EdgeStatus,
  type GivenFile,
  heldAndVisible,
  type Promotion,
  promote,
} from "@civicsmith/kernel-record";
import { type SqlValue, sql, type Transaction } from "@civicsmith/kernel-store";
import { type Leg, type LegTarget, writeQuestionBasis } from "@civicsmith/slice-basis";
import type { QuestionAct, QuestionChanged, WaitId } from "../contract.ts";
import { INQUIRY_TYPE, RETIRED, stateWritten } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import { type Draft, EXTRAS_FILE, legKey, type Question, questionOf } from "./question.ts";
import { add, type InquiryState, nextPosition, runIn } from "./state.ts";
import type { Stood } from "./stood.ts";
import { ACT, CHANGED, LEG, LETTER, QUESTION, STOOD, SUBJECT } from "./tables.ts";
import { json, plain } from "./values.ts";

// ---- what a leg names, as the record and the tables know it ----

/** The one id a leg is found by, with what narrows it. */
export function namedBy(target: LegTarget): {
  readonly target: Id<string>;
  readonly address: string | null;
  readonly edition: number | null;
} {
  const none = { address: null, edition: null };
  switch (target.kind) {
    case "content":
      return { target: target.document, address: target.address, edition: null };
    case "inquiry":
      return { target: target.inquiry, ...none };
    case "published_case":
      return { target: target.case, address: target.finding, edition: target.edition };
    case "imported_finding":
      return { target: target.imported, address: target.finding, edition: target.edition };
    case "standard":
      return { target: target.norm, address: target.portion, edition: null };
    case "calculation":
      return { target: target.calculation, ...none };
    case "occurrence":
      return { target: target.obligation, address: target.occurrence, edition: null };
    case "derived_connection":
      return { target: target.id as Id<string>, ...none };
  }
}

/** The things of the record a leg rests on: what it names, or both ends of a connection, which has no row. */
export const restsOn = (target: LegTarget): readonly Id<string>[] =>
  target.kind === "derived_connection" ? [target.from, target.to] : [namedBy(target).target];

/** Every basis a question holds a leg in, with where it stands: a leg counts in the live basis and in an accepted
 *  version. */
export function* legsHeld(question: Draft): Generator<{ version: string; leg: Leg; place: number; stands: string }> {
  for (const [place, leg] of question.live.legs.entries()) yield { version: "", leg, place, stands: "live" };
  for (const [place, { leg }] of question.extras.withdrawn.entries())
    if (!question.live.legs.some((one) => legKey(one) === legKey(leg)))
      yield { version: "", leg, place, stands: "withdrawn" };
  for (const version of question.versions) {
    const held = question.extras.versions[version.name];
    if (held === undefined || held.expunged) continue;
    for (const [place, leg] of version.legs.entries()) yield { version: version.name, leg, place, stands: held.state };
  }
}
export const counts = (stands: string): boolean => stands === "live" || stands === "accepted";

// ---- the edges ----

/** What each edge kind means, as registered with the record. */
export const EDGE_MEANING = {
  rests: "a leg of the question rests on the target",
  relies: "a leg's grade was read through the target, which is no leg",
  divided: "the question was divided from the target",
} as const;

type EdgeWritten = {
  readonly kind: EdgeKind;
  readonly target: string;
  readonly status: EdgeStatus;
  readonly note: string;
};

/** The edges a question holds: to what its legs rest on, confirmed while one counts; and, severed from the start so
 *  that they hold nothing back and still hear of changes, to what a leg's grade was read through and to the question it
 *  was divided from. One the call cannot see and the document did not hold is left out, since the record refuses it. */
// canon:75741y — Severing an edge discharges support, never connection
// canon:gse9ge — Retirement is refused while a live edge cites the item
function edgesOf(
  state: InquiryState,
  ctx: CallContext,
  before: BundleView | null,
  next: Draft,
  through: ReadonlyMap<string, readonly Id<string>[]>,
): readonly EdgeWritten[] {
  const { edges } = state;
  if (edges === null) throw new TypeError("inquiry: a question is written before its edge kinds are registered");
  const rests = new Map<string, boolean>();
  const relies = new Set<string>();
  for (const { version, leg, stands } of legsHeld(next)) {
    for (const target of restsOn(leg.target)) rests.set(target, (rests.get(target) ?? false) || counts(stands));
    for (const target of through.get(stoodKey(version, legKey(leg))) ?? []) relies.add(target);
  }
  const all: EdgeWritten[] = [...rests].map(([target, confirmed]) => ({
    kind: edges.rests,
    target,
    status: confirmed ? "confirmed" : "severed",
    note: EDGE_MEANING.rests,
  }));
  for (const target of relies) all.push({ kind: edges.relies, target, status: "severed", note: EDGE_MEANING.relies });
  if (next.extras.origin.from === "division") {
    const target = next.extras.origin.parent;
    all.push({ kind: edges.divided, target, status: "severed", note: EDGE_MEANING.divided });
  }
  const carried = new Set((before?.edges ?? []).map((edge) => `${edge.kind} ${edge.target}`));
  return all.filter(
    ({ kind, target }) =>
      carried.has(`${kind} ${target}`) || heldAndVisible(state.given.record, ctx, target as Id<string>).ok,
  );
}

/** Names a leg in one of its question's bases, the live one where the version is `null`. */
export const stoodKey = (version: string | null, leg: string): string => `${version ?? ""}\u0000${leg}`;
/** How what each leg newly written names stands now, by that name. */
export type StoodNow = ReadonlyMap<string, Stood>;

function throughOf(
  tx: Transaction,
  question: string | null,
  now: StoodNow,
): ReadonlyMap<string, readonly Id<string>[]> {
  const held = question === null ? [] : runIn(tx, sql`SELECT * FROM ${STOOD} WHERE question = ${question}`);
  return new Map([
    ...held.map((row): [string, readonly Id<string>[]] => [
      stoodKey(String(row.version), String(row.leg)),
      json<Stood>(row.stood).through,
    ]),
    ...[...now].map(([key, { through }]): [string, readonly Id<string>[]] => [key, through]),
  ]);
}

// ---- the document ----

const inline = (path: string, text: string): GivenFile => ({ held: "inline", path, text, sha256: null });

/** What the record is given as the reason of a move or an opening: where a member's own is, in this package's history of
 *  the question. The record keeps what it is given for good, so a member's words there could never be expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const REASON_HELD = "reason_in_question_history";

/** The document has grown past what the record holds inline. */
export type DocumentOver = "file_oversize";
/** A question the call may not see rests, by an edge of another package's, on one that is being retired. */
export type Cited = "retirement_cited";

/** Writes a question, a new one or the one given as it now is to stand, with how what each leg newly written names
 *  stands now. */
export function writeQuestion(
  state: InquiryState,
  tx: Transaction,
  ctx: CallContext,
  before: Question | null,
  next: Draft,
  why: {
    readonly limitedTo?: readonly Id<string>[] | null;
    readonly stood?: StoodNow;
  } = {},
): Outcome<Question, DocumentOver | Cited> {
  const view = before?.view ?? null;
  const type = view?.type ?? INQUIRY_TYPE;
  const at = state.instant();
  const written = stateWritten(type, next.state);
  const fields: FrontMatterFields = view?.fields ?? {
    id: "",
    object_type: type,
    schema: `${type}@1`,
    title: "",
    current_state: written,
    prior_state: null,
    created: at,
    last_updated: at,
    produced_by: ctx.caller,
    group: "",
    references: [],
    state_history: [],
    annotations_open: 0,
    reeval_pending: false,
    visuals: [],
  };
  const from = view?.state ?? written;
  const history = Array.isArray(fields.state_history) ? fields.state_history : [];
  const entry = { at, from, to: written, by: ctx.caller, reason: REASON_HELD };
  const stood: StoodNow = why.stood ?? new Map();
  const through = throughOf(tx, before?.id ?? null, stood);
  const document = writeDocument(
    {
      ...fields,
      title: next.words,
      references: edgesOf(state, ctx, view, next, through) as unknown as FrontMatterFields[string],
      ...(from === written ? {} : { current_state: written, prior_state: from, state_history: [...history, entry] }),
      ...writeQuestionBasis({ live: next.live, versions: next.versions }),
    } as unknown as Parameters<typeof writeDocument>[0],
    view?.body ?? "",
  );
  const limitedTo = why.limitedTo ?? null;
  const write: Promotion = {
    target:
      view === null
        ? {
            create: type,
            year: new Date(state.now()).getUTCFullYear(),
            slug: null,
            ...(limitedTo === null ? {} : { restrictedTo: limitedTo }),
          }
        : { bundle: view.id, base: view.version },
    writer: { writer: "authored" },
    files: [inline("bundle.md", document), inline(EXTRAS_FILE, canonicalJson(plain(next.extras)))],
    resolves: [],
  };
  const made = promote(state.given.record, tx, ctx, write);
  if (!made.ok) {
    if (made.code === "file_oversize") return refuse("file_oversize");
    const retiring = from !== written && RETIRED.includes(next.state);
    if (retiring && made.code === "checks_failed") return refuse("retirement_cited");
    const found = made.findings?.map(({ code }) => code).join(" ") ?? "";
    throw new TypeError(`inquiry: the record refused a question (${made.code} ${found})`);
  }
  if (made.value.landed !== "promoted") throw new TypeError("inquiry: a write over the live version diverged");
  const question = questionOf(state, ctx, made.value.bundle);
  if (question === null) throw new TypeError("inquiry: a question written here does not read back");
  project(state, tx, before, question);
  for (const [key, one] of stood) {
    const [version = "", leg = ""] = key.split("\u0000");
    keepStood(tx, question.id, version, leg, one);
  }
  return accept(question);
}

// ---- the rows questions are found by ----

/** Brings the rows a question is found by to what it now holds. */
function project(state: InquiryState, tx: Transaction, before: Question | null, question: Question): void {
  const { id, extras } = question;
  const { requirement } = extras;
  runIn(
    tx,
    sql`INSERT INTO ${QUESTION} (question, state, limited, made_at, norm, portion, waits_since, words) VALUES (${id}, ${question.state}, ${question.view.restrictedTo === null ? 0 : 1}, ${extras.at}, ${requirement?.norm ?? null}, ${requirement?.portion ?? null}, ${null}, ${question.words}) ON CONFLICT (question) DO UPDATE SET state = excluded.state, limited = excluded.limited, words = excluded.words`,
  );
  if (before === null || before.extras.about !== extras.about) {
    runIn(tx, sql`DELETE FROM ${SUBJECT} WHERE question = ${id}`);
    for (const { subject } of extras.about)
      runIn(tx, sql`INSERT INTO ${SUBJECT} (question, subject) VALUES (${id}, ${subjectId(subject)})`);
  }
  // A version never changes, so its rows are written once, and only where it stands moves after.
  const had = new Map(
    before === null ? [] : [...legsHeld(before)].map((one) => [stoodKey(one.version, legKey(one.leg)), one]),
  );
  for (const { version, leg, place, stands } of legsHeld(question)) {
    const key = legKey(leg);
    const at = stoodKey(version, key);
    const was = had.get(at);
    had.delete(at);
    if (was !== undefined && was.place === place && was.stands === stands) continue;
    const { target, address, edition } = namedBy(leg.target);
    runIn(
      tx,
      sql`INSERT INTO ${LEG} (question, version, leg, place, kind, target, address, edition, role, stands) VALUES (${id}, ${version}, ${key}, ${place}, ${leg.target.kind}, ${target}, ${address}, ${edition}, ${leg.role}, ${stands}) ON CONFLICT (question, version, leg) DO UPDATE SET place = excluded.place, stands = excluded.stands`,
    );
  }
  for (const { version, leg } of had.values()) {
    const key = legKey(leg);
    runIn(tx, sql`DELETE FROM ${LEG} WHERE question = ${id} AND version = ${version} AND leg = ${key}`);
    runIn(tx, sql`DELETE FROM ${STOOD} WHERE question = ${id} AND version = ${version} AND leg = ${key}`);
  }
  runIn(
    tx,
    sql`INSERT INTO ${LETTER} (question, capture, connection, stale) VALUES (${id}, 'undetermined', 'undetermined', 1) ON CONFLICT (question) DO NOTHING`,
  );
  staleLetters(state, tx, id);
}

/** Has the letters a search reads worked out anew, of a question and of all that comes to rest on it. */
export function staleLetters(state: InquiryState, tx: Transaction, question: string): void {
  runIn(
    tx,
    sql`WITH RECURSIVE above(id) AS (SELECT ${question} UNION SELECT l.question FROM ${LEG} l JOIN above ON l.target = above.id WHERE l.kind = 'inquiry' AND l.stands IN ('live', 'accepted')) UPDATE ${LETTER} SET stale = stale + 1, since = coalesce(since, ${state.now()}) WHERE question IN (SELECT id FROM above)`,
  );
}

export const subjectId = (subject: { readonly entity: string } | { readonly document: string }): string =>
  "entity" in subject ? subject.entity : subject.document;

/** Keeps how what a leg names stood when the leg was written, in the live basis or in a version. */
function keepStood(tx: Transaction, question: string, version: string, leg: string, stood: Stood): void {
  runIn(
    tx,
    sql`INSERT INTO ${STOOD} (question, version, leg, stood) VALUES (${question}, ${version}, ${leg}, ${canonicalJson(plain(stood))}) ON CONFLICT (question, version, leg) DO UPDATE SET stood = excluded.stood`,
  );
}

// ---- history and the feed ----

/** One act as the history keeps it. `target` is what the leg it concerns rests on, by which its sight is judged. */
export type ActKept = {
  readonly did: QuestionAct["did"];
  readonly by?: CallContext["caller"] | null;
  readonly at?: Instant;
  readonly reason?: string | null;
  readonly leg?: Leg | null;
  readonly version?: string | null;
  readonly words?: string | null;
  readonly wait?: WaitId | null;
  readonly proposal?: string | null;
};

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function keepAct(state: InquiryState, tx: Transaction, ctx: CallContext, question: string, act: ActKept): void {
  const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${ACT} WHERE question = ${question}`);
  const { leg = null } = act;
  const row: Record<string, SqlValue> = {
    question,
    n: Number(last?.n ?? 0) + 1,
    did: act.did,
    by_actor: act.by === undefined ? ctx.caller : act.by,
    at: act.at ?? state.instant(),
    reason: act.reason ?? null,
    leg: leg === null ? null : legKey(leg),
    target: leg === null ? null : canonicalJson(plain(leg.target)),
    event: leg === null ? null : eventIn(tx, question, act.version ?? "", legKey(leg)),
    version: act.version ?? null,
    words: act.words ?? null,
    wait: act.wait ?? null,
    proposal: act.proposal ?? null,
  };
  add(tx, ACT, row);
  // A member's act on a question the machine surfaced: it waits for nobody any longer.
  // canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
  if (row.by_actor !== null && ctx.class === "interface")
    runIn(tx, sql`UPDATE ${QUESTION} SET waits_since = NULL WHERE question = ${question}`);
}

/** The event that started the occurrence a leg names, as the leg's writing kept it: the history judges sight by it when
 *  the leg itself is held no longer. */
function eventIn(tx: Transaction, question: string, version: string, leg: string): string | null {
  const [row] = runIn(
    tx,
    sql`SELECT stood FROM ${STOOD} WHERE question = ${question} AND version = ${version} AND leg = ${leg}`,
  );
  return row === undefined ? null : json<Stood>(row.stood).event;
}

/** Says in the feed that something of a question changed. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export function tell(
  state: InquiryState,
  tx: Transaction,
  question: string,
  what: QuestionChanged["what"],
  version: string | null = null,
): void {
  const position = nextPosition(state, tx, "changed");
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, question, what, version, at) VALUES (${position}, ${question}, ${what}, ${version}, ${state.instant()})`,
  );
}
