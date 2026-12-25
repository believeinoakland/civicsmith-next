p='src/tables.ts'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r('''      ...["by_actor", "at", "by_hand", "brought", "hand"].map((column) => dropped(t, column)),
''','''      sql`ALTER TABLE ${t} DROP COLUMN by_actor`,
      sql`ALTER TABLE ${t} DROP COLUMN at`,
      sql`ALTER TABLE ${t} DROP COLUMN by_hand`,
      sql`ALTER TABLE ${t} DROP COLUMN brought`,
      sql`ALTER TABLE ${t} DROP COLUMN hand`,
''')
r(''' *  removes one but a purge, or the deletion of a step nobody worked on. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ACT = table("act", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, step TEXT NOT NULL, bundle TEXT, did TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, question TEXT, wrote INTEGER NOT NULL, said TEXT)`,
  sql`CREATE INDEX ${t}_by_step ON ${t} (step, n)`,
  sql`CREATE INDEX ${t}_by_did ON ${t} (did)`,
]);
''',''' *  removes one but a purge, or the deletion of a step nobody worked on. One about a product says which tie it made or
 *  took back; of those kept before that was said, a tie is the member's who made it, since no release had a package
 *  that recorded what an act brought, and the one taken back is the last made before. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ACT = table(
  "act",
  "bundle",
  "exported",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, step TEXT NOT NULL, bundle TEXT, did TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, question TEXT, wrote INTEGER NOT NULL, said TEXT)`,
    sql`CREATE INDEX ${t}_by_step ON ${t} (step, n)`,
    sql`CREATE INDEX ${t}_by_did ON ${t} (did)`,
  ],
  [],
  [
    (t) => [
      sql`UPDATE ${t} SET said = json_set(said, '$.tie', act, '$.made', CASE WHEN by_actor IS NULL THEN 'by_act' ELSE 'by_hand' END) WHERE did = 'product_tied'`,
      sql`UPDATE ${t} AS u SET said = (SELECT json_set(u.said, '$.tie', o.act, '$.made', json_extract(o.said, '$.made')) FROM ${t} o WHERE o.step = u.step AND o.did = 'product_tied' AND o.n < u.n AND json_extract(o.said, '$.product') = json_extract(u.said, '$.product') ORDER BY o.n DESC LIMIT 1) WHERE did = 'product_untied'`,
    ],
  ],
);
''')
open(p,'w').write(s)

p='src/model-uses.ts'
# tests
p='test/workers/finds.cases.ts'; s=open(p).read()
r('''  "a member ties what helped a step, and unties it, but not what an act brought for it": async (state, env) => {''','''  "a member ties what helped a step, and takes back their own tie alone": async (state, env) => {''')
r('''      mine.map((one) => one.found === "product" && [one.product, one.by, one.byHand]),
      [
        [{ record: document }, "bo", true],
        [{ piece: { document, address: part } }, "bo", true],
        [{ lead }, "bo", true],
      ],''','''      mine.map((one) => one.found === "product" && [one.product, one.ties.map(({ by, made }) => [by, made])]),
      [
        [{ record: document }, [["bo", "by_hand"]]],
        [{ piece: { document, address: part } }, [["bo", "by_hand"]]],
        [{ lead }, [["bo", "by_hand"]]],
      ],''')
a=s.index('''    const ctx = await w.as("ann");
    const brought = await C.recordProduct(w.steps, ctx, id(step), { record: document }, REPLY);'''); b=s.index('''    assert.equal(await untie(second), "product_not_tied");''')
s=s[:a]+'''    const [, second] = mine.flatMap((one) => (one.found === "product" ? one.ties.map(({ tied }) => tied) : []));
    const untie = (tied: string | undefined, who: "ann" | "bo" = "bo") =>
      w.refused(who, C.untieProduct, { step, tied: tied ?? "" });
    assert.deepEqual(
      [await untie("act-none"), await untie(second, "ann"), await untie(second)],
      ["product_not_tied", "product_not_tied", "accepted"],
    );
'''+s[b:]
r('''    assert.deepEqual(
      (await w.history(step, "ann")).slice(-2).map((one) => [one.did, one.said]),
      [
        ["product_tied", { product: { piece: { document, address: part } } }],
        ["product_untied", { product: { piece: { document, address: part } } }],
      ],
    );
''','''    const said = { product: { piece: { document, address: part } }, tie: second, made: "by_hand" };
    assert.deepEqual(
      (await w.history(step, "ann")).slice(-2).map((one) => [one.did, one.said]),
      [
        ["product_tied", said],
        ["product_untied", said],
      ],
    );
''')
r('''      return answer.ok ? [answer.value.by, answer.value.byHand] : answer.code;''','''      return answer.ok ? answer.value.ties.map((one) => [one.by, one.made]) : answer.code;''')
r('''"product_unknown", [null, false]],''','''"product_unknown", [[null, "by_act"]]],''')
a=s.index('''  "what an act brought by mistake is taken back when the last act'''); b=s.index('''  // canon:h6t7f0 — Every change to a package's tables ships with its migration''')
s=s[:a]+'''  "what an act brought by mistake is taken back, and the product leaves with the last tie, all of it told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    const document = await w.read("The Board approved the lease.");
    const product = { record: document };
    const [ann, system] = [await w.as("ann"), await w.as("run")];
    const products = async () => (await w.finds(step)).flatMap((one) => (one.found === "product" ? [one] : []));
    const withdraw = (by: C.BroughtBy, ctx = ann) => C.productWithdrawn(w.steps, ctx, id(step), product, by);
    for (const [ctx, by] of [
      [ann, REPLY],
      [ann, REPLY],
      [ann, ANOTHER],
      [system, RUN],
    ] as const)
      assert.ok((await C.recordProduct(w.steps, ctx, id(step), product, by)).ok);
    const [one] = await products();
    const [first, second, third] = one?.ties ?? [];
    assert.equal(one?.ties.length, 3);
    await w.done("ann", C.endStep, { step, note: null });
    withdraw(REPLY);
    withdraw(REPLY);
    withdraw(ANOTHER);
    assert.deepEqual(await products(), [{ found: "product", product, ties: [third] }]);
    withdraw(RUN, system);
    withdraw(RUN, system);
    assert.deepEqual(await products(), []);
    const said = (tie: C.ProductTie | undefined) => ({ product, tie: tie?.tied, made: "by_act" });
    assert.deepEqual(
      (await w.history(step)).filter(({ did }) => did.startsWith("product_")).map((act) => [act.did, act.by, act.said]),
      [
        ["product_tied", "ann", said(first)],
        ["product_tied", "ann", said(second)],
        ["product_tied", null, said(third)],
        ["product_untied", "ann", said(first)],
        ["product_untied", "ann", said(second)],
        ["product_untied", null, said(third)],
      ],
    );
    // Still held, or the question would be refused.
    assert.deepEqual((await w.done("ann", C.stepsBehind, { product, ...PAGE })).items, []);
  },

  // canon:hc236e — A chance find needs no step, and a document that came without one shows who brought it and from where
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "two members and an act tie one product, each tie goes by itself, and it rests on a member's while one stands": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    const document = await w.read("The Board approved the lease.");
    const product = { record: document };
    const ann = await w.as("ann");
    const tie = async (who: "ann" | "bo") => (await w.done(who, C.tieProduct, { step, product })).product;
    const untie = (who: "ann" | "bo", one: C.ProductTie | undefined) =>
      w.refused(who, C.untieProduct, { step, tied: one?.tied ?? "" });
    const resting = () => C.restingReader(w.steps)([document], [TIPS], [TIPS, DUES]);
    await tie("bo");
    w.clock.advance(MINUTE);
    assert.ok((await C.recordProduct(w.steps, ann, id(step), product, REPLY)).ok);
    w.clock.advance(MINUTE);
    const shown = await tie("ann");
    assert.deepEqual(await tie("ann"), shown);
    assert.deepEqual(await w.finds(step), [shown]);
    const [bos, act, anns] = shown.ties;
    assert.deepEqual(
      shown.ties.map(({ by, at, made }) => [by, Date.parse(at) - Date.parse(shown.ties[0]?.at ?? ""), made]),
      [
        ["bo", 0, "by_hand"],
        ["ann", MINUTE, "by_act"],
        ["ann", 2 * MINUTE, "by_hand"],
      ],
    );
    assert.deepEqual([await untie("ann", bos), await untie("ann", act)], ["product_not_tied", "product_not_tied"]);
    assert.deepEqual([await untie("bo", bos), resting()], ["accepted", [step]]);
    assert.deepEqual([await untie("ann", anns), resting()], ["accepted", []]);
    assert.deepEqual(await w.finds(step), [{ found: "product", product, ties: [act] }]);
    C.productWithdrawn(w.steps, ann, id(step), product, REPLY);
    assert.deepEqual(await w.finds(step), []);
    assert.deepEqual(
      (await w.history(step)).filter(({ did }) => did.startsWith("product_")).map(({ did, by }) => [did, by]),
      [
        ...(["bo", "ann", "ann"] as const).map((by) => ["product_tied", by]),
        ...(["bo", "ann", "ann"] as const).map((by) => ["product_untied", by]),
      ],
    );
  },

'''+s[b:]
open(p,'w').write(s)
