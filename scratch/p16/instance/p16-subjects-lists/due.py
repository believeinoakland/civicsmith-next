p='packages/ui/subjects/src/due-date.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
r('''import { basisSaid,''','''import { askRules, chooseRule, hasRules, type RulesRead } from "./due-rules.ts";
import { basisSaid,''')
r('''import { OPS } from "./ops.ts";''','''import { askPlaces, type PlacesRead } from "./from-places.ts";
import { OPS } from "./ops.ts";''')
r('''type Reads = {
''','''type Reads = PlacesRead & {
''')
r('''  readonly facts: FactsRead;
''','''  /** The rules of the team's places, asked for once a rule is to set the date. */
  readonly rules?: RulesRead;
  readonly facts: FactsRead;
''')
r('''  readonly basis: Basis | "";
''','''  readonly basis: Basis | "";
  /** The rule chosen, by its key. */
  readonly rule: string | null;
''')
r('''memory: { basis: "", ''','''memory: { basis: "", rule: null, ''')
r('''      const rule = typed("rule");
      if (rule === "") return''','''      const { rule } = memory;
      if (rule === null) return''')
r('''  const fields: Readonly<''','''  const rules = atTimes(readings.rules);
  const fields: Readonly<''')
r('''      field({
        name: "due-rule",
        label: "screen.due-date.rule",
        help: "screen.due-date.rule-help",
        takes: "line",
      }),
      dated
        ? field({
            name: "due-day",
            label: "screen.due-date.from-day",
            help: "screen.due-date.from-day-help",
            takes: "day",
          })
        : note("screen.due-date.from-event"),
''','''      chooseRule(view, rules, memory.rule, (rule) => remember({ rule, asked: null, missing: null })),
      !hasRules(rules)
        ? null
        : dated
          ? field({
              name: "due-day",
              label: "screen.due-date.from-day",
              help: "screen.due-date.from-day-help",
              takes: "day",
            })
          : note("screen.due-date.from-event"),
''')
r('''        basis === ""
          ? null
          : layout(
              "acts",''','''        basis === "" || (basis === "rule" && !hasRules(rules))
          ? null
          : layout(
              "acts",''')
r('''  asks: ({ subject }, { asked, source }, _me, _beside, now) => ({
''','''  asks: ({ subject }, { basis, asked, source }, _me, _beside, now) => ({
''')
r('''    ...(asked !== null && { worked''','''    ...(basis === "rule" && { rules: askRules(), places: askPlaces() }),
    ...(asked !== null && { worked''')
open(p,'w').write(s)
