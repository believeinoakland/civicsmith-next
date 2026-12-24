// What a call may see and use: a document through the record and file safety, asked anew at each call; and the question
// and the project something was asked for.
import {
  type DocumentNotInUse,
  type DocumentUnknown,
  INFORMATION_ID,
  type NothingCaptured,
  type Purpose,
} from "@civicsmith/intake-capture";
import { type FileUse, type HoldRelease, useOf } from "@civicsmith/intake-file-safety";
import { type HeldDocument, heldDocuments } from "@civicsmith/intake-review";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { NoText } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { type DocumentRow, documentRow, type ReadingRow, readingRow } from "./rows.ts";
import type { AcquisitionState } from "./state.ts";

/** Whether the call is a member's own signed-in session. */
export const ownSession = (ctx: CallContext): boolean => !ctx.away && ctx.class === "interface" && ctx.session !== null;

/** Whether a value could name a document, so that nothing else is asked for. */
const isDocument = (document: string): document is Id<string> => parseId(INFORMATION_ID, document).ok;

/** Whether the call may see a held document. */
export function sees(state: AcquisitionState, ctx: CallContext, document: string): boolean {
  if (!isDocument(document)) return false;
  const held = heldAndVisible(state.given.record, ctx, document);
  return held.ok && held.value.held === "bundle";
}

/** What the record holds of a document, where the call may see it. */
export const heldOf = (state: AcquisitionState, ctx: CallContext, document: string): HeldDocument | null =>
  isDocument(document) ? (heldDocuments(state.given.capturing, ctx, [document])[0] ?? null) : null;

/** How a document's own file stands for use now, whoever asks; `null` where it has none or may not be seen. */
export function usedNow(state: AcquisitionState, ctx: CallContext, document: Id<string>): FileUse | null {
  const use = useOf(state.given.safety, ctx, document, null);
  return use.ok ? use.value : null;
}

/** Whether a document's own file is in use now. */
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
export const inUse = (state: AcquisitionState, ctx: CallContext, document: Id<string>): boolean =>
  usedNow(state, ctx, document)?.use === "released";

/** A document the call may see and use. */
export interface Opened {
  readonly document: Id<string>;
  readonly releases: readonly HoldRelease[];
  readonly row: DocumentRow | null;
}

export type NotOpened = DocumentUnknown | DocumentNotInUse | NothingCaptured;

/** Opens a document for a call: held, seen, captured and in use now, or why not. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function open(
  state: AcquisitionState,
  ctx: CallContext,
  document: string,
): Outcome<Opened, NotOpened, OffendingItems> {
  if (!sees(state, ctx, document)) return refuse("document_unknown");
  const id = document as Id<string>;
  const use = usedNow(state, ctx, id);
  if (use === null) return refuse("nothing_captured");
  if (use.use === "held") return refuse("document_not_in_use", { items: [id] });
  return accept({ document: id, releases: use.releases, row: documentRow(state, document) });
}

/** A document with text to answer from: its reading as it stands, one that is landing for the first time included. */
export interface WithText extends Opened {
  readonly row: DocumentRow;
  readonly reading: ReadingRow;
}

export function openText(
  state: AcquisitionState,
  ctx: CallContext,
  document: string,
): Outcome<WithText, DocumentUnknown | DocumentNotInUse | NoText, OffendingItems> {
  const opened = open(state, ctx, document);
  if (!opened.ok) return opened;
  const read = textHeld(state, opened.value.row);
  return read.ok ? accept({ ...opened.value, ...read.value }) : read;
}

/** The reading a document's text is, whoever asks and whether or not it is in use. */
export function textHeld(
  state: AcquisitionState,
  row: DocumentRow | null,
): Outcome<{ readonly row: DocumentRow; readonly reading: ReadingRow }, "text_waiting" | "text_not_read"> {
  const reading = readingRow(state, row?.current ?? null);
  if (row === null || reading === null) return refuse("text_waiting");
  return reading.state === "refused" ? refuse("text_not_read") : accept({ row, reading });
}

// ---- what something was asked for ----

/** Whether the call sees a project in full. */
export function seesProject(ctx: CallContext, project: string): boolean {
  const { projects } = ctx.sight;
  return projects === "all" || projects.includes(project as Id<string>);
}

/** Whether the call may see a question, held where the team shares its questions. */
function seesQuestion(state: AcquisitionState, ctx: CallContext, question: string): boolean {
  if (isDocument(question)) return false;
  const held = heldAndVisible(state.given.record, ctx, question as Id<string>);
  return held.ok && held.value.held === "bundle" && held.value.project === null;
}

/** Whether the call may see everything a purpose names. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const seesPurpose = (state: AcquisitionState, ctx: CallContext, { question, project }: Purpose): boolean =>
  (question === null || seesQuestion(state, ctx, question)) && (project === null || seesProject(ctx, project));

/** Whether the call may see a finding, wherever the record can look for one. */
export function seesFinding(state: AcquisitionState, ctx: CallContext, finding: string): boolean {
  return heldAndVisible(state.given.record, ctx, finding as Id<string>).ok;
}
