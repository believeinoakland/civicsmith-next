// The state, which the reading handle is, and the reading of a question whole. It holds nothing read from storage, so
// nothing outlives a request. The tables of states, and which place answers each fact, are in `states.ts`.
import {
  canonicalJson,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  parseId,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  type EdgeKind,
  heldAndVisible,
  type MechanicalOperation,
  readBundle,
  readOwnFile,
  wholeRestriction,
} from "@civicsmith/kernel-record";
import {
  type Actor,
  joinTransaction,
  type PackageName,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { compositionDigest, type Leg } from "@civicsmith/slice-basis";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { editionsOfFinding } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { INQUIRY, INQUIRY_ID, INQUIRY_TYPES, stateAs } from "./declare.ts";
import { basisOf, HELD_PATH, type Held, type Marks, readHeld } from "./document.ts";
import { leftBy } from "./left.ts";
import { isTold, madeIn, raisedForTold, raisedOf, tellingTo, WORDS_REMOVED, whyTold } from "./raised.ts";
import { STATES } from "./states.ts";
import {
  ACT,
  ACT_WORDS,
  ASKED_IN,
  INSTANCE,
  KEPT,
  LEG,
  QUESTION,
  STAMP_KEY,
  SURFACED,
  VERSION,
  WAIT,
} from "./tables.ts";
import { legKeyOf, targetSeen } from "./targets.ts";
import { must, orNull, parsed } from "./values.ts";

/** The record's own words for this package's kinds of edge, and the operation by which it writes with no member. */
export type Registered = {
  readonly kinds: Readonly<Record<"rests_on" | "relies_on" | "divided_from", EdgeKind>>;
  readonly itself: MechanicalOperation;
};

export class State {
  readonly given: C.QuestionKeepingStart;
  registered: Registered | null = null;
  /** What arms the alarm for the consumers of each package above that reads the feed of questions. */
  readonly wakes = new Map<PackageName, () => Promise<void>>();
  /** What says, for each package above that keeps members' work on questions by no edge, whether it does on one. */
  readonly workReaders = new Map<PackageName, C.WorkReader>();
  /** What answers whom a run works for, to a call that may see the run. */
  raisedFor: C.RaisedFor | null = null;
  constructor(given: C.QuestionKeepingStart) {
    this.given = given;
  }
  static of(handle: C.HeldQuestions): State {
    if (!(handle instanceof State)) throw new TypeError("question-keeping: not a handle startQuestionKeeping gave");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers. Within an open transaction it sees what that has written. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
}
/** The writing handle, which holds the other: whoever can write a question can read it. */
export class Writing {
  readonly state: State;
  constructor(state: State) {
    this.state = state;
  }
  static of(handle: C.HeldQuestionsWriter): State {
    if (!(handle instanceof Writing)) throw new TypeError("question-keeping: not a handle startQuestionKeeping gave");
    return handle.state;
  }
}

/** This package's part of the transaction that another opened: a handle writes its own tables alone. */
export const joined = (state: State, open: Transaction): Transaction => joinTransaction(open, state.given.store);
/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${value}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
export function stampKey(state: State): string | null {
  const [row] = state.rows(sql`SELECT value FROM ${STAMP_KEY}`);
  return row === undefined ? null : String(row.value);
}
/** Draws the key of every stamp, as the package starts, in a copy to be put back too: a read may stand in a transaction
 *  and can't draw one. */
export function drawStampKey(state: State, tx: Transaction): void {
  const bytes = new Uint8Array(32);
  state.given.randomness.fill(bytes);
  runIn(tx, sql`INSERT INTO ${STAMP_KEY} (one, value) VALUES (1, ${sha256(bytes)})`);
}

// ---- whose a question is, and who may see it ----

const TYPES: ReadonlySet<string> = new Set(INQUIRY_TYPES.map(({ name }) => name));
/** The one door to a question's document: the record judges whether the call may see it, and one that stands in an AI's
 *  words is there only for whoever may be told them. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function viewOf(state: State, ctx: CallContext, id: unknown): BundleView | null {
  const view = anyViewOf(state, ctx, id);
  return view !== null && isTold(state, ctx, view.id) ? view : null;
}
/** The same by the record alone, for what a call has just made, and for a removal. */
export function anyViewOf(state: State, ctx: CallContext, id: unknown): BundleView | null {
  const question = parseId(INQUIRY_ID, id);
  if (!question.ok) return null;
  const view = readBundle(state.given.record, ctx, question.value);
  return view.ok && TYPES.has(view.value.type) ? view.value : null;
}
/** Every project a question is limited to, or `null`; it applies no sight. */
export const limitedTo = (state: State, question: C.QuestionId): readonly Id<string>[] | null =>
  wholeRestriction(state.given.record, question);
/** The project a question was asked in, or `null`; it applies no sight. */
export function askedIn(state: State, question: C.QuestionId): Id<string> | null {
  const [row] = state.rows(sql`SELECT project FROM ${ASKED_IN} WHERE question = ${question}`);
  return row === undefined ? null : (String(row.project) as Id<string>);
}
/** Whether a question was asked in a project that it isn't limited to, which is what the record can't say. */
export const askedApart = (state: State, question: C.QuestionId): boolean =>
  state.rows(sql`SELECT 1 FROM ${QUESTION} WHERE question = ${question} AND asked_apart = 1`).length > 0;
/** Whether the call may learn of a project. */
const learns = (state: State, ctx: CallContext, project: Id<string>): boolean =>
  state.given.fence(ctx, project) === "open";
/** A project as the call is told of it: `null` to one that may not learn of it. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
const told = (state: State, ctx: CallContext, project: Id<string> | null): Id<string> | null =>
  project !== null && learns(state, ctx, project) ? project : null;

/** Who becomes the asker of a question that a call asks and nobody had asked: the member in whose own private matter it
 *  was surfaced, else whoever calls. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export function askerOf(state: State, question: C.QuestionId, caller: Actor): Actor {
  const [row] = state.rows(sql`SELECT matter_of FROM ${SURFACED} WHERE question = ${question}`);
  return (orNull(row?.matter_of) as Actor | null) ?? caller;
}
/** Whom taking a surfaced question up made its asker, or `null`: what its document says too, once the act that did so has
 *  written it. */
export function takenUpBy(state: State, question: C.QuestionId): Actor | null {
  const [row] = state.rows(sql`SELECT taken_by FROM ${SURFACED} WHERE question = ${question}`);
  return row?.taken_by == null ? null : askerOf(state, question, String(row.taken_by) as Actor);
}

// ---- versions, by number ----

export type VersionRow = {
  readonly v: number;
  /** `null` where it was expunged with the version. */
  readonly name: string | null;
  readonly gone: boolean;
  readonly digest: C.HeldVersion["digest"];
  readonly suggested: C.HeldVersion["suggested"];
};
export const versionRows = (state: State, question: string): readonly VersionRow[] =>
  state.rows(sql`SELECT * FROM ${VERSION} WHERE question = ${question} ORDER BY v`).map((row) => ({
    v: Number(row.v),
    name: orNull(row.name),
    gone: row.gone === 1,
    digest: String(row.digest) as C.HeldVersion["digest"],
    suggested:
      row.proposal === null
        ? null
        : ({
            proposal: String(row.proposal),
            run: orNull(row.run),
            over: orNull(row.over),
            uptake: String(row.uptake),
          } as C.HeldVersion["suggested"]),
  }));
/** A version's name as it stands, or `null` once it was expunged, whether or not the name is still held. */
export function versionName(state: State, question: string, v: number): string | null {
  const [row] = state.rows(sql`SELECT name FROM ${VERSION} WHERE question = ${question} AND v = ${v} AND gone = 0`);
  return row === undefined ? null : orNull(row.name);
}
/** The number of the version that has the name; a name that none has is a defect. */
export function versionNumber(state: State, question: string, name: string): number {
  const [row] = state.rows(sql`SELECT v FROM ${VERSION} WHERE question = ${question} AND name = ${name} AND gone = 0`);
  if (row === undefined) throw new Error("question-keeping: a version named is not held");
  return Number(row.v);
}

// ---- a question whole ----

/** How what a leg names stood, from its row. */
export function stoodOf(state: State, row: Row): C.LegStood | null {
  if (row.stood !== 1) return null;
  const strength = parsed<C.CitedReading["strength"]>(row.cited);
  const target = parsed<{ readonly inquiry?: string }>(row.target);
  const version = row.cited_v === null ? null : versionName(state, String(target?.inquiry), Number(row.cited_v));
  return {
    limited: parsed<C.TargetLimit>(row.limited),
    startedBy: orNull(row.started_by) as Id<string> | null,
    cited: strength === null ? null : { version, versionExpunged: row.cited_v !== null && version === null, strength },
    through: parsed<readonly Id<string>[]>(row.through) ?? [],
    compared: parsed<JsonValue>(row.compared),
  };
}
/** How what a leg names stood, as a line of the history keeps it: the version a question stood on by its number. */
export function packed(state: State, target: C.HeldLeg["target"], stood: C.LegStood): string {
  const { cited, ...rest } = stood;
  const v =
    cited?.version != null && target.kind === "inquiry" ? versionNumber(state, target.inquiry, cited.version) : null;
  return JSON.stringify({
    ...rest,
    cited: cited === null ? null : { v, gone: cited.versionExpunged, strength: cited.strength },
  });
}
export function unpacked(state: State, target: C.HeldLeg["target"], text: string): C.LegStood {
  const { cited, ...rest } = JSON.parse(text) as Omit<C.LegStood, "cited"> & {
    readonly cited: { v: number | null; gone: boolean; strength: C.CitedReading["strength"] } | null;
  };
  if (cited === null) return { ...rest, cited };
  const { v, gone, strength } = cited;
  const version = v === null || target.kind !== "inquiry" ? null : versionName(state, target.inquiry, v);
  return { ...rest, cited: { version, versionExpunged: gone || (v !== null && version === null), strength } };
}
const waitsOf = (state: State, ctx: CallContext, question: string): readonly C.HeldWait[] =>
  state.rows(sql`SELECT * FROM ${WAIT} WHERE question = ${question} ORDER BY n`).map(
    (row) =>
      ({
        wait: String(row.wait),
        what: String(row.what),
        from: orNull(row.from_whom),
        by: String(row.due),
        setBy: String(row.set_by),
        setIn: told(state, ctx, orNull(row.set_in) as Id<string> | null),
        looked:
          row.looked_by === null
            ? null
            : { by: String(row.looked_by), at: String(row.looked_at), note: orNull(row.looked_note) },
        ended: orNull(row.ended),
      }) as C.HeldWait,
  );

/** Who set a question aside that stands so, when and why, as its history has it: the reason goes with the words of its
 *  past acts, and a deferral of the system's own writes nothing of the document but its state. A reason that may quote an
 *  AI's words is told as those are, and to whoever wrote it, until it was removed. */
function asideOf(state: State, ctx: CallContext, question: string, stands: C.QuestionState): C.HeldQuestion["aside"] {
  if (!STATES[stands].aside) return null;
  const [row] = state.rows(
    sql`SELECT a.*, w.reason FROM ${ACT} AS a LEFT JOIN ${ACT_WORDS} AS w ON w.place = a.place WHERE a.question = ${question} AND a.did = 'set_aside' ORDER BY a.place DESC LIMIT 1`,
  );
  if (row === undefined) return null;
  const by = orNull(row.by_actor) as Actor | null;
  const reason = orNull(row.reason);
  const made = reason === null ? null : madeIn(row, raisedOf(state, question));
  // Their own goes for them with what they removed, though a hold keeps it for whoever is told it.
  const isTold =
    made === null || tellingTo(state, ctx)(made) || (by === ctx.caller && leftBy(state, Number(row.place)) === null);
  return { by, at: String(row.at) as Instant, reason: isTold ? reason : null };
}

/** How many of the instances a question was raised from are shown. */
const INSTANCES_SHOWN = 200;
function raisedFor(state: State, ctx: CallContext, question: string, asked: Id<string> | null): C.MachineRaised | null {
  const [row] = state.rows(sql`SELECT * FROM ${SURFACED} WHERE question = ${question}`);
  if (row === undefined) return null;
  const instances: Id<string>[] = [];
  for (const row of state.rows(sql`SELECT instance FROM ${INSTANCE} WHERE question = ${question} ORDER BY n DESC`)) {
    if (instances.length > INSTANCES_SHOWN) break;
    const instance = String(row.instance) as Id<string>;
    if (heldAndVisible(state.given.record, ctx, instance).ok && isTold(state, ctx, instance)) instances.push(instance);
  }
  const learnt = row.over_project === 0 || told(state, ctx, asked) !== null;
  const raised = raisedOf(state, question);
  const why = raised === null ? null : (raised.code ?? whyTold(state, ctx, raised));
  return {
    run: learnt ? (orNull(row.run) as C.MachineRaised["run"]) : null,
    askedBy: learnt && raised !== null ? raisedForTold(state, ctx, raised) : null,
    instances: instances.slice(0, INSTANCES_SHOWN),
    more: instances.length > INSTANCES_SHOWN,
    why: learnt ? why : null,
    takenUp:
      row.taken_by === null
        ? null
        : ({
            by: String(row.taken_by),
            at: String(row.taken_at),
            reworded: row.reworded === 1,
          } as C.MachineRaised["takenUp"]),
  };
}
function originOf(
  state: State,
  ctx: CallContext,
  question: C.QuestionId,
  origin: Held["origin"],
  asked: Id<string> | null,
): C.QuestionOrigin {
  if (origin.from === "member") return { from: "member" };
  const raised = () => raisedFor(state, ctx, question, asked);
  if (origin.from === "package")
    return { from: "package", package: origin.package as PackageName, of: origin.of, raised: raised() };
  if (origin.from !== "division")
    return {
      from: "machine",
      ...(raised() ?? { run: null, askedBy: null, instances: [], more: false, why: null, takenUp: null }),
    };
  const sees = (id: C.QuestionId) => heldAndVisible(state.given.record, ctx, id).ok;
  const siblings = state
    .rows(sql`SELECT question FROM ${QUESTION} WHERE parent = ${origin.parent} AND question <> ${question} ORDER BY n`)
    .map((row) => String(row.question) as C.QuestionId);
  return {
    from: "division",
    parent: sees(origin.parent) ? origin.parent : null,
    siblings: siblings.filter(sees),
  };
}

/** Every edition that has the finding, those withdrawn counted. */
export function editionsHaving(state: State, question: C.QuestionId): readonly EditionRef[] {
  const editions: EditionRef[] = [];
  let after: Parameters<typeof editionsOfFinding>[3] = null;
  do {
    const page = editionsOfFinding(state.given.publication, question, null, after, 200);
    for (const { at } of page.items) editions.push({ case: at.case, edition: at.edition });
    after = page.next;
  } while (after !== null);
  return editions;
}
const editionKey = ({ case: of, edition }: EditionRef) => `${of}/${edition}`;
/** Told by which editions there were as it was reopened, so that no two instants are compared. */
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
function publishedOf(state: State, question: C.QuestionId, reopened: Held["reopened"]): C.HeldQuestion["published"] {
  const editions = editionsHaving(state, question);
  if (editions.length === 0) return "never";
  const then = new Set((reopened ?? []).map(editionKey));
  return editions.every((edition) => then.has(editionKey(edition))) ? "reopened" : "locked";
}

/** What a document older than `held.json` says of itself: nothing beside its words and its support. */
const older = (view: BundleView): Held => {
  const bare = (basis: { readonly legs: readonly unknown[]; readonly grounds: readonly unknown[] }) => ({
    legs: basis.legs.map((): Marks => ({ n: 0, drafted: null, applied: [] })),
    grounds: basis.grounds.map(() => null),
  });
  const { live, versions } = basisOf(view.id as C.QuestionId, view.fields);
  return {
    drafted: null,
    at: String(view.fields.created) as Instant,
    askedBy: null,
    origin: { from: "member" },
    about: [],
    requirement: null,
    ownMatter: false,
    live: bare(live),
    structure: null,
    withdrawn: [],
    cleared: [],
    versions: versions.map((version, at) => ({
      ...bare(version),
      v: at + 1,
      state: "considering",
      moved: null,
      hidden: false,
      drafted: null,
      legLeftBehind: false,
    })),
    conclusion: null,
    dividedInto: [],
    reopened: null,
  };
};
export function heldOf(state: State, ctx: CallContext, view: BundleView): Held {
  const file = readOwnFile(state.given.record, ctx, view.id, HELD_PATH);
  return file.ok ? readHeld(file.value.text) : older(view);
}

/** Whether a question is held in a form that is read and never written: a document of an earlier type; one in the state
 *  no question enters any more, out of which the record moves none; or one whose accounts stand under their names, which
 *  could not be numbered without being changed. */
// canon:5w4jtp — A legacy `focus` document's states
export const isEarlier = (state: State, ctx: CallContext, view: BundleView): boolean =>
  view.type !== INQUIRY ||
  stateAs(view.state) !== view.state ||
  (!readOwnFile(state.given.record, ctx, view.id, HELD_PATH).ok &&
    basisOf(view.id as C.QuestionId, view.fields).versions.length > 0);

/** A question's own conclusion, its version by its name. */
const conclusionOn = (
  { name, claim }: C.HeldVersion,
  { v: _, ...made }: NonNullable<Held["conclusion"]>,
): C.ConclusionMade => ({ ...made, version: name, adopted: claim === made.claim });

/** The question as the call sees it, from its document and the rows beside it. */
export function shaped(state: State, ctx: CallContext, view: BundleView): C.HeldQuestion {
  const question = view.id as C.QuestionId;
  const held = heldOf(state, ctx, view);
  const basis = basisOf(question, view.fields);
  const names = versionRows(state, question);
  const nameOf = new Map(names.map((row) => [String(row.v), row]));
  const legRows = new Map(
    state.rows(sql`SELECT * FROM ${LEG} WHERE question = ${question}`).map((row) => [Number(row.n), row]),
  );
  const legOf = (leg: Leg, { n, drafted, applied }: Marks): C.HeldLeg => {
    const row = legRows.get(n);
    return {
      ...leg,
      leg: row === undefined ? legKeyOf(leg.target, leg.role) : (String(row.leg) as C.LegKey),
      drafted,
      applied,
      stood: row === undefined ? null : stoodOf(state, row),
    };
  };
  const basisHeld = (
    { legs, grounds }: Pick<(typeof basis)["live"], "legs" | "grounds">,
    marks: Held["live"],
  ): C.HeldBasis => ({
    legs: legs.map((leg, at) => legOf(leg, marks.legs[at] as Marks)),
    grounds: grounds.map((ground, at) => ({ ...ground, drafted: marks.grounds[at] ?? null })),
  });
  const live = (name: string | null): string | null => {
    if (name === null) return null;
    const row = nameOf.get(name);
    return row === undefined || row.gone ? null : row.name;
  };
  const versions = basis.versions.map((version, at): C.HeldVersion => {
    const marks = held.versions[at] as Held["versions"][number];
    const row = nameOf.get(version.name);
    const { v: _, legs: __, grounds: ___, ...stands } = marks;
    return {
      ...version,
      ...basisHeld(version, marks),
      name: row?.name ?? version.name,
      derivedFrom: live(version.derivedFrom),
      ...stands,
      digest: row?.digest ?? compositionDigest(version),
      suggested: row?.suggested ?? null,
    };
  });
  const concluded = held.conclusion;
  const on = concluded === null ? null : versions[held.versions.findIndex(({ v }) => v === concluded.v)];
  const asked = askedIn(state, question);
  const [row] = state.rows(sql`SELECT concluded_by FROM ${QUESTION} WHERE question = ${question}`);
  const raised = raisedOf(state, question);
  const whole: Omit<C.HeldQuestion, "seen"> = {
    id: question,
    words: raised?.isWordless ? WORDS_REMOVED : (raised?.words ?? String(view.fields.title)),
    drafted: held.drafted,
    state: stateAs(view.state),
    at: held.at,
    origin: originOf(state, ctx, question, held.origin, asked),
    about: held.about.map((one) => ({
      ...one,
      seen: "entity" in one.subject || heldAndVisible(state.given.record, ctx, one.subject.document).ok,
    })),
    requirement: held.requirement,
    limitedTo: limitedTo(state, question),
    ownMatter: held.ownMatter,
    askedIn: told(state, ctx, asked),
    askedBy: held.askedBy,
    live: basisHeld(basis.live, held.live),
    structure: held.structure,
    withdrawn: held.withdrawn.map(({ leg, ...how }) => ({ leg: legOf(leg.was, leg), ...how })) as never,
    cleared: held.cleared.map(({ leg, ...how }) => ({ leg: legOf(leg.was, leg), ...how })) as never,
    versions,
    namesGone: names.flatMap((row) => (row.gone && row.name !== null ? [row.name] : [])),
    conclusion: concluded === null || on === undefined || on === null ? null : conclusionOn(on, concluded),
    concludedBy: orNull(row?.concluded_by) as C.HeldQuestion["concludedBy"],
    aside: asideOf(state, ctx, question, stateAs(view.state)),
    dividedInto: held.dividedInto,
    waits: waitsOf(state, ctx, question),
    published: publishedOf(state, question, held.reopened),
  };
  return { ...whole, seen: stampOf(state, ctx, whole) };
}

/** The stamp of how a question stands. It leaves out how what a leg names stood, which a purge's daily mark changes
 *  with no act, and whatever `HeldQuestion` says is no part of it. Of the legs and subjects that the call may not see it
 *  has only that a leg is withheld, as the question's page has: otherwise an act on one would show in it. It is made
 *  under a key, so that it tells whoever holds it nothing. */
// canon:343836 — A write over a stale base is never silently applied
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
function stampOf(state: State, ctx: CallContext, question: Omit<C.HeldQuestion, "seen">): C.Seen {
  const key = stampKey(state);
  if (key === null) throw new Error("question-keeping: no key to make a stamp under");
  const { words, state: stands, limitedTo: limited, live, about, versions, conclusion, published } = question;
  const legs = live.legs.filter(({ target, stood }) => targetSeen(state, ctx, target, stood) === "seen");
  const sets = new Set(legs.map(({ ground }) => ground));
  const parts = {
    words,
    state: stands,
    limited,
    live: {
      legs: legs.map(({ stood: _, ...leg }) => leg),
      grounds: live.grounds.filter(({ label }) => sets.has(label)),
      withheld: legs.length < live.legs.length,
    },
    about: about.flatMap(({ subject, seen }) => (seen ? [subject] : [])),
    versions: versions.map(({ name, digest, state: at, hidden, moved }) => ({ name, digest, at, hidden, moved })),
    conclusion,
    published,
  };
  return sha256(`${key}\n${canonicalJson(parts as unknown as JsonValue)}`) as string as C.Seen;
}
