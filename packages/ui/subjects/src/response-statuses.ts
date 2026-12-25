// What an office reported of a duty: a status in the words of the team's places, told as they word it, and chosen from
// those they list. It is what the office says, and nothing here judges it.

import type { ResponseStatus, StatusGiven } from "@civicsmith/kernel-instance";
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

import { dot, gapless, inLine, note } from "./parts.ts";

export type StatusesRead = { readonly places: readonly string[]; readonly statuses: readonly ResponseStatus[] };
export const askStatuses = (): Ask<StatusesRead> => look(OPS.responseStatuses, {});

type Offered = Extract<ResponseStatus, { readonly differs: false }>;
type Differed = Extract<ResponseStatus, { readonly differs: true }>;
const isOffered = (one: ResponseStatus): one is Offered => !one.differs;

/** What a status says, as the places word it; or its own name, where they give it no longer. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function statusSaid(status: string, reading: Reading<StatusesRead> | undefined): View {
  if (reading === undefined || reading.is === "waiting") return said("screen.subject.status-waiting");
  if (reading.is !== "read") return together(called(status), gapless, said("screen.subject.status-unread"));
  const one = reading.value.statuses.find((given) => given.status === status);
  if (one === undefined) return called(status);
  return one.differs ? calledApart(one.meanings.map(({ label }) => label)) : called(one.label);
}

/** The law a status stands in, after the kind of action it answers. */
const lawSaid = ({ appliesTo, citation }: StatusGiven): View =>
  inLine(appliesTo === null ? null : called(appliesTo.label), called(citation));
/** A status that can't be chosen, by what each place says by it. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
const differedOn = (view: FromPlaces, { meanings }: Differed): View =>
  layout(
    "stack",
    ...meanings.flatMap(({ label, givenBy }) =>
      givenBy.flatMap((given) =>
        given.bases.map((basis) => paragraph(saidBy(view, basis, inLine(called(label), lawSaid(given))))),
      ),
    ),
  );

/** The status chosen, unless the places are known not to give it now. */
export const statusKept = (chosen: string | null, reading: Reading<StatusesRead> | undefined): string | null =>
  reading?.is === "read" && !reading.value.statuses.some((one) => isOffered(one) && one.status === chosen)
    ? null
    : chosen;

// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const chooseStatus = (
  view: FromPlaces,
  reading: Reading<StatusesRead> | undefined,
  chosen: string | null,
  change: (status: string | null) => void,
): View =>
  together(
    strong(said("screen.proceeding.reported")),
    state(reading ?? { is: "waiting" }, ({ places, statuses }) => {
      const offered = statuses.filter(isOffered);
      const differed = statuses.filter((one): one is Differed => one.differs);
      if (statuses.length === 0) return places.length === 0 ? noPlaces() : note("screen.proceeding.statuses-none");
      return together(
        offered.length === 0
          ? null
          : chooseEntry({
              key: "status",
              help: "screen.proceeding.reported-help",
              entries: offered.map(({ status, label, givenBy }) => ({
                value: status,
                shown: {
                  words: strong(called(label)),
                  beneath: givenBy.map((given) =>
                    together(lawSaid(given), given.bases.length === 1 ? gapless : dot, howCurrent(view, given.bases)),
                  ),
                },
              })),
              chosen,
              change,
            }),
        differed.length === 0
          ? null
          : layout(
              "box",
              paragraph(said("screen.proceeding.statuses-differ")),
              ...differed.map((one) => differedOn(view, one)),
            ),
      );
    }),
  );
