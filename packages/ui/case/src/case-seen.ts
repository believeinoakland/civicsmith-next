// What Case reads and remembers, whose draft it shows, and what the draft's findings and documents are called.

import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { DraftPart } from "@civicsmith/slice-case-drafts";
import type { CopyContradiction, CopyMaterial, EvidencePart } from "@civicsmith/slice-review-copies";
import {
  type Address,
  type Ask,
  each,
  look,
  type Reading,
  refreshed,
  type ScreenView,
  said,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { asked, isDraft, isIn, pageAt, questionNamed, space, type Turned, valueIn } from "./parts.ts";

export type Beside<T, U> = { readonly given: T; readonly each: readonly Reading<U>[] };
type Held = Answer<"heldDocument">;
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
  readonly drafts: Answer<"drafts">;
  readonly published: Answer<"listCases">;
  readonly court: Answer<"courtNotice">;
  readonly readiness: Answer<"caseReadiness">;
  /** Of one draft: its words; its copy, which holds the evidence as a published case would state it; the case as an
   *  owner would sign it now, with each contradiction it has to tell of; the questions it chose, with the documents
   *  they rest on; the project's questions; the bias in force; and what was suggested and waits. */
  readonly draft?: Draft;
  readonly copy?: Answer<"readReviewCopy">;
  readonly check?: Beside<Answer<"checkCase">, Answer<"readCandidate">>;
  readonly questions?: Beside<Draft, Beside<Question, Held>>;
  readonly stances?: Answer<"stances">;
  readonly lens?: Answer<"readLens">;
  readonly suggested?: Answer<"openDraftings">;
  /** Asked only while they are wanted: the versions kept of its parts; what was taken off one of its findings; and,
   *  while something is chosen to cite, what else of the project's there is to choose. */
  readonly kept?: Answer<"keptVersions">;
  readonly history?: Beside<Answer<"questionHistory">, Held>;
  readonly events?: Beside<Answer<"readProject">, Answer<"timeline">>;
  readonly actions?: Answer<"projectActions">;
  readonly determined?: Answer<"determinations">;
  readonly looks?: Beside<Answer<"projectStanding">, Answer<"readFrontier">>;
  readonly outcomes?: Beside<Draft, Answer<"outcomesCarried">>;
};
/** What the member is writing: a part, over which stamp of it, and which of its sentences or entries, `null` for a new
 *  one. The stamp is the one they read, so nobody's words are written over unseen. */
export type Writing = { readonly part: DraftPart; readonly over: string; readonly at: number | null };
export type Memory = {
  readonly writing: Writing | null;
  readonly publishedOn: Turned;
  readonly draftsOn: Turned;
  readonly keptOn: Turned | null;
  /** The finding whose taken-off citations are shown. */
  readonly removedOf: string | null;
  /** The proposal being changed before it is taken up. */
  readonly editing: string | null;
  /** What is cited again that is limited to some projects, once an act was refused for want of saying so knowingly. */
  readonly limited: readonly string[];
  /** How many acts were done here, by which a field of an act that was done begins empty again. */
  readonly done: number;
};
export const NOTHING: Memory = {
  writing: null,
  publishedOn: [],
  draftsOn: [],
  keptOn: null,
  removedOf: null,
  editing: null,
  limited: [],
  done: 0,
};
export type CaseView = ScreenView<Reads, Memory>;

/** How much one page of a list holds, the most one read gives, and of how many findings what each rests on is read. */
export const PAGE = 20;
export const MOST = 200;
export const FINDINGS = 20;
/** How many of the latest searches at each level may be cited from here. */
const LOOKS = 50;

export const projectOf = ({ subject }: Address): string => subject ?? "";
export const draftOf = ({ within }: Address): string | null => within;

const heldEach = (ids: readonly string[]): readonly Ask<Held>[] =>
  [...new Set(ids)].slice(0, MOST).map((document) => look(OPS.heldDocument, { document }));
const documentsOf = (targets: readonly { readonly target: unknown }[]): readonly string[] =>
  targets.map(targetOf).flatMap((one) => (one.kind === "content" ? [one.document] : []));

/** The questions a draft chose that the reader may see. */
export const chosenOf = (draft: Draft): readonly string[] =>
  (draft.parts.findings.words ?? []).flatMap(({ question }) => (typeof question === "string" ? [question] : []));

type Conflict = {
  readonly finding: string;
  readonly conflict: string;
  readonly stated: "in_tension" | "explained" | "held_irreconcilable" | "record_not_shown";
  readonly unseen: boolean;
};
/** Each contradiction in the record that the case has to tell of: one that no owner has acknowledged, with the stamp of
 *  what is acknowledged; or one that somebody did, with who and when. */
// canon:kz6rn4 — The disclosure is stated and attributed
export const conflictsIn = ({ wants, notices }: Answer<"checkCase">) => [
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

export function asks(address: Address, memory: Memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } {
  const project = projectOf(address);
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
        check: each(look(OPS.checkCase, { project, draft, opens: "closed" }), (checked) =>
          conflictsIn(checked)
            .filter(({ unseen }) => !unseen)
            .map(({ conflict }) => look(OPS.readCandidate, { candidate: conflict })),
        ),
        questions: each(whole, (given) =>
          chosenOf(given)
            .slice(0, FINDINGS)
            .map((question) =>
              each(look(OPS.readQuestion, { question }), ({ basis }) => heldEach(documentsOf(basis.legs))),
            ),
        ),
        stances: look(OPS.stances, { project, states: ["open", "concluded"], after: null, limit: MOST }),
        lens: look(OPS.readLens, { project, after: null, limit: MOST }),
        suggested: refreshed(look(OPS.openDraftings, { project, request: null, after: null, limit: MOST })),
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
          determined: look(OPS.determinations, {
            ...{ project, event: null, office: null, norm: null, finding: null, outcome: null },
            ...{ superseded: false, after: null, limit: MOST },
          }),
          looks: each(look(OPS.projectStanding, { project }), () =>
            (["meaning", "content", "documents", "internet"] as const).map((level) =>
              look(OPS.readFrontier, { level, part: "looked", after: null, limit: LOOKS }),
            ),
          ),
          outcomes: each(whole, ({ stands }) =>
            stands.as === "next_edition" ? [look(OPS.outcomesCarried, { case: stands.case })] : [],
          ),
        }),
      }),
  };
}

// ---- what is known of a draft ----

/** Whether what a draft says can be changed here: by a member who takes part, while it is being written. */
export const mayWrite = (view: CaseView, { aside, stands }: Draft): boolean =>
  isIn(view) && !aside && stands.as !== "published";

/** The outcomes that wait for the edition the draft would be. */
export const outcomesIn = ({ readings: { outcomes } }: CaseView) =>
  (valueIn(outcomes)?.each ?? []).flatMap((one) => (one.is === "read" ? one.value.carried : []));

/** The latest search of each thing that was looked at, those of them that are read. */
export const looksIn = ({ readings: { looks } }: CaseView) =>
  (valueIn(looks)?.each ?? []).flatMap((one) =>
    one.is === "read" ? one.value.entries.items.flatMap((entry) => (entry.looked ? [entry.latest] : [])) : [],
  );

/** What is held of each document that the draft's findings rest on. */
export const documentsHeld = ({ readings: { questions, history } }: CaseView): readonly Reading<Held>[] => [
  ...(valueIn(questions)?.each ?? []).flatMap((one) => (one.is === "read" ? one.value.each : [])),
  ...(valueIn(history)?.each ?? []),
];
/** The questions the draft chose, whole, those of them that are read. */
export const questionsRead = ({ readings: { questions } }: CaseView): readonly Question[] =>
  (valueIn(questions)?.each ?? []).flatMap((one) => (one.is === "read" ? [one.value.given] : []));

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
};
/** The evidence in the draft's copy, `null` where none stands there or it isn't read. */
export const evidenceOf = (view: CaseView): Evidence | null =>
  (valueIn(asked(view.readings.copy))?.copy.evidence?.facts ?? null) as unknown as Evidence | null;
/** Which question a finding of the evidence answers, by the key it has there. */
export const questionByKey = (view: CaseView, key: string | null): string | null =>
  key === null ? null : (evidenceOf(view)?.chain?.find((one) => one.key === key)?.inquiry ?? null);
