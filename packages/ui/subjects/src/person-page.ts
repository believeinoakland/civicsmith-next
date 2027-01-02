// What the parts of a person's page share: what the page asks and remembers, and what one part of it is given.

import type { HeldDocument } from "@civicsmith/intake-review";
import type { HeldPlace } from "@civicsmith/kernel-instance";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { Follow } from "@civicsmith/slice-following";
import type { Register } from "@civicsmith/slice-register-list";
import type {
  ConcernedDocument,
  DocumentId,
  Entity,
  EntityKind,
  Page,
  Removed,
  Resolution,
  Unresolved,
} from "@civicsmith/substrate-entities";
import type { NormRead, Outside } from "@civicsmith/substrate-norm-binding";
import type { Norm } from "@civicsmith/substrate-norms";
import type { Obligation } from "@civicsmith/substrate-obligations";
import type { Line, RemovedForGood, SectorHeld } from "@civicsmith/substrate-organisations";
import type { Candidate, ClaimsOn, IdentityCluster, PersonFact } from "@civicsmith/substrate-people";
import type { Derived } from "@civicsmith/substrate-ties";
import type { Event } from "@civicsmith/substrate-time";
import type { ApartAsked, WhoTold } from "@civicsmith/ui-apart";
import type { Reading, ScreenView } from "@civicsmith/ui-shell";
import type { Found, Law, Looking, Source, Whom } from "./choosing.ts";
import type { RulesRead } from "./due-rules.ts";
import type { StatedOfAll } from "./edition-says.ts";
import type { OriginsRead } from "./office-origins.ts";
import type { Bundle, Named, Turned } from "./parts.ts";
import type { GraphRead } from "./person-graph.ts";
import type { Relations } from "./person-stated.ts";

/** The places of the page where a passage is chosen, and those where somebody or something is. */
export type SourceKey = "state" | "tie" | "claim-a" | "claim-b" | "outside" | "duty" | "names" | "sector" | "number";
export type WhomKey = "state" | "tie" | "claim" | "outside";
/** The lists of the page that are read a page at a time. */
export type ListKey =
  | "lines"
  | "offices"
  | "events"
  | "documents"
  | "naming"
  | "follows"
  | "powers"
  | "duties"
  | "removedLines"
  | "removedFacts";

/** The forms of the page. */
export type FormKey =
  "state" | "tie" | "claim" | "alias" | "body" | "register" | "remove" | "outside" | "names" | "sector" | "number";

/** What is chosen of a duty being entered: the rule that asks it, the kind of event that sets it off, what says by when
 *  it is due, and the deadline rule where one of the places' does. Each is empty until it is chosen. */
export type DutyDraft = {
  readonly law: Looking<Law>;
  readonly event: string;
  readonly due: "" | "same" | "days" | "open" | "rule";
  readonly rule: string | null;
};

export type Memory = {
  /** What was the center of the graph, the center now last; empty while it is whom the page is about. */
  readonly trail: readonly string[];
  readonly turned: Readonly<Record<ListKey, Turned>>;
  readonly source: Readonly<Record<SourceKey, Looking<Source>>>;
  readonly whom: Readonly<Record<WhomKey, Looking<Whom>>>;
  /** The rule that the office is recorded as outside of; whether it is a rule or a body; and whether every kind of rule of
   *  that body is meant, or those that are named. */
  readonly law: Looking<Law>;
  /** The rule that gives a power being entered. */
  readonly powerLaw: Looking<Law>;
  readonly duty: DutyDraft;
  readonly outsideOf: string;
  readonly outsideKinds: string;
  /** What is being stated: its kind, and whether a document says it or the member does. */
  readonly stating: string;
  readonly statedBy: string;
  readonly claimBasis: string;
  /** Whether a document says what kind of organization it is, or the member does; empty until it is chosen. */
  readonly sectorBy: string;
  readonly ground: string;
  /** What is chosen to be removed for good, as `removable` names it; and what was last removed, whose act keeps its
   *  receipt. A line is one package's to remove and a person fact another's. */
  readonly removing: string;
  readonly removed: string;
  /** The kind last stated, whose act stays drawn with its receipt until another is chosen. */
  readonly stated: string;
  /** How many times each form was sent, so that its fields begin blank for the next. */
  readonly made: Readonly<Record<FormKey, number>>;
  /** The references that are still not matched after the record was asked to match them. */
  readonly unmatched: readonly string[];
  /** The names that were matched here to somebody other than whom the page is about. */
  readonly elsewhere: readonly { readonly key: string; readonly text: string; readonly entity: string }[];
  /** Whether a record that may be the same person was taken from the list, for the claim to stand open beneath it. */
  readonly comparing: boolean;
  /** What joining the documents that name them did, the last time it was asked here. */
  readonly joined: Pick<Derived, "documents" | "pairs" | "truncated"> | null;
  /** The number a register is to be followed for; `incomplete` where something of it was left out. */
  readonly following: { readonly register: string; readonly is: string; readonly value: string } | "incomplete" | null;
};

/** The lines at somebody or something, with what went from them. */
export type LinesRead = Page<Line> & Removed;

/** What is asked of one document that may name them: what the record holds of it, and what it names. */
export type NamingAsked =
  { readonly held: HeldDocument } | { readonly references: readonly (Resolution | Unresolved)[] };
export type Naming = Bundle<Page<DocumentId> & Removed, Readonly<Record<string, NamingAsked>>>;
/** The offices in an organization, and of each who holds it today and the records it keeps. */
export type OfficeAsked =
  { readonly origins: OriginsRead } | { readonly who: WhoTold } | { readonly keeps: Named<LinesRead> };
export type Offices = Bundle<LinesRead, Readonly<Record<string, OfficeAsked>>>;

/** What an office is standing recorded as outside of, with what went of it. */
export type OutsideRead = { readonly outside: readonly Outside[] } & Removed;

/** The claims that name this record, with what tells each of the others they name from another of that name. */
export type ClaimsRead = Named<ClaimsOn> & { readonly beside?: readonly Reading<ApartAsked>[] };
/** The same of the records that claims join to it. */
export type IdentityRead = Named<IdentityCluster> & { readonly beside?: readonly Reading<ApartAsked>[] };

/** What is asked about whom the page is about, once it is known what they are. */
export type More = {
  readonly lines: Named<LinesRead>;
  /** What somebody declared, with the passages attached to it. */
  readonly relations: Relations;
  readonly documents: Named<Page<ConcernedDocument> & Removed>;
  /** The first of the same documents, however the list is turned, for how many they are. */
  readonly count: Page<ConcernedDocument> & Removed;
  /** What published editions state of an act of it, and of each that its lines have as a part of something. */
  readonly stated?: StatedOfAll;
  readonly naming: Naming;
  readonly events: Named<Page<Event> & Removed>;
  readonly graph: GraphRead;
  readonly who?: WhoTold;
  /** The same entity, with the names of the documents that its published numbers were read from. */
  readonly numbers?: Named<Entity>;
  readonly facts?: Named<readonly PersonFact[]>;
  readonly identity?: IdentityRead;
  /** Every claim that names this record, of whichever kind, with those withdrawn. */
  readonly claims?: ClaimsRead;
  /** That some of the facts went with a passage of a letter. */
  readonly factsWent?: Removed["removed"];
  readonly candidates?: Named<readonly Candidate[]>;
  readonly offices?: Offices;
  readonly officeNames?: Named<LinesRead>;
  /** What kind of organization it is, as members recorded it, the latest first; and what went of that. */
  readonly sectors?: Named<readonly SectorHeld[]>;
  readonly sectorWent?: Removed["removed"];
  readonly follows?: Page<Follow>;
  /** What it is recorded as outside of, with the rules, bodies and documents that this names. */
  readonly outside?: Bundle<OutsideRead, Readonly<Record<string, unknown>>>;
  /** What a law or a policy lets it decide, with the rules by their citations. */
  readonly powers?: Bundle<Page<Obligation> & Removed, Readonly<Record<string, unknown>>>;
  /** What a law or anything else asks of it, with the rules by their citations. */
  readonly duties?: Bundle<Page<Obligation> & Removed, Readonly<Record<string, unknown>>>;
  /** Where an office came from, and the places by their names, for an office and for an organization's. */
  readonly origins?: OriginsRead;
  readonly places?: readonly HeldPlace[];
  /** What was removed for good: the lines that led from it; and of a person also facts and same-person claims. */
  readonly removedLines: Page<RemovedForGood>;
  readonly removedFacts?: Page<RemovedForGood>;
};
export type Reads = {
  readonly page: Bundle<Entity, More>;
  readonly registers: { readonly items: readonly Register[]; readonly next: string | null };
  /** The lines from each of the two records chosen to be claimed the same, to find what both hold. */
  readonly ownLines?: Named<Page<Line>>;
  readonly otherLines?: Named<Page<Line>>;
  readonly law?: Page<Norm>;
  readonly powerLaw?: Page<Norm>;
  /** The rule chosen for a power, with the places in it that the record holds by themselves. */
  readonly powerRule?: NormRead;
  /** The same for a duty, and the deadline rules of the team's places. */
  readonly dutyLaw?: Page<Norm>;
  readonly dutyRule?: NormRead;
  readonly rules?: RulesRead;
  /** Whom names were matched to that were matched elsewhere. */
  readonly elsewhere?: readonly {
    readonly id: string;
    readonly label: string | null;
    readonly kind: EntityKind | null;
  }[];
  readonly toFollow?: Named<Extract<Follow["subject"], { readonly of: "register_query" }>>;
} & { readonly [K in SourceKey as `source-${K}`]?: SearchAnswer } & {
  readonly [K in WhomKey as `whom-${K}`]?: Found;
};
export type PersonView = ScreenView<Reads, Memory>;

/** One part of the page is given whom it is about, what was asked about them, and the screen. */
export type Part = {
  readonly entity: Entity;
  readonly more: Bundle<Entity, More>["more"];
  readonly view: PersonView;
};

export const turning =
  ({ memory, remember }: PersonView, list: ListKey) =>
  (turned: Turned): void =>
    remember({ turned: { ...memory.turned, [list]: turned } });
/** That a form was sent once more. */
export const onceMore = ({ made }: Memory, form: FormKey): Memory["made"] => ({ ...made, [form]: made[form] + 1 });
/** What a part draws where its reading was not asked, which happens to no part that is drawn. */
export const unasked: Reading<never> = { is: "waiting" };
