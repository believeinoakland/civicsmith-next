import re
def sub(f,pairs):
    s=open(f).read()
    for a,b,*n in pairs:
        c=s.count(a); want=n[0] if n else 1
        assert c==want,(f,a,c)
        s=s.replace(a,b)
    open(f,'w').write(s)
s=open('shapes.ts').read()
a=s.index('/** The keys, anywhere in a value from outside, that name'); b=s.index('/** A passage from outside, or `null`')
s=s[:a]+'''/** The keys, anywhere in a value from outside, that name an amount: an obligation never holds one. */
const AMOUNT_KEYS = ["amount", "amounts", "sum", "total", "figure", "value_amount", "as_read", "currency"] as const;
export type AmountKey = (typeof AMOUNT_KEYS)[number];

/** The first key in a value from outside that names an amount, or `null`. */
export function amountKey(value: unknown, depth = 0): AmountKey | null {
  if (depth > DEPTH_MAX) return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = amountKey(item, depth + 1);
      if (found !== null) return found;
    }
    return null;
  }
  if (!isObject(value)) return null;
  for (const [key, item] of Object.entries(value)) {
    const found = AMOUNT_KEYS.find((one) => one === key) ?? amountKey(item, depth + 1);
    if (found !== null) return found;
  }
  return null;
}

'''+s[b:]
open('shapes.ts','w').write(s)
s=open('fields.ts').read()
a=s.index('export function readFields'); 
head,tail=s[:a],s[a:]
head=head.replace('| ShapeCode {','| Misshapen {').replace('| null | ShapeCode','| null | Misshapen').replace('string | ShapeCode','string | Misshapen')
tail=tail.replace('export function readFields(value: unknown): ObligationFields | ShapeCode','export function readFields(value: unknown): ObligationFields | Misshapen',1)
open('fields.ts','w').write(head+tail)
sub('fields.ts',[
('''/** The codes judging''','''/** Why a value's shape is refused, a text or a word of a list with which it is. */
type Misshapen =
  | Exclude<ShapeCode, "text_malformed" | "vocabulary_unknown">
  | Refused<"text_malformed" | "vocabulary_unknown", OffendingItems>;

const badText = (code: Field, given: unknown) => refuse("text_malformed", textTold(code, given));
const notListed = (list: Field) => refuse("vocabulary_unknown", tells(field(list)));

/** The codes judging'''),
('''const isCode = (value: unknown): value is ShapeCode => typeof value === "string" && SHAPE_CODES.has(value);
const SHAPE_CODES: ReadonlySet<string> = new Set([
  "arguments_malformed",
  "text_malformed",
  "vocabulary_unknown",
  "date_malformed",
]);
''','''const isBad = (value: unknown): value is Misshapen =>
  value === "arguments_malformed" || value === "date_malformed" || (isObject(value) && value.ok === false);
'''),
('SOURCE_KINDS, value.kind)) return "vocabulary_unknown";','SOURCE_KINDS, value.kind)) return notListed("source_kind");'),
('      if (statement === null) return "text_malformed";','      if (statement === null) return badText("practice_statement", value.statement);'),
('return why === null ? "text_malformed" :','return why === null ? badText("source_why", value.why) :'),
('''value.eventKind))
        return "vocabulary_unknown";''','''value.eventKind))
        return notListed("event_kind");'''),
('      if (why === null) return "text_malformed";','      if (why === null) return badText("due_why", value.why);'),
('  if (act === null) return "text_malformed";','  if (act === null) return badText("act", value.act);'),
('  for (const one of value) {\n    if (!isObject(one) || !keysAre(one, ["words", "cites"]))','  for (const [at, one] of value.entries()) {\n    if (!isObject(one) || !keysAre(one, ["words", "cites"]))'),
('    if (words === null) return "text_malformed";','''    if (words === null) {
      const { facts = [] } = textTold("exception_words", one.words);
      return refuse("text_malformed", tells({ name: "position", value: at + 1 }, ...facts));
    }'''),
('MODALITIES, value.modality)) return "vocabulary_unknown";','MODALITIES, value.modality)) return notListed("modality");'),
('/** An obligation\'s fields from outside, read into their shape, or the first code their shape meets. Pure. */','/** An obligation\'s fields from outside, read into their shape, or the first refusal their shape meets. Pure. */'),
])
s=open('fields.ts').read()
s=s.replace('isCode(','isBad(')
# three trailing returns: source, trigger, due
parts=s.split('  return "vocabulary_unknown";\n'); assert len(parts)==4,len(parts)
s=parts[0]+'  return notListed("source_kind");\n'+parts[1]+'  return notListed("trigger_kind");\n'+parts[2]+'  return notListed("basis_kind");\n'+parts[3]
open('fields.ts','w').write(s)
sub('fields.ts',[
('''/** The refusal of a value from outside that names a hypothesis anywhere, in a text too, or of a hypothesis test not
 *  yet registered; `null` where neither. */''','''/** The refusal of a value from outside that names a hypothesis anywhere, in a text too, with the first it names, or of a
 *  hypothesis test not yet registered; `null` where neither. */'''),
('''): "hypothesis_cited" | "hypotheses_unreadable" | null {''','''): Refused<"hypothesis_cited" | "hypotheses_unreadable", OffendingItems> | null {'''),
('return "hypotheses_unreadable";','return refuse("hypotheses_unreadable");'),
('  return named.some((value) => idText(value) !== null && test(value as Id<string>)) ? "hypothesis_cited" : null;','''  const cited = named.find((value) => idText(value) !== null && test(value as Id<string>));
  return cited === undefined ? null : refuse("hypothesis_cited", { items: [cited as Id<string>] });'''),
('  if (typeof fields === "string") return "arguments_malformed";\n  const held','  if (isBad(fields)) return "arguments_malformed";\n  const held'),
(' *  source, and an enforcer is named. */',' *  source, and an enforcer is named. A refusal says which of these it is, by what the call may see alone. */'),
('): Promise<"obligor_refused" | "enforcer_missing" | null> {','): Promise<Refused<"obligor_refused" | "enforcer_missing", OffendingItems> | null> {\n  const may = (why: ObligorFault) => refuse("obligor_refused", tells(fault(why)));'),
('  if (!obligor.ok) return "obligor_refused";','  if (!obligor.ok) return refuse("obligor_refused");'),
('!LAW_KINDS.has(norm.kind)) return "obligor_refused";','!LAW_KINDS.has(norm.kind)) return may("person_without_law");'),
('    return binding === null || binding.answer === "benchmark" ? "obligor_refused" : null;','''    if (binding === null) return refuse("obligor_refused");
    return binding.answer === "benchmark" ? may("person_not_bound") : null;'''),
('has(obligor.value.kind)) return "obligor_refused";','has(obligor.value.kind)) return may("not_office_or_body");'),
('issuer === fields.obligor)\n    return "obligor_refused";','issuer === fields.obligor)\n    return may("own_policy");'),
('  if (body === null || !(await isPublic(state, ctx, body))) return "obligor_refused";','  if (body === null) return may("acting_for_unnamed");\n  if (!(await isPublic(state, ctx, body))) return may("acting_for_not_public");'),
('fields.obligor, body))) return "obligor_refused";','fields.obligor, body))) return may("no_tie_seen");'),
('  return fields.enforcer === null ? "enforcer_missing" : null;','  return fields.enforcer === null ? refuse("enforcer_missing") : null;'),
('): Promise<{ readonly ok: true; readonly value: ObligationFields } | { readonly ok: false; readonly code: FieldCode }> {','): Promise<Outcome<ObligationFields, FieldCode, OffendingItems>> {'),
('  if (fence !== null) return refuse(fence);\n  if (amountKey(leadAside(value)) !== null) return refuse("amount_held");','  if (fence !== null) return fence;\n  const amount = amountKey(leadAside(value));\n  if (amount !== null) return refuse("amount_held", tells(field(amount)));'),
('  if (typeof fields === "string") return refuse(fields);','  if (isBad(fields)) return typeof fields === "string" ? refuse(fields) : fields;'),
('  if (obligor !== null) return refuse(obligor);','  if (obligor !== null) return obligor;'),
('    if ("refused" in expanded) return refuse("recurrence_malformed");','''    if ("refused" in expanded) {
      const part = expanded.part === undefined ? [] : [{ name: "value", value: expanded.part }];
      return refuse("recurrence_malformed", tells(timeFault(expanded.refused), ...part));
    }'''),
('import type { Id, Outcome } from "@civicsmith/kernel-grammar";','import type { Id, Outcome, Refused } from "@civicsmith/kernel-grammar";'),
('import { type CallContext, call } from "@civicsmith/kernel-ops";','import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";'),
('import type { ObligationsState } from "./state.ts";\n','import type { ObligationsState } from "./state.ts";\nimport { type Field, fault, field, type ObligorFault, tells, textTold, timeFault } from "./told.ts";\n'),
])
sub('acts.ts',[
('  if (fence !== null) return refuse(fence);','  if (fence !== null) return fence;'),
('  if (clause === null) return refuse("text_malformed");','  if (clause === null) return refuse("text_malformed", textTold("clause_named", args.value.clause));'),
('  if (reason === null) return refuse("text_malformed");','  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));',2),
('import { OBLIGATION, RUN, VERSION } from "./tables.ts";\n','import { OBLIGATION, RUN, VERSION } from "./tables.ts";\nimport { textTold } from "./told.ts";\n'),
])
sub('proposals.ts',[
('  if (clause === null) return refuse("text_malformed");','  if (clause === null) return refuse("text_malformed", textTold("clause_named", content.clause));'),
('import { PROPOSAL } from "./tables.ts";\n','import { PROPOSAL } from "./tables.ts";\nimport { textTold } from "./told.ts";\n'),
])
for f in('matching.ts','powers.ts'):
    s=open(f).read()
    s=s.replace('  if (reason === null) return refuse("text_malformed");','  if (reason === null) return refuse("text_malformed", textTold("reason", a.reason));').replace('  if (fence !== null) return refuse(fence);','  if (fence !== null) return fence;')
    s=re.sub(r'(import [^;]*from "\./tables\.ts";\n)',r'\1import { textTold } from "./told.ts";\n',s)
    open(f,'w').write(s)
sub('reads.ts',[
('PLACES, a.as)) return refuse("vocabulary_unknown");','PLACES, a.as)) return refuse("vocabulary_unknown", tells(field("place")));'),
('MODALITIES, one))) return refuse("vocabulary_unknown");','MODALITIES, one)))\n    return refuse("vocabulary_unknown", tells(field("modality")));'),
])
