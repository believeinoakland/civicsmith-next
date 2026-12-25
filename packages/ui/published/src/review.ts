// A review copy as its reader outside the team sees it: a draft, not public, by a link of their own.

import { codeWord } from "@civicsmith/edge-words";
import type { CopyForReader } from "@civicsmith/slice-review-copies";
import {
  type Address,
  act,
  article,
  called,
  day,
  field,
  fold,
  form,
  HANDED,
  heading,
  identifier,
  layout,
  list,
  look,
  moment,
  paragraph,
  readReviewSecret,
  row,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  strong,
  together,
  turnedAway,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  accountOf,
  contradictionsOf,
  detailsOf,
  exclusionsOf,
  fieldsOf,
  lensOf,
  peopleOf,
  restOf,
  type Some,
  timelineOf,
} from "./about.ts";
import { account, type Cited, chainedOf } from "./cites.ts";
import { evidenceOf } from "./evidence.ts";
import { type Facts, told } from "./facts.ts";
import { beneathOf, layersOf } from "./findings.ts";
import { OPS } from "./ops.ts";
import { asked, joined, line, named, plain } from "./parts.ts";

type Reads = { readonly copy?: CopyForReader };
type Part = CopyForReader["copy"]["removed"][number];
type Sent = { readonly receipt: string; readonly at: string };
type Memory = { readonly commented: Sent | null; readonly acknowledged: Sent | null };
type Shown = ScreenView<Reads, Memory>;

const linkOf = ({ secret }: Address) => (secret === null ? null : readReviewSecret(secret));

/** The draft's words and evidence as the facts of a case, each part that isn't there `null`. */
// What a draft states has the form of a published case, but for what a publication would still refuse, which each
// drawing takes as absent. What an order withholds stands covered in the words already, and the copy says so.
const factsOf = ({ words, evidence }: CopyForReader["copy"]): Some & Cited => {
  const { statements, ...own } = words;
  const none = { findings: null, chain: null, materials: null };
  return {
    ...none,
    ...(evidence === null ? {} : (evidence.facts as unknown as Partial<Facts>)),
    ...(own as unknown as Partial<Facts>),
    statements: Object.fromEntries(
      Object.entries(statements).map(([kind, stated]) => [kind, stated ?? []]),
    ) as unknown as Facts["statements"],
  };
};

/** The receipt of something sent, which says that it came and no more. */
const received = ({ receipt, at }: Sent): View =>
  layout(
    "sheet",
    row({
      mark: withIcon("accepted"),
      words: [strong(said("screen.review-outside.sent")), called(" "), said("screen.review-outside.sent-says")],
      beneath: line(identifier(receipt), moment(at)),
    }),
  );

/** Whether something of a part is covered whole, so that nobody could say that they read it: a number or an address
 *  covered within a text leaves the rest to be read. */
const coveredWhole = (covered: CopyForReader["copy"]["covered"], of: Part): boolean =>
  covered.some(({ part, why }) => part === of && why !== "contact");

/** What the case leaves out, which leads the copy, and where its reader says that they have read it. */
// canon:zds795 — The statement of what was left out leads the review copy
function leftOut(
  { memory, remember, address }: Shown,
  { copy, acknowledged }: CopyForReader,
  facts: Some & Cited,
): View {
  const { statement } = copy;
  const opened = linkOf(address);
  return section(
    "screen.review-outside.left-out",
    statement === null
      ? layout(
          "note",
          said(
            copy.removed.includes("left_out")
              ? "screen.review-outside.left-out-removed"
              : "screen.review-outside.left-out-none",
          ),
        )
      : together(
          paragraph(account(facts, statement.sentences as never)),
          exclusionsOf(statement.exclusions as never),
          acknowledged
            ? layout("sheet", row({ mark: withIcon("accepted"), words: said("screen.review-outside.acknowledged") }))
            : memory.acknowledged !== null
              ? received(memory.acknowledged)
              : opened === null
                ? null
                : // canon:n55d14 — Who may acknowledge the statement
                  coveredWhole(copy.covered, "left_out")
                  ? layout("note", said("screen.review-outside.left-out-covered"))
                  : form(
                      field({
                        name: "note",
                        label: "screen.review-outside.note",
                        help: "screen.review-outside.note-help",
                        takes: "lines",
                        ownWords: true,
                      }),
                      act(OPS.sendReading, {
                        key: "acknowledgment",
                        label: "screen.review-outside.acknowledge",
                        args: ({ typed }) =>
                          typed("note").trim() === ""
                            ? { missing: "screen.review-outside.note-needed" }
                            : {
                                ...opened,
                                sent: {
                                  is: "acknowledgment" as const,
                                  statement: statement.stamp,
                                  words: typed("note"),
                                },
                              },
                        then: ({ written: sent }) => remember({ acknowledged: sent }),
                      }),
                    ),
        ),
    { means: "screen.review-outside.left-out-means" },
  );
}

/** What a part of a draft is called. */
const partCalled = (part: Part): View => said(codeWord("case-drafts", part));

/** What of the draft's words is covered from this reader, each part once for each reason: `COVER_MARK` stands there. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
const coveredOf = (covered: CopyForReader["copy"]["covered"]): ViewPart =>
  covered.length === 0
    ? null
    : together(
        layout("note", said("screen.review-outside.covered")),
        list(
          [...new Map(covered.map((one) => [`${one.part} ${one.why}`, one])).values()].map(({ part, why }) =>
            line(partCalled(part), said(codeWord("review-copies", why))),
          ),
        ),
      );

/** What a publication would still refuse, as gaps, and what isn't in the copy though the case has it: none listed is said
 *  to be none only where all of it was judged and all of it is here. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
function missingFrom({
  missing: { judged, missing, more },
  drawn,
  unshown,
  absent,
  removed,
  covered,
  evidence,
}: CopyForReader["copy"]): View {
  const undrawn = evidence?.undrawn ?? [];
  const moved = drawn.drawn ? drawn.moved : [];
  const numbers = (told(evidence?.facts.findings ?? []) ?? []).flatMap((one, at) =>
    moved.includes((told(one) as { readonly key: string } | null)?.key ?? "") ? [at + 1] : [],
  );
  const all = drawn.drawn && [moved, unshown, absent, removed, covered, undrawn].every((one) => one.length === 0);
  return section(
    "screen.review-outside.missing",
    together(
      missing.length === 0
        ? judged === "whole" && !more && all
          ? layout("note", said("screen.review-outside.missing-none"))
          : null
        : list([...new Set(missing.map(({ check }) => check))].map((check) => said(codeWord("review-copies", check)))),
      more ? layout("note", said("screen.review-outside.missing-more")) : null,
      judged === "undetermined" ? undetermined(said("screen.review-outside.missing-untold")) : null,
      drawn.drawn
        ? null
        : layout(
            "note",
            said("screen.review-outside.evidence-none"),
            called(" "),
            said(codeWord("review-copies", drawn.why)),
          ),
      // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
      moved.length === 0
        ? null
        : together(
            layout("note", said("screen.review-outside.moved")),
            numbers.length === 0
              ? null
              : list(numbers.map((n) => said({ key: "screen.published.finding", values: { n } }))),
          ),
      ...unshown.map((one) => layout("note", said(codeWord("review-copies", one)))),
      absent.length === 0
        ? null
        : together(
            layout("note", said("screen.review-outside.absent")),
            list(absent.map((role) => said(codeWord("case-document", role)))),
          ),
      undrawn.length === 0
        ? null
        : layout(
            "note",
            named(
              "screen.review-outside.undrawn",
              joined(
                undrawn.map((one) => said(codeWord("review-copies.evidence-part", one))),
                ", ",
              ),
            ),
          ),
      removed.length === 0
        ? null
        : layout("note", named("screen.review-outside.removed", joined(removed.map(partCalled), ", "))),
      coveredOf(covered),
    ),
  );
}

/** The findings of the draft, each with what it rests on. */
const findingsOf = (facts: Some & Cited): ViewPart => {
  const findings = told(facts.findings ?? []) ?? [];
  if (findings.length === 0) return null;
  return together(
    ...findings.map((one, at) => {
      const finding = told(one) as { readonly key: string; readonly role: "relied_on" } | null;
      const held = chainedOf(facts, finding?.key ?? null);
      return finding === null
        ? together()
        : article({
            key: `finding-${at}`,
            over: { key: "screen.published.finding", values: { n: at + 1 } },
            finds: held === null ? null : plain(held.claim),
            body: together(
              paragraph(strong(said(codeWord("case-document", finding.role)))),
              held === null ? null : layersOf(facts, held as never, finding.key, false),
            ),
          });
    }),
  );
};

/** The draft itself. */
const draftOf = (copy: CopyForReader["copy"], facts: Some & Cited): View =>
  together(
    section(
      "screen.review-outside.draft",
      together(
        paragraph(
          strong(
            copy.words.title !== null
              ? called(copy.words.title)
              : said(
                  copy.removed.includes("title")
                    ? "screen.review-outside.title-removed"
                    : "screen.review-outside.untitled",
                ),
          ),
          called(" · "),
          copy.edition === "first"
            ? said(codeWord("review-copies", "first"))
            : said({ key: "screen.published.edition", values: { edition: copy.edition.edition } }),
          called(" · "),
          said("screen.review-outside.is-draft"),
        ),
        layout("small", said("screen.review-outside.changed"), called(" "), moment(copy.changed)),
        // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
        copy.began.length === 0
          ? null
          : layout(
              "small",
              said("screen.published.machine-drafts"),
              called(": "),
              joined(
                copy.began.map(({ part }) =>
                  typeof part === "string"
                    ? said(codeWord("case-document", part))
                    : said("screen.published.a-finding-beneath"),
                ),
                ", ",
              ),
            ),
      ),
    ),
    findingsOf(facts),
    beneathOf(facts, false),
    accountOf(facts),
    peopleOf(facts),
    timelineOf(facts),
    contradictionsOf(facts),
    lensOf(facts, false),
    section("screen.published.details", detailsOf(facts)),
    facts.materials === null
      ? null
      : section("screen.published.evidence", evidenceOf({ ...facts, materials: facts.materials }, false)),
    restOf(facts, false),
    fold(
      "all-fields",
      "screen.review-outside.all-fields",
      fieldsOf(Object.fromEntries(Object.entries(facts).filter(([, one]) => one != null))),
    ),
  );

function comment({ memory, remember, address }: Shown, { comments }: CopyForReader): View {
  const opened = linkOf(address);
  return section(
    "screen.review-outside.comment",
    together(
      memory.commented === null ? null : received(memory.commented),
      opened === null
        ? null
        : form(
            field({
              name: "comment",
              label: "screen.review-outside.comment-field",
              help: "screen.review-outside.comment-help",
              takes: "lines",
              ownWords: true,
            }),
            act(OPS.sendReading, {
              key: "comment",
              label: "screen.review-outside.comment-send",
              tone: "primary",
              args: ({ typed }) =>
                typed("comment").trim() === ""
                  ? { missing: "screen.review-outside.comment-needed" }
                  : { ...opened, sent: { is: "comment" as const, on: null, text: typed("comment") } },
              then: ({ written: sent }) => remember({ commented: sent }),
            }),
          ),
      comments.length === 0
        ? null
        : together(
            layout("small", said("screen.review-outside.comments-yours")),
            list(comments.map(({ text, at }) => line(written(text), moment(at)))),
          ),
      layout("small", said(codeWord("review-copies", "comments_by_others"))),
    ),
  );
}

function shown(view: Shown, copy: CopyForReader): View {
  const facts = factsOf(copy.copy);
  return together(
    paragraph(
      copy.lastDay === null
        ? said("screen.review-outside.until-ended")
        : together(said("screen.review-outside.until"), called(" "), day(copy.lastDay)),
    ),
    // canon:nw5e3w — The publisher decides which evidence to cite and states what was left out; a reviewer's objection does not travel with the case automatically
    layout("note", said("screen.review-outside.comments-go"), called(" "), said(codeWord("review-copies", copy.told))),
    leftOut(view, copy, facts),
    missingFrom(copy.copy),
    draftOf(copy.copy, facts),
    comment(view, copy),
  );
}

// canon:krxpqp — A review copy, from outside
export const reviewCopy: Screen<Reads, Memory> = {
  id: "review-outside",
  at: HANDED.review_copy,
  frame: "published",
  title: "screen.review-outside.path",
  memory: { commented: null, acknowledged: null },
  asks: (address) => {
    const opened = linkOf(address);
    return opened === null ? {} : { copy: look(OPS.openReviewCopy, opened) };
  },
  draw: (view) =>
    together(
      heading(
        "screen.review-outside.purpose",
        view.team === null
          ? "screen.review-outside.title"
          : { key: "screen.review-outside.title-named", values: { team: view.team } },
        said("screen.review-outside.lede"),
      ),
      view.readings.copy === undefined
        ? turnedAway(said("screen.review-outside.no-link"))
        : state(asked(view.readings.copy), (copy) => shown(view, copy)),
    ),
};
