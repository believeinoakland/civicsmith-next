// The copy itself: what the case leaves out, first, with who else read that; what a publication would still refuse; what
// a reader outside isn't shown; and the draft as they read it.

import { codeWord } from "@civicsmith/edge-words";
import type { StatementKind } from "@civicsmith/slice-case-document";
import {
  act,
  called,
  expunged,
  field,
  fold,
  form,
  layout,
  list,
  origin,
  paragraph,
  row,
  said,
  section,
  strong,
  subsection,
  tag,
  tension,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { placeSaid } from "./case-needs.ts";
import { type Evidence, factsOf } from "./case-seen.ts";
import { SENTENCE_MAX } from "./case-statements.ts";
import { leftOutStated } from "./left-out-stated.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  at,
  byAndWhen,
  caseWhen,
  contributes,
  courtOver,
  credited,
  formDone,
  formOf,
  joined,
  line,
  member,
  missing,
  orNull,
  pairOf,
  sentences,
  sideSays,
  small,
  space,
  told,
  way,
} from "./parts.ts";
import { removingFrom } from "./review-removing.ts";
import { isOpen, type ReviewCopy, type ReviewView, which } from "./review-seen.ts";
import { actsStated } from "./rules-stated.ts";

type Read = Answer<"readReviewCopy">;
type Draft = Answer<"readDraft">;
type Sentence = NonNullable<ReviewCopy["statement"]>["sentences"][number];

/** Sentences as a copy shows them: a fact as it is, anything else with how it is stated. */
const saidIn = (all: readonly Sentence[]): View =>
  list(
    all.map(({ text, as, framed }) =>
      line(
        written(text),
        as === "fact" ? null : tag(codeWord("case-drafts", as)),
        framed ? tag("screen.case.framed", { as: "attention", means: "screen.case.framed-by-help" }) : null,
      ),
    ),
  );

/** Who a reader of the draft is, inside the team or outside it. */
export const readerNamed = (by: Read["readings"]["read"][number]["by"]): View =>
  "member" in by
    ? member(by.member)
    : line(
        by.recipient === null ? expunged : called(by.recipient),
        said("screen.case.outside-reader"),
        sentences(said("screen.review-copy.recorded-by"), member(by.recordedBy)),
      );

/** Who said that they read what the case leaves out; whose reading is left out of that list, how many that is and why;
 *  and saying it oneself. */
// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
// canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
function readings(view: ReviewView, { readings: { writer, read }, copy }: Read, draft: Draft | null): View {
  const { statement } = copy;
  const me = view.me?.member;
  const mine = read.some(({ by }) => "member" in by && by.member === me);
  const may = draft !== null && isOpen(view, draft) && writer !== null && writer !== me && !mine;
  const of = formOf(view, "acknowledge");
  return subsection(
    "screen.case.readers",
    layout(
      "stack",
      read.length === 0
        ? layout("note", said("screen.case.readers-none"))
        : layout(
            "sheet",
            ...read.map(({ by, words, removed, at: when }, place) =>
              row({
                key: `reading-${place}`,
                mark: withIcon("accepted"),
                words: readerNamed(by),
                beneath: byAndWhen(null, when),
                says:
                  words === null
                    ? sentences(expunged, removed === null ? null : byAndWhen(removed.by, removed.at))
                    : layout(
                        "stack",
                        written(words),
                        removingFrom(view, {
                          at: "acknowledgment",
                          by: "member" in by ? { member: by.member } : { grant: by.grant },
                          when,
                        }),
                      ),
              }),
            ),
          ),
      writer === null ? null : small(sentences(said("screen.review-copy.writer-apart"), member(writer))),
      !may || statement === null
        ? null
        : form(
            courtOver(view, OPS.acknowledgeStatement),
            field({
              name: of,
              label: "screen.case.acknowledge-words",
              help: "screen.case.acknowledge-help",
              takes: "lines",
              ownWords: true,
              most: SENTENCE_MAX,
            }),
            layout(
              "acts",
              act(OPS.acknowledgeStatement, {
                reason: "own",
                args: ({ typed }) => {
                  const words = orNull(typed(of));
                  return words === null
                    ? missing("screen.case.acknowledge-needed")
                    : { ...which(view), statement: statement.stamp, words };
                },
                ...told(view, OPS.acknowledgeStatement),
                then: () => view.remember(formDone(view, "acknowledge")),
              }),
            ),
          ),
    ),
  );
}

/** The statement of what the case leaves out, as the thing to attack, then each thing it names. */
// canon:zds795 — The statement of what was left out leads the review copy
export function leftOut(view: ReviewView, read: Read, draft: Draft | null): View {
  const { statement, removed } = read.copy;
  const facts = factsOf(read.copy);
  return section(
    codeWord("case-document", "left_out"),
    layout(
      "stack",
      layout("note", said("screen.review-copy.attack")),
      statement === null
        ? layout("note", removed.includes("left_out") ? expunged : said("screen.case.left-out-none"))
        : layout("box", statement.sentences.length === 0 ? null : saidIn(statement.sentences)),
      statement === null ? null : readings(view, read, draft),
      statement === null || statement.exclusions.length === 0
        ? null
        : layout(
            "sheet",
            ...statement.exclusions.map(({ what, why }, place) =>
              row({
                key: `exclusion-${place}`,
                mark: withIcon("finding"),
                words: sentences(said("screen.case.left-out"), strong(written(what))),
                beneath: sentences(said("screen.case.why"), written(why)),
              }),
            ),
          ),
      leftOutStated(facts, (key) => findingNamed(facts, key)),
    ),
    { means: "screen.case.left-out-means" },
  );
}

/** A finding of the evidence by its number and what it claims. */
const findingNamed = (facts: Evidence | null, key: string): View => {
  const place = facts?.findings?.findIndex((one) => one.key === key) ?? -1;
  const claim = facts?.chain?.find((one) => one.key === key)?.claim ?? null;
  return line(
    place < 0 ? said("screen.case.a-finding") : said({ key: "screen.published.finding", values: { n: place + 1 } }),
    claim === null ? null : written(claim),
  );
};

/** What a publication would still refuse, by the checks' own words, as gaps and never as a wall. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export function stillMissing(view: ReviewView, { copy }: Read): View {
  const { missing: held, more, judged } = copy.missing;
  const facts = factsOf(copy);
  const { project, draft } = which(view);
  return section(
    "screen.review-copy.missing",
    layout(
      "stack",
      held.length === 0
        ? layout("note", said(judged === "whole" && !more ? "screen.case.needs-nothing" : "screen.case.needs-untold"))
        : layout(
            "sheet",
            ...held.map((one, place) =>
              row({
                key: `missing-${place}`,
                mark: withIcon("clock"),
                words: said(codeWord("review-copies", one.check)),
                beneath: placeSaid(one, facts, (key) => findingNamed(facts, key)),
              }),
            ),
          ),
      held.length > 0 && judged === "undetermined" ? small(said("screen.case.needs-untold")) : null,
      more ? small(said("screen.case.needs-more")) : null,
      small(way(at("case", project, draft), "screen.review-copy.mend-on-case")),
    ),
    { means: "screen.case.needs-means" },
  );
}

const PART_AT = (part: Parameters<typeof codeWord<"case-drafts">>[1]): View => said(codeWord("case-drafts", part));
/** What of the draft's own words a reader outside isn't shown, where and why, and how a member changes that. */
export function hidden(view: ReviewView, { copy }: Read): View | null {
  const { covered, unshown, absent, undrawn } = { ...copy, undrawn: copy.evidence?.undrawn ?? [] };
  if (covered.length === 0 && unshown.length === 0 && absent.length === 0 && undrawn.length === 0) return null;
  const { project, draft } = which(view);
  return section(
    "screen.review-copy.covered",
    layout(
      "stack",
      covered.length === 0
        ? null
        : layout(
            "sheet",
            ...covered.map(({ part, place, why }, index) =>
              row({
                key: `covered-${index}`,
                mark: withIcon("withheld"),
                words: PART_AT(part),
                beneath: line(
                  place === null
                    ? null
                    : "sentence" in place
                      ? said({ key: "screen.case.sentence-at", values: { n: place.sentence + 1 } })
                      : place.entry === null
                        ? null
                        : said({ key: "screen.review-copy.entry-at", values: { n: place.entry + 1 } }),
                  said(codeWord("review-copies", why)),
                ),
              }),
            ),
          ),
      covered.some(({ why }) => why === "contact") ? small(said("screen.review-copy.covered-contact")) : null,
      covered.some(({ why }) => why === "name_inside") ? small(said("screen.review-copy.covered-name")) : null,
      covered.some(({ why }) => why === "not_shown") ? small(said("screen.review-copy.covered-cites")) : null,
      ...unshown.map((one) => small(said(codeWord("review-copies", one)))),
      absent.length === 0 ? null : small(said({ key: "screen.review-copy.absent", values: { count: absent.length } })),
      undrawn.length === 0
        ? null
        : small(
            sentences(
              said("screen.review-copy.undrawn"),
              joined(undrawn.map((one) => said(codeWord("review-copies.evidence-part", one)))),
            ),
          ),
      small(way(at("case", project, draft), "screen.review-copy.mend-on-case")),
    ),
    { means: "screen.review-copy.covered-means" },
  );
}

/** Whether the evidence stands in the copy, as of when; and drawing it again. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
export function evidenceStands(view: ReviewView, { copy: { drawn } }: Read, draft: Draft | null): View {
  const may = draft !== null && isOpen(view, draft) && contributes(view);
  return layout(
    "stack",
    drawn.drawn
      ? small(sentences(said("screen.review-copy.drawn"), byAndWhen(null, drawn.at)))
      : layout(
          "note",
          undetermined(said("screen.case.strength-not-drawn")),
          space,
          said(codeWord("review-copies", drawn.why)),
        ),
    drawn.drawn && drawn.moved.length > 0 ? small(said("screen.case.drawn-moved")) : null,
    may
      ? layout(
          "acts",
          act(OPS.drawCopy, { reason: "none", args: () => which(view), tone: "quiet", ...told(view, OPS.drawCopy) }),
        )
      : null,
  );
}

const STATEMENTS = ["scope", "says", "why_this_subject"] as const satisfies readonly Exclude<
  StatementKind,
  "left_out"
>[];
/** The draft as whoever reads it sees it, in the order a published case has. */
export function whole(view: ReviewView, { copy }: Read): View {
  const { words, began, removed } = copy;
  const facts = factsOf(copy);
  const { project, draft } = which(view);
  const part = (
    name: (typeof STATEMENTS)[number] | "account" | "acknowledgment" | "what_changed",
    all: readonly Sentence[] | null,
  ) =>
    subsection(
      codeWord("case-document", name),
      layout(
        "stack",
        removed.includes(name) ? small(expunged) : all === null ? small(said("screen.case.not-written")) : saidIn(all),
        began.some((one) => one.part === name)
          ? small(origin({ by: "machine", facts: said("screen.case.began-machine") }))
          : null,
      ),
    );
  const addressed = words.addressed;
  return section(
    "screen.review-outside.draft",
    fold(
      "whole-draft",
      "screen.review-copy.read-whole",
      layout(
        "stack",
        paragraph(strong(words.title === null ? said("screen.case.untitled") : called(words.title))),
        addressed === null ? null : small(line(written(addressed.to), written(addressed.for))),
        words.area === null ? null : small(written(words.area)),
        ...STATEMENTS.map((name) => part(name, words.statements[name])),
        subsection(
          codeWord("case-document", "findings"),
          facts === null || facts.findings === null
            ? small(said("screen.review-outside.evidence-none"))
            : layout(
                "sheet",
                ...facts.findings.map((one) =>
                  row({
                    key: `finding-${one.key}`,
                    mark: withIcon("finding"),
                    words: findingNamed(facts, one.key),
                    beneath: said(codeWord("case-document", one.role)),
                    says: pairOf({
                      ...{ role: one.role, strength: one.strength, bar: facts.bar },
                      below: copy.missing.judged === "whole" ? shortOn(copy, one.key) : null,
                    }),
                  }),
                ),
              ),
        ),
        actsIn(facts),
        part("account", words.account),
        part("acknowledgment", words.statements.acknowledgment),
        copy.edition === "first" ? null : part("what_changed", words.statements.what_changed),
        tensions(facts),
        peopleNamed(facts),
        factsGiven(facts),
        words.relatedWork === null || words.relatedWork.length === 0
          ? null
          : subsection(
              codeWord("case-document", "related_work"),
              list(words.relatedWork.map(({ team, title }) => line(written(title), written(team)))),
            ),
        small(way(at("case", project, draft), "screen.review-copy.rest-on-case")),
      ),
    ),
    { means: "screen.review-copy.whole-means" },
  );
}
/** The acts that the draft sets beside rules, and what was left out of them; that they aren't drawn, where they aren't,
 *  which is never told as none. */
function actsIn(facts: Evidence | null): View | null {
  const isDrawn = facts !== null && facts.determinations != null;
  const all = isDrawn ? actsStated(facts) : small(said("screen.published.rule-not-drawn"));
  return all === null ? null : subsection("screen.published.acts", all);
}
const shortOn = ({ missing: { missing: all } }: ReviewCopy, key: string) =>
  all.flatMap((one) =>
    one.check === "finding_below_bar" && one.finding === key && one.axis !== null ? [one.axis] : [],
  );

function tensions(facts: Evidence | null): View | null {
  const all = facts?.contradictions ?? null;
  if (all === null || all.length === 0) return null;
  return subsection(
    "screen.case.tensions",
    layout(
      "sheet",
      ...all.map((one, place) => {
        const [first, second] = one.sides;
        const about = joined(one.findings.map((key) => findingNamed(facts, key)));
        return row({
          key: `tension-${place}`,
          mark: withIcon("flagged"),
          words: together(tension(about), space, strong(about)),
          beneath: said(codeWord("case-document", one.standing)),
          says: layout(
            "stack",
            paragraph(strong(said("screen.published.side-one")), called(": "), sideSays(first)),
            second === undefined
              ? null
              : paragraph(
                  strong(said("screen.published.side-other")),
                  called(": "),
                  "says" in second ? sideSays(second) : said("screen.published.side-not-carried"),
                ),
            one.publisherSays === null
              ? null
              : paragraph(strong(said("screen.published.publisher-says")), called(": "), written(one.publisherSays)),
            small(
              one.acknowledged === null
                ? said("screen.case.not-acknowledged")
                : sentences(
                    said("screen.published.acknowledged-by"),
                    line(credited(one.acknowledged.by), caseWhen(one.acknowledged.at)),
                  ),
            ),
          ),
        });
      }),
    ),
  );
}

function peopleNamed(facts: Evidence | null): View | null {
  const all = facts?.people ?? null;
  return all === null || all.length === 0
    ? null
    : subsection(
        codeWord("case-document", "people"),
        list(
          all.map(({ name, title, basis, beside }) =>
            line(
              written([name, title].filter(Boolean).join(", ")),
              said(codeWord("case-document", basis)),
              beside == null ? null : sentences(said("screen.case.person-beside-is"), written(beside)),
            ),
          ),
        ),
      );
}
function factsGiven(facts: Evidence | null): View | null {
  const all = facts?.personFacts ?? [];
  return all.length === 0
    ? null
    : subsection(
        codeWord("case-drafts", "person_facts"),
        list(all.map(({ fact, why }) => line(written(fact), written(why)))),
      );
}
