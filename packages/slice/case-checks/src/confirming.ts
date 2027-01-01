// What a case shows to confirm a document's capture, once it is known how the document travels: what
// `slice/case-evidence` gives of the document itself, with the timestamp held over the archive that it was cut from where
// that archive travels with it, and there alone.
import type { ConfirmedHere } from "@civicsmith/slice-case-evidence";

type Confirming = Pick<ConfirmedHere, "shown" | "lacking" | "overArchive">;

/** Whether an archive goes along with a document, by how the case states that it travels. */
export const isWithArchive = (travels: { readonly as: string; readonly container?: unknown } | undefined): boolean =>
  travels?.as === "whole" && travels.container != null;

/** The same of a document as the case shows it. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export function confirmedAs<C extends Confirming>(confirmed: C, withArchive: boolean): C {
  const { shown, lacking, overArchive } = confirmed;
  if (overArchive === null) return confirmed;
  return withArchive
    ? { ...confirmed, shown: [...shown, overArchive], lacking: lacking.filter((one) => one !== "timestamp") }
    : { ...confirmed, overArchive: null };
}
