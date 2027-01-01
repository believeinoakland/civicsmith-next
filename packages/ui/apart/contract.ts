// The contract of `ui/apart`: the one place from which the screens take what tells people of one name apart. It asks for
// those a name finds, or for somebody already chosen, and says beside each of those who share a name what the record holds
// of them: the posts they hold, their numbers, and since when they are followed. Offices, organizations and the other
// things the record follows are told apart in the same way.
//
// Rule: what is told. Only what the reader may see themselves, since each op answers by who asks it: a post known from a
// paper that is hidden from them is neither told nor hinted at. What can't be read is said to be that, and never that two
// are the same. Nothing says how alike two are, which of them is meant, or that they are one: nobody is chosen or joined.
//
// It draws no screen and keeps nothing. An ask here goes into what a screen `asks`, by itself or as what `each` of
// `ui/shell` asks of an answer; none may be the ask that `each` is given. `now` is always the screen's clock.
//
// canon:y247nv — `ui/apart`: what tells people of one name apart, for every screen that offers them

import type { WordKey } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { Entity, EntityKind, Page, Removed } from "@civicsmith/substrate-entities";
import type { HolderAt, Line, Structure } from "@civicsmith/substrate-organisations";
import type { PersonAt } from "@civicsmith/substrate-people";
import type { Ask, Choice, Reading, RemovedFrom, View, ViewPart } from "@civicsmith/ui-shell";
import {
  alikeIn as alikeInImpl,
  apartIn as apartInImpl,
  apartOf as apartOfImpl,
  apartSaid as apartSaidImpl,
  askApart as askApartImpl,
  askChosen as askChosenImpl,
  askPersons as askPersonsImpl,
  chosenApart as chosenApartImpl,
  lookForWhom as lookForWhomImpl,
  personsToTick as personsToTickImpl,
} from "./src/apart.ts";
import {
  bandOf as bandOfImpl,
  dateOf as dateOfImpl,
  dateShown as dateShownImpl,
  period as periodImpl,
  periodSaid as periodSaidImpl,
} from "./src/dates.ts";
import {
  entityNamed as entityNamedImpl,
  entityThing as entityThingImpl,
  kindWord as kindWordImpl,
  labelSaid as labelSaidImpl,
  sortOf as sortOfImpl,
  today as todayImpl,
  UNTOLD as UNTOLD_IMPL,
} from "./src/names.ts";
import {
  askWho as askWhoImpl,
  documentsOf as documentsOfImpl,
  endsOf as endsOfImpl,
  whoSaid as whoSaidImpl,
  whoWent as whoWentImpl,
} from "./src/who.ts";

// ---- those a name finds ----

/** What something is called, by which two are told to share a name: its label and its other names. */
export type NameHeld = { readonly id: string; readonly label: string; readonly aliases: readonly string[] };

/** Takes things the record follows, and answers those of them that share a name with another of them, by what they are
 *  called or by another name of theirs, whatever its letters' case and its spaces. */
// canon:b2hfhj — There is one entity per person across every role and every source
export const alikeIn: <T extends NameHeld>(items: readonly T[]) => readonly T[] = alikeInImpl;

/** What was found by a name; and, by their ids, who those are today that share a name with another of them, where that can
 *  be asked of their kind. */
export type Found = Page<Entity> & { readonly who?: Readonly<Record<string, Reading<WhoTold>>> };

/** Takes words, the kinds to look in (`null` for all), the clock and how many to find at most, 10 where it isn't said, and
 *  asks for those whose name holds the words, and for who each is that shares a name with another found. */
// canon:8fbmdz — A statement's subject is a registry entry, never free text
export const lookForWhom: (
  words: string,
  kinds: readonly EntityKind[] | null,
  now: () => number,
  most?: number,
) => Ask<Found> = lookForWhomImpl;

/** What the record holds of somebody that tells them from another of their name: their numbers, since when they are
 *  followed, and who they are today, `null` where that isn't asked. */
export type Apart = Pick<Entity, "identifiers" | "registered"> & { readonly who: Reading<WhoTold> | null };

/** Takes what was found, and answers by their ids what tells each of those apart that share a name with another found;
 *  nobody else is in it. */
export const apartIn: (found: Pick<Found, "items" | "who">) => ReadonlyMap<string, Apart> = apartInImpl;

/** Takes that and says it in words, on one line (rule: what is told). `naming` is how those are named that it names:
 *  by their names alone, for a list to choose from, where nothing may explain itself, unless another is given. */
// canon:96be7r — A possible match is explained field by field, never with a probability
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const apartSaid: (apart: Apart, naming?: (names: WhoNames, id: string) => View) => View = apartSaidImpl;

// ---- somebody already chosen ----

/** Somebody already chosen, as the record holds them; and whether another has the name they are shown by, or may have it,
 *  more holding its words than are looked through, with who the chosen one is today where that was asked. */
export type Chosen = {
  readonly entity: Entity;
  readonly others: Reading<{ readonly shared: boolean; readonly who: Reading<WhoTold> | null }>;
};

/** Takes the id of somebody already chosen and the clock, and asks for what tells them from another of their name. It is
 *  asked anew for each reader, so nothing of it is kept beside what they were chosen for. */
export const askChosen: (id: string, now: () => number) => Ask<Chosen> = askChosenImpl;

/** Takes what came of that, and says what the chosen one is and what tells them apart, to stand beside their name, each
 *  name in it leading to its page unless another `naming` is given, as in a form, which a link would leave; or that it couldn't be read (rule: what is told). `null` where nobody else has the
 *  name, while that is on its way, and where it wasn't asked. */
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const chosenApart: (
  chosen: Reading<Chosen> | undefined,
  naming?: (names: WhoNames, id: string) => View,
) => View | null = chosenApartImpl;

/** The persons whom some words may name, as `personsNamed` of `slice/inquiry` answers them or as a screen holds them: who
 *  each is, `null` for one with no name in the record; and whether more names were possible than were looked for. */
export type PersonsNamed = {
  readonly persons: readonly { readonly person: string; readonly label: string | null }[];
  readonly truncated?: boolean;
};

/** Takes a screen's own ask of them and the clock, and asks beside it what tells each from another of their name
 *  (`askChosen`), in their order. */
export const askPersons: <T extends PersonsNamed>(
  ask: Ask<T>,
  now: () => number,
) => Ask<{ readonly given: T; readonly each: readonly Reading<Chosen>[] }> = askPersonsImpl;

/** Takes what came of that, and answers the boxes by which a member says which of them they mean (`any` of a `field`): each
 *  by their name and, where another has it, what tells them apart, in plain words; that this is still being read, or
 *  couldn't be (rule: what is told); and `more`, that there may be more than are listed, `null` where there aren't. The
 *  value of a box is the person's id, so that one ticked meanwhile stays ticked. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const personsToTick: (read: {
  readonly given: PersonsNamed;
  readonly each: readonly (Reading<Chosen> | undefined)[];
}) => { readonly choices: readonly Choice[]; readonly more: View | null } = personsToTickImpl;

/** What is asked of a person who is named by themselves, to tell them from another who may be the same: the record of
 *  them, and who they are today. */
export type ApartAsked = { readonly entity: Entity } | { readonly who: WhoTold };

/** Takes a person's id and the clock, and answers the two asks of that, in this order, whoever else has their name. */
export const askApart: (id: string, now: () => number) => readonly Ask<ApartAsked>[] = askApartImpl;

/** Takes what came of the two, and says it, each name leading to its page; nothing while the record of them is on its
 *  way. */
export const apartOf: (came: readonly (Reading<ApartAsked> | undefined)[]) => ViewPart = apartOfImpl;

// ---- who somebody is today ----

/** Who somebody is on a day: a person by the posts they hold, an office by who holds it, an organization by what it is
 *  part of. */
export type Who =
  | {
      readonly of: "person";
      /** Their posts, whenever held, and those of them that hold on the day. */
      readonly posts: Page<Line> & Removed;
      readonly on: Reading<PersonAt>;
      readonly day: string;
    }
  | { readonly of: "office"; readonly at: HolderAt }
  | { readonly of: "organization"; readonly at: Structure };

/** Why something named can't be shown yet: it is still being asked for; or it could not be read. */
export type Untold = "waiting" | "unread";

/** What the record calls the things that an answer names by their ids alone. */
export type WhoNames = {
  /** An entity's name and kind; `null` where the registry has none by that id. */
  readonly entity: (id: string) => { readonly label: string; readonly kind: EntityKind } | Untold | null;
  /** A document as it is held; `unseen` where it isn't there for the member to see. */
  readonly document: (id: string) => HeldDocument | Untold | "unseen";
};

/** Who somebody is, with the names of whom and what says so. */
export type WhoTold = { readonly given: Who; readonly names: WhoNames };

/** Takes an entity and the clock, and asks who they are today; `null` for a kind of which that can't be asked. */
export const askWho: (entity: Pick<Entity, "id" | "kind">, now: () => number) => Ask<WhoTold> | null = askWhoImpl;

/** Takes who somebody is and says it, with what of it can't be told; `null` where the record has nothing to say of it.
 *  `naming` is how those are named that it names: each leading to its page, unless another is given. */
// canon:3j471j — People
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
export const whoSaid: (who: WhoTold, naming?: (names: WhoNames, id: string) => View) => ViewPart = whoSaidImpl;

/** Takes the same, and answers what went with a passage of a letter, of what says who somebody is today. */
// canon:tnxf4b — The removal of cited material is never silent
export const whoWent: (who: WhoTold) => readonly RemovedFrom[] = whoWentImpl;

/** Takes a line, and answers the documents it rests on, for their names. */
export const documentsOf: (line: Pick<Line, "basis">) => readonly string[] = documentsOfImpl;

/** Takes a line, and answers the entities at its two ends. */
export const endsOf: (line: Pick<Line, "from" | "to">) => readonly string[] = endsOfImpl;

// ---- how they are named, and since when ----
// For the screens that tell the same posts, offices and dates at more length, so that all are said alike.

/** Takes a kind, and answers what a thing of it is treated as: a person, an organization, an office, or another thing. */
export const sortOf: (kind: EntityKind) => "person" | "organization" | "office" | "other" = sortOfImpl;

/** Takes a kind, and says it. */
export const kindWord: (kind: EntityKind) => View = kindWordImpl;

/** Takes an entity and what its card says beside its kind, and names it, leading to its page. */
export const entityThing: (entity: Pick<Entity, "id" | "label" | "kind">, card?: readonly ViewPart[]) => View =
  entityThingImpl;

/** What is said in place of a name that isn't known yet. */
export const UNTOLD: {
  readonly waiting: "screen.subject.name-waiting";
  readonly unread: "screen.subject.name-unread";
} & Readonly<Record<Untold, WordKey>> = UNTOLD_IMPL;

/** Takes names and an id, and names the entity, leading to its page, or says why it has no name here. */
export const entityNamed: (names: Pick<WhoNames, "entity">, id: string) => View = entityNamedImpl;

/** The same in plain words, for a list to choose from. */
export const labelSaid: (names: Pick<WhoNames, "entity">, id: string) => View = labelSaidImpl;

/** Takes the clock, and answers the day it is where the member is, as the ops that read a day take it. */
export const today: (now: () => number) => {
  readonly value: string;
  readonly precision: "day";
  readonly zone: string;
} = todayImpl;

/** When a line holds; and one bound of that. */
export type Valid = Line["valid"];
export type Bound = Valid["valid"]["from"];

/** Takes a bound, and answers its date as it is held, `null` where none is known: none is stated, or the event that sets
 *  it has none. */
export const dateOf: (bound: Bound) => string | null = dateOfImpl;

/** One end of a date as a source gives it: the day, month or year, and how sure the source is of it. */
export type DateEdge = { readonly on: string; readonly doubt: string };
/** What a date written as `found/civil-time` holds a band says: its two ends, each `null` where the band is open there and
 *  `unknown` where it ends on a day that isn't known; and whether it is one date and no span. */
export type Band = {
  readonly from: DateEdge | "unknown" | null;
  readonly to: DateEdge | "unknown" | null;
  readonly one: boolean;
};

/** Takes a date as it is written, and answers what it says; `null` for a form that isn't read here. */
export const bandOf: (value: string) => Band | null = bandOfImpl;

/** Takes a date and shows it written out: an instant by its time in the team's zone, since the day it fell on turns on
 *  that; and one that is only about then, one of several, or open at an end, as that. */
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
export const dateShown: (date: string) => View = dateShownImpl;

/** Takes when something held, and says from when and until when. An end that isn't stated is said to be so, and never read
 *  as "now". */
// canon:gje7x7 — Undetermined
export const period: (valid: Valid) => View = periodImpl;

/** The same in plain words, for a list to choose from, where nothing explains itself. */
export const periodSaid: (valid: Valid) => View = periodSaidImpl;
