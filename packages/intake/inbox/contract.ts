// The contract of `intake/inbox`: what waits until a member acts on it. The doorbell, its bounds and what a person who
// is not a member leaves there; the other packages' kinds of thing that wait; every item as members see it, and what
// they do with it; the gatekeeper; and the expunging of an item.
//
// Who a source is, what they consent to and what may be told of them are `intake/sources`'s. For now this contract only
// passes items on from `intake/sources`: each is declared, explained, bound and started in that package, and this one
// keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Sources as Inbox } from "@civicsmith/intake-sources";

// ---- binding ----

export type { ActiveMember, SecretKeyMalformed, WaitingForgetter } from "@civicsmith/intake-sources";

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
