import sys; sys.path.insert(0,sys.path[0])
from sub import sub
B='/home/user/w5-document-deletion/packages/slice/'
D='  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why\n'
M='  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why\n'
sub(B+'docket/contract.ts',[('  CourtOrder,\n  EditionRef,\n  EditionUnknown,\n','  CourtOrder,\n  DeletionGround,\n  EditionRef,\n  EditionUnknown,\n')])
s=open(B+'docket/test/workers/orders.cases.ts').read()
i=s.index('const deletion = (of: string'); j=s.index('});\n',i)+4
s=s[:i]+'''type Of<What> = Extract<C.DeletionAsked, { readonly what: What }>;
const BECAUSE = { is: "unlawful_to_hold" } as const;
const why = { place: "deletion", reason: "It showed something nobody may hold." } as const;
/** The deletion of the minutes from an edition of a case. */
const deletion = (of: string, over: Partial<Of<{ readonly material: string; readonly from: number }>> = {}) =>
  ({ ...why, case: of, what: { material: fileOf(MINUTES), from: 1 }, ground: BECAUSE, ...over }) as C.DeletionAsked;
const copyDeletion = (of: string, copyOf: number): C.DeletionAsked => ({
  ...why,
  case: of,
  what: { copyOf },
  ground: BECAUSE,
});
const byOrder = (of: string, entry: number) => ({ is: "court_order", order: { case: of, entry } }) as const;
const wholeDeletion = (of: string, ground: ReturnType<typeof byOrder>): C.DeletionAsked => ({
  ...why,
  case: of,
  what: { edition: 1 },
  ground,
});
'''+s[j:]
open(B+'docket/test/workers/orders.cases.ts','w').write(s)
sub(B+'docket/test/workers/orders.cases.ts',[
(M+'''  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "an edition with unlawful material is deleted whole; its owner is told first what goes and what stays, and others after":
''',D+'''  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "an unlawful document is destroyed in an edition that stays; its owner is told first what goes and what stays, and others after":
'''),
('''      const asked = deletion(one.case, { what: { edition: two.edition } });
''','''      const asked = deletion(one.case, { what: { material: fileOf(MINUTES), from: two.edition } });
'''),
('''      assert.deepEqual(told.whole, {
        edition: 2,
        materials: [fileOf("The port's budget for the year.\\n")],
        findings: [
          { inquiry: one.finding.question, touched: true },
          { inquiry: other.question, touched: false },
        ],
      });
''','''      assert.deepEqual(told.document, {
        from: [{ edition: 2, material: fileOf(MINUTES), findings: [one.finding.question] }],
        otherForms: [],
        neverWhole: true,
      });
      assert.equal(told.whole, null);
'''),
('''      assert.ok(told.goes > 0 && told.stays.some(({ cause }) => !cause));
''','''      assert.ok(told.goes > 0, "the archive that holds it");
'''),
('''      assert.equal(editionAt(w, one.case, 2).document.shown, "deleted");
''','''      assert.equal(editionAt(w, one.case, 2).document.shown, "whole", "and it stays readable");
      assert.deepEqual(
        editionAt(w, one.case, 2).standing.stamps.map(({ is }) => is),
        ["document_deleted"],
      );
'''),
('''      await remove(w, deletion(theirs.case), "cy");
      assert.deepEqual(await still("cy"), [], "it leaves by an act of its own owner's");
''','''      const budget = deletion(one.case, { what: { material: fileOf("The port's budget for the year.\\n"), from: 2 } });
      await remove(w, budget);
      assert.equal((await still("bo")).length, 1, "another document's deletion leaves it");
      await remove(w, deletion(theirs.case), "cy");
      assert.deepEqual(await still("cy"), [], "it leaves by an act of its own owner's");
'''),
('deletion(of, { what: { copyOf: 1 }, ground: { unlawful: [fileOf(letter)] } })','copyDeletion(of, 1)'),
('''  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an order is a ground only where it requires deletion and reaches what is named, on whichever docket it stands":
''','''  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
'''+M+'''  "an order is a ground only where it requires deletion and names what goes, a document on whichever docket it stands":
'''),
('''      const on = (entry: number) => deletion(one.case, { ground: { courtOrder: { case: one.case, entry } } });
''','''      const on = (entry: number) => deletion(one.case, { ground: byOrder(one.case, entry) });
'''),
('''      const { told } = await remove(w, { ...on(entered.entry), case: theirs.case }, "cy");
''','''      const whole = (entry: number) => wholeDeletion(one.case, byOrder(one.case, entry));
      assert.equal(await w.refused("bo", C.beforeDeletion, whole(entered.entry)), "order_not_fitting");
      assert.equal(
        await w.refused("bo", C.beforeDeletion, { ...whole(entered.entry), ground: BECAUSE }),
        "arguments_malformed",
      );
      const { told } = await remove(w, { ...on(entered.entry), case: theirs.case } as C.DeletionAsked, "cy");
'''),
('''      assert.deepEqual([told.whole?.materials, told.whole?.findings.map(({ touched }) => touched)], [[], [true]]);
''','''      assert.deepEqual(
        told.document?.from.map(({ edition, findings }) => [edition, findings.length]),
        [[1, 1]],
      );
'''),
('''      // One that has the whole edition deleted leaves what may be published again for the owner to read.
      const whole = { effect: "delete", parts: [{ part: "edition" }] } as const;
      const last = await enter(w, ordering(one.case, document, { order: whole, says: "All of it." }));
      const rest = (await w.done("bo", C.beforeDeletion, on(last.entry))) as unknown as C.DeletionTold;
      assert.deepEqual(rest.whole, { edition: 1, materials: [], findings: [] });
''','''      // One that names the whole edition tells what a later one could bring again: all that it names by no part besides.
      const all = async (parts: Parameters<typeof ordering>[2] extends infer _ ? readonly object[] : never) => {
        const order = { effect: "delete", parts } as never;
        const last = await enter(w, ordering(one.case, document, { order, says: "All of it." }));
        const rest = (await w.done("bo", C.beforeDeletion, whole(last.entry))) as unknown as C.DeletionTold;
        assert.equal(rest.document, null);
        return rest.whole;
      };
      const inquiry = one.finding.question;
      assert.deepEqual(await all([{ part: "edition" }]), {
        edition: 1,
        materials: [fileOf(MINUTES)],
        findings: [{ inquiry, touched: false }],
      });
      assert.deepEqual(await all([{ part: "edition" }, ...parts]), {
        edition: 1,
        materials: [],
        findings: [{ inquiry, touched: true }],
      });
'''),
('''await remove(w, deletion(on, { ground: await deletionOrdered(w, on) }));''','''await remove(w, wholeDeletion(on, await deletionOrdered(w, on)));'''),
('''    const asked = deletion(of, { what: { copyOf: 1 }, ground: { unlawful: [copy] } });
    const wrong = { unlawful: [fileOf(MINUTES)] } as const;
    assert.equal(await w.refused("bo", C.beforeDeletion, { ...asked, ground: wrong }), "nothing_carried");
    assert.equal(await w.refused("bo", C.beforeDeletion, { ...asked, what: { copyOf: 4 } }), "entry_unknown");
''','''    const asked = copyDeletion(of, 1);
    assert.equal(await w.refused("bo", C.beforeDeletion, copyDeletion(of, 4)), "entry_unknown");
'''),
('''      await w.refused("bo", C.beforeDeletion, { ...asked, what: { copyOf: placed.entry } }),
''','''      await w.refused("bo", C.beforeDeletion, copyDeletion(of, placed.entry)),
'''),
])
sub(B+'docket/test/workers/support.ts',[
('of: EditionRef["case"]): Promise<C.DeletionAsked["ground"]> {','of: EditionRef["case"]) {'),
])
sub(B+'import/test/workers/docket.cases.ts',[
('''    await theirs.place({ kind: "deletion", ground: { is: "unlawful_to_hold" }, reason: "It held a sealed file." });
''','''    const ground = { is: "court_order", order: { case: at.case, entry: 1 } };
    await theirs.place({ kind: "deletion", ground, reason: "A judge ordered it deleted." });
'''),
('''      ["unlawful_to_hold", "It held a sealed file.", 3],
''','''      ["court_order", "A judge ordered it deleted.", 3],
'''),
('''    assert.equal(item?.summary.values.ground, "unlawful_to_hold");
''','''    assert.equal(item?.summary.values.ground, "court_order");
'''),
])
