// Whether facts named from outside may be added, and two of them set side by side.

/** The rows of facts named from outside, each held and seen, in the order named; or the first refusal. */
export function namedRows(
  state: MoneyState,
  ctx: CallContext,
  ids: readonly string[],
  standing: boolean,
): Outcome<readonly Row[], "fact_unknown" | "fact_withdrawn", OffendingItems> {
  const rows: Row[] = [];
  for (const id of ids) {
    const row = seenRow(state, ctx, id);
    if (row === null) return refuse("fact_unknown", idText(id) === null ? {} : { items: [id as never] });
    if (standing && withdrawnOf(state, text(row.id)) !== null)
      return refuse("fact_withdrawn", { items: [text(row.id) as never] });
    rows.push(row);
  }
  return accept(rows);
}

/** Whether up to 500 facts may be summed; no total is answered. */
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
export async function summableRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<Summable, "arguments_malformed" | "facts_over" | "fact_unknown" | "fact_withdrawn"> {
  const args = parseSummable(given);
  if (!args.ok) return args;
  if (args.value.facts.length > LIST_MAX) return refuse("facts_over");
  if (args.value.facts.length === 0) return refuse("arguments_malformed");
  const rows = namedRows(state, ctx, args.value.facts, true);
  return rows.ok ? accept(summableOf(rows.value)) : rows;
}

/** Two facts set side by side. */
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
export async function reconcileRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<Reconciled, "arguments_malformed" | "fact_unknown"> {
  const args = parseReconcile(given);
  if (!args.ok) return args;
  const a = seenRow(state, ctx, args.value.a);
  const b = seenRow(state, ctx, args.value.b);
  if (a === null || b === null) return refuse("fact_unknown");
  return accept(reconciled(a, b));
}
