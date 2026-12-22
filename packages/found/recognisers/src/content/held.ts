// The view a classification reads when its caller gives none: the combined view of every profile the copy holds, test
// profiles excepted, made once per call at the entry point and handed to every type.

import { combine, list, type View } from "@civicsmith/found-jurisdictions";

// canon:rzcxsc — With no jurisdiction profile set, a copy recognizes local documents through every profile it holds
export function heldView(): View {
  const r = combine(
    list()
      .filter((p) => !p.test)
      .map((p) => p.id),
  );
  if (r.ok) return r.view;
  const empty = combine([]);
  if (empty.ok) return empty.view;
  throw new Error("found/recognisers: an empty list of profiles did not combine");
}

/** The caller's view, or the held one. */
export const viewOf = (view: View | null | undefined): View => (view && typeof view === "object" ? view : heldView());
