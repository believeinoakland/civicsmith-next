// What the parts of the Proceeding share: what it reads and remembers, and the opening of its forms.

import type { SearchAnswer } from "@civicsmith/slice-find";
import type { Follow } from "@civicsmith/slice-following";
import type { Entity, EntityKind, Page } from "@civicsmith/substrate-entities";
import type {
  CitationsJudged,
  JudgmentForm,
  ProceedingFacet,
  ProceedingPutRight,
  ProceedingRead,
  StandingAnswer,
} from "@civicsmith/substrate-judgments";
import type { NormRead } from "@civicsmith/substrate-norm-binding";
import type { Norm } from "@civicsmith/substrate-norms";
import type { Arising, ObligationName, Occurrences } from "@civicsmith/substrate-obligations";
import type { Timeline } from "@civicsmith/substrate-time";
import { type Phrase, press, type RemovedFrom, type ScreenView, type View } from "@civicsmith/ui-shell";
import { type Found, type Looking, NOWHERE, type Source, type Whom } from "./choosing.ts";
import type { PlacesRead } from "./from-places.ts";
import { OPS } from "./ops.ts";
import type { Bundle, Named, Turned } from "./parts.ts";
import type { KindsRead } from "./proceeding-kinds.ts";
import { NONE_QUOTED, type Quoting, type StatusesRead } from "./response-statuses.ts";
import type { Relations } from "./standard-page.ts";
import type { EventsRead } from "./timeline-page.ts";

/** The forms of the page. One stands open at a time. */
export type FormName = "" | "party" | "register" | "copy" | "order" | "link" | "correct" | "stands";
/** `maker` made the report that recommends a duty; `actingFor` and `enforcer` are asked where whoever owes one may be
 *  outside government; `stands` is the one that stays of two that are one case. */
export type WhomKey = "forum" | "party" | "obligor" | "maker" | "actingFor" | "enforcer" | "stands";
export type DutyFrom = "court" | "recommendation";
export type Law = Pick<Norm, "id" | "citation">;
/** What an office reported of a duty stands among it, as `Quoting` has it. */
export type Memory = Quoting & {
  readonly form: FormName;
  /** How many times a form was sent, so that its fields begin blank for the next. */
  readonly made: number;
  readonly source: Looking<Source>;
  readonly whom: Readonly<Record<WhomKey, Looking<Whom>>>;
  /** The kind of proceeding chosen, by its key. */
  readonly kind: string | null;
  /** Whether a duty comes of a decision held here, or of a report that recommends it. */
  readonly from: DutyFrom | "";
  /** The law or rule a decision is linked to: what it was looked for by, and the one chosen. */
  readonly law: Looking<Law>;
  /** The name typed for a case to be entered, and the number typed for one to be registered with the court it stands at
   *  already, once typing pauses: what the record holds of either is shown before another is entered. */
  readonly near: string;
  readonly numbered: { readonly number: string; readonly forum: string | null };
  /** The pages turned to: of the list, and of a proceeding's registers and its decisions. */
  readonly turned: Turned;
  readonly turnedFollows: Turned;
  readonly turnedDecisions: Turned;
  /** The follow that stood already when the member asked for a register to be followed. */
  readonly stood: Follow | null;
  /** What went with a passage of a letter, of what whoever owes the duty just held was judged by. */
  readonly went: readonly RemovedFrom[];
};

export type Judged = {
  readonly norm: string;
  readonly form: JudgmentForm;
  readonly citation: string;
};
/** The register of a follow; or, of another kind of thing, none. */
export const registerIn = ({ subject }: Follow): string | null => ("address" in subject ? subject.address : null);
export type JudgedAsked =
  { readonly stands: StandingAnswer } | { readonly cites: CitationsJudged } | { readonly links: Relations };
export type Label = { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null };
export type OrdersAsked =
  | { readonly ahead: Occurrences }
  | { readonly names: readonly { readonly id: string; readonly name: ObligationName | null }[] }
  | { readonly labels: readonly Label[] };
export type Reads = {
  readonly list?: Page<Entity>;
  readonly near?: Found;
  /** The cases of the court chosen, once a number was typed. */
  readonly sameCourt?: Named<Page<ProceedingFacet>>;
  /** The court and number of those that have them. */
  readonly facets?: Page<ProceedingFacet>;
  /** The kinds the team's places list. */
  readonly kinds?: KindsRead;
  readonly entity?: Entity;
  readonly read?: Named<ProceedingRead>;
  /** Whether it was withdrawn as entered twice, and which others were withdrawn for it. */
  readonly right?: Named<ProceedingPutRight>;
  readonly line?: Timeline;
  /** The time zone of the team's place, asked for once a duty is to be held by a day. */
  readonly zone?: string | null;
  readonly follows?: Page<Follow>;
  readonly judged?: Bundle<Page<Judged>, Readonly<Record<string, JudgedAsked>>>;
  readonly orders?: Bundle<{ readonly obligations: readonly Arising[] }, Readonly<Record<string, OrdersAsked>>>;
  readonly source?: SearchAnswer;
  /** The statuses the team's places list, asked for once a duty is to be held. */
  readonly statuses?: StatusesRead;
  readonly reported?: SearchAnswer;
  readonly laws?: Page<Law>;
  readonly law?: NormRead;
} & PlacesRead & { readonly [K in WhomKey as `whom-${K}`]?: Found } & {
    readonly [K in `about-${string}`]?: EventsRead;
  };
export type ProceedingView = ScreenView<Reads, Memory>;

export const FORUMS: readonly EntityKind[] = ["institution", "body", "office"];
export const BEGUN: Memory = {
  form: "",
  made: 0,
  source: NOWHERE,
  whom: {
    forum: NOWHERE,
    party: NOWHERE,
    obligor: NOWHERE,
    maker: NOWHERE,
    actingFor: NOWHERE,
    enforcer: NOWHERE,
    stands: NOWHERE,
  },
  kind: null,
  from: "",
  ...NONE_QUOTED,
  law: NOWHERE,
  near: "",
  numbered: { number: "", forum: null },
  turned: [],
  turnedFollows: [],
  turnedDecisions: [],
  stood: null,
  went: [],
};
/** What the page remembers once something was recorded: the pages turned to, and nothing chosen or written for the next. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const recorded = ({ form, made, turnedFollows, turnedDecisions }: Memory): Memory => ({
  ...BEGUN,
  form,
  made: made + 1,
  turnedFollows,
  turnedDecisions,
});

/** The acts that stand in a form, for a guide that looks for one. */
const ACTS: Partial<Readonly<Record<FormName, readonly { readonly name: string }[]>>> = {
  party: [OPS.recordLine],
  register: [OPS.followSubject],
  order: [OPS.declareObligation],
  link: [OPS.linkJudgment],
  stands: [OPS.withdrawProceeding],
};
/** Opens a form, or closes the one that stands open. */
export const opens = ({ memory, remember }: ProceedingView, name: FormName, label: Phrase): View =>
  press({
    key: `open-${name}`,
    label: memory.form === name ? "screen.timeline.close-form" : label,
    means: memory.form === name ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
    ...(memory.form !== name && ACTS[name] !== undefined && { opens: ACTS[name] }),
    does: () => remember({ ...recorded(memory), form: memory.form === name ? "" : name }),
  });
