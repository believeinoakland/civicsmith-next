// The slots higher packages fill at startup, each closed once bias has served a call.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type {
  Bias,
  MeasureKind,
  MeasureKindMalformed,
  MeasureKindTaken,
  MeasureSource,
  NotAMember,
  SlotClosed,
  TeamDescription,
  TeamDescriptionReader,
  WorkOrder,
  WorkProductKind,
  WorkProductKindMalformed,
  WorkProductKindTaken,
  WorkProductSource,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { BiasState, isMember } from "./state.ts";

const LOWER_WORDS = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

export function registerTeamDescription(bias: Bias, reader: TeamDescriptionReader): Outcome<true, SlotClosed> {
  const state = BiasState.of(bias);
  if (state.served || state.description !== null) return refuse("slot_closed");
  state.description = reader;
  return accept(true);
}

export function registerWorkOrder(bias: Bias, order: WorkOrder): Outcome<true, SlotClosed> {
  const state = BiasState.of(bias);
  if (state.served || state.order !== null) return refuse("slot_closed");
  state.order = order;
  return accept(true);
}

export function registerWorkProducts(
  bias: Bias,
  kind: string,
  source: WorkProductSource,
): Outcome<WorkProductKind, WorkProductKindMalformed | WorkProductKindTaken | SlotClosed> {
  const state = BiasState.of(bias);
  if (state.served) return refuse("slot_closed");
  if (!LOWER_WORDS.test(kind)) return refuse("work_product_kind_malformed");
  if (state.products.has(kind)) return refuse("work_product_kind_taken");
  state.products.set(kind, source);
  return accept(kind as WorkProductKind);
}

export function registerMeasure(
  bias: Bias,
  kind: string,
  source: MeasureSource,
): Outcome<MeasureKind, MeasureKindMalformed | MeasureKindTaken | SlotClosed> {
  const state = BiasState.of(bias);
  if (state.served) return refuse("slot_closed");
  if (!LOWER_WORDS.test(kind)) return refuse("measure_kind_malformed");
  if (state.measures.has(kind)) return refuse("measure_kind_taken");
  state.measures.set(kind, source);
  return accept(kind as MeasureKind);
}

// canon:r225dx — The team's self-description may open a new bias set but proposes no statement
export async function openingRun(
  state: BiasState,
  ctx: CallContext,
): Promise<Outcome<{ readonly description: TeamDescription | null }, NotAMember, OffendingItems>> {
  if (!isMember(ctx)) return refuse("not_a_member");
  return accept({ description: state.description?.() ?? null });
}
