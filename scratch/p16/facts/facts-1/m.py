import re,sys
def sub(f,pairs):
    s=open(f).read()
    for a,b,*n in pairs:
        c=s.count(a); want=n[0] if n else 1
        assert c==want,(f,a,c)
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('judge.ts',[
('import { type MoneyState, runIn } from "./state.ts";\n','import { type MoneyState, runIn } from "./state.ts";\n',1),
('import { CONCERN, DETECTORS_DUE, FACT } from "./tables.ts";\n','import { CONCERN, DETECTORS_DUE, FACT } from "./tables.ts";\nimport { calcFault, type Field, fault, field as fieldTold, tells, textTold } from "./told.ts";\n'),
(''' *  text states no currency it is read in the one given, if any, and the text kept is still what was printed. */''',''' *  text states no currency it is read in the one given, if any, and the text kept is still what was printed. The refusal
 *  tells what is wrong with it, by `found/calc`'s fault where it cannot be read. */'''),
('''currency: string | null = null): Figure | null {
  if (typeof value !== "string" || value.trim().length === 0 || value.length > NAME_MAX) return null;
  const printed = parseFigure(value);
  if (!printed.ok) return null;
''','''currency: string | null = null): Judging<Figure, "figure_malformed"> {
  if (typeof value !== "string") return badFigure("figure", calcFault("empty"));
  if (value.length > NAME_MAX)
    return badFigure("figure", { name: "size", value: value.length }, { name: "bound", value: NAME_MAX });
  const printed = parseFigure(value);
  if (!printed.ok) return badFigure("figure", calcFault(printed.fault));
'''),
('''  if (!parsed.ok || parsed.currency === undefined || parsed.unit !== undefined) return null;
''','''  if (!parsed.ok) return badFigure("figure", calcFault(parsed.fault));
  if (parsed.unit !== undefined) return badFigure("figure", fault("not_money"));
  if (parsed.currency === undefined) return badFigure("figure", fault("currency_missing"));
'''),
('''/** A figure as printed: one `found/calc`''','''const badFigure = (code: Field, ...why: readonly RefusalFact[]) =>
  refuse("figure_malformed", tells(fieldTold(code), ...why));
const notListed = (axis: Field) => refuse("vocabulary_unknown", tells(fieldTold(axis)));

/** A figure as printed: one `found/calc`'''),
('import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";','import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";'),
('function readParty(state: MoneyState, ctx: CallContext, value: unknown): Judging<Party> {','''function readParty(state: MoneyState, ctx: CallContext, side: "payer" | "payee", value: unknown): Judging<Party> {'''),
('  if (writtenGiven !== null && asWritten === null) return refuse("text_malformed");\n','''  if (writtenGiven !== null && asWritten === null)
    return refuse("text_malformed", textTold(`${side}_written`, writtenGiven, NAME_MAX));
'''),
('    if (space === null || held === null) return refuse("text_malformed");\n','''    if (space === null)
      return refuse("text_malformed", textTold(`${side}_identifier_kind`, idGiven.space, NAME_MAX));
    if (held === null) return refuse("text_malformed", textTold(`${side}_identifier`, idGiven.value, NAME_MAX));
'''),
('  if (what === null) return refuse("text_malformed");\n','  if (what === null) return refuse("text_malformed", textTold("buys", value.what, NAME_MAX));\n'),
('  if (!parsed.ok || parsed.currency !== undefined) return refuse("figure_malformed");\n','''  if (!parsed.ok) return badFigure("quantity", calcFault(parsed.fault));
  if (parsed.currency !== undefined) return badFigure("quantity", fault("not_a_quantity"));
'''),
('''  if (figure === null) return refuse("figure_malformed");
  if (!oneOf(MONEY_KINDS, kind) || !oneOf(PHASES, phase) || !oneOf(BASES, basis)) return refuse("vocabulary_unknown");
  if (!oneOf(METHODS, method)) return refuse("vocabulary_unknown");
  if (stage !== null && !oneOf(STAGES, stage)) return refuse("vocabulary_unknown");
  if (debtPart !== null && !oneOf(DEBT_PARTS, debtPart)) return refuse("vocabulary_unknown");
  if (balanceClass !== null && !oneOf(BALANCE_CLASSES, balanceClass)) return refuse("vocabulary_unknown");
''','''  if (refused(figure)) return figure;
  if (!oneOf(MONEY_KINDS, kind)) return notListed("kind");
  if (!oneOf(PHASES, phase)) return notListed("phase");
  if (!oneOf(BASES, basis)) return notListed("basis");
  if (!oneOf(METHODS, method)) return notListed("method");
  if (stage !== null && !oneOf(STAGES, stage)) return notListed("stage");
  if (debtPart !== null && !oneOf(DEBT_PARTS, debtPart)) return notListed("debt_part");
  if (balanceClass !== null && !oneOf(BALANCE_CLASSES, balanceClass)) return notListed("balance_class");
'''),
('  if (typeof period === "string") return refuse(period);\n','  if (refused(period)) return period;\n'),
('readParty(state, ctx, args.payer)','readParty(state, ctx, "payer", args.payer)'),
('readParty(state, ctx, args.payee)','readParty(state, ctx, "payee", args.payee)'),
('const refused = <T, C','export const refused = <T, C'),
('type Judging<T, C','export type Judging<T, C'),
])
sub('period.ts',[
('import type { CallContext } from "@civicsmith/kernel-ops";','import type { Refused } from "@civicsmith/kernel-grammar";\nimport type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";'),
('import { idText,','import { refuse } from "./outcome.ts";\nimport { idText,'),
('import type { MoneyState } from "./state.ts";\n','import type { MoneyState } from "./state.ts";\nimport { fault, field, tells, textTold, timeFault } from "./told.ts";\n'),
('type Refusal = "period_malformed" | "entity_unknown" | "arguments_malformed";','type Refusal = Refused<"period_malformed" | "entity_unknown" | "arguments_malformed", OffendingItems>;\n\nconst malformed = (...why: readonly RefusalFact[]) => refuse("period_malformed", tells(...why));'),
('''/** A date-time from outside, or `null`. */
function dateTime(value: unknown): DateTime | null {
  if (!isObject(value) || !keysAre(value, ["value", "precision", "zone"])) return null;
  const { value: v, precision, zone } = value;
  if (typeof v !== "string" || typeof precision !== "string" || typeof zone !== "string") return null;
  if (!PRECISIONS.has(precision) || v.length === 0 || v.length > 64) return null;
  return { value: v, precision: precision as DateTime["precision"], zone };
}
''','''/** A date-time from outside with the instants it covers, or `found/civil-time`'s code for what is wrong with it. */
function dateTime(value: unknown): { readonly dt: DateTime; readonly given: Span } | TimeFault {
  if (!isObject(value) || !keysAre(value, ["value", "precision", "zone"])) return "date_invalid";
  const { value: v, precision, zone } = value;
  if (typeof zone !== "string") return "zone_invalid";
  if (typeof v !== "string" || typeof precision !== "string") return "date_invalid";
  if (!PRECISIONS.has(precision) || v.length === 0 || v.length > 64) return "date_invalid";
  const dt: DateTime = { value: v, precision: precision as DateTime["precision"], zone };
  const span = bounds(dt);
  if ("refused" in span) return span.refused;
  return { dt, given: { start: span.earliest, end: span.latest } };
}
'''),
('''/** The instants a date-time covers, or''','''/** The first instant a date-time covers and the first after it, each `null` at an open end. */
type Span = { readonly start: string | null; readonly end: string | null };

type TimeFault = Extract<ReturnType<typeof bounds>, { readonly refused: unknown }>["refused"];

/** The instants a date-time covers, or'''),
('export function spanOf(dt: DateTime): { readonly start: string | null; readonly end: string | null } | null {','export function spanOf(dt: DateTime): Span | null {'),
(''' *  jurisdiction's. Where both are stated and the label is placed they must name the same span. */''',''' *  jurisdiction's. Where both are stated and the label is placed they must name the same span. A refusal tells which of
 *  the date, the zone and the label is wrong, and how. */'''),
('''"fiscal"])) return "arguments_malformed";''','''"fiscal"])) return refuse("arguments_malformed");'''),
('''  if (givenPeriod === null && givenFiscal === null) return "period_malformed";
  const dt = givenPeriod === null ? null : dateTime(givenPeriod);
  if (givenPeriod !== null && dt === null) return "period_malformed";
  const given = dt === null ? null : spanOf(dt);
  if (dt !== null && given === null) return "period_malformed";
  if (givenFiscal === null && dt !== null && given !== null)
    return { period: { period: dt, fiscal: null } as AccountingPeriod, start: given.start, end: given.end };
  return readFiscal(state, ctx, dt, given, givenFiscal);
''','''  if (givenPeriod === null && givenFiscal === null) return malformed(fault("period_unstated"));
  const read = givenPeriod === null ? null : dateTime(givenPeriod);
  if (typeof read === "string") return malformed(timeFault(read));
  if (givenFiscal === null && read !== null)
    return { period: { period: read.dt, fiscal: null } as AccountingPeriod, ...read.given };
  return readFiscal(state, ctx, read?.dt ?? null, read?.given ?? null, givenFiscal);
'''),
('''  given: { readonly start: string | null; readonly end: string | null } | null,
''','''  given: Span | null,
'''),
('''["label", "body"])) return "arguments_malformed";''','''["label", "body"])) return refuse("arguments_malformed");'''),
('''  if (label === null || (givenFiscal.body !== null && bodyId === null)) return "period_malformed";
  if (!/\\d{4}/.test(label)) return "period_malformed";
''','''  if (label === null) return refuse("period_malformed", textTold("fiscal_label", givenFiscal.label, NAME_MAX));
  if (givenFiscal.body !== null && bodyId === null) return malformed(field("fiscal_body"));
  if (!/\\d{4}/.test(label)) return malformed(fault("label_yearless"));
'''),
('  if (body !== null && !body.ok) return "entity_unknown";','  if (body !== null && !body.ok) return refuse("entity_unknown");'),
('  if (zone === null) return "period_malformed";','  if (zone === null) return malformed(fault("team_zone_unstated"));'),
('  if (placed === null) return "period_malformed";','  if (placed === null) return malformed(fault("label_outside_year"));'),
('given.end !== placed.end)) return "period_malformed";','given.end !== placed.end))\n    return malformed(fault("label_other_time"));'),
])
sub('reads.ts',[
('''  if (period === "entity_unknown") return refuse("entity_unknown");
  if (typeof period === "string" || (period !== null && isUndetermined(period.period)))
    return refuse("period_malformed");
''','''  if (period !== null && refused(period))
    return period.code === "arguments_malformed" ? refuse("period_malformed", tells(field("period"))) : period;
  if (period !== null && "undetermined" in period.period && isUndetermined(period.period))
    return refuse("period_malformed", tells(fault(period.period.undetermined.why)));
'''),
('oneOf(MONEY_KINDS, kind))) return refuse("vocabulary_unknown");','oneOf(MONEY_KINDS, kind)))\n    return refuse("vocabulary_unknown", tells(field("kind")));'),
('oneOf(PHASES, phase))) return refuse("vocabulary_unknown");','oneOf(PHASES, phase)))\n    return refuse("vocabulary_unknown", tells(field("phase")));'),
('import { accept, refuse } from "./outcome.ts";','import { refused } from "./judge.ts";\nimport { accept, refuse } from "./outcome.ts";'),
])
s=open('reads.ts').read()
i=s.index('import {',s.index('from "./shapes.ts"')-120)
m=re.search(r'(import \{[^}]*\} from "\./shapes\.ts";\n(?:import [^\n]*\n)*)',s); s=s[:m.end()]+'import { fault, field, tells } from "./told.ts";\n'+s[m.end():]
open('reads.ts','w').write(s)
sub('sets.ts',[
('SET_PURPOSES, args.value.purpose)) return refuse("vocabulary_unknown");','SET_PURPOSES, args.value.purpose))\n    return refuse("vocabulary_unknown", tells(field("purpose")));'),
('  if (label === null || reason === null) return refuse("text_malformed");\n','''  if (label === null) return refuse("text_malformed", textTold("label", args.value.label, NAME_MAX));
  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));
'''),
('  if (reason === null) return refuse("text_malformed");\n','  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));\n'),
('  if (act !== "include" && act !== "exclude") return refuse("vocabulary_unknown");','  if (act !== "include" && act !== "exclude") return refuse("vocabulary_unknown", tells(field("act")));'),
('SET_PURPOSES, purpose)) return refuse("vocabulary_unknown");','SET_PURPOSES, purpose))\n    return refuse("vocabulary_unknown", tells(field("purpose")));'),
('    if (!parsed.ok) return refuse("period_malformed");','    if (!parsed.ok) return refuse("period_malformed", tells(timeFault("date_invalid")));'),
('import { MONEY_SET, PROPOSAL, SET_ACT } from "./tables.ts";\n','import { MONEY_SET, PROPOSAL, SET_ACT } from "./tables.ts";\nimport { field, tells, textTold, timeFault } from "./told.ts";\n'),
])
sub('funds.ts',[
('args.value.type)) return refuse("vocabulary_unknown");','args.value.type)) return refuse("vocabulary_unknown", tells(field("fund_type")));'),
('import { FUND_TYPE } from "./tables.ts";\n','import { FUND_TYPE } from "./tables.ts";\nimport { field, tells } from "./told.ts";\n'),
])
sub('proposals.ts',[
('  if (reason === null) return refuse("text_malformed");\n','  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));\n'),
('import { PROPOSAL } from "./tables.ts";\n','import { PROPOSAL } from "./tables.ts";\nimport { textTold } from "./told.ts";\n'),
])
sub('record.ts',[
('  if (reason === null) return refuse("text_malformed");\n','  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));\n'),
('import { ATTESTATION, FACT, WITHDRAWAL } from "./tables.ts";\n','import { ATTESTATION, FACT, WITHDRAWAL } from "./tables.ts";\nimport { textTold } from "./told.ts";\n'),
('  if (figure === null || f.amount === undefined) return','  if (isRefused(figure) || f.amount === undefined) return'),
('  readFigure,\n','  readFigure,\n  refused as isRefused,\n'),
('''/** A row not written, by the code its fact was refused with.''','''/** A row not written, by the code its fact was refused with, and the item it names or else the code of the first thing it
 *  tells: the field, or what is wrong with the period.'''),
('detail: refused.items?.[0] ?? null };','detail: refused.items?.[0] ?? refused.facts?.[0]?.code ?? null };'),
])
sub('checks.ts',[
('/** A share as stated, as a proportion: `10%` reads as 0.1, `0.1` as itself; `null` for anything else. */\nexport function shareFigure(value: string): Figure | null {','/** A share as stated, as a proportion: `10%` reads as 0.1, `0.1` as itself; for anything else, what is wrong with it. */\nfunction shareFigure(value: string): Judging<Figure, "figure_malformed"> {\n  const wrong = (why: RefusalFact) => refuse("figure_malformed", tells(field("share"), why));'),
('  if (!parsed.ok || parsed.precision === "range" || parsed.sign === "-" || parsed.currency !== undefined) return null;\n  if (parsed.unit !== undefined && parsed.unit !== "percent") return null;\n','''  if (!parsed.ok) return wrong(calcFault(parsed.fault));
  if (parsed.precision === "range" || parsed.sign === "-" || parsed.currency !== undefined)
    return wrong(fault("not_a_share"));
  if (parsed.unit !== undefined && parsed.unit !== "percent") return wrong(fault("not_a_share"));
'''),
('  if (decimal === null) return null;\n','  if (decimal === null) return wrong(fault("not_a_share"));\n'),
('  if (value === null) return refuse("figure_malformed");\n','  if (refused(value)) return value;\n'),
('  if (!Object.hasOwn(CHECK_PARAMETERS, check)) return refuse("vocabulary_unknown");','  if (!Object.hasOwn(CHECK_PARAMETERS, check)) return refuse("vocabulary_unknown", tells(field("check")));'),
('import { hypothesisFence } from "./judge.ts";','import { hypothesisFence, type Judging, refused } from "./judge.ts";'),
('import { CHECK_PARAMETER, CONCERN, FACT, MONEY_SET } from "./tables.ts";\n','import { CHECK_PARAMETER, CONCERN, FACT, MONEY_SET } from "./tables.ts";\nimport { calcFault, fault, field, tells } from "./told.ts";\n'),
('type ForeignCode, type OffendingItems }','type ForeignCode, type OffendingItems, type RefusalFact }'),
])
sub('detectors.ts',[
('''/** Whether a recipe is one a detector may run: in the closed grammar, reading only the two tables and the stated
 *  parameters as figures, its output a comparison whose first operand is a ratio or a share. */
function recipeFits(recipe: Recipe, parameters: ReadonlySet<string>): boolean {''','''/** What is wrong with a recipe that `found/calc` did not read, each of its faults in their order: the fault, the step it
 *  is in, by its name or its place counted from one, and the field, as the recipe writes them. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
const recipeFaults = (errors: readonly RecipeFault[]): readonly RefusalFact[] =>
  errors.flatMap(({ code, step, field: at }) => [
    calcFault(code),
    ...(step === null ? [] : [{ name: "step", value: typeof step === "number" ? step + 1 : step }]),
    ...(at === null ? [] : [{ name: "field", value: at }]),
  ]);

/** What is wrong with a recipe of the closed grammar that no detector may run, or `null` for one that may: it reads only
 *  the two tables and the stated parameters as figures, and its output is a comparison whose first operand is a ratio or
 *  a share. */
function misfit(recipe: Recipe, parameters: ReadonlySet<string>): readonly RefusalFact[] | null {'''),
('''input.kind !== "figure")
      return false;''','''input.kind !== "figure")
      return [fault("input_unstated"), { name: "value", value: input.name }];'''),
('  if (output === undefined || output.op !== "compare") return false;','  if (output === undefined || output.op !== "compare") return [fault("output_no_share")];'),
('  return first !== undefined && (first.op === "ratio" || first.op === "share");','  return first?.op === "ratio" || first?.op === "share" ? null : [fault("output_no_share")];'),
('''/** The words no detector's label, denominator or derivation says, in any form: a result raises a question, never one of
 *  these. */''','''/** The words no detector's label, denominator or derivation says, in any form, each matched whole: a result raises a
 *  question, never one of these. */'''),
('/(violat|breach|conflict|suspicio)/i;','/[\\p{L}\\p{M}]*(violat|breach|conflict|suspicio)[\\p{L}\\p{M}]*/iu;'),
('''  const label = memberText(args.value.label, NAME_MAX);
  const denominator = memberText(args.value.denominator, PROSE_MAX);
  const derivation = memberText(args.value.derivation, PROSE_MAX);
  if (label === null || denominator === null || derivation === null) return refuse("text_malformed");
  if ([label, denominator, derivation].some((words) => FORBIDDEN.test(words))) return refuse("text_malformed");
''','''  const label = memberText(args.value.label, NAME_MAX);
  if (label === null) return refuse("text_malformed", textTold("label", args.value.label, NAME_MAX));
  const denominator = memberText(args.value.denominator);
  if (denominator === null) return refuse("text_malformed", textTold("denominator", args.value.denominator));
  const derivation = memberText(args.value.derivation);
  if (derivation === null) return refuse("text_malformed", textTold("derivation", args.value.derivation));
  for (const [of, words] of Object.entries({ label, denominator, derivation }) as [Field, string][]) {
    const word = FORBIDDEN.exec(words)?.[0];
    if (word !== undefined) return refuse("text_malformed", tells(field(of), { name: "forbidden_word", value: word }));
  }
'''),
('''  if (!checked.ok || !recipeFits(checked.recipe, new Set(parameters.map((p) => p.name))))
    return refuse("recipe_malformed");
''','''  const wrong = checked.ok
    ? misfit(checked.recipe, new Set(parameters.map((p) => p.name)))
    : recipeFaults(checked.errors);
  if (!checked.ok || wrong !== null) return refuse("recipe_malformed", tells(...(wrong ?? [])));
'''),
('import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";','import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";'),
('import { checkRecipe, evaluate, type Figure, parseFigure, type Recipe, type TableInput }','import { checkRecipe, evaluate, type Figure, parseFigure, type Recipe, type RecipeFault, type TableInput }'),
('  PROSE_MAX,\n',''),
('  MONEY_SET,\n} from "./tables.ts";\n','  MONEY_SET,\n} from "./tables.ts";\nimport { calcFault, type Field, fault, field, tells, textTold } from "./told.ts";\n'),
])
