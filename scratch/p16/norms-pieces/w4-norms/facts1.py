import re,os
os.chdir('/home/user/w4-norms/packages/substrate')
def ed(f,*prs):
    s=open(f).read()
    for a,b,*n in prs:
        k=n[0] if n else 1
        assert s.count(a)==k,(f,a,s.count(a))
        s=s.replace(a,b)
    open(f,'w').write(s)

common='''
/** A text that is blank, past its limit or in a form it may not have, by which of the act's texts it is; of one past its
 *  limit, its size and the limit, in characters, and never the text. */
'''
open('norms/src/refusals.ts','w').write('''// What a refusal tells beyond its code, in `facts` as `kernel/ops` passes it on, so whoever reads it learns what is wrong.
import type { Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { refuse } from "./outcome.ts";
import { charactersOf } from "./shapes.ts";

/** A part named by its code. The owner is always stated, since another package's op may pass the refusal on. */
export const toldPart = (name: "field" | "bound", code: C.RefusedPart): RefusalFact => ({
  name,
  code,
  owner: PACKAGE_NAME,
});

/** Refuses a text, naming which of the act's texts it is; of one past its limit it tells the size and the limit, in
 *  characters, and never the text. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textRefused(field: C.RefusedPart, given: unknown, max: number): Refused<"text_malformed", OffendingItems> {
  const size = charactersOf(given);
  const over = size > max ? [{ name: "size", value: size }, { name: "bound", value: max }] : [];
  return refuse<"text_malformed", OffendingItems>("text_malformed", { facts: [toldPart("field", field), ...over] });
}
''')
shape=('''  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length === 0 || [...trimmed].length > max ? null : trimmed;
}
''','''  if (typeof value !== "string") return null;
  const size = charactersOf(value);
  return size === 0 || size > max ? null : value.trim();
}

/** How many characters a member's text holds, trimmed; none where it is not text. */
export const charactersOf = (value: unknown): number => (typeof value === "string" ? [...value.trim()].length : 0);
''')
ed('norms/src/shapes.ts',shape)
ed('norm-binding/src/shapes.ts',shape)

T='refuse("text_malformed")'
ed('norms/src/facts.ts',
 ('if (reason === null) return '+T,'if (reason === null) return textRefused("reason", args.value.reason, REASON_MAX)',3),
 ('''export function judgedDetail<J, V extends JsonValue | C.NamedDetail>(
''','''export function judgedDetail<J, V extends JsonValue | C.NamedDetail>(
  layer: Layer | undefined,
'''),
 ('''  { readonly end?: "from" | "to"; readonly layerCode?: string }
''','''  { readonly end?: "from" | "to"; readonly layerCode?: string } & OffendingItems
'''),
 ('''  return answer.ok ? accept(answer.value) : refuse("detail_refused", { layerCode: answer.code });
''','''  if (answer.ok) return accept(answer.value);
  const why = { name: "reason", code: answer.code, ...(layer === undefined ? {} : { owner: layer.name }) };
  return refuse("detail_refused", { layerCode: answer.code, facts: [why] });
'''),
 ('''/** The judgment of a fact's detail by the layer of the norm's kind: what to hold, or the refusal. A layer that gives
 *  no validator takes no detail. */
''','''/** The judgment of a fact's detail by the layer of the norm's kind: what to hold, or the refusal, which tells the
 *  layer's own code as that layer's. A layer that gives no validator takes no detail. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
'''),
 ('''  if (!checkPortion(portion, held as never).ok) return refuse("portion_not_in_text");
''','''  const inText = checkPortion(portion, held as never);
  if (!inText.ok) {
    const { which } = inText;
    const facts =
      which === "passage"
        ? [toldPart("field", "passage")]
        : [toldPart("field", "requirement"), { name: "number", value: which + 1 }];
    return refuse("portion_not_in_text", { facts });
  }
'''),
 ('''  if (own === null || !within(cites, held) || !within(cites, [own])) return refuse("portion_not_in_text");
''','''  if (!within(cites, held)) return refuse("portion_not_in_text", { facts: [toldPart("bound", "whole_text")] });
  if (own === null || !within(cites, [own]))
    return refuse("portion_not_in_text", { facts: [toldPart("bound", "portion_passage")] });
'''),
 ('''  const judged = judgedDetail(
    layer?.reg''','''  const judged = judgedDetail(
    layer,
    layer?.reg'''),
 ('  if (!judged.ok) return refuse(judged.code);\n','  if (!judged.ok) return judged;\n'),
 ('import { lastRetrievalDay }','import { textRefused, toldPart } from "./refusals.ts";\nimport { lastRetrievalDay }'),
 ('import { isMember, type NormsState }','import { isMember, type Layer, type NormsState }'),
)
ed('norms/src/relations.ts',
 ('if (reason === null) return '+T,'if (reason === null) return textRefused("reason", relation.reason, REASON_MAX)',3),
 ('if (code === "reason_missing") return '+T,'if (code === "reason_missing") return textRefused("reason", release.reason, REASON_MAX)'),
 ('return refuse("relation_ends_refused", { end: "from" as const });','return refuse("relation_ends_refused", { end: "from" as const, facts: [toldPart("field", "from")] });'),
 ('  if (info.to !== null && !info.to.includes(kindOf(to))) return refuse("relation_ends_refused", { end: "to" as const });','  if (info.to !== null && !info.to.includes(kindOf(to)))\n    return refuse("relation_ends_refused", { end: "to" as const, facts: [toldPart("field", "to")] });'),
 ('''  { readonly end?: "from" | "to"; readonly layerCode?: string }
> {''','''  RelationDetail
> {'''),
 ('''  const judged = judgedDetail(
''','''  const judged = judgedDetail(
    layer,
'''),
 ('''  | "release_not_owner"
  | "projects_unreadable"
> {''','''  | "release_not_owner"
  | "projects_unreadable",
  OffendingItems
> {'''),
)
s=open('norms/src/relations.ts').read()
i=s.index('function overrideJudged'); j=s.index('export function releaseNorm')
s=s[:i]+s[i:j].replace('relation.reason, REASON','override.reason, REASON')+s[j:].replace('relation.reason, REASON','release.reason, REASON')
open('norms/src/relations.ts','w').write(s)
ed('norms/src/beside.ts',
 ('const { items, heldFor, outside } = refusal;','const { items, heldFor, outside, facts } = refusal;'),
 ('''    ...(outside === undefined ? {} : { outside }),
''','''    ...(outside === undefined ? {} : { outside }),
    ...(facts === undefined ? {} : { facts }),
'''),
 ('C.DetailRefused | C.DetailNotTaken\n> {','C.DetailRefused | C.DetailNotTaken,\n  OffendingItems\n> {'),
 ('  if (!judged.ok) return refuse(judged.code);\n','  if (!judged.ok) return refuse(judged.code, named(judged));\n'),
 ('Outcome<JsonValue, C.NormUnknown | C.DetailRefused | C.DetailNotTaken> {','Outcome<JsonValue, C.NormUnknown | C.DetailRefused | C.DetailNotTaken, OffendingItems> {'),
 ('''  const judged = judgedDetail(
    state.kinds.get(kindOf(row))?.layer.registration''','''  const layer = state.kinds.get(kindOf(row))?.layer;
  const judged = judgedDetail(
    layer,
    layer?.registration'''),
 (' : refuse(judged.code);\n}',' : refuse(judged.code, named(judged));\n}'),
 ("which end, and its own code. */","which end, and its layer's code, each of which `facts` tells too. */"),
)
ed('norms/src/declare-norm.ts',
 ('type Judged<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: Codes };','type Judged<T> = Outcome<T, Codes, OffendingItems>;'),
 ('name === null ? '+T,'name === null ? textRefused("issuer_name", value.name, NAME_MAX)'),
 ('if (words === null) return '+T,'if (words === null) return textRefused("search_place", place, NAME_MAX)'),
 ('request === null) return '+T,'request === null) return textRefused("search_request", search.request, NAME_MAX)'),
 ('  if (citation === null || LINE_BREAK.test(citation) || reason === null) return '+T+';','  if (citation === null || LINE_BREAK.test(citation)) return textRefused("citation", a.citation, CITATION_MAX);\n  if (reason === null) return textRefused("reason", a.reason, REASON_MAX);'),
 ('    if (!judged.ok) return refuse(judged.code);\n','    if (!judged.ok) return judged;\n'),
)
