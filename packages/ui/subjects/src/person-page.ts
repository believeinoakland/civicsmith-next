// What the parts of a person's page share: what the page asks and remembers, and what one part of it is given.

import type { HeldDocument } from "@civicsmith/intake-capture";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { Follow } from "@civicsmith/slice-following";
import type { Register } from "@civicsmith/slice-registers";
import type {
  ConcernedDocument,
  DeclaredRelation,
  DocumentId,
  Entity,
  Page,
  Resolution,
  Unresolved,
} from "@civicsmith/substrate-entities";
import type { Candidate, IdentityCluster, Line, PersonFact } from "@civicsmith/substrate-organisations";
import type { Event } from "@civicsmith/substrate-time";
import type { Walked } from "@civicsmith/substrate-traverse";
import type { Reading, ScreenView } from "@civicsmith/ui-shell";
import type { Looking, Source, Whom } from "./choosing.ts";
import type { Bundle, Named, Turned } from "./parts.ts";
import type { Who } from "./people-rows.ts";

/** The places of the page where a passage is chosen, and those where somebody or something is. */
export type SourceKey = "state" | "tie" | "claim-a" | "claim-b";
export type WhomKey = "state" | "tie" | "claim";
/** The lists of the page that are read a page at a time. */
export type ListKey = "lines" | "offices" | "events" | "documents" | "naming";

export type Memory = {
  /** What was the center of the graph, the center now last; empty while it is whom the page is about. */
  readonly trail: readonly string[];
  readonly turned: Readonly<Record<ListKey, Turned>>;
  readonly source: Readonly<Record<SourceKey, Looking<Source>>>;
  readonly whom: Readonly<Record<WhomKey, Looking<Whom>>>;
  /** What is being stated: its kind, and whether a document says it or the member does. */
  readonly stating: string;
  readonly statedBy: string;
  readonly claimBasis: string;
  readonly ground: string;
  /** How many acts were taken here, so that the fields for the next begin blank. */
  readonly made: number;
  /** The references that are still not matched after the record was asked to match them. */
  readonly unmatched: readonly string[];
  /** How many documents joining those that name them read, the last time it was asked here. */
  readonly joined: number | null;
  /** The number a register is to be followed for; `incomplete` where something of it was left out. */
  readonly following: { readonly register: string; readonly is: string; readonly value: string } | "incomplete" | null;
};

/** What is asked of one document that may name them: what the record holds of it, and what it names. */
export type NamingAsked =
  { readonly held: HeldDocument } | { readonly references: readonly (Resolution | Unresolved)[] };
export type Naming = Bundle<Page<DocumentId>, Readonly<Record<string, NamingAsked>>>;
/** The offices in an organization, and of each who holds it today and the records it keeps. */
export type OfficeAsked = { readonly who: Named<Who> } | { readonly keeps: Named<Page<Line>> };
export type Offices = Bundle<Page<Line>, Readonly<Record<string, OfficeAsked>>>;

/** What is asked about whom the page is about, once it is known what they are. */
export type More = {
  readonly lines: Named<Page<Line>>;
  readonly relations: Named<readonly DeclaredRelation[]>;
  readonly documents: Named<Page<ConcernedDocument>>;
  /** The first of the same documents, however the list is turned, for how many they are. */
  readonly count: Page<ConcernedDocument>;
  readonly naming: Naming;
  readonly events: Named<Page<Event>>;
  readonly graph: Named<Walked>;
  readonly who?: Named<Who>;
  readonly facts?: Named<readonly PersonFact[]>;
  readonly identity?: Named<IdentityCluster>;
  readonly candidates?: Named<readonly Candidate[]>;
  readonly offices?: Offices;
  readonly officeNames?: Named<Page<Line>>;
  readonly follows?: { readonly items: readonly Follow[] };
};
export type Reads = {
  readonly page: Bundle<Entity, More>;
  readonly registers: { readonly items: readonly Register[]; readonly next: string | null };
  /** The lines of the record chosen to be claimed the same, to find what both hold. */
  readonly otherLines?: Named<Page<Line>>;
  readonly toFollow?: Extract<Follow["subject"], { readonly of: "register_query" }>;
} & { readonly [K in SourceKey as `source-${K}`]?: SearchAnswer } & {
  readonly [K in WhomKey as `whom-${K}`]?: Page<Entity>;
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
/** What a part draws where its reading was not asked, which happens to no part that is drawn. */
export const unasked: Reading<never> = { is: "waiting" };
