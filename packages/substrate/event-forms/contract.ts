// The contract of `substrate/event-forms`: what an event says. Its kind and status; what attests it; who took part, in
// which role; how it is related to others; where it took place; and the event as every read of it tells it. It holds
// types alone: it does nothing, keeps no table and has no handle. That an event is held, seen or withdrawn, and which
// attestation governs, are `substrate/time`'s alone to say.
//
// Where a comment tells how an event is held, told or seen, the behavior is `substrate/time`'s: whoever changes it there
// changes the comment in the same pull request. A name that this contract doesn't declare is an item of that package, but
// where the comment names another.
//
// `substrate/time` passes on every item of this contract; other packages take them from there.

import type { DateTime } from "@civicsmith/found-civil-time";
import type { EndGrades, Grade, RelationshipId } from "@civicsmith/kernel-dimension";
import type { Branded, Id } from "@civicsmith/kernel-grammar";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { Actor } from "@civicsmith/kernel-store";
import type { AsJson, CitedPassage, EntityId, Stale, Unchecked } from "@civicsmith/substrate-entities";

/** A dated fact's id. Made only by time. */
export type DatedFactId = Branded<string, "DatedFactId">;

/** An event's id. */
export type EventId = Id<"EVT">;

/** An event's kind, a closed list. */
// canon:8mm5c3 — An event's kind is one of a closed list
export type EventKind =
  | "meeting"
  | "vote"
  | "adoption"
  | "enactment"
  | "signing"
  | "award"
  | "payment"
  | "transfer"
  | "filing"
  | "order"
  | "hearing"
  | "issuance"
  | "publication"
  | "statement"
  | "communication"
  | "appointment"
  | "departure"
  | "inspection"
  | "discretion"
  | "waiver"
  | "assessment"
  | "renewal"
  | "termination"
  | "expiry"
  | "other";

/** An event's status: a canceled meeting is one event with a status, never a missing event. */
// canon:32j4h4 — A canceled meeting is one event with a status, never a missing event
export type EventStatus = "scheduled" | "canceled" | "postponed" | "rescheduled" | "moved_online";

/** An attestation's id, opaque: a count would tell of those resting on documents a caller may not see. Made only by
 *  time. */
// canon:dcw5xt — An id carries no count and is never issued again
export type AttestationId = Branded<string, "AttestationId">;

/** What an attestation rests on: a captured document's dated fact, cited and its date never copied, with the passage
 *  that states the happening (its status, a participant or a relation; `null` where the dated fact's own passage does),
 *  which never gives the when; a source's own row with the source's identifier; or a member's testimony with its stated
 *  basis. A captured document attests an event only through a dated fact, drawn first (`recordDatedFacts`, `askForDate`)
 *  or with the event (`holdEventFound`), and a source's row only through `importSourceRows`. What an act takes is
 *  `AttestationGiven`. */
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export type AttestedBy =
  | { readonly datedFact: DatedFactId; readonly passage: CitedPassage | null }
  | { readonly sourceRow: { readonly system: string; readonly key: string } }
  | { readonly testimony: { readonly author: Actor; readonly basis: string } };

/** One record's support for an event: its id, what it rests on, whether it states the happening directly or reports
 *  it, its grade, and whether it is the governing one. `unchecked` is of the passage stating the happening; the dated
 *  fact says so of its own. `stale` and `inText` are of the dated fact it rests on, and absent where it rests on none. */
// canon:5bg7fg — Attestation, of an event
// canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
export type Attestation = {
  readonly id: AttestationId;
  readonly by: AttestedBy;
  readonly directness: "direct" | "reported";
  readonly grade: Grade;
  readonly governs: boolean;
  readonly inText?: boolean | null;
} & Unchecked &
  Stale;

/** A participant's role, a closed list. There is no payer or payee: the money fact owns its parties. */
// canon:d5zbg0 — A participant's role is one of a closed list
// canon:xp1dra — There is no payer or payee role
export type Role =
  | "actor"
  | "organizer"
  | "mover"
  | "seconder"
  | "voted"
  | "present"
  | "speaker"
  | "sender"
  | "recipient"
  | "copied"
  | "signatory"
  | "decider"
  | "author"
  | "implementer"
  | "party"
  | "subject";

/** A participant's id, prefix `PAR`, a row kind registered with `kernel/record`, so a finding may cite the
 *  participant it rests on. Made only by time. */
export type ParticipantId = Branded<string, "ParticipantId">;

/** An entity that took part, with its role, citing the attestation that states it; never text, and never filled in
 *  from who held an office on the date. A vote's value is kept where the document states one. */
// canon:4q45t8 — Participant, in an event
// canon:369ryw — A participant is an entity with a role, as a document states it, never text
// canon:vehp3e — Each participant cites the attestation that states it
// canon:j67j3p — A participant is never filled in from who held the office on the date
export type Participant = {
  readonly id: ParticipantId;
  readonly entity: EntityId;
  readonly role: Role;
  readonly attestation: AttestationId;
  readonly vote: string | null;
};

/** A relation between events, a closed list, cited, with no generic "related": a sub-event is `within` a larger one,
 *  and `precedes` is an order a member records only where the dates leave it undetermined. */
// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
// canon:rbda4a — "Precedes" is a cited order a member records only where the dates leave the order undetermined
export type EventRelationKind =
  "authorizes" | "answers" | "amends" | "reverses" | "stated_cause" | "precedes" | "within";

/** A relation between two events: its id (opaque), kind and ends, its two grades never combined (its attestation's, and
 *  its ends' governing attestations'), and the attestation it rests on. */
// canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
// canon:4gc66g — Cause is stated, never inferred, and a source's stated cause is held as that source's claim
export type EventRelation = {
  readonly id: RelationshipId;
  readonly kind: EventRelationKind;
  readonly from: EventId;
  readonly to: EventId;
  readonly assertion: Grade;
  readonly ends: EndGrades;
  readonly attestation: AttestationId;
};

/** An event: its id, kind and status; its when, derived with precision and zone from the attestation that governs among
 *  those the call may see, as though the event held no other (`null` when none of them states one); where, if known; its
 *  participants; what it concerns; the larger event it is within, where the call sees that event and the attestation
 *  stating it (held with the event, else by a `within` relation; where what the call sees would have an event lie within
 *  itself, the statement attested last counts for nothing); its attestations; and its `aliases`, the old ids of acts and of events joined into it: an op names those events
 *  alone that the call saw, and never the one by whose id the call is told this one.
 *  `putOff` says that it was put off and its new day is not known, as the call may see it, so that nothing is timed from
 *  the day it holds: its status is `postponed`; or `rescheduled` while its when is not settled to be another day than the
 *  one it held when it was put off. A date its status's attestation states is its when only once that attestation
 *  governs (`chooseGoverning`). An event first held as `rescheduled` was put off from the day it was held with, which
 *  may be the old one; and where the new day was made to govern before the status was set, the status tells it only by
 *  resting on the attestation that states that day.
 *
 *  Its kind, status and where are the latest an attestation the call may see states, and each attests the kind that
 *  whoever added it read: a status only hidden attestations state is `null`, undetermined, and such a where reads as not
 *  known. `kindBy` and `statusBy` are the attestations its kind and its status are read from, so what is derived from
 *  either is shown only to who may see it stated; after a split each may be one the other event holds. `kindBy` is
 *  `null` where no attestation the call sees states the kind and it reads as held; `statusBy`, with its status.
 *
 *  `removed` tells that something read of the event was removed since, and the day: a day, its kind, its
 *  status, where, what it concerns, the larger event, a relation. `participantsRemoved` tells it of who took part, and, of
 *  what went as confidential, only to whoever could see the document removed too. Each tells only a call that may see all
 *  that it was read in (`removedNotes` of `kernel/passages`), is empty where nothing went, and stays though another
 *  record, or the letter's copy, states the like. */
// canon:gg86z4 — Event
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:dbfx2f — An event never holds an amount; the amount is a money fact
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type Event = {
  readonly id: EventId;
  readonly kind: EventKind;
  readonly kindBy: AttestationId | null;
  readonly status: EventStatus | null;
  readonly statusBy: AttestationId | null;
  readonly putOff: boolean;
  readonly when: AsJson<DateTime> | null;
  readonly where: Where;
  readonly participants: readonly Participant[];
  readonly concerns: readonly Id<string>[];
  readonly within: EventId | null;
  readonly attestations: readonly Attestation[];
  readonly aliases: readonly string[];
  readonly removed: readonly RemovedNote[];
  readonly participantsRemoved: readonly RemovedNote[];
};

/** Where an event took place, as given: an entity (a place or a body's chamber), or the words a document states, or
 *  `null` where not known. */
export type Where = { readonly entity: EntityId } | { readonly stated: string } | null;
