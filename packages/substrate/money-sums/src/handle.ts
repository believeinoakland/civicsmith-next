// The slot filled at startup, what this package offers `substrate/contracts`' slot, and one detector version's results.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ContractMoneyReader } from "@civicsmith/substrate-contracts";
import type { PositionReader, SlotClosed } from "@civicsmith/substrate-money";
import type * as C from "../contract.ts";
import { contractMoney, debtService } from "./contract-money.ts";
import { detectorNoticedByRead } from "./detector-results.ts";
import { accept, refuse } from "./outcome.ts";
import { SumsState } from "./state.ts";

export function registerPositionReader(sums: C.MoneySums, reader: PositionReader): Outcome<true, SlotClosed> {
  const state = SumsState.of(sums);
  if (state.served || state.position !== null) return refuse("slot_closed");
  state.position = reader;
  return accept(true);
}

export const detectorNoticedBy: typeof C.detectorNoticedBy = (sums, ctx, asked) =>
  detectorNoticedByRead(SumsState.of(sums).serve(), ctx, asked);

export function contractMoneyReader(sums: C.MoneySums): ContractMoneyReader {
  const state = SumsState.of(sums);
  return {
    money: (ctx, contract, chosen) => contractMoney(state.serve(), ctx, contract, chosen),
    debtService: (ctx, contract, chosen) => debtService(state.serve(), ctx, contract, chosen),
  };
}
