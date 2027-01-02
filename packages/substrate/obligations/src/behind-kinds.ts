// Each kind of thing that can stand behind how a duty stood, by the types of the packages that own it, and who must see
// one to be told (`standsOn`). `forceBehind`, `standsOnRead`, `linesPassed` and `bindingBehind` name them by hand; a kind
// that one of those packages adds, or takes away, doesn't compile here till somebody has said who must see it.
//
// No type tells of these, so whoever adds one looks at the list themself:
// - a new rule of `substrate/norms` or `substrate/norm-binding` by which something of a known kind is passed over;
// - a new rule of `substrate/organisations` or `substrate/calendar` for which line counts (`linesPassed`);
// - what a trigger source, or a source of evidence, leaves out without telling it;
// - two things passed over that change the answer only together.
import type { BindingTurnsOn } from "@civicsmith/substrate-norm-binding";
import type {
  InForceReason,
  Norm,
  Override,
  OverrideHeld,
  PeriodBound,
  TemporalRole,
  Undoing,
  VersionBasis,
  VersionInForce,
} from "@civicsmith/substrate-norms";
import type { DueBasis, MeasuredEvidence, SourceKind, TriggerCondition, TriggerKind } from "../contract.ts";

/** The names of each member of a union, not only those that all have. */
type Each<T> = T extends unknown ? Extract<keyof T, string> : never;

/** What of a norm says nothing of when it was in force or for whom. One that `substrate/norms` adds is none of these. */
type Aside =
  | ("citation" | "source" | "declaredBy" | "at" | "reason" | "proposal" | "inquiry" | "notPublic" | "detail")
  | ("passages" | "placeUndetermined" | "removed" | "targetInText");

export type StandsBehind =
  | `source ${SourceKind}`
  | `norm ${Exclude<keyof Norm, Aside>}`
  | `bound ${Exclude<Each<PeriodBound>, "stated" | "removed">}`
  | `basis ${Each<VersionBasis>}`
  | `reason ${Each<InForceReason>}`
  | `act ${TemporalRole}`
  | `override ${keyof OverrideHeld}`
  | `until ${Each<Override["until"]>}`
  | `undoing ${keyof Undoing}`
  | `version ${keyof VersionInForce}`
  | `binding ${keyof BindingTurnsOn}`
  | `trigger ${TriggerKind}`
  | `due ${DueBasis["basis"]}`
  | `condition ${keyof TriggerCondition}`
  | `match ${"event" | "exception" | "payment"}`
  | `evidence ${keyof MeasuredEvidence}`;

/** Who must see it to be told: everybody (`all`); everybody where it decided, and where it was passed over those who see the
 *  thing that it dates (`both`, `SeenWith`); or nobody, since it tells of no paper, or of one named by another kind
 *  (`nothing`). */
type MustSee = "all" | "both" | "nothing";

// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const MUST_SEE = {
  // `forceBehind`; a clause by its contract's papers (`answerFrom`); the others by the obligation's own passages.
  ...({ "source norm": "both", "source court": "both", "source clause": "all" } as const),
  ...({ "source recommendation": "nothing", "source practice": "nothing", "source dependency": "nothing" } as const),
  // `takeNorm` of one that decides, `takeShutOut` of another version; a copy by `answerFrom`, an issuer by the binding. That
  // one corrects another is told with that one.
  ...({ "norm id": "both", "norm period": "both", "norm basis": "both", "norm instrument": "both" } as const),
  ...({ "norm supersedes": "both", "norm supersededBy": "both", "norm held": "both" } as const),
  ...({ "norm copy": "all", "norm issuer": "all", "norm kind": "nothing", "norm corrects": "nothing" } as const),
  // `boundsOf`; one lost to the call leaves a doubt that everybody is told of (`takeLost`).
  ...({ "bound date": "both", "bound cites": "both", "bound event": "both", "bound withdrawn": "all" } as const),
  ...({ "basis captures": "both", "basis enactment": "all" } as const),
  // What a reason names is in the answer itself; the last day before it that is known is cut off (`unlessLater`).
  ...({ "reason covered": "both", "reason excludedBy": "both", "reason boundBy": "both" } as const),
  ...({ "reason knownThrough": "all", "reason overriddenBy": "all", "reason boundNotStated": "all" } as const),
  ...({ "reason eventUndated": "all", "reason movedBy": "all", "reason partChanged": "all" } as const),
  ...({ "reason takenBackBy": "all", "reason versionsCover": "all", "reason noVersionDecides": "all" } as const),
  ...({ "reason provisionWithdrawn": "all", "reason textNotHeld": "all", "reason pastCurrentThrough": "all" } as const),
  "reason lastKnown": "nothing",
  // `takeAct`, and `takeDayOf` where only its day counts.
  ...({ "act amends": "both", "act repeals": "both", "act renumbers": "both", "act recodifies": "both" } as const),
  // The overrides of each norm; `takeBeside` of a revision that came to nothing, or that ended one.
  ...({ "override override": "all", "override own": "all", "override ends": "both" } as const),
  ...({ "until event": "all", "until revision": "both", "until withdrawn": "all" } as const),
  // `takeUndoing`. The others are of a version that is named anyway.
  ...({ "undoing event": "both", "undoing documents": "both", "undoing next": "all", "undoing until": "all" } as const),
  ...({ "undoing link": "all", "undoing isCanceled": "all", "undoing relation": "nothing" } as const),
  ...({ "undoing from": "nothing", "undoing after": "nothing" } as const),
  ...({ "version answer": "both", "version knownThrough": "all", "version laterVersions": "all" } as const),
  "version ended": "nothing",
  // `bindingBehind`; its days are never kept or shown.
  ...({ "binding norm": "all", "binding facts": "all", "binding lines": "all", "binding laws": "all" } as const),
  ...({ "binding provisions": "all", "binding events": "all", "binding reversals": "all" } as const),
  "binding days": "nothing",
  // `triggerFrom`; a day or a recurrence stands in the obligation itself.
  ...({ "trigger event": "all", "trigger source": "all", "trigger date": "nothing" } as const),
  "trigger recurrence": "nothing",
  // The lines by which the calendar of an office is found, and those passed over (`takeLines`).
  ...({
    "due rule": "both",
    "due commitment": "nothing",
    "due window": "nothing",
    "due dependency": "nothing",
  } as const),
  // Every amount by which an event lies to its limits (`liesOf`): none is passed over by its day.
  ...({ "condition from": "all", "condition upTo": "all", "condition of": "all" } as const),
  // `takePayment`, for a payment with who could read its figures then (`paymentKey`); an exception stands with the duty.
  ...({ "match event": "all", "match payment": "all", "match exception": "nothing" } as const),
  // One that counted; one left out as stale, by whoever sees what makes it so (`staleKey`).
  ...({ "evidence calculation": "both", "evidence stalings": "both", "evidence withdrawn": "all" } as const),
  ...({ "evidence withheld": "all", "evidence when": "nothing", "evidence grade": "nothing" } as const),
  ...({ "evidence current": "nothing", "evidence meets": "nothing" } as const),
} as const satisfies Readonly<Record<StandsBehind, MustSee>>;
