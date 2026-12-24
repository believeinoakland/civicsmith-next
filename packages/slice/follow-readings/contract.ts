// The contract of `slice/follow-readings`: reading what is followed. What a follow may be about, and how often it is
// read; whether it is being read, and why not; each reading, its looks and what they found; the versions a source
// served, and how two differ; rows left out, and what a portal lists; and the turns by which stated interests are read.
//
// Who follows what, in which project and until when, is `slice/following`'s, and what a plan or a member does with a
// watch is `slice/watches`'. For now this contract only passes items on from `slice/following`: each is declared,
// explained, bound and started in that package, and this one keeps and starts nothing. Whoever needs one of these items
// takes it from here.

// ---- the handle ----

export type { Following as FollowReadings } from "@civicsmith/slice-following";

// ---- ids, and what runs by itself ----

export type {
  FollowedId,
  FollowId,
  FollowingConsumer,
  PolicyWatchId,
  RegistrationRefused,
} from "@civicsmith/slice-following";

// ---- shared by the ops ----

export type { FollowingPage, FollowUnknown } from "@civicsmith/slice-following";

// ---- what may be followed ----

export type {
  BodyUnread,
  FollowAccess,
  FollowCadence,
  FollowPeriod,
  FollowSettings,
  FollowSubject,
  IdentifierIs,
  RegisterAbout,
} from "@civicsmith/slice-following";
export { FOLLOW_LIMITS } from "@civicsmith/slice-following";

// ---- whether a follow is being read ----

export type { BodyProgress, FollowRunning, NotRead } from "@civicsmith/slice-following";

// ---- what a reading found ----

export type {
  ActRequired,
  DocumentLimited,
  FollowJudged,
  FollowLook,
  FollowReading,
  FollowReadingId,
  FollowWrote,
  HandedOn,
  LeftOut,
  NotAReading,
  NotLater,
  NotOfThatKind,
  NotOneDocument,
  PolicyOver,
  PortalEntry,
  ReadingUnknown,
  RowChanged,
  RowCounts,
  RowLeftOut,
  RowsUnread,
  VersionsUnknown,
} from "@civicsmith/slice-following";
export {
  compareVersions,
  followLooks,
  followReadings,
  giveReading,
  portalEntries,
  readFollowNow,
  rowsLeftOut,
} from "@civicsmith/slice-following";

// ---- the turns of stated interests, and the order of what is due ----

export type {
  FollowOrder,
  InterestNotRead,
  InterestRead,
  InterestSource,
  InterestTurn,
  InterestTurns,
  SlotFilled,
  StatedInterest,
} from "@civicsmith/slice-following";
export { interestTurns, registerFollowOrder, registerInterestSource } from "@civicsmith/slice-following";

// ---- for the packages below and above ----

export { followsResting, publisherRoutes, watchedReader } from "@civicsmith/slice-following";
