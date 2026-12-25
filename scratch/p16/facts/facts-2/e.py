import re
def sub(p,prs):
    s=open(p).read()
    for a,b,*n in prs:
        n=n[0] if n else 1
        assert s.count(a)==n,(p,a,s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)
T='refuse("text_malformed")'
def t(c,g,m=''): return f'refuse("text_malformed", textTold("{c}", {g}{m}))'
sub('ties/src/themes.ts',[
 ('  const test = memberText(args.test, PROSE_MAX);\n  if (name === null || test === null) return '+T+';',
  '  if (name === null) return '+t('theme_name','args.name',', NAME_MAX')+';\n  const test = memberText(args.test, PROSE_MAX);\n  if (test === null) return '+t('theme_test','args.test')+';'),
 ('if (args.note !== null && note === null) return '+T,'if (args.note !== null && note === null) return '+t('theme_note','args.note')),
 ('if (reason === null) return '+T,'if (reason === null) return '+t('reason','args.reason'))])
sub('judgments/src/outcome.ts',[('''beyond its code, for the act that answers that refusal as its own: the document
 *  it concerns, why that document is held, and the bound a passage lies outside. */''','''beyond its code, for the act that answers that refusal as its own: the document
 *  it concerns, why that document is held, the bound a passage lies outside, and the facts it tells of its own. */'''),
 ('({ items, heldFor, outside }','({ items, heldFor, outside, facts }'),
 ('''{ outside }),
''','''{ outside }),
  ...(facts === undefined ? {} : { facts }),
''')])
J='refuse("not_a_judgment")'
def j(*c): return 'refuse("not_a_judgment", tells('+', '.join(f'field("{x}")' for x in c)+'))'
sub('judgments/src/reads.ts',[(J,j('decision'),2)])
sub('judgments/src/standing.ts',[(J,j('decision'))])
sub('judgments/src/acts.ts',[('if (!isJudgmentKind(source)) return '+J,'if (!isJudgmentKind(source)) return '+j('link_source')),
 ('  if (!isJudgmentKind(earlier) || !isJudgmentKind(later.value.kind)) return '+J+';\n  if ((treatment === "modified") !== (decision.path !== null)) return refuse("treatment_path_refused");',
 '''  const ends = [
    ...(isJudgmentKind(earlier) ? [] : [field("earlier_decision")]),
    ...(isJudgmentKind(later.value.kind) ? [] : [field("later_decision")]),
  ];
  if (ends.length > 0) return refuse("not_a_judgment", tells(...ends));
  if ((treatment === "modified") !== (decision.path !== null))
    return refuse("treatment_path_refused", pathFault(decision.path === null ? "path_missing" : "path_given"));'''),
 ('from "./state.ts";\n','from "./state.ts";\nimport { field, pathFault, tells } from "./told.ts";\n')])
sub('judgments/src/proceedings.ts',[
 ('''  const description = memberText(given.description, DESCRIPTION_MAX);
  const reason = memberText(given.reason, REASON_MAX);
  if (number === null || description === null || reason === null) return '''+T+';',
 '''  if (number === null) return refuse("text_malformed", textTold("number", given.number.trim(), NUMBER_MAX));
  const description = memberText(given.description, DESCRIPTION_MAX);
  if (description === null)
    return refuse("text_malformed", textTold("description", given.description.trim(), DESCRIPTION_MAX));
  const reason = memberText(given.reason, REASON_MAX);
  if (reason === null) return refuse("text_malformed", textTold("reason", given.reason.trim(), REASON_MAX));'''),
 ('): Outcome<Facet, FacetCodes> {','): Outcome<Facet, FacetCodes, OffendingItems> {'),
 ('from "./state.ts";\n','from "./state.ts";\nimport { textTold } from "./told.ts";\n')])
sub('judgments/src/citations.ts',[
 ('if (text.trim().length === 0 || charactersOver(text, CITED_TEXT_MAX)) return '+T,'if (text.trim().length === 0) return refuse("text_malformed", tells(field("cited_text")));\n  if (charactersOver(text, CITED_TEXT_MAX))\n    return refuse("text_malformed", textTold("cited_text", text, CITED_TEXT_MAX))'),
 ('''  ctx: CallContext,
  text: string,
): Outcome<C.CitationsJudged, N.TextMalformed> {
  if''','''  ctx: CallContext,
  text: string,
): Outcome<C.CitationsJudged, N.TextMalformed, OffendingItems> {
  if'''),
 ('from "./state.ts";\n','from "./state.ts";\nimport { field, tells, textTold } from "./told.ts";\n')])
sub('interest-checks/src/checks.ts',[
 ('refuse("text_malformed", { detail: "name" })','refuse("text_malformed", textTold("name", args.value.name, NAME_MAX))'),
 ('refuse("text_malformed", { detail: "denominator" })','refuse("text_malformed", textTold("denominator", args.value.denominator))'),
 ('refuse("text_malformed", { detail: "reason" })','refuse("text_malformed", textTold("reason", args.value.reason))'),
 ('''  const condition = readCondition(args.value.condition);
  if (typeof condition === "string") return refuse(condition);
''','''  const read = readCondition(args.value.condition);
  if (!read.ok) return read;
  const condition = read.value;
'''),
 ('import { accept, must, refuse } from "./outcome.ts";\n','import { type EndName, fieldTold, textTold } from "./facts.ts";\nimport { accept, must, refuse } from "./outcome.ts";\n'),
])
s=open('interest-checks/src/checks.ts').read()
a=s.index('/** One end from outside, or why it is refused. */'); b=s.index("/** A check's versions, latest first. */")
b0=s[a:b]
def r(x,y):
    global b0
    assert x in b0,x
    b0=b0.replace(x,y)
r('/** One end from outside, or why it is refused. */\nfunction readEnd(value: unknown): CheckEnd | "arguments_malformed" | "vocabulary_unknown" {',
'''/** One end from outside, or why it is refused, with which of its words is off its list. */
function readEnd(
  end: EndName,
  value: unknown,
): Outcome<CheckEnd, "arguments_malformed" | "vocabulary_unknown", OffendingItems> {''')
r('''    if (!oneOf(LINE_KINDS, value.line)) return "vocabulary_unknown";
    if (value.sector !== null && !oneOf(SECTORS, value.sector)) return "vocabulary_unknown";
    return { line: value.line, sector: value.sector };''','''    if (!oneOf(LINE_KINDS, value.line)) return refuse("vocabulary_unknown", fieldTold(`${end}_line`));
    if (value.sector !== null && !oneOf(SECTORS, value.sector))
      return refuse("vocabulary_unknown", fieldTold(`${end}_sector`));
    return accept({ line: value.line, sector: value.sector });''')
r('''    return oneOf(ROLES, value.eventRole) ? { eventRole: value.eventRole } : "vocabulary_unknown";''','''    return oneOf(ROLES, value.eventRole)
      ? accept({ eventRole: value.eventRole })
      : refuse("vocabulary_unknown", fieldTold(`${end}_event_role`));''')
r('''    if (!oneOf(MONEY_KINDS, value.money) || (value.side !== "payer" && value.side !== "payee"))
      return "vocabulary_unknown";
    return { money: value.money, side: value.side };''','''    if (!oneOf(MONEY_KINDS, value.money)) return refuse("vocabulary_unknown", fieldTold(`${end}_money`));
    if (value.side !== "payer" && value.side !== "payee")
      return refuse("vocabulary_unknown", fieldTold(`${end}_side`));
    return accept({ money: value.money, side: value.side });''')
r('''): CheckCondition | "arguments_malformed" | "vocabulary_unknown" | "condition_refused" {''','''): Outcome<CheckCondition, "arguments_malformed" | "vocabulary_unknown" | "condition_refused", OffendingItems> {''')
r('''  const from = readEnd(value.from);
  if (typeof from === "string") return from;
  const to = readEnd(value.to);
  if (typeof to === "string") return to;''','''  const from = readEnd("from", value.from);
  if (!from.ok) return from;
  const to = readEnd("to", value.to);
  if (!to.ok) return to;''')
r('oneOf(LINE_KINDS, kind))) return "vocabulary_unknown"','oneOf(LINE_KINDS, kind)))\n      return refuse("vocabulary_unknown", fieldTold("join"))')
b0=re.sub(r'return "(arguments_malformed|condition_refused)";',r'return refuse("\1");',b0)
r('return { from, to, join, order, hops: value.hops as 0 | 1 | 2 };','return accept({ from: from.value, to: to.value, join, order, hops: value.hops as 0 | 1 | 2 });')
s=s[:a]+b0+s[b:]
open('interest-checks/src/checks.ts','w').write(s)
