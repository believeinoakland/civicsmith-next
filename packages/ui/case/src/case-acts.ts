// That what a case may say of an act would fit another act too: what isn't told of it, the other acts, and the ways on.
import type { ActFits } from "@civicsmith/slice-case-check-forms";
import { layout, list, said, type View } from "@civicsmith/ui-shell";
import { eventNamed } from "./case-citing.ts";
import type { CaseView, Draft } from "./case-seen.ts";
import { small } from "./parts.ts";
import { actCited } from "./rules-stated.ts";

/** What tells apart two acts of one kind and day, of what the case doesn't tell. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:cg6zej — Publication ceremony
export const actFits = (view: CaseView, { lacks, alike, mayBeMore }: ActFits): View =>
  layout(
    "stack",
    lacks.length === 0
      ? null
      : layout(
          "stack",
          small(said("screen.case.act-lacks")),
          list(lacks.map((detail) => said(`screen.case.act-lacks-${detail}`))),
        ),
    alike.length === 0
      ? null
      : layout("stack", small(said("screen.case.act-alike")), list(alike.map((event) => eventNamed(view, event)))),
    mayBeMore ? small(said("screen.case.act-alike-more")) : null,
  );
/** The act itself, by its determination. */
export const actOfFits = (view: CaseView, draft: Draft, { determination }: ActFits): View =>
  actCited(view, draft, determination);
