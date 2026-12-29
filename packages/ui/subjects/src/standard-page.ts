// What the parts of the Standard share: what it reads and remembers, and how a rule's kinds and issuers are told.

import type { WordKey } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { EntityKind, Page } from "@civicsmith/substrate-entities";
import type { HeldProposal, NormRead } from "@civicsmith/substrate-norm-binding";
import type { InForceAnswer, Norm, Relation } from "@civicsmith/substrate-norms";
import type { Event } from "@civicsmith/substrate-time";
import { called, type ScreenView, type View } from "@civicsmith/ui-shell";
import { type Law, type Looking, NOWHERE, type Source, type Whom } from "./choosing.ts";
import { type Bundle, entityNamed, type Named, type Names, type Turned, type Words } from "./parts.ts";
import type { ActsRead } from "./standard-acts.ts";
import type { EventsRead } from "./timeline-page.ts";

/** The places of the page where a passage, somebody, or another rule is chosen: one for each form. */
export type SourceKey = "through" | "adopt" | "impose" | "relate" | "declare";
export type WhomKey = "adopt" | "impose" | "benchmark" | "issuer" | "proceeding";
export type LawKey = "adopt" | "impose" | "relate" | "supersedes";
export type FormKey = SourceKey | "benchmark" | "day";
export type Memory = {
  readonly source: Readonly<Record<SourceKey, Looking<Source>>>;
  readonly whom: Readonly<Record<WhomKey, Looking<Whom>>>;
  readonly law: Readonly<Record<LawKey, Looking<Law>>>;
  /** How many times each form was sent, so that its fields begin blank for the next. */
  readonly made: Readonly<Record<FormKey, number>>;
  /** The day it is asked about; empty for none. */
  readonly day: string;
  /** The provision it is asked of; empty for the whole rule. */
  readonly path: string;
  /** What adopted it: another rule or something that happened. */
  readonly adoptedBy: string;
  /** What is being entered: its kind, and whether its text is held, cited or was looked for in vain. */
  readonly kind: string;
  readonly held: string;
  /** The proposal that is taken up by entering it; empty for none. */
  readonly proposal: string;
  /** The project whose proposals are listed; empty for those made for none. */
  readonly project: string;
  /** The list: the words of a citation looked for, a kind, and the pages turned to. */
  readonly words: string;
  readonly listed: string;
  readonly turned: Turned;
  /** The pages turned to of what was proposed, and of each set of links to other rules. */
  readonly turnedProposals: Turned;
  readonly turnedTemporal: Turned;
  readonly turnedReferential: Turned;
  /** The pages turned to of the acts set beside the rule. */
  readonly turnedActs: Turned;
};
export const BEGUN: Memory = {
  source: { through: NOWHERE, adopt: NOWHERE, impose: NOWHERE, relate: NOWHERE, declare: NOWHERE },
  whom: { adopt: NOWHERE, impose: NOWHERE, benchmark: NOWHERE, issuer: NOWHERE, proceeding: NOWHERE },
  law: { adopt: NOWHERE, impose: NOWHERE, relate: NOWHERE, supersedes: NOWHERE },
  made: { through: 0, adopt: 0, impose: 0, relate: 0, declare: 0, benchmark: 0, day: 0 },
  day: "",
  path: "",
  adoptedBy: "",
  kind: "",
  held: "",
  proposal: "",
  project: "",
  words: "",
  listed: "",
  turned: [],
  turnedProposals: [],
  turnedTemporal: [],
  turnedReferential: [],
  turnedActs: [],
};
/** What the page remembers once a form was sent: nothing chosen or written for the next. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const sent = (memory: Memory, form: FormKey): Partial<Memory> => ({
  made: { ...memory.made, [form]: memory.made[form] + 1 },
  source: { ...memory.source, ...(form in memory.source && { [form]: NOWHERE }) },
  whom: {
    ...memory.whom,
    ...(form in memory.whom && { [form]: NOWHERE }),
    ...(form === "declare" && { issuer: NOWHERE, proceeding: NOWHERE }),
  },
  law: {
    ...memory.law,
    ...(form in memory.law && { [form]: NOWHERE }),
    ...(form === "declare" && { supersedes: NOWHERE }),
  },
  ...(form === "adopt" && { adoptedBy: "" }),
  ...(form === "declare" && { kind: "", held: "", proposal: "" }),
});

/** What is asked of other rules that this one names: the citation of each. */
export type Cited = Bundle<unknown, Readonly<Record<string, Norm>>>;
/** What each of several answers names, by its id: other rules, documents and events. */
type Beside = Readonly<Record<string, Norm | HeldDocument | Event>>;
export type Relations = Bundle<Page<Relation>, Beside>;
export type Reads = {
  readonly read?: Named<NormRead>;
  readonly words?: Bundle<NormRead, Readonly<Record<string, Words>>>;
  readonly cited?: Cited;
  readonly temporal?: Relations;
  readonly referential?: Relations;
  readonly versions?: Bundle<NormRead, { readonly all: readonly Norm[] }>;
  readonly inForce?: Bundle<InForceAnswer, Beside>;
  readonly events?: EventsRead;
  readonly acts?: ActsRead;
  readonly zone?: string | null;
  readonly list?: Named<Page<Norm>>;
  /** What was proposed, with what each proposal names; and the projects of the member's that some may be made for. */
  readonly proposals?: Bundle<Page<HeldProposal>, Beside>;
  readonly projects?: readonly ProjectStanding[];
} & { readonly [K in SourceKey as `source-${K}`]?: SearchAnswer } & {
  readonly [K in WhomKey as `whom-${K}`]?: Page<import("@civicsmith/substrate-entities").Entity>;
} & { readonly [K in LawKey as `law-${K}`]?: Page<Norm> };
export type StandardView = ScreenView<Reads, Memory>;

/** Who can issue, adopt or be bound by a rule. */
export const BODIES: readonly EntityKind[] = ["institution", "body", "office"];
export const KINDS = {
  statute: "screen.standard.kind-statute",
  regulation: "screen.standard.kind-regulation",
  ordinance: "screen.standard.kind-ordinance",
  court: "screen.standard.kind-court",
  agency: "screen.standard.kind-agency",
  policy: "screen.standard.kind-policy",
  commitment: "screen.standard.kind-commitment",
  standard: "screen.standard.kind-standard",
} as const satisfies Readonly<Record<Norm["kind"], WordKey>>;
export const LAWS: readonly Norm["kind"][] = ["statute", "regulation", "ordinance"];
export const isKind = (kind: string): kind is Norm["kind"] => kind in KINDS;

export const issuerSaid = ({ issuer }: Pick<Norm, "issuer">, names: Names | null): View | null =>
  "name" in issuer ? called(issuer.name) : names === null ? null : entityNamed(names, issuer.entity);
