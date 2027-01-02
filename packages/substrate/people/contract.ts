// The contract of `substrate/people`: what the record holds of a person beside the lines that lead from them. There is
// one entity for each person in each record, and identity claims link records and never merge them; a person's cluster
// is derived from the claims at each read. It holds person facts, each read from one cited passage; gathers a person
// as of a date from what each owner holds; and holds the link from a source to a person, which is protected. It never
// concludes about a person. Posts, memberships and ties are lines, `substrate/organisations`': each is read there at
// every use and none is kept here, and a member's declared tie is never among them. What binds a person, and which
// sources are held, it asks only through the slots below, and whether an id names a hypothesis, of `substrate/time`.
// Team-wide, in the meaning scope.

import type { DateTime, Validity } from "@civicsmith/found-civil-time";
import type { DimensionHold, FindField, Grade, RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type {
  ItemHold,
  ItemKind,
  ItemKindRaised,
  ItemKindUnbound,
  ItemProducerMalformed,
  ItemProducerName,
  ItemProducerTaken,
} from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { OutsideReader, RestingReader } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type {
  ConsumerName,
  ConsumerNameMalformed,
  ConsumerNameTaken,
  RegistryClosed,
  SchedulerHold,
} from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExportClass,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerLocked,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type { HeldPassage } from "@civicsmith/substrate-contracts";
import type {
  AsJson,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
  Removed,
} from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  Binding,
  BindingReader,
  Candidate,
  CitationRefused,
  ContactInText,
  DateMalformed,
  DemandKindUnlisted,
  EntityRefused,
  ExpungedDespiteHold,
  HypothesesUnreadable,
  HypothesisCited,
  Line,
  LineId,
  NotAMember,
  Organisations,
  PassageAsked,
  RemovedForGood,
  TextMalformed,
  Truncated,
  ValidityMalformed,
  VocabularyUnknown,
} from "@civicsmith/substrate-organisations";
import type { Time } from "@civicsmith/substrate-time";
import {
  claimIdentity as claimIdentityImpl,
  claimsOfPerson as claimsOfPersonImpl,
  expungeOfPerson as expungeOfPersonImpl,
  IDENTITY_CLAIM_ID as IDENTITY_CLAIM_IDImpl,
  IDENTITY_CLAIM_TYPE as IDENTITY_CLAIM_TYPEImpl,
  identityOf as identityOfImpl,
  linkSourceToPerson as linkSourceToPersonImpl,
  PEOPLE_EXPORT_CLASSES as PEOPLE_EXPORT_CLASSESImpl,
  PEOPLE_PACKAGE as PEOPLE_PACKAGEImpl,
  PERSON_FACT_ID as PERSON_FACT_IDImpl,
  PERSON_FACT_TYPE as PERSON_FACT_TYPEImpl,
  personAt as personAtImpl,
  personFactsOf as personFactsOfImpl,
  personFactsRemoved as personFactsRemovedImpl,
  readSourceLink as readSourceLinkImpl,
  recordPersonFact as recordPersonFactImpl,
  removedOfPerson as removedOfPersonImpl,
  samePersonCandidates as samePersonCandidatesImpl,
  sourceLinksOf as sourceLinksOfImpl,
  withdrawIdentityClaim as withdrawIdentityClaimImpl,
  withdrawPersonFact as withdrawPersonFactImpl,
} from "./src/declare.ts";
import { registerPeopleExpunged as registerPeopleExpungedImpl } from "./src/expunged.ts";
import { PEOPLE_FIND_FIELDS as PEOPLE_FIND_FIELDSImpl } from "./src/find.ts";
import {
  claimKinds as claimKindsImpl,
  registerBindingReader as registerBindingReaderImpl,
  registerSourceReader as registerSourceReaderImpl,
  registerStatedReader as registerStatedReaderImpl,
} from "./src/handle.ts";
import { PEOPLE_ITEMS as PEOPLE_ITEMSImpl, registerPeopleItems as registerPeopleItemsImpl } from "./src/items.ts";
import { localitiesFor as localitiesForImpl, personFactsListed as personFactsListedImpl } from "./src/listed.ts";
import { peopleLocked as peopleLockedImpl } from "./src/locked.ts";
import { PEOPLE_READINGS as PEOPLE_READINGSImpl } from "./src/readings.ts";
import { peopleRebuild as peopleRebuildImpl } from "./src/rebuild.ts";
import { peopleOutside as peopleOutsideImpl, peopleResting as peopleRestingImpl } from "./src/resting.ts";
import { startPeople as startPeopleImpl } from "./src/start.ts";
import { peopleExpungedUnderHold as peopleExpungedUnderHoldImpl } from "./src/under-hold.ts";

// ---- ids ----

/** An identity claim's id kind: prefix `IDC`, opaque, so a counter tells nothing of the claims resting on documents a
 *  caller may not see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const IDENTITY_CLAIM_ID: IdKind<"IDC"> = IDENTITY_CLAIM_IDImpl;

/** An identity claim's id. */
export type IdentityClaimId = Id<"IDC">;

/** A person fact's id kind: prefix `PFA`, opaque, so a counter tells nothing of the facts resting on documents a caller
 *  may not see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const PERSON_FACT_ID: IdKind<"PFA"> = PERSON_FACT_IDImpl;

/** A person fact's id. */
export type PersonFactId = Id<"PFA">;

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kinds (the two
 *  above, and one whose ids mark its own rows and are answered as positions, and by `peopleLocked`, alone) and its
 *  dependencies. */
// canon:3yeakw — The registry of people is team-wide
export const PEOPLE_PACKAGE: PackageDeclaration<MeaningScope> = PEOPLE_PACKAGEImpl;

/** What this package's rows name, for an export, stated for each table whose rows travel: no history, file or text.
 *  The tables of source links have none, since their rows leave locked (`peopleLocked`). The composition root registers
 *  it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const PEOPLE_READINGS: OwnerReadings = PEOPLE_READINGSImpl;

/** What is done once a team's copy is put back: it finds which person facts `removedOfPerson` tells nobody of. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const peopleRebuild: (people: People) => OwnerRebuild = peopleRebuildImpl;

/** This package's handle: given by the composition root to the packages that depend on it, and through which the
 *  slots below are filled. */
export type People = Branded<object, "People">;

/** What this package is given at startup: its store handle; its holds on ops, the dimension registry and the record;
 *  the handles of entities, time and organisations; the jurisdiction reader; the clock; `activeMember`, whether a member
 *  is active on the team now, `false` for a handle that nobody holds; `memberSince`, since when somebody is a member,
 *  `null` for such a handle; and `linkKey`, the key that the
 *  fingerprints of removed links between a source and a person are made under: text of at least 32 characters, a secret
 *  binding of this team's alone, drawn as Civicsmith is installed, kept the same ever after, shown to nobody, and in no
 *  copy. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export type PeopleStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly organisations: Organisations;
  readonly jurisdiction: JurisdictionReader;
  readonly clock: Clock;
  readonly activeMember: (member: Actor) => boolean;
  readonly memberSince: (member: Actor) => Instant | null;
  readonly linkKey: unknown;
};

/** The key given for the fingerprints of removed links is not text of at least 32 characters. Without one an older copy
 *  could bring back a link that was removed for good, so people does not start. */
export type LinkKeyMalformed = "link_key_malformed";

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers with `kernel/dimension` its relationship kinds (one per identity
 *  claim's kind, each evidenced and graded, hub bound 1,000), its read, and what it answers to a search; provides
 *  every op below; and returns the handle, or refuses. Called once, at startup, after `substrate/organisations`'
 *  `startOrganisations`. */
export const startPeople: (
  start: PeopleStart,
) => Outcome<
  People,
  LinkKeyMalformed | RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startPeopleImpl;

/** Takes the handle and this package's hold on the scheduler, and registers the consumer `people-expunged`
 *  (`whenExpunged` of `kernel/passages`), or refuses as the scheduler does. Once a document is expunged, each person fact
 *  read from it goes as by `expungeOfPerson`, any hold in place counting, and is told of by `removedOfPerson`; and each
 *  identity claim that cites it, or rests on an identifier that it alone stated of either record, loses its basis, note
 *  and dates. The same goes, of a document that stays while its file gives way to a copy (`replaceOriginal` of
 *  `kernel/record`), for what was read of it up to then, without a word of it in `removedOfPerson`; what is read in the
 *  copy is held anew, and a claim whose identifier the copy states again stands. From the moment the document is
 *  expunged, or its file gives way, no read here answers or counts any of it, though a hold may keep it a while.
 *  `peopleExpungedUnderHold` tells of each that went on under a hold. Called once, at startup, before the scheduler starts. */
// canon:2fvj3r — Expunging
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const registerPeopleExpunged: (
  people: People,
  scheduler: SchedulerHold,
) => Outcome<ConsumerName, ConsumerNameMalformed | ConsumerNameTaken | RegistryClosed> = registerPeopleExpungedImpl;

/** Takes the handle, and answers the names `kernel/dimension` gave this package's kinds: one per identity claim's
 *  kind. */
export const claimKinds: (people: People) => Readonly<Record<ClaimKind, RelationshipKindName>> = claimKindsImpl;

// ---- the slots people declares ----

export type { Binding, BindingReader } from "@civicsmith/substrate-organisations";

/** A slot was filled after this package served its first call, or was filled twice; registration is closed. */
export type SlotClosed = "slot_closed";

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root
 *  with `substrate/obligations`' read, which this package imports not. Until it is filled, what binds a person reads
 *  undetermined. */
// canon:f85s4t — Every fact about a person lives with its one owner
export const registerBindingReader: (people: People, reader: BindingReader) => Outcome<true, SlotClosed> =
  registerBindingReaderImpl;

/** Whether a source is held and the call's caller may see it: the sources' owner's judgment, which this package holds
 *  no table of. `false` for an id that names no source. */
export type SourceReader = (ctx: CallContext, source: Id<string>) => boolean;

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root
 *  with the reader of `intake/sources`, which holds sources. Until it is filled, linking a source to a person is
 *  refused. */
// canon:0x2dz0 — Being a source stays protected; a source's public facts as a person are ordinary
export const registerSourceReader: (people: People, reader: SourceReader) => Outcome<true, SlotClosed> =
  registerSourceReaderImpl;

/** What a member read in a passage of a person: a fact of the kind, with its value as they wrote it. */
export type StatedInPassage = { readonly kind: PersonFactKind; readonly value: string };

/** Whether the text of a passage has what a member read in it of a person: `true`, it has; `false`, it was read whole and
 *  hasn't, in any form in which it might be written there; `null`, that can't be told. It tells of the value given alone,
 *  whoever may read the text. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type StatedReader = (ctx: CallContext, passage: HeldPassage, stated: StatedInPassage) => Promise<boolean | null>;

/** Takes the handle and the reader, and registers it; there is one. Filled once at startup by the composition root over
 *  `intake/text`, which this package imports not. Until it is filled, whether a passage has what is read in it can't be
 *  told. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const registerStatedReader: (people: People, reader: StatedReader) => Outcome<true, SlotClosed> =
  registerStatedReaderImpl;

// ---- identity: one person, one record, never merged ----

export type { Candidate } from "@civicsmith/substrate-organisations";

/** An identity claim's kind: the same person, not the same person, or unsure. */
// canon:dk21v7 — Identity claims link records and never merge them
export type ClaimKind = "same_as" | "not_same_as" | "unsure";

/** What an identity claim rests on, which earns its grade: an identifier at both ends (A); a name corroborated by a
 *  cited fact true at both documents' dates, the same post, license or filer number (B), named as two lines, one from
 *  each record, of one kind to one entity (a license or filer number held as a credential line to its issuer), each
 *  holding at its own passage's document's date, else earning what a name alone earns; a name alone (C), a name read
 *  from a staff directory never above it; or a member's word alone with no captured document (D). Never a relation.
 *  What the team's record contradicts earns nothing (`ClaimGround`): the claim is then its maker's word, at D. */
// canon:ff5qgg — What earns an identity claim's grade
// canon:ry51qt — A name from a staff directory matches a person only at grade C
// canon:a345cf — Identity resolution never passes through a relation
export type ClaimBasis =
  | { readonly identifiers: { readonly space: string; readonly value: string } }
  | {
      readonly corroborated: {
        readonly a: HeldPassage;
        readonly b: HeldPassage;
        readonly fact: { readonly a: LineId; readonly b: LineId };
      };
    }
  | { readonly name: { readonly a: HeldPassage; readonly b: HeldPassage; readonly directory: boolean } }
  | { readonly memberWord: string };

/** A claim's basis as `claimIdentity` takes it, of the form that `ClaimBasis` has: the type only names what the act
 *  takes as `unknown`, and the act still judges it. */
export type ClaimBasisAsked =
  | { readonly identifiers: { readonly space: string; readonly value: string } }
  | {
      readonly corroborated: {
        readonly a: PassageAsked;
        readonly b: PassageAsked;
        readonly fact: { readonly a: string; readonly b: string };
      };
    }
  | { readonly name: { readonly a: PassageAsked; readonly b: PassageAsked; readonly directory: boolean } }
  | { readonly memberWord: string };

/** How the names of two records compare, by the two that are nearest among all that each goes by: its name, its other
 *  names, and each that a document states, but one that its passage was found not to have. `name_same`: one name, capitals,
 *  spaces and "Last, First" aside. `name_alike`: it may be one, written differently: accents, an initial, a first name cut
 *  short, a word more, or another order. `name_untold`: it can't be told, as of names in two scripts or in Chinese
 *  characters, of one word alone beside a longer name, or of "Ed" and "Edward". `name_differs`: different ones, so also two
 *  that share only the family name or only the given name, "Jr." and "Sr.", a name changed by marriage, and a short form
 *  such as "Bob". Whoever knows that a person goes by both adds the other name to the record. */
export type NamesCompared = "name_same" | "name_alike" | "name_untold" | "name_differs";

/** What the team's record says of what a claim rests on: that both records hold the identifier, or not; that the names
 *  are or may be one and the lines corroborate them; how the names compare, for a claim on names, and for one on lines that
 *  don't corroborate them or were withdrawn since; or nothing, for a member's word. */
// canon:ff5qgg — What earns an identity claim's grade
export type ClaimFound = "identifier_shared" | "identifier_not_shared" | "post_shared" | NamesCompared | "member_word";

/** What was found, and whether it bears the claim out (`bears`), so that the claim may be told with it as its reason:
 *  what both records share bears out that they are one person, and names that differ that they are not; names of which it
 *  can't be told bear out neither; whichever was found, or can't be told, is why a member may be unsure. Where it is `false`, the claim is its maker's word alone, and is told as made
 *  though the record says otherwise. Worked out at each reading, by the names that the call sees. */
// canon:cm48q0 — Civicsmith says "claimed the same person, grade B, because …", never "is the same person"
export type ClaimGround = { readonly found: ClaimFound; readonly bears: boolean };

/** Whether each passage that a claim cites was found, as it was made, to have a name of the record it is cited for, as
 *  `StatedReader` tells. */
export type ClaimInText = { readonly a: boolean | null; readonly b: boolean | null };

/** An identity claim: its id, the two person records (which stay two), its kind, its basis with what the record says of
 *  that (`ground`) and of the passages (`inText`, `null` for a basis that cites none), its grade, the member's own but
 *  never told above what the ground earns now, the member's note,
 *  the dates it holds between (derived, never given: for a basis of two passages, the earlier and the later of their
 *  documents' dates; for identifiers or a member's word, both bounds not stated), who made it and when, and its
 *  withdrawal, or `null`. Seen only with every document it cites and everything that a line corroborating it is seen
 *  by, so that expunging such a line opens the claim to nobody it was hidden from: of one expunged, a document since
 *  removed too counts as it was limited when it went. Its words are "claimed the same person, grade B, because …",
 *  never "is the same person". */
// canon:fr0bs2 — Identity claim
// canon:dk21v7 — Identity claims link records and never merge them
// canon:cm48q0 — Civicsmith says "claimed the same person, grade B, because …", never "is the same person"
export type IdentityClaim = {
  readonly id: IdentityClaimId;
  readonly a: EntityId;
  readonly b: EntityId;
  readonly kind: ClaimKind;
  readonly basis: ClaimBasis;
  readonly ground: ClaimGround;
  readonly inText: ClaimInText | null;
  readonly grade: Grade;
  readonly note: string;
  readonly valid: AsJson<Validity>;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant; readonly reason: string } | null;
};

/** The grade asked is above what the basis earns; the detail names the grade it earns. */
export type GradeAboveBasis = "grade_above_basis";

/** Both records are one, or either is not a person. */
export type ClaimEndsRefused = "claim_ends_refused";

/** No identity claim has that id, or it is withdrawn. */
export type ClaimUnknown = "claim_unknown";

/** Takes two person records, a kind, a basis, the grade the member decides and a note, and records the claim, as the
 *  member's act; the cluster is derived again at once. A member may claim at D whatever the record says, as of somebody
 *  who changed their name. It is refused where anything given is a hypothesis's id, by
 *  `substrate/time`'s `noHypothesisCited`, and always until that test is filled. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
// canon:k8hng6 — A member decides each identity claim and its grade, never above what its basis earns
// canon:b2hfhj — There is one entity per person across every role and every source
export const claimIdentity: Op<
  {
    readonly a: string;
    readonly b: string;
    readonly kind: string;
    readonly basis: unknown;
    readonly grade: string;
    readonly note: string;
  },
  IdentityClaim,
  | ArgumentsMalformed
  | NotAMember
  | ClaimEndsRefused
  | VocabularyUnknown
  | CitationRefused
  | GradeAboveBasis
  | TextMalformed
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = claimIdentityImpl;

/** Takes a claim and a reason, and withdraws it, the withdrawal kept and told by `claimsOfPerson`; the cluster is derived
 *  again at once. Where another member made the claim, they are told by an item (`PEOPLE_ITEMS`). */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
export const withdrawIdentityClaim: Op<
  { readonly claim: string; readonly reason: string },
  { readonly claim: IdentityClaimId },
  ArgumentsMalformed | NotAMember | ClaimUnknown | TextMalformed,
  "authored"
> = withdrawIdentityClaimImpl;

/** A person's identity cluster: the records its standing "same as" claims link to it, transitively within a
 *  component, each with the claims that link it; or undetermined where a "not the same as" claim sits inside the
 *  component. Derived, never stored as a merge. A claim that says something else of the record stands in none of these:
 *  `claimsOfPerson` answers every one. `removed` tells of the claims on the records it reaches (`Removed` of
 *  `substrate/entities`). */
// canon:gjfcpz — Identity cluster
// canon:yg3g45 — The identity cluster is derived, rebuilt whenever a claim changes
export type IdentityCluster =
  | ({
      readonly person: EntityId;
      readonly records: readonly EntityId[];
      readonly claims: readonly IdentityClaim[];
    } & Removed)
  | ({ readonly person: EntityId; readonly undetermined: true; readonly claims: readonly IdentityClaim[] } & Removed);

/** Takes a person, and answers their identity cluster. */
// canon:yg3g45 — The identity cluster is derived, rebuilt whenever a claim changes
export const identityOf: Op<{ readonly person: string }, IdentityCluster, ArgumentsMalformed | EntityRefused, "look"> =
  identityOfImpl;

/** Every identity claim that names a person's record, of whichever kind, as the call sees them: those standing, and those
 *  withdrawn, each with who withdrew it, when and why; each list by when its claims were made, the latest first. A claim
 *  that names two other records of the person's cluster is `identityOf`'s to tell. `removed` tells of the claims on this
 *  record alone (`Removed` of `substrate/entities`). */
// canon:dk21v7 — Identity claims link records and never merge them
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
export type ClaimsOn = {
  readonly standing: readonly IdentityClaim[];
  readonly withdrawn: readonly IdentityClaim[];
} & Removed;

/** Takes a person, and answers the identity claims on their record. For the page where members read and withdraw them. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const claimsOfPerson: Op<{ readonly person: string }, ClaimsOn, ArgumentsMalformed | EntityRefused, "look"> =
  claimsOfPersonImpl;

/** Takes a person and a limit (at most 50), and answers the records that may be the same person: those with one of its
 *  names, letter for letter but for capitals, spacing and punctuation, or an identifier in common, and none that is only
 *  like it. Each is explained, its offices by their names, never through a relation. It writes nothing: a claim is a member's act. */
// canon:96be7r — A possible match is explained field by field, never with a probability
// canon:a345cf — Identity resolution never passes through a relation
export const samePersonCandidates: Op<
  { readonly person: string; readonly limit: number },
  readonly Candidate[],
  ArgumentsMalformed | EntityRefused,
  "look"
> = samePersonCandidatesImpl;

/** What the item about a withdrawn claim says: that a member (`by`) withdrew the reader's claim on whether two records
 *  (`person`, `other`, by their names) are one person; and the `reason` they gave. */
export type ClaimWithdrawnCode = "claim_withdrawn" | "withdrawn_because";

/** The kinds of item this package raises: `identity_claim_withdrawn`, told to whoever made a claim that another member
 *  withdrew, and to nobody else, while they may see all that the claim rests on, until they claim something of the two
 *  records again. The composition root binds them to the
 *  catalog. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
export const PEOPLE_ITEMS: readonly [ItemKind<ClaimWithdrawnCode>] = PEOPLE_ITEMSImpl;

/** Takes the handle and people's hold on the catalog of items, bound with `PEOPLE_ITEMS`, and registers the producer that
 *  raises them; or refuses as `registerItemProducer` does. Called once by the composition root, at startup. */
// canon:8dfj47 — An item's kind is registered before the system starts, so an unregistered kind cannot refuse a member's queue
export const registerPeopleItems: (
  people: People,
  items: ItemHold,
) => Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: PackageDeclaration<MeaningScope>["name"] }
> = registerPeopleItemsImpl;

// ---- person facts ----

/** A person fact's kind: a dated name, a birth, a death, a locality, which is a town, a postal code or a neighborhood,
 *  and a contact as a document states it, such as an e-mail address. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
export type PersonFactKind = "name" | "birth" | "death" | "locality" | "contact";

/** A person fact: its id, the person, its kind and value as the member read it in the document, its validity, the passage
 *  it cites, whether that passage was found to have it as it was recorded (`inText`, as `StatedReader` tells; `null` too of
 *  one recorded before that was asked), its grade, who recorded it and when, and its withdrawal, or `null`. Read from one passage, a single reading,
 *  it earns C on the capture scale: the grade says how it was established, never that it is true. One that its
 *  passage was found not to have is told as what the member entered, never as what the document states. Seen as the cited
 *  document is seen. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
// canon:b9k6ym — Person fact
// canon:282yp2 — People are held fully: the record holds what cited documents state
export type PersonFact = {
  readonly id: PersonFactId;
  readonly person: EntityId;
  readonly kind: PersonFactKind;
  readonly value: string;
  readonly valid: AsJson<Validity>;
  readonly cites: HeldPassage;
  readonly inText: boolean | null;
  readonly grade: Grade;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant; readonly reason: string } | null;
};

/** No person fact has that id, or the call's sight may not see it. */
export type FactUnknown = "fact_unknown";

/** Takes a person, a kind, the value as the document states it, a validity and the passage it cites, and records the
 *  fact, as the caller's act. There is no free-text biography. Of a home address its town, postal code and
 *  neighborhood are facts of their own, each citing the passage, which `localityReader` of `found/jurisdictions` can
 *  tell; one that begins with a house number and a name is refused as a street address, whatever words it has. A value
 *  that its passage is found not to have is taken all the same, since a scan may be read wrongly, and marked
 *  (`PersonFact.inText`). It is refused where anything given is a hypothesis's id, by `substrate/time`'s `noHypothesisCited`, and
 *  always until that test is filled. Rung: reversible, by `withdrawPersonFact`. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:t27rzp — No free-text biography and no second home for one fact; a gift is never also a line
export const recordPersonFact: Op<
  {
    readonly person: string;
    readonly kind: string;
    readonly value: string;
    readonly valid: unknown;
    readonly cites: unknown;
  },
  { readonly fact: PersonFactId },
  | ArgumentsMalformed
  | NotAMember
  | EntityRefused
  | VocabularyUnknown
  | TextMalformed
  | ContactInText
  | ValidityMalformed
  | CitationRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = recordPersonFactImpl;

/** Takes a person fact and a reason, and withdraws it, the withdrawal kept. */
export const withdrawPersonFact: Op<
  { readonly fact: string; readonly reason: string },
  { readonly fact: PersonFactId },
  ArgumentsMalformed | NotAMember | FactUnknown | TextMalformed,
  "authored"
> = withdrawPersonFactImpl;

/** Takes a person, and answers their person facts, as the call's sight allows. Whether one went is told by
 *  `personFactsRemoved`. */
export const personFactsOf: Op<
  { readonly person: string },
  readonly PersonFact[],
  ArgumentsMalformed | EntityRefused,
  "look"
> = personFactsOfImpl;

/** Takes a person, and answers what the call is told went from their person facts (`Removed` of `substrate/entities`), for
 *  whatever shows them. That a contact was among them is not said. */
// canon:tnxf4b — The removal of cited material is never silent
export const personFactsRemoved: Op<{ readonly person: string }, Removed, ArgumentsMalformed | EntityRefused, "look"> =
  personFactsRemovedImpl;

/** Obligations' binding reader is not registered yet, so what binds a person is undetermined. */
export type ObligationsUnread = "obligations_unread";

/** A person as of a date: the posts and memberships that hold then (`substrate/organisations`' lines, never a
 *  member's declared tie), read up to the fan-out bound and saying so where cut, the person facts valid then, and the
 *  obligations binding them then, or undetermined with why where obligations cannot be read. What each owner holds,
 *  copied nowhere; the person's page is gathered from these and the other owners' reads. Of what went, whatever its
 *  dates, `removed` tells of the facts, and `linesRemoved` of the lines at the person. */
// canon:2g99j3 — A person's page gathers what each owner holds, copying nothing
// canon:f85s4t — Every fact about a person lives with its one owner
export type PersonAt = Truncated &
  Removed & {
    readonly person: EntityId;
    readonly at: AsJson<DateTime>;
    readonly lines: readonly Line[];
    readonly facts: readonly PersonFact[];
    readonly linesRemoved: Removed["removed"];
    readonly bound: readonly Binding[] | { readonly undetermined: ForeignCode | ObligationsUnread };
  };

/** Takes a person and a date, and answers the person as of the date. */
// canon:2g99j3 — A person's page gathers what each owner holds, copying nothing
export const personAt: Op<
  { readonly person: string; readonly at: unknown },
  PersonAt,
  ArgumentsMalformed | EntityRefused | DateMalformed,
  "look"
> = personAtImpl;

// ---- the protected link from a source to a person ----

/** A link from a source to a person the record examines: the source (held opaque), the person, the evidence, the
 *  members who may read it, who linked it and when. It takes its own narrowest sight: any other caller is answered
 *  exactly as if none were held. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export type SourceLink = {
  readonly source: Id<string>;
  readonly person: EntityId;
  readonly evidence: string;
  readonly sight: readonly Actor[];
  readonly by: Actor;
  readonly at: Instant;
};

/** No source of that id is one the caller may see. */
export type SourceUnknown = "source_unknown";

/** The source reader is not registered yet. */
export type SourcesUnreadable = "sources_unreadable";

/** A member named is not active on the team, or nobody has that handle: the refusal tells each of them, as a fact called
 *  `name`. */
export type MemberNotActive = "member_not_active";

/** Takes a source, a person, the evidence and the members who may read the link, each active on the team, and links them,
 *  as the caller's act; a later link of the same pair governs, the one it replaces kept. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:4nb9x3 — People, members and sources are three regimes, kept apart
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export const linkSourceToPerson: Op<
  { readonly source: string; readonly person: string; readonly evidence: string; readonly sight: readonly string[] },
  SourceLink,
  ArgumentsMalformed | NotAMember | SourceUnknown | SourcesUnreadable | EntityRefused | TextMalformed | MemberNotActive,
  "authored"
> = linkSourceToPersonImpl;

/** That such a link is held, as its readers alone are told it: the id it is read by (`readSourceLink`); the members who
 *  were named to read it, and in `cannotRead` those of them who can't: who isn't active on the team now, and a handle
 *  that nobody held when the link was made, whoever took it since; who said it and when; and the latest 50 times it was read, newest first, those of a link of the same
 *  pair that this one replaced included, where that one named the caller too. It names neither whom it joins nor what
 *  shows it. An administrator who isn't named learns of none of it. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export type SourceLinkHeld = {
  readonly link: Id<string>;
  readonly sight: readonly Actor[];
  readonly cannotRead: readonly Actor[];
  readonly by: Actor;
  readonly at: Instant;
  readonly reads: readonly { readonly by: Actor; readonly at: Instant }[];
};

/** Takes a source or a person (one of the two), and answers that links are held on it that name the caller among those
 *  who may read them, as a member then already, and nothing more of them; to anybody else, and to a caller of the assistant's class, none. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export const sourceLinksOf: Op<
  { readonly source: string | null; readonly person: string | null },
  readonly SourceLinkHeld[],
  ArgumentsMalformed,
  "look"
> = sourceLinksOfImpl;

/** No link of that id governs now, or it doesn't name the caller among those who may read it; the two answer alike. */
export type SourceLinkUnknown = "source_link_unknown";

/** Takes a link's id, and answers its reader whom it joins and what shows it. That they were told is written down in the
 *  commit without which nothing is answered. It carries no rung, on the ground of an observation. Admitted to a
 *  member's own session. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export const readSourceLink: Op<
  { readonly link: string },
  SourceLink,
  ArgumentsMalformed | NotAMember | SourceLinkUnknown,
  "authored"
> = readSourceLinkImpl;

// ---- what people answers to a search ----

/** The record type an identity claim is answered to a search as. */
export const IDENTITY_CLAIM_TYPE: ObjectTypeName = IDENTITY_CLAIM_TYPEImpl;

/** The record type a person fact is answered to a search as. */
export const PERSON_FACT_TYPE: ObjectTypeName = PERSON_FACT_TYPEImpl;

/** The fields a search may ask. Of an identity claim: its `claim_kind`, and the entities it is `from` and `to`, its
 *  two records. Of a person fact: its `fact_kind`, and the person, as `from`. Of each: its `grade`, and when it was
 *  `recorded`. One look goes through at most as many of the records the caller may see as `substrate/organisations`'
 *  `ORGANISATIONS_LOOK_MAX` says, counted apart from the lines; past it the answer says it is bounded, and records
 *  the caller may not see are never counted towards it.
 *
 *  Only standing records are answered, each as the call's sight allows: claims first, then person facts. Their texts
 *  are a claim's note and a member's word for it, and a person fact's value. The days asked are set against each
 *  one's validity, a bound not stated leaving it undetermined. A claim is answered only where the call sees the lines
 *  corroborating it too. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export const PEOPLE_FIND_FIELDS: readonly FindField[] = PEOPLE_FIND_FIELDSImpl;

// ---- expunging and export ----

/** What `expungeOfPerson` takes: an identity claim, a person fact, or a source link by its source and person. */
export type PersonItemAsked =
  { readonly claim: string } | { readonly fact: string } | { readonly source: string; readonly person: string };

/** Takes an identity claim, a person fact or a source link (`PersonItemAsked`) and a ground, and expunges it through
 *  `kernel/store`, leaving a tombstone and never the content, as the act of a named member in their own session, the
 *  authority that releases and redacts; never a machine's. Beside the tombstone of a claim or a fact is kept of whom
 *  `removedOfPerson` tells it and by which documents and events it was seen, and nothing else it said; of a source
 *  link not even that, only an opaque id of its own, who could read it, when it was made and a fingerprint of the two
 *  under a key that isn't in the store, so that their parts of a later copy say that it went (`peopleLocked`).
 *  None of these belongs to one bundle, so the hold asked is any in place. While one is, what was given in confidence
 *  goes out of sight at once as any does, and the store keeps a copy that nobody can open but a lawyer, by
 *  `slice/held-copies`, until a day after the last hold has ended; it is refused only where the holds can't be read. The
 *  other three grounds proceed, with the hold recorded on the tombstone as the store judges it, which
 *  `peopleExpungedUnderHold` tells the package that keeps the holds: this act tells no one. A correction is a
 *  withdrawal, not this. Rung: terminal, and never undone. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expungeOfPerson: Op<
  { readonly item: unknown; readonly ground: ExpungeGround },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotAMember
  | ClaimUnknown
  | FactUnknown
  | SourceUnknown
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeOfPersonImpl;

/** Takes a person, a position and a limit (at most 500), and answers a page of the person facts of theirs that were
 *  expunged, and of the identity claims whose first record (`a`) they were, latest first, each to a call that might
 *  see it if it still stood, as `substrate/organisations`' `linesRemovedOf` says of a line, whose answer stands
 *  beside this one on a person's page. The claim's other record is told nothing: told of at both, one removal would
 *  say that the two were linked. Of a source link nothing is told, to anyone: it would say that somebody was a
 *  source; and nothing here of what went with a file that gave way, the document staying, nor of what was read in a
 *  document that a copy put back brought expunged, its limits unknown. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export const removedOfPerson: Op<
  { readonly person: string; readonly after: string | null; readonly limit: number },
  Page<RemovedForGood>,
  ArgumentsMalformed | EntityRefused | PositionMalformed,
  "look"
> = removedOfPersonImpl;

/** A position in this package's feed of what was expunged under a litigation hold, of a type of its own, so that one
 *  of another package's feed is never taken for it. Positions only increase, and are no count. */
export type PeopleUnderHoldPosition = Branded<number, "PeopleUnderHoldPosition">;

/** One of this package's expungings that went on under a hold, as `substrate/organisations`' `ExpungedDespiteHold`
 *  says of its own, at its position in this package's feed. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type PeopleExpungedDespiteHold = Omit<ExpungedDespiteHold, "position"> & {
  readonly position: PeopleUnderHoldPosition;
};

/** Takes the handle, a position to read after (`null` for the start) and a limit (1 to 1,000), and returns this
 *  package's expungings under a litigation hold, as `substrate/organisations`' `linesExpungedUnderHold` returns its
 *  own, once each file too that gave way and of which something was read here; of a source link no more than of any
 *  other. A copy put back holds no answer of the hold's, so in it each of
 *  those made before reads `unknown`. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const peopleExpungedUnderHold: (
  people: People,
  after: PeopleUnderHoldPosition | null,
  limit: number,
) => { readonly expunged: readonly PeopleExpungedDespiteHold[]; readonly next: PeopleUnderHoldPosition | null } =
  peopleExpungedUnderHoldImpl;

/** The kinds of record this package holds, each with its export class: identity claims and person facts but contacts
 *  are exported, each with its citation; contacts never; source links, those a later one replaced among them, that one
 *  was read, and that one was expunged, only locked, as `peopleLocked` answers them; of whom something removed for good is told, to
 *  administrators alone, and of whom a contact removed is told, never. Read by the slice that exports or shares a pack.
 *  Contacts, and what is kept of one removed, are kept in tables apart from every other person fact's, so each table
 *  holds one class. */
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
// canon:gmza1f — Each fact about a person travels to another team with its citation
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const PEOPLE_EXPORT_CLASSES: Readonly<
  Record<
    | "identity_claim"
    | "person_fact"
    | "contact"
    | "source_link"
    | "source_link_removed"
    | "source_link_read"
    | "person_removed"
    | "contact_removed",
    ExportClass
  >
> = PEOPLE_EXPORT_CLASSESImpl;

/** Takes the handle, and returns what this package offers of its tables that leave locked, those of source links, for
 *  the package that makes the source part of a team's copy. A member's part holds each link that `sourceLinksOf` would
 *  answer them in a session of their own, whether or not they are away; of each such pair, the replaced links that
 *  named them too; each time one of all these was read; and of each link expunged that ever named them its opaque id, whom it named, when it was made, and the
 *  fingerprint of the two with that fingerprint's own key, so that no part of an earlier copy brings it back once theirs
 *  is opened. To any other caller, one of the assistant's class among them, it answers nothing. Nothing in a part says
 *  that there were links which its member may not see.
 *
 *  Put back, the latest link of a pair governs, by when it was made, one made here meanwhile among them, and the others
 *  stand as replaced; one that a part says was replaced doesn't govern again. So a link put back is read by nobody whom
 *  a later one held here leaves out. What a part says was expunged goes, with what it had replaced, and stays out,
 *  whichever part is opened first. An expunging reaches every link of its pair made no later than the one expunged, one
 *  that only a part still closed holds too, by a fingerprint of the two (`3jyfzs`); where the installation's key for
 *  these was replaced, only those that were held. A link made after the one expunged, which no part opened by then
 *  held, comes in with its part. Once the whole store was purged here, no part brings a link back.
 *  `expungings` counts the links expunged here or as a part opened here says, and only grows. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export const peopleLocked: (people: People) => OwnerLocked<CallContext> = peopleLockedImpl;

/** Takes the handle, and returns the reader by which is told what here rests on documents that are about to be
 *  limited to some projects, by no edge of the record. An identity claim or a person fact is seen only with every
 *  document it names and every line that corroborates it (`IdentityClaim`), so one that names nothing besides goes
 *  with the documents. What counts is what is left behind: each standing claim that names one of them, or a line that
 *  goes with them, beside something that does not, a line since expunged not being left behind; and what cites,
 *  outside those projects, a claim or a person fact that goes. The composition root gives the reader to
 *  `intake/withholding`'s `registerRestingReader`, and names this package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const peopleResting: (people: People) => RestingReader = peopleRestingImpl;

/** Takes the handle, and returns the reader of how an identity claim or a person fact stands with whoever sees none
 *  of the projects named once the documents asked are limited to them: a withdrawn one as a standing one, and one not
 *  held `apart`. For the packages above, whose own records name them. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const peopleOutside: (people: People) => OutsideReader = peopleOutsideImpl;

/** Takes the handle, the call's context and people, and returns of each, in their order, its standing localities that the
 *  call may see: the town, the postal code or the neighborhood that a document states, with the days it holds for, but
 *  none that its passage was found not to have; none for an id that is no person's. It answers at once. For `substrate/datasets`, which freezes a table of acts. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
export const localitiesFor: (
  people: People,
  ctx: CallContext,
  of: readonly EntityId[],
) => readonly (readonly PersonFact[])[] = localitiesForImpl;

/** Takes the handle, the call's context, the id to read after (or `null` for the start) and a limit (1 to 1,000), and
 *  answers a page of the standing person facts the call may see, as `substrate/organisations`' `linesListed` does the
 *  lines: never a contact, whoever calls, nor one that its passage was found not to have, which no document states. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
export const personFactsListed: (
  people: People,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Outcome<Page<PersonFact>, ArgumentsMalformed | PositionMalformed> = personFactsListedImpl;
