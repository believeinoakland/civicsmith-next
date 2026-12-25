import os
os.chdir('/home/user/w4-norms/packages/substrate')
def ed(f,*prs):
    s=open(f).read()
    for a,b,*n in prs:
        k=n[0] if n else 1
        assert s.count(a)==k,(f,a,s.count(a))
        s=s.replace(a,b)
    open(f,'w').write(s)
s=open('norms/src/relations.ts').read()
i=s.index('      if (code === "reason_missing")'); j=s.index('      throw new TypeError(`norms: the record refused a release')
s=s[:i]+s[j:]
open('norms/src/relations.ts','w').write(s)

helper='''
/** A refusal by the code, and what it tells of why: each fact by its name with its value, or its code and the package
 *  whose code it is. */
export function refusedTelling<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  code: string,
  facts: readonly object[],
  label?: string,
): void {
  refusedWith(outcome, code, label);
  assert.deepEqual((outcome as { readonly facts?: unknown }).facts, facts, label);
}

/** A part of what an act was given, or what a passage had to lie in, as a refusal tells it by the norms core's code. */
export const toldPart = (name: "field" | "bound", code: string) => ({
  name,
  code,
  owner: "@civicsmith/substrate-norms",
});
'''
anchor='\nexport type TestClock ='
for f in ('norms/test/workers/support.ts','norm-binding/test/workers/support.ts'):
    ed(f,(anchor,helper+anchor))

ed('norms/test/workers/declare.cases.ts',
('''    refusedWith(
      await act(w, declareNorm, declaration(whole(doc), { kind: "policy", detail: { bad: true } })),
      "detail_refused",
    );
''','''    refusedTelling(
      await act(w, declareNorm, declaration(whole(doc), { kind: "policy", detail: { bad: true } })),
      "detail_refused",
      [{ name: "reason", code: "POLCODE", owner: "@civicsmith/substrate-policies" }],
    );
'''),
('''    const cases: [Record<string, unknown>, string][] = [
''','''    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    const noWork = { places: ["The clerk's office"], request: null, answer: null };
    const notFound = (over: object) => ({ held: { state: "not_found", search: { ...noWork, ...over } } });
    const texts: [Record<string, unknown>, object[]][] = [
      [{ citation: "  " }, [toldPart("field", "citation")]],
      ...["\\n", "\\r", "\\u2028", "\\u2029"].map((mark): [Record<string, unknown>, object[]] => [
        { citation: `Harbor Code${mark}5` },
        [toldPart("field", "citation")],
      ]),
      [{ reason: "" }, [toldPart("field", "reason")]],
      [
        { reason: ` ${"x".repeat(2001)} ` },
        [toldPart("field", "reason"), { name: "size", value: 2001 }, { name: "bound", value: 2000 }],
      ],
      [{ issuer: { name: " " } }, [toldPart("field", "issuer_name")]],
      [notFound({ places: [" "] }), [toldPart("field", "search_place")]],
      [notFound({ request: "" }), [toldPart("field", "search_request")]],
    ];
    for (const [over, facts] of texts)
      refusedTelling(
        await act(w, declareNorm, declaration(whole(doc), over), w.ctx.bo),
        "text_malformed",
        facts,
        JSON.stringify(over).slice(0, 80),
      );
    const cases: [Record<string, unknown>, string][] = [
'''),
('''      [{ citation: "  " }, "text_malformed"],
      ...["\\n", "\\r", "\\u2028", "\\u2029"].map((mark): [Record<string, unknown>, string] => [
        { citation: `Harbor Code${mark}5` },
        "text_malformed",
      ]),
      [{ reason: "" }, "text_malformed"],
      [{ reason: "x".repeat(2001) }, "text_malformed"],
      [{ issuer: { name: " " } }, "text_malformed"],
''',''),
('  refusedWith,\n','  refusedTelling,\n  refusedWith,\n'),
)
ed('norms/test/workers/facts.cases.ts',
('''    refusedWith(
      await act(w, holdPortion, { norm: n.id, path: "12(b)", passage: page(doc, 5), requires: [] }),
      "portion_not_in_text",
    );
    refusedWith(
      await act(w, holdPortion, { norm: n.id, path: "12(b)", passage: page(doc, 0), requires: [page(doc, 7)] }),
      "portion_not_in_text",
    );
''','''    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    refusedTelling(
      await act(w, holdPortion, { norm: n.id, path: "12(b)", passage: page(doc, 5), requires: [] }),
      "portion_not_in_text",
      [toldPart("field", "passage")],
    );
    const requires = [page(doc, 1), page(doc, 7)];
    refusedTelling(
      await act(w, holdPortion, { norm: n.id, path: "12(b)", passage: page(doc, 0), requires }),
      "portion_not_in_text",
      [toldPart("field", "requirement"), { name: "number", value: 2 }],
    );
'''),
('refusedWith(await act(w, recordForce, { ...args, cites: whole(other) }), "portion_not_in_text");','refusedTelling(await act(w, recordForce, { ...args, cites: whole(other) }), "portion_not_in_text", [\n      toldPart("bound", "whole_text"),\n    ]);'),
('refusedWith(await act(w, recordForce, { ...force, cites: page(doc, 1) }), "portion_not_in_text");','refusedTelling(await act(w, recordForce, { ...force, cites: page(doc, 1) }), "portion_not_in_text", [\n      toldPart("bound", "portion_passage"),\n    ]);'),
('  refusedWith,\n','  refusedTelling,\n  refusedWith,\n'),
)
ed('norms/test/workers/relations.cases.ts',
('refusedWith(ends, "relation_ends_refused");','refusedTelling(ends, "relation_ends_refused", [toldPart("field", "from")]);'),
('refusedWith(toEnd, "relation_ends_refused");','refusedTelling(toEnd, "relation_ends_refused", [toldPart("field", "to")]);'),
('refusedWith(detail, "detail_refused");','refusedTelling(detail, "detail_refused", [\n      { name: "reason", code: "edition_missing", owner: "@civicsmith/substrate-standards" },\n    ]);'),
('refusedWith(releaseNorm(w.layers.policies, w.ctx.ada, { ...release, reason: " " }), "text_malformed");','refusedTelling(releaseNorm(w.layers.policies, w.ctx.ada, { ...release, reason: " " }), "text_malformed", [\n      toldPart("field", "reason"),\n    ]);'),
('  refusedWith,\n','  refusedTelling,\n  refusedWith,\n'),
)
ed('norms/test/workers/beside.cases.ts',
('"a refusal of what is taken up names the document and why, and no layer\'s own code"','"a refusal of what is taken up names the document and why, and tells a layer\'s own code as that layer\'s"'),
('''      ok: false,
      code: "detail_refused",
    });''','''      ok: false,
      code: "detail_refused",
      facts: [{ name: "reason", code: "edition_missing", owner: "@civicsmith/substrate-standards" }],
    });'''),
)
ed('norm-binding/test/workers/proposals.cases.ts',
('refusedWith(await propose(w, 1, proposedNorm(doc, { citation: "Harbor Code\\n5" })), "text_malformed");','''// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    refusedTelling(await propose(w, 1, proposedNorm(doc, { citation: "Harbor Code\\n5" })), "text_malformed", [
      toldPart("field", "citation"),
    ]);
    refusedTelling(await propose(w, 1, proposedNorm(doc, { issuer: { name: "x".repeat(501) } })), "text_malformed", [
      toldPart("field", "issuer_name"),
      { name: "size", value: 501 },
      { name: "bound", value: 500 },
    ]);'''),
('refusedWith(await propose(w, 1, proposedNorm(doc, { why: "" })), "text_malformed");','refusedTelling(await propose(w, 1, proposedNorm(doc, { why: "" })), "text_malformed", [\n      { name: "field", code: "why", owner: "@civicsmith/substrate-norm-binding" },\n    ]);'),
('refusedWith(await accept(w, p1, { reason: " " }), "text_malformed");','refusedTelling(await accept(w, p1, { reason: " " }), "text_malformed", [toldPart("field", "reason")]);'),
('  refusedWith,\n','  refusedTelling,\n  refusedWith,\n'),
)
ed('norm-binding/test/workers/facts.cases.ts',
('refusedWith(await act(w, recordImposition, { ...args, cites: whole(doc) }), "portion_not_in_text");','refusedTelling(await act(w, recordImposition, { ...args, cites: whole(doc) }), "portion_not_in_text", [\n      toldPart("bound", "whole_text"),\n    ]);'),
('refusedWith(await act(w, recordImposition, { ...imposition, cites: page(doc, 1) }), "portion_not_in_text");','refusedTelling(await act(w, recordImposition, { ...imposition, cites: page(doc, 1) }), "portion_not_in_text", [\n      toldPart("bound", "portion_passage"),\n    ]);'),
('  refusedWith,\n','  refusedTelling,\n  refusedWith,\n'),
)
ed('norm-binding/test/workers/named-relations.cases.ts',
('refusedWith(await propose(2, kinds.incorporates as string, standard, null, w.ctx.ann), "detail_refused");','refusedTelling(await propose(2, kinds.incorporates as string, standard, null, w.ctx.ann), "detail_refused", [\n        { name: "reason", code: "edition_missing", owner: "@civicsmith/substrate-standards" },\n      ]);'),
('  refusedWith,\n','  refusedTelling,\n  refusedWith,\n'),
)
for f in ('norms/test/workers/declare.cases.ts','norms/test/workers/facts.cases.ts','norms/test/workers/relations.cases.ts','norm-binding/test/workers/proposals.cases.ts','norm-binding/test/workers/facts.cases.ts'):
    s=open(f).read()
    k=s.index('} from "./support.ts"'); s=s[:k]+'  toldPart,\n'+s[k:]; open(f,'w').write(s)
