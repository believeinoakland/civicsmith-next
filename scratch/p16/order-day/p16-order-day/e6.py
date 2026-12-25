def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:90])
        s=s.replace(a,b)
    open(path,'w').write(s)
w='packages/edge/words/src/words/'
sub(w+'codes/found-civil-time.ts',[
("""  | CivilTime.BasisKind
""","""  | CivilTime.BasisKind
  | CivilTime.StatedBy
"""),
("""  dependency: "Set by something that has to come first",
""","""  dependency: "Set by something that has to come first",
  law: "A law or an order states this day.",
  report: "A report recommends this day. It is no deadline the law sets.",
  body: "The body stated this day itself. It is no deadline the law sets.",
  team: "Your team set this day itself. It is no deadline the law sets.",
"""),
])
sub(w+'codes/substrate-obligations.ts',[
("""  | At<Obligations.DueBasis, "basis">
""","""  | At<Obligations.DueBasis, "basis">
  | At<Obligations.DueBasis, "statedBy">
  | At<Obligations.Derivation, "statedBy">
"""),
])
sub(w+'refusals.ts',[
("""  exception_unknown: ["This duty has no such exception now.", "Open the duty to see its exceptions."],
""","""  exception_unknown: ["This duty has no such exception now.", "Open the duty to see its exceptions."],
  stated_day_refused: [
    "A day is the law's only where the duty comes of a law or an order, and a report's only where it comes of a report's recommendation.",
    "Choose what the duty comes of, or hold the day as one the body stated itself.",
  ],
"""),
])
s=open(w+'codes/substrate-obligations.ts').read()
s=s.replace("export const obligations = vocabulary<Met>()({","""export const obligations = vocabulary<
  Met,
  Record<never, never>,
  { "civil-time": readonly ["law", "report", "body", "team"] }
>()({""",1)
assert s.rstrip().endswith("});")
s=s.rstrip()[:-3]+'}, { "civil-time": ["law", "report", "body", "team"] });\n'
open(w+'codes/substrate-obligations.ts','w').write(s)
u='packages/ui/subjects/src/'
sub(u+'due-date.ts',[
("""  ...(due.basis === "commitment" ? [due.cites] : []),
""","""  ...("cites" in due ? [due.cites] : []),
"""),
("""          ...(basis.basis === "commitment"
""","""          ...("cites" in basis
"""),
("""                  : basisSaid(told.basisKind),
""","""                  : basisSaid(told),
"""),
])
sub(u+'due-working.ts',[
("""type RuleTold = Extract<Settled, { readonly basisKind: "rule" }>;
""","""type RuleTold = Exclude<Extract<Settled, { readonly basisKind: "rule" }>, { readonly statedBy: unknown }>;
"""),
("""/** What sets it, in words: only a rule is a deadline the law sets. */
// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:9080e6 — The member sees the due date's basis
export const basisSaid = (kind: DueTold["basisKind"]): View =>
  said(
    kind === "rule"
      ? "screen.due-date.set-by-law"
      : kind === "commitment"
        ? "screen.due-date.set-by-commitment"
        : kind === "dependency"
          ? "screen.due-date.set-by-dependency"
          : "screen.due-date.set-by-window",
  );
""","""/** What sets it, in words: only a rule is a deadline the law sets; and a day that a law or an order states, or a report
 *  recommends, is told as theirs. */
// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:9080e6 — The member sees the due date's basis
export const basisSaid = (told: DueTold): View =>
  "statedBy" in told && (told.statedBy === "law" || told.statedBy === "report")
    ? said(codeWord("civil-time", told.statedBy))
    : said(
        told.basisKind === "rule"
          ? "screen.due-date.set-by-law"
          : told.basisKind === "commitment"
            ? "screen.due-date.set-by-commitment"
            : told.basisKind === "dependency"
              ? "screen.due-date.set-by-dependency"
              : "screen.due-date.set-by-window",
      );
"""),
("""  const basis = basisSaid(told.basisKind);
""","""  const basis = basisSaid(told);
"""),
("""  if (told.basisKind !== "rule")
""","""  if (told.basisKind !== "rule" || "statedBy" in told)
"""),
])
