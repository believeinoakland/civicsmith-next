import re
R="/home/user/sf-time/packages/substrate/time/"
def sub(f, pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+f,"w").write(s)
def cut(f,start,end,new):
    s=open(R+f).read()
    i=s.index(start); j=s.index(end,i)
    assert s.count(start)==1,start
    open(R+f,"w").write(s[:i]+new+s[j:])
P80="// canon:p80hn5 — A fact from a public document follows that document's visibility\n"
VC="// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see\n"
KF="// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations\n"
RX="""// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale\n"""
FN="// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently\n"

# --- the when
cut("src/events.ts","/** The governing attestation's id and the when it gives (`datedInOrder`)","// ---- being put off ----","""/** The attestation that governs among those named, or among all, and the when it gives (`datedInOrder`); both `null` where
 *  none of them states a date. */
"""+RX+"""export function deriveWhen(
  dated: readonly DatedAttestation[],
  among: ReadonlySet<string> | null = null,
): { readonly governing: AttestationId | null; readonly when: DateTime | null } {
  const governing = dated.find(({ id }) => among === null || among.has(id));
  return governing === undefined ? { governing: null, when: null } : { governing: governing.id, when: governing.when };
}

/** A day an attestation gave an event, as its held when keeps it. */
type DayHeld = { readonly by: AttestationId; readonly when: DateTime };

const daysJson = (dated: readonly DatedAttestation[]): string =>
  canonicalJson(dated.map(({ id, when }) => ({ by: id, when: plain(when) })) as unknown as JsonValue);

/** Every day the event's held when keeps, in the order in which they govern, read through the transaction. */
export function daysHeld(tx: Transaction, event: EventId): readonly DayHeld[] {
  const [row] = runIn(tx, sql`SELECT governing, value, days FROM ${WHEN} WHERE event = ${event}`);
  if (row === undefined) return [];
  if (row.days !== null) return json<readonly DayHeld[]>(row.days);
  // One held before every day was kept has the governing one's alone.
  return row.governing === null || row.value === "null"
    ? []
    : [{ by: text(row.governing) as AttestationId, when: json<DateTime>(row.value) }];
}

/** Whether what somebody reads as an event's date is another than it was: each call reads the first day given by an
 *  attestation it may see, so all are compared down to the first that every member sees. A day given where there was none
 *  is no move. */
"""+FN+P80+"""export function daysMoved(
  state: TimeState,
  tx: Transaction,
  was: readonly DayHeld[],
  now: readonly DayHeld[],
): boolean {
  const read = (days: readonly DayHeld[]): readonly string[] => {
    const out: string[] = [];
    for (const { by, when } of days) {
      const day = canonicalJson(plain(when) as unknown as JsonValue);
      if (out.at(-1) !== day) out.push(day);
      if (limitedToOf(state, by, tx).length === 0) break;
    }
    return out;
  };
  const after = read(now);
  return read(was).some((day, at) => day !== after[at]);
}

/** Rebuilds the event's held when in the transaction, and answers whether its date moved, for whoever sees all of its
 *  attestations or for whoever sees fewer (`daysMoved`). */
"""+RX+"""export function rebuildWhen(state: TimeState, tx: Transaction, event: EventId): { readonly moved: boolean } {
  const was = daysHeld(tx, event);
  const dated = datedInOrder(state, tx, event);
  const { governing, when } = deriveWhen(dated);
  const value = canonicalJson(when === null ? null : (plain(when) as unknown as JsonValue));
  runIn(
    tx,
    sql`INSERT INTO ${WHEN} (event, governing, value, days) VALUES (${event}, ${governing}, ${value}, ${daysJson(dated)}) ON CONFLICT (event) DO UPDATE SET governing = excluded.governing, value = excluded.value, days = excluded.days`,
  );
  return { moved: daysMoved(state, tx, was, daysHeld(tx, event)) };
}

/** The event's dated attestations, in the order in which they govern, or `when_stale` where what is held differs from what
 *  they give now. */
"""+RX+"""export function heldWhen(state: TimeState, event: EventId): readonly DatedAttestation[] | "when_stale" {
  const [row] = state.rows(sql`SELECT governing, days FROM ${WHEN} WHERE event = ${event}`);
  const dated = datedInOrder(state, null, event);
  if (row === undefined) return "when_stale";
  const same = row.days === null ? row.governing === deriveWhen(dated).governing : row.days === daysJson(dated);
  return same ? dated : "when_stale";
}

""")
sub("src/events.ts",[
("""/** What the call may see of an event's place in time: its attestations the call sees, their ids, the governing one
 *  where seen, and its when through it (`null` where the governing attestation is unseen or states none); or why the
 *  event is answered as unknown, or its when as stale (a lenient read derives it afresh). */
"""+RX,
"""/** What the call may see of an event's place in time: its attestations the call sees, their ids, the one that governs
 *  among them, as though the event held no other, and its when through it (`null` where none of them states a date); or
 *  why the event is answered as unknown, or its when as stale (a lenient read derives it afresh). */
"""+RX+P80+VC),
("""  const when = held === "when_stale" ? deriveWhen(state, null, id) : held;
  const seen = new Set(rows.map((att) => text(att.id)));
  const governing = when.governing !== null && seen.has(when.governing) ? when.governing : null;
  return { rows, seen, governing, when: governing === null || when.when === null ? null : plain(when.when) };
""","""  const seen = new Set(rows.map((att) => text(att.id)));
  const { governing, when } = deriveWhen(held === "when_stale" ? datedInOrder(state, null, id) : held, seen);
  return { rows, seen, governing, when: when === null ? null : plain(when) };
"""),
(""" afresh, never the stale one held. Its when is shown only where the call may see the governing attestation. */""",""" afresh, never the stale one held. */"""),
("""function documentsOf(state: TimeState, id: string): readonly (string | null)[] {
  const [row] = state.rows(
    sql""","""function documentsOf(state: TimeState, id: string, tx: Transaction | null = null): readonly (string | null)[] {
  const [row] = rowsIn(
    state,
    tx,
    sql"""),
("""export const limitedToOf = (state: TimeState, id: string): LimitedTo =>
  documentsOf(state, id).flatMap(""","""export const limitedToOf = (state: TimeState, id: string, tx: Transaction | null = null): LimitedTo =>
  documentsOf(state, id, tx).flatMap("""),
# --- kind
("""function statedSeen(state: TimeState, ctx: CallContext, id: EventId, part: "status" | "place"): readonly Stated[] {
  return state
    .rows(
      sql""","""function statedSeen(
  state: TimeState,
  ctx: CallContext,
  id: EventId,
  part: "kind" | "status" | "place",
  tx: Transaction | null = null,
): readonly Stated[] {
  return rowsIn(
      state,
      tx,
      sql"""),
("""/** The standing events of the kinds asked (all where `null`) linked""","""/** An event's kind, as the latest attestation the call may see states it: the one it was held with where that states it
 *  too. */
"""+P80+KF+"""export function kindSeen(state: TimeState, ctx: CallContext, id: EventId, tx: Transaction | null = null): EventKind {
  const [stated] = statedSeen(state, ctx, id, "kind", tx);
  if (stated !== undefined) return json<EventKind>(stated.value);
  const [row] = rowsIn(state, tx, sql`SELECT kind FROM ${EVENT} WHERE id = ${id}`);
  return text(row?.kind) as EventKind;
}

/** The standing events of the kinds asked (all where `null`) linked"""),
("""SELECT p.event, p.role, e.kind, a.form""","""SELECT p.event, p.role, a.form"""),
("""sql`SELECT c.event, e.kind, a.form""","""sql`SELECT c.event, a.form"""),
("""  const linked = [...parts, ...concerns]
    .filter((row) => kinds === null || kinds.includes(text(row.kind)))
    .filter((row) => attestationSeen(state, ctx, row))
    .map((row) => text(row.event) as EventId);
  return [...new Set(linked)].sort();
""","""  const linked = [...parts, ...concerns]
    .filter((row) => attestationSeen(state, ctx, row))
    .map((row) => text(row.event) as EventId);
  return [...new Set(linked)].filter((id) => kinds === null || kinds.includes(kindSeen(state, ctx, id))).sort();
"""),
("""    kind: text(row.kind) as EventKind,
""","""    kind: kindSeen(state, ctx, id),
"""),
("""  const [row] = state.rows(sql`SELECT * FROM ${EVENT} WHERE id = ${id}`);
  if (row === undefined) return "event_unknown";
""",""),
(""",${RELATION}""" if False else """/** Holds an attestation of the event (or of a relation, with `event` `null`), returning its id; `unchecked` is
 *  the bound at which the record could not tell whether its passage lies in its document, or `null`. */
""","""/** Holds an attestation of the event (or of a relation, with `event` `null`), returning its id; `unchecked` is
 *  the bound at which the record could not tell whether its passage lies in its document, or `null`. It attests an event
 *  of the kind the caller reads, and is numbered before what others state of that, which stands for whoever sees it. */
"""+P80),
("""${heldBound(unchecked)}, ${ctx.caller}, ${state.now()})`,
  );
  return id;
""","""${heldBound(unchecked)}, ${ctx.caller}, ${state.now()})`,
  );
  if (event !== null)
    runIn(
      tx,
      sql`INSERT INTO ${STATED} (seq, event, part, value, attestation, author, made_at) VALUES ((SELECT coalesce(min(seq), 1) - 1 FROM ${STATED}), ${event}, ${"kind"}, ${canonicalJson(kindSeen(state, ctx, event, tx))}, ${id}, ${ctx.caller}, ${state.now()})`,
    );
  return id;
"""),
])
# --- within
cut("src/events.ts","/** The larger event held with an event, as the call may see it","/** An attestation row as the contract's `Attestation`. */","""/** A larger event an event is said to lie within, and the number of the attestation saying so. */
type Larger = { readonly larger: EventId; readonly by: number };

/** Every larger event an event is said to lie within by an attestation the call may see, in the order in which they are
 *  read: those held with it, the first stated first, where the call sees that larger event too; then those of the
 *  standing `within` relations, the latest first. */
"""+P80+"""function largerSeen(state: TimeState, ctx: CallContext, id: EventId, tx: Transaction | null): readonly Larger[] {
  return rowsIn(
    state,
    tx,
    sql`SELECT w.larger, 1 AS held, w.seq AS place, a.seq AS said, a.form, a.passage, f.document AS fact_document FROM ${WITHIN} w JOIN ${ATTESTATION} a ON a.id = w.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE w.event = ${id} UNION ALL SELECT r.to_event, 0, -r.seq, a.seq, a.form, a.passage, f.document FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE r.from_event = ${id} AND r.kind = 'within' AND r.withdrawn_at IS NULL ORDER BY held DESC, place`,
  )
    .filter((row) => attestationSeen(state, ctx, row))
    .filter((row) => Number(row.held) === 0 || seenStanding(state, ctx, row.larger, tx) !== null)
    .map((row) => ({ larger: text(row.larger) as EventId, by: Number(row.said) }));
}

/** Whether one event is reached from another, or is it, going up from each to the larger ones. */
function reached(up: ReadonlyMap<EventId, readonly Larger[]>, from: EventId, to: EventId): boolean {
  const met = new Set([from]);
  for (const id of met) {
    if (id === to) return true;
    for (const { larger } of up.get(id) ?? []) met.add(larger);
  }
  return false;
}

/** What each event from the one given upward lies within, for the call: every statement it may see but one that, with those
 *  attested before it, would have an event lie within itself. A statement it may not see takes none away. */
"""+KF+VC+"""function upwardFrom(
  state: TimeState,
  ctx: CallContext,
  from: EventId,
  tx: Transaction | null,
): ReadonlyMap<EventId, readonly Larger[]> {
  const stated = new Map<EventId, readonly Larger[]>();
  for (const id of new Set([from])) climb(id);
  function climb(id: EventId): void {
    if (stated.has(id)) return;
    const own = largerSeen(state, ctx, id, tx);
    stated.set(id, own);
    for (const { larger } of own) climb(larger);
  }
  const standing = new Map<EventId, readonly Larger[]>();
  const all = [...stated].flatMap(([event, own]) => own.map((one) => ({ event, one })));
  all.sort((x, y) => x.one.by - y.one.by || (x.event < y.event ? -1 : 1));
  const kept = new Set<Larger>();
  for (const { event, one } of all) {
    if (reached(standing, one.larger, event)) continue;
    kept.add(one);
    standing.set(event, [...(standing.get(event) ?? []), one]);
  }
  return new Map([...stated].map(([event, own]) => [event, own.filter((one) => kept.has(one))]));
}

/** Whether `from within to` would have an event lie within itself, by what the call may see. */
"""+VC+"""export function withinLoops(
  state: TimeState,
  ctx: CallContext,
  tx: Transaction | null,
  from: EventId,
  to: EventId,
): boolean {
  return reached(upwardFrom(state, ctx, to, tx), to, from);
}

/** The larger event an event is within, as the call may see it: the first of what it reads (`largerSeen`) that stands;
 *  `null` where none does. */
"""+P80+"""function withinSeen(state: TimeState, ctx: CallContext, id: EventId): EventId | null {
  return upwardFrom(state, ctx, id, null).get(id)?.[0]?.larger ?? null;
}

/** The standing events said to be within an event through an attestation the call may see: those that read it as the one
 *  they are within, and those a standing `within` relation places in it; each once, in id order. */
"""+P80+"""export function eventsWithin(state: TimeState, ctx: CallContext, event: EventId): readonly EventId[] {
  const named = state.rows(
    sql`SELECT event FROM ${WITHIN} WHERE larger = ${event} UNION SELECT from_event FROM ${RELATION} WHERE to_event = ${event} AND kind = 'within' AND withdrawn_at IS NULL`,
  );
  return named
    .map((row) => text(row.event) as EventId)
    .filter((id) => {
      const [first, ...rest] = upwardFrom(state, ctx, id, null).get(id) ?? [];
      return first?.larger === event || rest.some((one) => one.larger === event && one.related);
    })
    .sort();
}

""")
s=open(R+"src/events.ts").read()
s=s.replace("""  const stated = new Map<EventId, readonly Larger[]>();
  for (const id of new Set([from])) climb(id);
  function climb(id: EventId): void {
    if (stated.has(id)) return;
    const own = largerSeen(state, ctx, id, tx);
    stated.set(id, own);
    for (const { larger } of own) climb(larger);
  }
""","""  const stated = new Map<EventId, readonly Larger[]>();
  const met = new Set([from]);
  for (const id of met) {
    const own = largerSeen(state, ctx, id, tx);
    stated.set(id, own);
    for (const { larger } of own) met.add(larger);
  }
""")
s=s.replace("""/** A larger event an event is said to lie within, and the number of the attestation saying so. */
type Larger = { readonly larger: EventId; readonly by: number };""","""/** A larger event an event is said to lie within: by a `within` relation or held with it, and the number of the
 *  attestation saying so. */
type Larger = { readonly larger: EventId; readonly related: boolean; readonly by: number };""")
s=s.replace("larger: text(row.larger) as EventId, by: Number(row.said)","larger: text(row.larger) as EventId, related: Number(row.held) === 0, by: Number(row.said)")
open(R+"src/events.ts","w").write(s)

# --- acts
cut("src/event-acts.ts","/** The when each event holds now, read through","/** Merges the absorbed event into","")
s=open(R+"src/event-acts.ts").read()
i=s.index("    // Whatever would now close a loop leads"); j=s.index("    runIn(tx, sql`UPDATE ${EVENT} SET absorbed_into",i)
s=s[:i]+"""    // Neither lies within the other any more. A longer way round is judged at each read, by what the call may see
    // (`upwardFrom`), so nothing is taken from whoever sees only a part of it.
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    runIn(tx, sql`DELETE FROM ${WITHIN} WHERE event = ${keep} AND larger = ${keep}`);
    runIn(
      tx,
      sql`UPDATE ${RELATION} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${now}, withdrawn_reason = ${reason} WHERE from_event = ${keep} AND to_event = ${keep} AND withdrawn_at IS NULL`,
    );
"""+s[j:]
i=s.index("/** Whether `from within to` would close a loop"); j=s.index("/** Withdraws a standing relation",i)
s=s[:i]+s[j:]
open(R+"src/event-acts.ts","w").write(s)
sub("src/event-acts.ts",[
("    const absorbedWhen = heldWhenIn(tx, absorb);\n","    const absorbedDays = daysHeld(tx, absorb);\n"),
("    const now2 = heldWhenIn(tx, keep);\n",""),
("""    if (absorbedWhen !== null && absorbedWhen !== now2)
      facts.push(""","""    if (daysMoved(state, tx, absorbedDays, daysHeld(tx, keep)))
      facts.push("""),
("withinLoops(state, null, from, to)","withinLoops(state, ctx, null, from, to)"),
("  datedInOrder,\n","  datedInOrder,\n  daysHeld,\n  daysMoved,\n"),
("  standing,\n} from \"./events.ts\";","  standing,\n  withinLoops,\n} from \"./events.ts\";"),
(""" *  call sees it, and so does the larger event it is held within; what the absorbed one was held within comes behind it.
 *  Nothing is left that would have the kept event lie within itself or concern itself.""",""" *  call sees it, and so do its kind, status and where, and the larger event it is held within; what the absorbed one was
 *  held within comes behind it. Nothing is left that has the kept event lie within itself or concern itself."""),
("so that its status and where stay as they\n    // were.","so that its kind, status and where stay\n    // as they were."),
])
sub("src/import.ts",[
("  replaceParticipant,\n  withinLoops,\n","  replaceParticipant,\n"),
("  standing,\n} from \"./events.ts\";\n","  standing,\n  withinLoops,\n} from \"./events.ts\";\nimport { OpenToTeam } from \"./open-to-team.ts\";\n"),
("""      // An event never lies within itself: a row whose larger event lies within it is kept out, and the change logged.
""","""      // An event never lies within itself: a row whose larger event every member sees lie within it is kept out, and the
      // change logged; where only some see that, the row is held and each call judges it (`upwardFrom`).
      // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
"""),
("withinLoops(state, tx, own.event, up)","withinLoops(open, ctx, tx, own.event, up)"),
("    const eventOf = new Map<string, { event","    const open = new OpenToTeam(state);\n    const eventOf = new Map<string, { event"),
])
sub("src/relations.ts",[
("import { attestationIdSeen, deriveWhen } from","import { attestationsSeen, datedInOrder, deriveWhen } from"),
("""  const { governing } = deriveWhen(state, tx, event);
  if (governing === null || !attestationIdSeen(state, ctx, governing, tx)) return UNDETERMINED;
  const [row] = rowsIn(state, tx, sql`SELECT grade FROM ${ATTESTATION} WHERE id = ${governing}`);
  return row === undefined ? UNDETERMINED : json<Grade>(row.grade);
""","""  const seen = new Map(attestationsSeen(state, ctx, event, tx).map((row) => [text(row.id), row]));
  const { governing } = deriveWhen(datedInOrder(state, tx, event), new Set(seen.keys()));
  return governing === null ? UNDETERMINED : json<Grade>(seen.get(governing)?.grade);
"""),
("/** The grade of an event's governing attestation, or undetermined where none governs that the call may see. */","/** The grade of the attestation that governs among those of the event the call may see, or undetermined where none does. */"),
])
sub("src/team-time.ts",[
("  concernsSeen,\n","  concernsSeen,\n  datedInOrder,\n"),
("deriveWhen(open, null, event, new Set(","deriveWhen(datedInOrder(open, null, event), new Set("),
])
sub("src/rebuild.ts",[
("/** The events whose held when rests on a governing attestation whose dated fact is no longer held. */","/** The events whose held when keeps a day given by an attestation whose dated fact is no longer held. */"),
("SELECT w.event FROM ${WHEN} w JOIN ${ATTESTATION} a ON a.id = w.governing LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.form = 'dated_fact' AND f.id IS NULL ORDER BY w.event",
 "SELECT DISTINCT w.event FROM ${ATTESTATION} a JOIN ${WHEN} w ON w.event = a.event LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.form = 'dated_fact' AND f.id IS NULL AND (a.id = w.governing OR instr(w.days, a.id) > 0) ORDER BY w.event"),
])
sub("src/resting.ts",[
("UNION ALL SELECT attestation, NULL FROM ${STATED} WHERE event = ${event} UNION","UNION ALL SELECT attestation, NULL FROM ${STATED} WHERE event = ${event} AND part <> 'kind' UNION"),
("UNION SELECT event FROM ${STATED} WHERE attestation IN (SELECT value FROM json_each(${citing})) UNION","UNION SELECT event FROM ${STATED} WHERE part <> 'kind' AND attestation IN (SELECT value FROM json_each(${citing})) UNION"),
(" *  within may each rest on an attestation that a split left on another event, or name an event that goes. */"," *  within may each rest on an attestation that a split left on another event, or name an event that goes. Its kind is\n *  stated by every attestation, so another it is seen by tells it. */"),
])
sub("src/tables.ts",[
("""/** Each event's when, rebuilt from its governing attestation in the transaction of every change to it: the governing
 *  attestation and the when (as JSON), both `null` where none states a date.""","""/** Each event's when, rebuilt from its governing attestation in the transaction of every change to it: the governing
 *  attestation and the when (as JSON), both `null` where none states a date; and `days`, every day its attestations give
 *  (as JSON), in the order in which they govern, the first by one a call may see being its when (`null` in one held before
 *  they were kept)."""),
("""  ]).concat({
    step: 2,
    statements: (t) => [
      sql`UPDATE ${t} SET governing = p.attestation""","""  ])
    .concat({
    step: 2,
    statements: (t) => [
      sql`UPDATE ${t} SET governing = p.attestation""") if False else ("""a.dated_fact NOT IN (SELECT id FROM ${DATED_FACT})`,
    ],
  }),
""","""a.dated_fact NOT IN (SELECT id FROM ${DATED_FACT})`,
    ],
  }).concat({ step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN days TEXT`] }),
"""),
("/** Every statement of an event's status or where, numbered in the order made: which of the two (`status` or\n *  `place`), its value","/** Every statement of an event's kind, status or where, numbered in the order made: which of them (`kind`, `status` or\n *  `place`), its value"),
("/** Every event: its id, kind, the event it was absorbed into (`null` while it stands), who held it and when. Its status\n *  and where are statements","/** Every event: its id, the kind it was held as, the event it was absorbed into (`null` while it stands), who held it and\n *  when. Its kind as a call reads it, its status and where are statements"),
("""a.id = ${t}.attestation, (SELECT max(c.seq)""","""a.id = ${t}.attestation, (SELECT max(c.seq)"""),
("""o))) WHERE put_off_from IS NOT NULL`,
      ],
    }),
""","""o))) WHERE put_off_from IS NOT NULL`,
      ],
    })
    .concat({
      step: 5,
      statements: (t) => [
        sql`INSERT INTO ${t} (event, part, value, attestation, author, made_at) SELECT a.event, 'kind', json_quote(e.kind), a.id, a.author, a.made_at FROM ${ATTESTATION} a JOIN ${EVENT} e ON e.id = a.event ORDER BY a.seq DESC`,
      ],
    }),
"""),
])
s=open(R+"src/tables.ts").read()
k=" The latest a call may see is what it reads. A source's row states one status and one"
assert k in s or "whose sight it keeps,\n *  who recorded it and when. The latest a call may see is what it reads." in s
