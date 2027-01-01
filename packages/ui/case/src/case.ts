// Case: a project's drafts and cases, or one draft as it is written. Its parts stand in files of their own, in the order
// of the drawing.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseReadiness } from "@civicsmith/slice-projects";
import {
  called,
  heading,
  type LadderStep,
  ladder,
  layout,
  link,
  refusal,
  type Screen,
  said,
  state,
  together,
  type View,
  whereItStands,
} from "@civicsmith/ui-shell";
import { heldAgainst } from "./case-against.ts";
import { elsewhere, whatIsAsked } from "./case-asked.ts";
import { cited } from "./case-cited.ts";
import { confirming, sayingAgain } from "./case-confirming.ts";
import { credits } from "./case-credits.ts";
import { details } from "./case-details.ts";
import { documents } from "./case-documents.ts";
import { draftNamed, drafts, finding, lastChanged, whichDraft, whole } from "./case-drafts.ts";
import { findings } from "./case-findings.ts";
import { leftOut } from "./case-left-out.ts";
import { needs, toBias } from "./case-needs.ts";
import { outcomes } from "./case-outcomes.ts";
import { people } from "./case-people.ts";
import { personFacts } from "./case-person-facts.ts";
import { searched } from "./case-record.ts";
import { rules } from "./case-rules.ts";
import {
  asks,
  type CaseView,
  type Draft,
  draftOf,
  isOpenTo,
  type Memory,
  mayWrite,
  NOTHING,
  projectOf,
  type Reads,
} from "./case-seen.ts";
import { statement } from "./case-statements.ts";
import { asking, flagsAt, suggested, versions } from "./case-suggested.ts";
import { tensions } from "./case-tensions.ts";
import { timeline } from "./case-timeline.ts";
import { sentencesBack } from "./case-writing.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  asked,
  at,
  courtOver,
  docketOf,
  isAsk,
  isDraft,
  isElsewhere,
  isOwner,
  line,
  member,
  projectNamed,
  publicCase,
  sentences,
  small,
  space,
  unreadSaid,
  valueIn,
  way,
} from "./parts.ts";
import { stillHeld } from "./review-removing.ts";

/** How ready the case is, by the project's own reckoning of it. */
// canon:dcwvjr — A work product's readiness
function readiness({ readings }: CaseView, draft: Draft): View | null {
  const read = asked(readings.readiness);
  if (read.is !== "read") return read.is === "waiting" ? null : small(said("screen.case.readiness-unread"));
  const one = read.value.cases.items.find((each) => each.draft === draft.draft);
  if (one === undefined) return null;
  const isPublished = draft.stands.as === "published";
  const evaluated = (
    step: "internally_checked" | "externally_compliant",
    how: CaseReadiness["internal"],
  ): LadderStep => {
    const word = codeWord("projects", step);
    if (how === "not_yet_evaluated") return { word, state: "unjudged" };
    return { word, state: how === "passed" ? "reached" : "ahead", how: said(codeWord("projects", how)) };
  };
  return ladder("readiness", [
    {
      word: codeWord("projects", "draft"),
      state: "reached",
      how: said(isPublished ? "screen.project.case-was-draft" : "screen.project.case-is-draft"),
    },
    evaluated("internally_checked", one.internal),
    evaluated("externally_compliant", one.external),
    // An earlier edition of its case may be out; this ladder is of the edition this draft would be.
    isPublished
      ? {
          word: codeWord("projects", "distributed"),
          state: "reached",
          how: said({ key: "screen.project.case-editions", values: { count: one.editions } }),
        }
      : { word: codeWord("projects", "distributed"), state: "ahead", how: said("screen.project.case-unpublished") },
  ]);
}

/** That something was taken for cause from the edition this one follows, since its writer builds on that. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
const takenBefore = ({ before, stands }: Draft): View | null =>
  before === null || stands.as === "new_case"
    ? null
    : layout(
        "note",
        sentences(
          said("screen.case.before-taken"),
          link(docketOf(stands.case), said("screen.case.before-why")),
          before.next === null
            ? null
            : link(
                publicCase(stands.case, before.next),
                said({ key: "screen.case.before-rely", values: { edition: before.next } }),
              ),
        ),
      );

/** The bias declared for the project: which sets are in force, or that none is or this can't be told; and what its
 *  publisher says of it for this edition, which an owner alone writes. */
// canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
// canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
function bias(view: CaseView, draft: Draft): View {
  const words = draft.parts.acknowledgment.words ?? [];
  const lens = asked(view.readings.lens);
  return statement(view, draft, "acknowledgment", {
    title: "screen.case.bias",
    label: "screen.case.bias-words",
    help: "screen.case.bias-help",
    may: isOwner(view),
    over: layout(
      "stack",
      small(said("screen.case.bias-say")),
      state(lens, ({ lens: held }) =>
        held.inForce === true
          ? small(
              said("screen.case.bias-in-force"),
              space,
              together(
                ...held.sets.flatMap(({ title }, place) => [...(place === 0 ? [] : [called(", ")]), called(title)]),
              ),
            )
          : small(said("undetermined" in held ? "screen.case.bias-untold" : "screen.case.bias-none")),
      ),
      toBias(view),
      isOwner(view) ? null : small(said("screen.case.bias-owner")),
      confirming(view, draft, "acknowledgment", () => sentencesBack(words)),
    ),
    under: layout(
      "stack",
      small(said("screen.case.bias-never-blocks")),
      words.length === 0 ? sayingAgain(view, draft, "acknowledgment") : null,
    ),
  });
}

function oneDraft(view: CaseView, draft: Draft): View {
  const { stands, readers } = draft;
  const project = projectOf(view.address);
  const review = at("review-copy", project, draft.draft);
  const edition = stands.as === "new_case" ? null : stands;
  const says = line(
    said(
      stands.as === "published"
        ? "screen.case.state-published"
        : draft.aside
          ? "screen.case.set-aside"
          : "screen.case.state-draft",
    ),
    together(said("screen.case.written-by"), space, member(draft.author)),
  );
  return together(
    heading(
      "screen.case.purpose",
      {
        thing: line(
          draftNamed(draft),
          edition === null ? null : said({ key: "screen.published.edition", values: { edition: edition.edition } }),
        ),
        card: [said("screen.case.purpose")],
      },
      says,
    ),
    whereItStands(stands.as === "published" ? "published" : readers > 0 ? "shared" : "working", {
      shared: review,
      ...(stands.as === "published" && { published: publicCase(stands.case, stands.edition) }),
    }),
    small(lastChanged(draft)),
    whichDraft(view, draft),
    small(
      line(
        said({ key: "screen.case.links-live", values: { count: readers } }),
        way(review, "screen.case.to-review-copy"),
        stands.as === "published" || draft.aside
          ? null
          : way(at("publish", project, draft.draft), "screen.publish.title"),
      ),
    ),
    stands.as === "published" ? layout("note", said("screen.case.fixed")) : null,
    draft.aside ? layout("note", said("screen.case.aside-say")) : null,
    takenBefore(draft),
    // The one notice of what this page's acts have in common; an act of another kind has its own beside it.
    mayWrite(view, draft)
      ? courtOver(view, OPS.writeDraft, OPS.drawCopy, OPS.readyEvidence, OPS.checkHomeDetails, OPS.leaveOutOfCase)
      : isOpenTo(view, draft)
        ? courtOver(view, OPS.leaveOutOfCase)
        : null,
    stillHeld(view.memory.stillInInbox),
    readiness(view, draft),
    stands.as === "published" ? null : needs(view, draft),
    statement(view, draft, "scope", { help: "screen.case.scope-help" }),
    findings(view, draft),
    stands.as === "published" ? null : heldAgainst(view, draft),
    rules(view, draft),
    outcomes(view, draft),
    statement(view, draft, "says", { help: "screen.case.says-help" }),
    statement(view, draft, "why_this_subject", { help: "screen.case.why-subject-help" }),
    leftOut(view, draft),
    bias(view, draft),
    cited(view, draft),
    documents(view, draft),
    credits(view, draft),
    people(view, draft),
    personFacts(view, draft),
    statement(view, draft, "account", {
      help: "screen.case.account-help",
      over: suggested(view, draft, "account"),
      under: asking(view, draft, "account"),
      beside: flagsAt(view, draft),
    }),
    stands.as === "new_case"
      ? null
      : statement(view, draft, "what_changed", {
          help: "screen.case.changed-help",
          over: suggested(view, draft, "what_changed"),
          under: asking(view, draft, "what_changed"),
        }),
    tensions(view, draft),
    searched(view),
    timeline(view, draft, true),
    details(view, draft),
    versions(view, draft),
    whole(view, draft),
  );
}

// canon:1xppq4 — Case
export const theCase: Screen<Reads, Memory> = {
  id: "case",
  at: AT.case,
  frame: "working",
  title: "screen.case.title",
  named: ({ readings: { draft } }) => {
    const title = valueIn(draft)?.title ?? null;
    return title === null ? null : called(title);
  },
  place: "projects",
  opens: ["case_draft", "credit_ask"],
  path: ({ address, readings: { standing } }) =>
    isAsk(projectOf(address)) || isElsewhere(projectOf(address)) || standing.is !== "read"
      ? []
      : [
          { words: called(standing.value.name), to: `/app/project/${encodeURIComponent(projectOf(address))}` },
          ...(draftOf(address) === null
            ? []
            : [{ words: said("screen.case.of-project"), to: at("case", projectOf(address)) }]),
        ],
  memory: NOTHING,
  asks: (address, memory, _me, _beside, now) => asks(address, memory, now),
  draw: (view) => {
    if (isAsk(projectOf(view.address))) return whatIsAsked(view);
    if (isElsewhere(projectOf(view.address))) return elsewhere(projectOf(view.address));
    if (isDraft(projectOf(view.address))) return finding(view);
    if (draftOf(view.address) === null) return drafts(view);
    const read = asked(view.readings.draft);
    if (read.is === "read") return oneDraft(view, read.value);
    const project = valueIn(view.readings.standing);
    return together(
      heading(
        "screen.case.purpose",
        "screen.case.title",
        project === null ? null : projectNamed(projectOf(view.address), project.name),
      ),
      read.is === "refused" ? refusal({ refusal: read.refusal, op: read.op }) : unreadSaid(read),
    );
  },
};
