def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a[:80],s.count(a))
        s=s.replace(a,b)
    open(f,'w').write(s)
P='packages/substrate/patterns/'
sub(P+'src/patterns.ts',[
("""/** The most characters a gold set's name holds. */
const NAME_MAX = 200;
""","""/** The most characters a gold set's name, or a rate, holds. */
const NAME_MAX = 200;
"""),
("""/** A shipped pattern: its data, and what it gathers its units from as a table its recipe reads. */
type Shipped = {
  readonly pattern: Omit<Pattern, "gate">;
  readonly gather: (
    state: PatternsState,
    ctx: CallContext,
  ) => { readonly table: TableInput; readonly restsOn: readonly string[]; readonly more: boolean };
};
""","""/** A use of a power as a run read it: the power, the act, and the kind of act it read there. */
type Use = Pick<HeldUse, "power" | "event" | "kind">;

/** What a pattern is worked out over: the uses, and whether more were held than it gathers. */
type Gathered = { readonly uses: readonly Use[]; readonly more: boolean };

/** A shipped pattern: its data, what it gathers its units from, and those as a table its recipe reads. */
type Shipped = {
  readonly pattern: Omit<Pattern, "gate">;
  readonly gather: (state: PatternsState, ctx: CallContext) => Gathered;
  readonly table: (uses: readonly Use[]) => TableInput;
};

/** The uses of powers a call may see, each once, though two links name one act since a merge, and in the order of their
 *  ids: an order of days would tell of a day that a document hidden from a reader states, and would move when a day is
 *  corrected, though nothing of the answer did. */
// canon:m3nb22 — A count is a disclosure
function usesGathered(state: PatternsState, ctx: CallContext): Gathered {
  // Asked for every office and every day, it has nothing to refuse.
  const { uses, more } = must(
    heldUses(state.obligations, ctx, { office: null, from: null, to: null, limit: UNITS_MAX }),
    "the held uses of powers",
  );
  const once = new Map(uses.map(({ power, event, kind }) => [`${event} ${power}`, { power, event, kind }]));
  return { uses: [...once].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, use]) => use), more };
}
"""),
("""    gather: (state, ctx) => {
      // Asked for every office and every day, it has nothing to refuse.
      const { uses, more } = must(
        heldUses(state.obligations, ctx, { office: null, from: null, to: null, limit: UNITS_MAX }),
        "the held uses of powers",
      );
      return {
        table: {
          fields: [
            { name: "event", type: "string" },
            { name: "kind", type: "string" },
          ],
          rows: uses.map((use) => ({ event: use.event, kind: use.kind })),
        },
        // The power says that the act is a use of it, so a result rests on both.
        restsOn: [...new Set(uses.flatMap((use): readonly string[] => [use.event, use.power]))],
        more,
      };
    },
""","""    gather: usesGathered,
    table: (uses) => ({
      fields: [
        { name: "event", type: "string" },
        { name: "kind", type: "string" },
      ],
      rows: uses.map(({ event, kind }) => ({ event, kind })),
    }),
"""),
("""  if (goldSet === null || !/^(0(\\.\\d+)?|1(\\.0+)?)$/.test(rate)) return refuse("gate_malformed");
""","""  if (goldSet === null || rate.length > NAME_MAX || !/^(0(\\.\\d+)?|1(\\.0+)?)$/.test(rate))
    return refuse("gate_malformed");
"""),
("""/** Tells, for a call and a project, whether a result kept is shown: only one from a version whose gate is open, of a
 *  pattern the project has on, resting on rows the call may see. Both readers of results ask it, so what one page
 *  answers, the other does. */
""","""/** Whether the call reads a result's uses as the run did: it sees each act and the power it used, and reads the act as of
 *  the same kind, which a document hidden from it may state otherwise. Of a sample, whose choice tells of days and of
 *  uses beyond it, it gathers the same itself. */
// canon:n6sz2x — A pattern's result resting on a row the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
function readsAlike(state: PatternsState, ctx: CallContext, shipped: Shipped, row: Row): boolean {
  const uses = json<readonly Use[]>(row.rests_on);
  if (!uses.every((use) => state.sees(ctx, use.power) && state.kindOf(ctx, use.event) === use.kind)) return false;
  if (!json<PatternResult>(row.result).denominator.sample) return true;
  const own = shipped.gather(state, ctx);
  return own.more && JSON.stringify(own.uses) === JSON.stringify(uses);
}

/** Tells, for a call and a project, whether a result kept is shown: only one from a version whose gate is open, of a
 *  pattern the project has on, resting on rows the call may see and reads as the run did. Both readers of results ask
 *  it, so what one page answers, the other does. */
"""),
("""  return (row) =>
    open.some(({ pattern }) => pattern.id === text(row.pattern) && pattern.version === Number(row.version)) &&
    json<readonly string[]>(row.rests_on).every((id) => state.sees(ctx, id));
""","""  return (row) => {
    const shipped = open.find(({ pattern: { id, version } }) => id === row.pattern && version === Number(row.version));
    return shipped !== undefined && readsAlike(state, ctx, shipped, row);
  };
"""),
("""  const gathered = shipped.gather(state, ctx);
  const results: { readonly key: string; readonly result: Omit<PatternResult, "found"> }[] = [];
  const counted = Array.isArray(gathered.table.rows) ? gathered.table.rows.length : 0;
  if (counted > 0) {
    const evaluated = evaluate(shipped.pattern.recipe as unknown as Recipe, { uses: gathered.table }, {});
""","""  const { uses, more } = shipped.gather(state, ctx);
  const results: { readonly key: string; readonly result: Omit<PatternResult, "found"> }[] = [];
  const counted = uses.length;
  if (counted > 0) {
    const evaluated = evaluate(shipped.pattern.recipe as unknown as Recipe, { uses: shipped.table(uses) }, {});
"""),
("""        denominator: { counted, sample: gathered.more, whole: gathered.more ? null : counted },
        derivation: shipped.pattern.derivation,
        restsOn: gathered.restsOn as readonly Id<string>[],
      };
      results.push({ key: sha256(canonicalJson(result as unknown as JsonValue)), result });
""","""        denominator: { counted, sample: more, whole: more ? null : counted },
        derivation: shipped.pattern.derivation,
        // The power says that the act is a use of it, so a result rests on both.
        restsOn: [...new Set(uses.flatMap(({ event, power }): readonly Id<string>[] => [event, power]))],
      };
      results.push({ key: sha256(canonicalJson({ result, uses } as unknown as JsonValue)), result });
"""),
("${JSON.stringify(one.result.restsOn)}","${JSON.stringify(uses)}"),
('import { heldUses } from','import { type HeldUse, heldUses } from'),
])
sub(P+'src/state.ts',[
("""  /** Whether the call may see an id that a result rests on: an event through time, anything else through the record. */
  sees(ctx: CallContext, id: string): boolean {
    return id.startsWith("EVT-")
      ? eventOf(this.#time, ctx, id).ok
      : heldAndVisible(this.#record, ctx, id as Id<string>).ok;
  }
""","""  /** Whether the call may see a power. */
  sees(ctx: CallContext, power: ObligationId): boolean {
    return heldAndVisible(this.#record, ctx, power).ok;
  }

  /** The kind of act the call reads an event as, by the attestations it may see; `null` for an event it doesn't see. */
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  kindOf(ctx: CallContext, event: EventId): EventKind | null {
    const read = eventOf(this.#time, ctx, event);
    return read.ok ? read.value.kind : null;
  }
"""),
('import type { Obligations } from','import type { ObligationId, Obligations } from'),
('import { eventOf, type Time } from','import { type EventId, type EventKind, eventOf, type Time } from'),
])
sub(P+'src/tables.ts',[
("""/** The patterns' results, held apart from every fact: one row per result, keyed by its pattern, version, value and
 *  what it rests on, so a run over unchanged data writes nothing; the result as answered (as JSON) but for when it was
 *  found, the ids it rests on (as JSON),""","""/** The patterns' results, held apart from every fact: one row per result, keyed by its pattern, version, value and
 *  what it rests on, so a run over unchanged data writes nothing; the result as answered (as JSON) but for when it was
 *  found, the uses it rests on, each with the kind of act the run read (as JSON),"""),
])
sub(P+'contract.ts',[
("""// about to be limited, since a result is made anew at each run and is shown only with all it rests on. Team-wide, in
// the meaning scope; the switches are rows keyed by project.""","""// about to be limited, since a result is made anew at each run and is shown only with all it rests on, and to who reads
// that as the run did. Team-wide, in the meaning scope; the switches are rows keyed by project."""),
(""" *  counted; its derivation; the ids it rests on, a use of a power by its event and the power; and `found`, when a run
""",""" *  counted; its derivation; the ids it rests on, a use of a power by its event and the power, in the order of the ids,
 *  which tells of no day; and `found`, when a run
"""),
("""/** The rate is not a share from 0 to 1, or the gold set is not named. */""","""/** The rate is not a share from 0 to 1, or the gold set is not named, or either is written in more than 200
 *  characters. */"""),
(""" *  only results resting on rows the call may see, every other withheld whole and not counted. A position is that of a
""",""" *  only results resting on rows the call may see and reads as the run did (an act's kind may be stated by a document it
 *  may not see), every other withheld whole and not counted. A position is that of a
"""),
])
sub(P+'CLAUDE.md',[
("A result rests on every id its answer came from, the power beside the use of it, or it is shown to one who may not see its rows.",
"A result rests on every id its answer came from, the power beside the use of it, and on how the run read each: it is shown only where the call reads the same (`readsAlike`), since the run sees every document. Uses are kept in the order of their ids, never of days."),
])
T='packages/substrate/patterns/test/workers/patterns.cases.ts'
sub('tools/world-analysis/src/start.ts',[
(""" *  each package. Neither takes `entities`, `organisations` or `contribute`. */""",""" *  each package. `entities`, `organisations` and `contribute` are asked for no more: worlds that still give them drop
 *  them at their next change. */"""),
("  readonly entities: Entities;\n","  readonly entities?: Entities;\n"),
("  readonly organisations: Organisations;\n","  readonly organisations?: Organisations;\n"),
("  readonly contribute: ContributeReader;\n","  readonly contribute?: ContributeReader;\n"),
])
