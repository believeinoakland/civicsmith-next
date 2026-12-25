// Starting acquisition: what it registers with the packages below, every op provided, its handle made, and the slots
// that other packages fill afterwards.
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheck,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import type { Acquiring, AcquisitionStart, RegistrationRefused } from "../contract.ts";
import * as again from "./again.ts";
import * as calibrating from "./calibrating.ts";
import { cellsOf, holdsCells } from "./cells.ts";
import { compareCaptures } from "./compare.ts";
import { consumersOf } from "./consumers.ts";
import * as D from "./declare.ts";
import { forgetText } from "./forget.ts";
import { producersOf } from "./items.ts";
import { lookRegistrations } from "./log.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { askPart, cellsInterpreted, keepAsk, partShown, partsShown, resolvesAsk } from "./parts.ts";
import { parsePlace, within } from "./places.ts";
import * as proposing from "./proposing.ts";
import { proposedParts } from "./purpose.ts";
import * as reads from "./reads.ts";
import { open, openText, ownSession, sees, seesPurpose } from "./sight.ts";
import { AcquisitionState, fill } from "./state.ts";
import { ANSWER_CELLS, ASSISTANT_READS, plain } from "./values.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type StartCode = RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startAcquisition(start: AcquisitionStart): Outcome<Acquiring, StartCode, Detail> {
  const state = new AcquisitionState(start);
  const handle: object = state;
  const acquiring = handle as Acquiring;
  const registered = register(state, acquiring);
  if (registered !== null) return refuse("registration_refused", registered);
  const provided = provide(state);
  return provided === null ? accept(acquiring) : refuse(provided);
}

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

function register(state: AcquisitionState, acquiring: Acquiring): Detail | null {
  const { withholding, scheduler, items, record } = state.given;
  const each: readonly (readonly [string, () => Registered])[] = [
    ["kernel-record", () => registerRowKind(record, D.PART_ASK_ID, (id, ctx) => resolvesAsk(state, id, ctx))],
    [
      "intake-withholding",
      () =>
        registerDocumentForgetter(withholding, PACKAGE_NAME, (tx, document, ground, by, hold) => {
          const forgotten = forgetText(acquiring, tx, document, ground, by, hold);
          if (!forgotten.ok) throw new TypeError(`acquisition: a document was not forgotten (${forgotten.code})`);
        }),
    ],
    ...lookRegistrations(state).map((attempt) => ["slice-looks", attempt] as const),
    ...consumersOf(state).map((consumer) => ["kernel-scheduler", () => registerConsumer(scheduler, consumer)] as const),
    ...producersOf(state).map((producer) => ["kernel-notice", () => registerItemProducer(items, producer)] as const),
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code };
  }
  return null;
}

/** A guard of an act: the code it refuses with, and whether the call, and the thing acted on, pass. */
type Guards<C extends string> = readonly (readonly [C, (ctx: CallContext, on: string) => boolean])[];

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: AcquisitionState): Exclude<StartCode, RegistrationRefused> | null {
  const refusals: Exclude<StartCode, RegistrationRefused>[] = [];
  const itemsOf = (on: string): OffendingItems => (on === "" ? {} : { items: [on as Id<string>] });
  const refusedBy = <C extends string>(guards: Guards<C>, ctx: CallContext, on: string): C | null =>
    guards.find(([, holdsFor]) => !holdsFor(ctx, on))?.[0] ?? null;

  /** Provides an op whose guards are asked before it runs; one that acts on a thing is asked them of that thing by
   *  whoever wants to know what the act needs. */
  const op = <A, T extends JsonValue, C extends string, N extends Nature>(
    given: Op<A, T, C, N>,
    guards: Guards<C>,
    on: ((args: A) => string) | null,
    run: (ctx: CallContext, args: A) => Promise<Outcome<unknown, string, object>> | Outcome<unknown, string, object>,
  ): void => {
    const standing: StandingCheck<C> | null =
      on === null
        ? null
        : async (ctx, id) => {
            const code = refusedBy(guards, ctx, id);
            return code === null ? [] : [{ code, ...itemsOf(id) }];
          };
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) => {
        const thing = on === null ? "" : on(args);
        const refused = refusedBy(guards, ctx, thing);
        if (refused !== null) return refuse(refused, itemsOf(thing)) as Outcome<T, C, OffendingItems>;
        const answer = await run(ctx, args);
        if (given.description.nature === "authored" && answer.ok) await state.arm();
        return answer as Outcome<T, C, OffendingItems>;
      },
      null,
      standing,
    );
    if (!provided.ok) refusals.push(provided.code);
  };

  const SESSION: readonly ["not_a_session", (ctx: CallContext) => boolean] = ["not_a_session", ownSession];
  const CONTRIBUTING: Guards<NotASession | CapabilityMissing> = [
    SESSION,
    ["capability_missing", (ctx) => state.given.contribute(ctx)],
  ];
  const SEEN = ["document_unknown", (ctx: CallContext, document: string) => sees(state, ctx, document)] as const;
  const onDocument = ({ document }: { readonly document: string }): string => document;

  // ---- where a text stands, and the text ----

  op(D.textOf, [], null, (ctx, args) => reads.textOf(state, ctx, args));
  op(D.unreadOf, [], null, (ctx, args) => reads.unreadOf(state, ctx, args));
  op(D.picturesOf, [], null, (ctx, args) => reads.picturesOf(state, ctx, args));
  op(D.pictureTriesOf, [], null, (ctx, args) => reads.pictureTriesOf(state, ctx, args));
  op(D.pagesOf, [], null, (ctx, args) => reads.pagesOf(state, ctx, args));
  op(D.readingsOf, [], null, (ctx, args) => reads.readingsOf(state, ctx, args));
  op(D.readText, [], null, (ctx, args) => reads.readText(state, ctx, args));
  op(D.linesOf, [], null, (ctx, args) => reads.linesOf(state, ctx, args));
  op(D.besideText, [], null, (ctx, args) => reads.besideText(state, ctx, args));
  op(D.contentOf, [], null, (ctx, args) => reads.contentOf(state, ctx, args));
  op(D.documentsNaming, [], null, (ctx, args) => reads.documentsNaming(state, ctx, args));

  // ---- interpreting ----

  op(D.interpretedParts, [], null, (ctx, { document, after, limit }) => {
    const opened = open(state, ctx, document);
    if (opened.ok) return partsShown(state, ctx, document, after, limit);
    return opened.code === "nothing_captured" ? accept({ items: [], next: null }) : opened;
  });

  /** The document and the part of it an act names, held to the document, or why not. */
  const partIn = (ctx: CallContext, document: string, part: JsonValue) => {
    const opened = openText(state, ctx, document);
    if (!opened.ok) return opened;
    const place = parsePlace(part);
    if (!place.ok) return place;
    const { facts } = opened.value.reading;
    const held = facts === null ? place : within(place.value, facts);
    return held.ok ? accept({ ...opened.value, place: held.value }) : held;
  };

  // canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
  op(D.openPart, [SESSION, SEEN], onDocument, (ctx, { document, part }) => {
    const found = partIn(ctx, document, part);
    if (!found.ok) return found;
    // Written as acquisition's own, since who opened a part is kept nowhere.
    // canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
    state.write(null, (tx) => askPart(state, tx, found.value.document, found.value.place, false, false));
    return accept(plain(partShown(state, ctx, document, found.value.place)));
  });
  op(D.interpretPart, [...CONTRIBUTING, SEEN], onDocument, (ctx, { document, part, for: purpose }) => {
    const found = partIn(ctx, document, part);
    if (!found.ok) return found;
    if ((purpose.question === null && purpose.project === null) || !seesPurpose(state, ctx, purpose))
      return refuse("purpose_unknown");
    const { place, document: id } = found.value;
    state.write(ctx.caller, (tx) => keepAsk(state, tx, ctx.caller, id, place, purpose, null));
    return accept(plain(partShown(state, ctx, document, place)));
  });
  op(D.proposedParts, [SESSION], null, (ctx, args) => proposedParts(state, ctx, args));
  op(D.cellsIn, [], null, async (ctx, { document, part, fromRow }) => {
    const found = partIn(ctx, document, part);
    if (!found.ok) return found;
    const { place, reading, row } = found.value;
    if (!holdsCells(place)) return refuse("not_cells");
    if (!cellsInterpreted(state, document, place)) return refuse("part_not_interpreted");
    const read = await cellsOf(state, ctx, row, reading, place);
    if (!read.ok) return read;
    return accept(cellPage(read.value, fromRow, ctx));
  });

  // ---- reading again ----

  op(D.rereadCost, [SESSION], null, (ctx, args) => again.rereadCost(state, ctx, args));
  op(D.readAgain, CONTRIBUTING, null, (ctx, args) => again.readAgain(state, ctx, args));
  op(D.transcriptionCost, [SESSION] as never, null, (ctx, args) => again.transcriptionCost(state, ctx, args));
  op(D.transcribePages, [...CONTRIBUTING, SEEN] as never, onDocument, (ctx, args) =>
    again.transcribePages(state, ctx, args),
  );

  // ---- readings apart from its own ----

  const onProposal = ({ proposal }: { readonly proposal: string }): string => proposal;
  const OPEN = [
    "proposal_unknown",
    (ctx: CallContext, proposal: string) => proposing.openRow(state, ctx, proposal) !== null,
  ] as const;
  op(D.askForReading, [...CONTRIBUTING, SEEN] as never, onDocument, (ctx, args) =>
    proposing.askForReading(state, ctx, args),
  );
  op(D.proposeReading, [], null, (ctx, args) => proposing.proposeReading(state, ctx, args));
  op(D.openReadingProposals, [], null, (ctx, args) => proposing.openReadingProposals(state, ctx, args));
  op(D.acceptReading, [...CONTRIBUTING, OPEN], onProposal, (ctx, args) => proposing.acceptReading(state, ctx, args));
  op(D.declineReading, [...CONTRIBUTING, OPEN], onProposal, (ctx, args) => proposing.declineReading(state, ctx, args));
  op(D.stateReading, [...CONTRIBUTING, SEEN], onDocument, (ctx, args) => proposing.stateReading(state, ctx, args));
  op(
    D.withdrawStated,
    [SESSION, ["stated_unknown", (ctx, stated) => proposing.ownStated(state, ctx, stated) !== null]],
    ({ stated }) => stated,
    (ctx, args) => proposing.withdrawStated(state, ctx, args),
  );
  op(D.statedReadings, [], null, (ctx, args) => proposing.statedReadings(state, ctx, args));

  op(D.compareCaptures, [], null, (ctx, args) => compareCaptures(state, ctx, args));

  // ---- how faithful an engine is ----

  op(D.calibrations, [SESSION], null, (ctx, args) => calibrating.calibrations(state, args, ctx));
  // canon:8arjxb — The capability needed for the provenance and calibration acts
  op(D.recordCalibration, CONTRIBUTING, null, (ctx, args) => calibrating.recordCalibration(state, ctx, args));
  op(D.measureEngine, CONTRIBUTING, null, (ctx, args) => calibrating.measureEngine(state, ctx, args));
  op(D.signalEngine, CONTRIBUTING, null, (ctx, args) => calibrating.signalEngine(state, ctx, args));
  op(D.restingOnWorse, [SESSION], null, (ctx, args) => calibrating.restingOnWorse(state, ctx, args));
  return refusals[0] ?? null;
}

/** As many whole rows of cells as one answer holds, a first one longer than that included, with the row to read on
 *  from. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
function cellPage(cells: readonly C.CellShown[], fromRow: number | null, ctx: CallContext) {
  const isAssistant = ctx.class === "assistant";
  const most = isAssistant ? ASSISTANT_READS.cells : ANSWER_CELLS;
  let left = isAssistant ? ASSISTANT_READS.characters : Number.POSITIVE_INFINITY;
  const rest = cells.filter(({ row }) => fromRow === null || row >= fromRow);
  const given: C.CellShown[] = [];
  for (let at = 0; at < rest.length; ) {
    const row = rest[at]?.row;
    let end = at;
    while (rest[end]?.row === row) end++;
    const of = rest.slice(at, end);
    left -= of.reduce((n, { text, formula }) => n + (text?.length ?? 0) + (formula?.length ?? 0), 0);
    if (given.length > 0 && (given.length + of.length > most || left < 0))
      return { cells: given, nextRow: row ?? null };
    given.push(...of);
    at = end;
  }
  return { cells: given, nextRow: null };
}

// ---- the slots ----

export const registerTextIndex: typeof C.registerTextIndex = (acquiring, index) =>
  fill(acquiring, "index", index, "text_index_registered");
export const registerReadingListener: typeof C.registerReadingListener = (acquiring, listener) =>
  fill(acquiring, "listener", listener, "reading_listener_registered");
export const registerTranscriber: typeof C.registerTranscriber = (acquiring, transcriber) =>
  fill(acquiring, "transcriber", transcriber, "transcriber_registered");
export const registerPurposeWords: typeof C.registerPurposeWords = (acquiring, reader) =>
  fill(acquiring, "purposeWords", reader, "purpose_words_registered");
export const registerRegisterFiles: typeof C.registerRegisterFiles = (acquiring, holds) =>
  fill(acquiring, "registers", holds, "register_files_registered");
export const registerWorkOrder: typeof C.registerWorkOrder = (acquiring, order) =>
  fill(acquiring, "order", order, "work_order_registered");
