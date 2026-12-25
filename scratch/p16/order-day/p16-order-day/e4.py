def sub(path, pairs):
    s=open(path).read()
    for a,b,*n in pairs:
        n=n[0] if n else 1
        assert s.count(a)==n,(path,s.count(a),a[:90])
        s=s.replace(a,b)
    open(path,'w').write(s)
o='packages/substrate/obligations/'
sub(o+'contract.ts',[
('import type { DateTime, Lead } from "@civicsmith/found-civil-time";','import type { DateTime, Lead, StatedBy } from "@civicsmith/found-civil-time";'),
(""" *  `null`; the body's own stated date with its citation, or the trigger's date when no date is stated; the team's own
 *  date; or a lead before the trigger's event, with why. The other side's stated deadline is never a duty's basis. */
""",""" *  `null`; a day that a law or an order states itself, with its citation, which is a rule's too (`statedBy` is `law`);
 *  the body's own stated date with its citation; a day that a report recommends, with its citation, told as the
 *  report's and set by no law (`statedBy` is `report`); the team's own date; or a lead before the trigger's event, with
 *  why. A stated date of `null` is the trigger's own. The other side's stated deadline is never a duty's basis.
 *
 *  A day is taken as law's only of an obligation whose source is a held norm that is a law or an order (a statute, a
 *  regulation, an ordinance, or a court's or an agency's), so a contract's clause, which cites what it may, sets no
 *  legal deadline; and as a report's only of one whose source is a recommendation (`StatedDayRefused`). That the
 *  passage cited states the day is the member's to say, as of every citation. The day stands though the law or order is
 *  no longer in force, which `InForceRead` says beside it. */
"""),
("""  | { readonly basis: "commitment"; readonly date: AsJson<DateTime> | null; readonly cites: CitedPassage }
""","""  | {
      readonly basis: "rule";
      readonly statedBy: "law";
      readonly date: AsJson<DateTime> | null;
      readonly cites: CitedPassage;
    }
  | { readonly basis: "commitment"; readonly date: AsJson<DateTime> | null; readonly cites: CitedPassage }
  | {
      readonly basis: "commitment";
      readonly statedBy: "report";
      readonly date: AsJson<DateTime> | null;
      readonly cites: CitedPassage;
    }
"""),
("""export type RuleUnknown = "rule_unknown";
""","""export type RuleUnknown = "rule_unknown";
/** A due date is said to be a day that a law or an order states, and the obligation's source is no held law or order; or
 *  one that a report recommends, and its source is no recommendation (`DueBasis`). */
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export type StatedDayRefused = "stated_day_refused";
"""),
("""  | RuleUnknown
  | StatusUnknown
""","""  | RuleUnknown
  | StatedDayRefused
  | StatusUnknown
""",3),
("""  | ClauseUnknown
  | EntityUnknown
  | FocusRefused,
  "propose"
""","""  | ClauseUnknown
  | EntityUnknown
  | StatedDayRefused
  | FocusRefused,
  "propose"
"""),
(""" *  due date (`null` when undetermined), its basis kind, whether law sets it, the level searched for a match, and the
 *  evidence sources read. */
""",""" *  due date (`null` when undetermined), what sets it as the due date itself says (its basis kind, whether law sets it,
 *  and, for a date stated and not counted, whose it is), the level searched for a match, and the evidence sources
 *  read. */
"""),
("""  readonly lawSet: boolean;
  readonly level: SearchLevel;
""","""  readonly lawSet: boolean;
  readonly statedBy?: StatedBy;
  readonly level: SearchLevel;
"""),
])
f=o+'src/fields.ts'
sub(f,[
("""  | "rule_unknown"
  | "status_unknown"
""","""  | "rule_unknown"
  | "stated_day_refused"
  | "status_unknown"
"""),
("""    case "rule": {
      if (!keysAre(value, ["basis", "rule", "office"])""","""    case "rule": {
      if ("statedBy" in value) return stated(value, "rule", "law");
      if (!keysAre(value, ["basis", "rule", "office"])"""),
("""    case "commitment": {
      if (!keysAre(value, ["basis", "date", "cites"])) return "arguments_malformed";
""","""    case "commitment": {
      if ("statedBy" in value) return stated(value, "commitment", "report");
      if (!keysAre(value, ["basis", "date", "cites"])) return "arguments_malformed";
"""),
("""function due(value: unknown): DueBasis | ShapeCode {
""","""/** A day said to be a law's or a report's, from outside: the date, or `null` for the trigger's, and its passage. */
function stated<const B extends string, const S extends string>(
  value: Readonly<Record<string, unknown>>,
  basis: B,
  statedBy: S,
) {
  if (!keysAre(value, ["basis", "statedBy", "date", "cites"]) || value.statedBy !== statedBy)
    return "arguments_malformed";
  const cites = passage(value.cites);
  if (cites === null) return "arguments_malformed";
  const date = value.date === null ? null : when(value.date);
  return isCode(date) ? date : { basis, statedBy, date, cites };
}

function due(value: unknown): DueBasis | ShapeCode {
"""),
("""/** Every passage the fields cite in their own right (a recommendation's, practice's, a commitment's, an exception's, a
 *  reported status's). */
""","""/** Every passage the fields cite in their own right (a recommendation's, practice's, a cited due date's, an
 *  exception's, a reported status's). */
"""),
("""  if (fields.due.basis === "commitment") out.push(fields.due.cites);
""","""  if ("cites" in fields.due) out.push(fields.due.cites);
"""),
("""  if (fields.due.basis === "rule" && fields.due.office !== null) out.push(fields.due.office);
""","""  if ("office" in fields.due && fields.due.office !== null) out.push(fields.due.office);
"""),
("""  if (fields.due.basis === "rule" && !ruleHeld(state, fields.due.rule)) return refuse("rule_unknown");
""","""  if ("rule" in fields.due && !ruleHeld(state, fields.due.rule)) return refuse("rule_unknown");
"""),
("""/** What the fields rest on, as the call may see it: the codes of the first that is not held or not visible. Shared by
 *  judging a write and judging a proposal. */
function judgeHeld(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
):
""","""/** Whether the due date is said to be a law's or an order's day under a source that is neither, or a report's under one
 *  that is no recommendation. `law` is whether the source is a law or an order. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
const misstated = ({ due, source }: ObligationFields, law: boolean): boolean =>
  "statedBy" in due && !(due.statedBy === "law" ? law : source.kind === "recommendation");

/** What the fields rest on, as the call may see it: the codes of the first that is not held or not visible, or of a day
 *  said to be of a source that it can't be of. Shared by judging a write and judging a proposal; `proposed` is the kind
 *  of a norm still proposed that stands as the source, `null` where the proposal names none, which is judged once it is
 *  adopted. */
function judgeHeld(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  proposed?: NormKind | null,
):
"""),
("""  | "passage_unknown"
  | null {
  for (const entity""","""  | "passage_unknown"
  | "stated_day_refused"
  | null {
  for (const entity"""),
("""    if (!clause.ok || clause.value.contract !== fields.source.contract) return "clause_unknown";
  }
""","""    if (!clause.ok || clause.value.contract !== fields.source.contract) return "clause_unknown";
  }
  const kind = proposed === undefined ? (norm?.kind ?? "none") : proposed;
  if (misstated(fields, kind === null || LAW_KINDS.has(kind))) return "stated_day_refused";
"""),
("""/** Judges a proposal's fields: their shape, and what they rest on, as the call may see it. Everything else a
 *  declaration checks is judged when a member takes the proposal up. */
""","""/** Judges a proposal's fields: their shape, and what they rest on, as the call may see it, with the kind of the norm
 *  still proposed where that is their source. Everything else a declaration checks is judged when a member takes the
 *  proposal up. */
"""),
("""  value: unknown,
): ObligationFields | "arguments_malformed" | "passage_unknown" | "norm_unknown" | "clause_unknown" | "entity_unknown" {
""","""  value: unknown,
  proposed?: NormKind | null,
):
  | ObligationFields
  | "arguments_malformed"
  | "passage_unknown"
  | "norm_unknown"
  | "clause_unknown"
  | "entity_unknown"
  | "stated_day_refused" {
"""),
("""  const held = judgeHeld(state, ctx, fields);
  if (held === "portion_unknown")""","""  const held = judgeHeld(state, ctx, fields, proposed);
  if (held === "portion_unknown")"""),
("""import { type Norm, type NormId, normOf, portionOf }""","""import { type Norm, type NormId, type NormKind, normOf, portionOf }"""),
("""  if (amountKey(value) !== null) return refuse("amount_held");
""","""  if (amountKey(leadAside(value)) !== null) return refuse("amount_held");
"""),
("""/** Judges an obligation's fields from outside, as""","""/** The value with the lead of its due date left out, whose `amount` is of days and never of money. */
const leadAside = (value: unknown): unknown =>
  isObject(value) && isObject(value.due) ? { ...value, due: { ...value.due, lead: null } } : value;

/** Judges an obligation's fields from outside, as"""),
("""  "arguments_malformed",
  "text_malformed",
  "vocabulary_unknown",
  "date_malformed",
]);""","""  "arguments_malformed",
  "text_malformed",
  "vocabulary_unknown",
  "date_malformed",
]);"""),
])
p=o+'src/proposals.ts'
sub(p,[
("""  { readonly proposal: ProposalId; readonly path: PortionPath | null } | null | "arguments_malformed" | "norm_unknown"
>""","""  | { readonly proposal: ProposalId; readonly path: PortionPath | null; readonly kind: NormKind | null }
  | null
  | "arguments_malformed"
  | "norm_unknown"
>"""),
("""/** A source still a proposal in the norms, from outside: the norms proposal and the portion's path; `null`""","""/** A source still a proposal in the norms, from outside: the norms proposal, the portion's path and the kind of norm
 *  proposed; `null`"""),
("""  return { proposal: read.value.id, path: path === null ? null : path.path };
""","""  return { proposal: read.value.id, path: path === null ? null : path.path, kind: read.value.proposal.norm.kind };
"""),
("""  ObligationsProposal | "arguments_malformed" | "passage_unknown" | "norm_unknown" | "clause_unknown" | "entity_unknown"
>""","""  | ObligationsProposal
  | "arguments_malformed"
  | "passage_unknown"
  | "norm_unknown"
  | "clause_unknown"
  | "entity_unknown"
  | "stated_day_refused"
>"""),
("""  const fields = judgeProposed(state, ctx, pending === null ? value.fields : { ...value.fields, source: STAND_IN });
""","""  const fields =
    pending === null
      ? judgeProposed(state, ctx, value.fields)
      : judgeProposed(state, ctx, { ...value.fields, source: STAND_IN }, pending.kind);
"""),
("""  const source = pending === null ? fields.source : { kind: "norm_proposal" as const, ...pending };
""","""  const source =
    pending === null
      ? fields.source
      : { kind: "norm_proposal" as const, proposal: pending.proposal, path: pending.path };
"""),
("""  "arguments_malformed" | CitationCode | "norm_unknown" | "clause_unknown" | "entity_unknown" | "focus_refused"
>""","""  | "arguments_malformed"
  | CitationCode
  | "norm_unknown"
  | "clause_unknown"
  | "entity_unknown"
  | "stated_day_refused"
  | "focus_refused"
>"""),
("import { type NormId, normOf, type ProposalId }","import { type NormId, type NormKind, normOf, type ProposalId }"),
])
sub(o+'src/find.ts',[
("""  findField("basis", "closed", { values: ["rule", "commitment", "window", "dependency"] }),
""","""  findField("basis", "closed", { values: ["rule", "commitment", "window", "dependency"] }),
  findField("stated_by", "closed", { values: ["law", "report", "body", "team"] }),
"""),
("""  const fields = fieldsOf(held);
  const s = fields.source;
  const words""","""  const fields = fieldsOf(held);
  const set = setBy(fields.due);
  const s = fields.source;
  const words"""),
("""    basis: fields.due.basis,
""","""    basis: set.basisKind,
    stated_by: "statedBy" in set ? set.statedBy : null,
"""),
("""/** What may be asked of an obligation: what it is, what it rests on, what starts it and how it falls due; who owes it,
 *  to whom,""","""/** What may be asked of an obligation: what it is, what it rests on, what starts it, how it falls due and whose the
 *  date is where one is stated; who owes it, to whom,"""),
("import { type Holding, instantHeld,","import { setBy } from \"@civicsmith/found-civil-time\";\nimport { type Holding, instantHeld,"),
])
sub(o+'src/occurrences.ts',[
("  overdueOn,\n}","  overdueOn,\n  setBy,\n}"),
("""const undated = (basisKind: DueAnswer["basisKind"]): DueAnswer =>""","""const undated = (due: DueBasis): DueAnswer =>"""),
("""const postponed = (basisKind: DueAnswer["basisKind"]): DueAnswer =>""","""const postponed = (due: DueBasis): DueAnswer =>"""),
("""const uncounted = (basisKind: DueAnswer["basisKind"]): DueAnswer =>""","""const uncounted = (due: DueBasis): DueAnswer =>"""),
("""    basisKind,
    lawSet: basisKind === "rule",
""","""    ...setBy(due),
""",3),
("""const timedFromTrigger = (due: ObligationFields["due"]): boolean =>
  due.basis === "rule" || due.basis === "dependency" || due.date === null;
""","""const timedFromTrigger = (due: DueBasis): boolean => !("date" in due) || due.date === null;
"""),
("""    case "rule": {
      const office = basis.office""","""    case "rule": {
      if ("statedBy" in basis) {
        const at = basis.date ?? trigger.when;
        return at === null ? null : { basis: "rule", statedBy: basis.statedBy, anchor: { at }, cites: basis.cites };
      }
      const office = basis.office"""),
("""      return date === null ? null : { basis: "commitment", date, cites: basis.cites };
""","""      return date === null ? null : { ...basis, date };
"""),
("""  const basis = fields.due.basis;
  if (event?.status === "canceled")
    return { due: { nothingOwed: "event_canceled", basisKind: basis, lawSet: basis === "rule" }, reason: null };
  if (event?.putOff === true && timedFromTrigger(fields.due))
    return { due: postponed(basis), reason: "trigger_postponed" };
""","""  const basis = fields.due;
  if (event?.status === "canceled")
    return { due: { nothingOwed: "event_canceled", ...setBy(basis) }, reason: null };
  if (event?.putOff === true && timedFromTrigger(basis))
    return { due: postponed(basis), reason: "trigger_postponed" };
"""),
("""!(basis === "dependency" && trigger.kind""","""!(basis.basis === "dependency" && trigger.kind"""),
("""    if (counted.code === "rule_unknown" && ask.basis === "rule") {
""","""    if (counted.code === "rule_unknown" && "rule" in ask) {
"""),
("""    basis: fields.due.basis,
    lawSet: fields.due.basis === "rule",
""","""    basis: due.basisKind,
    lawSet: due.lawSet,
    ...("statedBy" in due ? { statedBy: due.statedBy } : {}),
"""),
("""  Derivation,
  DueRead,
""","""  Derivation,
  DueBasis,
  DueRead,
"""),
])
sub(o+'src/model-uses.ts',[
("""            record("The body's own stated date.", {
              basis: word("Always commitment.", ["commitment"]),
              date: orNull(dateTime("The date; null for the trigger's.")),
              cites: passage("The passage that states it."),
            }),
""","""            record("A day that the law or order it rests on states itself. Only for a source that is a law or an order.", {
              basis: word("Always rule.", ["rule"]),
              statedBy: word("Always law.", ["law"]),
              date: orNull(dateTime("The day; null for the trigger's.")),
              cites: passage("The passage of the law or the order that states it."),
            }),
            record("The body's own stated date.", {
              basis: word("Always commitment.", ["commitment"]),
              date: orNull(dateTime("The date; null for the trigger's.")),
              cites: passage("The passage that states it."),
            }),
            record("A day that a report recommends, which no law sets. Only for a source that is a recommendation.", {
              basis: word("Always commitment.", ["commitment"]),
              statedBy: word("Always report.", ["report"]),
              date: orNull(dateTime("The day; null for the trigger's.")),
              cites: passage("The passage of the report that states it."),
            }),
"""),
])
