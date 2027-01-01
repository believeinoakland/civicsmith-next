// What a project's dashboard reads and remembers.

import { type Address, type Ask, each, look, type Reading, refreshed, type ScreenView } from "@civicsmith/ui-shell";
import { askPersons, type Naming, type Persons } from "./naming.ts";
import { type Answer, OPS } from "./ops.ts";
import { pageAt, type Turned } from "./parts.ts";
import { type Beside, MOST, projectOf } from "./project-seen.ts";

export type Copies = Beside<Answer<"readQuestion">, Answer<"newerCopiesNoticed">>;
export type Reads = {
  readonly standing: Answer<"projectStanding">;
  readonly work: Answer<"readProject">;
  readonly feed: Answer<"readFeed">;
  readonly held: Answer<"heldCaptures">;
  readonly who: Answer<"participants">;
  readonly evidence: Answer<"whereEvidenceStands">;
  readonly cases: Answer<"caseReadiness">;
  readonly selection: Answer<"selection">;
  readonly actions: Answer<"actions">;
  readonly milestones: Answer<"milestones">;
  readonly court: Answer<"courtNotice">;
  /** The zone the team reads its days in. */
  readonly zone: Answer<"teamZone">;
  /** What happened to whom and what the objective is about; nothing where it names nobody. */
  readonly story: Beside<Answer<"readProject">, Answer<"timeline">>;
  /** The question whose citation is being compared with a newer copy, with what is noticed for each of its legs there;
   *  asked only then. */
  readonly copies?: Copies;
  /** Whom a question being taken up names, once it is known to name somebody. */
  readonly persons?: Persons;
};
export type Memory = {
  /** Where the member's feed was turned to. */
  readonly feedOn: Turned;
  /** The item whose citation is compared, with its question and the documents it names. */
  readonly comparing: {
    readonly item: string;
    readonly question: string;
    readonly documents: readonly string[];
  } | null;
  /** Whether the program refused to move the citation unless the member says that the copy is limited to some. */
  readonly isLimited: boolean;
  readonly naming: Naming;
};
export const NOTHING: Memory = { feedOn: [], comparing: null, isLimited: false, naming: null };
export type DashboardView = ScreenView<Reads, Memory>;

/** The legs of a question that rest on one of some documents, each with the place it cites. */
export const legsOn = ({ basis }: Answer<"readQuestion">, documents: readonly string[]) =>
  basis.legs.flatMap(({ leg, target }) =>
    target.kind === "content" && documents.includes(String(target.document))
      ? [{ leg: String(leg), document: String(target.document), address: String(target.address) }]
      : [],
  );

export function asks(
  address: Address,
  memory: Memory,
  _me: unknown,
  _beside: unknown,
  now: () => number,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } {
  const project = projectOf(address);
  const { comparing } = memory;
  const whole = { project, after: null, limit: MOST };
  return {
    standing: refreshed(look(OPS.projectStanding, { project })),
    work: refreshed(look(OPS.readProject, { project })),
    feed: refreshed(look(OPS.readFeed, { order: "usual", class: null, after: pageAt(memory.feedOn), limit: MOST })),
    held: refreshed(look(OPS.heldCaptures, { of: { project }, which: "held", after: null, limit: MOST })),
    who: look(OPS.participants, { project }),

    evidence: look(OPS.whereEvidenceStands, whole),
    cases: look(OPS.caseReadiness, whole),
    selection: look(OPS.selection, whole),
    actions: refreshed(
      look(OPS.actions, {
        ...{ project: project as never, kind: null, state: null, to: null, restsOn: null, move: null },
        ...{ basisMoved: false, after: null, limit: MOST },
      }),
    ),
    milestones: look(OPS.milestones, whole),
    court: look(OPS.courtNotice, {}),
    zone: look(OPS.teamZone, {}),
    ...askPersons(memory.naming, now),
    story: each(look(OPS.readProject, { project }), ({ objective }) =>
      objective === null || objective.scope.about.length === 0
        ? []
        : [look(OPS.timeline, { over: objective.scope.about, from: null, to: null, limit: MOST })],
    ),
    ...(comparing !== null && {
      copies: each(look(OPS.readQuestion, { question: comparing.question }), (question) =>
        legsOn(question, comparing.documents).map(({ leg }) =>
          look(OPS.newerCopiesNoticed, { question: comparing.question, version: null, leg }),
        ),
      ),
    }),
  };
}

/** Whether it couldn't be had, which is never told as there being nothing. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const isUnread = (read: Reading<unknown> | undefined): boolean =>
  read?.is === "refused" || read?.is === "unreached";
/** What a reading holds, or `null` while it has none. */
export const valueOf = <T>(read: Reading<T>): T | null => (read.is === "read" ? read.value : null);
