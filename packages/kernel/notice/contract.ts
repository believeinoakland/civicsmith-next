// The contract of `kernel/notice`: what an item put before a member is. Each package that has something to tell a member
// declares its kinds of item, binds them to the one catalog, and registers the producers that answer its items under the
// caller's own sight; the feed reads them all through one reader, which judges every answer and names every producer
// that failed. It holds no table and keeps no item: an item is derived each time it is read, and what a member or a
// project did with one (a mute, a snooze, a setting aside) is the feed's.
// These are not the canon's notices, which tell a builder that a package must change, nor the "working on" notices a
// team publishes: an item here is what a member sees in their queue.

import type { Branded, Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, Nature, Op, OpDescription } from "@civicsmith/kernel-ops";
import {
  bindItemPackage as bindItemPackageImpl,
  createItemCatalog as createItemCatalogImpl,
  itemKinds as itemKindsImpl,
  itemProducers as itemProducersImpl,
  itemReader as itemReaderImpl,
  registerItemProducer as registerItemProducerImpl,
} from "./src/catalog.ts";
import { declareItemKind as declareItemKindImpl, ITEM_CLASSES as ITEM_CLASSESImpl } from "./src/kinds.ts";
import {
  classesRead as classesReadImpl,
  ITEMS_PAGE_MAX as ITEMS_PAGE_MAXImpl,
  readItemsAfter as readItemsAfterImpl,
  readItems as readItemsImpl,
} from "./src/read.ts";
import { judgeSetAside as judgeSetAsideImpl } from "./src/set-aside.ts";

/** A package's name, as an op's description carries it. */
type Owner = OpDescription["owner"];

// ---- the three classes ----

/** Something true about the world or the record that may become evidence. */
export type NoticedClass = "noticed";
/** Something a named person must do for the record to proceed. */
export type ToDoClass = "to_do";
/** A signal about a working system, the team's own installation included. Only one a member can act on is an item. */
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export type StatusClass = "status";

/** The class of an item, by the names members see. A class is what an item means, never how severe it is. */
// canon:csg1xb — Noticed item, To-do and Status item
// canon:r8ep1r — There are three classes of item, and they are not levels of severity
// canon:2fjbrk — The internal names of the three classes are the members' own words
export type ItemClass = NoticedClass | ToDoClass | StatusClass;

/** The three classes, a closed list. */
export const ITEM_CLASSES: readonly ItemClass[] = ITEM_CLASSESImpl;

// ---- kinds of item ----

/** A kind's name: lower-case words of `[a-z0-9]` joined by underscores, unique in the catalog. */
export type ItemKindName = Branded<string, "ItemKindName">;

/** A kind's catalog id: lower-case words of `[a-z]` joined by hyphens, a hyphen and a whole number from 1, as
 *  `action-3`. By custom the words are its package's, which numbers its own kinds. It is stable: a kind keeps it when it
 *  is renamed or moves to another package, and an id is never given to another kind, since what members and projects did
 *  with items is kept under it. */
// canon:h2ks1f — Kinds of item have stable ids in one catalog, which the scheduler shares
export type ItemKindId = Branded<string, "ItemKindId">;

/** Any op's handle, whatever its arguments, answer and codes. */
export type AnyOp = Op<unknown, JsonValue, string, Nature>;

/** No act is named: the to-do leaves by the feed's own general "resolve". */
// canon:z23afj — An item's door belongs to its producer
export type GeneralResolve = "general_resolve";

/** What every kind's declaration states: its package; its name and catalog id; whether its items assert something about
 *  a public body, and so must say how that was derived or that it cannot be shown; whether what they say is machine
 *  work, to be labeled so; and every code its items may say (`C`), which the edge binds to words. */
type KindBase<C extends string> = {
  readonly owner: Owner;
  readonly name: string;
  readonly id: string;
  // canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
  readonly aboutBody: boolean;
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  readonly machineWork: boolean;
  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  readonly says: readonly C[];
};

/** A kind's declaration. A Noticed kind states whether a project may set its items aside; a To-do kind states the acts
 *  that resolve it, the one a screen leads with first, or that it leaves by the general "resolve"; a Status kind states
 *  neither, since its items are only acknowledged or muted by each member for themself. */
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:aaf77f — A surface never infers a To-do's resolving act from its class
export type ItemKindSpec<C extends string> = KindBase<C> &
  (
    | { readonly class: NoticedClass; readonly setAside: boolean }
    | { readonly class: ToDoClass; readonly resolves: readonly AnyOp[] | GeneralResolve }
    | { readonly class: StatusClass }
  );

/** A kind as every reader sees it: what its declaration states. `setAside` is false for a To-do or a Status kind;
 *  `resolves` is `null` for any kind but a To-do. */
export type ItemKindDescription = {
  readonly owner: Owner;
  readonly name: ItemKindName;
  readonly id: ItemKindId;
  readonly class: ItemClass;
  readonly setAside: boolean;
  readonly resolves: readonly OpDescription[] | GeneralResolve | null;
  readonly aboutBody: boolean;
  readonly machineWork: boolean;
  readonly says: readonly string[];
};

declare const kindCodes: unique symbol;

/** A kind of item: its description, and the type of the codes its items say. Made only by `declareItemKind`; its owner
 *  declares it once, as an item of its own contract. A package whose scheduled work raises items names them by the same
 *  handle, so there is one vocabulary of kinds. */
// canon:h2ks1f — Kinds of item have stable ids in one catalog, which the scheduler shares
export type ItemKind<C extends string> = Branded<
  { readonly description: ItemKindDescription; readonly [kindCodes]: C },
  "ItemKind"
>;

/** The name is not lower-case words of `[a-z0-9]` joined by underscores. */
export type ItemKindMalformed = "item_kind_malformed";
/** The catalog id is not in the form `ItemKindId` states. */
export type ItemKindIdMalformed = "item_kind_id_malformed";
/** The codes the kind's items may say are none, repeat, or are not lower-case words of `[a-z0-9]` joined by
 *  underscores. */
export type SaidCodesMalformed = "said_codes_malformed";
/** A To-do kind names an empty list of resolving acts, rather than an act or the general "resolve". */
export type ResolvingActMissing = "resolving_act_missing";
/** An op named as resolving a To-do is not an act for a member alone to author: a look or a proposal resolves nothing,
 *  and an op that admits any class beside a member's own session would let a machine resolve for a member. */
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
export type ResolvingActClosed = "resolving_act_closed";

/** Takes a kind's declaration and returns the kind, or refuses it. Pure: it registers nothing. */
export const declareItemKind: <C extends string>(
  spec: ItemKindSpec<C>,
) => Outcome<
  ItemKind<C>,
  ItemKindMalformed | ItemKindIdMalformed | SaidCodesMalformed | ResolvingActMissing | ResolvingActClosed
> = declareItemKindImpl;

// ---- an item ----

/** Something an item names: what kind of thing it is, in lower-case words of `[a-z0-9]` joined by underscores, and its
 *  id, never blank. A project's kind is `project`, and a kind that an op acts on is written as the op's own `target`. */
export type ItemRef = { readonly kind: string; readonly id: string };

/** What an item is about: the thing, and its title, never blank, or `null`, which states that the thing has none. `null`
 *  never stands for a title the caller may not see: an item about a thing whose title they may not see is left out. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export type ItemSubject = ItemRef & { readonly title: string | null };

/** The team's own installation: the item belongs to no case, and is filed under the team's Civicsmith. */
// canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
export type InstallationCase = "installation";

/** The question or project an item bears on, by which the feed groups it; the team's own installation; or `null` for an
 *  item with no case. The questions and projects above it are the feed's to find. */
export type ItemCase = { readonly kind: "question" | "project"; readonly id: Id<string> } | InstallationCase | null;

/** What an item says, as a code of its kind and the values its words take: names, counts, dates and quoted text, never a
 *  sentence of Civicsmith's own. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type ItemWords<C extends string> = {
  readonly code: C;
  readonly values: Readonly<Record<string, string | number | boolean | null>>;
};

/** What an item rests on: the things it was read from, at least one; and how what it says was derived (`shown`), or why
 *  that cannot be shown. `derivation` is `null` only for a kind that asserts nothing about a public body. */
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
export type ItemBasis<C extends string> = {
  readonly rests: readonly ItemRef[];
  readonly derivation:
    | { readonly shown: true; readonly how: ItemWords<C> }
    | { readonly shown: false; readonly why: C }
    | null;
};

/** When an item was raised: the instant, or `null` with the code of why it is undetermined. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type ItemRaised<C extends string> = { readonly at: Instant } | { readonly at: null; readonly why: C };

/** When what an item asks is due: a local day, `YYYY-MM-DD`, or an instant. */
export type ItemDeadline = { readonly day: string } | { readonly at: Instant };

/** Whom an item is addressed to: a member; a project's owners; the administrators; or every member who declared an
 *  expertise, by its label, and may see the subject. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:9thqks — A task addressed by expertise closes for the others, saying who took it
export type Addressee =
  | { readonly to: "member"; readonly member: CallContext["caller"] }
  | { readonly to: "owners"; readonly project: Id<string> }
  | { readonly to: "administrators" }
  | { readonly to: "expertise"; readonly label: string };

/** A To-do nobody has yet: whoever may see it may take it. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export type NobodyYet = "nobody_yet";
/** A Noticed or Status item told to every member who may see it. */
export type AllWhoSee = "all_who_see";

/** To whom an item is addressed: one or more addressees, stated apart, so that a debt can go to a member and a project's
 *  owners; or `NobodyYet`, for a To-do alone; or `AllWhoSee`, for any class but a To-do. It says whose an item is, and
 *  gives nobody sight of it. */
export type Addressed = readonly [Addressee, ...Addressee[]] | NobodyYet | AllWhoSee;

/** An act an item leads to: an op that admits a member, by the handle its owner's contract offers, and what it acts on,
 *  or `null` where it acts on nothing in particular. Where the op declares the kind of object it acts on, `on` is a
 *  thing of that kind, never `null`. */
// canon:mfwwz0 — The options on an item come from the part of the system that raised it, never from the screen
export type ItemAct<O> = { readonly op: O; readonly on: ItemRef | null };

/** An item as its producer answers it. `key` names it among its kind's items, 1 to 300 characters (Unicode code
 *  points), not all spaces and with no control character: the same thing raised again has the same key, and another
 *  thing never takes it. `instances` are the things one check found alike, each one the caller may see and none counted
 *  that they may not, and is empty where the subject is all it is about. `door` is the acts by which this item is
 *  resolved or taken up, the one a screen leads with first, or `null` to leave a To-do its kind's; `options` are the
 *  acts it offers beside them. A Status item has at least one act, as its door or an option: a status nobody can act on
 *  is no item. */
// canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
// canon:z23afj — An item's door belongs to its producer
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export type Item<C extends string = string> = {
  readonly kind: ItemKind<C>;
  readonly key: string;
  readonly subject: ItemSubject;
  readonly instances: readonly ItemSubject[];
  readonly case: ItemCase;
  readonly summary: ItemWords<C>;
  readonly detail: ItemWords<C>;
  readonly basis: ItemBasis<C>;
  readonly door: readonly [ItemAct<AnyOp>, ...ItemAct<AnyOp>[]] | null;
  readonly options: readonly ItemAct<AnyOp>[];
  readonly raised: ItemRaised<C>;
  readonly deadline: ItemDeadline | null;
  readonly addressed: Addressed;
};

// ---- the catalog, and a package's hold on it ----

/** The one catalog of kinds, and the producers that raise them. Held by the composition root alone, which binds each
 *  package to it at startup. */
export type ItemCatalog = Branded<object, "ItemCatalog">;

/** Takes nothing and returns a catalog with no kind and no producer. */
export const createItemCatalog: () => ItemCatalog = createItemCatalogImpl;

/** A package's hold on the catalog, through which it registers its producers. Held by that package alone. */
export type ItemHold = Branded<object, "ItemHold">;

/** A package of that name is already bound to the catalog. */
export type ItemPackageBound = "item_package_bound";
/** A kind was declared by another package than the one binding it. */
export type ItemKindNotOwned = "item_kind_not_owned";
/** Another kind already holds the name or the catalog id; the detail names its owner. */
export type ItemKindTaken = "item_kind_taken";

/** Takes the catalog, a package's name and its kinds, and returns the package's hold, or refuses, binding nothing.
 *  Called once per package by the composition root, at startup: binding after the catalog has been read is a defect. */
// canon:8dfj47 — An item's kind is registered before the system starts, so an unregistered kind cannot refuse a member's queue
// canon:h2ks1f — Kinds of item have stable ids in one catalog, which the scheduler shares
export const bindItemPackage: (
  catalog: ItemCatalog,
  owner: Owner,
  kinds: readonly ItemKind<string>[],
) => Outcome<ItemHold, ItemPackageBound | ItemKindNotOwned | ItemKindTaken, { readonly heldBy?: Owner }> =
  bindItemPackageImpl;

// ---- producers ----

/** A producer's name: lower-case words of `[a-z0-9]` joined by underscores, unique in the catalog. */
export type ItemProducerName = Branded<string, "ItemProducerName">;

/** One page of a producer's items, and the position to read after, or `null` at the end. A page may hold fewer items
 *  than asked for, or none, and still have a next. */
export type ItemPage = { readonly items: readonly Item[]; readonly next: string | null };

/** How a producer answers: takes the call's context, a position it made (`null` for the start) and the most items to
 *  answer, and returns a page of the items it holds open, in an order of its own that stays the same, or refuses with a
 *  code of its package's contract. It applies the caller's sight itself: an item is answered only where the caller may
 *  see everything it names, and one they may not see is left out, uncounted and unhinted, in the page's length, its
 *  `next` and its codes alike. An item seen by its addressee alone, such as a reminder, is answered to them alone. It
 *  writes nothing. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export type ItemsRead = (
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Promise<Outcome<ItemPage, ForeignCode>>;

/** A producer as its package offers it: its name, the kinds it raises and its read. */
export type ItemProducerSpec = {
  readonly name: string;
  readonly raises: readonly ItemKind<string>[];
  readonly read: ItemsRead;
};

/** A producer as a reader sees it. */
export type ItemProducerDescription = {
  readonly name: ItemProducerName;
  readonly owner: Owner;
  readonly raises: readonly ItemKindName[];
};

/** The producer's name is not lower-case words of `[a-z0-9]` joined by underscores. */
export type ItemProducerMalformed = "item_producer_malformed";
/** Another producer already holds the name; the detail names its owner. */
export type ItemProducerTaken = "item_producer_taken";
/** The producer raises no kind, or one its package did not bind. */
export type ItemKindUnbound = "item_kind_unbound";
/** Another producer already raises the kind: each kind has one, so that a failure says which kinds are missing. */
export type ItemKindRaised = "item_kind_raised";

/** Takes a package's hold and a producer, and registers it, returning its name, or refuses, registering nothing. Called
 *  at startup: registering after the catalog has been read is a defect. */
export const registerItemProducer: (
  hold: ItemHold,
  producer: ItemProducerSpec,
) => Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: Owner }
> = registerItemProducerImpl;

// ---- reading ----

/** What the feed reads the catalog and its items through. Made only by `itemReader`. */
export type ItemReader = Branded<object, "ItemReader">;

/** Takes the catalog and returns its reader, which the composition root gives the feed. */
export const itemReader: (catalog: ItemCatalog) => ItemReader = itemReaderImpl;

/** Takes the reader and returns every kind in the catalog, in the order bound. */
export const itemKinds: (reader: ItemReader) => readonly ItemKindDescription[] = itemKindsImpl;

/** Takes the reader and returns every producer, in the order registered. */
export const itemProducers: (reader: ItemReader) => readonly ItemProducerDescription[] = itemProducersImpl;

/** An item's id, unique among all items and the same whenever the item is read: its kind's catalog id, a colon and its
 *  key. What a member or a project did with an item is kept under it. Made only by the reader. */
export type ItemId = Branded<string, "ItemId">;

/** An item as the feed reads it: what its producer answered, with its id, its kind described, so that its class is
 *  always its kind's, and its acts described. `door` is the acts its producer declared, else the acts its kind names,
 *  each on the item's subject (so a producer declares the door of an item whose subject is not what those acts act on);
 *  the general "resolve" for a To-do whose kind names none; and `null` for any other item with none. Whether the caller
 *  may take an act now is asked of ops, never read from the item. */
// canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
// canon:z23afj — An item's door belongs to its producer
// canon:aaf77f — A surface never infers a To-do's resolving act from its class
export type ReadItem = Omit<Item, "kind" | "key" | "door" | "options"> & {
  readonly id: ItemId;
  readonly kind: ItemKindDescription;
  readonly door: readonly ItemAct<OpDescription>[] | GeneralResolve | null;
  readonly options: readonly ItemAct<OpDescription>[];
};

/** The producer's answer broke a promise of this contract, and is withheld whole: an item was missing a part or had one
 *  malformed; was of a kind the producer does not raise, or said a code its kind does not list; was addressed as its
 *  class may not be; was a Status item with no act; offered an act no member may take, or one on nothing or on another
 *  kind of thing than its op acts on; was a To-do whose door is not for a member alone to author; or named, as its
 *  subject, an instance, its case, its addressee, a thing it rests on or a thing an act is on, a project out of the
 *  caller's sight. A project the caller sees only as a skeleton, or, for an administrator, one out of their sight, may
 *  be named only by an item whose subject is that project. So was a page that held more than was asked, one item twice,
 *  or the position it was asked to read after as its next; and so was a refusal whose code is not lower-case words of
 *  `[a-z0-9]` joined by underscores, or is one this contract gives as a producer's failure. */
export type ItemsNonconforming = "items_nonconforming";
/** The producer threw or rejected: a defect, which stays with it. */
export type ItemProducerThrew = "item_producer_threw";

/** The producer had not answered when the caller would wait no longer. */
export type ItemProducerUnanswered = "item_producer_unanswered";

/** Why a producer's items are missing: a code of this contract, or the producer's own. */
export type ItemsFailure = ItemsNonconforming | ItemProducerThrew | ItemProducerUnanswered | ForeignCode;

/** One producer's answer in a reading: its items and the position to read after, or that it failed and why. */
export type ProducerReading = { readonly producer: ItemProducerDescription } & (
  | { readonly answered: true; readonly items: readonly ReadItem[]; readonly next: string | null }
  | { readonly answered: false; readonly failure: ItemsFailure }
);

/** The class has a kind, every one of its kinds has a producer, and each of those answered to its end. */
export type ClassRead = "read";
/** Every kind of the class has a producer and none failed, but at least one has more to read, or was not yet read. */
export type ClassHasMore = "more";
/** At least one producer that can raise the class failed, whatever the others answered. */
export type ClassFailed = "failed";
/** No producer that can raise the class failed, but the class has no kind, or a kind that no producer raises. A
 *  producer of its other kinds may still have more to read: its own reading's `next` says so. */
export type ClassUnfilled = "no_producer";

/** How far a class was read; exactly one holds. Only `ClassRead`, with no item of the class in any page read, says that
 *  there are none. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export type ClassReading = ClassRead | ClassHasMore | ClassFailed | ClassUnfilled;

/** A reading of every producer: a row for each, in the order registered; the kinds that no producer raises; and how far
 *  each class was read by it. Once more pages are read, `classesRead` says how far each class is read. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export type ItemsReading = {
  readonly producers: readonly ProducerReading[];
  readonly unraised: readonly ItemKindName[];
  readonly classes: Readonly<Record<ItemClass, ClassReading>>;
};

/** The most items one producer is asked for at once. */
export const ITEMS_PAGE_MAX: 200 = ITEMS_PAGE_MAXImpl;

/** The limit is not a whole number from 1 to `ITEMS_PAGE_MAX`. */
export type ItemsLimitMalformed = "items_limit_malformed";

/** How long a caller waits for producers: a promise the caller makes, such as a timer's, which settles, either way, when
 *  it will wait no longer. A producer that has not answered by then has failed, and what it answers later is dropped. */
export type ItemsPatience = Promise<unknown>;

/** Takes the reader, the call's context, the most items to ask of each producer and how long to wait, asks every
 *  producer for its first page, and returns the reading. One producer's failure, never answering included, takes nothing
 *  from the others, and is named; its items are never answered in part. Sorting, grouping, mutes and whose list an item
 *  is in are the feed's. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
// canon:8dfj47 — An item's kind is registered before the system starts, so an unregistered kind cannot refuse a member's queue
export const readItems: (
  reader: ItemReader,
  ctx: CallContext,
  limit: number,
  patience: ItemsPatience,
) => Promise<Outcome<ItemsReading, ItemsLimitMalformed>> = readItemsImpl;

/** No producer of that name is registered. */
export type ItemProducerUnknown = "item_producer_unknown";

/** Takes the reader, the call's context, a producer's name, a position it answered (`null` for the start), the most
 *  items to answer and how long to wait, and returns that producer's reading alone. A position the producer did not make
 *  is its own to refuse, and reads as its failure. */
export const readItemsAfter: (
  reader: ItemReader,
  ctx: CallContext,
  producer: string,
  after: string | null,
  limit: number,
  patience: ItemsPatience,
) => Promise<Outcome<ProducerReading, ItemProducerUnknown | ItemsLimitMalformed>> = readItemsAfterImpl;

/** Takes the reader and the readings made of its producers, each producer's from the start on and in the order made, and
 *  returns how far each class is now read. The last reading of each producer counts, so a later page that failed leaves
 *  its classes failed until it is asked again; a producer with no reading counts as having more. Pure. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export const classesRead: (reader: ItemReader, readings: readonly ProducerReading[]) => ItemsReading["classes"] =
  classesReadImpl;

// ---- setting an item aside ----

/** The item is a To-do, which only its resolving act ends, or a Status item, which each member acknowledges or mutes for
 *  themself. */
export type ClassNotSetAside = "class_not_set_aside";
/** Items of this kind are not set aside; each member's mute quiets one. */
export type KindNotSetAside = "kind_not_set_aside";
/** The item is told to one member alone, whose own mute quiets it. */
export type ToldToOneMember = "told_to_one_member";
/** The item has no project home, so there is no project whose decision setting it aside would be. */
export type NoProjectHome = "no_project_home";

/** Takes an item and the project homes the feed found for it that the caller may see, and returns whether a project may
 *  set it aside, or the reason it may not, which the feed shows in place of offering an act that would be refused.
 *  Pure; whether this caller may decide for a project is authority's to say. */
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export const judgeSetAside: (
  item: ReadItem,
  projectHomes: readonly Id<string>[],
) => Outcome<true, ClassNotSetAside | KindNotSetAside | ToldToOneMember | NoProjectHome> = judgeSetAsideImpl;
