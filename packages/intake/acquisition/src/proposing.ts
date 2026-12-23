// Readings apart from a document's own: what a machine or a member proposes, held until a member decides; and what
// members state. Each is held to the document's words as it comes in.
import type { Extent } from "@civicsmith/found-passages";
import { appendStep, type Cap, derivationCap } from "@civicsmith/found-text-chain";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  judgeUptake,
  newProposalId,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type {
  AcquisitionPage,
  ContentRefused,
  NameGrade,
  NameStated,
  NamesRefused,
  PartsToInterpret,
  PlaceFinding,
  PlaceRefused,
  ReadingContent,
  ReadingProposal,
  ReadingProposed,
  ReadingTaken,
  ReadingUptake,
  StatedReading,
  StatedWithdrawn,
} from "../contract.ts";
import { liveFor } from "./calibrating.ts";
import { capAt, quotesAt, wordsAt } from "./cited.ts";
import type * as D from "./declare.ts";
import { READING_WORK } from "./declare.ts";
import { keepNames } from "./naming.ts";
import { accept, refuse } from "./outcome.ts";
import { keepAsk, partShown } from "./parts.ts";
import { parsePlace, within } from "./places.ts";
import type { ReadingRow } from "./rows.ts";
import { inUse, open, openText, sees, seesPurpose } from "./sight.ts";
import { type AcquisitionState, runIn } from "./state.ts";
import { type HoldsKept, statedOf } from "./stated-rows.ts";
import { ASKER, PROPOSAL, STATED } from "./tables.ts";
import {
  CLEANED_MAX,
  FIELD_MAX,
  json,
  jsonOrNull,
  NAMES_MAX,
  PARTS_MAX,
  pageOf,
  plain,
  position,
  readPosition,
  roomFor,
  said,
  TABLE_CELLS_MAX,
  textOrNull,
  written,
  writtenOrNull,
} from "./values.ts";

type Judged<T, C extends string> = Outcome<T, C, Partial<PlaceFinding> & { readonly n?: number }>;

// ---- held to the document's words ----

const placed = (reading: ReadingRow, value: JsonValue): Outcome<Extent, PlaceRefused, PlaceFinding> => {
  const place = parsePlace(value);
  if (!place.ok) return place;
  return reading.facts === null ? place : within(place.value, reading.facts);
};

/** What each name earns: `B` where the document's words hold an identifier, `C` for a name alone. */
// canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
const gradeOf = ({ key }: NameStated): NameGrade => (key === null ? "C" : "B");

/** Names as they were judged: what each earns, and whether a machine read any of the words it is quoted in. */
interface NamesJudged {
  readonly grades: readonly NameGrade[];
  readonly machineRead: readonly boolean[];
}

/** Judges names proposed or stated against the document's words, letter for letter. */
// canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
function judgeNames(
  state: AcquisitionState,
  reading: ReadingRow,
  names: readonly NameStated[],
): Judged<NamesJudged, NamesRefused | PlaceRefused> {
  if (names.length === 0 || names.length > NAMES_MAX) return refuse("names_malformed");
  if (names.some((name) => "grade" in name)) return refuse("grade_offered");
  const quotes: { readonly place: Extent; readonly quote: string }[] = [];
  for (const [n, { kind, key, label, quote, place }] of names.entries()) {
    const texts = [kind, quote, ...(key === null ? [] : [key]), ...(label === null ? [] : [label])];
    if ((key === null && label === null) || !texts.every((text) => said(text))) return refuse("names_malformed", { n });
    const at = placed(reading, place);
    if (!at.ok) return at;
    quotes.push({ place: at.value, quote });
  }
  const found = quotesAt(state, reading, quotes);
  const machineRead: boolean[] = [];
  for (const [n, { key, quote }] of names.entries()) {
    const there = found[n] ?? false;
    if (there === false) return refuse("quote_not_there", { n });
    if (key !== null && !quote.includes(key)) return refuse("key_not_in_quote", { n });
    machineRead.push(there.machineRead);
  }
  return accept({ grades: names.map(gradeOf), machineRead });
}

/** The first cell of a table that overlaps another or stands outside it, or whose text is not the page's own. */
function cellAmiss(
  table: Extract<ReadingContent, { of: "table" }>,
  words: ReadonlyMap<string, unknown>,
): readonly [number, ContentRefused] | null {
  const taken = new Set<string>();
  for (const [n, { row, column, rows, columns, text }] of table.cells.entries()) {
    const figures = [row, column, rows, columns];
    if (!figures.every((one) => Number.isSafeInteger(one) && one >= 1)) return [n, "table_malformed"];
    if (row + rows - 1 > table.rows || column + columns - 1 > table.columns) return [n, "table_malformed"];
    for (let r = row; r < row + rows; r++)
      for (let c = column; c < column + columns; c++) {
        if (taken.has(`${r}:${c}`)) return [n, "table_malformed"];
        taken.add(`${r}:${c}`);
      }
    if (text !== "" && !words.has(text)) return [n, "quote_not_there"];
  }
  return null;
}

interface Content extends NamesJudged {
  readonly place: Extent | null;
}

/** Judges what a proposal holds. */
function judgeContent(
  state: AcquisitionState,
  reading: ReadingRow,
  proposal: ReadingProposal,
): Judged<Content, ContentRefused | PlaceRefused> {
  const { proposes, machine } = proposal;
  const unnamed: NamesJudged = { grades: [], machineRead: [] };
  if (proposes.of === "names") {
    const judged = judgeNames(state, reading, proposes.names);
    return judged.ok ? accept({ ...judged.value, place: null }) : judged;
  }
  if (proposes.of === "parts") {
    const { parts, for: purpose } = proposes;
    if (parts.length === 0 || parts.length > PARTS_MAX || (purpose.question === null && purpose.project === null))
      return refuse("parts_malformed");
    for (const [n, { part, quote }] of parts.entries()) {
      const at = placed(reading, part);
      if (!at.ok) return at;
      if (!said(quote) || wordsAt(state, reading, at.value, [quote])?.has(quote) !== true)
        return refuse("quote_not_there", { n });
    }
    return accept({ ...unnamed, place: null });
  }
  const at = placed(reading, proposes.place);
  if (!at.ok) return at;
  if (proposes.of === "cleaned")
    return said(proposes.text, CLEANED_MAX) ? accept({ ...unnamed, place: at.value }) : refuse("cleaned_malformed");
  // canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
  if (machine !== null && liveFor(state, machine.function, machine.version) === null)
    return refuse("table_engine_unmeasured");
  if (proposes.cells.length === 0 || proposes.cells.length > TABLE_CELLS_MAX) return refuse("table_malformed");
  const texts = proposes.cells.map(({ text }) => text).filter((text) => text !== "");
  const amiss = cellAmiss(proposes, wordsAt(state, reading, at.value, texts) ?? new Map());
  return amiss === null ? accept({ ...unnamed, place: at.value }) : refuse(amiss[1], { n: amiss[0] });
}

/** The cap of what a program made of a place: its step after the document's own chain, never above the document's. */
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
function capOf(
  state: AcquisitionState,
  reading: ReadingRow,
  { machine }: ReadingProposal,
  place: Extent | null,
): Cap | null {
  const own =
    place === null ? (reading.chain === null ? null : derivationCap(reading.chain)) : capAt(state, reading, place);
  if (machine === null || reading.chain === null) return own;
  const letter = liveFor(state, machine.function, machine.version)?.letter ?? null;
  // A letter stronger than the text it was made from is no stronger for that.
  const cap = letter !== null && own?.letter !== null && own !== null && letter < own.letter ? own.letter : letter;
  const made = appendStep(reading.chain, {
    step: "ai",
    engine: machine.function,
    version: machine.version,
    cap: own?.letter === null || own === null ? null : cap,
    ...(cap === null ? {} : { calibration: liveFor(state, machine.function, machine.version)?.calibration ?? null }),
  });
  return made.ok ? derivationCap(made.chain) : { letter: null, undetermined: "unmeasured_step", step: "ai" };
}

// ---- proposing ----

const purposeOf = ({ proposes }: ReadingProposal): PartsToInterpret["for"] | null =>
  proposes.of === "parts" ? proposes.for : null;

/** Whether a proposal names the program that read the document as its caller must: the assistant always, and a member's
 *  own never. */
const isMisstated = (ctx: CallContext, { machine }: ReadingProposal): boolean =>
  ctx.class === "assistant"
    ? machine === null || !said(machine.function, FIELD_MAX) || !said(machine.version, FIELD_MAX)
    : machine !== null;

export function proposeReading(
  state: AcquisitionState,
  ctx: CallContext,
  { request, proposal }: D.ArgsOf<typeof D.proposeReading>,
) {
  const opened = openText(state, ctx, proposal.document);
  if (!opened.ok) return opened;
  if (isMisstated(ctx, proposal)) return refuse("program_misstated");
  const purpose = purposeOf(proposal);
  if (purpose !== null && !seesPurpose(state, ctx, purpose)) return refuse("purpose_unknown");
  const { reading } = opened.value;
  const judged = judgeContent(state, reading, proposal);
  if (!judged.ok) return judged;
  const { grades, place } = judged.value;
  const cap = proposal.proposes.of === "parts" ? null : capOf(state, reading, proposal, place);
  const id = newProposalId(state.given.work);
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (proposal, document, request, member, machine, content, question, project, grades, cap, at) VALUES (${id}, ${opened.value.document}, ${request}, ${ctx.class === "assistant" ? null : ctx.caller}, ${ctx.class === "assistant" ? 1 : 0}, ${written(proposal)}, ${purpose?.question ?? null}, ${purpose?.project ?? null}, ${written(grades)}, ${writtenOrNull(cap)}, ${state.instant()})`,
    ),
  );
  return accept({ proposal: id, grades });
}

export async function askForReading(
  state: AcquisitionState,
  ctx: CallContext,
  asked: D.ArgsOf<typeof D.askForReading>,
): Promise<Outcome<{ readonly request: WorkRequestId }, string, OffendingItems & Partial<PlaceFinding>>> {
  const opened = openText(state, ctx, asked.document);
  if (!opened.ok) return opened;
  if (asked.part !== null) {
    const at = placed(opened.value.reading, asked.part);
    if (!at.ok) return at;
  }
  const purpose = asked.for;
  if (purpose === null ? asked.seeks === "parts" : !seesPurpose(state, ctx, purpose)) return refuse("purpose_unknown");
  if (asked.seeks === "parts" && purpose?.question === null && purpose.project === null)
    return refuse("purpose_unknown");
  const { document } = opened.value;
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  const answer = await askForWork(state.given.work, ctx, READING_WORK, asked, document);
  if (!answer.ok) return refuse(answer.code as string);
  const { request } = answer.value;
  state.write(ctx.caller, (tx) =>
    runIn(tx, sql`INSERT INTO ${ASKER} (request, document, member) VALUES (${request}, ${document}, ${ctx.caller})`),
  );
  return accept({ request });
}

const purposeIn = (row: Row) => ({
  question: textOrNull<Id<string>>(row.question),
  project: textOrNull<Id<string>>(row.project),
});

/** A proposal's row where it waits to be decided and the call may see everything it names. */
export function openRow(state: AcquisitionState, ctx: CallContext, proposal: string): Row | null {
  const row = state.row(sql`SELECT * FROM ${PROPOSAL} WHERE proposal = ${proposal} AND decided IS NULL`);
  return row !== null && sees(state, ctx, String(row.document)) && seesPurpose(state, ctx, purposeIn(row)) ? row : null;
}

// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function proposed(state: AcquisitionState, ctx: CallContext, row: Row): ReadingProposed | null {
  const document = String(row.document) as Id<string>;
  if (!sees(state, ctx, document) || !inUse(state, ctx, document) || !seesPurpose(state, ctx, purposeIn(row)))
    return null;
  const machine = Number(row.machine) === 1;
  return {
    id: String(row.proposal) as WorkProposalId,
    request: isAskers(state, ctx, row.request) ? textOrNull<WorkRequestId>(row.request) : null,
    proposal: json<ReadingProposal>(row.content),
    by: machine ? null : (String(row.member) as Actor),
    machine,
    at: String(row.at) as Instant,
    grades: json(row.grades),
    cap: jsonOrNull<AsData<Cap>>(row.cap),
  };
}

const isAskers = (state: AcquisitionState, ctx: CallContext, request: unknown): boolean =>
  request !== null &&
  state.row(sql`SELECT 1 AS held FROM ${ASKER} WHERE request = ${String(request)} AND member = ${ctx.caller}`) !== null;

export function openReadingProposals(
  state: AcquisitionState,
  ctx: CallContext,
  { request, document, after, limit }: D.ArgsOf<typeof D.openReadingProposals>,
): Outcome<AcquisitionPage<ReadingProposed>, "document_unknown" | "position_malformed"> {
  if (document !== null && !sees(state, ctx, document)) return refuse("document_unknown");
  const last = after === null ? null : state.row(sql`SELECT proposal_no FROM ${PROPOSAL} WHERE proposal = ${after}`);
  if (after !== null && last === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE decided IS NULL AND (${request} IS NULL OR request = ${request}) AND (${document} IS NULL OR document = ${document}) AND proposal_no < ${last === null ? Number.MAX_SAFE_INTEGER : Number(last.proposal_no)} ORDER BY proposal_no DESC`,
  );
  return accept(
    plain(
      pageOf(
        rows,
        roomFor(ctx, limit),
        // A request is told to who made it, so asking by one that is somebody else's finds nothing.
        (row) => (request !== null && !isAskers(state, ctx, request) ? null : proposed(state, ctx, row)),
        (row) => String(row.proposal),
      ),
    ),
  );
}

// ---- deciding ----

/** Notes how a proposal was decided, unless another act decided it first. */
function decide(
  state: AcquisitionState,
  tx: Transaction,
  ctx: CallContext,
  proposal: string,
  how: string,
  reason: string | null,
): boolean {
  return (
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET decided = ${how}, decided_by = ${ctx.caller}, decided_at = ${state.instant()}, decided_reason = ${reason} WHERE proposal = ${proposal} AND decided IS NULL RETURNING proposal_no`,
    ).length > 0
  );
}

/** Keeps a stated reading, its names to be found and, where they are, to be resolved; and answers its id. */
function keepStated(
  state: AcquisitionState,
  tx: Transaction,
  member: Actor,
  document: string,
  holds: HoldsKept,
  from: StatedReading["from"],
  justification: string | null,
  machineRead: readonly boolean[],
): string {
  const stated = state.drawn("stated");
  runIn(
    tx,
    sql`INSERT INTO ${STATED} (stated, document, member, at, holds, taken_from, justification, due) VALUES (${stated}, ${document}, ${member}, ${state.instant()}, ${written(holds)}, ${writtenOrNull(from)}, ${justification}, ${holds.of === "names" ? state.now() : null})`,
  );
  if (holds.of === "names")
    keepNames(
      tx,
      document,
      stated,
      true,
      holds.names.map(({ kind, key, label, facts, place }, n) => ({
        kind,
        key,
        label,
        facts,
        places: [place as unknown as AsData<Extent>],
        // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
        machineRead: machineRead[n] ?? false,
      })),
    );
  return stated;
}

const statedShown = (state: AcquisitionState, ctx: CallContext, stated: string): StatedReading => {
  const row = state.row(sql`SELECT * FROM ${STATED} WHERE stated = ${stated}`);
  if (row === null) throw new Error("a stated reading just kept has no row");
  return statedOf(state, ctx, row);
};

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function acceptReading(
  state: AcquisitionState,
  ctx: CallContext,
  { proposal, taken }: D.ArgsOf<typeof D.acceptReading>,
): Outcome<ReadingTaken, string, OffendingItems & Partial<PlaceFinding>> {
  const row = openRow(state, ctx, proposal);
  if (row === null) return refuse("proposal_unknown");
  const uptake = judgeUptake(READING_WORK, taken);
  if (!uptake.ok) return refuse(uptake.code as string);
  const held = json<ReadingProposal>(row.content);
  const document = String(row.document);
  const content = "content" in taken ? taken.content : held;
  // What is taken up is of the document it was proposed of, and is the member's own where they wrote or edited it.
  if (content.document !== document) return refuse("arguments_malformed");
  const opened = openText(state, ctx, document);
  if (!opened.ok) return refuse(opened.code === "document_unknown" ? "proposal_unknown" : opened.code);
  const { reading } = opened.value;
  const isAsProposed = taken.uptake === "as_proposed";
  const judgedAs = { ...content, machine: isAsProposed ? held.machine : null };
  const purpose = purposeOf(content);
  if (purpose !== null && !seesPurpose(state, ctx, purpose)) return refuse("purpose_unknown");
  const judged = judgeContent(state, reading, judgedAs);
  if (!judged.ok) return judged;
  const how: ReadingUptake = taken.uptake;
  const { proposes } = content;
  if (proposes.of === "parts") {
    const places = proposes.parts.map(({ part }) => part as unknown as Extent);
    const did = state.write(ctx.caller, (tx) => {
      if (!decide(state, tx, ctx, proposal, how, null)) return false;
      for (const place of places)
        keepAsk(state, tx, ctx.caller, opened.value.document, place, proposes.for, { proposal, uptake: how });
      return true;
    });
    return did
      ? accept({ taken: "parts", parts: places.map((place) => partShown(state, ctx, document, place)) })
      : refuse("proposal_unknown");
  }
  const { machine } = held;
  // What a member wrote or edited rests on their word; what they took as a machine proposed it, on the text.
  const onText = isAsProposed && machine !== null;
  const holds: HoldsKept =
    proposes.of === "names"
      ? {
          of: "names",
          names: proposes.names.map((name) => ({
            ...name,
            stands: onText ? { on: "text", grade: gradeOf(name) } : { on: "member" },
          })),
        }
      : {
          ...proposes,
          stands: onText ? { on: "text", cap: capOf(state, reading, held, judged.value.place) } : { on: "member" },
        };
  const stated = state.write(ctx.caller, (tx) =>
    decide(state, tx, ctx, proposal, how, null)
      ? keepStated(
          state,
          tx,
          ctx.caller,
          document,
          holds,
          { proposal, uptake: how, machine },
          null,
          judged.value.machineRead,
        )
      : null,
  );
  return stated === null
    ? refuse("proposal_unknown")
    : accept({ taken: "stated", reading: statedShown(state, ctx, stated) });
}

export function declineReading(
  state: AcquisitionState,
  ctx: CallContext,
  { proposal, reason }: D.ArgsOf<typeof D.declineReading>,
) {
  if (openRow(state, ctx, proposal) === null) return refuse("proposal_unknown");
  const at = state.instant();
  const did = state.write(ctx.caller, (tx) => decide(state, tx, ctx, proposal, "set_aside", reason));
  return did ? accept({ proposal, by: ctx.caller, at, reason }) : refuse("proposal_unknown");
}

// ---- what members state ----

// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
export function stateReading(
  state: AcquisitionState,
  ctx: CallContext,
  { document, names, justification }: D.ArgsOf<typeof D.stateReading>,
): Outcome<StatedReading, string, OffendingItems & Partial<PlaceFinding>> {
  const opened = openText(state, ctx, document);
  if (!opened.ok) return opened;
  if (!said(justification)) return refuse("words_malformed");
  const judged = judgeNames(state, opened.value.reading, names);
  if (!judged.ok) return judged;
  const holds: HoldsKept = { of: "names", names: names.map((name) => ({ ...name, stands: { on: "member" } })) };
  const stated = state.write(ctx.caller, (tx) =>
    keepStated(state, tx, ctx.caller, opened.value.document, holds, null, justification, judged.value.machineRead),
  );
  return accept(statedShown(state, ctx, stated));
}

/** A stated reading of the caller's own that stands, or `null`. */
export const ownStated = (state: AcquisitionState, ctx: CallContext, stated: string): Row | null =>
  state.row(sql`SELECT * FROM ${STATED} WHERE stated = ${stated} AND member = ${ctx.caller} AND withdrawn_at IS NULL`);

export function withdrawStated(
  state: AcquisitionState,
  ctx: CallContext,
  { stated, reason }: D.ArgsOf<typeof D.withdrawStated>,
): Outcome<StatedWithdrawn, "stated_unknown" | "words_malformed"> {
  const row = ownStated(state, ctx, stated);
  if (row === null || !sees(state, ctx, String(row.document))) return refuse("stated_unknown");
  if (!said(reason)) return refuse("words_malformed");
  state.write(ctx.caller, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${STATED} SET withdrawn_at = ${state.instant()}, withdrawn_reason = ${reason}, due = NULL WHERE stated = ${stated}`,
    );
    keepNames(tx, String(row.document), stated, true, []);
  });
  // It is theirs to withdraw whatever became of the document, and one out of use says nothing of its words.
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  const shown = statedShown(state, ctx, stated);
  return accept(inUse(state, ctx, String(row.document) as Id<string>) ? shown : { ...shown, holds: null });
}

export function statedReadings(
  state: AcquisitionState,
  ctx: CallContext,
  { document, after, limit }: D.ArgsOf<typeof D.statedReadings>,
): Outcome<
  AcquisitionPage<StatedReading>,
  "document_unknown" | "document_not_in_use" | "position_malformed",
  OffendingItems
> {
  const opened = open(state, ctx, document);
  if (!opened.ok)
    return opened.code === "nothing_captured"
      ? accept({ items: [], next: null })
      : refuse(opened.code, opened.items === undefined ? {} : { items: opened.items });
  const from = after === null ? [Number.MAX_SAFE_INTEGER] : readPosition(after, "stated", 1);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${STATED} WHERE document = ${document} AND stated_no < ${from[0] ?? 0} ORDER BY stated_no DESC`,
  );
  return accept(
    pageOf(
      rows,
      roomFor(ctx, limit),
      (row) => statedOf(state, ctx, row),
      (row) => position("stated", Number(row.stated_no)),
    ),
  );
}
