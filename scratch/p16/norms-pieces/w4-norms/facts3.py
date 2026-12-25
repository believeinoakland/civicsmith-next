exec(open('/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms/facts2.py').read().split("s=open(")[0] if False else '')
import os
os.chdir('/home/user/w4-norms/packages/substrate')
def ed(f,*prs):
    s=open(f).read()
    for a,b,*n in prs:
        k=n[0] if n else 1
        assert s.count(a)==k,(f,a,s.count(a))
        s=s.replace(a,b)
    open(f,'w').write(s)
ed('norms/src/facts.ts',('  layer: Layer,\n','  layer: Layer | undefined,\n'),
 ('  if (validator === undefined) return','  if (layer === undefined || validator === undefined) return'),
 ('state.layerOf(row)','state.kinds.get(kindOf(row))?.layer'),('layer.registration.detail.force','layer?.registration.detail.force'))
ed('norms/src/beside.ts',('state.layerOf(row)','state.kinds.get(kindOf(row))?.layer'),('layer.registration.detail.adoption','layer?.registration.detail.adoption'))
ed('norms/src/relations.ts',('import { accept, POSITION_MALFORMED, refuse } from "./outcome.ts";\n','import { accept, POSITION_MALFORMED, refuse } from "./outcome.ts";\nimport { textRefused, toldPart } from "./refusals.ts";\n'))
ed('norms/src/declare-norm.ts',('if (!judged.ok) return refuse("detail_refused");','if (!judged.ok) return detailRefused(registered.layer, judged.code);'),
('import { accept, refuse } from "./outcome.ts";','import { accept, refuse } from "./outcome.ts";\nimport { detailRefused, textRefused } from "./refusals.ts";'))

# contract
ed('norms/contract.ts',
('''/** A citation, reason, statement or search place is blank or past its limit, or a citation is not on one line. */
export type TextMalformed = "text_malformed";
''','''/** Which part of what an act was given a refusal of its concerns, or what a passage had to lie in: a code that the
 *  refusal tells in `facts` with this package as its `owner`. An issuer's name, a place searched, a request for records;
 *  a portion's passage, or what it requires; a relation's ends; a norm's held text, or its portion's own passage. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type RefusedPart =
  | "citation"
  | "reason"
  | "issuer_name"
  | "search_place"
  | "search_request"
  | "passage"
  | "requirement"
  | "from"
  | "to"
  | "whole_text"
  | "portion_passage";

/** A citation, reason, statement or search place is blank or past its limit, or a citation is not on one line. An act
 *  here or of `substrate/norm-binding` tells which (`facts`: `field`), and of one past its limit its characters and
 *  the limit (`size`, `bound`). */
export type TextMalformed = "text_malformed";
'''),
('''/** A layer's validator refused the detail; the detail carries the layer's code (`layerCode`) where the item's answer
 *  has a place for one (an op's refusal names documents, bounds and holds, and has none for a layer's code). */
''','''/** A layer's validator refused the detail; the refusal tells the layer's code (`facts`: `reason`, the layer its
 *  `owner`), which `writeRelation`'s carries as `layerCode` too. */
'''),
('''/** A passage is not part of the text it must lie in: a portion's passage, or a requirement's, not part of the norm's
 *  held text (the detail names which, where the item's answer carries one); a force's citation not part of its
 *  provision's own passage; or an imposition's (`substrate/norm-binding`) not part of the imposing law's held text, or
 *  of the portion named. */
''','''/** A passage is not part of the text it must lie in: a portion's passage, or a requirement's, not part of the norm's
 *  held text (`facts` tells which: `field`, and a requirement's `number`, the first being 1); a force's citation not
 *  part of its provision's own passage; or an imposition's (`substrate/norm-binding`) not part of the imposing law's
 *  held text, or of the portion named (of either, `facts` tells which it had to lie in: `bound`). */
'''),
('the detail names which end (`end`). */','the refusal tells which end (`facts`: `field`),\n *  which `writeRelation`\'s carries as `end` too. */'),
('''  | ReleaseNotOwner
  | ProjectsUnreadable
> = releaseNormImpl''','''  | ReleaseNotOwner
  | ProjectsUnreadable,
  OffendingItems
> = releaseNormImpl'''),
('''  RelationKindUnregistered | NormUnknown | PassageUnknown | DetailRefused | DetailNotTaken
> =''','''  RelationKindUnregistered | NormUnknown | PassageUnknown | DetailRefused | DetailNotTaken,
  OffendingItems
> ='''),
('=> Outcome<JsonValue, NormUnknown | DetailRefused | DetailNotTaken> =','=> Outcome<JsonValue, NormUnknown | DetailRefused | DetailNotTaken, OffendingItems> ='),
)

# binding
open('norm-binding/src/refusals.ts','w').write('''// What a refusal of a text tells beyond its code, in `facts` as `kernel/ops` passes it on, so whoever reads it learns
// what is wrong.
import type { Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { RefusedPart } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { NORMS_PACKAGE, PACKAGE_NAME } from "./declare.ts";
import { refuse } from "./outcome.ts";
import { charactersOf } from "./shapes.ts";

/** A part named by its code, which is norms' own, told as norms'. */
export const toldPart = (name: "field" | "bound", code: RefusedPart): RefusalFact => ({
  name,
  code,
  owner: NORMS_PACKAGE,
});

/** Refuses a text, naming which of the act's texts it is; of one past its limit it tells the size and the limit, in
 *  characters, and never the text. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textRefused(
  field: "citation" | "reason" | "issuer_name" | C.ProposalText,
  given: unknown,
  max: number,
): Refused<"text_malformed", OffendingItems> {
  const which: RefusalFact =
    field === "why" ? { name: "field", code: field, owner: PACKAGE_NAME } : toldPart("field", field);
  const size = charactersOf(given);
  const over = size > max ? [{ name: "size", value: size }, { name: "bound", value: max }] : [];
  return refuse<"text_malformed", OffendingItems>("text_malformed", { facts: [which, ...over] });
}
''')
T='refuse("text_malformed")'
s=open('norm-binding/src/facts.ts').read()
assert s.count('if (reason === null) return '+T)==4
for g in ('a.reason','a.reason','args.value.reason','args.value.reason'):
    s=s.replace('if (reason === null) return '+T,'if (reason === null) return textRefused("reason", %s, REASON_MAX)'%g,1)
open('norm-binding/src/facts.ts','w').write(s)
ed('norm-binding/src/facts.ts',
('  if (!detail.ok) return refuse(detail.code);','  if (!detail.ok) return detail;'),
('  if (!within(cites, law.held.text)) return refuse("portion_not_in_text");\n','  if (!within(cites, law.held.text))\n    return refuse("portion_not_in_text", { facts: [toldPart("bound", "whole_text")] });\n'),
('  if (provision !== null && !within(cites, [provision.value.passage])) return refuse("portion_not_in_text");\n','  if (provision !== null && !within(cites, [provision.value.passage]))\n    return refuse("portion_not_in_text", { facts: [toldPart("bound", "portion_passage")] });\n'),
)
import re
f='norm-binding/src/proposals.ts'
s=open(f).read()
i=s.index('function judged(state'); j=s.index('/** A proposal as held, with who')
b=s[i:j]
b=b.replace('value: unknown): C.NormsProposal | Judged {','value: unknown): Outcome<C.NormsProposal, Judged, OffendingItems> {')
b=b.replace('    if (citation === null || LINE_BREAK.test(citation) || reason === null) return "text_malformed";','    if (citation === null || LINE_BREAK.test(citation)) return textRefused("citation", p.citation, CITATION_MAX);\n    if (reason === null) return textRefused("why", p.why, REASON_MAX);')
b=b.replace('if (reason === null) return "text_malformed"','if (reason === null) return textRefused("why", p.why, REASON_MAX)')
b=b.replace('''      const name = isObject(issuer) && keysAre(issuer, ["name"]) && memberText(issuer.name, NAME_MAX) !== null;
      if (!entity && !name) return "arguments_malformed";
''','''      const name = isObject(issuer) && keysAre(issuer, ["name"]);
      if (!entity && !name) return "arguments_malformed";
      if (name && memberText(issuer.name, NAME_MAX) === null) return textRefused("issuer_name", issuer.name, NAME_MAX);
''')
b=re.sub(r'return "(\w+)"',r'return refuse("\1")',b)
b=re.sub(r'\n    return \{\n(.*?)\n    \};\n',r'\n    return accept({\n\1\n    });\n',b,flags=re.S)
b=b.replace('    return { force: { norm: p.norm as NormId, path: path.path, force: p.force as Force, cites, why: reason } };','    return accept({ force: { norm: p.norm as NormId, path: path.path, force: p.force as Force, cites, why: reason } });')
s=s[:i]+b+s[j:]
open(f,'w').write(s)
ed(f,
('''  const proposal = judged(state, ctx, args.value.proposal);
  if (typeof proposal === "string") return refuse(proposal);
''','''  const read = judged(state, ctx, args.value.proposal);
  if (!read.ok) return read;
  const proposal = read.value;
'''),
('if (memberText(args.value.reason, REASON_MAX) === null) return refuse("text_malformed");','if (memberText(args.value.reason, REASON_MAX) === null)\n    return textRefused("reason", args.value.reason, REASON_MAX);'),
('''  const content = uptake.value.uptake === "as_proposed" ? held : judged(state, ctx, uptake.value.content);
  if (typeof content === "string") return refuse(content);
''','''  const read = uptake.value.uptake === "as_proposed" ? accept(held) : judged(state, ctx, uptake.value.content);
  if (!read.ok) return read;
  const content = read.value;
'''),
('import { named, proposalRow, proposalSeen } from "./proposal-sight.ts";\n','import { named, proposalRow, proposalSeen } from "./proposal-sight.ts";\nimport { textRefused } from "./refusals.ts";\n'),
)
