import re
def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:80])
        s=s.replace(a,b)
    open(path,'w').write(s)
sub('packages/found/civil-time/contract.ts',[
("  overdueOn as overdueOnImpl,\n","  overdueOn as overdueOnImpl,\n  setBy as setByImpl,\n"),
("""export type BasisKind = "rule" | "commitment" | "dependency" | "window";
""","""export type BasisKind = "rule" | "commitment" | "dependency" | "window";

/** Whose a stated date is, one that nothing was counted for: a law's or an order's (`law`); a report's, which recommends
 *  it (`report`); the body's own (`body`); or the team's own (`team`). */
// canon:f1g411 — Every due date carries its basis kind from the start
export type StatedBy = "law" | "report" | "body" | "team";

/**
 * What sets a due date, told of every answer about one, a refused, an undetermined and a canceled one too: its basis
 * kind; whether law sets it, which only a rule does; and, where the date is stated and not counted, whose it is. A date
 * a law or an order states is of the kind `rule`; one a report recommends is told as the report's, under `commitment`,
 * and no law sets it. `statedBy` is absent from what is counted.
 */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:fgdedr — Only a rule may be called a deadline the law sets
export type DueSetBy =
  | { readonly basisKind: "rule"; readonly lawSet: true }
  | { readonly basisKind: "rule"; readonly lawSet: true; readonly statedBy: "law" }
  | { readonly basisKind: "commitment"; readonly lawSet: false; readonly statedBy: "body" | "report" }
  | { readonly basisKind: "window"; readonly lawSet: false; readonly statedBy: "team" }
  | { readonly basisKind: "dependency"; readonly lawSet: false };
"""),
("""/**
 * What `due` derives: a rule's count, the body's stated date with its citation, the team's own date, or a lead before
 * the event it must precede, with why.
 */
""","""/**
 * What `due` derives: a rule's count; a date that a law or an order states itself, or that a report recommends, each
 * with its citation; the body's stated date with its citation; the team's own date; or a lead before the event it must
 * precede, with why. That the citation is of a law, an order or a report is the caller's to know.
 */
"""),
("""  | ({ readonly basis: "rule" } & RuleQuery)
  | { readonly basis: "commitment"; readonly date: When; readonly citation: JsonValue }
""","""  | ({ readonly basis: "rule" } & RuleQuery)
  | { readonly basis: "rule"; readonly statedBy: "law"; readonly date: When; readonly citation: JsonValue }
  | { readonly basis: "commitment"; readonly date: When; readonly citation: JsonValue }
  | { readonly basis: "commitment"; readonly statedBy: "report"; readonly date: When; readonly citation: JsonValue }
"""),
("""/** How a stated date was taken: its basis kind, the date, a commitment's citation, and the runtime's versions. */
export interface StatedTrace {
  readonly basisKind: "commitment" | "window";
""","""/** How a stated date was taken: its basis kind, whose it is, the date, its citation (none for the team's own), and the
 *  runtime's versions. Nothing was counted for it, so it names no rule, no day passed over and no calendar. */
export interface StatedTrace {
  readonly basisKind: "rule" | "commitment" | "window";
  readonly statedBy: StatedBy;
"""),
("""/** A due date with its basis kind and whether law sets it. */
export type DueAnswer =
  | (RuleAnswer & { readonly basisKind: "rule"; readonly lawSet: true })
  | {
      readonly due: Due;
      readonly basisKind: "commitment" | "window";
      readonly lawSet: false;
      readonly trace: StatedTrace;
    }
  | { readonly due: Due; readonly basisKind: "dependency"; readonly lawSet: false; readonly trace: DependencyTrace }
  | ((Undetermined | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported">) & {
      readonly basisKind: BasisKind;
      readonly lawSet: boolean;
    });
""","""/** A due date with what sets it (`DueSetBy`). One of the kind `rule` was counted by a rule where it has no `statedBy`,
 *  and else is the day that a law or an order states, with the trace of a stated date. */
export type DueAnswer =
  | (RuleAnswer & { readonly basisKind: "rule"; readonly lawSet: true })
  | ({ readonly due: Due; readonly trace: StatedTrace } & Extract<DueSetBy, { readonly statedBy: StatedBy }>)
  | { readonly due: Due; readonly basisKind: "dependency"; readonly lawSet: false; readonly trace: DependencyTrace }
  | ((Undetermined | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported">) & DueSetBy);
"""),
])
s=open('packages/found/civil-time/contract.ts').read()
i=s.index("export const due: (query: DueQuery)")
print(s[i-900:i+100])
