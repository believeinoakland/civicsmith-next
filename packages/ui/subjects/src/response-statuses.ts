// What an office reported of a duty: a status in the words of the team's places, told as they word it, and chosen from
// those they list. It is what the office says, and nothing here judges it.

import type { ResponseStatus, StatusGiven } from "@civicsmith/kernel-instance";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { ReportedStatus } from "@civicsmith/substrate-obligations";
import {
  type Ask,
  called,
  layout,
  look,
  type Missing,
  paragraph,
  press,
  type Reading,
  row,
  said,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { chooseSource, type Looking, NOWHERE, type Source, sourceShown } from "./choosing.ts";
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
const statusKept = (chosen: string | null, reading: Reading<StatusesRead> | undefined): string | null =>
  reading?.is === "read" && !reading.value.statuses.some((one) => isOffered(one) && one.status === chosen)
    ? null
    : chosen;

// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const chooseStatus = (
  view: FromPlaces,
  reading: Reading<StatusesRead> | undefined,
  chosen: string | null,
  change: (status: string | null) => void,
): View =>
  state(reading ?? { is: "waiting" }, ({ places, statuses }) => {
    const offered = statuses.filter(isOffered);
    const differed = statuses.filter((one): one is Differed => one.differs);
    if (statuses.length === 0) return places.length === 0 ? noPlaces() : note("screen.subject.statuses-none");
    return together(
      offered.length === 0
        ? null
        : chooseEntry({
            key: "status",
            help: "screen.subject.reported-help",
            entries: offered.map(({ status, label, givenBy }) => {
              const isNamed = givenBy.flatMap(({ bases }) => bases).length > 1;
              return {
                value: status,
                shown: {
                  words: strong(called(label)),
                  beneath: givenBy.map((given) =>
                    together(lawSaid(given), isNamed ? dot : gapless, howCurrent(view, given.bases, isNamed)),
                  ),
                },
              };
            }),
            chosen,
            change,
          }),
      differed.length === 0
        ? null
        : layout(
            "box",
            paragraph(said("screen.subject.statuses-differ")),
            ...differed.map((one) => differedOn(view, one)),
          ),
    );
  });

// ---- quoting them ----

/** An answer of an office as a member quotes it: the status, and the passage in which the office says so. */
type Quoted = { readonly status: string; readonly source: Source };
/** What a screen remembers of the answers being quoted: those quoted so far, and the one still being given. */
export type Quoting = {
  readonly quoted: readonly Quoted[];
  readonly status: string | null;
  readonly reported: Looking<Source>;
};
export const NONE_QUOTED: Quoting = { quoted: [], status: null, reported: NOWHERE };

type Statuses = Reading<StatusesRead> | undefined;
const quotedKept = ({ quoted }: Quoting, reading: Statuses): readonly Quoted[] =>
  quoted.filter(({ status }) => statusKept(status, reading) !== null);

/** The answers quoted, as an obligation takes them, or what is missing of the one still being given. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
export function quotedOf(memory: Quoting, reading: Statuses): readonly ReportedStatus[] | Missing {
  const status = statusKept(memory.status, reading);
  const { chosen: source } = memory.reported;
  if (status !== null && source === null) return { missing: "screen.subject.reported-source-needed" };
  return [...quotedKept(memory, reading), ...(status === null || source === null ? [] : [{ status, source }])].map(
    (one) => ({ status: one.status, cites: one.source.passage }),
  );
}

/** Quoting what an office reported: a status and the passage that says so, as many times as it answered, since one answer
 *  may speak of a report's finding and of its recommendation. */
// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
export function quoting(
  view: FromPlaces,
  given: {
    readonly statuses: Statuses;
    readonly found: Reading<SearchAnswer> | undefined;
    readonly memory: Quoting;
    readonly change: (more: Partial<Quoting>) => void;
  },
): View {
  const { statuses, found, memory, change } = given;
  const status = statusKept(memory.status, statuses);
  const { chosen: source } = memory.reported;
  const quoted = quotedKept(memory, statuses);
  return together(
    quoted.length === 0
      ? null
      : layout(
          "sheet",
          ...quoted.map((one, nth) =>
            row({
              key: `quoted ${nth}`,
              mark: withIcon("document"),
              words: strong(statusSaid(one.status, statuses)),
              says: sourceShown(one.source),
              end: press({
                key: `quoted-out-${nth}`,
                label: "screen.subject.reported-out",
                means: "screen.subject.reported-out-means",
                tone: "quiet",
                does: () => change({ quoted: quoted.filter((other) => other !== one) }),
              }),
            }),
          ),
        ),
    chooseStatus(view, statuses, status, (chosen) => change({ status: chosen, reported: NOWHERE })),
    status === null
      ? null
      : chooseSource({
          key: "reported",
          label: "screen.subject.reported-source",
          stands: memory.reported,
          change: (reported) => change({ reported }),
          found,
        }),
    status === null || source === null
      ? null
      : layout(
          "acts",
          press({
            key: "quote-another",
            label: "screen.subject.reported-another",
            means: "screen.subject.reported-another-means",
            tone: "quiet",
            does: () => change({ ...NONE_QUOTED, quoted: [...quoted, { status, source }] }),
          }),
        ),
  );
}
