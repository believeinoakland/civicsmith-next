// The contract of `substrate/interest-checks`: conditions set out as data over the lines, events and money facts the
// record already holds, run by the machine on its own, which may raise a question about an interest. It holds the
// checks and their versions, whether each is switched on for a project, the false-alarm rate each was measured at, what
// they noticed and whom they counted. What a check raises reaches members only as "Noticed", a hypothesis and never a
// verdict on a person, and is held here, never on the person. Nothing is fetched. A line is read from `substrate/organisations`, an event from `substrate/time`, a money fact from
// `substrate/money`, each as the call asked for may see it; a member's declared tie and the link from a source to a
// person never reach a check, a count or a refusal here. Team-wide, in the meaning scope; the switches are rows keyed
// by project.

import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExportClass,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type { Entities, Page, PositionMalformed } from "@civicsmith/substrate-entities";
import type { ContributeReader, Money, MoneyKind, PositionReader } from "@civicsmith/substrate-money";
import type {
  ArgumentsMalformed,
  HypothesesUnreadable,
  HypothesisCited,
  LineKind,
  NotAMember,
  NotAnAdministrator,
  Organisations,
  Sector,
  TextMalformed,
  VocabularyUnknown,
} from "@civicsmith/substrate-organisations";
import type { Role, Time } from "@civicsmith/substrate-time";
import { checkNoticedBy as checkNoticedByImpl } from "./src/checks.ts";
import {
  CHECK_EXPORT_CLASSES as CHECK_EXPORT_CLASSESImpl,
  CHECK_ID as CHECK_IDImpl,
  checkResults as checkResultsImpl,
  defineCheck as defineCheckImpl,
  INTEREST_CHECKS_PACKAGE as INTEREST_CHECKS_PACKAGEImpl,
  interestChecks as interestChecksImpl,
  recordCheckGate as recordCheckGateImpl,
  switchCheck as switchCheckImpl,
} from "./src/declare.ts";
import { INTEREST_CHECKS_READINGS as INTEREST_CHECKS_READINGSImpl } from "./src/readings.ts";
import {
  registerPositionReader as registerPositionReaderImpl,
  startInterestChecks as startInterestChecksImpl,
} from "./src/start.ts";

// ---- ids ----

/** An interest check's id kind: prefix `CHK`, sequential: every check is answered to every caller, so a counter tells
 *  nothing hidden. */
export const CHECK_ID: IdKind<"CHK"> = CHECK_IDImpl;

/** An interest check's id. */
export type CheckId = Id<"CHK">;

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its one id kind and
 *  its dependencies. */
export const INTEREST_CHECKS_PACKAGE: PackageDeclaration<MeaningScope> = INTEREST_CHECKS_PACKAGEImpl;

/** What this package's rows name, for an export, stated for each table: each check's versions, as its history; and no
 *  file or text. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const INTEREST_CHECKS_READINGS: OwnerReadings = INTEREST_CHECKS_READINGSImpl;

/** The kinds of record this package holds, each with its export class: checks with their switches and gates, and
 *  their results with whom they counted, to administrators alone. Read by the slice that exports or shares a pack. */
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
export const CHECK_EXPORT_CLASSES: Readonly<Record<"interest_check" | "check_result", ExportClass>> =
  CHECK_EXPORT_CLASSESImpl;

/** This package's handle: given by the composition root to the packages that depend on it, and through which the slot
 *  below is filled. */
export type InterestChecks = Branded<object, "InterestChecks">;

/** What this package is given at startup: its store handle; its holds on ops, the record and the scheduler; the
 *  handles of entities, time, money and organisations; the contribute reader; and the clock. */
export type InterestChecksStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly organisations: Organisations;
  readonly contribute: ContributeReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers the consumer `interest-checks` with `kernel/scheduler` (it evaluates
 *  the checks over what the record already holds, fetching nothing, and holds their results, idempotently), a pass
 *  that reads all that the record holds of whomever a check leads to, however much, so that what a call may not see
 *  never leaves unchecked what it may; that works within its budget at a firing and resumes where it stopped at the
 *  next, however far through one person; and that is due again at once when lines or sectors changed since the last
 *  began, and at intervals besides, since events and money facts say nothing here of a change; provides every op below; and returns the handle, or refuses. Called once, at startup, after
 *  `substrate/organisations`' `startOrganisations`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const startInterestChecks: (
  start: InterestChecksStart,
) => Outcome<
  InterestChecks,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startInterestChecksImpl;

/** The slot was filled after this package served its first call, or was filled twice; registration is closed. */
export type SlotClosed = "slot_closed";

/** Takes the handle and the reader of the caller's position in a project, and registers it; there is one. Filled once
 *  at startup by the composition root with `kernel/authority`'s `positionReader`. A joined participant is one whose
 *  position is `joined` or `owner`, never one who only sees the project; until the reader is filled, no one switches
 *  a check. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
// canon:9vkpjy — Every act on a project checks the actor's own position
export const registerPositionReader: (checks: InterestChecks, reader: PositionReader) => Outcome<true, SlotClosed> =
  registerPositionReaderImpl;

// ---- interest checks ----

/** One end of an interest check's condition: a line kind (with the counterparty's sector, or `null`), a role in an
 *  event, or a money kind and side. Each has counterparties, which the two ends are joined by: the line's other end;
 *  the other entities taking part in the event or that it concerns; the money's other party. An event put off with no
 *  new day known, or canceled (`substrate/time`'s `dateGiven`), is before and after nothing. */
export type CheckEnd =
  | { readonly line: LineKind; readonly sector: Sector | null }
  | { readonly eventRole: Role }
  | { readonly money: MoneyKind; readonly side: "payer" | "payee" };

/** An interest check's condition, as data: its two ends; the line kinds joining the second end to the first (or
 *  `null`); whether the second must follow the first, and within how many days, counted on local days (or `null`); and
 *  how many hops through "related to" and "associate of" it reaches, at most two. */
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
export type CheckCondition = {
  readonly from: CheckEnd;
  readonly to: CheckEnd;
  readonly join: readonly LineKind[] | null;
  readonly order: { readonly after: boolean; readonly withinDays: number | null } | null;
  readonly hops: 0 | 1 | 2;
};

/** An interest check's version: its id and version, name, condition and denominator, whether the machine ships it,
 *  who defined it and when, and its gate, the false-alarm rate measured on a named known set, or `null` while
 *  unmeasured. */
// canon:k5rxdp — Interest check
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
export type InterestCheck = {
  readonly id: CheckId;
  readonly version: number;
  readonly name: string;
  readonly condition: CheckCondition;
  readonly denominator: string;
  readonly shipped: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly gate: { readonly goldSet: string; readonly falseAlarmRate: number; readonly by: Actor } | null;
};

/** What a check raised, reaching members as "Noticed", the machine's, as a hypothesis: the check and version, the
 *  cited derivation (the lines, events and money facts it matched), the denominator as its check states it, and how
 *  many people the last completed run counted in it by a fact the call may see (`null` before a run has counted that
 *  version). `found` is when a run first raised it from these lines, events and money facts by what the call may see,
 *  what the events say and the sectors read included, and stays while each run since does: that a run raised it
 *  earlier by something the call may not see is never told, by `found` or by an order made of it. One from others, and
 *  one that comes back after a run that did not raise it, is found anew. Until a run has read what the call sees of
 *  it, it is the present; and since it can't be told which attestation says whom an event concerns, once others that
 *  the call is told of were merged into it, it is the latest that it may be by those that the call sees, for every
 *  reader alike. Shown only where the call may see every input, and an event's saying what it was matched by. One
 *  match that several lines, or several chains of them, lead to is told once, by the first that the call sees, the
 *  shortest before the others and then in the order recorded. Held in the checks' own table, never on the person;
 *  never a fact, and never a "conflict".
 *
 *  What was read in a file of a letter that has given way since to a copy without a passage counts no more from that
 *  moment, the act that set a sector among it. `removed` names the letter, or a document since gone, and the day, where something read there went
 *  from what the result rests on: from the lines at whom its records join, from a sector later than the one that
 *  governs now, or from an event it was matched by. So it may be noticed by what is left. It is told as
 *  `substrate/organisations` and `substrate/time` tell it of these: on a line and a sector, of what went as
 *  confidential, only to whoever could see the document removed too. It is made for the call at each read and never held,
 *  moves neither `found` nor an order, and is empty for anybody else and wherever nothing went. A result that nothing
 *  raises any more is not told of. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:h98657 — A check's results go to their own table, never stored on the person
// canon:m3nb22 — A count is a disclosure
export type CheckNoticed = {
  readonly check: CheckId;
  readonly version: number;
  readonly derivation: readonly Id<string>[];
  readonly denominator: string;
  readonly counted: number | null;
  readonly found: Instant;
  readonly removed: readonly RemovedNote[];
};

/** No check has that id, or that version. */
export type CheckUnknown = "check_unknown";

/** The condition reaches more than two hops, or hops through a kind other than "related to" and "associate of". */
export type ConditionRefused = "condition_refused";

/** The caller has not joined the project, or does not hold contribute. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type NotAContributor = "not_a_contributor";

/** The position reader is not registered yet, so no one can be shown to have joined. */
export type PositionsUnreadable = "positions_unreadable";

/** The rate is not a share from 0 to 1, or the known set is not named. */
export type GateMalformed = "gate_malformed";

/** Takes a check's id (or `null` for a new one), a name, a condition and a denominator, and defines the check, or its
 *  next version, as the caller's act. The caller gives their reason, which is kept with the version. A new version is
 *  shown once its own gate is recorded, so no act takes it back. It is refused where anything given is a hypothesis's
 *  id, by `substrate/time`'s `noHypothesisCited`, and always until that test is filled. Rung: reasoned. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
// canon:7a88x9 — A member may add checks, switch any off per project, and decides which "Noticed" items to pursue
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
export const defineCheck: Op<
  {
    readonly check: string | null;
    readonly name: string;
    readonly condition: unknown;
    readonly denominator: string;
    readonly reason: string;
  },
  { readonly check: CheckId; readonly version: number },
  | ArgumentsMalformed
  | NotAMember
  | TextMalformed
  | CheckUnknown
  | VocabularyUnknown
  | ConditionRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = defineCheckImpl;

/** Takes a check, a project and on or off, and switches the check for that project, as the caller's act, kept as a row
 *  keyed by the project; the latest act governs, and with no act a check is on. Admitted to a joined participant
 *  holding contribute, by the caller's own position in the project and never by their sight of it. Rung: reversible, by
 *  switching it again. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
// canon:7a88x9 — A member may add checks, switch any off per project, and decides which "Noticed" items to pursue
export const switchCheck: Op<
  { readonly check: string; readonly project: string; readonly on: boolean },
  { readonly check: CheckId; readonly project: Id<string>; readonly on: boolean },
  ArgumentsMalformed | CheckUnknown | NotAContributor | PositionsUnreadable,
  "authored"
> = switchCheckImpl;

/** Takes a check's version, a named known set and the false-alarm rate measured on it, and records the version's
 *  gate, as an administrator's act; a later measurement governs, the earlier kept. It carries no rung, on the ground of
 *  an observation. */
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
export const recordCheckGate: Op<
  { readonly check: string; readonly version: number; readonly goldSet: string; readonly falseAlarmRate: number },
  { readonly check: CheckId; readonly version: number },
  ArgumentsMalformed | NotAnAdministrator | CheckUnknown | GateMalformed,
  "authored"
> = recordCheckGateImpl;

/** Takes nothing, and answers every check's current version. */
export const interestChecks: Op<Record<never, never>, readonly InterestCheck[], never, "look"> = interestChecksImpl;

/** Takes a project, a position and a limit (at most 500), and answers a page of what the checks switched on for it
 *  noticed: only from a version whose gate is recorded, only where the call may see every input cited and each sector
 *  asked is the one that governs by the acts it sees, never from members' declared ties or source links. The position
 *  is the last result's key: it tells what that result does, counts nothing withheld, and names nothing the call may
 *  not see, as what else its events were found to say. */
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
export const checkResults: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  Page<CheckNoticed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = checkResultsImpl;

/** Takes the handle, the call's context, a project, one check at one version, a position and a limit (at most 500),
 *  and answers a page of what that version noticed, exactly those that `checkResults` answers the call for the
 *  project, the latest `found` first, as the call is told it, and, of those found at one instant, in the order of
 *  their keys. The position tells nothing of those withheld; one naming a result not shown to the call, or no longer
 *  raised, is refused as one never made. Read by `slice/understanding`, for all that one finding gathers. */
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
// canon:m3nb22 — A count is a disclosure
export const checkNoticedBy: (
  checks: InterestChecks,
  ctx: CallContext,
  asked: {
    readonly project: Id<string>;
    readonly check: CheckId;
    readonly version: number;
    readonly after: string | null;
    readonly limit: number;
  },
) => Outcome<Page<CheckNoticed>, ArgumentsMalformed | CheckUnknown | PositionMalformed> = checkNoticedByImpl;
