p='test/workers/finds.cases.ts'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r('''  "ties of the release before read as they did, and one an act made then is withdrawn by none": async''','''  "ties of the release before stand each by itself, in the history too, and one an act made then stays": async''')
r('''migrations: table.migrations.slice(0, 1) })),''','''migrations: table.migrations.slice(0, Math.max(1, table.migrations.length - 1)) })),''')
a=s.index('''    const [one, other] = ["STEP-2026-aaaaaaaaaaaaaaaa"'''); b=s.index('''  // canon:5awp35 — Why a document is held is read from the record, never written separately
  // canon:m3nb22 — A count is a disclosure
  "why something is held''')
s=s[:a]+'''    // Each step is something the record holds, so one stands for what another brought.
    const [step, both, act] = [
      "STEP-2026-aaaaaaaaaaaaaaaa",
      "STEP-2026-bbbbbbbbbbbbbbbb",
      "STEP-2026-cccccccccccccccc",
    ] as const;
    const at = new Date(START).toISOString();
    const by = { producedBy: { component: C.STEPS_PACKAGE.name, version: "1.0.0" }, actor: actor("ann") };
    value(
      transact(steps, by, (tx) => {
        const write = (statement: ReturnType<typeof sql>) => void value(run(tx, statement));
        for (const one of [step, both, act])
          write(
            sql`INSERT INTO ${named("step")} (step, place, planned_by, at, work_act, state, started, costed) VALUES (${one}, 'team', 'ann', ${at}, 'act-planned', 'under_way', 1, 0)`,
          );
        for (const [made, did, target, who] of [
          ["act-1", "product_tied", step, "bo"],
          ["act-2", "product_untied", step, "ann"],
          ["act-3", "product_tied", step, "bo"],
          ["act-4", "product_tied", both, null],
          ["act-5", "product_tied", both, "bo"],
        ] as const)
          write(
            sql`INSERT INTO ${named("act")} (act, step, did, by_actor, at, wrote, said) VALUES (${made}, ${step}, ${did}, ${who}, ${at}, 0, ${JSON.stringify({ product: { record: target } })})`,
          );
        for (const [tied, target, who, byHand, brought, hand] of [
          ["act-3", step, "bo", 1, "[]", null],
          ["act-4", both, null, 1, '["mark"]', "act-5"],
          ["act-6", act, "bo", 0, '[""]', null],
        ] as const)
          write(
            sql`INSERT INTO ${named("product")} (tied, step, kind, target, address, by_actor, at, by_hand, brought, hand) VALUES (${tied}, ${step}, 'record', ${target}, '', ${who}, ${at}, ${byHand}, ${brought}, ${hand})`,
          );
        return { ok: true, value: true } as const;
      }),
    );
    const w = await world(state, env);
    const { items } = await w.done("bo", C.stepsBehind, { product: { record: id(both) }, ...PAGE });
    assert.deepEqual(
      items.map((one) => one.tie.ties),
      [
        [
          { tied: "act-4", by: null, at, made: "by_act" },
          { tied: "act-5", by: "bo", at, made: "by_hand" },
        ],
      ],
    );
    assert.deepEqual(
      (await w.history(step)).map((one) => one.said),
      [
        ["act-1", step, "by_hand"],
        ["act-1", step, "by_hand"],
        ["act-3", step, "by_hand"],
        ["act-4", both, "by_act"],
        ["act-5", both, "by_hand"],
      ].map(([tie, record, made]) => ({ product: { record }, tie, made })),
    );
    const product = { record: id(act) };
    const ann = await w.as("ann");
    assert.ok((await C.recordProduct(w.steps, ann, id(step), product, REPLY)).ok);
    C.productWithdrawn(w.steps, ann, id(step), product, REPLY);
    const untie = (tied: string) => w.refused("bo", C.untieProduct, { step, tied });
    assert.deepEqual(
      [await untie("act-3"), await untie("act-5"), await untie("act-6")],
      ["accepted", "accepted", "product_not_tied"],
    );
  },

'''+s[b:]
open(p,'w').write(s)
