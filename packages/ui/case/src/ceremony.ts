// The publication ceremony: what would refuse the case, before the first step; then the case step by step, as its owner
// looks it over; their word on their ties, by which it is prepared; and signing it, which publishes it for good. Its
// parts stand in files of their own, in the order of the drawing.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseFault, CaseWant } from "@civicsmith/slice-case-check-forms";
import {
  called,
  heading,
  layout,
  type Phrase,
  refusal,
  row,
  type Screen,
  said,
  section,
  state,
  steps,
  strong,
  together,
  type View,
  whereItStands,
  withIcon,
} from "@civicsmith/ui-shell";
import { draftRow, whichDraft } from "./case-drafts.ts";
import { checkingAgain, onDocket } from "./case-mending.ts";
import { faultRow, wantRow } from "./case-needs.ts";
import { type Draft, isOpenTo } from "./case-seen.ts";
import { tensions, tensionsStated } from "./case-tensions.ts";
import { against, isDecided } from "./ceremony-against.ts";
import { agreement, agrees, askedToAgree, insteadOfTheirs, isAgreed } from "./ceremony-agree.ts";
import { hasKey, keptHere, signingKey } from "./ceremony-key.ts";
import { marking } from "./ceremony-marking.ts";
import { ofSources, otherNotices } from "./ceremony-notices.ts";
import { photos } from "./ceremony-photos.ts";
import { held, ties } from "./ceremony-prepare.ts";
import { rulesStated } from "./ceremony-rules.ts";
import {
  asks,
  asTheirs,
  type CeremonyView,
  checkedIn,
  draftIn,
  isMine,
  isPrepared,
  type Memory,
  NOTHING,
  type Prepared,
  preparedIn,
  type Reads,
  signingIn,
  takesPart,
  theirRequests,
  theirsIn,
  which,
} from "./ceremony-seen.ts";
import { computed, declaredBias, documents, leaves, named, permanent, preview, strengths } from "./ceremony-shown.ts";
import { askOwner, requests, sign, whereSigned } from "./ceremony-sign.ts";
import { draftStated, factsOfTheirs } from "./ceremony-theirs.ts";
import { thinking } from "./ceremony-thinking.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  asked,
  asNow,
  at,
  courtOver,
  isAgain,
  isIn,
  isOwner,
  note,
  projectNamed,
  publicCase,
  sentences,
  small,
  turning,
  unreadSaid,
  valueIn,
  way,
} from "./parts.ts";

// ---- its steps ----

const STEPS = [
  "what",
  "strength",
  "leaves",
  "people",
  "photos",
  "disclosures",
  "bias",
  "marking",
  "preview",
  "ties",
  "owners",
  "sign",
] as const;
/** Those of an owner who agrees to the case that another prepared, or not. */
const THEIRS = [...STEPS.filter((step) => !["ties", "owners", "sign"].includes(step)), "agree"] as const;
type Step = (typeof STEPS)[number] | "agree";
const STEP_WORDS: Readonly<Record<Step, Phrase>> = {
  what: "screen.publish.step-what",
  strength: "screen.publish.step-strength",
  leaves: "screen.publish.step-leaves",
  people: "screen.publish.step-people",
  photos: "screen.publish.step-photos",
  disclosures: "screen.publish.step-disclosures",
  bias: "screen.publish.step-bias",
  marking: "screen.publish.step-marking",
  preview: "screen.publish.step-preview",
  ties: "screen.publish.step-ties",
  owners: "screen.publish.step-owners",
  sign: "screen.publish.step-sign",
  agree: "screen.publish.step-agree",
};

/** At which step something wanted is met; the first, where it is of the case as a whole. */
const WANTED_AT: Readonly<Record<CaseWant["want"], Step>> = {
  credit: "people",
  credit_asked: "people",
  photo_check: "photos",
  home_details_check: "disclosures",
  sold_text_check: "disclosures",
  cover: "disclosures",
  copy: "photos",
  other_material: "photos",
  conflict_acknowledged: "disclosures",
  self_attested_acknowledged: "disclosures",
  how_they_know: "disclosures",
  knows_source: "people",
  genuine_stated: "disclosures",
  own_matter_stated: "people",
  person_facts_said: "people",
  marking_confirmed: "marking",
  act_told_apart: "strength",
  acceptance_words: "strength",
  in_your_sight: "strength",
  falsifier_stated: "strength",
  cited_again: "strength",
  calculation_stated: "strength",
  readable: "what",
  factual_only: "leaves",
  team_address: "what",
};
const FAULT_AT: Readonly<Partial<Record<CaseFault["check"], Step>>> = {
  hunch_uncleared: "strength",
  finding_below_bar: "strength",
  finding_unsupported: "strength",
  claim_not_shown: "strength",
  no_relied_on_finding: "strength",
  person_without_basis: "people",
  person_fact_not_quoted: "people",
  contradiction_undisclosed: "disclosures",
  conclusion_contradicted: "disclosures",
  calculation_not_borne_out: "strength",
  home_details_unchecked: "disclosures",
  home_detail_told: "disclosures",
  hour_told: "disclosures",
  withdrawal_waiting: "disclosures",
};
const faultAt = ({ check, part }: CaseFault): Step =>
  part === "acknowledgment" ? "bias" : part !== null ? "leaves" : (FAULT_AT[check] ?? "what");

/** Which steps nothing waits at any more, the one the owner is at, and those ahead. Until the case is checked, none is
 *  told as done; and while any of what tells it is from before an act of the reader's, that alone is said. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function whereNow(view: CeremonyView, draft: Draft): View {
  const checked = checkedIn(view);
  const prepared = valueIn(preparedIn(view));
  const isPublished = draft.stands.as === "published";
  const { check, prepared: preparing, against: decided } = view.readings;
  if (!isPublished && [check, preparing, decided].some(isAgain)) return small(said("screen.shell.since-read"));
  const isHeld = prepared?.state.is === "held" && isMine(prepared, view.me);
  const theirs = theirsIn(view);
  const waiting = new Set<Step>([
    ...(checked?.wants ?? []).map(({ want }) => WANTED_AT[want]),
    ...(checked?.faults ?? []).map(faultAt),
    ...(isHeld || theirs?.unseen === false ? [] : (["preview", "ties"] as const)),
    ...(prepared !== null && isAgreed(prepared) ? [] : (["owners"] as const)),
    ...(theirs !== null && agrees(view, theirs) ? [] : (["agree"] as const)),
    // What waits for this owner's decision, and nobody else's, of whom nothing is known here.
    ...(isOwner(view) && isDecided(view) !== true ? (["leaves"] as const) : []),
    // Asked only once nothing else keeps the case from having its whole text.
    ...((checked?.wants ?? []).length > 0 ? (["marking"] as const) : []),
    "sign",
  ]);
  const isDone = (step: Step): boolean => isPublished || (checked !== null && !waiting.has(step));
  // Where nobody else is asked, whoever prepared the case agrees by signing it.
  const all: readonly Step[] =
    theirs !== null ? THEIRS : STEPS.filter((step) => step !== "owners" || (isHeld && prepared.owners.length > 0));
  const here = all.find((step) => !isDone(step));
  return steps(
    all.map((step) => ({
      word: STEP_WORDS[step],
      stands: isDone(step) ? "done" : step === here ? "here" : "ahead",
    })),
  );
}

// ---- before the first step ----

/** Under which heading of this page something is put right that is put right here. */
const HERE: Readonly<Partial<Record<CaseWant["want"], Phrase>>> = {
  photo_check: "screen.publish.photos",
  conflict_acknowledged: "screen.case.tensions",
  self_attested_acknowledged: "screen.publish.documents",
  marking_confirmed: "screen.publish.marking",
};
const mendedAt = (view: CeremonyView, here: Phrase | undefined): View => {
  const { project, draft } = which(view);
  return small(
    here === undefined
      ? way(at("case", project, draft), "screen.publish.mend-on-case")
      : sentences(said("screen.case.mend-here"), strong(said(here))),
  );
};
/** What refuses a case first: a hunch nobody cleared, then a finding below the bar, and then the rest. */
const FIRST: readonly string[] = ["hunch_uncleared", "finding_below_bar"];
const rank = ({ check }: CaseFault): number => {
  const place = FIRST.indexOf(check);
  return place < 0 ? FIRST.length : place;
};

/** What would refuse the case, told before its first step and with nothing written: each thing with where it is put
 *  right, that the reader has no key, or that this browser doesn't keep it. */
// canon:a1ndqv — Pre-flight
// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
function before(view: CeremonyView, draft: Draft): View {
  const read = asked(view.readings.check);
  const checked = checkedIn(view);
  const { kept } = view.memory;
  const has = hasKey(view);
  const faults = [...(checked?.faults ?? [])].sort((a, b) => rank(a) - rank(b));
  const atKey = mendedAt(view, "screen.publish.key");
  const rows: readonly View[] = [
    ...faults.map((one, place) => faultRow(view, one, place, onDocket(draft, one) ?? mendedAt(view, undefined))),
    ...(checked?.wants ?? []).map((one, place) => wantRow(view, draft, one, place, mendedAt(view, HERE[one.want]))),
    ...(has === false
      ? [row({ key: "no-key", mark: withIcon("clock"), words: said("screen.publish.key-none"), says: atKey })]
      : []),
    ...(has !== false && kept.is === "read" && kept.held === null
      ? [row({ key: "not-here", mark: withIcon("clock"), words: said("screen.publish.key-elsewhere"), says: atKey })]
      : []),
  ];
  return section(
    "screen.publish.before",
    layout(
      "stack",
      unreadSaid(read),
      rows.length === 0 ? null : layout("sheet", ...rows),
      checked === null ? null : checked.ready ? note(asNow(read, "screen.publish.before-ready")) : null,
      checked !== null && !checked.ready && rows.length === 0 ? note(asNow(read, "screen.case.needs-untold")) : null,
      checked !== null && !checked.foreseen ? small(said("screen.case.not-foreseen")) : null,
      layout("acts", checkingAgain(view, "before", view.memory.opens)),
      small(said("screen.publish.before-writes-nothing")),
      small(said("screen.publish.before-phone")),
    ),
    { means: "screen.publish.before-means" },
  );
}

// ---- the page ----

const editionOf = ({ stands }: Draft): number => ("edition" in stands ? stands.edition : 1);

/** The parts of the page where the reader is an owner and another owner prepared the case, in the same order: all that
 *  whoever signs it is shown, of that very text, and then their answer. Where that text isn't theirs to see, or isn't
 *  read, nothing is drawn in its place: they are told so, and what the draft says stands on Case. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:cg6zej — Publication ceremony
function anothersCase(given: CeremonyView, asDrafted: Draft, { unseen, draftMoved }: Prepared): View {
  const facts = factsOfTheirs(given);
  if (facts === null)
    return together(against(given, asDrafted), held(given), unseen ? null : preview(given), agreement(given));
  const draft = draftStated(asDrafted, facts, draftMoved);
  // By it a finding has the number that the text gives it.
  const view: CeremonyView = { ...given, readings: { ...given.readings, draft: { is: "read", value: draft } } };
  const open = theirRequests(view);
  return together(
    against(view, draft),
    permanent(view, draft),
    strengths(view),
    rulesStated(view, draft),
    leaves(view, draft),
    ...computed(view, draft, facts),
    named(view, draft),
    photos(view),
    tensionsStated(view, draft, facts),
    documents(view, draft),
    ofSources(view),
    otherNotices(view),
    declaredBias(view, draft),
    marking(view, draft),
    held(view),
    thinking(view),
    preview(view),
    // Whether something is open is told also where that couldn't be read.
    open === undefined || open.is === "waiting"
      ? null
      : requests(view, open.is === "read" ? open.value.requests : null),
    agreement(view),
  );
}

function oneCase(given: CeremonyView, draft: Draft): View {
  // Also while the draft is set aside: what the page shows is still the case that was prepared, and not the draft.
  const theirs = draft.stands.as === "published" ? null : theirsIn(given);
  const view = theirs === null ? given : asTheirs(given, draft);
  const { stands, aside, readers } = draft;
  const { project, draft: id } = which(view);
  const signing = valueIn(signingIn(view));
  // The published record has it a moment before the draft is closed.
  const isPublished = stands.as === "published" || signing?.stands.is === "published";
  const isTheirs = isOwner(view);
  const isOpen = isOpenTo(view, draft);
  const canPrepare = isTheirs && isOpen;
  const isUnderWay = signing?.stands.is === "publishing";
  return together(
    heading(
      "screen.publish.purpose",
      { key: "screen.publish.title-edition", values: { edition: editionOf(draft) } },
      said("screen.publish.says"),
    ),
    whereItStands(isPublished ? "published" : readers > 0 ? "shared" : "working", {
      working: at("case", project, id),
      shared: at("review-copy", project, id),
      ...(stands.as === "published" && { published: publicCase(stands.case, stands.edition) }),
    }),
    whereNow(view, draft),
    whichDraft(view, draft, "publish"),
    aside ? note("screen.case.aside-say") : null,
    isPublished ? note("screen.case.fixed") : null,
    // The one notice of what this page's acts have in common; an act of another kind has its own beside it.
    isTheirs && !isPublished
      ? courtOver(view, OPS.writeDraft, OPS.readyEvidence, OPS.withdrawMark, OPS.judgeThinking, OPS.settlePrepared)
      : null,
    whereSigned(view),
    theirs === null || isPublished ? null : askedToAgree(view, theirs),
    isPublished ? null : insteadOfTheirs(view),
    isPublished
      ? agreement(view)
      : theirs !== null
        ? anothersCase(view, draft, theirs)
        : together(
            askOwner(view, draft),
            canPrepare && !isUnderWay ? before(view, draft) : null,
            against(view, draft),
            permanent(view, draft),
            canPrepare ? strengths(view) : null,
            rulesStated(view, draft),
            leaves(view, draft),
            ...computed(view, draft),
            named(view, draft),
            canPrepare ? photos(view) : null,
            isTheirs ? tensions(view, draft) : null,
            canPrepare ? documents(view, draft) : null,
            canPrepare ? ofSources(view) : null,
            canPrepare ? otherNotices(view) : null,
            declaredBias(view, draft),
            marking(view, draft),
            ties(view, draft),
            held(view),
            thinking(view),
            preview(view),
            agreement(view),
            canPrepare && !isUnderWay ? signingKey(view) : null,
            sign(view, draft),
          ),
  );
}

/** The drafts of the project, where the address names none. */
function choosing(view: CeremonyView): View {
  const { memory, readings, remember } = view;
  const { project } = which(view);
  const standing = valueIn(readings.standing);
  return together(
    heading(
      "screen.publish.purpose",
      "screen.publish.title",
      standing === null ? null : projectNamed(project, standing.name),
    ),
    standing !== null && !isIn(view) ? note("screen.case.outside") : null,
    section(
      "screen.case.which",
      state(readings.drafts, ({ items, next }) => {
        const open = items.filter(({ stands, aside }) => stands.as !== "published" && !aside);
        return [
          open.length === 0
            ? layout(
                "stack",
                note(
                  next === null && memory.draftsOn.length === 0
                    ? "screen.publish.nothing"
                    : "screen.publish.nothing-here",
                ),
                layout("links", way(at("case", project), "screen.case.all-drafts")),
              )
            : layout("sheet", ...open.map((one) => draftRow(project, one, "publish"))),
          turning("drafts", memory.draftsOn, next, (draftsOn) => remember({ draftsOn })),
        ];
      }),
      { means: "screen.case.drafts-means" },
    ),
  );
}

/** A prepared case that was opened by its own id alone: the way to it, in whichever of the member's projects it is. */
const finding = (view: CeremonyView): View =>
  together(
    heading("screen.publish.purpose", "screen.publish.title"),
    state(asked(view.readings.whoseCase), ({ given, each }) => {
      const projects = given.filter(takesPart);
      const found = each.flatMap((page, place) =>
        (valueIn(page)?.items ?? [])
          .filter(({ preparation }) => preparation === view.address.subject)
          .map((one) => ({ one, project: projects[place]?.project ?? "" })),
      );
      if (found.length > 0)
        return layout(
          "sheet",
          ...found.map(({ one, project }) =>
            row({
              mark: withIcon("signed"),
              words: strong(
                way(at("publish", project, one.draft), {
                  key: "screen.publish.title-edition",
                  values: { edition: one.as.edition },
                } as Phrase),
              ),
              beneath: said(codeWord("case-preparation", one.state.is)),
            }),
          ),
        );
      if (each.some(({ is }) => is === "waiting")) return note("screen.case.looking");
      const isWhole = each.every((page) => page.is === "read" && page.value.next === null);
      return note(isWhole ? "screen.publish.not-found" : "screen.publish.not-found-so-far");
    }),
  );

// canon:cg6zej — Publication ceremony
export const ceremony: Screen<Reads, Memory> = {
  id: "publish",
  at: AT.ceremony,
  frame: "working",
  title: "screen.publish.title",
  place: "projects",
  opens: ["prepared_case"],
  path: ({ address, readings: { standing, draft } }) => {
    const project = address.subject ?? "";
    if (standing.is !== "read") return [];
    const one = valueIn(draft);
    return [
      { words: called(standing.value.name), to: `/app/project/${encodeURIComponent(project)}` },
      { words: said("screen.case.of-project"), to: at("case", project) },
      ...(one === null
        ? []
        : [
            {
              words: one.title === null ? said("screen.case.untitled") : called(one.title),
              to: at("case", project, one.draft),
            },
          ]),
    ];
  },
  memory: NOTHING,
  asks: (address, memory, me, _beside, now) => asks(address, memory, me, now),
  begins: ({ window, me, remember }) => {
    if (me !== null) remember({ kept: keptHere(window, me.member) });
    return () => {};
  },
  draw: (view) => {
    if (isPrepared(view.address.subject ?? "")) return finding(view);
    if (view.address.within === null) return choosing(view);
    const read = draftIn(view);
    if (read.is === "read") return oneCase(view, read.value);
    return together(
      heading("screen.publish.purpose", "screen.publish.title"),
      read.is === "refused" ? refusal({ refusal: read.refusal, op: read.op }) : unreadSaid(read),
    );
  },
};
