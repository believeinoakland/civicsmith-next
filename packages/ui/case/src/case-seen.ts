// What Case reads and remembers, whose draft it shows, and what the draft's findings and documents are called.

import type { EndToldOtherwise, RuleToldOtherwise } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { DraftPart, DraftWritten } from "@civicsmith/slice-case-drafts";
import type { ToCover } from "@civicsmith/slice-renditions";
import type { CopyContradiction, CopyMaterial, EvidencePart } from "@civicsmith/slice-review-copies";
import {
  type Address,
  type Ask,
  each,
  look,
  type Phrase,
  type Reading,
  refreshed,
  type ScreenView,
  said,
  thing,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import {
  asked,
  contributes,
  type Done,
  documentAmong,
  isAsk,
  isDraft,
  isIn,
  isOwner,
  materialCalled,
  pageAt,
  questionNamed,
  space,
  type Turned,
  valueIn,
} from "./parts.ts";
import type { Ground } from "./removing.ts";
import { askRules, documentsNoticed, type Ruled } from "./rules-seen.ts";

export type Beside<T, U> = { readonly given: T; readonly each: readonly Reading<U>[] };
type Held = Answer<"heldDocument">;
type Worked = Answer<"readCalculation">;
export type Draft = Answer<"readDraft">;
export type Question = Answer<"readQuestion">;
export type Leg = Question["basis"]["legs"][number];
/** What a leg rests on, as plain data whose kind tells the rest. */
export type Target =
  | { readonly kind: "content"; readonly document: string; readonly address: string }
  | { readonly kind: "inquiry"; readonly inquiry: string }
  | { readonly kind: "calculation"; readonly calculation: string }
  | { readonly kind: "standard"; readonly norm: string }
  | { readonly kind: "published_case"; readonly case: string; readonly edition: number; readonly finding: string }
  | { readonly kind: "imported_finding" | "occurrence" | "derived_connection" };
export const targetOf = ({ target }: { readonly target: unknown }): Target => target as Target;

export type Reads = {
  readonly standing: Answer<"projectStanding">;
  /** Asked where the address names a draft alone: the drafts of each project the member takes part in. */
  readonly whose?: Beside<Answer<"ownProjects">, Answer<"drafts">>;
  /** What the reader is asked of how a case names them, where the address is of that. */
  readonly named?: Beside<Answer<"creditAsked">, Held>;
  readonly drafts: Answer<"drafts">;
  readonly published?: Answer<"listCases">;
  readonly court: Answer<"courtNotice">;
  readonly readiness?: Answer<"caseReadiness">;
  /** Of one draft: its words; its copy, which holds the evidence as a published case would state it; the case as an
   *  owner would sign it now, with each contradiction it has to tell of and then each document something is wanted of;
   *  the questions it chose, with the documents they rest on; the project's questions; the bias in force; what was
   *  suggested and waits; and how the case would name each member. */
  readonly draft?: Draft;
  readonly copy?: Answer<"readReviewCopy">;
  readonly check?: Beside<Answer<"checkCase">, Answer<"readCandidate"> | Held>;
  /** For a next edition, the project's drafts, and among them the one that the last edition was published from. */
  readonly last?: Beside<Draft, Beside<Answer<"drafts">, Draft>>;
  readonly questions?: Beside<Draft, Beside<Question, Held>>;
  /** The calculations that the draft's findings and its sentences rest on, by which each is called by its question. */
  readonly worked?: Beside<Draft, Beside<Question, Worked>>;
  readonly workedCited?: Beside<Draft, Worked>;
  readonly stances?: Answer<"stances">;
  /** The acts that are set beside rules: those chosen for the case, and what else its owners may choose. */
  readonly ruled?: Ruled;
  readonly lens?: Answer<"readLens">;
  /** For a member the case isn't checked for: the contradictions in what the project draws on. */
  readonly conflicts?: Answer<"candidates">;
  readonly suggested?: Answer<"openDraftings">;
  /** What was suggested for the project's drafts and set aside. */
  readonly suggestedAside?: Answer<"openDraftings">;
  readonly credits?: Answer<"credits">;
  /** Asked while a member looks through a document for where a person lives: what was found in it, and the words of the
   *  page they went to. */
  readonly home?: Answer<"homeDetails">;
  readonly homeText?: Answer<"readText">;
  /** What the copy of one document holds and no page of it shows, once a member asked. */
  readonly holds?: Answer<"copyHolds">;
  /** Asked only while they are wanted: the versions kept of its parts; what was taken off one of its findings; and,
   *  while something is chosen to cite, what else of the project's there is to choose. */
  readonly kept?: Answer<"keptVersions">;
  readonly history?: Beside<Answer<"questionHistory">, Held>;
  readonly events?: Beside<Answer<"readProject">, Answer<"timeline">>;
  readonly actions?: Answer<"projectActions">;
  readonly looks?: Beside<Answer<"projectStanding">, Answer<"readFrontier">>;
  readonly outcomes?: Beside<Draft, Answer<"outcomesCarried">>;
};
/** What the member is changing or adding in a part: which entry, by its key or by what it is about, and by its place in
 *  the part, each `null` where it has none; and that entry as they opened it. `form` names its fields, and holds the stamp
 *  they opened it at, so one opened over what somebody else wrote since is another form, which begins with their words.
 *  `over` is the stamp they save over: that one, until they go on from what was made of the part since, so nobody's words
 *  are written over unseen. */
export type Writing = {
  readonly part: DraftPart;
  readonly key: string | null;
  readonly at: number | null;
  readonly was: unknown;
  readonly form: string;
  readonly over: string;
};
/** A detail that nobody had written as the member began to type it: over which stamp, and in which form. */
export type Begun = { readonly over: string; readonly form: string };
/** The document a member looks through for where a person lives or a telephone number, and in which row they opened it;
 *  what is to be covered besides what was found, `null` while that is what was marked before; the page they went to for
 *  more; and what is missing of a mark. */
export type Looking = {
  readonly document: string;
  readonly from: string;
  readonly marks: readonly ToCover[] | null;
  /** How the document stood as they first changed those marks, so that nobody else's are written over unseen. */
  readonly over: string | null;
  /** What was marked then, by which it is told what they marked and what they dropped. */
  readonly stood: readonly ToCover[] | null;
  readonly page: number | null;
  readonly on: Turned;
  readonly missing: Phrase | null;
};
export type Memory = {
  readonly looking: Looking | null;
  /** The copy of which it is shown what it holds unseen. */
  readonly holding: { readonly document: string; readonly copy: string } | null;
  /** What came of asking again for what confirms the documents, and where to go on. */
  readonly ready: Answer<"readyEvidence"> | null;
  /** How many members' contributions were asked for at the last press, and whether some are out of sight. */
  readonly askedFor: Answer<"askForCredits"> | null;
  /** The words being removed for good, by their place, and on what ground. */
  readonly removing: string | null;
  readonly ground: Ground | null;
  /** The items of the inbox that hold the same words as something just removed here. */
  readonly stillInInbox: readonly string[];
  readonly writing: Writing | null;
  readonly begun_title: Begun | null;
  readonly begun_addressed: Begun | null;
  readonly begun_area: Begun | null;
  readonly begun_offices: Begun | null;
  readonly publishedOn: Turned;
  readonly draftsOn: Turned;
  readonly keptOn: Turned | null;
  /** The finding whose taken-off citations are shown. */
  readonly removedOf: string | null;
  /** The proposal being changed before it is taken up. */
  readonly editing: string | null;
  /** What is cited again that is limited to some projects, once an act was refused for want of saying so knowingly. */
  readonly limited: readonly string[];
  readonly done: Done;
};
export const NOTHING: Memory = {
  looking: null,
  holding: null,
  ready: null,
  askedFor: null,
  removing: null,
  ground: null,
  stillInInbox: [],
  writing: null,
  ...{ begun_title: null, begun_addressed: null, begun_area: null, begun_offices: null },
  publishedOn: [],
  draftsOn: [],
  keptOn: null,
  removedOf: null,
  editing: null,
  limited: [],
  done: {},
};
export type CaseView = ScreenView<Reads, Memory>;

/** How much one page of a list holds, the most one read gives, and of how many findings what each rests on is read. */
export const PAGE = 20;
export const MOST = 200;
export const FINDINGS = 20;
/** How many of the latest searches at each level may be cited from here. */
const LOOKS = 50;
/** How much of a document's text is read at once. */
const UNITS = 60;

/** Where the text of the page a member went to begins: there, or on from where they read to. */
function textFrom({ page, on }: Looking) {
  const after = pageAt(on);
  if (after !== null) return { after };
  return page === null || page === 0 ? null : { place: { kind: "pdf-page", ref: `page ${page + 1}`, page } };
}

export const projectOf = ({ subject }: Address): string => subject ?? "";
export const draftOf = ({ within }: Address): string | null => within;

/** Whether an id is an observation's, which stands among a case's documents and is none. */
export const isObservation = (id: string): boolean => id.startsWith("OBS-");
export const heldEach = (ids: readonly string[]): readonly Ask<Held>[] =>
  [...new Set(ids)].slice(0, MOST).map((document) => look(OPS.heldDocument, { document }));
const documentsOf = (targets: readonly { readonly target: unknown }[]): readonly string[] =>
  targets.map(targetOf).flatMap((one) => (one.kind === "content" ? [one.document] : []));

/** The calculations among what something rests on. */
const workedOf = (targets: readonly { readonly target: unknown }[]): readonly string[] =>
  targets.map(targetOf).flatMap((one) => (one.kind === "calculation" ? [one.calculation] : []));
const workedEach = (ids: readonly string[]): readonly Ask<Worked>[] =>
  [...new Set(ids)].slice(0, MOST).map((calculation) => look(OPS.readCalculation, { calculation }));
/** The calculations that the sentences of a draft cite, as far as the reader sees them. */
const workedCited = ({ parts }: Draft): readonly string[] =>
  Object.values(parts as Readonly<Record<string, { readonly words: unknown }>>)
    .flatMap(({ words }) => (Array.isArray(words) ? (words as readonly { readonly cites?: unknown }[]) : []))
    .flatMap(({ cites }) => (Array.isArray(cites) ? (cites as readonly { readonly calculation?: unknown }[]) : []))
    .flatMap(({ calculation }) => (typeof calculation === "string" ? [calculation] : []));

/** The questions a draft chose that the reader may see. */
export const chosenOf = (draft: Draft): readonly string[] =>
  (draft.parts.findings.words ?? []).flatMap(({ question }) => (typeof question === "string" ? [question] : []));

type Conflict = {
  readonly finding: string;
  readonly conflict: string;
  readonly stated: "in_tension" | "explained" | "held_irreconcilable" | "record_not_shown";
  readonly unseen: boolean;
  /** Of one that is a duty of whose law's end something not open to all the project tells otherwise, or a rule of which it
   *  tells otherwise whether it was in force or bound the office. */
  readonly end?: EndToldOtherwise | RuleToldOtherwise;
};
/** Each contradiction in the record that the case has to tell of: one that no owner has acknowledged, with the stamp of
 *  what is acknowledged; or one that somebody did, with who and when. */
// canon:kz6rn4 — The disclosure is stated and attributed
export const conflictsIn = ({ wants, notices }: Pick<Answer<"checkCase">, "wants" | "notices">) => [
  ...wants.flatMap((one) =>
    one.want === "conflict_acknowledged"
      ? [{ ...(one as Conflict), shown: String(one.shown), acknowledged: null, readInPart: false }]
      : [],
  ),
  ...notices.flatMap((one) =>
    one.notice === "conflict_stated"
      ? [{ ...(one as Conflict), shown: null, acknowledged: one.acknowledged, readInPart: one.readInPart }]
      : [],
  ),
];

/** Those of them that stand in the record, by their ids, which words may be written on and a sentence may cite. */
export const contradictionsIn = (checked: Parameters<typeof conflictsIn>[0]): readonly string[] =>
  conflictsIn(checked).flatMap(({ conflict, end }) => (end === undefined ? [conflict] : []));

/** The documents something is wanted of, each once. */
export const wantedOf = ({ wants }: Pick<Answer<"checkCase">, "wants">): readonly string[] =>
  wants.flatMap((one) =>
    "document" in one
      ? [one.document as string]
      : one.want === "how_they_know" && !isObservation(one.material as string)
        ? [one.material as string]
        : "for" in one && typeof one.for === "object" && "attested" in one.for
          ? [one.for.attested as string]
          : [],
  );
export const candidatesOf = (checked: Pick<Answer<"checkCase">, "wants" | "notices">): readonly string[] =>
  conflictsIn(checked)
    .filter(({ unseen, end }) => !unseen && end === undefined)
    .map(({ conflict }) => conflict);
/** The contradictions the case has to tell of, as they are read; and the documents something is wanted of. */
export const candidatesRead = ({ readings: { check } }: CaseView): readonly Reading<Answer<"readCandidate">>[] => {
  const read = valueIn(check);
  return (read?.each.slice(0, candidatesOf(read.given).length) ?? []) as readonly Reading<Answer<"readCandidate">>[];
};
export const wantedRead = ({ readings: { check } }: CaseView): readonly Reading<Held>[] => {
  const read = valueIn(check);
  return (read?.each.slice(candidatesOf(read.given).length) ?? []) as readonly Reading<Held>[];
};

/** The check of a draft as Case asks it, and as a save answers it. */
const checkAsked = (project: string, draft: string): Ask<Answer<"checkCase">> =>
  look(OPS.checkCase, { project, draft, opens: "closed" });
/** What an act that wrote a draft answered of the check, so that Case needn't ask it again: the case is then composed
 *  once. Where the act couldn't tell it, it is asked as after any other. */
export const checkToo = ({ address }: Pick<CaseView, "address">) => ({
  answers: ({ written: { checked } }: { readonly written: Pick<DraftWritten, "checked"> }) =>
    checked === undefined ? null : { ask: checkAsked(projectOf(address), draftOf(address) ?? ""), answer: checked },
});

type Asks = { readonly [K in keyof Reads]: Ask<Reads[K]> };
export function asks(address: Address, memory: Memory, now: () => number): Asks {
  const project = projectOf(address);
  // Whoever is asked how they would be named may take no part in the project, and is told no more than what is asked.
  if (isAsk(project))
    return {
      court: look(OPS.courtNotice, {}),
      named: each(look(OPS.creditAsked, { ask: project }), ({ for: what }) =>
        typeof what === "object" && "attested" in what ? heldEach([what.attested]) : [],
      ),
    } as unknown as Asks;
  const draft = draftOf(address);
  const isCiting = memory.writing !== null || memory.editing !== null;
  const whole = draft === null ? null : look(OPS.readDraft, { project, draft });
  return {
    standing: refreshed(look(OPS.projectStanding, { project })),
    ...(isDraft(project) && {
      whose: each(look(OPS.ownProjects, {}), (all) =>
        all
          .filter(({ position }) => position === "joined" || position === "owner")
          .map((one) => look(OPS.drafts, { project: one.project, after: null, limit: MOST })),
      ),
    }),
    drafts: refreshed(look(OPS.drafts, { project, after: pageAt(memory.draftsOn), limit: MOST })),
    published: look(OPS.listCases, { project, after: pageAt(memory.publishedOn), limit: PAGE }),
    court: look(OPS.courtNotice, {}),
    readiness: look(OPS.caseReadiness, { project, after: null, limit: MOST }),
    ...(draft !== null &&
      whole !== null && {
        draft: refreshed(whole),
        copy: refreshed(look(OPS.readReviewCopy, { project, draft })),
        check: each<Answer<"checkCase">, Answer<"readCandidate"> | Held>(checkAsked(project, draft), (checked) => [
          ...candidatesOf(checked).map((candidate) => look(OPS.readCandidate, { candidate })),
          ...heldEach([...wantedOf(checked), ...documentsNoticed(checked.notices)]),
        ]),
        last: each(whole, ({ stands }) =>
          stands.as !== "next_edition"
            ? []
            : [
                each(look(OPS.drafts, { project, after: null, limit: MOST }), ({ items }) =>
                  items
                    .filter(
                      (one) =>
                        one.stands.as === "published" &&
                        one.stands.case === stands.case &&
                        one.stands.edition === stands.edition - 1,
                    )
                    .map((one) => look(OPS.readDraft, { project, draft: one.draft })),
                ),
              ],
        ),
        questions: each(whole, (given) =>
          chosenOf(given)
            .slice(0, FINDINGS)
            .map((question) =>
              each(look(OPS.readQuestion, { question }), ({ basis }) => heldEach(documentsOf(basis.legs))),
            ),
        ),
        worked: each(whole, (given) =>
          chosenOf(given)
            .slice(0, FINDINGS)
            .map((question) =>
              each(look(OPS.readQuestion, { question }), ({ basis }) => workedEach(workedOf(basis.legs))),
            ),
        ),
        workedCited: each(whole, (given) => workedEach(workedCited(given))),
        stances: look(OPS.stances, { project, states: ["open", "concluded"], after: null, limit: MOST }),
        conflicts: look(OPS.candidates, {
          ...{ about: { project }, weights: null, states: null, order: "newest" as const },
          ...{ after: null, limit: MOST },
        }),
        ruled: askRules(project, draft, now),
        outcomes: each(whole, ({ stands }) =>
          stands.as === "next_edition" ? [look(OPS.outcomesCarried, { case: stands.case })] : [],
        ),
        lens: look(OPS.readLens, { project, after: null, limit: MOST }),
        suggested: refreshed(look(OPS.openDraftings, { project, request: null, after: null, limit: MOST })),
        suggestedAside: refreshed(
          look(OPS.openDraftings, { project, request: null, after: null, limit: MOST, aside: true }),
        ),
        credits: refreshed(look(OPS.credits, { project, draft, after: null, limit: MOST })),
        ...(memory.holding !== null && { holds: look(OPS.copyHolds, memory.holding) }),
        ...(memory.looking !== null && {
          home: look(OPS.homeDetails, { project, draft, document: memory.looking.document }),
          ...(memory.looking.page !== null && {
            homeText: look(OPS.readText, {
              document: memory.looking.document,
              from: textFrom(memory.looking),
              limit: UNITS,
            }),
          }),
        }),
        ...(memory.keptOn !== null && {
          kept: look(OPS.keptVersions, { project, draft, after: pageAt(memory.keptOn), limit: PAGE }),
        }),
        ...(memory.removedOf !== null && {
          history: each(
            look(OPS.questionHistory, { question: memory.removedOf, after: null, limit: MOST }),
            ({ items }) => heldEach(documentsOf(items.flatMap(({ target }) => (target === null ? [] : [{ target }])))),
          ),
        }),
        ...(isCiting && {
          events: each(look(OPS.readProject, { project }), ({ objective }) =>
            (objective?.scope.about ?? []).length === 0
              ? []
              : [look(OPS.timeline, { over: objective?.scope.about ?? [], from: null, to: null, limit: MOST })],
          ),
          actions: look(OPS.projectActions, { project, after: null, limit: MOST }),
          looks: each(look(OPS.projectStanding, { project }), () =>
            (["meaning", "content", "documents", "internet"] as const).map((level) =>
              look(OPS.readFrontier, { level, part: "looked", after: null, limit: LOOKS }),
            ),
          ),
        }),
      }),
  };
}

// ---- what is known of a draft ----

/** Whether what a draft says can be changed here: by a member who takes part, while it is being written. */
export const mayWrite = (view: CaseView, draft: Draft): boolean => isOpenTo(view, draft) && contributes(view);
/** Whether the reader takes part and the draft is being written: whoever does may comment on it and say that they read
 *  what it leaves out. */
// canon:n55d14 — Who may acknowledge the statement
export const isOpenTo = (view: CaseView, { aside, stands }: Pick<Draft, "aside" | "stands">): boolean =>
  isIn(view) && !aside && stands.as !== "published";

/** Whether the case is checked for the reader as it would be signed now: for an owner, while the draft is written. What
 *  was published or set aside is told by its copy to everybody. */
export const isChecked = (view: CaseView, { aside, stands }: Pick<Draft, "aside" | "stands">): boolean =>
  isOwner(view) && !aside && stands.as !== "published";

/** The outcomes that wait for the edition the draft would be. */
export const outcomesIn = ({ readings: { outcomes } }: CaseView) =>
  (valueIn(outcomes)?.each ?? []).flatMap((one) => (one.is === "read" ? one.value.carried : []));

/** The latest search of each thing that was looked at, those of them that are read. */
export const looksIn = ({ readings: { looks } }: CaseView) =>
  (valueIn(looks)?.each ?? []).flatMap((one) =>
    one.is === "read" ? one.value.entries.items.flatMap((entry) => (entry.looked ? [entry.latest] : [])) : [],
  );

/** What is held of each document that the draft's findings rest on or something is wanted of. */
export const documentsHeld = (view: CaseView): readonly Reading<Held>[] => [
  ...(valueIn(view.readings.questions)?.each ?? []).flatMap((one) => (one.is === "read" ? one.value.each : [])),
  ...(valueIn(view.readings.history)?.each ?? []),
  ...wantedRead(view),
];
/** A document of the case by what it is called: as the record holds it where that is read here, else as the evidence of
 *  the draft's copy has it, which holds the papers that a rule or an undoing alone brings too. */
// canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
export function documentHere(view: CaseView, id: string, read: readonly Reading<Held>[] = documentsHeld(view)): View {
  const one = evidenceOf(view)?.materials?.find(({ document }) => String(document) === id);
  if (one === undefined || read.some((each) => each.is === "read" && String(each.value.document) === id))
    return documentAmong(read, id);
  const name = materialCalled(one);
  return thing({ kind: "document", id, name, card: [name, said("screen.intake.document-card")] });
}
/** The questions the draft chose, whole, those of them that are read. */
export const questionsRead = ({ readings: { questions } }: CaseView): readonly Question[] =>
  (valueIn(questions)?.each ?? []).flatMap((one) => (one.is === "read" ? [one.value.given] : []));

/** What a calculation works out, as the evidence of a case has it. */
export const workedIn = (facts: Evidence | null, id: string): string | null =>
  facts?.calculations?.find(({ calculation }) => String(calculation) === id)?.question ?? null;
/** The same as its own page is headed, or as the evidence of the draft's copy has it; `null` where neither is read, or is
 *  there for the reader. */
export function workedQuestion(view: CaseView, id: string): string | null {
  const { worked, workedCited: cited } = view.readings;
  const all = [
    ...(valueIn(worked)?.each ?? []).flatMap((one) => (one.is === "read" ? one.value.each : [])),
    ...(valueIn(cited)?.each ?? []),
  ];
  return (
    all.flatMap((one) => (one.is === "read" && String(one.value.id) === id ? [one.value.question] : []))[0] ??
    workedIn(evidenceOf(view), id)
  );
}

/** A question of the project's by its words, by whichever read has them. */
export function questionHere(view: CaseView, id: string): View {
  const { stances } = view.readings;
  const words =
    questionsRead(view).find(({ question }) => question === id)?.words ??
    valueIn(stances)?.items.find(({ question }) => question === id)?.words ??
    null;
  return questionNamed(id, words);
}
/** A finding by its number in the draft, from one, and its question's words. */
export function findingHere(view: CaseView, id: string): View {
  const place = (valueIn(view.readings.draft)?.parts.findings.words ?? []).findIndex(({ question }) => question === id);
  return place < 0
    ? questionHere(view, id)
    : together(said({ key: "screen.published.finding", values: { n: place + 1 } }), space, questionHere(view, id));
}

/** The evidence of a draft's copy, which another package answers as plain data. */
export type Evidence = {
  readonly [Part in EvidencePart]:
    | (Part extends "contradictions"
        ? readonly CopyContradiction[]
        : Part extends "materials"
          ? readonly CopyMaterial[]
          : CaseDocument[Part])
    | null;
} & Pick<CaseDocument, "personFacts"> & { readonly leftOut?: CaseDocument["leftOut"] | null };
export const factsOf = (copy: Answer<"readReviewCopy">["copy"] | null): Evidence | null =>
  (copy?.evidence?.facts ?? null) as unknown as Evidence | null;
/** The evidence in the draft's copy, `null` where none stands there or it isn't read. */
export const evidenceOf = (view: CaseView): Evidence | null =>
  factsOf(valueIn(asked(view.readings.copy))?.copy ?? null);
/** The id of a document or an observation of the evidence, by the fingerprint the case states it under. */
export const materialHere = (view: CaseView, fingerprint: string | null): CopyMaterial | null =>
  evidenceOf(view)?.materials?.find(({ sha256 }) => sha256 === fingerprint) ?? null;
/** Which question a finding of the evidence answers, by the key it has there. */
export const questionByKey = (view: CaseView, key: string | null): string | null =>
  key === null ? null : (evidenceOf(view)?.chain?.find((one) => one.key === key)?.inquiry ?? null);
