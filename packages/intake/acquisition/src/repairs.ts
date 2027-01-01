// Why a document's text could be read better than it was, in this copy now. Being so has nothing read.
import { holdersOf } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { kindReadersNewer } from "@civicsmith/intake-interpretation";
import { pagesStand, picturesStand, type TextHeld, textsHeld } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { RepairReader } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { hasWorse } from "./drift.ts";
import { lacksOf } from "./lacking.ts";
import type { State } from "./state.ts";

/** Whether this copy has the reader now for want of which a document was refused: one of its kind, or the PDF worker that
 *  may open an encrypted one, which none had tried. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
export function isReaderNew(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  why: "encrypted" | "no-reader",
): boolean {
  if (why === "encrypted") return state.given.pdf !== null && lacksOf(state, document).opener !== "password";
  return kindReadersNewer(state.given.kinds, ctx, [document])[0] === true;
}

/** The reasons of one whose text is read or refused; none of one still coming in. */
// canon:wcnrqy — The frontier is the list of the next repairs
// canon:twvbj2 — On the content axis, the engine version is what makes a held result out of date
export function repairsOf(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  held: TextHeld,
): readonly C.TextRepair[] {
  if (held.stands === "landing") return [];
  const { kinds, landing, ocr, pdf } = state.given;
  const { opener } = lacksOf(state, document);
  const repairs: C.TextRepair[] = [];
  // Only a picture is the OCR worker's; what else is owed is read by reading the whole again, by the PDF worker where
  // the page says that it was that one's, or the file is encrypted, unless it asked for a password.
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  const canRead = ({ lacks, why }: ReturnType<typeof pagesStand> extends Iterable<infer Page> ? Page : never) =>
    lacks === "picture"
      ? ocr !== null
      : lacks === "whole" &&
        (opener === null
          ? pdf !== null || !String(why).includes("pdf-worker")
          : isReaderNew(state, ctx, document, "encrypted"));
  if ([...pagesStand(landing, document)].some(canRead)) repairs.push("pages_now_readable");
  if ([...picturesStand(landing, document)].some(({ askable, owed, read }) => !read && owed && askable === true))
    repairs.push("pictures_now_readable");
  const [isNewer = false] = kindReadersNewer(kinds, ctx, [document], [held]);
  if (isNewer || (held.why?.why === "encrypted" && isReaderNew(state, ctx, document, "encrypted")))
    repairs.push("readers_newer");
  if (hasWorse(state, document, held.reading.reading)) repairs.push("calibration_worse");
  return repairs;
}

/** Why the text of a capture that was looked at could be read better now, by whichever document holds those bytes that
 *  the call may see. */
// canon:wcnrqy — The frontier is the list of the next repairs
export const repairReader =
  (state: State): RepairReader =>
  (ctx, subjects) =>
    subjects.map((subject) => {
      if (subject.kind !== "capture") return null;
      const holders = holdersOf(state.given.capturing, subject.capture).map(({ document }) => document);
      for (const document of holders) {
        const use = useOf(state.given.safety, ctx, document, null);
        const [held = null] = textsHeld(state.given.text, ctx, [document]);
        if (!use.ok || use.value.use === "held" || held === null || typeof held === "string") continue;
        const [first] = repairsOf(state, ctx, document, held);
        if (first !== undefined) return first as string as ForeignCode;
      }
      return null;
    });
