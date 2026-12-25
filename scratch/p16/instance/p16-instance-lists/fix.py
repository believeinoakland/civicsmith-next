p='packages/kernel/instance/src/place-lists.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
r('''  readonly amount?: number;
  readonly count?: DayCount;
  readonly direction''','''  readonly amount?: number;
  /** A period in days as a profile may write it short, with neither units nor amount. */
  readonly days?: number;
  readonly count?: DayCount;
  readonly direction''')
r('''const timeOf = ({ units, amount, count }: Omit<Deadline, "bases">): C.RuleTime | null =>
  units === undefined || amount === undefined ? null : { amount, units, count: count ?? null };
''','''function timeOf({ units, amount, days, count }: Omit<Deadline, "bases">): C.RuleTime | null {
  if (units !== undefined && amount !== undefined) return { amount, units, count: count ?? null };
  return units === undefined && amount === undefined && days !== undefined
    ? { amount: days, units: "days", count: count ?? null }
    : null;
}
''')
r('''/** A value of a profile without how it is known (the status of a fact, and the basis that status goes by), which is no
 *  part of what a rule says. */
const ruleAlone = (value: unknown): string =>
  JSON.stringify(value, (key, part) => (key === "status" || key === "basis" ? undefined : part));
''','''/** What is no part of what a rule says: how it is known, on what basis, and by when that is to be confirmed. */
const NOT_THE_RULE: ReadonlySet<string> = new Set(["status", "basis", "confirm_by"]);

/** A value of a profile as the rule alone, in whatever order the profile writes its fields. */
const ruleAlone = (value: unknown): string =>
  JSON.stringify(value, (_, part: unknown) =>
    typeof part === "object" && part !== null && !Array.isArray(part)
      ? Object.fromEntries(
          Object.entries(part)
            .filter(([field]) => !NOT_THE_RULE.has(field))
            .sort(([a], [b]) => (a < b ? -1 : 1)),
        )
      : part,
  );
''')
open(p,'w').write(s)
p='packages/kernel/instance/test/place-lists.test.ts'
s=open(p).read()
r('''    Object.assign(entry(deadlines, "rule", "examiner_reply"), { amount: 30, owed_by: "group" });
''','''    // A profile may write a period in days short, as `days` alone.
    const reply = entry(deadlines, "rule", "examiner_reply");
    delete reply.units;
    delete reply.amount;
    Object.assign(reply, { days: 30, owed_by: "group" });
''')
open(p,'w').write(s)
