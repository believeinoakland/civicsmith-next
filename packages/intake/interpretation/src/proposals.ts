// What is proposed of a document beyond what its readers found: asked for as work, received and held apart, and decided by
// a member, who takes it up or sets it aside; one set aside may be taken up later.
import { canonicalExtent, extentCovers } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import { ASSISTANT_READS } from "@civicsmith/intake-text";
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import { type CallContext, joinedOf } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  askForWork,
  judgeUptake,
  newProposalId,
  newRequestId,
  type ProposalSetAside,
  type ProposalsAsked,
  type Proposed,
  proposalsTold,
  type SetAside,
  type SettingAside,
  type Uptake,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { placeGiven, typeOf } from "./asking.ts";
import { orNull, rowsOf } from "./found.ts";
import { datumRead, holdsKept, keptAt, nameRead, placesIn, placesRead } from "./kept.ts";
import { READING_FREE_WORDS, READING_WORK } from "./ops.ts";
import { keepPart, type PartKept, partShown } from "./parts.ts";
import {
  capAt,
  dataForm,
  gradeOf,
  gradesOf,
  isPurposed,
  judgeData,
  judgeNames,
  judgeProposed,
  namesForm,
  type Proposes,
  proposalForm,
  textRead,
} from "./proposed.ts";
import { isTold, runIn, type State, seesDocument, seesPurpose, textStands } from "./state.ts";
import { digestAt, isReadingKept, placeHeld, statedShown, writeStated } from "./stated.ts";
import { PROPOSAL, PROPOSAL_TEXT, READING_ASK } from "./tables.ts";
import { accept, must, reasonOf, refuse, shows } from "./values.ts";

type Purpose = C.PartsToInterpret["for"];

// ---- asking for one ----

/** What a request concerns, by which whoever works on it knows over what: the project it is for; or, where its question
 *  and the document are both limited to projects, the first that the caller has joined and that sees both; or else
 *  whichever of the two is limited, the question where neither is. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
function concernedBy(state: State, ctx: CallContext, { document, for: purpose }: C.ReadingWork): Id<string> {
  if (purpose?.project != null) return purpose.project;
  const read = document as Id<string>;
  const question = purpose?.question ?? null;
  if (question === null) return read;
  const { record } = state.given;
  const [ofRead, ofQuestion] = [wholeRestriction(record, read), wholeRestriction(record, question)];
  if (ofRead === null) return question;
  const joined = joinedOf(ctx.sight);
  const both = ofQuestion?.filter((one) => ofRead.includes(one) && joined !== "all" && joined.includes(one)) ?? [];
  return both[0] ?? read;
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(state: State, ctx: CallContext, given: C.ReadingWork) {
  if (ctx.session === null) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const { document, part } = given;
  const text = textStands(state, ctx, document);
  if (!text.ok) return text;
  let work = given;
  if (part !== null) {
    const place = placeGiven(state, ctx, document, part);
    if (!place.ok) return place;
    work = { ...given, part: place.value as unknown as JsonValue };
  }
  const asked = work.part === null ? null : JSON.stringify(work.part);
  if (!isPurposed(work)) return refuse("arguments_malformed");
  if (work.for !== null && !seesPurpose(state, ctx, work.for)) return refuse("purpose_unknown");
  // Kept before anybody has the request, so that what answers it is told to whoever asked though this program ends here.
  // A row whose request nobody has answers for nothing.
  const request = newRequestId(state.given.work);
  state.transact(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${READING_ASK} (request, document, by_actor, part, seeks) VALUES (${request}, ${document}, ${ctx.caller}, ${asked}, ${work.seeks})`,
    );
    return accept(true);
  });
  const taken = await askForWork(state.given.work, ctx, READING_WORK, work, concernedBy(state, ctx, work), request);
  if (!taken.ok) {
    state.transact(ctx, (tx) => {
      runIn(tx, sql`DELETE FROM ${READING_ASK} WHERE request = ${request}`);
      return accept(true);
    });
    const { code } = taken;
    if (code === "kind_not_asked") throw new TypeError("interpretation: its kind of work was not bound");
    return refuse(code);
  }
  // One expunged while the request was handed over took its row here with it.
  if (!seesDocument(state, ctx, document)) return refuse("document_unknown");
  return accept({ request });
}

// ---- receiving one ----

/** The digest of the words that a cleaned text was made of, `null` for anything else. */
const wordsUnder = (state: State, ctx: CallContext, document: string, proposes: Proposes): string | null =>
  proposes.of === "cleaned" ? digestAt(state, ctx, document, placeHeld(proposes.place)) : null;

/** Whether a member asked, by that request, for what is proposed: the same sort of thing, and none of it from outside the
 *  part they named; and nobody has taken up an answer to it yet. */
function isAsked(state: State, request: string | null, document: string, proposes: Proposes): boolean {
  const [row] = state.rows(
    sql`SELECT part FROM ${READING_ASK} WHERE request = ${request} AND document = ${document} AND seeks = ${proposes.of} AND NOT EXISTS (SELECT 1 FROM ${PROPOSAL} WHERE request = ${request} AND stands = 'taken')`,
  );
  if (row === undefined) return false;
  const part = row.part === null ? null : placeHeld(JSON.parse(String(row.part)));
  return part === null || placesIn(proposes).every((place) => place === null || extentCovers(part, place));
}

// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
export function proposeRun(state: State, ctx: CallContext, { request, proposal: given }: Proposed<C.ReadingProposal>) {
  const form = proposalForm(given);
  if (!form.ok) return form;
  const proposal = { ...given, proposes: placesRead(given.proposes) };
  const { document, machine, proposes } = proposal;
  const text = textRead(state, ctx, document);
  if (!text.ok) return text;
  // Whether some words stand at a kept place would tell what does: only what a member asked for is held to them. A place
  // that can't be read is refused as it is judged.
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  if (holdsKept(keptAt(state, ctx)(document), proposes) && !isAsked(state, request, document, proposes))
    return refuse("not_a_session");
  const isMachine = ctx.class === "assistant";
  const isNamed = machine !== null && shows(machine.function) && shows(machine.version);
  if (isMachine ? !isNamed : machine !== null) return refuse("program_misstated");
  const judged = judgeProposed({ state, ctx, document, text: text.value }, proposes, machine);
  if (!judged.ok) return judged;
  const id = newProposalId(state.given.work);
  const { question, project }: Purpose = proposes.of === "parts" ? proposes.for : { question: null, project: null };
  const words = wordsUnder(state, ctx, document, proposes);
  state.transact(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (proposal, document, request, of, for_question, for_project, by_actor, is_machine, at, words, stands) VALUES (${id}, ${document}, ${request}, ${proposes.of}, ${question}, ${project}, ${ctx.caller}, ${isMachine ? 1 : 0}, ${state.instant()}, ${words}, 'open')`,
    );
    for (const [part, held] of rowsOf(JSON.stringify(proposal)).entries())
      runIn(
        tx,
        sql`INSERT INTO ${PROPOSAL_TEXT} (proposal, document, part, text) VALUES (${id}, ${document}, ${part}, ${held})`,
      );
    return accept(true);
  });
  return accept({ proposal: id, grades: gradesOf(proposes) });
}

// ---- what is held ----

/** What was proposed, as it was kept; `null` for one whose words went for good. */
export function sentOf(state: State, proposal: string): C.ReadingProposal | null {
  const parts = state.rows(sql`SELECT text FROM ${PROPOSAL_TEXT} WHERE proposal = ${proposal} ORDER BY part`);
  return parts.length === 0 ? null : JSON.parse(parts.map(({ text }) => String(text)).join(""));
}
/** How a proposal was taken up, `null` while none did. What a member wrote in its place is in their stated reading. */
export const takenAs = ({ stands, uptake }: Row): Uptake<JsonValue> | null =>
  stands !== "taken" ? null : uptake === "as_proposed" ? { uptake } : { uptake: "own_words", content: null };
/** What tells each proposal of one answer to a call that sees all it names: with why it was set aside as the call may be
 *  told it, or `null` where a machine's words, which are what it proposes, rest on what the call may not see. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function toldTo(state: State, ctx: CallContext) {
  const told = proposalsTold(state.given.work, ctx, READING_FREE_WORDS);
  return (row: Row): { readonly sent: C.ReadingProposal; readonly aside?: SetAside } | null => {
    const sent = sentOf(state, String(row.proposal));
    if (sent === null) return null;
    const made = { by: String(row.by_actor), machine: Number(row.is_machine) === 1, at: String(row.at) as Instant };
    const { aside } = asideOf(row);
    const held = { proposal: sent as unknown as JsonValue, ...(aside && { aside }) };
    const one = told(made, held, takenAs(row));
    return one === null ? null : { sent, ...(one.aside && { aside: one.aside }) };
  };
}
/** Whether the call sees all that a proposal names: its document, and what its parts are for. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
const isSeen = (state: State, ctx: CallContext, row: Row): boolean =>
  seesDocument(state, ctx, String(row.document)) &&
  seesPurpose(state, ctx, { question: orNull(row.for_question), project: orNull(row.for_project) } as Purpose);
/** `request` is the one the call asked by, which tells it nothing that it doesn't know. */
function shownOf(
  state: State,
  ctx: CallContext,
  row: Row,
  { sent: proposal, aside }: NonNullable<ReturnType<ReturnType<typeof toldTo>>>,
  request: string | null,
): C.ReadingProposed {
  const id = String(row.proposal) as WorkProposalId;
  const { document, machine, proposes } = proposal;
  const isMachine = Number(row.is_machine) === 1;
  const place = "place" in proposes ? placeHeld(proposes.place) : null;
  const cap = proposes.of === "parts" ? null : (capAt(state, document, place, machine) as AsData<never>);
  const [asked] = state.rows(
    sql`SELECT 1 AS held FROM ${READING_ASK} WHERE request = ${orNull(row.request)} AND by_actor = ${ctx.caller}`,
  );
  return {
    id,
    request: asked === undefined && request === null ? null : (String(row.request) as WorkRequestId),
    proposal,
    // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
    by: isMachine && row.by_actor !== ctx.caller ? null : (String(row.by_actor) as Actor),
    machine: isMachine,
    at: String(row.at) as Instant,
    grades: gradesOf(proposes),
    cap,
    ...asideOf(row),
    ...(aside && { aside }),
  };
}
/** What became of a proposal that was set aside: who did it, when and why, and who took it up since, where somebody
 *  did. Nothing of any other. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function asideOf(row: Row): Pick<C.ReadingProposed, "aside" | "taken"> {
  const decided = { by: String(row.decided_by) as Actor, at: String(row.decided_at) as Instant };
  if (row.stands === "set_aside") return { aside: { ...decided, reason: orNull(row.reason) } };
  if (row.aside === null) return {};
  return { aside: JSON.parse(String(row.aside)) as Omit<ProposalSetAside, "proposal">, taken: decided };
}

type Listed = ProposalsAsked & { readonly document: string | null };
const ROWS = 200;
/** The open proposals of a list, or those set aside, that the call may be told of, newest first, from one of them on.
 *  */
function* openAfter(state: State, ctx: CallContext, asked: Listed, from: number): Iterable<Row> {
  const { request, document, aside = false, about = null } = asked;
  // A call that doesn't see all that a proposal is for isn't told of it, by whichever id it asks.
  const isAbout = (row: Row): boolean =>
    about === null || [row.for_question, row.for_project].some((one) => one !== null && about.includes(String(one)));
  for (let last = from; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${PROPOSAL} WHERE iif(${aside ? 1 : 0}, stands = 'set_aside' OR aside IS NOT NULL, stands = 'open') AND n < ${last} AND (${document} IS NULL OR document = ${document}) AND (${request} IS NULL OR request = ${request}) ORDER BY n DESC LIMIT ${ROWS}`,
    );
    for (const row of rows) {
      last = Number(row.n);
      if (isAbout(row) && isSeen(state, ctx, row) && isTold(state, ctx, String(row.document), String(row.at)))
        yield row;
    }
    if (rows.length < ROWS) return;
  }
}
export function openRun(state: State, ctx: CallContext, asked: Listed) {
  const { document, after, limit } = asked;
  if (document !== null && !seesDocument(state, ctx, document)) return refuse("document_unknown");
  const told = toldTo(state, ctx);
  let from = Number.MAX_SAFE_INTEGER;
  if (after !== null) {
    // The position is the last proposal answered, which may have been decided since.
    const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE proposal = ${after}`);
    if (row === undefined || !isSeen(state, ctx, row) || told(row) === null) return refuse("position_malformed");
    from = Number(row.n);
  }
  const isAssistant = ctx.class === "assistant";
  const most = isAssistant ? Math.min(limit, ASSISTANT_READS.items) : limit;
  let left = isAssistant ? ASSISTANT_READS.characters : Number.POSITIVE_INFINITY;
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  const keptIn = keptAt(state, ctx);
  // A run has a credential of its own, so what its caller proposed is the run's.
  const isKept = (row: Row, sent: C.ReadingProposal): boolean => {
    const { document: of, by_actor, words } = row;
    const test = by_actor === ctx.caller ? null : keptIn(String(of));
    if (test === null) return false;
    return isReadingKept(state, ctx, String(of), test, sent.proposes, orNull(words));
  };
  let leftOut: { readonly membersOnly?: true } = {};
  const items: C.ReadingProposed[] = [];
  for (const row of openAfter(state, ctx, asked, from)) {
    const one = told(row);
    if (one === null) continue;
    if (isKept(row, one.sent)) {
      leftOut = { membersOnly: true };
      continue;
    }
    const next = items.at(-1)?.id ?? null;
    if (items.length === most) return accept({ items, next, ...leftOut });
    const shown = shownOf(state, ctx, row, one, asked.request);
    left -= JSON.stringify(shown).length;
    if (items.length > 0 && left < 0) return accept({ items, next, ...leftOut });
    items.push(shown);
  }
  if (items.length === 0 && leftOut.membersOnly) return refuse("not_a_session");
  return accept({ items, next: null, ...leftOut });
}

// ---- deciding one ----

/** A proposal that the call may decide: an open one, or one set aside, which a member may take up still. */
function untakenSeen(state: State, ctx: CallContext, proposal: string) {
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE proposal = ${proposal} AND stands <> 'taken'`);
  const one = row !== undefined && isSeen(state, ctx, row) ? toldTo(state, ctx)(row) : null;
  return row === undefined || one === null ? null : { row, sent: one.sent };
}
type Decided =
  | { readonly stands: "taken"; readonly uptake: C.ReadingUptake }
  | { readonly stands: "set_aside"; readonly reason: string | null };
const decide = (
  tx: Parameters<typeof runIn>[0],
  ctx: CallContext,
  at: Instant,
  proposal: string,
  decided: Decided,
): void => {
  const uptake = decided.stands === "taken" ? decided.uptake : null;
  const reason = decided.stands === "set_aside" ? decided.reason : null;
  // One taken up after it was set aside keeps both.
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET aside = iif(stands = 'set_aside', json_object('by', decided_by, 'at', decided_at, 'reason', reason), NULL), stands = ${decided.stands}, decided_by = ${ctx.caller}, decided_at = ${at}, reason = ${reason}, uptake = ${uptake} WHERE proposal = ${proposal} AND stands <> 'taken'`,
  );
};

/** What is taken up: as proposed, or what the member wrote, which is of the same document, says the same sort of thing,
 *  and claims no program but the one that proposed it. */
function contentTaken(sent: C.ReadingProposal, taken: Acceptance<C.ReadingProposal>["taken"]) {
  if (taken.uptake === "as_proposed") return accept(sent.proposes);
  const form = proposalForm(taken.content);
  if (!form.ok) return form;
  const { document, machine, proposes } = taken.content;
  const isSame = document === sent.document && proposes.of === sent.proposes.of;
  const isOwn = machine === null || canonicalJson(machine) === canonicalJson(sent.machine);
  return isSame && isOwn ? accept(placesRead(proposes)) : refuse("arguments_malformed");
}

type Stood = { readonly on: "member" } | ({ readonly on: "text" } & Record<string, unknown>);
/** What stands behind each thing taken up: the document's words where a machine proposed it and it was left as it was,
 *  else the member's own word. */
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
function standsBehind(
  state: State,
  sent: C.ReadingProposal,
  content: C.ReadingContent,
  uptake: C.ReadingUptake,
): readonly Stood[] {
  const isLeft = (one: unknown, was: unknown): boolean =>
    sent.machine !== null &&
    uptake !== "own_words" &&
    canonicalJson(one as JsonValue) === canonicalJson(was as JsonValue);
  if (content.of === "names") {
    const proposed = sent.proposes.of === "names" ? sent.proposes.names : [];
    return content.names.map((name) =>
      proposed.some((was) => isLeft(name, was)) ? { on: "text", grade: gradeOf(name) } : { on: "member" },
    );
  }
  if (content.of === "data") {
    const proposed = sent.proposes.of === "data" ? sent.proposes.data : [];
    const cap = capAt(state, sent.document, null, sent.machine);
    return content.data.map((said) =>
      proposed.some((was) => isLeft(said, was)) ? { on: "text", cap } : { on: "member" },
    );
  }
  if (!isLeft(content, sent.proposes)) return [{ on: "member" }];
  return [{ on: "text", cap: capAt(state, sent.document, placeHeld(content.place), sent.machine) }];
}

/** Whether the words that a cleaned text was made of still stand where they stood. A member who writes of another place
 *  writes of the words there now. */
function isWordsMoved(state: State, ctx: CallContext, row: Row, sent: C.ReadingProposal, content: Proposes): boolean {
  if (content.of !== "cleaned" || sent.proposes.of !== "cleaned") return false;
  const [was, now] = [placeHeld(sent.proposes.place), placeHeld(content.place)];
  if (canonicalExtent(was) !== canonicalExtent(now)) return false;
  return digestAt(state, ctx, sent.document, now) !== orNull(row.words);
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function acceptRun(state: State, ctx: CallContext, asked: Acceptance<C.ReadingProposal>) {
  if (ctx.session === null) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const { proposal } = asked;
  const untaken = untakenSeen(state, ctx, proposal);
  if (untaken === null) return refuse("proposal_unknown");
  const { row } = untaken;
  // One kept before its places were read as it was proposed is held against what is sent now by the same reading.
  const sent = { ...untaken.sent, proposes: placesRead(untaken.sent.proposes) };
  const { document, machine } = sent;
  const { uptake } = must(judgeUptake(READING_WORK, asked.taken), "taking up a reading, which vouches for nothing");
  const taken = contentTaken(sent, asked.taken);
  if (!taken.ok) return taken;
  const content = taken.value;
  const text = textRead(state, ctx, document);
  if (!text.ok) {
    const { code, ok, ...told } = text;
    return code === "document_unknown" ? refuse("proposal_unknown") : ({ ok, code, ...told } as const);
  }
  const judged = judgeProposed({ state, ctx, document, text: text.value }, content, machine);
  if (!judged.ok) return judged;
  if (isWordsMoved(state, ctx, row, sent, content)) return refuse("quote_not_there");

  if (content.of === "parts") {
    const places = new Map(content.parts.map(({ part }) => [canonicalExtent(placeHeld(part)), placeHeld(part)]));
    const why = { how: "asked", by: ctx.caller, for: content.for, from: { proposal, uptake } } as const;
    const kept: PartKept[] = [];
    state.transact(ctx, (tx) => {
      for (const place of places.values())
        kept.push({ part: keepPart(state, tx, document, place, typeOf(text.value), why), place });
      decide(tx, ctx, state.instant(), proposal, { stands: "taken", uptake });
      return accept(true);
    });
    await arm(state.given.scheduler);
    return accept({ taken: "parts" as const, parts: kept.map((part) => partShown(state, ctx, document, part)) });
  }
  const stands = standsBehind(state, sent, content, uptake);
  const words = wordsUnder(state, ctx, document, content);
  const from = { proposal, uptake, machine };
  let stated = "";
  state.transact(ctx, (tx) => {
    stated = writeStated(state, tx, ctx, { document, content, stands, words, from, justification: null });
    decide(tx, ctx, state.instant(), proposal, { stands: "taken", uptake });
    return accept(true);
  });
  // What is answered is of the document as the act found it, before anything is waited for.
  const reading = statedShown(state, ctx, stated);
  await arm(state.given.scheduler);
  return accept({ taken: "stated" as const, reading });
}

export function declineRun(state: State, ctx: CallContext, { proposal, reason: given }: SettingAside) {
  if (ctx.session === null) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  if (untakenSeen(state, ctx, proposal)?.row.stands !== "open") return refuse("proposal_unknown");
  const judged = given === null ? accept(null) : reasonOf(given);
  if (!judged.ok) return judged;
  const reason = judged.value;
  const at = state.instant();
  state.transact(ctx, (tx) => {
    decide(tx, ctx, at, proposal, { stands: "set_aside", reason });
    return accept(true);
  });
  return accept({ proposal, by: ctx.caller, at, reason });
}

// ---- stating one without a proposal ----

type Stated = { readonly document: string; readonly justification: string } & (
  | { readonly names: readonly C.NameStated[] }
  | { readonly data: readonly C.DataStated[] }
);
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
export async function stateRun(state: State, ctx: CallContext, { document, justification, ...given }: Stated) {
  if (ctx.session === null) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const form = "data" in given ? dataForm(given.data) : namesForm(given.names);
  if (!form.ok) return form;
  const content =
    "data" in given
      ? ({ of: "data", data: given.data.map(datumRead) } as const)
      : ({ of: "names", names: given.names.map(nameRead) } as const);
  const text = textRead(state, ctx, document);
  if (!text.ok) return text;
  const reason = reasonOf(justification);
  if (!reason.ok) return reason;
  const of = { state, ctx, document, text: text.value };
  const judged = content.of === "data" ? judgeData(of, content.data) : judgeNames(of, content.names);
  if (!judged.ok) return judged;
  const stands = (content.of === "data" ? content.data : content.names).map(() => ({ on: "member" }));
  let stated = "";
  state.transact(ctx, (tx) => {
    stated = writeStated(state, tx, ctx, {
      document,
      content,
      stands,
      words: null,
      from: null,
      justification: reason.value,
    });
    return accept(true);
  });
  const reading = statedShown(state, ctx, stated);
  await arm(state.given.scheduler);
  return accept(reading);
}
