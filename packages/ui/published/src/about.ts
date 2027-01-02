// What a case says of itself beside its findings: its account and timeline, whom it names, what it leaves out, what it
// discloses, the bias it was made under, and everything else its signed text states.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseOutcome } from "@civicsmith/slice-case-document";
import type { CaseMoment, RiskTier, TimelineItem } from "@civicsmith/slice-case-facts";
import {
  article,
  called,
  identifier,
  lanes,
  layout,
  list,
  lit,
  madeBy,
  facts as namesWithValues,
  type Phrase,
  paragraph,
  recreated,
  row,
  said,
  section,
  strong,
  subsection,
  tension,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { account, type Cited, citeCalled, documentCalled, findingCalled, numberOf, shown } from "./cites.ts";
import type { Facts } from "./facts.ts";
import { notInIt } from "./left-out.ts";
import { caseWhen, credited, dayWithin, joined, layer, line, named, sentences, when, worldTime } from "./parts.ts";
import { isCuredAfter, isEarlier, officeOf, partSaid, readAlone, ruleCalled, type Shown } from "./rules.ts";

/** The parts of a case these draw, each `null` where a draft doesn't have it yet. */
export type Some = { readonly [K in keyof Facts]?: Facts[K] | null };
/** Draws a part, where there is one. */
const part = <K extends keyof Facts>(
  facts: Some,
  name: K,
  draw: (value: NonNullable<Facts[K]>) => ViewPart,
): ViewPart => (facts[name] == null ? null : draw(facts[name] as NonNullable<Facts[K]>));

type Event = { readonly item: TimelineItem; readonly at: number; readonly ours: boolean };
/** What they did and what the team did, in one order and never mixed; what has no date is listed apart. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
export const timelineOf = (facts: Some & Cited): ViewPart =>
  part(facts, "timeline", ({ theyDid, weDid }) => {
    const all: readonly Event[] = [
      ...theyDid.map((item, at) => ({ item, at, ours: false })),
      ...weDid.map((item, at) => ({ item, at, ours: true })),
    ];
    if (all.length === 0) return null;
    const source = ({ item: { source: from } }: Event): View =>
      from === "team_record" ? said(codeWord("case-facts", "team_record")) : documentCalled(facts, from.material);
    const dated = all
      .flatMap((one) => (one.item.when === null ? [] : [{ ...one, when: one.item.when }]))
      .sort(({ when: a }, { when: b }) => (a.value < b.value ? -1 : a.value > b.value ? 1 : 0));
    const undated = all.filter(({ item }) => item.when === null);
    return section(
      "screen.published.timeline",
      together(
        dated.length === 0
          ? null
          : lanes({
              theirs: codeWord("case-document", "they_did"),
              ours: codeWord("case-document", "we_did"),
              events: dated.map((one) => ({
                key: `${one.ours ? "we" : "they"}-${one.at}`,
                when: worldTime(one.when),
                what: written(one.item.what),
                says: source(one),
                ours: one.ours,
              })),
            }),
        undated.length === 0
          ? null
          : together(
              layout("small", said("screen.published.timeline-undated")),
              list(
                undated.map((one) =>
                  line(
                    strong(said(codeWord("case-document", one.ours ? "we_did" : "they_did"))),
                    written(one.item.what),
                    source(one),
                  ),
                ),
              ),
            ),
      ),
    );
  });

/** Whom the case names, and why each of them matters to it. */
export const peopleOf = (facts: Some & Cited): ViewPart =>
  part(facts, "people", (people) =>
    people.length + (facts.personFacts ?? []).length === 0
      ? null
      : article({
          key: "people",
          over: codeWord("case-document", "people"),
          body: list([
            ...people.map(({ name, title, basis, beside, cites }) =>
              sentences(
                // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
                strong(called([name, title].filter(Boolean).join(", "))),
                said(codeWord("case-document", basis)),
                cites.length === 0
                  ? null
                  : together(
                      called("("),
                      joined(
                        cites.map((cite) => citeCalled(facts, cite)),
                        "; ",
                      ),
                      called(")"),
                    ),
                beside == null ? null : sentences(said("screen.published.person-beside"), written(beside)),
              ),
            ),
            // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
            ...(facts.personFacts ?? []).map(({ fact, why, cites }) =>
              sentences(
                said("screen.published.person-fact"),
                strong(written(fact)),
                named("screen.published.reason", written(why)),
                together(
                  called("("),
                  joined(
                    cites.map((cite) => citeCalled(facts, cite)),
                    "; ",
                  ),
                  called(")"),
                ),
              ),
            ),
          ]),
        }),
  );

/** What the case leaves out, who wrote that, and who else read it. */
// canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
// canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
export const leftOutOf = (facts: Facts): View => {
  const { statementWriter: writer } = facts;
  return section(
    "screen.published.left-out",
    together(
      account(facts, facts.statements.left_out),
      exclusionsOf(facts.exclusions),
      layout(
        "small",
        "undetermined" in writer
          ? undetermined(said("screen.published.writer-untold"))
          : named(
              "screen.published.written-by",
              credited(writer.by),
              called(" · "),
              said(codeWord("case-document", writer.from)),
            ),
        called(" · "),
        named("screen.published.published-by", credited(facts.publisher)),
      ),
      subsection("screen.published.who-else-read", readers(facts.acknowledgments)),
      notInIt(facts),
    ),
    { means: "screen.published.left-out-means" },
  );
};
export const exclusionsOf = (exclusions: Facts["exclusions"]): ViewPart =>
  exclusions.length === 0
    ? null
    : list(exclusions.map(({ what, why }) => together(strong(called(what)), called(": "), written(why))));

/** Three states: who read it, that nobody but its author did, and that the document can't say. The publisher's own
 *  reading stands in no list and is counted, and so are those the record can't tell of. */
function readers({ read, leftOut: { publisher, undetermined: unknown } }: Facts["acknowledgments"]): View {
  const listed = read.length > 0;
  return together(
    listed
      ? layout(
          "sheet",
          ...read.map(({ by, at }) => row({ mark: withIcon("accepted"), words: calledBy(by), beneath: when(at) })),
        )
      : null,
    publisher === 0 || (!listed && unknown === 0) ? null : layout("note", said("screen.published.readers-publisher")),
    unknown !== 0
      ? undetermined(said(listed ? "screen.published.readers-more-untold" : "screen.published.readers-untold"))
      : listed
        ? null
        : layout(
            "note",
            said(publisher === 0 ? "screen.published.readers-none" : "screen.published.readers-publisher-alone"),
          ),
  );
}
/** A member as they chose to be credited, or a reader outside the team by the name on their invitation. */
const calledBy = (who: Facts["acknowledgments"]["read"][number]["by"]): View =>
  "recipient" in who ? called(who.recipient) : credited(who);

/** The contradictions the case discloses, each with both its sides, or with the one it can show; and, with none too, how
 *  far they were looked for. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:g2hjvc — The disclosure reaches one level, and says so
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export const contradictionsOf = (facts: Some & Cited): ViewPart =>
  part(facts, "contradictions", (all) =>
    section(
      "screen.published.contradictions",
      together(
        layout("note", said("screen.published.contradictions-reach")),
        notLookedThrough(facts),
        all.length === 0
          ? layout("note", said("screen.published.contradictions-none"))
          : together(...all.map((held) => contradictionOf(facts, held))),
      ),
      { means: "screen.published.contradictions-means" },
    ),
  );

/** The findings beneath those the case puts forward, which were not looked through: those of its chain, and those a leg
 *  names of a published edition or of another team, which no chain holds. One the page can't show is told of, unnamed.
 *  Without the case's own findings or its chain nobody can tell which stand beneath, and the page says that they are
 *  missing. */
// canon:g2hjvc — The disclosure reaches one level, and says so
function notLookedThrough(facts: Cited): ViewPart {
  const { findings, chain } = facts;
  if (findings === null || chain === null) return null;
  const named = new Map<string, View>();
  for (const { key, question } of chain) if (numberOf(facts, key) === null) named.set(key, written(question));
  let unshown = false;
  for (const leg of chain.flatMap(({ legs }) => legs)) {
    if ("published" in leg) {
      const { finding, case: of, edition } = leg.target;
      named.set(JSON.stringify([of, edition, finding]), findingElsewhere(finding, of, edition, leg.published.address));
    } else if ("accepted" in leg) {
      const { team, case: of, edition, recreated: how, address } = leg.accepted;
      const { finding } = leg.target;
      named.set(
        JSON.stringify([team, of, edition, finding]),
        // canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
        madeBy(
          { by: "elsewhere", team: called(team) },
          line(
            findingElsewhere(finding, of, edition, address),
            recreated(how === "recreated" ? "recreated" : "in_part"),
          ),
        ),
      );
    } else if (leg.target.kind === "inquiry") {
      const { inquiry: asked } = leg.target;
      if (!chain.some(({ inquiry }) => inquiry === asked)) unshown = true;
    }
  }
  return together(
    named.size === 0
      ? null
      : together(layout("note", said("screen.published.contradictions-beneath")), list([...named.values()])),
    unshown ? layout("note", said("screen.published.contradictions-unshown")) : null,
  );
}
/** A finding that stands in an edition elsewhere, and where that is read. */
const findingElsewhere = (finding: string, of: string, edition: number, address: string): View =>
  line(
    said({ key: "screen.published.contradictions-finding", values: { finding } }),
    called(of),
    said({ key: "screen.published.edition", values: { edition } }),
    identifier(address),
  );

function contradictionOf(facts: Cited, held: Facts["contradictions"][number]): View {
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  const side = (one: (typeof held.sides)[number] | { readonly notCarried: true }): View =>
    "says" in one
      ? sentences(
          together(written(one.says), called(" ("), citeCalled(facts, one.at), called(")")),
          one.notInText === true ? said("screen.published.side-amount-entered") : null,
          one.beneathNotInText === true ? said("screen.published.side-amount-entered-beneath") : null,
        )
      : said("screen.published.side-not-carried");
  const [first, second] = held.sides;
  const hidden = held.standing === "not_shown";
  // No finding rests on a rule by which an act is judged, or on an event of the timeline.
  const isOfRule = hidden && first.at.to === "determination";
  const isOfEvent = hidden && first.at.to === "timeline";
  // Of a draft nobody may have acknowledged it yet.
  const acknowledged: typeof held.acknowledged | null | undefined = held.acknowledged;
  return layout(
    hidden ? "box" : "stack",
    paragraphLine(
      tension(
        said(
          isOfRule
            ? "screen.published.contradictions-rule"
            : isOfEvent
              ? "screen.published.contradictions-event"
              : "screen.published.contradictions-say",
        ),
      ),
      strong(
        joined(
          held.findings.map((key) => findingCalled(facts, key)),
          ", ",
        ),
      ),
      said(codeWord("case-document", held.standing)),
    ),
    paragraph(named("screen.published.side-one", side(first))),
    second === undefined ? null : paragraph(named("screen.published.side-other", side(second))),
    hidden
      ? layout(
          "note",
          said(
            isOfRule
              ? "screen.published.side-hidden-rule"
              : isOfEvent
                ? "screen.published.side-hidden-event"
                : "screen.published.side-hidden",
          ),
        )
      : null,
    held.publisherSays === null
      ? null
      : paragraph(named("screen.published.publisher-says", written(held.publisherSays))),
    acknowledged == null
      ? null
      : layout(
          "small",
          named("screen.published.acknowledged-by", credited(acknowledged.by), called(", "), when(acknowledged.at)),
        ),
  );
}

/** The bias the case was made under: its publisher's own account of it first, then each statement in one line with its
 *  reason, and beneath that the whole of it. */
// canon:4vszy2 — The published page shows "The lens this case was produced under"
// canon:yc0jhz — On screen the lens opens collapsed; in print it is always full
// canon:sa8jnn — Every statement in force is printed in the signed case with its reasons
export const lensOf = (facts: Some & Cited, printing: boolean): ViewPart =>
  part(facts, "lens", ({ sets, statements, fingerprint, pinsNotAdopted }) =>
    section(
      "screen.published.lens",
      together(
        part(facts, "statements", ({ acknowledgment }) => account(facts, acknowledgment)),
        sets.length === 0 ? layout("note", said("screen.published.lens-no-set")) : null,
        sets.length > 0 && statements.length === 0 ? layout("note", said("screen.published.lens-none")) : null,
        ...statements.map((one) =>
          layout(
            "box",
            paragraphLine(
              strong(said(codeWord("case-document", one.kind))),
              sentences(said("screen.published.lens-about"), called(one.subject)),
              written(one.justification),
            ),
            layer(
              printing,
              `lens-${one.id}`,
              "screen.published.lens-whole",
              paragraph(written(one.text)),
              one.citations.length === 0 ? null : list(one.citations.map(called)),
              one.withheld === 0
                ? null
                : layout("small", said({ key: "screen.published.lens-withheld", values: { n: one.withheld } })),
            ),
          ),
        ),
        layout("note", said("screen.published.lens-why")),
        // canon:sp591w — Manifest
        namesWithValues([
          [
            "screen.published.lens-sets",
            sets.length === 0
              ? said("screen.published.lens-no-set")
              : list(
                  sets.map(({ set, revision, scope }) =>
                    line(identifier(set), revisionOf(revision), said(codeWord("case-document", scope))),
                  ),
                ),
          ],
          ["screen.published.lens-fingerprint", identifier(fingerprint)],
        ]),
        ...pinsNotAdopted.map(({ set, revision, state }) =>
          layout(
            "small",
            line(
              said("screen.published.lens-pin"),
              identifier(set),
              revisionOf(revision),
              said(codeWord("case-document", state)),
            ),
          ),
        ),
      ),
      { means: "screen.published.lens-means" },
    ),
  );
const revisionOf = (n: number): View => said({ key: "screen.published.revision", values: { n } });

/** The metadata every published work carries. */
// canon:2cw2bn — Every published work product carries the standard metadata
// canon:11j3g7 — The risk classification is included in the evidence package's metadata
// canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
export const detailsOf = (facts: Some): View =>
  layout(
    "sheet",
    ...(
      [
        ["screen.published.area", part(facts, "area", called)],
        [
          "screen.published.addressed",
          part(facts, "addressed", ({ to, for: purpose }) => together(called(to), called(": "), written(purpose))),
        ],
        ["screen.published.contact", part(facts, "team", ({ address }) => identifier(address))],
        // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
        [
          codeWord("case-document", "stakes"),
          part(facts, "stakes", ({ team, matter }) =>
            list([
              named("screen.published.stake-team", signedStake(team)),
              named("screen.published.stake-matter", signedStake(matter)),
            ]),
          ),
        ],
        // Here `null` is said: the project set none.
        [codeWord("review-copies.evidence-part", "bar"), facts.bar === undefined ? null : barOf(facts.bar)],
        ["screen.published.risk", part(facts, "risk", riskOf)],
        [
          "screen.published.related",
          part(facts, "relatedWork", (work) =>
            work.length === 0
              ? said("screen.published.related-none")
              : list(work.map(({ team, title, address }) => line(called(title), called(team), identifier(address)))),
          ),
        ],
      ] as const
    ).flatMap(([name, value]) =>
      value === null ? [] : [row({ words: strong(said(name)), beneath: together(value) })],
    ),
  );

/** A stake as it stood when the case was signed. */
const signedStake = (stake: { readonly says: string; readonly since: CaseMoment } | null): View =>
  stake === null
    ? said("screen.published.stake-none")
    : sentences(written(stake.says), said("screen.front.since"), when(stake.since));
/** The project's bar as the case states it: its letter on each side, when it was declared and why. */
// canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
const barOf = (bar: Facts["bar"]): View =>
  bar === null
    ? said("screen.published.bar-none")
    : together(
        line(
          ...(["capture", "connection"] as const).map((axis) => {
            const letter = bar[axis];
            return named(
              codeWord("basis", axis),
              letter === null ? said("screen.published.bar-unset") : called(letter),
            );
          }),
          sentences(said("screen.front.since"), when(bar.declaredAt)),
        ),
        called(" · "),
        named("screen.published.reason", written(bar.reason)),
      );

const paragraphLine = (...all: readonly ViewPart[]): View => paragraph(line(...all));
const riskOf = (tier: RiskTier): View =>
  tier === "undetermined" ? undetermined(said("screen.published.risk-untold")) : said(codeWord("case-facts", tier));

const STATEMENTS = ["says", "why_this_subject", "scope", "what_changed"] as const;
/** That a case holds two kinds of content, how they are told apart, and, once it is published, whose the opinions are:
 *  nobody confirmed yet how a draft is marked. */
// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
const twoKinds = ({ publisher }: Some): View =>
  layout(
    "note",
    sentences(
      said("screen.published.kinds-two"),
      publisher == null
        ? null
        : together(said("screen.published.kinds-whose"), called(" "), credited(publisher), called(".")),
      publisher == null ? null : said("screen.published.kinds-confirmed"),
    ),
  );
/** What the case says of itself, and the account it gives. */
export const accountOf = (facts: Some & Cited): View =>
  together(
    twoKinds(facts),
    ...STATEMENTS.map((kind) =>
      part(facts, "statements", ({ [kind]: stated }) =>
        stated.length === 0 ? null : section(codeWord("case-document", kind), account(facts, stated)),
      ),
    ),
    part(facts, "account", (stated) =>
      stated.length === 0 ? null : section(codeWord("case-document", "account"), account(facts, stated)),
    ),
  );

/** The rules an outcome is of, each by where the case states it, with the part of it that the case speaks of: the one
 *  that was not followed and, of a cure, that of the later act; and that the dates don't show which came first, where they don't (`cureStands` of
 *  `slice/case-document`). */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
function ofRules(facts: Some, one: CaseOutcome): readonly View[] {
  if (one.is === "success") return [];
  const stated = { ...facts, findings: null, chain: null, materials: null };
  const rule = (
    key: "screen.published.outcome-breach" | "screen.published.outcome-cured_by",
    at: typeof one.breach,
  ) => {
    const its = facts.determinations?.[at.determination]?.rules?.[at.norm];
    const part = its === undefined || "none" in its ? null : partSaid(its.part);
    return layout(
      "small",
      said({ key, values: { judged: "" } }),
      ruleCalled(stated, at),
      ...(part === null ? [] : [called(". "), part]),
    );
  };
  const broke = rule("screen.published.outcome-breach", one.breach);
  if (one.is === "undone") return [broke, ...undoingShown(facts, one)];
  const recorded = layout(
    "small",
    said({ key: "screen.published.outcome-recorded", values: { on: dayWithin(one.on) } }),
  );
  if (one.is === "harm_addressed")
    return one.how === null
      ? [broke, recorded]
      : [broke, layout("small", said(codeWord("case-document", one.how))), recorded];
  return [
    broke,
    rule("screen.published.outcome-cured_by", one.curedBy),
    ...(isCuredAfter(facts, one) ? [] : [layout("small", said("screen.published.outcome-order_not_shown"))]),
    recorded,
  ];
}
/** What shows an act undone, in its document's own words, with the day it gives, once where one place gives both; and what
 *  that says nothing of. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export function undoingShown(
  facts: Some,
  { on, shows, dated }: Extract<CaseOutcome, { is: "undone" }>,
): readonly View[] {
  const stated = {
    facts: { ...facts, findings: null, chain: null, materials: facts.materials ?? null },
    ...{ gone: new Set<string>(), published: false },
  };
  const isOnePlace = JSON.stringify(shows) === JSON.stringify(dated);
  return [
    layout(
      "small",
      said({ key: "screen.published.outcome-undone_by", values: { on: dayWithin(on) } }),
      readAlone(stated, shows),
    ),
    ...(isOnePlace ? [] : [layout("small", said("screen.published.outcome-undone_dated"), readAlone(stated, dated))]),
    layout("small", said("screen.published.outcome-undone_is_not")),
  ];
}

const LEVELS = ["meaning", "content", "documents", "internet"] as const;
/** The parts drawn below that are lists. */
type Listed = "calculations" | "outcomes" | "actions" | "ties" | "thinking" | "comments" | "machineDrafts";
type Kept = readonly (readonly [name: string, title: Phrase, body: ViewPart])[];
/** The rest of what a case states, a layer for each part that says anything; the one that holds the outcome a reader was
 *  brought to stands open, with that outcome lit. */
export function restOf(facts: Some & Cited, printing: boolean, brought: Shown | null): View {
  const toOutcome = brought !== null && "outcome" in brought ? brought : null;
  /** The part of that name, where it lists anything. */
  const several = <K extends Listed>(
    name: K,
    draw: (all: Facts[K]) => View,
  ): readonly [name: string, title: Phrase, body: ViewPart] => [
    name,
    name === "machineDrafts"
      ? "screen.published.machine-drafts"
      : name === "comments"
        ? "screen.published.comments"
        : codeWord("case-document", name),
    part(facts, name, (all) => (all.length === 0 ? null : draw(all as Facts[K]))),
  ];
  const all: Kept = [
    several("calculations", (held) =>
      together(
        ...held.map(
          ({ question, terms: { counts, population, definition }, period, recomputed, disclosed, countsUnfound }) =>
            layout(
              "box",
              strong(written(question)),
              paragraph(named("screen.published.counts", written(counts))),
              // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
              countsUnfound === true ? paragraph(said("screen.published.counts-unfound")) : null,
              population === null ? null : paragraph(named("screen.published.population", written(population))),
              definition === null ? null : paragraph(named("screen.published.definition", written(definition))),
              layout("small", worldTime(period)),
              paragraph(said(codeWord("case-facts.case-calculation.recomputed", recomputed))),
              disclosed === null ? null : paragraph(written(disclosed)),
            ),
        ),
        layout("note", said("screen.published.calculations-whole")),
      ),
    ),
    // Of the earlier form, in which a member found an outcome; the acts whose rules Civicsmith states stand after the
    // findings (`actsOf`).
    [
      "determinations",
      codeWord("case-document", "determinations"),
      (facts.determinations ?? []).filter(isEarlier).map(({ act, norms, cause, by, at }) =>
        layout(
          "box",
          paragraphLine(
            strong(called(act.what)),
            called(officeOf(act)),
            act.when === null ? said("screen.published.no-date") : worldTime(act.when),
            act.actedBy.length === 0 ? null : called(act.actedBy.join(", ")),
          ),
          ...norms.map(({ title, citedAs, portion, outcome, asked, done }) =>
            together(
              paragraphLine(
                called(title),
                called(citedAs),
                portion === null ? null : called(portion),
                strong(said(codeWord("case-document", outcome))),
              ),
              paragraph(named("screen.published.criteria", shown(facts, asked))),
              paragraph(
                done === null
                  ? said("screen.published.done-not-shown")
                  : named("screen.published.condition", shown(facts, done)),
              ),
            ),
          ),
          // An act that fell short of nothing states no cause, and nothing is said of one.
          cause === "not_established" && !norms.some(({ outcome }) => outcome === "noncompliant")
            ? null
            : paragraph(
                named(
                  "screen.published.cause",
                  cause === "not_established" ? said("screen.published.cause-not-established") : shown(facts, cause),
                ),
              ),
          layout("small", line(credited(by), when(at))),
        ),
      ),
    ],
    several("outcomes", (held) =>
      layout(
        "sheet",
        ...held.map((one, place) => {
          const isShown = toOutcome?.outcome === place;
          // Under a new key each time, or it would be brought into view once alone.
          const key = isShown ? `outcome-${place}-${toOutcome.times}` : `outcome-${place}`;
          const words = line(
            strong(said({ key: "screen.published.outcome", values: { item: place + 1 } })),
            // Of any other it is the day of a record or of a document, which what is told of its rules says.
            one.is === "success" ? caseWhen(one.on) : null,
            said(codeWord("case-document", one.is)),
            shown(facts, one),
            credited(one.carriedBy),
          );
          const drawn = row({ key, words, beneath: ofRules(facts, one) });
          return isShown ? lit(drawn, { brings: "keyboard" }) : drawn;
        }),
      ),
    ),
    several("actions", (held) =>
      list(
        held.map((one) =>
          line(
            one.when === null ? said("screen.published.no-date") : worldTime(one.when),
            said(codeWord("case-facts", one.is)),
            written(one.what),
            "reason" in one && one.reason !== null ? named("screen.published.reason", written(one.reason)) : null,
          ),
        ),
      ),
    ),
    [
      "searched",
      codeWord("case-document", "searched"),
      part(facts, "searched", ({ levels, looks, at }) =>
        together(
          layout("small", when(at)),
          namesWithValues(
            LEVELS.map((level) => {
              const { outcome, subjects, looked } = levels[level];
              return [
                codeWord("case-facts", level),
                sentences(
                  said(codeWord("case-facts.search-outcome", outcome)),
                  said({ key: "screen.published.looked-of", values: { looked, all: subjects } }),
                ),
              ];
            }),
          ),
          looks.length === 0
            ? null
            : list(looks.map((one) => line(when(one.at), written(one.asked), written(one.outcome)))),
        ),
      ),
    ],
    several("ties", (held) =>
      list(
        held.map(({ by, at, ties }) =>
          line(
            credited(by),
            ties.length === 0 ? said("screen.published.ties-none") : joined(ties.map(written), "; "),
            when(at),
          ),
        ),
      ),
    ),
    several("thinking", (held) =>
      together(
        layout("note", said("screen.published.thinking-says")),
        list(
          held.map((one) =>
            one.is === "withheld"
              ? sentences(said(codeWord("case-document", "withheld")), said(codeWord("case-document", one.for)))
              : line(
                  said(codeWord("case-document", one.is)),
                  written(one.text),
                  "why" in one && one.why !== null
                    ? typeof one.why === "string"
                      ? written(one.why)
                      : said(codeWord("case-document", one.why.leftOut))
                    : null,
                  "by" in one ? credited(one.by) : null,
                ),
          ),
        ),
      ),
    ),
    several("comments", (held) => list(held.map(({ by, at, text }) => line(calledBy(by), when(at), written(text))))),
    several("machineDrafts", (held) =>
      list(
        held.map(({ part: which, then }) =>
          line(
            typeof which === "string" ? said(codeWord("case-document", which)) : findingCalled(facts, which.finding),
            said(codeWord("case-document", then)),
          ),
        ),
      ),
    ),
  ];
  const held = all.filter(([, , body]) => body !== null && !(Array.isArray(body) && body.length === 0));
  return held.length === 0
    ? together()
    : section(
        "screen.published.more",
        together(
          ...held.map(([name, title, body]) =>
            layer(printing || (name === "outcomes" && toOutcome !== null), `more-${name}`, title, body),
          ),
        ),
      );
}

/** Everything a draft states, a line for each field under the name its format gives it, so that what no part above draws
 *  is told as well. */
export function fieldsOf(facts: object): View {
  const lines = (value: unknown, at: string): readonly View[] => {
    if (typeof value === "object" && value !== null) {
      const parts = Array.isArray(value)
        ? value.map((one, n) => [`${at}[${n}]`, one] as const)
        : Object.entries(value).map(([name, one]) => [at === "" ? name : `${at}.${name}`, one] as const);
      if (parts.length > 0) return parts.flatMap(([name, one]) => lines(one, name));
    }
    const words = typeof value === "string" ? written(value) : called(JSON.stringify(value));
    return [together(identifier(at), called(": "), words)];
  };
  return list(lines(facts, ""));
}
