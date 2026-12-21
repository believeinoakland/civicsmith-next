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
import type { LineReader } from "@civicsmith/substrate-money";
import { eventsConcerning } from "@civicsmith/substrate-time";
import type {
  BindingReader,
  Capacity,
  ClaimKind,
  HolderAt,
  HypothesisTest,
  Line,
  LineKind,
  Organisations,
  ProceedingParties,
  ProjectConcernsReader,
  RosterSource,
  SeededOffice,
  SlotClosed,
  SourceNameTaken,
  SourceReader,
  TieAttestation,
} from "../contract.ts";
import { standingLine } from "./line-acts.ts";
import { linesAt } from "./lines.ts";
import { seededOfficeFor } from "./offices.ts";
import { accept, refuse } from "./outcome.ts";
import { OrgState, type OrgState as State } from "./state.ts";
import { holderFor, partiesFor } from "./structure.ts";
import { attestationFor, tiesConcerningFor } from "./ties.ts";

/** Fills a slot that takes one filler, unless organisations has served a call or the slot is filled. */
function fillOnce(state: State, filled: boolean, fill: () => void): Outcome<true, SlotClosed> {
  if (state.served || filled) return refuse("slot_closed");
  fill();
  return accept(true);
}

export function registerBindingReader(organisations: Organisations, reader: BindingReader): Outcome<true, SlotClosed> {
  const state = OrgState.of(organisations);
  return fillOnce(state, state.slots.bindings !== null, () => {
    state.slots.bindings = reader;
  });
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

export function registerSourceReader(organisations: Organisations, reader: SourceReader): Outcome<true, SlotClosed> {
  const state = OrgState.of(organisations);
  return fillOnce(state, state.slots.sources !== null, () => {
    state.slots.sources = reader;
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

/** The code the party reader answers where neither a "contracts with" line nor a signatory is found and the signing
 *  events concerning the contract were more than one read holds, so whether a signatory is recorded is not read. */
export const SIGNATORIES_UNREAD = "signatories_unread" as ForeignCode;

/** The most signing events one party read looks through: time's page bound. */
const SIGNINGS_READ = 500;

/** Whether any party of a contract is recorded, as the call's sight allows: true where a standing "contracts with"
 *  line to or from the contract is held, or a signing event concerning it names a signatory; false where neither is;
 *  time's refusal where it refuses the read, and `signatories_unread` where its read was cut before any was found. */
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export function partyReader(organisations: Organisations): PartyReader {
  const state = OrgState.of(organisations);
  return (ctx, contract) => {
    const lines = linesAt(state.serve(), ctx, contract, ["contracts_with"], "both", false, 1);
    if (lines.lines.length > 0) return accept(true);
    const signings = eventsConcerning(state.time, ctx, contract, ["signing"], SIGNINGS_READ);
    if (!signings.ok) return refuse(signings.code as ForeignCode);
    const signed = signings.value.events.some((event) =>
      event.participants.some((part) => part.role === "signatory" && part.entity !== contract),
    );
    if (signed) return accept(true);
    return signings.value.truncated ? refuse(SIGNATORIES_UNREAD) : accept(false);
  };
}

export function lineKinds(organisations: Organisations): {
  readonly lines: Readonly<Record<Exclude<LineKind, "holds">, RelationshipKindName>>;
  readonly holds: Readonly<Record<Capacity, RelationshipKindName>>;
  readonly identity: Readonly<Record<ClaimKind, RelationshipKindName>>;
} {
  const names = OrgState.of(organisations).kindNames();
  return {
    lines: Object.fromEntries(names.lines) as Record<Exclude<LineKind, "holds">, RelationshipKindName>,
    holds: Object.fromEntries(names.holds) as Record<Capacity, RelationshipKindName>,
    identity: Object.fromEntries(names.identity) as Record<ClaimKind, RelationshipKindName>,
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
