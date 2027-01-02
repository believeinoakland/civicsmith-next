// The kind of a proceeding: named in the words of the team's places, and chosen from those they list, or said to be none of
// them.

import { codeWord } from "@civicsmith/edge-words";
import type { ProceedingKind } from "@civicsmith/kernel-instance";
import type { KIND_NOT_LISTED, ProceedingFacet } from "@civicsmith/substrate-judgments";
import {
  type Ask,
  called,
  layout,
  look,
  paragraph,
  type Reading,
  said,
  state,
  strong,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { calledApart, chooseEntry, type FromPlaces, howCurrent, noPlaces, saidBy } from "./from-places.ts";
import { OPS } from "./ops.ts";
import { atTimes, gapless, inLine, note } from "./parts.ts";

export type KindsRead = { readonly places: readonly string[]; readonly kinds: readonly ProceedingKind[] };
export const askKinds = (): Ask<KindsRead> => look(OPS.proceedingKinds, {});

type Offered = Extract<ProceedingKind, { readonly differs: false }>;
type Differed = Extract<ProceedingKind, { readonly differs: true }>;
const isOffered = (one: ProceedingKind): one is Offered => !one.differs;

/** What a member says where the places list no such kind. It is their statement and no place's word, so it is told and kept
 *  whatever the places give, and never taken by itself where nothing was chosen. */
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
const NOT_LISTED: typeof KIND_NOT_LISTED = "kind_not_listed";

/** What kind of proceeding it is, as the places call it; or by its own name, where they give it no longer; or that it was
 *  entered as of none that they list. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function kindSaid(kind: string, reading: Reading<KindsRead> | undefined): View {
  if (kind === NOT_LISTED) return said("screen.proceeding.kind-entered-unlisted");
  if (reading === undefined || reading.is === "waiting") return said("screen.proceeding.kind-waiting");
  if (reading.is !== "read") return together(called(kind), gapless, said("screen.proceeding.kind-unread"));
  const one = reading.value.kinds.find((given) => given.kind === kind);
  if (one === undefined) return called(kind);
  return one.differs ? calledApart(one.meanings.map(({ label }) => label)) : called(one.label);
}

const meaningSaid = ({ label, forum }: Pick<Offered, "label" | "forum">): View =>
  inLine(called(label), said(codeWord("instance", forum)));
/** A kind that can't be chosen, by what each place means by it. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
const differedOn = (view: FromPlaces, { meanings }: Differed): View =>
  layout(
    "stack",
    ...meanings.flatMap((meaning) =>
      meaning.bases.map((basis) => paragraph(saidBy(view, basis, meaningSaid(meaning)))),
    ),
  );

/** The kind already recorded, where nothing else is chosen: unless the places are known not to give it now, for a
 *  correction with such a kind is refused. One said to be of no kind that they list stays so. */
export const kindKept = (facet: ProceedingFacet | null, reading: Reading<KindsRead> | undefined): string | null =>
  facet === null ||
  (facet.kind !== NOT_LISTED &&
    reading?.is === "read" &&
    !reading.value.kinds.some((one) => isOffered(one) && one.kind === facet.kind))
    ? null
    : facet.kind;

// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const chooseKind = (
  view: FromPlaces,
  facet: ProceedingFacet | null,
  reading: Reading<KindsRead> | undefined,
  chosen: string | null,
  change: (kind: string | null) => void,
): View =>
  together(
    strong(said("screen.proceeding.kind")),
    state(atTimes(reading) ?? { is: "waiting" }, ({ places, kinds }) => {
      const offered = kinds.filter(isOffered);
      const differed = kinds.filter((one): one is Differed => one.differs);
      const isGone = facet !== null && kindKept(facet, reading) === null;
      return together(
        kinds.length > 0
          ? null
          : places.length === 0
            ? noPlaces("screen.proceeding.kinds-no-place")
            : note("screen.proceeding.kinds-none"),
        chooseEntry({
          key: "kind",
          help:
            facet === null
              ? offered.length === 0
                ? null
                : "screen.proceeding.kind-help"
              : isGone
                ? "screen.proceeding.kind-gone"
                : "screen.proceeding.kind-stays",
          entries: offered.map(({ kind, label, forum, bases }) => ({
            value: kind,
            shown: {
              words: strong(called(label)),
              beneath: [said(codeWord("instance", forum)), howCurrent(view, bases)],
            },
          })),
          own: {
            value: NOT_LISTED,
            shown: {
              words: strong(said("screen.proceeding.kind-not-listed")),
              beneath: said("screen.proceeding.kind-not-listed-help"),
            },
          },
          chosen,
          change,
        }),
        differed.length === 0
          ? null
          : layout(
              "box",
              paragraph(said("screen.proceeding.kinds-differ")),
              ...differed.map((one) => differedOn(view, one)),
            ),
      );
    }),
  );
