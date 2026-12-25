def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:80])
        s=s.replace(a,b)
    open(path,'w').write(s)
sub('packages/found/civil-time/contract.ts',[
("""/** A due date with its basis kind: a rule's count (law sets it), a stated date, or a lead before the event it precedes. */
""","""/**
 * What sets a due date, by its basis kind and, for a day that a law or an order states or a report recommends, whose it
 * is: `lawSet` is worked out here alone, and whoever answers of a due date without `due`, as that nothing is owed, says
 * so by this.
 */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:fgdedr — Only a rule may be called a deadline the law sets
export const setBy: (
  asked:
    | { readonly basis: "rule"; readonly statedBy?: "law" }
    | { readonly basis: "commitment"; readonly statedBy?: "report" }
    | { readonly basis: "window" | "dependency" },
) => DueSetBy = setByImpl;

/** A due date with what sets it: a rule's count or the day a law or an order states (law sets either), any other stated
 *  date, or a lead before the event it precedes. */
"""),
])
sub('packages/found/civil-time/src/rules.ts',[
("""  DueQuery,
""","""  DueQuery,
  DueSetBy,
"""),
("""  SpanUnit,
  StatedTrace,
""","""  SpanUnit,
  StatedBy,
"""),
("""export function due(q: DueQuery): DueAnswer {
  if (q.basis === "rule") {
    return { ...evaluateRule(q), basisKind: "rule", lawSet: true };
  }
  if (q.basis === "commitment" || q.basis === "window") {
    const s = spanOf(newZones(), q.date);
    if (isRefusal(s)) return { ...s, basisKind: q.basis, lawSet: false };
    const trace: StatedTrace = {
      basisKind: q.basis,
      date: q.date,
      ...(q.basis === "commitment" ? { citation: q.citation } : {}),
      runtime: runtimeVersions(),
    };
    return { due: s.dt, basisKind: q.basis, lawSet: false, trace };
  }
""","""/** What sets a stated date, by whose it is. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:fgdedr — Only a rule may be called a deadline the law sets
const STATED = {
  law: { basisKind: "rule", lawSet: true, statedBy: "law" },
  report: { basisKind: "commitment", lawSet: false, statedBy: "report" },
  body: { basisKind: "commitment", lawSet: false, statedBy: "body" },
  team: { basisKind: "window", lawSet: false, statedBy: "team" },
} as const satisfies Readonly<Record<StatedBy, DueSetBy>>;
const COUNTED = {
  rule: { basisKind: "rule", lawSet: true },
  dependency: { basisKind: "dependency", lawSet: false },
} as const satisfies Readonly<Record<string, DueSetBy>>;

export function setBy(
  asked:
    | { readonly basis: "rule"; readonly statedBy?: "law" }
    | { readonly basis: "commitment"; readonly statedBy?: "report" }
    | { readonly basis: "window" | "dependency" },
): DueSetBy {
  switch (asked.basis) {
    case "rule":
      return asked.statedBy === undefined ? COUNTED.rule : STATED[asked.statedBy];
    case "commitment":
      return STATED[asked.statedBy ?? "body"];
    case "window":
      return STATED.team;
    case "dependency":
      return COUNTED.dependency;
  }
}

export function due(q: DueQuery): DueAnswer {
  if ("rule" in q) return { ...evaluateRule(q), ...COUNTED.rule };
  if (q.basis !== "dependency") {
    const set =
      "statedBy" in q ? STATED[q.statedBy] : q.basis === "commitment" ? STATED.body : STATED.team;
    const s = spanOf(newZones(), q.date);
    if (isRefusal(s)) return { ...s, ...set };
    const { basisKind, statedBy } = set;
    const citation = q.basis === "window" ? {} : { citation: q.citation };
    return { due: s.dt, ...set, trace: { basisKind, statedBy, date: q.date, ...citation, runtime: runtimeVersions() } };
  }
"""),
("""  if (isNo(r)) return { ...r, basisKind: "dependency", lawSet: false };
""","""  if (isNo(r)) return { ...r, ...COUNTED.dependency };
"""),
("""  return { due: r.due, basisKind: "dependency", lawSet: false, trace };
""","""  return { due: r.due, ...COUNTED.dependency, trace };
"""),
])
sub('packages/found/civil-time/test/rules.test.ts',[
("""  const win = due({ basis: "window", date: day("2026-11-03", LA) });
  assert.deepEqual([win.basisKind, win.lawSet], ["window", false]);
""","""  const win = due({ basis: "window", date: day("2026-11-03", LA) });
  assert.deepEqual([win.basisKind, win.lawSet], ["window", false]);
"""),
])
