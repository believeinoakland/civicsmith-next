// The contract of `substrate/organisation-forms`: what each act and read of organizations, offices and people's lines is
// asked and what it answers. What a line says, with its kind, ends, basis and grade; how a sector and an office are told;
// what each act takes and each read answers, of structure, holders, staffing, members' declared ties and what was
// removed; what the assistant may propose; and the codes by which they refuse. It holds types alone: it does nothing,
// keeps no table and has no handle. Whether a line is held, stands or may be seen, whom a member's tie is told to, and
// which office is read in another's place, are `substrate/organisations`' alone to say.
//
// Where a comment tells how a line, a tie, an office or a read behaves, "here" and "organisations" are
// `substrate/organisations`, whose behavior it is: whoever changes it there changes the comment in the same pull request.
// "The head's rule" is that of its contract. A name that this contract doesn't declare is an item of its, but where the
// comment names another package, and for `samePersonCandidates`, which is `substrate/people`'s.
//
// `substrate/organisations` passes on every item of this contract but `CandidateNamed`, which isn't exported; other
// packages take them from there.

import type { DateTime, Validity } from "@civicsmith/found-civil-time";
import type { EndGrades, Grade, SearchLevel } from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { Actor, ExpungeGround } from "@civicsmith/kernel-store";
import type { HeldPassage } from "@civicsmith/substrate-contracts";
import type { AsJson, EntityId, Removed } from "@civicsmith/substrate-entities";
import type { MoneyFactId, PassageAsked } from "@civicsmith/substrate-money";

// ---- ids ----

/** A line's id. */
export type LineId = Id<"LIN">;

// ---- the slots organisations declares ----

/** One row of a roster as the table states it: the row's key, the name and post as written, and the person a member
 *  matched it to (only at C, by name), or `null`. Never copied into lines. */
// canon:ry51qt — A name from a staff directory matches a person only at grade C
export type RosterEntry = {
  readonly row: string;
  readonly name: string;
  readonly post: string | null;
  readonly person: EntityId | null;
};

/** A table's key as `substrate/datasets` holds it: the fingerprint of its canonical bytes, its only identity. Held
 *  opaque here. */
export type TableKey = Sha256Hex;

/** Why a source did not read a roster table: it holds it for the units, and its vintage does not settle whether it is valid
 *  on the date; or it lies in a text that only members may read, and the call is no member's: this is said of every such
 *  table, whether or not it names the units on the date, which would be to tell what it says. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type RosterNotReadCode = "vintage_undetermined" | "members_only";

/** One roster's answer: the table it is read from (by its key), its entries, whether more were held, and the level
 *  searched; or, for a table the source did not read, `notRead` with why, and no entries. */
export type RosterAnswer = {
  readonly table: TableKey;
  readonly entries: readonly RosterEntry[];
  readonly more: boolean;
  readonly level: SearchLevel;
  readonly notRead?: RosterNotReadCode;
};

// ---- what organisations offers the slots of lower packages ----

/** More signing events concern a contract than one of time's reads holds, and none read names a signatory, so
 *  whether a signatory is recorded is not read. Answered by the party reader as a foreign code. */
export type SignatoriesUnread = "signatories_unread";

// ---- organisations and offices ----

/** An organisation's sector, a closed list. */
// canon:kk7x03 — Every organization carries a sector from a closed list
export type Sector =
  "government" | "company" | "nonprofit" | "association" | "political" | "religious" | "education" | "other";

/** An organisation's sector as held: the entity, its sector, the passage that states it or `null` for a member's
 *  word, who set it and when. The latest act governs, every earlier one kept. */
// canon:prmc39 — Organization
// canon:pqn47h — Organizations of every kind are held
export type SectorHeld = {
  readonly entity: EntityId;
  readonly sector: Sector;
  readonly basis: HeldPassage | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** An administrator's latest act on an office: that it is confirmed as it stands, or that it is really the other
 *  office named (`correctedTo`), with who and when. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export type OfficeAct = {
  readonly correctedTo: EntityId | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** An office as it stands (the head's rule "an office"): the profile's rule that seeded it, or `null` for one that a
 *  member named; the latest act on it, or `null`; and, where that corrects it, the office to read in its place, the
 *  last that corrections lead to. One with neither rule nor act is marked as named by a member. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
export type OfficeState = {
  readonly office: EntityId;
  readonly seeded: SeededOffice | null;
  readonly latest: OfficeAct | null;
  readonly readAs: EntityId | null;
};

// ---- lines ----

/** A line's kind, a closed list in three families. Structure: part of, post in, holds (with a capacity), reports to,
 *  oversees, appoints, seat on, funds, contracts with (with roles), acts for, responsible for, custodian of, successor
 *  of. A person's: belongs to, educated at, credentialed by, owns interest in, related to (the relationship as
 *  written), associate of (only where a document states it). Proceedings: party to, and the links between
 *  proceedings. A new family is added to the list, never retrofitted. */
// canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
// canon:yhtfd2 — New line families are added to the closed list rather than retrofitted
// canon:z0pn1d — "Successor of" is the line kind for a renamed, merged or split body
// canon:z996tq — "Seat on" is only for a seat's place within a body; a person's post is a "holds" line
export type LineKind =
  | "part_of"
  | "post_in"
  | "holds"
  | "reports_to"
  | "oversees"
  | "appoints"
  | "seat_on"
  | "funds"
  | "contracts_with"
  | "acts_for"
  | "responsible_for"
  | "custodian_of"
  | "successor_of"
  | "belongs_to"
  | "educated_at"
  | "credentialed_by"
  | "owns_interest_in"
  | "related_to"
  | "associate_of"
  | "party_to"
  | "appeal_of"
  | "consolidated_with"
  | "remanded_to"
  | "arises_from";

/** The capacity a post is held in, a closed list. */
// canon:xj5pn0 — Capacity, of a post
// canon:myvnev — "Holds" carries a capacity from a closed list
export type Capacity =
  | "employee"
  | "elected"
  | "appointed"
  | "acting"
  | "interim"
  | "ex_officio"
  | "board_member"
  | "officer_or_director"
  | "partner"
  | "military_service"
  | "volunteer"
  | "contractor"
  | "other";

/** Who asserts a line, the first part of its grade: a captured source with its passage; a system rule, a profile's
 *  entry or a source system's own row backed by an identifier; or a member's testimony, at D, with its author and
 *  statement. A member's declared tie is their testimony about themselves, sourced to their own declaration. */
// canon:3pk6ph — A line's grade: who asserts it, and how each end resolved
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
export type LineBasis =
  | { readonly passage: HeldPassage }
  | { readonly rule: { readonly profile: string; readonly entry: string } }
  | { readonly sourceRow: { readonly system: string; readonly key: string; readonly identifier: string } }
  | { readonly testimony: { readonly author: Actor; readonly statement: string } };

/** A line's end: a registered entity; or, for a member's declared tie alone, the member's handle. A declared tie
 *  keeps its own narrowest sight, its member and administrators, and no caller of the assistant's class: it is
 *  answered only by `readLine`, `tiesOf`, `tiesConcerning`, `attestTies`, `tieDisclosuresOf`, `tieMatches` and the
 *  item that tells of a match (`TIE_ITEMS`), to that sight, and to any other caller exactly as if none were held,
 *  filtered on every read. Two disclosures alone widen it, never to the assistant: a case concerning the tied entity,
 *  through `tiesConcerning` read by the slice that publishes; and the member's own disclosure to a project
 *  (`discloseTie`), answered by `disclosedTies` to that project's joined participants as a `DisclosedTie`, at the
 *  attribution the member chose. No other read here answers or counts one, whoever calls, nor the line reader or the
 *  dimension read; so none reaches `substrate/people` or `substrate/interest-checks`, which read lines here. One
 *  expunged under a hold is told of as any line is (`linesExpungedUnderHold`). None is ever exported
 *  (`EXPORT_CLASSES`). */
// canon:h7483f — A member's declared tie is an ordinary tie on their handle, sourced to their own declaration
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export type LineEnd = { readonly entity: EntityId } | { readonly member: Actor };

/** How a member chose a declared tie to be disclosed in a case concerning the tied entity: as the team's, the
 *  project's, under their cover, or by name. */
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
export type Attribution = "team" | "project" | "cover" | "name";

/** A line: its id, kind and ends; its role, capacity (`holds` alone) and title as the basis words it; its validity in
 *  the common form, a bound being a date or the event that bounds it (an appointment, a departure), with no date
 *  while that event is put off and its new day not known, or is canceled (`substrate/time`'s `dateGiven`), a missing
 *  end "not stated" and never "current"; its basis; its grade in two parts, who asserts it and how each end resolved,
 *  never combined; for a member's declared tie, the attribution its disclosure takes; who recorded it and when,
 *  marked machine-written where a rule wrote it; and its withdrawal, or `null`: its reason in the words of whoever
 *  withdrew it, or `null` where the source's own later row corrected the line, when `replacedBy` is the line that
 *  took its place, if the call may see that. */
// canon:8b4704 — Line
// canon:j2dt1n — A line is an evidentiary claim about the world, dated, cited and given a two-part grade
// canon:xw2sj3 — Two-part grade
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
// canon:az72de — An appointment or a departure is an event, and may bound a "holds" line
// canon:8wq35e — A line holds no amount; money given is a money fact
export type Line = {
  readonly id: LineId;
  readonly kind: LineKind;
  readonly from: LineEnd;
  readonly to: { readonly entity: EntityId };
  readonly role: string | null;
  readonly capacity: Capacity | null;
  readonly title: string | null;
  readonly valid: AsJson<Validity>;
  readonly basis: LineBasis;
  readonly assertion: Grade;
  readonly ends: EndGrades | null;
  readonly attribution: Attribution | null;
  readonly machineWritten: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: {
    readonly by: Actor;
    readonly at: Instant;
    readonly reason: string | null;
    readonly replacedBy?: LineId;
  } | null;
};

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";

/** A reason, statement, title, name or note is blank or past its limit, or, since nothing can cut it later, a
 *  member's reason begins with a web address, a declared tie's note, an identity claim's note and member's word and a
 *  source link's evidence being such reasons; the detail names it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";

/** What is said of a person, or a line's title, holds what `found/jurisdictions`' `contactFinder` reads as a telephone
 *  number or a street address. Neither is taken into the record, whoever's it is; the document cited keeps it. A street
 *  is told only by the words of the active profiles' language. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type ContactInText = "phone_in_text" | "street_address_in_text";

/** A kind, capacity, role, sector, attribution, claim kind, fact kind or selector is not one of its list; the detail
 *  names which. */
export type VocabularyUnknown = "vocabulary_unknown";

/** An entity named is unknown, or of a kind the field does not take (a holder not a person, a seat's ends not an
 *  office and a body, a proceeding's line not to a proceeding, an office not an office); the detail names the end. */
export type EntityRefused = "entity_refused";

/** Both ends name the same entity. */
export type LineSelf = "line_self";

/** The validity is not of the common form, a bound gives both a value and an event, or its end falls before its
 *  start. */
export type ValidityMalformed = "validity_malformed";

/** An event bounding a line is unknown, the call's sight may not see it, or it is not of a kind that bounds a line. */
export type EventUnknown = "event_unknown";

/** A passage lies in no document the call's sight may see. */
export type PassageUnknown = "passage_unknown";

/** The passage lies in a document that is held and that the call may see, and that is not released for use, or that no
 *  passage can be cited from now, so nothing new is cited from it; the detail names the document (`items`) and says why
 *  (`heldFor`). It is asked again as the act writes, so a document put out of use while the act waited is refused too.
 *  A fact already held on it is still read. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export type DocumentNotInUse = "document_not_in_use";

/** The passage's extent lies outside its document, as the record's passage reader judges it; the detail names the
 *  document (`items`), and what the passage is outside, with the figure (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PassageOutside = "passage_outside_document";

/** The record has no passage reader yet, so no passage can be judged and none is cited. */
export type PassagesUnreadable = "passages_unreadable";

/** Why an act that cites a passage is refused for that passage. */
export type CitationRefused = PassageUnknown | DocumentNotInUse | PassageOutside | PassagesUnreadable;

/** The basis is missing, or of a form the act does not take: the machine writes only from a rule backed by an
 *  identifier, and a line from a name match is a member's decision. */
// canon:nb5m8x — Any line from a name match is a member's decision
export type BasisRefused = "basis_refused";

/** The act carries an amount: money given is a money fact. */
// canon:8wq35e — A line holds no amount; money given is a money fact
export type AmountRefused = "amount_refused";

/** The act names a hypothesis; the detail names it. */
export type HypothesisCited = "hypothesis_cited";

/** The hypothesis test is not registered yet. */
export type HypothesesUnreadable = "hypotheses_unreadable";

/** No line has that id, or the call's sight may not see it; a member's declared tie the call may not see answers
 *  exactly so. */
export type LineUnknown = "line_unknown";

/** The line is already withdrawn. */
export type LineWithdrawn = "line_withdrawn";

/** The caller is not a member acting in their own session. */
export type NotAMember = "not_a_member";

/** The line is not a declared tie of the caller's own: another member's tie, which only its member may disclose, or a
 *  line that is no declared tie. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
export type NotOwnTie = "not_own_tie";

/** No project has that id, or the call's sight does not hold it. */
export type ProjectUnknown = "project_unknown";

/** The project concerns not the tied entity: it is neither among the project's entities nor the payee of a money fact
 *  it holds. */
export type ProjectNotConcerned = "project_not_concerned";

/** The project has published; a tie is then disclosed by the case (`tiesConcerning`), not by the member's act. */
export type ProjectPublished = "project_published";

/** The attribution asked is "cover", and no cover is given to the member. */
export type CoverAbsent = "cover_absent";

/** The tie is already disclosed to that project. */
export type TieDisclosed = "tie_disclosed";

/** The project reader is not registered (`registerProjectConcerns`). */
export type ProjectsUnreadable = "projects_unreadable";

/** The caller does not administer. */
export type NotAnAdministrator = "not_an_administrator";

/** The date is not a real date, or its zone is unknown. */
export type DateMalformed = "date_malformed";

// ---- what organisations' acts take from outside ----

/** A date as each read here takes its `at`: a day (`YYYY-MM-DD`), read in the jurisdiction's zone; an instant
 *  (`YYYY-MM-DDTHH:MM:SSZ`, fractions allowed); or a date-time with its precision and zone, an EDTF band among them.
 *  This type and those after it only name what an act takes as `unknown`: each act still judges what it is given, and
 *  refuses what is not of its shape. */
export type DateAsked = string | AsJson<DateTime>;

/** One bound of a validity as an act takes it: a value at the validity's precision, plainly or as `value`; the event
 *  that bounds a line, by its start or its end; or `null`, or nothing, for not stated. */
export type BoundAsked =
  string | { readonly value: string } | { readonly event: string; readonly edge: "start" | "end" } | null;

/** A validity as an act takes it: its precision is a day where absent, and its zone the jurisdiction's. */
export type ValidityAsked = {
  readonly valid: {
    readonly from?: BoundAsked;
    readonly to?: BoundAsked;
    readonly precision?: "day" | "minute" | "second" | "edtf" | "instant" | null;
    readonly zone?: string | null;
  };
};

/** A line's basis as `recordLine` takes it: a passage, or the caller's own testimony. `setSector` takes the passage
 *  alone, or `null`. */
export type LineBasisAsked =
  { readonly passage: PassageAsked } | { readonly testimony: { readonly author: string; readonly statement: string } };

// ---- acts on lines ----

/** One row a source system holds, as the slice that reads it gives it: the line's kind, ends, role, capacity and
 *  validity, and what backs the row: `system`, the id space of an identifier that an end holds, and `identifier`, its
 *  value there in that space's normal form. `key` is the source's own for the row, and must tell one source's system
 *  from another's too, since two may number their rows alike. */
export type SourceLineRow = {
  readonly kind: LineKind;
  readonly from: EntityId;
  readonly to: EntityId;
  readonly role: string | null;
  readonly capacity: Capacity | null;
  readonly valid: AsJson<Validity>;
  readonly system: string;
  readonly key: string;
  readonly identifier: string;
};

/** More rows than one call takes (500). */
export type RowsOver = "rows_over";

/** A line from that source's row was expunged, so the machine writes none from the row again: nothing that is left tells
 *  whether the row says the same still. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export type LineExpunged = "line_expunged";

/** Why one source row was not written: no identifier backs it, a line from it was expunged, or a field is refused as
 *  `recordLine` refuses it. */
export type SourceRowRefusal =
  | BasisRefused
  | LineExpunged
  | VocabularyUnknown
  | EntityRefused
  | LineSelf
  | ValidityMalformed
  | EventUnknown
  | TextMalformed
  | HypothesisCited
  | HypothesesUnreadable;

/** An office seeded from a profile, as organisations' own table holds it (rule: an office): the office entity, the system
 *  rule that asserts it (the profile and its entry, the key that keeps seeding idempotent), machine-written, and when.
 *  `rule.entry` is written `counterparties/<role>/<body>`, in the profile's own words for both, and that form stays. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
export type SeededOffice = {
  readonly office: EntityId;
  readonly rule: { readonly profile: string; readonly entry: string };
  readonly machineWritten: true;
  readonly at: Instant;
};

/** One office read in another's place, and the place, among all acts on offices, of the act that made it so: 0 for an
 *  office read as itself from the first. Two offices that one act made read as another have one place. */
export type OfficeReading = { readonly office: EntityId; readonly act: number };

// ---- reads of lines and structure ----

/** A read cut at the bound says so. */
// canon:vdchws — Where the documents shown as concerning an office are capped, the truncation is stated
export type Truncated = { readonly truncated: boolean };

/** The structure around an entity as of a date: the lines of the structure kinds asked that hold then, and those whose
 *  validity neither includes nor excludes the date, each with why. */
export type Structure = Truncated &
  Removed & {
    readonly entity: EntityId;
    readonly at: AsJson<DateTime>;
    readonly held: readonly Line[];
    readonly undetermined: readonly { readonly line: Line; readonly why: string }[];
  };

/** Who held an office on a date: the person, with the one `holds` line that covers the date; or undetermined, naming
 *  the lines it read and why: none covers the date, two do, one may but its validity neither includes nor excludes it
 *  (`line_undetermined`), or the read was cut; or none covers it and one or more began by then and state no end
 *  (`end_unstated`, with each of these in `begun`), so that whose it was is known up to a day and not on this one, and no
 *  line that may cover it is open for another reason. A holder is never named from such a line. `removed` is of the office's `holds` lines, of any date, until
 *  one covering the date is recorded after; of an event that bounded one, after the day told. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:s2den0 — Who held an office on a date is undetermined when no line covers the date or two overlap
// canon:1vfg70 — Only a "holds" line to an office counts when asking who held it
export type HolderAt =
  | ({ readonly holder: EntityId; readonly line: Line } & Removed)
  | ({
      readonly holder: null;
      readonly undetermined: "no_line_covers" | "lines_overlap" | "line_undetermined" | "read_truncated";
      readonly lines: readonly LineId[];
    } & Removed)
  | ({
      readonly holder: null;
      readonly undetermined: "end_unstated";
      readonly begun: readonly Line[];
      readonly lines: readonly LineId[];
    } & Removed);

/** A proceeding's parties as read on a date: each party with its role and line, those undetermined on the date with
 *  why, and whether the read was cut. */
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export type ProceedingParties = Truncated &
  Removed & {
    readonly parties: readonly { readonly party: EntityId; readonly role: string | null; readonly line: Line }[];
    readonly undetermined: readonly { readonly party: EntityId; readonly line: Line; readonly why: string }[];
  };

/** Staffing of an organisation as of a date: the people holding a `holds` line to it or to its parts then (never a
 *  member's declared employer tie, `LineEnd`), those undetermined, and beside them each roster's answer with its
 *  level, or that the payroll is held as a table and not read for overlaps. */
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
export type Staffing = Truncated &
  Removed & {
    readonly organisation: EntityId;
    readonly at: AsJson<DateTime>;
    readonly units: readonly EntityId[];
    readonly staff: readonly Line[];
    readonly undetermined: readonly { readonly line: Line; readonly why: string }[];
    readonly rosters: readonly ({ readonly source: string } & (RosterAnswer | { readonly refused: ForeignCode }))[];
    readonly rostersRead: boolean;
  };

// ---- what the packages above read here ----

/** An entity's lines as one read answers them, in the order recorded, and whether the call may see more of them. */
export type LinesConcerning = { readonly lines: readonly Line[]; readonly more: boolean } & Removed;

/** What a line is seen by, all of it needed to see the line: the document its passage lies in and the events that
 *  bound it, none for a line that names neither; whether the line is still held, or was expunged; and, of one expunged,
 *  whether the document it was seen by was purged since, or took it along, as it does from the moment it is expunged or
 *  its file gives way, so that nobody might see it. That of a line
 *  held is judged by the document, which it names still. `at` is when a line held was recorded, by which who knew those
 *  events by these ids is asked (`knownBy` of `substrate/time`), and `null` of one expunged. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export type LineSeenBy = {
  readonly held: boolean;
  readonly purged: boolean;
  readonly documents: readonly Id<string>[];
  readonly events: readonly Id<string>[];
  readonly at: Instant | null;
};

// ---- members' declared ties ----

/** A member's attestation, before a work product is published, that they hold no undeclared tie to the entities it
 *  names: the work product (held opaque, as `attestTies` says), the entities, the member and when. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export type TieAttestation = {
  readonly work: Id<string>;
  readonly entities: readonly EntityId[];
  readonly by: Actor;
  readonly at: Instant;
};

/** A member's disclosure of a declared tie to a project: the tie, the project, the attribution they chose, who
 *  disclosed it (always the tie's member) and when. Seen by the tie's own sight (`tieDisclosuresOf`). */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
export type TieDisclosure = {
  readonly tie: LineId;
  readonly project: Id<string>;
  readonly attribution: Attribution;
  readonly by: Actor;
  readonly at: Instant;
};

/** Who a disclosed tie is shown as, by the attribution its member chose: a member of the team, a participant of the
 *  project, their cover, or their handle. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
export type ShownAs =
  { readonly team: true } | { readonly project: true } | { readonly cover: string } | { readonly member: Actor };

/** A disclosed tie as a project's participants read it: the tie's id at the attribution "name" (else `null`, since
 *  the id is the same in every project and would join this disclosure to one by name elsewhere), its kind, capacity
 *  (`holds` alone), the tied entity and validity; who it is shown as; the project; when it was disclosed; and when the
 *  tie was withdrawn, or `null`. It carries no handle but at the attribution "name", and never the tie's basis. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
// canon:ttfbje — A member's ties are seen by that member and by administrators
export type DisclosedTie = {
  readonly tie: LineId | null;
  readonly kind: LineKind;
  readonly capacity: Capacity | null;
  readonly entity: EntityId;
  readonly valid: AsJson<Validity>;
  readonly shownAs: ShownAs;
  readonly project: Id<string>;
  readonly at: Instant;
  readonly withdrawn: Instant | null;
};

/** What the machine noticed matching a member's declared tie against a project, reaching that member and
 *  administrators as "Noticed", the machine's, a hypothesis, never a "conflict": the project; the tie and its member;
 *  the entity matched, as the tie's own entity exactly, and how the project names it (among its entities, or as the
 *  payee of a money fact it holds); the denominator (the member's standing ties, against the project's entities and
 *  money facts, counted at the read as the call may see them); and when it was noticed. Held in its own table, never on
 *  the person, the project or the tie. It widens no one's sight of the tie, and does not stand for the attestation
 *  before publication. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:h98657 — A check's results go to their own table, never stored on the person
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
// canon:m3nb22 — A count is a disclosure
export type TieNoticed = {
  readonly project: Id<string>;
  readonly tie: LineId;
  readonly member: Actor;
  readonly entity: EntityId;
  readonly through: { readonly subject: true } | { readonly vendor: MoneyFactId };
  readonly denominator: string;
  readonly at: Instant;
};

/** What the item about a tie that matched says: that a tie of the member's meets a project; whether the
 *  project has been told of it, or, of several, of none, some or all of them; and how it was matched, among the
 *  project's entities or as the payee of a money fact it holds. */
export type OwnTieCode =
  | "own_tie_matched"
  | "tie_told"
  | "tie_untold"
  | "ties_told"
  | "ties_some_told"
  | "ties_untold"
  | "matched_subject"
  | "matched_vendor";

// ---- expunging and export ----

/** No active jurisdiction profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** That something about an entity was removed for good, as its tombstone holds it: what kind of thing; on which
 *  ground, with the court order or the kind of demand where the ground names one; by whom and when. Never what it
 *  said, or whom else it named. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type RemovedForGood = {
  readonly what: "line" | "identity_claim" | "person_fact";
  readonly ground: ExpungeGround["ground"];
  readonly named: string | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** A position in a feed of what was expunged under a litigation hold. Positions only increase, and are no count. */
export type UnderHoldPosition = Branded<number, "UnderHoldPosition">;

/** An expunging that went on while a litigation hold stood, or could not be asked: on what ground, by whom and when,
 *  and never of what; with the document whose hold was asked (`over`) where that was not any in the team, as for what was
 *  read of a file that gave way. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type ExpungedDespiteHold = {
  readonly position: UnderHoldPosition;
  readonly over?: Id<string>;
  readonly ground: ExpungeGround["ground"];
  readonly by: Actor;
  readonly at: Instant;
  readonly hold: "in_place" | "unknown";
};

// ---- what the assistant proposes ----

/** A possible match, explained field by field, never with a probability. */
// canon:96be7r — A possible match is explained field by field, never with a probability
export type Candidate = {
  readonly person: EntityId;
  readonly fields: readonly { readonly field: string; readonly here: string; readonly there: string }[];
  readonly earns: Grade;
};

type CandidateNamed = Omit<Candidate, "fields"> & {
  readonly fields: readonly ("identifiers" | "names" | "posts" | "dates")[];
};

/** What the assistant proposes in this dimension, labeled as its own until a member keeps it: a person, with the
 *  passage that names them; a line, with its basis; or a possible identity match, by the names of its fields: what each
 *  says, `samePersonCandidates` reads. Only at a member's request, and within their question, a person as any other. */
// canon:m3dd1t — The assistant, where enabled, proposes people, roles and lines, labeled, only at a member's request
export type OrganisationsProposal =
  | { readonly person: { readonly label: string; readonly passage: HeldPassage } }
  | {
      readonly line: {
        readonly kind: LineKind;
        readonly from: EntityId;
        readonly to: EntityId;
        readonly role: string | null;
        readonly capacity: Capacity | null;
        readonly passage: HeldPassage;
      };
    }
  | { readonly match: { readonly a: EntityId; readonly candidate: CandidateNamed } };

/** No proposal of that id is held, it is already taken up or set aside, or it names something the caller may not
 *  see. */
export type ProposalUnknown = "proposal_unknown";
