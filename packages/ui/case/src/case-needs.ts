// What a case still needs before it could be published, each in words, with where in it and the way to mend it. The checks
// decide; nothing is judged here.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseWant } from "@civicsmith/slice-case-check-forms";
import type { StatementKind } from "@civicsmith/slice-case-document";
import type { EditionRefusal } from "@civicsmith/slice-publication";
import {
  called,
  identifier,
  layout,
  type Phrase,
  row,
  said,
  section,
  thing,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { actFits, actOfFits } from "./case-acts.ts";
import { contribution } from "./case-credits.ts";
import { checkingAgain, type Fault, faultMended, mending, under } from "./case-mending.ts";
import {
  type CaseView,
  type Draft,
  documentsHeld,
  type Evidence,
  evidenceOf,
  findingHere,
  isChecked,
  isObservation,
  isOpenTo,
  materialHere,
  projectOf,
  questionByKey,
} from "./case-seen.ts";
import { OPS } from "./ops.ts";
import { asked, biasOf, courtOver, documentAmong, isOwner, line, small, unreadSaid, valueIn, way } from "./parts.ts";
import { actNoticed, chosenRules, isOfRules, rulesHere } from "./rules-seen.ts";
import { actInCase, actNamed, ruleCalled, ruleNamed } from "./rules-stated.ts";

/** Under which heading of this page each thing is mended that is mended here. */
const HERE: Readonly<Partial<Record<Fault["check"], Phrase>>> = {
  no_relied_on_finding: "screen.case.findings",
  finding_below_bar: "screen.case.findings",
  finding_unsupported: "screen.case.findings",
  person_without_basis: codeWord("case-document", "people"),
  person_fact_not_quoted: codeWord("case-document", "people"),
  contradiction_undisclosed: "screen.case.tensions",
  calculation_not_borne_out: "screen.case.findings",
  claim_not_shown: "screen.case.findings",
  conclusion_contradicted: "screen.case.tensions",
  metadata_missing: "screen.case.details",
  framing_carried: "screen.case.each-sentence",
  not_factual: "screen.case.each-sentence",
};
/** A calculation by its id, which leads to its page. */
export const calculationNamed = (id: string): View =>
  thing({ kind: "calculation", id, name: identifier(id), card: [said(codeWord("basis", "calculation"))] });
const PARTS: Readonly<Record<"account" | StatementKind, Phrase>> = {
  account: codeWord("case-document", "account"),
  says: codeWord("case-document", "says"),
  why_this_subject: codeWord("case-document", "why_this_subject"),
  scope: codeWord("case-document", "scope"),
  left_out: codeWord("case-document", "left_out"),
  acknowledgment: "screen.case.bias",
  what_changed: codeWord("case-document", "what_changed"),
};

/** A place in a case as a fault names it, with what else it says. */
type Place = Pick<
  Fault,
  "finding" | "leg" | "axis" | "material" | "calculation" | "part" | "sentence" | "exclusion" | "contradiction" | "hour"
> &
  Partial<{ readonly name: string | null; readonly why: EditionRefusal | null }>;
/** Where in the case a fault lies, as far as it says. `named` is what a finding of the evidence is called. */
export function placeSaid(fault: Place, facts: Evidence | null, named: (finding: string) => View): View {
  const title =
    fault.material === null ? null : (facts?.materials?.find(({ sha256 }) => sha256 === fault.material)?.title ?? null);
  const { name = null, why = null } = fault;
  return line(
    fault.finding === null ? null : named(fault.finding),
    fault.leg === null ? null : said({ key: "screen.published.leg-of", values: { n: fault.leg + 1 } }),
    fault.axis === null ? null : said(codeWord("basis", fault.axis)),
    fault.material === null ? null : title === null ? said("screen.document.a-document") : called(title),
    fault.calculation === null ? null : calculationNamed(fault.calculation),
    fault.part === null ? null : said(PARTS[fault.part]),
    fault.sentence === null ? null : said({ key: "screen.case.sentence-at", values: { n: fault.sentence + 1 } }),
    fault.exclusion === null ? null : said({ key: "screen.case.in-exclusion", values: { n: fault.exclusion + 1 } }),
    fault.contradiction === null
      ? null
      : said({ key: "screen.case.in-conflict-words", values: { n: fault.contradiction + 1 } }),
    name === null ? null : written(name),
    fault.hour === null ? null : said(codeWord("case-judging", fault.hour)),
    why === null ? null : said(codeWord("publication.edition-refusal", why)),
  );
}

/** The facts that the places of a fault of a draft's check are of: those of its copy, `null` while that isn't drawn or a
 *  finding of it moved since. */
function factsDrawn(view: CaseView): Evidence | null {
  const drawn = valueIn(view.readings.copy)?.copy.drawn;
  return drawn?.drawn === true && drawn.moved.length === 0 ? evidenceOf(view) : null;
}
/** The act and the rule that a fault names by themselves, whatever the draft's rules are since; `null` for any other. The
 *  words for them are those of the case, where it has them, and else the record's. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
function aboutSaid(view: CaseView, fault: Fault, facts: Evidence | null) {
  const about = "about" in fault ? fault.about : null;
  if (about === null) return null;
  const id = String(about.determination);
  const one = facts?.determinations?.find(({ determination }) => String(determination) === id);
  const draft = valueIn(view.readings.draft);
  const act = draft === null ? null : valueIn(rulesHere(view, draft).acts.get(id));
  const norm = about.norm === null ? null : String(about.norm);
  const rule = one?.rules?.find((each) => String(each.norm) === norm && each.portion === about.portion);
  return {
    rule,
    says: line(
      norm === null
        ? null
        : rule === undefined
          ? ruleNamed(act, { norm, portion: about.portion })
          : ruleCalled(rule.citedAs, rule.portion),
      one === undefined ? actNamed(id, act) : actInCase(one),
    ),
  };
}
/** Of a fault in what the case states of a rule, or of words that accuse: the finding whose claim it is, the rule, which
 *  leads to its act, and the question or the document. */
function statedPlace(view: CaseView, fault: Fault, facts: Evidence | null): View | null {
  const about = aboutSaid(view, fault, facts);
  const of = "of" in fault ? fault.of : null;
  const { rule } = about ?? {};
  const asks =
    of === null || rule === undefined || "none" in rule
      ? null
      : (rule.questions.find((each) => each.question === of.question)?.asks ?? null);
  const material = of?.material ?? null;
  const title = facts?.materials?.find(({ sha256 }) => sha256 === material)?.title ?? null;
  const claim = facts === null ? null : claimAt(facts, of?.at ?? null);
  if (claim === null && about === null && material === null) return null;
  return line(
    claim === null ? null : findingHere(view, claim),
    about?.says ?? null,
    asks === null ? null : called(asks),
    material === null ? null : title === null ? said("screen.document.a-document") : called(title),
  );
}
/** The question whose claim holds words that accuse, by the path the check gives; `null` for any other place. */
const claimAt = (facts: Evidence, at: string | null): string | null => {
  const place = /^chain\[(\d+)\]\.claim$/.exec(at ?? "")?.[1];
  return place === undefined ? null : (facts.chain?.[Number(place)]?.inquiry ?? null);
};
/** What a reviewer said that the case would carry: nobody of the team words it anew. */
const isComment = (fault: Fault): boolean => "of" in fault && /^comments\[\d+\]/.test(fault.of.at ?? "");
const isClaim = (fault: Fault): boolean => "of" in fault && /^chain\[\d+\]\.claim$/.test(fault.of.at ?? "");

/** One fault. `prepared` are the facts of the prepared text, for a fault found in that, `null` where it isn't read. */
export function faultRow(
  view: CaseView,
  fault: Fault,
  nth: number,
  says: View | null,
  prepared?: Evidence | null,
): View {
  const isUnmade = "unmade" in fault && fault.unmade;
  const words = said(codeWord("review-copies", fault.check));
  // Words that accuse are shown, so that whoever wrote them finds them.
  const at = "of" in fault ? { ...fault, name: fault.of.words } : fault;
  const place = placeSaid(at, prepared === undefined ? evidenceOf(view) : prepared, (finding) => {
    const question = questionByKey(view, finding);
    return question === null ? said("screen.case.a-finding") : findingHere(view, question);
  });
  // What such a fault is of has places of its own, and nothing of these but the words that accuse.
  const isPlaced = !("of" in fault) || fault.of.words !== null;
  const stated = statedPlace(view, fault, prepared === undefined ? factsDrawn(view) : prepared);
  return row({
    key: `fault-${nth}`,
    mark: withIcon("clock"),
    words: isUnmade ? undetermined(words) : words,
    beneath: isUnmade ? said("screen.case.check-unmade") : line(isPlaced ? place : null, stated),
    says: isClaim(fault)
      ? layout("stack", small(said("screen.case.rule-claim-again")), says)
      : isComment(fault)
        ? layout("stack", small(said("screen.case.comment-accuses")), says)
        : says,
  });
}

/** The way to the page of a document of which it isn't said how it reached the team, where that is said; for an owner to
 *  whom the evidence names it. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
function sayingWhoGave(view: CaseView, fault: Fault): View | null {
  if (fault.check !== "custody_incomplete" || !isOwner(view)) return null;
  const id = materialHere(view, fault.material)?.document ?? null;
  return id === null || isObservation(id)
    ? null
    : small(
        thing({
          ...{ kind: "document", id, name: said("screen.case.say-who-gave") },
          card: [said("screen.intake.document-card")],
        }),
      );
}

/** Where on Case a fault is mended, and what is done about it there. */
function faultHere(view: CaseView, draft: Draft, fault: Fault): View {
  const here = fault.part !== null ? PARTS[fault.part] : (HERE[fault.check] ?? null);
  return layout(
    "stack",
    here === null ? null : small(under(here)),
    sayingWhoGave(view, fault),
    fault.check === "conclusion_contradicted" ? small(said("screen.case.contradicted-where")) : null,
    faultMended(view, draft, fault),
  );
}

/** Something wanted; `says` is what is done about it. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function wantRow(view: CaseView, draft: Draft, want: CaseWant, at: number, says: View | null): View {
  const document =
    "document" in want
      ? want.document
      : want.want === "how_they_know" && !isObservation(want.material)
        ? want.material
        : null;
  const finding = "finding" in want ? want.finding : null;
  const entry =
    want.want === "in_your_sight" ? (draft.parts.findings.words ?? []).findIndex(({ key }) => key === want.entry) : -1;
  return row({
    key: `want-${at}`,
    mark: withIcon("clock"),
    words: said(codeWord("case-checks.want", want.want)),
    beneath: line(
      finding === null ? null : findingHere(view, finding),
      entry < 0 ? null : said({ key: "screen.published.finding", values: { n: entry + 1 } }),
      document === null ? null : documentAmong(documentsHeld(view), document),
      "for" in want ? contribution(view, want.for) : null,
      want.want === "how_they_know" && document === null
        ? contribution(view, { observation: want.material } as Parameters<typeof contribution>[1])
        : null,
      "leg" in want ? said({ key: "screen.published.leg-of", values: { n: want.leg + 1 } }) : null,
      want.want === "calculation_stated" ? calculationNamed(want.calculation) : null,
      want.want === "act_told_apart" ? actOfFits(view, draft, want) : null,
      want.want === "calculation_stated" ? said(codeWord("case-checks", want.why)) : null,
      want.want === "readable" ? said(codeWord("review-copies.evidence-part", want.part)) : null,
    ),
    says: want.want === "act_told_apart" ? layout("stack", actFits(view, want), says) : says,
  });
}

/** What the case still needs: for an owner by every check as the record stands now, for anybody else as the draft's copy
 *  was drawn, less what only owners may be told. That it needs nothing is said only where every check was made. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export function needs(view: CaseView, draft: Draft): View {
  const { check, copy } = view.readings;
  const isTheirs = isChecked(view, draft);
  const read = isTheirs ? asked(check) : asked(copy);
  const checked = isTheirs ? valueIn(check)?.given : undefined;
  const drawn = isTheirs ? undefined : valueIn(copy)?.copy.missing;
  const rows: readonly View[] = [
    ...(checked?.wants ?? []).map((one, at) => wantRow(view, draft, one, at, mending(view, draft, one))),
    ...(checked?.faults ?? drawn?.missing ?? []).map((one, at) => faultRow(view, one, at, faultHere(view, draft, one))),
  ];
  const isWhole = checked !== undefined ? checked.ready : drawn?.judged === "whole" && !drawn.more;
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  const waits = (checked?.notices ?? []).flatMap((one) =>
    one.notice === "waits_for_publication" && isOfRules(one) ? [actNoticed(one)] : [],
  );
  const nothing = chosenRules(draft).some(({ determination }) => waits.includes(determination))
    ? "screen.case.needs-nothing-rule-waits"
    : "screen.case.needs-nothing";
  return section(
    "screen.case.needs",
    layout(
      "stack",
      unreadSaid(read),
      rows.length > 0 && isOpenTo(view, draft) && isTheirs
        ? courtOver(view, OPS.acknowledgeForCase, OPS.saySoldText)
        : null,
      rows.length === 0 ? null : layout("sheet", ...rows),
      read.is !== "read"
        ? null
        : rows.length === 0
          ? layout("note", said(isWhole ? nothing : "screen.case.needs-untold"))
          : null,
      rows.length > 0 && drawn?.judged === "undetermined" ? small(said("screen.case.needs-untold")) : null,
      drawn?.more === true ? small(said("screen.case.needs-more")) : null,
      checked !== undefined && !checked.foreseen ? small(said("screen.case.not-foreseen")) : null,
      isTheirs
        ? layout("stack", small(said("screen.publish.check-again-say")), layout("acts", checkingAgain(view, "needs")))
        : null,
      small(said("screen.case.needs-never-block")),
    ),
    { means: "screen.case.needs-means" },
  );
}

/** The way to the declared bias of the draft's project. */
export const toBias = (view: CaseView): View =>
  layout("links", way(biasOf(projectOf(view.address)), "screen.case.to-bias"));
