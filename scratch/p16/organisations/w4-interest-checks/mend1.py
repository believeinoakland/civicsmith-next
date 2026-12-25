import re
R='/home/user/w4-interest-checks/'
def sub(p,pairs):
    s=open(R+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+p,'w').write(s)
# organisations
doc_old='''/** Takes the handle, the call's context, an entity, line kinds, the direction (from it, to it, or both) and a limit
 *  (1 to 1,000), and answers the entity's standing lines of those kinds that the call may see; none for an entity no
 *  line names. Never a member's declared tie. For the packages above that read in the middle of their own work, where
 *  an op can't be waited for, a scheduled run's among them. */
'''
doc_new='''/** Takes the handle, the call's context, an entity, line kinds, the direction (from it, to it, or both), the id of the
 *  line to read after (or `null` for the start; one that the call may not see is refused as one never made) and a limit
 *  (1 to 1,000), and answers the entity's standing lines of those kinds that the call may see; none for an entity no
 *  line names. Never a member's declared tie. For the packages above that read in the middle of their own work, where
 *  an op can't be waited for, a scheduled run's among them. */
'''
sub('packages/substrate/organisations/contract.ts',[(doc_old,doc_new),
('''  direction: "from" | "to" | "both",
  limit: number,
) => Outcome<LinesConcerning, ArgumentsMalformed> = linesConcerningImpl;''','''  direction: "from" | "to" | "both",
  after: string | null,
  limit: number,
) => Outcome<LinesConcerning, ArgumentsMalformed | PositionMalformed> = linesConcerningImpl;''')])
sub('docs/engineering/slices/splits/contracts/substrate-organisations.ts',[(doc_old,doc_new),
('''  direction: "from" | "to" | "both",
  limit: number,
) => Outcome<LinesConcerning, ArgumentsMalformed>;''','''  direction: "from" | "to" | "both",
  after: string | null,
  limit: number,
) => Outcome<LinesConcerning, ArgumentsMalformed | PositionMalformed>;''')])
sub('packages/substrate/organisations/src/above.ts',[
('''  direction: "from" | "to" | "both",
  limit: number,
): Outcome<LinesConcerning, "arguments_malformed"> {
  const state = OrgState.of(organisations).serve();
  if (!isLimit(limit)) return refuse("arguments_malformed");
  const { lines, more } = linesAt(state, ctx, entity, kinds, direction, false, limit);
''','''  direction: "from" | "to" | "both",
  after: string | null,
  limit: number,
): Outcome<LinesConcerning, "arguments_malformed" | "position_malformed"> {
  const state = OrgState.of(organisations).serve();
  if (!isLimit(limit)) return refuse("arguments_malformed");
  const [last] = after === null ? [] : state.rows(sql`SELECT * FROM ${LINE} WHERE id = ${after}`);
  if (after !== null && (last === undefined || lineView(state, ctx, last, "no ties") === null))
    return refuse("position_malformed");
  const { lines, more } = linesAt(state, ctx, entity, kinds, direction, false, limit, Number(last?.seq ?? 0));
''')])
sub('packages/substrate/organisations/test/workers/above.cases.ts',[
('["holds"], "to", 1));','["holds"], "to", null, 1));'),
('["holds"], "both", 2));','["holds"], "both", null, 2));'),
('''      refusedWith(linesConcerning(w.organisations, bo, town, ["holds"], "to", 0), "arguments_malformed");
''','''      const rest = value(linesConcerning(w.organisations, ann, town, ["holds"], "to", first, 1));
      assert.deepEqual([rest.lines.map(({ id }) => id), rest.more], [[second], true]);
      refusedWith(linesConcerning(w.organisations, bo, town, ["holds"], "to", hidden, 1), "position_malformed");
      refusedWith(linesConcerning(w.organisations, bo, town, ["holds"], "to", null, 0), "arguments_malformed");
'''),
('      await line(w, kim, town, { basis });\n','      const hidden = await line(w, kim, town, { basis });\n'),
])
sub('packages/substrate/organisations/src/lines.ts',[
('''  const rows =
    direction === "from"
      ? state.rows(sql`SELECT * FROM ${LINE} WHERE from_entity = ${entity} AND seq > ${afterSeq} ORDER BY seq`)
      : direction === "to"
        ? state.rows(sql`SELECT * FROM ${LINE} WHERE to_entity = ${entity} AND seq > ${afterSeq} ORDER BY seq`)
        : state.rows(
            sql`SELECT * FROM ${LINE} WHERE (from_entity = ${entity} OR to_entity = ${entity}) AND seq > ${afterSeq} ORDER BY seq`,
          );
  const out: (Line & { readonly seq: number })[] = [];
  for (const row of rows) {
    if (!(kinds as readonly string[]).includes(text(row.kind))) continue;
    const line = lineView(state, ctx, row, "no ties");
    if (line === null || (!withdrawn && line.withdrawn !== null)) continue;
    if (out.length === limit) return { lines: out, more: true };
    out.push({ ...line, seq: Number(row.seq) });
  }
  return { lines: out, more: false };
''','''  const out: (Line & { readonly seq: number })[] = [];
  let last = afterSeq;
  for (;;) {
    const rows =
      direction === "from"
        ? state.rows(
            sql`SELECT * FROM ${LINE} WHERE from_entity = ${entity} AND seq > ${last} ORDER BY seq LIMIT ${ROWS_BATCH}`,
          )
        : direction === "to"
          ? state.rows(
              sql`SELECT * FROM ${LINE} WHERE to_entity = ${entity} AND seq > ${last} ORDER BY seq LIMIT ${ROWS_BATCH}`,
            )
          : state.rows(
              sql`SELECT * FROM ${LINE} WHERE (from_entity = ${entity} OR to_entity = ${entity}) AND seq > ${last} ORDER BY seq LIMIT ${ROWS_BATCH}`,
            );
    for (const row of rows) {
      last = Number(row.seq);
      if (!(kinds as readonly string[]).includes(text(row.kind))) continue;
      const line = lineView(state, ctx, row, "no ties");
      if (line === null || (!withdrawn && line.withdrawn !== null)) continue;
      if (out.length === limit) return { lines: out, more: true };
      out.push({ ...line, seq: last });
    }
    if (rows.length < ROWS_BATCH) return { lines: out, more: false };
  }
'''),
('''/** The lines at an entity of the kinds given (never a declared tie), standing''','''/** How many rows of an entity's lines are read from storage at a time, so that a page reads little past its end. */
const ROWS_BATCH = 1000;

/** The lines at an entity of the kinds given (never a declared tie), standing'''),
])
# money
sub('packages/substrate/money/contract.ts',[
(''' *  period is undetermined is refused as malformed) and a limit, and answers the standing facts naming it there,
 *  oldest period first, a fact whose period is undetermined listed under every period, last, with whether more were
 *  held. Read by `substrate/interest-checks`' run and by the person's page. */''',''' *  period is undetermined is refused as malformed), a limit and, for what follows a read cut at it, the fact to read
 *  after (one that the read does not list is refused as malformed), and answers the standing facts naming it there,
 *  oldest period first, a fact whose period is undetermined listed under every period, last, with whether more were
 *  held. Read by `substrate/interest-checks`' run and by the person's page. */'''),
])
s=open(R+'packages/substrate/money/contract.ts').read()
i=s.index('export const factsOfParty'); j=s.index('  limit: number,\n',i)+len('  limit: number,\n')
s=s[:j]+'  after?: MoneyFactId | null,\n'+s[j:]
open(R+'packages/substrate/money/contract.ts','w').write(s)
s=open(R+'packages/substrate/money/src/handle.ts').read()
i=s.index('export function factsOfParty'); j=s.index('  limit: number,\n',i)+len('  limit: number,\n')
s=s[:j]+'  after: MoneyFactId | null = null,\n'+s[j:]
s=s.replace('ctx, entity, side, period, limit);','ctx, entity, side, period, limit, after);')
open(R+'packages/substrate/money/src/handle.ts','w').write(s)
sub('packages/substrate/money/src/reads.ts',[
('''/** The standing facts naming an entity on a side, oldest period first, for the packages above. */''','''/** The standing facts naming an entity on a side, oldest period first, after the one named, for the packages above. */'''),
('''  period: AccountingPeriod | null,
  limit: number,
): Outcome<{ readonly facts: readonly MoneyFact[]; readonly more: boolean }''','''  period: AccountingPeriod | null,
  limit: number,
  after: MoneyFactId | null,
): Outcome<{ readonly facts: readonly MoneyFact[]; readonly more: boolean }'''),
('''  return accept({ facts: rows.slice(0, bound).map((row) => factView(state, ctx, row)), more: rows.length > bound });''','''  const from = after === null ? 0 : rows.findIndex((row) => text(row.id) === after) + 1;
  if (after !== null && from === 0) return refuse("arguments_malformed");
  const page = rows.slice(from, from + bound);
  return accept({ facts: page.map((row) => factView(state, ctx, row)), more: rows.length > from + bound });'''),
])
sub('packages/substrate/money/test/workers/reads.cases.ts',[
('''    refusedWith(factsOfParty(w.money, w.ctx.ann, person, "either", null, 0), "arguments_malformed");
''','''    const rest = value(factsOfParty(w.money, w.ctx.ann, person, "either", null, 1, got as never));
    assert.deepEqual([rest.facts.map((one) => one.id), rest.more], [[gave], false]);
    refusedWith(factsOfParty(w.money, w.ctx.ann, person, "payer", null, 1, got as never), "arguments_malformed");
    refusedWith(factsOfParty(w.money, w.ctx.ann, person, "either", null, 0), "arguments_malformed");
''')])
# time
sub('packages/substrate/time/contract.ts',[
(''' *  attestations among all these that not every member could see (`LimitedTo`). Plain data''',''' *  attestations among all these that not every member could see (`LimitedTo`), or, where it was read whole, every one,
 *  with no project of one that every member could see. Plain data'''),
('''/** Takes the handle, the call's context and an event's id, and answers what tells each reader whether the event gives no
 *  date, among what the call may see and by the when it reads; `null` for an event the call may not see. For a package
 *  above that keeps, for each reader, how an event stood when it read it, as `substrate/calendar`'s overdue scan does. */''','''/** Takes the handle, the call's context, an event's id and whether to read it whole, and answers what tells each reader
 *  whether the event gives no date, among what the call may see and by the when it reads; `null` for an event the call
 *  may not see. For a package above that keeps, for each reader, how an event stood when it read it, as
 *  `substrate/calendar`'s overdue scan does. Read whole, it holds what lies under an attestation that every member could
 *  see too, for a package that judges by who may see each later, once a document may have been limited since. */'''),
('''export const eventOffs: (time: Time, ctx: CallContext, id: Id<string>) => EventOffs | null = eventOffsImpl;''','''export const eventOffs: (time: Time, ctx: CallContext, id: Id<string>, whole?: boolean) => EventOffs | null =
  eventOffsImpl;'''),
])
sub('packages/substrate/time/src/handle.ts',[
('''export function eventOffs(time: Time, ctx: CallContext, id: Id<string>): EventOffs | null {''','''export function eventOffs(time: Time, ctx: CallContext, id: Id<string>, whole = false): EventOffs | null {'''),
('offsSeen(state, ctx, event);','offsSeen(state, ctx, event, whole);')])
sub('packages/substrate/time/src/events.ts',[
(''' *  may see, with all that it is judged by for whoever sees less. */
''',''' *  may see, with all that it is judged by for whoever sees less; or, read `whole`, down to the last, as though none were
 *  open to every member. */
'''),
('export function offsSeen(state: TimeState, ctx: CallContext, id: EventId): EventOffs | null {','export function offsSeen(state: TimeState, ctx: CallContext, id: EventId, whole: boolean): EventOffs | null {'),
('''  /** How many of the documents an attestation rests on are limited, or `null` where the call may not see it. */''','''  /** How many of the documents an attestation rests on are limited (one at least where read whole), or `null` where the
   *  call may not see it. */'''),
('''    if (to !== null && to.length > 0) limited[by] = to;
    known.set(by, to?.length ?? null);
    return to?.length ?? null;
''','''    const count = to === null ? null : whole ? Math.max(1, to.length) : to.length;
    if (to !== null && count !== 0) limited[by] = to;
    known.set(by, count);
    return count;
'''),
])
sub('packages/substrate/time/test/workers/team.cases.ts',[
('''          assert.deepEqual([offReadBy(offs, sees), offReadBy(own, sees)], [read.at(-1), read.at(-1)]);
''','''          assert.deepEqual([offReadBy(offs, sees), offReadBy(own, sees)], [read.at(-1), read.at(-1)]);
          assert.ok(whole !== null);
          assert.equal(offReadBy(whole, sees), read.at(-1));
          assert.equal(offReadBy(whole, () => false), false, "read whole, none is taken for seen without being asked of");
'''),
('''        const read = [];
        for (const ctx of [w.ctx.ann, w.ctx.bo]) {
          const event''','''        const whole = eventOffs(w.time, w.ctx.admin, id as Id<string>, true);
        const read = [];
        for (const ctx of [w.ctx.ann, w.ctx.bo]) {
          const event'''),
])
