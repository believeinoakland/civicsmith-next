// What the public docket still owes, each with its act, for owners alone; what a cited document no longer says; what was
// published that a team's Civicsmith put back from a copy lacks; and deleting a document that is unlawful to hold.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { Owed } from "@civicsmith/slice-docket-signing";
import {
  act,
  called,
  day,
  expunged,
  field,
  form,
  identifier,
  layout,
  link,
  list,
  moment,
  type Phrase,
  paragraph,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  thing,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { removingReason } from "./docket-listed.ts";
import {
  caseIdOf,
  type DocketView,
  documentsBeside,
  editionSaid,
  editionsIn,
  entryAt,
  entrySaid,
  factsOf,
  filingAt,
  findingNamed,
  finished,
  newestIn,
  owns,
  pickedIn,
  projectOf,
} from "./docket-seen.ts";
import { disclosureIn, preparing, publicReason, REASON_MOST, reasonGiven, shortOf, takingBack } from "./docket-sign.ts";
import { documentField, type Preset, printedField, printedIn } from "./docket-stating.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  asked,
  byAndWhen,
  courtOver,
  documentAmong,
  formOf,
  isUnread,
  joined,
  line,
  materialCalled,
  matterAt,
  missing,
  note,
  orNull,
  sentences,
  small,
  told,
  turning,
  unreadSaid,
  valueIn,
  way,
} from "./parts.ts";

type Late = Extract<Owed, { owes: "late" }>["late"];

// ---- what is owed ----

/** Entries of which one may list or say this already, in a Civicsmith put back from a copy. */
const already = (view: DocketView, all: readonly number[], notAll: boolean): View | null =>
  all.length === 0 && !notAll
    ? null
    : layout(
        "stack",
        all.length === 0
          ? null
          : small(
              said("screen.docket.may-be-listed"),
              called(" "),
              joined(all.map((n) => link(entryAt(caseIdOf(view), n), entrySaid(n)))),
            ),
        notAll ? small(said("screen.docket.not-all-named")) : null,
      );

const CHECKS = "@civicsmith/slice-case-checks" as never;
/** An outcome that the edition states and that the team stands by no longer, or an act whose event was withdrawn: its words there, by which it is told from
 *  another of the same kind; what it says, why it is over, the act that it is about, and what an owner can do. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
function overSaid({ is, says, why, determination }: Late["values"]): View {
  const act = determination == null ? null : link(matterAt(String(determination)), said("screen.case.rule-to-act"));
  return together(
    says == null ? null : paragraph(written(String(says))),
    sentences(
      said(codeWord("case-checks.over-is", String(is) as never)),
      said(codeWord("case-checks.over-why", String(why) as never)),
      act,
    ),
    String(why) === "event_withdrawn" ? small(said("screen.docket.event-over")) : null,
    small(said("screen.docket.outcome-over")),
  );
}
/** An entry that says otherwise of what the edition states, though the record bears that out again: what the edition says,
 *  where its words are held, the entry, and the act it is about. The case lacks nothing here; it is the entry that is to be
 *  put right. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
function borneOut(view: DocketView, { late, entry, edition }: Extract<Owed, { owes: "late" }>, key: string): View {
  const { says = null, determination = null } = late.values;
  const act = determination === null ? null : link(matterAt(String(determination)), said("screen.case.rule-see-act"));
  return together(
    lateSaid(late),
    says === null ? null : paragraph(written(String(says))),
    small(line(entry === undefined ? null : link(entryAt(caseIdOf(view), entry), entrySaid(entry)), act)),
    small(said("screen.docket.entry-untrue-do")),
    entry === undefined ? null : takingBack(view, `untrue-${key}`, entry),
    disclosing(view, `disclose-${late.key}`, edition, { late: late.key }, null, "screen.docket.say-borne-out"),
  );
}
const lateSaid = ({ code, values }: Late): View => {
  const words = foreignCodeWord(CHECKS, String(code));
  const its = words == null ? said(codeWord("docket-signing", "late")) : said({ key: words, values });
  return ["outcome_over", "act_withdrawn"].includes(String(code)) ? together(its, overSaid(values)) : its;
};

/** Saying what the case would have had to disclose, in the owner's own words. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
function disclosing(
  view: DocketView,
  at: string,
  edition: number,
  answers: { readonly finding: string; readonly candidate: string | null } | { readonly late: string } | null,
  warns: View | null = null,
  label: Phrase = "screen.docket.disclose",
): View | null {
  const of = caseIdOf(view);
  const preset: Preset = { at: disclosureIn(at), case: of, kind: "disclosure", picks: true };
  return preparing(view, at, {
    label,
    means: "screen.docket.disclose-means",
    fields: (name) =>
      together(
        warns,
        field({
          name: `${name}-says`,
          label: "screen.docket.disclose-says",
          help: "screen.docket.says-help",
          takes: "lines",
          ownWords: true,
          most: REASON_MOST,
        }),
        documentField(view, preset, "disclosure"),
        pickedIn(view, preset.at) === null
          ? null
          : together(
              field({
                name: `${name}-origin`,
                label: "screen.docket.origin-from",
                help: "screen.docket.origin-from-help",
                takes: "line",
                most: 500,
              }),
              printedField(view, preset),
            ),
      ),
    asked: (given, name) => {
      const { typed } = given;
      const says = typed(`${name}-says`).trim();
      if (says === "") return missing("screen.docket.says-needed");
      const document = pickedIn(view, preset.at);
      const printed = document === null ? null : printedIn(view, preset, given);
      if (printed !== null && "missing" in printed) return printed;
      return {
        ...{ place: "disclosure", case: of, edition, says, drafted: null, answers },
        document:
          document === null
            ? null
            : {
                document: document.id,
                origin: orNull(typed(`${name}-origin`)),
                printed,
              },
      };
    },
  });
}

function owedRow(view: DocketView, one: Owed, at: number): View {
  const word = strong(said(codeWord("docket-signing", one.owes)));
  const key = `owed-${at}`;
  const since = moment(one.since);
  switch (one.owes) {
    case "numbers":
      return row({
        ...{ key, mark: withIcon("flagged"), words: word, beneath: since },
        says: small(said("screen.docket.numbers-below")),
      });
    case "filing":
      return row({
        ...{ key, mark: withIcon("flagged") },
        words: line(strong(said(codeWord("docket", one.kind))), way(filingAt(one.filing), "screen.docket.see-filing")),
        beneath: since,
        says: together(
          one.withdrawn === null
            ? null
            : small(
                said("screen.docket.sender-withdrew"),
                called(" "),
                day(one.withdrawn),
                called(" "),
                said("screen.docket.owed-withdrawn"),
              ),
          already(view, one.mayBeListedAs, one.notAllNamed),
          one.bars.length === 0 || one.withdrawn !== null
            ? null
            : list(one.bars.map((bar) => small(said(codeWord("docket", bar))))),
        ),
      });
    case "new_edition":
      return row({
        ...{ key, mark: withIcon("flagged"), words: line(word, editionSaid(one.newer)), beneath: since },
        says: together(
          already(view, one.mayBeListedAs, one.notAllNamed),
          preparing(view, `newer-${one.newer}`, {
            ...{ label: "screen.docket.say-newer", means: "screen.docket.say-newer-means", fields: null },
            asked: () => ({ place: "new_edition", case: caseIdOf(view), newer: one.newer }),
          }),
        ),
      });
    case "contradiction": {
      const { candidate, finding } = one;
      const notShown = said("screen.docket.record-not-shown");
      return row({
        ...{ key, mark: withIcon("flagged"), words: line(word, editionSaid(one.edition)) },
        beneath: line(
          since,
          said(
            one.standing === "unseen"
              ? codeWord("contradiction.side-mark.mark", one.standing)
              : codeWord("case-document", one.standing),
          ),
        ),
        says: together(
          findingNamed(view, finding),
          candidate === null
            ? small(said("screen.docket.other-side-hidden"))
            : small(
                thing({
                  ...{ kind: "contradiction", id: candidate, name: said("screen.docket.both-sides") },
                  card: [said("screen.docket.both-sides")],
                }),
              ),
          one.readInPart ? small(said("screen.docket.read-in-part")) : null,
          one.mayBeDisclosed ? small(said("screen.project.since-maybe-said")) : null,
          disclosing(
            view,
            `disclose-${finding}-${candidate}`,
            one.edition,
            { finding, candidate },
            candidate !== null && !one.otherLimited
              ? null
              : layout(
                  "note",
                  one.otherLimited ? sentences(said("screen.docket.told-other-limited"), notShown) : notShown,
                ),
          ),
        ),
      });
    }
    case "late":
      if (one.late.stated?.reads === "borne_out")
        return row({
          ...{ key, mark: withIcon("flagged"), beneath: since },
          words: line(strong(said("screen.docket.entry-untrue")), editionSaid(one.edition)),
          says: together(
            borneOut(view, one, one.late.key),
            one.mayBeDisclosed ? small(said("screen.project.since-maybe-said")) : null,
          ),
        });
      return row({
        ...{ key, mark: withIcon("flagged"), words: line(word, editionSaid(one.edition)), beneath: since },
        says: together(
          lateSaid(one.late),
          one.mayBeDisclosed ? small(said("screen.project.since-maybe-said")) : null,
          disclosing(view, `disclose-${one.late.key}`, one.edition, { late: one.late.key }),
        ),
      });
  }
}

/** Everything the public docket owes, until it is done. An owner alone is told. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:8ghvb1 — Undetermined is a first-class answer
export function owedHere(view: DocketView): View | null {
  if (owns(view) !== true) return null;
  return section(
    "screen.docket.owes",
    state(asked(view.readings.owes), ({ items, next, untold }) => [
      items.length > 0
        ? layout("sheet", ...items.map((one, at) => owedRow(view, one as unknown as Owed, at)))
        : untold.length === 0 && next === null && view.memory.owesOn.length === 0
          ? note("screen.docket.owes-none")
          : null,
      ...untold.map((one) => note(codeWord("docket-signing", one))),
      turning("owes", view.memory.owesOn, next, (owesOn) => view.remember({ owesOn })),
      subsection("screen.docket.disclose-else", disclosing(view, "disclose", newestIn(view), null)),
    ]),
    { means: "screen.docket.owes-means" },
  );
}

// ---- what a cited document says now ----

/** The passages the newest edition quotes that stand otherwise in a newer copy, or can't be told of. */
// canon:krb8v7 — A published case is revised only as a new edition
export function citedSince(view: DocketView): View | null {
  if (owns(view) !== true) return null;
  const read = asked(view.readings.moved);
  if (read.is !== "read") return isUnread(read) ? section("screen.docket.moved", unreadSaid(read)) : null;
  const { items, untold, laterLost, next, of } = read.value.given;
  const documents = documentsBeside(read);
  const none = items.length === 0 && untold.length === 0 && !laterLost;
  if (none && next === null && view.memory.movedOn.length === 0) return null;
  return section(
    "screen.docket.moved",
    layout(
      "stack",
      laterLost ? note("screen.docket.moved-later-lost") : null,
      layout(
        "sheet",
        ...items.map((one, at) => {
          const survives = one.survives as unknown as { readonly grade: string; readonly why?: string };
          const why = survives.why === undefined ? null : foreignCodeWord(SIGNING, survives.why);
          return row({
            key: `moved-${at}`,
            mark: withIcon("changed"),
            words: line(strong(documentAmong(documents, one.document)), editionSaid(one.edition)),
            beneath: line(
              said(
                survives.grade === "undetermined"
                  ? "screen.docket.moved-untold"
                  : survives.grade === "gone" || survives.grade === "not_found"
                    ? "screen.docket.moved-gone"
                    : "screen.docket.moved-changed",
              ),
              why == null ? null : said(why),
            ),
            says: together(
              written(one.quoted),
              one.newer === null
                ? null
                : small(
                    thing({
                      ...{ kind: "document", id: one.newer, name: said("screen.docket.newer-copy") },
                      card: [said("screen.intake.document-card")],
                    }),
                  ),
            ),
          });
        }),
        ...untold.map(({ document, why }) =>
          row({
            key: `untold-${document}`,
            mark: withIcon("changed"),
            words: strong(documentAmong(documents, document)),
            beneath: line(said("screen.docket.moved-untold"), said(codeWord("docket-signing", why))),
          }),
        ),
      ),
      small(said(codeWord("docket-signing", of))),
      turning("moved", view.memory.movedOn, next, (movedOn) => view.remember({ movedOn })),
    ),
    { means: "screen.docket.moved-means" },
  );
}
const SIGNING = "@civicsmith/slice-docket-signing" as never;

// ---- the numbers in a copy put back ----

type Said = Answer<"numbersSaid">["items"][number];
const DIGEST = /^[0-9a-f]{64}$/;
type Last = { readonly number: number; readonly sha256: string };
/** A number with its fingerprint: both, or neither for none; anything else is asked again. */
function lastOf(number: string, digest: string): Last | null | undefined {
  const [n, sha256] = [number.trim(), digest.trim().toLowerCase()];
  if (n === "" && sha256 === "") return null;
  return /^[1-9][0-9]{0,8}$/.test(n) && DIGEST.test(sha256) ? { number: Number(n), sha256 } : undefined;
}

const saidOf = (view: DocketView, one: Said): boolean =>
  "case" in one.of
    ? one.of.case === caseIdOf(view)
    : factsHere(view)?.chain.some(({ inquiry }) => "finding" in one.of && inquiry === one.of.finding) === true;
const factsHere = (view: DocketView) => {
  const page = valueIn(asked(view.readings.page));
  return page === null ? null : factsOf(page.given);
};

function saying(view: DocketView): View {
  const of = formOf(view, "numbers");
  const digest = (what: "edition" | "entry"): View =>
    layout(
      "columns",
      field({
        name: `${of}-${what}`,
        label: what === "edition" ? "screen.docket.last-edition" : "screen.docket.last-entry",
        help: "screen.docket.last-help",
        takes: "number",
      }),
      field({
        name: `${of}-${what}-digest`,
        label: "screen.document.fingerprint",
        help: "screen.docket.digest-help",
        takes: "line",
      }),
    );
  return form(
    courtOver(view, OPS.settleCaseNumbers),
    note("screen.docket.numbers-how"),
    digest("edition"),
    digest("entry"),
    layout(
      "acts",
      act(OPS.settleCaseNumbers, {
        args: ({ typed, reason }) => {
          const edition = lastOf(typed(`${of}-edition`), typed(`${of}-edition-digest`));
          const entry = lastOf(typed(`${of}-entry`), typed(`${of}-entry-digest`));
          return edition === undefined || entry === undefined
            ? missing("screen.docket.numbers-needed")
            : { case: caseIdOf(view), project: projectOf(view), edition, entry, why: reason };
        },
        ...told(view, OPS.settleCaseNumbers),
        then: () => view.remember(finished(view, "numbers")),
      }),
    ),
  );
}

/** The versions of a finding, whose numbers run through every case. */
function sayingFinding(view: DocketView): View {
  const of = formOf(view, "finding");
  const chain = factsHere(view)?.chain ?? [];
  return form(
    courtOver(view, OPS.settleFindingNumbers),
    field({
      name: of,
      label: "screen.docket.which-finding",
      takes: { one: chain.map(({ inquiry, question }) => ({ value: inquiry as string, words: written(question) })) },
      choices: "menu",
    }),
    field({
      name: `${of}-later`,
      label: "screen.docket.finding-later",
      help: "screen.docket.finding-later-help",
      takes: "lines",
    }),
    layout(
      "acts",
      act(OPS.settleFindingNumbers, {
        args: ({ chosen, typed, reason }) => {
          const finding = chosen(of);
          if (finding === null) return missing("screen.docket.which-finding-needed");
          const lines = typed(`${of}-later`)
            .split("\n")
            .filter((one) => one.trim() !== "")
            .map((one) => lastOf(...(one.trim().split(/\s+/, 2).concat("", "").slice(0, 2) as [string, string])));
          return lines.some((one) => one == null)
            ? missing("screen.docket.finding-later-needed")
            : {
                ...{ finding, project: projectOf(view), why: reason },
                later: lines.flatMap((one) => (one == null ? [] : [{ edition: one.number, sha256: one.sha256 }])),
              };
        },
        ...told(view, OPS.settleFindingNumbers),
        then: () => view.remember(finished(view, "finding")),
      }),
    ),
  );
}

/** What owners said was published last, and saying it, where the team's Civicsmith was put back from a copy. */
// canon:krb8v7 — A published case is revised only as a new edition
export function numbers(view: DocketView): View | null {
  const read = asked(view.readings.numbers);
  const page = valueIn(asked(view.readings.page));
  const owes = valueIn(asked(view.readings.owes))?.items ?? [];
  const all = (valueIn(read)?.items ?? []).filter((one) => saidOf(view, one));
  const wanted = page?.given.laterMissing != null || owes.some((one) => one.owes === "numbers");
  if (all.length === 0 && !wanted) return null;
  const last = (one: Last | null, what: "edition" | "entry"): View =>
    one === null
      ? said(what === "edition" ? "screen.docket.no-edition" : "screen.docket.no-entry")
      : line(what === "edition" ? editionSaid(one.number) : entrySaid(one.number), identifier(one.sha256));
  return section(
    "screen.docket.numbers",
    layout(
      "stack",
      unreadSaid(read),
      all.length === 0
        ? null
        : layout(
            "sheet",
            ...all.map((one) =>
              row({
                key: one.said,
                mark: withIcon("clock"),
                words:
                  "case" in one.of
                    ? layout("stack", last(one.of.edition, "edition"), last(one.of.entry, "entry"))
                    : findingNamed(view, one.of.finding),
                beneath: byAndWhen(one.by, one.at),
                says: together(
                  "case" in one.of
                    ? null
                    : list(one.of.later.map((each) => line(called(String(each.edition)), identifier(each.sha256)))),
                  one.why === null ? expunged : written(one.why),
                  one.why === null ? null : removingReason(view, { at: "numbers", said: one.said }),
                ),
              }),
            ),
          ),
      valueIn(read)?.next != null ? small(said("screen.docket.more")) : null,
      owns(view) === true
        ? together(
            subsection("screen.docket.numbers-say", saying(view)),
            subsection("screen.docket.finding-say", sayingFinding(view)),
          )
        : null,
    ),
    { means: "screen.docket.numbers-means" },
  );
}

// ---- deleting a document ----

/** Deleting one document, unlawful to hold, from an edition or from all of them: what would happen is told before it is
 *  signed. The copy an entry carries is deleted at the entry. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export function deleting(view: DocketView): View | null {
  if (owns(view) !== true) return null;
  const { memory, readings, remember } = view;
  const read = asked(readings.deleteFrom);
  const all = editionsIn(view);
  const newest = newestIn(view);
  return section(
    "screen.docket.delete",
    layout(
      "stack",
      note("screen.docket.delete-say"),
      preparing(view, "delete", {
        label: "screen.docket.delete-begin",
        means: "screen.docket.delete-begin-means",
        fields: (at) =>
          together(
            note("screen.docket.delete-first"),
            field({
              name: `${at}-edition`,
              label: "screen.docket.delete-edition",
              takes: { one: all.map(({ edition }) => ({ value: String(edition), words: editionSaid(edition) })) },
              choices: "menu",
              atOnce: { stands: memory.deleting ?? "", choose: (value) => remember({ deleting: value }) },
            }),
            memory.deleting === null
              ? null
              : state(read, (page) => {
                  const { materials } = factsOf(page);
                  return materials.length === 0
                    ? note("screen.docket.delete-nothing")
                    : field({
                        name: `${at}-document-${memory.deleting}`,
                        label: "screen.docket.delete-document",
                        takes: {
                          one: materials.map((one) => ({
                            value: one.sha256 as string,
                            // Two may have one title or none, and nothing takes a deletion back.
                            words: line(materialCalled(one), called(shortOf(one.sha256))),
                          })),
                        },
                        choices: "menu",
                      });
                }),
            all.length > 1
              ? field({
                  name: `${at}-from`,
                  label: "screen.docket.delete-from",
                  takes: {
                    one: [
                      { value: "one", words: said("screen.docket.delete-from-one") },
                      {
                        value: "all",
                        words: said({ key: "screen.docket-public.every-edition", values: { edition: newest } }),
                      },
                    ],
                  },
                  choices: "plain",
                })
              : null,
            publicReason(at, "screen.docket.delete-reason-help"),
          ),
        asked: (given, at) => {
          const material = given.chosen(`${at}-document-${memory.deleting}`);
          const from = all.length > 1 ? given.chosen(`${at}-from`) : "one";
          if (memory.deleting === null || material === null) return missing("screen.docket.delete-document-needed");
          if (from === null) return missing("screen.docket.delete-from-needed");
          const reason = reasonGiven(given, at);
          return typeof reason === "string"
            ? {
                ...{ place: "deletion", case: caseIdOf(view), reason, ground: { is: "unlawful_to_hold" } },
                what: { material, from: from === "all" ? { through: newest } : Number(memory.deleting) },
              }
            : reason;
        },
      }),
      small(said("screen.docket.delete-record")),
    ),
    { means: "screen.docket.delete-means" },
  );
}
