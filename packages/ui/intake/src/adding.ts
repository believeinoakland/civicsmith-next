// What the three ways of adding share: what the screen reads and remembers, the question and project it was opened from,
// and what every submission says of itself.

import { codeWord } from "@civicsmith/edge-words";
import type { ArchiveSaving } from "@civicsmith/intake-attestations";
import type { AlreadyHeld, Captured, CapturePage, Purpose } from "@civicsmith/intake-capture";
import type { ArchiveSaveChoice } from "@civicsmith/intake-fetch";
import type { FileSafetyShown } from "@civicsmith/intake-file-safety";
import type { CaptureOutcome, CaptureRequest, FileStated, PageAs, UploadOpen } from "@civicsmith/intake-gathering";
import type { SourceLogin } from "@civicsmith/intake-member-sign-ins";
import type { SourcePartStanding } from "@civicsmith/intake-source-parts";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { ContentPage, ObservationShown } from "@civicsmith/slice-content";
import type { Looked } from "@civicsmith/slice-operations";
import type { InquiryPage, QuestionListed, QuestionShown } from "@civicsmith/slice-question-reading";
import {
  type Address,
  called,
  field,
  type Given,
  layout,
  press,
  row,
  type ScreenView,
  said,
  thing,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { isQuestion, projectNamed, type Turned, type WithProjects } from "./parts.ts";
import type { Ground } from "./removing.ts";

export type Reads = {
  /** What the safety check says of the file that was added last. */
  readonly safety?: FileSafetyShown;
  readonly from: QuestionShown;
  /** The project the screen was opened from. */
  readonly project: ProjectStanding;
  readonly questions: InquiryPage<QuestionListed>;
  readonly saving: ArchiveSaving;
  readonly requests: CapturePage<CaptureRequest>;
  readonly logins: readonly SourceLogin[];
  readonly uploads: readonly UploadOpen[];
  readonly parts: SourcePartStanding;
  /** What the member recorded of what they saw or heard, newest first. */
  readonly accounts: WithProjects<ContentPage<ObservationShown>>;
};

export type Way = "address" | "file" | "saw";
/** How a member came by a file. */
export type CameBy = "made" | "handed" | "sent" | "downloaded";
/** Who gave them what they were handed or sent, or downloaded. */
export type GaveBy = NonNullable<Extract<FileStated["arrival"], { readonly came: "given" }>["gave"]>;
export type Weighed = FileStated["weighing"] & Pick<FileStated, "evidence">;

export type Memory = {
  /** The account that is being removed for good, and on what ground. */
  readonly removing: string | null;
  readonly ground: Ground | null;
  readonly way: Way;
  /** How many things were added on this screen: each has fields of its own, so that nothing of one is left in the next. */
  readonly added: number;
  readonly weighed: Weighed;
  readonly page: PageAs;
  readonly save: ArchiveSaveChoice;
  /** What the capture of an address came to, with the address as it was asked for. */
  readonly asked: string;
  /** The question that it was asked for, if any. */
  readonly question: string | null;
  readonly came: CaptureOutcome | null;
  /** That the address is watched, once it was asked for: by which watch, or `null` for one the member may not see. */
  readonly watch: { readonly id: string | null } | null;
  readonly looked: Looked | null;
  readonly turned: Turned;
  readonly cameBy: CameBy | null;
  /** Whether an office, a person or nobody gave it to them, `null` until they say. */
  readonly gaveBy: GaveBy | null;
  /** The upload under way: its id, how many parts the program has, and what was stated of the file as it began. */
  readonly upload: { readonly id: string; readonly parts: number; readonly stated: string } | null;
  readonly sending: { readonly part: number; readonly of: number } | null;
  readonly filed: Captured | AlreadyHeld | null;
  readonly relays: "none" | "named" | "unnamed";
  readonly recorded: boolean;
  readonly turnedAccounts: Turned;
};
export const UNBEGUN: Memory = {
  way: "address",
  added: 0,
  // What a document is where nobody says otherwise: each stands there to be seen and changed.
  weighed: { classification: "fact", criticality: "supporting", evidence: "document" },
  page: "as_served",
  save: "team_setting",
  asked: "",
  question: null,
  came: null,
  watch: null,
  looked: null,
  turned: [],
  cameBy: null,
  gaveBy: null,
  upload: null,
  sending: null,
  filed: null,
  removing: null,
  ground: null,
  relays: "none",
  recorded: false,
  turnedAccounts: [],
};
export type Adding = ScreenView<Reads, Memory>;

/** The name of a field, of the thing being added now. */
export const named = ({ memory }: Pick<Adding, "memory">, name: string): string => `${name}-${memory.added}`;

// ---- what it is for ----

/** The project and the question the screen was opened from, by its address. */
export function openedFrom({ subject, within }: Pick<Address, "subject" | "within">): {
  readonly project: string | null;
  readonly question: string | null;
} {
  if (subject === null) return { project: null, question: null };
  return isQuestion(subject) ? { project: null, question: subject } : { project: subject, question: within };
}

/** What stands above the ways of adding where the screen was opened from a question or a project: that a document or a
 *  file is filed for both, and that a member's own account is filed for neither. */
export function filedFor({ address, readings, memory }: Adding): View | null {
  const { project, question } = openedFrom(address);
  if (project === null && question === null) return null;
  if (memory.way === "saw")
    return layout("note", said(project === null ? "screen.add.account-apart" : "screen.add.account-apart-project"));
  return layout(
    "sheet",
    question === null
      ? null
      : row({
          mark: withIcon("question"),
          words: [
            said("screen.add.for-question"),
            called(" "),
            thing({
              kind: "question",
              id: question,
              name: readings.from?.is === "read" ? written(readings.from.value.words) : said("screen.add.the-question"),
              card: [said("screen.add.question-card")],
            }),
          ],
        }),
    project === null
      ? null
      : row({
          mark: withIcon("project"),
          words: [
            said("screen.add.for-project"),
            called(" "),
            projectNamed(project, [readings.project], "screen.add.the-project"),
          ],
        }),
  );
}

const NO_QUESTION = "none";
/** The question something is added for, where the screen was opened from none: the open ones, the newest first. */
export const forWhich = (view: Adding): View | null =>
  openedFrom(view.address).question === null ? whichQuestion(named(view, "question"), view.readings.questions) : null;
/** A field that offers the open questions. */
export function whichQuestion(name: string, questions: Adding["readings"]["questions"] | undefined): View | null {
  if (questions?.is !== "read") return null;
  const { items, next } = questions.value;
  if (items.length === 0) return null;
  return field({
    name,
    label: "screen.add.which-question",
    help:
      next === null ? "screen.add.which-question-help" : ["screen.add.which-question-help", "screen.add.newest-only"],
    takes: {
      one: [
        { value: NO_QUESTION, words: said("screen.add.no-question") },
        ...items.map(({ question, words }) => ({ value: question, words: called(words) })),
      ],
    },
    choices: "menu",
  });
}
export function purposeOf(view: Adding, { chosen }: Pick<Given, "chosen">): { [K in keyof Purpose]: string | null } {
  const { project, question } = openedFrom(view.address);
  return { project, question: question ?? questionChosen(chosen(named(view, "question"))) };
}
/** The question chosen in `whichQuestion`, `null` for none. */
export const questionChosen = (which: string | null): string | null => (which === NO_QUESTION ? null : which);

/** Whether what is added is kept to the project it is added for: a box, where there is one. Who hasn't joined it may not
 *  do that, as an administrator who only reads it, and is told so in its place. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const keptToProject = (view: Adding, means: "screen.add.keep-file" | "screen.add.keep-account"): View | null =>
  openedFrom(view.address).project === null
    ? null
    : isOutside(view)
      ? layout("note", said("screen.add.keep-not-in"))
      : field({
          name: named(view, "keep"),
          label: "screen.add.who-sees",
          takes: { any: [{ value: "keep", words: said("screen.add.keep"), means }] },
          choices: "plain",
        });
const isOutside = ({ readings: { project } }: Adding): boolean =>
  project?.is === "read" && (project.value.position === "uninvited" || project.value.position === "invited");
export const isKept = (view: Adding, { ticked }: Pick<Given, "ticked">): boolean =>
  ticked(named(view, "keep")).length > 0;

// ---- what it is ----

const CLASSES = ["fact", "analysis", "judgment"] as const;
const WEIGHTS = ["supporting", "crucial"] as const;
const KINDS = ["document", "recording", "witness_account"] as const;

/** What a submission says of itself: whether it states facts, analyses or judges, and how much rests on it; and of a file
 *  a member brings, what kind of evidence it is. */
// canon:rwrmga — Every submission carries its classification and its criticality
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
export function weighing(
  {
    memory,
    remember,
  }: { readonly memory: Pick<Memory, "weighed">; readonly remember: (some: Pick<Memory, "weighed">) => void },
  evidence: boolean,
): readonly (View | null)[] {
  const choose = <K extends keyof Weighed>(
    what: K,
    label: "screen.add.kind" | "screen.add.class" | "screen.add.weight",
    all: readonly { readonly value: Weighed[K]; readonly words: View }[],
  ): View =>
    field({
      name: what,
      label,
      takes: { one: all },
      choices: "menu",
      atOnce: {
        stands: memory.weighed[what],
        choose: (value) => remember({ weighed: { ...memory.weighed, [what]: value } }),
      },
    });
  return [
    evidence
      ? choose(
          "evidence",
          "screen.add.kind",
          KINDS.map((value) => ({ value, words: said(codeWord("provenance", value)) })),
        )
      : null,
    choose(
      "classification",
      "screen.add.class",
      CLASSES.map((value) => ({ value, words: said(codeWord("capture", value)) })),
    ),
    choose(
      "criticality",
      "screen.add.weight",
      WEIGHTS.map((value) => ({ value, words: said(codeWord("capture", value)) })),
    ),
  ];
}

/** Begins another of the same way, with nothing of the last left in its fields. */
export const another = ({ memory, remember }: Adding): View =>
  layout(
    "acts",
    press({
      label: "screen.add.another",
      means: "screen.add.another-means",
      icon: "add",
      does: () => remember({ ...UNBEGUN, way: memory.way, added: memory.added + 1 }),
    }),
  );
