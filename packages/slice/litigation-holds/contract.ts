// The contract of `slice/litigation-holds`: litigation holds, and pressure on the team wherever it came. Which holds
// stand, on what and why; what each keeps from a purge, an expunging and an edition; the notices recorded as sent; what
// was said of a legal threat; who is told when something was removed under a hold; and the pressure recorded outside
// any action.
//
// Each item is `slice/action`'s, declared there with its promise, and passed on from here under the name it is to have,
// until this contract has its own text. So the handle is the one that `startActions` returns.

/** What `slice/action` declares of litigation holds, of pressure and of what was removed under a hold, each as it is
 *  there. `LitigationHolds` is its handle `Actions`, and `releaseLitigationHold` its op `releaseHold`. */
export type {
  Actions as LitigationHolds,
  BundleActionSource,
  beforeReleasing,
  CaseReader,
  HOLD_ID,
  HoldFromAsked,
  HoldOn,
  HoldOnAsked,
  HoldReleased,
  HoldToldCode,
  HoldUnsaidCode,
  holdCheck,
  KeptByHold,
  LitigationHold,
  LitigationHoldId,
  LitigationHoldUnknown,
  litigationHolds,
  NoHoldToDecline,
  PRESSURE_ID,
  PressureAt,
  PressureId,
  PressureListed,
  PressureUnknown,
  placeHold,
  pressures,
  publicationHeld,
  RemovedUnderHold,
  RemovedUnderHoldSource,
  recordHoldNotice,
  recordPressure,
  registerBundleAction,
  registerRemovedUnderHold,
  releaseHold as releaseLitigationHold,
  SourceTaken,
  sayNoHoldNeeded,
} from "@civicsmith/slice-action";
