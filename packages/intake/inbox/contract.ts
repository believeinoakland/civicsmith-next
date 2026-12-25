// The contract of `intake/inbox`: what waits until a member acts on it. The doorbell, its bounds and what a person who
// is not a member leaves there; the other packages' kinds of thing that wait; every item as members see it, and what
// they do with it; the gatekeeper; and the expunging of an item.
//
// Who a source is, what they consent to and what may be told of them are `intake/sources`'s. For now this package
// declares itself and is started, and has nothing of its own beyond that: every other item is passed on from
// `intake/sources`, where it is declared, explained and bound, and where what it holds is kept. Whoever needs one of
// these items takes it from here, by this package's own handle.

import type { Capturing, RegistrationRefused } from "@civicsmith/intake-capture";
import type { Gathering } from "@civicsmith/intake-gathering";
import type { ActiveMember, Sources } from "@civicsmith/intake-sources";
import type { KnownDemand, WithholdingActs } from "@civicsmith/intake-withholding";
import type { ContributeReader, ProjectReader } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { DryRunMismatch, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Clock, CorpusScope, PackageDeclaration, PackageStore, Randomness } from "@civicsmith/kernel-store";
import { INBOX_PACKAGE as INBOX_PACKAGEImpl } from "./src/declare.ts";
import { startInbox as startInboxImpl } from "./src/start.ts";

// ---- binding ----

export type { ActiveMember, SecretKeyMalformed, WaitingForgetter } from "@civicsmith/intake-sources";

/** What this package declares to the store and to ops: its name, the corpus and its dependencies. It has no table and
 *  no id kind yet: what the items below hold is in `intake/sources`'. */
export const INBOX_PACKAGE: PackageDeclaration<CorpusScope> = INBOX_PACKAGEImpl;

/** This package's handle, given by the composition root to the packages that depend on it: whoever asks for one of the
 *  items below gives it. For now it is `intake/sources`' own. */
export type Inbox = Sources;

/** What this package is given at startup: its store handle; its holds on ops, the record and the scheduler; the handles
 *  of sources, by which the items below are served for now, and of `intake/capture`, `intake/gathering` and
 *  `intake/withholding`; the readers of the contribute capability, of active members and of a project's owners; whether
 *  an active jurisdiction profile lists a kind of lawful demand; the clock and the randomness. The files that wait and
 *  what removes a safe view of one, the hold on the catalog bound with `SOURCES_ITEMS`, and the key knockers' secrets
 *  are digested under are given to `intake/sources` alone, whose code uses them until it is here. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type InboxStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly sources: Sources;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly withholding: WithholdingActs;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMember;
  readonly owners: ProjectReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given, and returns the handle, or refuses, naming the package that refused a registration
 *  and carrying its code. It registers nothing and provides no op yet, so it refuses nothing: `intake/sources`'
 *  `startSources` does both for the items below. Called once by the composition root, at startup, after
 *  `startSources`; the root then gives `waitingFile` to `intake/file-safety`. */
export const startInbox: (
  start: InboxStart,
) => Outcome<
  Inbox,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startInboxImpl;

// ---- what arrives, and its limits ----

export type {
  ArrivalBounds,
  BoundReached,
  BoundTold,
  Handed,
  InboxId,
  KnockEmpty,
  KnockerSecret,
  KnockReceipt,
  KnockTooLarge,
  Pseudonym,
  SecretWeak,
} from "@civicsmith/intake-sources";
export {
  ANSWER_BOUNDS,
  CONTACT_MAX,
  doorbell,
  INBOX_ID,
  KNOCK_BOUNDS,
  KNOCK_BYTES_MAX,
  knock,
  SECRET_CHARACTERS_MIN,
} from "@civicsmith/intake-sources";

// ---- other kinds of thing that wait in the inbox ----

export type {
  Counted,
  FileItemCode,
  InboxHold,
  InboxKindMalformed,
  InboxKindName,
  InboxKindSpec,
  InboxKindTaken,
  ItemFiled,
  PullStated,
} from "@civicsmith/intake-sources";
export { bindInboxKind, boundOfKind, fileItem, itemRecorded, receiveItem } from "@civicsmith/intake-sources";

// ---- the inbox, as members see it ----

export type {
  Gatekeeper,
  GatekeeperReason,
  InboxItem,
  ItemHandled,
  ItemStanding,
  ItemUnknown,
  Removed,
  TurnedAway,
} from "@civicsmith/intake-sources";
export {
  DISCARDS_KEPT_DAYS,
  discardItems,
  gatekeeper,
  inbox,
  inboxItem,
  knocksTurnedAway,
  pullItem,
  returnItem,
  setGatekeeper,
  waitingFile,
} from "@civicsmith/intake-sources";

// ---- a source ----

export type { Audience, Detail, EntryId, SourceId } from "@civicsmith/intake-sources";
export { SOURCE_ID } from "@civicsmith/intake-sources";

// ---- consent ----

export type { ConsentTo, SourceAnswer } from "@civicsmith/intake-sources";

// ---- what may be shown ----

export type { SourceFeedPosition } from "@civicsmith/intake-sources";

// ---- expunging ----

export type { SourceExpunged } from "@civicsmith/intake-sources";
export { expungedUnderHold, expungeItem } from "@civicsmith/intake-sources";

// ---- what members are told ----

export type { FileHeldCode } from "@civicsmith/intake-sources";
export { SOURCES_ITEMS } from "@civicsmith/intake-sources";
