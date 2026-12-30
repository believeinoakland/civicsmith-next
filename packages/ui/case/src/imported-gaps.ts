// What a finding of another team's case lacks, what is not as the case says, and what its check doesn't show: each in
// words, with what it is about; and the fields in which a member states what follows from it.

import { codeWord } from "@civicsmith/edge-words";
import type { Gap, GapStated } from "@civicsmith/slice-import";
import {
  called,
  field,
  type Given,
  identifier,
  layout,
  list,
  type Missing,
  said,
  strong,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type ImportedView, ownCase, partOf } from "./imported-seen.ts";
import { joined, line, missing, sentences, small, valueIn } from "./parts.ts";

type Is = Gap["is"];
type Lists = Extract<ImportedCheck, { readonly list: "differs" }>["is"];
type ImportedCheck = import("./ops.ts").Answer<"importedCheck">["items"][number];
type Unconfirmed = Extract<Is, { readonly code: "text_not_compared" | "key_revoked" }>;

/** What of the case something is about, by what the reader knows it as: a file by its path, a document by its title where
 *  the page shown has it, a finding by its claim, a calculation by its number. */
export function aboutSaid(view: ImportedView, one: object): View | null {
  const its = one as {
    readonly path?: string;
    readonly material?: string;
    readonly wanted?: string;
    readonly calculation?: string;
    readonly finding?: string;
    readonly over?: object;
  };
  const material = its.material ?? (its.path === undefined ? its.wanted : undefined);
  const title =
    material === undefined
      ? null
      : (valueIn(partOf(view, "materials"))?.items.find(({ sha256 }) => sha256 === material)?.title ?? null);
  const claim =
    its.finding === undefined
      ? null
      : (valueIn(partOf(view, "findings"))?.items.find(({ key }) => key === its.finding)?.claim ?? null);
  return its.over !== undefined
    ? aboutSaid(view, its.over)
    : its.path !== undefined
      ? identifier(its.path)
      : material !== undefined
        ? title === null
          ? identifier(material)
          : written(title)
        : its.calculation !== undefined
          ? identifier(its.calculation)
          : claim === null
            ? null
            : written(claim);
}

/** Why, where that is told beside the code: of one package's codes, as its words stand. */
const causeSaid = (cause: { readonly why: string }): View => {
  const why = cause.why as "not_sent";
  return said(codeWord("import-keeping", why));
};

/** One thing a finding lacks or leaves unshown. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export function gapSaid(view: ImportedView, one: Is | Unconfirmed): View {
  switch (one.code) {
    case "file_missing":
      return layout(
        "stack",
        sentences(
          said({ key: "screen.imported-case.files-missing", values: { count: one.files } }),
          causeSaid(one.cause),
        ),
        small(joined(one.first.map((path) => identifier(path)))),
      );
    case "publisher_not_shown":
      return line(said(codeWord("import-keeping", one.code)), said(codeWord("import-keeping", one.why)));
    case "rests_on_ours":
      return line(said(codeWord("import-keeping", one.code)), ownCase(String(one.case), one.edition));
    case "not_included":
      return layout(
        "stack",
        line(said(codeWord("case-checker", one.code)), aboutSaid(view, one)),
        one.origin === null ? null : small(said("screen.published.origin"), called(" "), identifier(one.origin)),
        one.archivedCopy === null
          ? null
          : small(said("screen.published.archived"), called(" "), identifier(one.archivedCopy)),
      );
    default:
      return line(
        said(codeWord("case-checker", one.code)),
        "why" in one && typeof one.why === "string" ? said(codeWord("case-checker", one.why)) : null,
        aboutSaid(view, one),
      );
  }
}

/** One thing of the case that is not as it is said to be. */
export function differsSaid(view: ImportedView, one: Lists): View {
  const why =
    "fault" in one
      ? typeof one.fault === "string"
        ? codeWord("case-checker.difference.why", one.fault)
        : "check" in one.fault
          ? codeWord("case-judging", one.fault.check)
          : codeWord("case-checker.difference.why", one.fault.code)
      : "why" in one
        ? codeWord("case-checker.difference.why", typeof one.why === "string" ? one.why : one.why.on)
        : null;
  return line(
    said(codeWord("case-checker.difference", one.code)),
    why === null ? null : said(why),
    aboutSaid(view, "fault" in one && typeof one.fault === "object" ? { ...one, ...one.fault } : one),
  );
}

// ---- stating what follows ----

/** What answers several gaps by one statement: those of one kind and one cause. */
const kindOf = ({ is }: Gap): string =>
  JSON.stringify([is.code, "why" in is ? is.why : "cause" in is ? is.cause.why : ""]);
export type Told = { readonly name: string; readonly gaps: readonly Gap[] };
export function toldTogether(gaps: readonly Gap[], prefix: string): readonly Told[] {
  const kinds = [...new Set(gaps.map(kindOf))];
  // Each is named by what it is, so that what is typed stays with it as others come and go.
  return kinds.map((kind) => ({
    name: `${prefix}-${kind.replace(/\W+/g, "-")}`,
    gaps: gaps.filter((gap) => kindOf(gap) === kind),
  }));
}

/** The fields, one for each kind of gap, beneath what it is. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const gapFields = (view: ImportedView, all: readonly Told[]): readonly View[] =>
  all.map(({ name, gaps }) =>
    layout(
      "box",
      strong(said("screen.imported-case.gap")),
      list(gaps.map(({ is }) => gapSaid(view, is))),
      field({
        name,
        label: "screen.imported-case.gap-says",
        help: "screen.imported-case.gap-says-help",
        takes: "lines",
        most: 2000,
        ownWords: true,
      }),
    ),
  );
/** What was stated in those fields. Where one of `needed` was left empty, that it is missing. */
export function gapsStated(
  all: readonly Told[],
  { typed }: Given,
  needed: (gap: Gap) => boolean,
): readonly { gaps: string[]; says: GapStated["says"] }[] | Missing {
  const stated = all.map(({ name, gaps }) => ({ gaps, says: typed(name).trim() }));
  return stated.some(({ gaps, says }) => says === "" && gaps.some(needed))
    ? missing("screen.imported-case.gap-needed")
    : stated
        .filter(({ says }) => says !== "")
        .map(({ gaps, says }) => ({ gaps: gaps.map(({ gap }) => String(gap)), says }));
}
