// The slots higher packages fill at startup, the reads organisations offers the packages above through its handle, and
// what it offers the slots of lower packages: money's line reader, contracts' party reader, time's governing kind and
// ties' overlap kinds.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type { PartyReader } from "@civicsmith/substrate-contracts";
import type { AsJson, EntityId } from "@civicsmith/substrate-entities";
import type { LineReader, PositionReader } from "@civicsmith/substrate-money";
import { EVENTS_CONCERNING_MAX, eventsConcerning } from "@civicsmith/substrate-time";
import type {
  Capacity,
  HolderAt,
  HypothesisTest,
  Line,
  LineKind,
  OfficeReading,
  Organisations,
  ProceedingParties,
  ProjectConcernsReader,
  RosterSource,
  SeededOffice,
  SignatoriesUnread,
  SlotClosed,
  SourceNameTaken,
  TieAttestation,
} from "../contract.ts";
import { standingLine } from "./line-acts.ts";
import { linesAt } from "./lines.ts";
import { partiesGone } from "./notes.ts";
import { lastOf, lastPlace, readAlike, readAlikeSince, readFor } from "./office-acts.ts";
import { seededOfficeFor } from "./offices.ts";
import { accept, must, refuse } from "./outcome.ts";
import { OrgState, type OrgState as State } from "./state.ts";
import { holderFor, partiesFor } from "./structure.ts";
import { attestationFor, tiesConcerningFor, tiesMarkOf } from "./ties.ts";

/** Fills a slot that takes one filler, unless organisations has served a call or the slot is filled. */
function fillOnce(state: State, filled: boolean, fill: () => void): Outcome<true, SlotClosed> {
  if (state.served || filled) return refuse("slot_closed");
  fill();
  return accept(true);
}

export function registerRosterSource(
  organisations: Organisations,
  name: string,
  source: RosterSource,
): Outcome<true, SlotClosed | SourceNameTaken> {
  const state = OrgState.of(organisations);
  if (state.served) return refuse("slot_closed");
  if (!/^[a-z0-9]+(_[a-z0-9]+)*$/.test(name) || state.slots.rosters.has(name)) return refuse("source_name_taken");
  state.slots.rosters.set(name, source);
  return accept(true);
}

export function registerHypothesisTest(organisations: Organisations, test: HypothesisTest): Outcome<true, SlotClosed> {
  const state = OrgState.of(organisations);
  return fillOnce(state, state.slots.hypothesis !== null, () => {
    state.slots.hypothesis = test;
  });
}

export function registerPositionReader(
  organisations: Organisations,
  reader: PositionReader,
): Outcome<true, SlotClosed> {
  const state = OrgState.of(organisations);
  return fillOnce(state, state.slots.position !== null, () => {
    state.slots.position = reader;
  });
}

export function registerProjectConcerns(
  organisations: Organisations,
  reader: ProjectConcernsReader,
): Outcome<true, SlotClosed> {
  const state = OrgState.of(organisations);
  return fillOnce(state, state.slots.projects !== null, () => {
    state.slots.projects = reader;
  });
}

/** Whether a line is held, standing and seen by the call; a declared tie is never found. */
// canon:8wq35e — A line holds no amount; money given is a money fact
export function lineReader(organisations: Organisations): LineReader {
  const state = OrgState.of(organisations);
  return (ctx: CallContext, line: Id<string>) => standingLine(state.serve(), ctx, line);
}

/** A code of organisations' contract, or of time's that it passes on, as the foreign code a slot answers. */
const foreign = (code: SignatoriesUnread | "entity_unknown"): ForeignCode => code as string as ForeignCode;

const RECORDED = { recorded: true, removed: [] } as const;

/** Whether any party of a contract is recorded, as the call's sight allows: true where a standing "contracts with"
 *  line to or from the contract is held, or a signing event concerning it names a signatory; false where neither is,
 *  with what the call is told went of these;
 *  time's refusal of the contract's id where it refuses the read, and `signatories_unread` where its read, of time's
 *  largest limit, was cut before any was found. Its other refusals are of arguments this reader forms, so a defect. */
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export function partyReader(organisations: Organisations): PartyReader {
  const state = OrgState.of(organisations);
  return (ctx, contract) => {
    const lines = linesAt(state.serve(), ctx, contract, ["contracts_with"], "both", false, 1);
    if (lines.lines.length > 0) return accept(RECORDED);
    const signings = eventsConcerning(state.time, ctx, contract, ["signing"], EVENTS_CONCERNING_MAX);
    if (!signings.ok && signings.code === "entity_unknown") return refuse(foreign(signings.code));
    const read = must(signings, "the read of a contract's signing events");
    const signed = read.events.some((event) =>
      event.participants.some((part) => part.role === "signatory" && part.entity !== contract),
    );
    if (signed) return accept(RECORDED);
    if (read.truncated) return refuse(foreign("signatories_unread"));
    return accept({ recorded: false, removed: partiesGone(state, ctx, contract, read.events) });
  };
}

export function lineKinds(organisations: Organisations): {
  readonly lines: Readonly<Record<Exclude<LineKind, "holds">, RelationshipKindName>>;
  readonly holds: Readonly<Record<Capacity, RelationshipKindName>>;
} {
  const names = OrgState.of(organisations).kindNames();
  return {
    lines: Object.fromEntries(names.lines) as Record<Exclude<LineKind, "holds">, RelationshipKindName>,
    holds: Object.fromEntries(names.holds) as Record<Capacity, RelationshipKindName>,
  };
}

/** The kinds an overlap shares a node through: every post held, a seat, a board or membership, a school, a stated
 *  tie. */
// canon:03dfck — The people ladder
export function overlapKinds(organisations: Organisations): readonly RelationshipKindName[] {
  const names = OrgState.of(organisations).kindNames();
  const line = (kind: Exclude<LineKind, "holds">) => names.lines.get(kind) as RelationshipKindName;
  return [
    ...names.holds.values(),
    line("seat_on"),
    line("belongs_to"),
    line("educated_at"),
    line("related_to"),
    line("associate_of"),
  ];
}

export function seededOffice(organisations: Organisations, ctx: CallContext, office: EntityId): SeededOffice | null {
  return seededOfficeFor(OrgState.of(organisations).serve(), ctx, office);
}

export const officeReadAs = (organisations: Organisations, office: EntityId): EntityId =>
  lastOf(OrgState.of(organisations).serve(), office);

export const officesReadAlike = (organisations: Organisations, office: EntityId): readonly EntityId[] =>
  readAlike(OrgState.of(organisations).serve(), office);

export const officesReadAlikeSince = (
  organisations: Organisations,
  office: EntityId,
  act: number,
): readonly EntityId[] => readAlikeSince(OrgState.of(organisations).serve(), office, act);

export const officesReadFor = (organisations: Organisations, office: EntityId): readonly EntityId[] =>
  officeReadings(organisations, office).map((one) => one.office);

export const officeReadings = (organisations: Organisations, office: EntityId): readonly OfficeReading[] =>
  readFor(OrgState.of(organisations).serve(), office);

export const lastOfficeAct = (organisations: Organisations): number => lastPlace(OrgState.of(organisations).serve());

export function holderOf(
  organisations: Organisations,
  ctx: CallContext,
  office: EntityId,
  at: AsJson<DateTime>,
): Outcome<HolderAt, "entity_refused" | "date_malformed"> {
  return holderFor(OrgState.of(organisations).serve(), ctx, office, at);
}

export function partiesForOf(
  organisations: Organisations,
  ctx: CallContext,
  proceeding: EntityId,
  at: AsJson<DateTime> | null,
): Outcome<ProceedingParties, "entity_refused" | "date_malformed"> {
  return partiesFor(OrgState.of(organisations).serve(), ctx, proceeding, at);
}

export function tiesConcerning(
  organisations: Organisations,
  ctx: CallContext,
  member: Actor,
  entities: readonly EntityId[],
): readonly Line[] {
  return tiesConcerningFor(OrgState.of(organisations).serve(), ctx, member, entities);
}

export function tieAttestation(
  organisations: Organisations,
  ctx: CallContext,
  work: Id<string>,
  member: Actor,
): TieAttestation | null {
  return attestationFor(OrgState.of(organisations).serve(), ctx, work, member);
}

export const tiesMark = (organisations: Organisations, project: Id<string>): string =>
  tiesMarkOf(OrgState.of(organisations).serve(), project);
