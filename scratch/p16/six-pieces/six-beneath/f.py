def edit(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('contract.ts',[
(''' *  every tie made and every tie withdrawn, one that leaves the product tied by others too. An act about a question, a find or something awaited that the call may not see, or that is no longer there, is left out, and so is
 *  an expunging of what any such act wrote. A reminder, and an owner's message or its expunging, are no act on the
 *  step. */''',''' *  every tie made and every tie withdrawn, one that leaves the product tied by others too. An act about a question, a
 *  find or something awaited that the call may not see, or that is no longer there, is left out, and so is an expunging
 *  of what any such act wrote. A reminder, and an owner's message or its expunging, are no act on the step. */'''),
(''' *  as the start. It is for `slice/projects`, which says when a project's work went quiet, and for whoever counts the weeks in
 *  which a project's members worked. Internal: it applies no sight, and names hidden projects; a project or a question purged
 *  since is named no more. */''',''' *  as the start. It is for `slice/projects`, which says when a project's work went quiet, and for whoever counts the
 *  weeks in which a project's members worked. Internal: it applies no sight, and names hidden projects; a project or a
 *  question purged since is named no more. */'''),
])
p='src/finds.ts'; s=open(p).read()
a=s.index("/** The marks of the acts that count for a tie. */"); b=s.index("/** Whether something is held that the call may see: a piece where")
s=s[:a]+'''/** A tie as its product's row keeps it: `mark` is that of the act that brought the product, and `null` for a tie a
 *  member made by hand. */
type Tie = {
  readonly tied: C.StepActId;
  readonly by: Actor | null;
  readonly at: Instant;
  readonly mark: string | null;
};
const tiesOf = (row: Row): readonly Tie[] => json<readonly Tie[]>(row.ties);
const madeOf = (one: Tie): C.TieMade => (one.mark === null ? "by_hand" : "by_act");
/** An act as its tie keeps it: known again when its package names it, and naming to nobody else, in an export either, a
 *  run that may have been over a hidden project. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const markOf = (tied: string, by: C.BroughtBy): string => sha256(`${tied} ${by}`);
const productShown = (row: Row): C.ProductShown => ({
  found: "product",
  product: productOf(row),
  ties: tiesOf(row).map((one) => ({ tied: one.tied, by: one.by, at: one.at, made: madeOf(one) })),
});

'''+s[b:]
a=s.index("const tieOf = (state"); b=s.index("// canon:hc236e — A chance find needs no step, and a document that came without one shows who brought it and from where\nexport async function tieRun(")
s=s[:a]+'''const productRow = (state: StepsState, step: string, { kind, target, address }: Target): Row | null =>
  state.row(
    sql`SELECT * FROM ${PRODUCT} WHERE step = ${step} AND kind = ${kind} AND target = ${target} AND address = ${address}`,
  );
/** What the history says of a tie made or taken back. */
const tieSaid = (row: Row, one: Tie) => ({ product: productOf(row), tie: one.tied, made: madeOf(one) });

/** Ties something to a step, by hand where nothing is said to have brought it, or as what an act made for it, beside
 *  the ties it has. A tie that stands already, that member's own or that act's, is not made twice. */
function tie(
  state: StepsState,
  tx: Transaction,
  step: Step,
  target: Target,
  doing: Doing,
  by: C.BroughtBy | null,
): Row {
  const held = productRow(state, step.id, target);
  const ties = held === null ? [] : tiesOf(held);
  const isMade = ({ mark, tied, by: tier }: Tie): boolean =>
    by === null ? mark === null && tier === doing.by : mark === markOf(tied, by);
  if (held !== null && ties.some(isMade)) return held;
  const tied = newAct(state);
  const at = state.instant();
  const made: Tie = { tied, by: doing.by, at, mark: by === null ? null : markOf(tied, by) };
  const all = canonicalJson(plain([...ties, made]));
  const { kind, target: named, address } = target;
  runIn(
    tx,
    held === null
      ? sql`INSERT INTO ${PRODUCT} (tied, step, bundle, kind, target, address, ties) VALUES (${tied}, ${step.id}, ${step.bundle}, ${kind}, ${named}, ${address}, ${all})`
      : sql`UPDATE ${PRODUCT} SET ties = ${all} WHERE n = ${Number(held.n)}`,
  );
  const row = productRow(state, step.id, target) as Row;
  keepAct(state, tx, step, { did: "product_tied", doing, act: tied, at, said: tieSaid(row, made) });
  return row;
}

/** Takes one tie back, and with the last the product off the step. The history keeps that it was. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
function untie(state: StepsState, tx: Transaction, step: Step, row: Row, gone: Tie, doing: Doing): void {
  const [n, left] = [Number(row.n), tiesOf(row).filter((one) => one.tied !== gone.tied)];
  runIn(
    tx,
    left.length === 0
      ? sql`DELETE FROM ${PRODUCT} WHERE n = ${n}`
      : sql`UPDATE ${PRODUCT} SET ties = ${canonicalJson(plain(left))} WHERE n = ${n}`,
  );
  keepAct(state, tx, step, { did: "product_untied", doing, said: tieSaid(row, gone) });
}

'''+s[b:]
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("ActRefused | C.ProductNotTied | C.TieRecorded>","ActRefused | C.ProductNotTied>")
r('''  const tied = () => state.row(sql`SELECT * FROM ${PRODUCT} WHERE step = ${first.value.id} AND tied = ${args.tied}`);
  const row = tied();
  if (row === null || !(await eyes.product(productOf(row)))) return refuse("product_not_tied");
  return act(state, ctx, args.step, (tx, step) => {
    const now = tied();
    if (now === null) return refuse("product_not_tied");
    if (!isByHand(now)) return refuse("tie_recorded");
    untie(state, tx, step, now, asMember(ctx));
''','''  const own = (): { readonly row: Row; readonly mine: Tie } | null => {
    for (const row of state.rows(sql`SELECT * FROM ${PRODUCT} WHERE step = ${first.value.id}`)) {
      const mine = tiesOf(row).find((one) => one.tied === args.tied && one.mark === null && one.by === ctx.caller);
      if (mine !== undefined) return { row, mine };
    }
    return null;
  };
  const asked = own();
  if (asked === null || !(await eyes.product(productOf(asked.row)))) return refuse("product_not_tied");
  return act(state, ctx, args.step, (tx, step) => {
    const now = own();
    if (now === null) return refuse("product_not_tied");
    untie(state, tx, step, now.row, now.mine, asMember(ctx));
''')
a=s.index("    const row = tieOf(state, id, targetOf(product));"); b=s.index("// ---- reading them ----")
s=s[:a]+'''    const row = productRow(state, id, targetOf(product));
    const gone = row === null ? undefined : tiesOf(row).find((one) => one.mark === markOf(one.tied, by));
    if (row !== null && gone !== undefined) untie(state, tx, stepNow(state, id), row, gone, doing);
  });
}

'''+s[b:]
r("      // One untied since is brought by the step no longer.\n","      // A product stands where it was first tied, by whichever ties are left; without one it is the step's no longer.\n")
r("import { ACT, ANSWERED, DOING, FOUND, LOOK, PRODUCT, WORDS }","import { ACT, ANSWERED, DOING, FOUND, LOOK, PRODUCT, WORDS }")
open(p,'w').write(s)
edit('src/handle.ts',[("WHERE by_hand = 1 AND kind <> 'lead' AND target IN (SELECT value FROM json_each(${JSON.stringify(documents)})) ORDER BY step","WHERE kind <> 'lead' AND target IN (SELECT value FROM json_each(${JSON.stringify(documents)})) AND EXISTS (SELECT 1 FROM json_each(ties) t WHERE json_extract(t.value, '$.mark') IS NULL) ORDER BY step")])
edit('src/reading.ts',[('''  readonly product?: C.Product;
''','''  readonly product?: C.Product;
  readonly tie?: string;
  readonly made?: C.TieMade;
'''),
('''  if (said.product !== undefined) return (await eyes.product(said.product)) ? { product: said.product } : undefined;
''','''  if (said.product !== undefined) {
    const { product, tie, made } = said;
    return (await eyes.product(product)) ? { product, tie: tie as C.StepActId, made: made as C.TieMade } : undefined;
  }
''')])
s=open('src/tables.ts').read()
a=s.index("/** What each step brought: `target`"); b=s.index("/** Each time the owners of projects sharing a step were told")
s=s[:a]+'''/** What each step brought: `target` is a thing's or a lead's id, or the document of a piece, `address` a piece's.
 *  `tied` is the act that first tied it, by which it has its place among what the step found. `ties` lists the ties
 *  that stand, the oldest first (`Tie`): never none, since the row goes with the last.
 *
 *  Of the forms before, `by_hand` said that a member had tied it, and `brought` listed the marks of the acts that
 *  counted for it; where an act was first, `hand` was the member's own act. Of the acts that came to a tie after its
 *  first, neither who nor when was kept, so none of them becomes a tie; no release had a package that recorded one. A
 *  tie an act made before any mark was kept bears the empty mark, which is no act's: none withdraws it. */
export const PRODUCT = table(
  "product",
  "bundle",
  "exported",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, tied TEXT NOT NULL UNIQUE, step TEXT NOT NULL, bundle TEXT, kind TEXT NOT NULL, target TEXT NOT NULL, address TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, by_hand INTEGER NOT NULL, UNIQUE (step, kind, target, address))`,
    sql`CREATE INDEX ${t}_by_target ON ${t} (target)`,
  ],
  [],
  [
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN brought TEXT NOT NULL DEFAULT '[]'`,
      sql`UPDATE ${t} SET brought = '[""]' WHERE by_hand = 0`,
      sql`ALTER TABLE ${t} ADD COLUMN hand TEXT`,
    ],
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN ties TEXT NOT NULL DEFAULT '[]'`,
      sql`UPDATE ${t} SET ties = json_array(json_object('tied', tied, 'by', by_actor, 'at', at, 'mark', CASE WHEN by_hand = 1 AND hand IS NULL THEN NULL ELSE json_extract(brought, '$[0]') END))`,
      sql`UPDATE ${t} SET ties = (SELECT json_insert(ties, '$[#]', json_object('tied', a.act, 'by', a.by_actor, 'at', a.at, 'mark', NULL)) FROM ${ACT} a WHERE a.act = hand) WHERE hand IS NOT NULL`,
      ...["by_actor", "at", "by_hand", "brought", "hand"].map((column) => dropped(t, column)),
    ],
  ],
);

'''+s[b:]
a=s.index("/** What was done to each step, in order."); b=s.index("/** Every text a member wrote on a step, by the act")
old=s[a:b]
open('src/tables.ts','w').write(s)
