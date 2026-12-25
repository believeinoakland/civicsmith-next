import re,os
os.chdir('/home/user/w4-norms/packages/substrate')
def ed(f,*prs):
    s=open(f).read()
    for a,b,*n in prs:
        k=n[0] if n else 1
        assert s.count(a)==k,(f,a,s.count(a))
        s=s.replace(a,b)
    open(f,'w').write(s)
s=open('norms/src/refusals.ts').read()
s=s.replace('import { refuse } from "./outcome.ts";\nimport { charactersOf } from "./shapes.ts";','import { refuse } from "./outcome.ts";\nimport { charactersOf } from "./shapes.ts";\nimport type { Layer } from "./state.ts";')
s+='''
/** Refuses a detail its layer's validator refused, with the layer's own code told as that layer's. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function detailRefused(
  layer: Layer,
  code: string,
): Refused<"detail_refused", { readonly layerCode: string } & OffendingItems> {
  return refuse<"detail_refused", { readonly layerCode: string } & OffendingItems>("detail_refused", {
    layerCode: code,
    facts: [{ name: "reason", code, owner: layer.name }],
  });
}
'''
open('norms/src/refusals.ts','w').write(s)
ed('norms/src/facts.ts',
('''export function judgedDetail<J, V extends JsonValue | C.NamedDetail>(
  layer: Layer | undefined,
''','''export function judgedDetail<J, V extends JsonValue | C.NamedDetail>(
  layer: Layer,
'''),
('''  if (answer.ok) return accept(answer.value);
  const why = { name: "reason", code: answer.code, ...(layer === undefined ? {} : { owner: layer.name }) };
  return refuse("detail_refused", { layerCode: answer.code, facts: [why] });
''','''  return answer.ok ? accept(answer.value) : detailRefused(layer, answer.code);
'''),
('''// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
''',''),
('import { textRefused, toldPart }','import { detailRefused, textRefused, toldPart }'),
('''  const layer = state.kinds.get(kindOf(row))?.layer;
''','''  const layer = state.layerOf(row);
'''),
('layer?.reg','layer.reg'),
)
ed('norms/src/beside.ts',('  const layer = state.kinds.get(kindOf(row))?.layer;','  const layer = state.layerOf(row);'),('layer?.reg','layer.reg'))
ed('norms/src/relations.ts',('import { accept, refuse } from "./outcome.ts";','import { accept, refuse } from "./outcome.ts";\nimport { textRefused, toldPart } from "./refusals.ts";'))
ed('norms/src/declare-norm.ts',('if (!judged.ok) return refuse("detail_refused");','if (!judged.ok) return detailRefused(registered.layer, judged.code);'),
('import { accept, refuse } from "./outcome.ts";','import { accept, refuse } from "./outcome.ts";\nimport { detailRefused, textRefused } from "./refusals.ts";'))
