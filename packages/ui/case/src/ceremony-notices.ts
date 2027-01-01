// What an owner is shown of a case before they prepare it and before they sign, which refuses nothing: each with what it
// is about and all it says.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import {
  called,
  day,
  explained,
  identifier,
  layout,
  list,
  machineWork,
  moment,
  row,
  said,
  section,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { calculationNamed, placeSaid } from "./case-needs.ts";
import { outcomeCalled, outWhy } from "./case-outcomes.ts";
import { evidenceOf, findingHere, questionByKey, workedQuestion } from "./case-seen.ts";
import { endedSaid, isOfLeftOut } from "./ceremony-left-out.ts";
import { type CeremonyView, checkedIn, materialNamed, noticesIn, theirsIn } from "./ceremony-seen.ts";
import {
  asked,
  byAndWhen,
  docketOf,
  joined,
  line,
  member,
  note,
  publicCase,
  sentences,
  small,
  unreadSaid,
  way,
  wentFrom,
} from "./parts.ts";
import { isOfRules } from "./rules-seen.ts";

/** Those that would tell something of a source, which stand together; the tensions, the events of the timeline, what seems
 *  to be marked wrongly, the suggestions set aside and what was left out have sections of their own, and what is told of rules stands with those (`ceremony-rules.ts`). */
const OF_SOURCES = [
  "source_shown",
  "shown_genuine_by",
  "told_before",
  "came_in_today",
  "no_timestamp_to_show",
  "judge_by_reading",
  "left_out",
] as const;
const ELSEWHERE = ["conflict_stated", "marking_seems", "suggestion_aside", "timeline_events"] as const;
const isAmong = (all: readonly string[], one: CaseNotice): boolean => all.includes(one.notice);

const documentHere = materialNamed;
/** Where a name stands in the case, by the finding of the evidence, the part and the sentence. */
const placeHere = (
  view: CeremonyView,
  one: Extract<CaseNotice, { readonly notice: "name_in_small_letters" | "words_to_check" | "flag_open" }>,
): View =>
  placeSaid({ ...one, hour: null, name: null }, evidenceOf(view), (finding) => {
    const question = questionByKey(view, finding);
    return question === null ? said("screen.case.a-finding") : findingHere(view, question);
  });
const editionOf = (at: { readonly case: string; readonly edition: number }): View =>
  way(publicCase(at.case, at.edition), {
    key: "screen.published.edition",
    values: { edition: at.edition },
  } as Parameters<typeof way>[1]);

/** What it is that rests on what is left. */
function leftOf(view: CeremonyView, what: Extract<CaseNotice, { readonly notice: "rests_on_what_is_left" }>["what"]) {
  if ("leg" in what)
    return line(findingHere(view, what.finding), said({ key: "screen.published.leg-of", values: { n: what.leg + 1 } }));
  if ("conflictsOn" in what) return findingHere(view, what.conflictsOn);
  if ("calculation" in what) return calculationNamed(what.calculation, workedQuestion(view, what.calculation));
  if ("timelineOf" in what) {
    const name = checkedIn(view)?.concerns.find(({ entity }) => entity === what.timelineOf)?.name;
    return name === undefined ? identifier(what.timelineOf) : called(name);
  }
  if ("carried" in what) return outcomeCalled(view, String(what.carried));
  return identifier("event" in what ? what.event : what.determination);
}

const broughtBy = (view: CeremonyView) =>
  (noticesIn(view) ?? []).flatMap((one) => (one.notice === "brought_by_rules" ? one.documents : []));
/** How many of the documents go in only because what Civicsmith states of a rule rests on them, and which. */
function broughtIn(view: CeremonyView): View | null {
  const all = broughtBy(view);
  return all.length === 0
    ? null
    : layout(
        "stack",
        small(said({ key: "screen.publish.brought-by-rules", values: { count: all.length } })),
        list(all.map((document) => documentHere(view, document))),
      );
}

/** What a notice says beyond its own sentence. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
function detail(view: CeremonyView, one: CaseNotice): View | null {
  switch (one.notice) {
    // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
    case "brought_by_rules":
      return list(one.documents.map((document) => documentHere(view, document)));
    // canon:yrg26k — The publishing warning says the case republishes these documents in full, and that judging whether it may is the team's
    case "republishes":
      return layout("stack", list(one.documents.map((document) => documentHere(view, document))), broughtIn(view));
    case "covered":
      return layout(
        "stack",
        small(joined(one.covered.map((what) => said(codeWord("case-facts", what))))),
        one.leftOut.length === 0
          ? null
          : small(
              sentences(
                said("screen.publish.covered-left-out"),
                joined(one.leftOut.map((what) => said(codeWord("redaction", what)))),
              ),
            ),
        one.unread ? small(said("screen.publish.covered-unread")) : null,
        one.publicElsewhere ? note("screen.publish.covered-elsewhere") : null,
        one.fingerprintPublic ? note("screen.publish.covered-fingerprint") : null,
      );
    case "person_facts":
      return layout(
        "stack",
        one.facts.length === 0
          ? note("screen.publish.facts-none")
          : small(sentences(said("screen.publish.facts-said"), called(one.facts.join(", ")))),
        one.beside.length === 0
          ? null
          : small(sentences(said("screen.publish.facts-beside"), called(one.beside.join(", ")))),
        note("screen.publish.facts-read"),
        one.facts.length === 0 ? null : note("screen.publish.facts-stated"),
      );
    case "public_by_word":
      return small(line(member(one.by), called("address" in one.where ? one.where.address : one.where.office)));
    case "source_shown":
      return list(
        one.shown.map((shown) =>
          line(
            sentences(
              said(shown.is === "pseudonym" ? codeWord("inbox", shown.is) : codeWord("sources", shown.is)),
              called(shown.value),
            ),
            said(shown.basis === "consent" ? "screen.publish.by-consent" : "screen.publish.already-public"),
            shown.basis !== "already_public"
              ? null
              : "document" in shown.where
                ? documentHere(view, shown.where.document)
                : identifier(shown.where.address),
          ),
        ),
      );
    case "shown_genuine_by":
      return layout(
        "stack",
        small(line(said(codeWord("case-facts", one.shown.by)), written(one.shown.who), written(one.shown.how))),
        small(sentences(said("screen.publish.said-by"), member(one.by))),
      );
    case "taken_from_the_last":
      return small(line(editionOf(one.at), way(docketOf(one.at.case), "screen.case.to-docket")));
    case "came_in_today":
      return small(day(one.day));
    case "told_before":
      return small(editionOf(one.at));
    case "no_timestamp_to_show":
      return small(
        one.due === null
          ? said("screen.publish.timestamp-none-owed")
          : sentences(said("screen.publish.timestamp-due"), moment(one.due)),
      );
    case "judge_by_reading":
      return small(
        line(
          "document" in one.what ? documentHere(view, one.what.document) : null,
          "finding" in one.what ? findingHere(view, one.what.finding) : null,
          said(codeWord("case-checks", one.what.in)),
          "item" in one.what ? said({ key: "screen.publish.item-at", values: { n: one.what.item + 1 } }) : null,
        ),
      );
    case "names_in_a_row":
      return small(joined(one.names.map((name) => called(name))));
    case "name_in_small_letters":
      return small(line(called(one.name), placeHere(view, one)));
    case "words_to_check":
      return small(line(called(one.says), placeHere(view, one)));
    case "flag_open": {
      const says = small(line(placeHere(view, one), explained(one.says)));
      return one.machine ? machineWork(null, says) : says;
    }
    case "left_out":
      return small(said(codeWord("case-evidence", one.what)));
    case "released_from_hold":
      return list(
        one.releases.map((release) =>
          release.how === "members"
            ? line(
                byAndWhen(null, String(release.at)),
                ...release.words.map(({ by, reason }) => sentences(member(String(by)), written(String(reason)))),
              )
            : line(
                byAndWhen(null, String(release.at)),
                said("screen.publish.released-by-check"),
                called(String(release.engine)),
              ),
        ),
      );
    case "not_included":
      return small(said(codeWord("case-checks", one.why)));
    case "passages_only":
      return small(line(called(one.citedAs), said(codeWord("case-facts", one.access))));
    case "search_left_out":
      return small(identifier(one.look));
    case "conflicts_not_looked_for":
      return list(one.findings.map((finding) => findingHere(view, finding)));
    case "bias_debt":
      return small(said(codeWord("case-checks", one.stands)));
    case "rests_on_another_team":
      return small(
        line(
          said({ key: "screen.published.leg-of", values: { n: one.leg + 1 } }),
          said(one.shownTheirs ? "screen.publish.theirs-shown" : "screen.publish.theirs-not-shown"),
          one.openIssues === 0
            ? null
            : said({ key: "screen.publish.theirs-issues", values: { count: one.openIssues } }),
          one.publisherRemoved ? said("screen.publish.theirs-removed") : null,
        ),
      );
    case "outcome_left_out":
      return layout("stack", small(outcomeCalled(view, one.carried)), outWhy(view, one, one.determination));
    // One of a determination stands with the rules (`isOfRules`), as does what showed one no more.
    case "waits_for_publication":
      return "carried" in one.what ? small(outcomeCalled(view, String(one.what.carried))) : null;
    case "shown_no_more":
      return "carried" in one.of ? small(outcomeCalled(view, one.of.carried)) : null;
    case "rests_on_what_is_left":
      return layout("stack", small(leftOf(view, one.what)), wentFrom(view, one.removed));
    case "method_note":
    case "calculation_inputs_moved":
      return small(calculationNamed(one.calculation, workedQuestion(view, one.calculation)));
    case "bar_not_set":
      return small(said(codeWord("basis", one.axis)));
    case "timeline_left_out":
      return small(said({ key: "screen.publish.events", values: { count: one.events } }));
    case "duty_ended":
      return endedSaid(view, one);
    case "machine_drafted":
      return small(joined(one.parts.map((part) => said(codeWord("case-document", part as never)))));
    case "credited_to_the_team":
      return small(said({ key: "screen.publish.members", values: { count: one.members } }));
    case "opens_weeks":
      return small(joined(one.weeks.weeks.map((week) => called(String(week)))));
    default:
      return null;
  }
}

function noticeRow(view: CeremonyView, one: CaseNotice, at: number): View {
  return row({
    key: `notice-${at}`,
    mark: withIcon(one.notice === "source_shown" || one.notice === "fetched_signed_in" ? "outward" : "mark"),
    words: said(codeWord("case-checks.notice", one.notice)),
    beneath: line(
      "document" in one ? documentHere(view, one.document) : null,
      // Where a name stands is told by the case's own keys (`placeHere`), and not by its questions.
      one.notice !== "name_in_small_letters" &&
        one.notice !== "words_to_check" &&
        "finding" in one &&
        typeof one.finding === "string"
        ? findingHere(view, one.finding)
        : null,
    ),
    says: detail(view, one),
  });
}

const rows = (view: CeremonyView, all: readonly CaseNotice[]): View | null =>
  all.length === 0 ? null : layout("sheet", ...all.map((one, at) => noticeRow(view, one, at)));

/** What the case would tell of a source, why it may, and what only a reader can judge of that. */
export function ofSources(view: CeremonyView): View {
  const all = noticesIn(view);
  const theirs = (all ?? []).filter((one) => isAmong(OF_SOURCES, one));
  return section(
    "screen.publish.sources",
    layout(
      "stack",
      all === null ? unreadSaid(asked(view.readings.check)) : null,
      rows(view, theirs),
      all !== null && theirs.length === 0 ? note("screen.publish.sources-none") : null,
      small(said("screen.publish.sources-withdrawn")),
    ),
    { means: "screen.publish.sources-means" },
  );
}

/** Everything else the owner is told and nothing waits for: neither what stands with the rules or with what the case leaves out, nor what only their
 *  statements bring where that is counted among what the case republishes. */
export function otherNotices(view: CeremonyView): View | null {
  const all = noticesIn(view) ?? [];
  const isCounted = all.some(({ notice }) => notice === "republishes");
  const others = all.filter(
    (one) =>
      !isAmong([...OF_SOURCES, ...ELSEWHERE], one) &&
      !isOfRules(one) &&
      !isOfLeftOut(one) &&
      !(isCounted && one.notice === "brought_by_rules"),
  );
  return others.length === 0
    ? null
    : section(theirsIn(view) === null ? "screen.publish.notices" : "screen.publish.notices-agree", rows(view, others), {
        means: "screen.publish.notices-means",
      });
}
