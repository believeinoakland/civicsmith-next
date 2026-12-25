// The slot filled at startup, what this package offers `substrate/contracts`' slot, and one detector version's results.

export function registerPositionReader(money: Money, reader: PositionReader): Outcome<true, SlotClosed> {
  const state = MoneyState.of(money);
  return fillOnce(state, state.slots.position !== null, () => {
    state.slots.position = reader;
  });
}

export const detectorNoticedBy: typeof C.detectorNoticedBy = (money, ctx, asked) =>
  detectorNoticedByRead(MoneyState.of(money).serve(), ctx, asked);

export function contractMoneyReader(money: Money): ContractMoneyReader {
  const state = MoneyState.of(money);
  return {
    money: (ctx, contract) => contractMoney(state.serve(), ctx, contract),
    debtService: (ctx, contract) => debtService(state.serve(), ctx, contract),
  };
}
