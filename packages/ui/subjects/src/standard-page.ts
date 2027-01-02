// What the parts of the Standard share: what it reads and remembers, and how a rule's kinds and issuers are told.

import type { WordKey } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { EntityKind, Page } from "@civicsmith/substrate-entities";
import type { HeldProposal, NormRead } from "@civicsmith/substrate-norm-binding";
import type { InForceAnswer, Norm, Relation } from "@civicsmith/substrate-norms";
import type { Event } from "@civicsmith/substrate-time";
import {
  type Ask,
  called,
  link,
  look,
  moment,
  type Reading,
  type ScreenView,
  said,
  taken,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { type Law, type Looking, NOWHERE, type Source, type Whom } from "./choosing.ts";
import type { Stated } from "./edition-says.ts";
import { OPS } from "./ops.ts";
import {
  type Bundle,
  entityNamed,
  gapless,
  type Named,
  type Names,
  standardAt,
  type Turned,
  timelineOf,
  type Words,
} from "./parts.ts";
import type { ActsRead } from "./standard-acts.ts";
import { type EventsRead, eventSaid } from "./timeline-page.ts";
import type { Withdrawn } from "./timeline-withdrawn.ts";

/** The places of the page where a passage, somebody, or another rule is chosen: one for each form. */
/** The passages of a target, entered with its rule. */
export type TargetKey = "metric" | "limit" | "definition";
export type SourceKey =
  ("through" | "adopt" | "impose" | "relate" | "declare" | "rely" | "outside" | "portion") | TargetKey;
export type WhomKey = "adopt" | "impose" | "benchmark" | "issuer" | "proceeding" | "rely" | "outside" | "override";
export type LawKey = "adopt" | "impose" | "relate" | "supersedes" | "override";
/** The rules of which a provision is chosen: each chosen on the page, and, as `own`, the one that the page is about. */
export type PartKey = Exclude<LawKey, "supersedes"> | "own";
export type FormKey = Exclude<SourceKey, TargetKey> | "benchmark" | "day" | "override";
export type Memory = {
  readonly source: Readonly<Record<SourceKey, Looking<Source>>>;
  readonly whom: Readonly<Record<WhomKey, Looking<Whom>>>;
  readonly law: Readonly<Record<LawKey, Looking<Law>>>;
  /** Which provision of each rule, or how much of it: the choice's value; empty for none made. */
  readonly part: Readonly<Record<PartKey, string>>;
  /** Until what an override lasts: something that happens, or a later version. */
  readonly until: string;
  /** The documents that the page's rule is read in, where a passage of it alone is looked for. */
  readonly within: readonly string[];
  /** How many times each form was sent, so that its fields begin blank for the next. */
  readonly made: Readonly<Record<FormKey, number>>;
  /** The day it is asked about; empty for none. */
  readonly day: string;
  /** Whether it was to be asked with no day given. */
  readonly dayless: boolean;
  /** The provision it is asked of; empty for the whole rule. */
  readonly path: string;
  /** What adopted it: another rule or something that happened. */
  readonly adoptedBy: string;
  /** What is being entered: its kind, and whether its text is held, cited or was looked for in vain. */
  readonly kind: string;
  readonly held: string;
  /** Of its target: whether it sets one, how its limit is set, and whether the rule says how it is measured. */
  readonly aims: string;
  readonly limitIs: string;
  readonly defined: string;
  /** The proposal that is taken up by entering it; empty for none. */
  readonly proposal: string;
  /** The project whose proposals are listed; empty for those made for none, `null` until one is chosen here. */
  readonly project: string | null;
  /** The list: the words of a citation looked for, a kind, and the pages turned to. */
  readonly words: string;
  readonly listed: string;
  readonly turned: Turned;
  /** The pages turned to of what was proposed, and of each set of links to other rules. */
  readonly turnedProposals: Turned;
  readonly turnedAside: Turned;
  readonly turnedTemporal: Turned;
  readonly turnedReferential: Turned;
  readonly turnedCourt: Turned;
  /** The pages turned to of the acts set beside the rule. */
  readonly turnedActs: Turned;
  /** The pages turned to of what each office took part in, by the office, to find its decision that relied on the rule. */
  readonly turnedDecisions: Readonly<Record<string, Turned>>;
};
export const BEGUN: Memory = {
  source: {
    through: NOWHERE,
    adopt: NOWHERE,
    impose: NOWHERE,
    relate: NOWHERE,
    declare: NOWHERE,
    rely: NOWHERE,
    outside: NOWHERE,
    portion: NOWHERE,
    ...{ metric: NOWHERE, limit: NOWHERE, definition: NOWHERE },
  },
  whom: {
    adopt: NOWHERE,
    impose: NOWHERE,
    benchmark: NOWHERE,
    issuer: NOWHERE,
    proceeding: NOWHERE,
    rely: NOWHERE,
    outside: NOWHERE,
    override: NOWHERE,
  },
  law: { adopt: NOWHERE, impose: NOWHERE, relate: NOWHERE, supersedes: NOWHERE, override: NOWHERE },
  part: { adopt: "", impose: "", relate: "", override: "", own: "" },
  until: "",
  within: [],
  made: {
    ...{ through: 0, adopt: 0, impose: 0, relate: 0, declare: 0, benchmark: 0, day: 0, rely: 0, outside: 0 },
    ...{ portion: 0, override: 0 },
  },
  day: "",
  dayless: false,
  path: "",
  adoptedBy: "",
  kind: "",
  held: "",
  ...{ aims: "", limitIs: "", defined: "" },
  proposal: "",
  project: null,
  words: "",
  listed: "",
  turned: [],
  turnedProposals: [],
  turnedAside: [],
  turnedTemporal: [],
  turnedReferential: [],
  turnedCourt: [],
  turnedActs: [],
  turnedDecisions: {},
};
/** What the page remembers once a form was sent: nothing chosen or written for the next. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const sent = (memory: Memory, form: FormKey): Partial<Memory> => ({
  made: { ...memory.made, [form]: memory.made[form] + 1 },
  source: {
    ...memory.source,
    ...(form in memory.source && { [form]: NOWHERE }),
    ...(form === "declare" && { metric: NOWHERE, limit: NOWHERE, definition: NOWHERE }),
  },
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
  part: { ...memory.part, ...(form in memory.part && { [form]: "" }), ...(form === "relate" && { own: "" }) },
  ...(form === "adopt" && { adoptedBy: "" }),
  ...(form === "override" && { until: "" }),
  ...(form === "rely" && { turnedDecisions: {} }),
  ...(form === "declare" && { kind: "", held: "", proposal: "", aims: "", limitIs: "", defined: "" }),
});

/** What is asked of other rules that this one names: the citation of each. */
export type Cited = Bundle<unknown, Readonly<Record<string, Norm>>>;
/** What each of several answers names, by its id: other rules, documents and events. */
export type Beside = Readonly<Record<string, Norm | HeldDocument | Event>>;
export type Proposed = Bundle<Page<HeldProposal>, Beside>;
/** One proposal, read by itself. */
export type Taking = Bundle<HeldProposal, Beside>;
export type Relations = Bundle<Page<Relation>, Beside>;
export type Reads = {
  /** With the events that it goes by and the member sees no more, since they were withdrawn; and, of those alike, each that
   *  had reversed or amended one that it goes by. */
  readonly read?: Named<NormRead> & {
    readonly withdrawn?: readonly Withdrawn[];
    readonly undone?: readonly Withdrawn[];
  };
  readonly words?: Bundle<NormRead, Readonly<Record<string, Words>>>;
  readonly cited?: Cited;
  readonly temporal?: Relations;
  readonly referential?: Relations;
  /** What a decision says of a rule, seen from either. */
  readonly court?: Relations;
  readonly versions?: Bundle<NormRead, { readonly all: readonly Norm[] }>;
  readonly inForce?: Bundle<InForceAnswer, Beside>;
  readonly events?: EventsRead;
  /** What happened that somebody took part in, among which is what ends an override. */
  readonly ends?: EventsRead;
  /** What happened that an office took part in, among which is its decision that relied on the rule. */
  readonly decisions?: EventsRead;
  readonly acts?: ActsRead;
  /** What published editions state of an act by this rule. */
  readonly stated?: Stated;
  readonly zone?: string | null;
  readonly list?: Named<Page<Norm>>;
  /** What was proposed, with what each proposal names; the same of what members set aside; and the projects of the
   *  member's that some may be made for. */
  readonly proposals?: Proposed;
  readonly proposalsAside?: Proposed;
  /** The one whose form stands open: whether it can still be taken up, whatever page of them is shown. */
  readonly taking?: Taking;
  readonly projects?: readonly ProjectStanding[];
} & { readonly [K in SourceKey as `source-${K}`]?: SearchAnswer } & {
  readonly [K in WhomKey as `whom-${K}`]?: Page<import("@civicsmith/substrate-entities").Entity>;
} & { readonly [K in LawKey as `law-${K}`]?: Page<Norm> } & {
  /** Each other rule chosen, as it was read, for the provisions that its page lists. */
  readonly [K in LawKey as `parts-${K}`]?: Named<NormRead>;
};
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

// ---- what a rule and an office's page name alike ----

export const askNorm = (norm: string): Ask<NormRead> => look(OPS.readNorm, { norm });
export const citations = (ids: readonly string[]): Readonly<Record<string, Ask<Norm>>> =>
  Object.fromEntries([...new Set(ids)].map((id) => [id, taken(askNorm(id), ({ norm }) => norm)]));
export const provision = (path: string | null): ViewPart =>
  path === null ? null : said({ key: "screen.standard.provision", values: { path } });
/** A rule named by this one as it was read; `null` where it wasn't. */
export const citedIn = (
  cited: Reading<Bundled> | undefined,
  id: string,
): Pick<Norm, "citation" | "corrects"> | null => {
  const one = cited?.is === "read" ? cited.value.more[id] : cited;
  return one?.is === "read" && typeof one.value === "object" && one.value !== null && "citation" in one.value
    ? (one.value as Norm)
    : null;
};
export const normIn = (cited: Reading<Bundled> | undefined, id: string): View => {
  const one = citedIn(cited, id);
  return link(standardAt(id), one === null ? said("screen.standard.another") : called(one.citation));
};
/** The other rule by which one was displaced, or may have been, by its citation; nothing where it wasn't read, so that
 *  the page then says what it says without it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const otherRule = (cited: Reading<Bundled> | undefined, id: string): ViewPart => {
  const one = citedIn(cited, id);
  return one === null ? null : ruleNamed(id, one.citation);
};
export const ruleNamed = (id: string, citation: string): View =>
  together(said("screen.due-date.other-rule"), gapless, link(standardAt(id), called(citation)));
export type Bundled = { readonly more: Readonly<Record<string, Reading<unknown>>> };
export const eventNamed = (names: Names, id: string): View => {
  const event = names.event(id);
  return link(
    timelineOf([id]),
    typeof event === "string" ? said("screen.explore.an-event") : eventSaid({ event, names }),
  );
};
/** How the withdrawal of a fact recorded beside a rule is offered, by the act of the package that holds it. */
export const asWithdrawal = (fact: string) =>
  ({
    key: fact,
    label: "screen.standard.withdraw",
    tone: "quiet",
    args: ({ reason }: { readonly reason: string }) => ({ fact, reason }),
  }) as const;
export const recordedBy = (by: string, at: string): View =>
  together(said({ key: "screen.standard.recorded-by", values: { member: by } }), gapless, moment(at));
