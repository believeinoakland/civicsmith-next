// Why a document's text could be read better than it was, in this copy now. Being so has nothing read.
import { kindReadersNewer } from "@civicsmith/intake-interpretation";
import { pagesStand, picturesStand, type TextHeld } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { hasWorse } from "./drift.ts";
import type { State } from "./state.ts";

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
  const repairs: C.TextRepair[] = [];
  // Only a picture is the OCR worker's; what else is owed is read by reading the whole again, by the PDF worker where
  // the page says that it was that one's.
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  const canRead = ({ lacks, why }: ReturnType<typeof pagesStand> extends Iterable<infer Page> ? Page : never) =>
    lacks === "picture" ? ocr !== null : lacks === "whole" && (pdf !== null || !String(why).includes("pdf-worker"));
  if ([...pagesStand(landing, document)].some(canRead)) repairs.push("pages_now_readable");
  if ([...picturesStand(landing, document)].some(({ askable, owed, read }) => !read && owed && askable === true))
    repairs.push("pictures_now_readable");
  const [isNewer = false] = kindReadersNewer(kinds, ctx, [document]);
  if (isNewer || (held.why?.why === "encrypted" && pdf !== null)) repairs.push("readers_newer");
  if (hasWorse(state, document, held.reading.reading)) repairs.push("calibration_worse");
  return repairs;
}
