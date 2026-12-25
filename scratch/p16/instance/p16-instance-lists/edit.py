import re
def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:70])
        s=s.replace(a,b)
    open(path,"w").write(s)
P="packages/kernel/instance/"
sub(P+"contract.ts",[
('''/** A fact of a deadline rule on which the places chosen differ: what the rule is called (`label`), how much time it gives
 *  (`time`), which way it runs (`direction`), what it is counted from (`countedFrom`), the weekdays it is for (`onlyOn`),
 *  how its text changes (`changes`), whom it binds (`binds`), or something else of the rule, which the list doesn't
 *  carry and the count of a date may need. */
export type RuleFact = "label" | "time" | "direction" | "counted_from" | "weekdays" | "change" | "binds" | "else";
''','''/** How much time a deadline rule gives. `count` says which days count, where the profile says it of a rule in days. */
export type RuleTime = { readonly amount: number; readonly units: PeriodUnit; readonly count: DayCount | null };

/** What a deadline rule is counted from, and, where that is an act of another office, which one. */
export type RuleStart = {
  readonly start: PeriodStart;
  readonly office: { readonly role: string; readonly body: string } | null;
};

/** How the text of a deadline rule changes: the day (`YYYY-MM-DD`) from which it reads otherwise, the amount and the count
 *  of days it then has, each `null` where it stays as it was, the citation of the later text, and what that text rests on,
 *  for each place that gives it. */
export type RuleChange = {
  readonly from: string;
  readonly amount: number | null;
  readonly count: DayCount | null;
  readonly citation: string;
  readonly bases: readonly PlaceBasis[];
};

/** What one place says of a fact, and what the entry it stands in rests on there. */
export type PlaceSays<T> = PlaceBasis & { readonly says: T };

/** A fact of a deadline rule on which the places chosen differ, and what each place that states it says, in the order
 *  chosen: what the rule is called (`label`), how much time it gives (`time`), which way it runs (`direction`), what it is
 *  counted from (`countedFrom`), the weekdays it is for (`onlyOn`), how its text changes (`changes`), or whom it binds
 *  (`binds`). `else` is something else of the rule, which the list doesn't carry and the count of a date may need: each
 *  place then says the law in which its rule is to be read. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export type RuleDifference =
  | { readonly fact: "label" | "else"; readonly places: readonly PlaceSays<string>[] }
  | { readonly fact: "time"; readonly places: readonly PlaceSays<RuleTime>[] }
  | { readonly fact: "direction"; readonly places: readonly PlaceSays<PeriodDirection>[] }
  | { readonly fact: "counted_from"; readonly places: readonly PlaceSays<RuleStart>[] }
  | { readonly fact: "weekdays"; readonly places: readonly PlaceSays<readonly OpenSpan["day"][]>[] }
  | { readonly fact: "change"; readonly places: readonly PlaceSays<RuleChange>[] }
  | { readonly fact: "binds"; readonly places: readonly PlaceSays<DutyHolder>[] };
'''),
(''' *  - `time`: how much time it gives. `count` says which days count, where the profile says it of a rule in days.
''',''' *  - `time`: how much time it gives.
'''),
(''' *  - `countedFrom`: what it is counted from, and, where that is an act of another office, which one.
''',''' *  - `countedFrom`: what it is counted from.
'''),
(''' *  - `changes`: the day (`YYYY-MM-DD`) from which its text reads otherwise, the amount and the count of days it then has,
 *    each `null` where it stays as it was, the citation of the later text, and that text's own basis.
''',''' *  - `changes`: how its text changes from a later day.
'''),
(''' *  - `bases`: what it rests on.
 *  - `withheld`: the facts on which the places chosen differ. Each is `null` here, whole, and no place's is chosen.
''',''' *  - `bases`: what it rests on. That one place's was read from the law and another's ruled on shows here alone: the rule
 *    is the same.
 *  - `withheld`: the facts on which the places chosen differ, with what each says. Each is `null` here, whole, and no
 *    place's is chosen.
 *  - `passedOver`: the rules that the places give under the same key for something else, each by what it applies to, its
 *    citation and what it rests on. The acts that take the key go by this rule, so none of those can be chosen.
'''),
('''  readonly time: { readonly amount: number; readonly units: PeriodUnit; readonly count: DayCount | null } | null;
''','''  readonly time: RuleTime | null;
'''),
('''  readonly countedFrom: {
    readonly start: PeriodStart;
    readonly office: { readonly role: string; readonly body: string } | null;
  } | null;
''','''  readonly countedFrom: RuleStart | null;
'''),
('''  readonly changes: {
    readonly from: string;
    readonly amount: number | null;
    readonly count: DayCount | null;
    readonly citation: string;
    readonly basis: string;
  } | null;
''','''  readonly changes: RuleChange | null;
'''),
('''  readonly withheld: readonly RuleFact[];
};''','''  readonly withheld: readonly RuleDifference[];
  readonly passedOver: readonly {
    readonly appliesTo: RuleAppliesTo;
    readonly citation: string;
    readonly bases: readonly PlaceBasis[];
  }[];
};'''),
(''' *  once. Where one key is given to rules for two things, the rule listed is the first, which is the one the acts that take
 *  the key go by. That''',''' *  once. Where one key is given to rules for two things, the rule listed is the first, which is the one the acts that take
 *  the key go by, and it names the others. That'''),
(''' *  chosen give one key two meanings, it stands once, `differs` is `true`, and neither meaning is told; that act refuses
 *  such a kind, so a screen says that the places differ on it and doesn't offer it. */''',''' *  chosen give one key two meanings, it stands once, `differs` is `true`, and `meanings` tells each with what it rests on,
 *  in the order chosen, none taken as the kind's own; that act refuses such a kind, so a screen says that the places differ
 *  on it, by what each calls it, and doesn't offer it. */'''),
('''  | { readonly kind: string; readonly differs: true; readonly bases: readonly PlaceBasis[] };''','''  | {
      readonly kind: string;
      readonly differs: true;
      readonly meanings: readonly {
        readonly label: string;
        readonly forum: ForumKind;
        readonly bases: readonly PlaceBasis[];
      }[];
    };'''),
])
f=P+"src/place-lists.ts"
s=open(f).read()
i=s.index("/** The fact of a rule that a field"); j=s.index("/** The kinds of proceeding of the places combined")
s=s[:i]+'''/** The fact of a rule that a field of its entry belongs to; a field that is not here is no part of the answer. */
const FACT_OF: ReadonlyMap<string, C.RuleDifference["fact"]> = new Map<string, C.RuleDifference["fact"]>([
  ["label", "label"],
  ["units", "time"],
  ["amount", "time"],
  ["count", "time"],
  ["direction", "direction"],
  ["starts", "counted_from"],
  ["starter", "counted_from"],
  ["applies_on", "weekdays"],
  ["amended", "change"],
  ["owed_by", "binds"],
]);

const timeOf = ({ units, amount, count }: Deadline): C.RuleTime | null =>
  units === undefined || amount === undefined ? null : { amount, units, count: count ?? null };

const startOf = ({ starts, starter }: Deadline): C.RuleStart | null =>
  starts === undefined
    ? null
    : { start: starts, office: starter === undefined ? null : { role: starter.role, body: starter.body } };

/** The later text of the first of the entries that has one, on the bases of each: they are entries that agree on it. */
function changeOf(own: readonly OwnDeadline[]): C.RuleChange | null {
  const amended = own.find(({ entry }) => entry.amended !== undefined)?.entry.amended;
  if (amended === undefined) return null;
  const { from, amount, count, citation } = amended;
  const bases = own.flatMap(({ profile, entry }) =>
    entry.amended === undefined ? [] : [{ profile, basis: entry.amended.basis }],
  );
  return { from, amount: amount ?? null, count: count ?? null, citation, bases };
}

/** What each place that states a fact says of it. */
const said = <T>(own: readonly OwnDeadline[], read: (one: OwnDeadline) => T | null): readonly C.PlaceSays<T>[] =>
  own.flatMap((one) => {
    const says = read(one);
    return says === null ? [] : [{ profile: one.profile, basis: one.entry.basis, says }];
  });

function differenceOf(fact: C.RuleDifference["fact"], own: readonly OwnDeadline[]): C.RuleDifference {
  switch (fact) {
    case "label":
      return { fact, places: said(own, ({ entry }) => entry.label ?? null) };
    case "time":
      return { fact, places: said(own, ({ entry }) => timeOf(entry)) };
    case "direction":
      return { fact, places: said(own, ({ entry }) => entry.direction ?? null) };
    case "counted_from":
      return { fact, places: said(own, ({ entry }) => startOf(entry)) };
    case "weekdays":
      return { fact, places: said(own, ({ entry }) => entry.applies_on ?? null) };
    case "change":
      return { fact, places: said(own, (one) => changeOf([one])) };
    case "binds":
      return { fact, places: said(own, ({ entry }) => entry.owed_by ?? null) };
    case "else":
      return { fact, places: said(own, ({ entry }) => entry.citation) };
  }
}

/** A value of a profile without how it is known (the status of a fact, and the basis that status goes by), which is no
 *  part of what a rule says. */
const ruleAlone = (value: unknown): string =>
  JSON.stringify(value, (key, part) => (key === "status" || key === "basis" ? undefined : part));

const alike = (values: readonly string[]): boolean => new Set(values).size < 2;

/** The facts withheld of a rule, each once, with what each place says. */
function withheldOf(
  { conflicts }: Combined,
  { rule, applies_to }: Deadline,
  own: readonly OwnDeadline[],
): readonly C.RuleDifference[] {
  const at = `deadlines[${rule}/${applies_to}].`;
  const facts = conflicts
    .filter((one) => one.at.startsWith(at) && one.at !== `${at}status`)
    .filter(({ values }) => !alike(values.map(({ value }) => ruleAlone(value))))
    .map((one) => {
      const fact = FACT_OF.get(one.at.slice(at.length)) ?? "else";
      // Later texts may differ in what the list doesn't carry alone, such as how far the time can be extended.
      const told = fact === "change" && alike(own.flatMap((each) => ruleAlone(changeShown(each) ?? []) ));
      return told ? "else" : fact;
    });
  return [...new Set(facts)].map((fact) => differenceOf(fact, own));
}

/** The deadline rules of the places combined, one to a key; `profiles` are those places as each stands alone. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
export function rulesOf(given: Combined, profiles: readonly Profile[]): readonly C.DeadlineRule[] {
  const deadlines = (given.view.deadlines ?? []) as unknown as readonly Deadline[];
  const actions = (given.view.action_kinds ?? []) as unknown as readonly ActionKind[];
  // A rule applies to a kind of its own profile or to a claim, and to nothing else.
  const appliesTo = ({ applies_to }: Deadline): C.RuleAppliesTo => {
    const action = actions.find(({ kind }) => kind === applies_to);
    return action === undefined
      ? { what: "claim" }
      : { what: "action_kind", kind: action.kind, label: action.label };
  };
  // The acts look a rule up by its key alone and take the first, so a later one of that key can't be asked for.
  const firsts = deadlines.filter(({ rule }, index) => deadlines.findIndex((one) => one.rule === rule) === index);
  return firsts.map((one) => {
    const own = profiles.flatMap((profile) =>
      ((profile.deadlines ?? []) as unknown as readonly OwnDeadline["entry"][])
        .filter(({ rule, applies_to }) => rule === one.rule && applies_to === one.applies_to)
        .map((entry) => ({ profile: profile.id, entry })),
    );
    const withheld = withheldOf(given, one, own);
    const agreed = <T>(fact: C.RuleDifference["fact"], value: T | null | undefined): T | null =>
      withheld.some((differs) => differs.fact === fact) ? null : (value ?? null);
    return {
      rule: one.rule,
      label: agreed("label", one.label),
      appliesTo: appliesTo(one),
      binds: agreed("binds", one.owed_by),
      time: agreed("time", timeOf(one)),
      direction: agreed("direction", one.direction),
      countedFrom: agreed("counted_from", startOf(one)),
      onlyOn: agreed("weekdays", one.applies_on),
      changes: agreed("change", changeOf(own)),
      citation: one.citation,
      bases: basesOf(one.bases),
      withheld,
      passedOver: deadlines
        .filter((other) => other.rule === one.rule && other !== one)
        .map((other) => ({ appliesTo: appliesTo(other), citation: other.citation, bases: basesOf(other.bases) })),
    };
  });
}

'''+s[j:]
# simplify the changed-text comparison
s=s.replace('''alike(own.flatMap((each) => ruleAlone(changeShown(each) ?? []) ));''','''alike(shownChanges(own));''')
s=s.replace('''/** The facts withheld of a rule, each once, with''','''/** What the list would show of each place's later text. */
const shownChanges = (own: readonly OwnDeadline[]): readonly string[] =>
  said(own, (one) => changeOf([one])).map(({ says: { bases: _, ...shown } }) => JSON.stringify(shown));

/** The facts withheld of a rule, each once, with''')
s=s.replace('''    const bases = basesOf(meanings.flatMap((one) => one.bases));
    return meanings.length === 1
      ? { kind, differs: false, label, forum: forum_kind, bases }
      : { kind, differs: true, bases };
''','''    return meanings.length === 1
      ? { kind, differs: false, label, forum: forum_kind, bases: basesOf(bases) }
      : {
          kind,
          differs: true,
          meanings: meanings.map((one) => ({ label: one.label, forum: one.forum_kind, bases: basesOf(one.bases) })),
        };
''').replace("firsts.map(({ kind, label, forum_kind }) =>","firsts.map(({ kind, label, forum_kind, bases }) =>")
s=s.replace("  PeriodUnit,\n}","  PeriodUnit,\n  Profile,\n  ProfileId,\n}")
s=s.replace('''type ActionKind =''','''/** A place's own entry of a rule, with its own basis. */
type OwnDeadline = { readonly profile: ProfileId; readonly entry: Omit<Deadline, "bases"> & { readonly basis: string } };
type ActionKind =''',1)
s=s.replace("}: Deadline): C.RuleTime",'}: Omit<Deadline, "bases">): C.RuleTime').replace("}: Deadline): C.RuleStart",'}: Omit<Deadline, "bases">): C.RuleStart')
open(f,"w").write(s)
sub(P+"src/setup.ts",[("rules: given === null ? [] : rulesOf(given)","rules: given === null ? [] : rulesOf(given, given.view.profiles.flatMap((id) => get(id) ?? []))")])
sub("packages/edge/words/src/words/codes/kernel-instance.ts",[("  | Instance.RuleFact\n",'  | At<Instance.RuleDifference, "fact">\n')])
sub(P+"test/workers/instance.cases.ts",[('''        withheld: [],
      });''','''        withheld: [],
        passedOver: [],
      });'''),('''        basis: "2026-12-23 https://downloads''','''        bases: [
          {
            profile: "oakland-alameda",
            basis: "2026-12-23 https://downloads'''),('''pubinfo_2027.zip",
''','''pubinfo_2027.zip",
          },
        ],
''')])
sub(P+"test/place-lists.test.ts",[
('''function withAltered(alter: (copy: Altered) => void): Extract<Combination, { ok: true }> {
  const held = get(list().find(({ test: madeUp }) => madeUp)?.id as Profile["id"]) as Profile;
''','''function withAltered(
  alter: (copy: Altered) => void,
  madeUp = true,
): { readonly given: Extract<Combination, { ok: true }>; readonly profiles: readonly Profile[] } {
  const held = get(list().find((one) => one.test === madeUp)?.id as Profile["id"]) as Profile;
'''),
("  return made.ok ? made : assert","  return made.ok ? { given: made, profiles: [held, copy] } : assert"),
("/** The held profile made up for a test, read","/** The held profile made up for a test, or else the other one held, read"),
('''    Object.assign(entry(deadlines, "rule", "claim_notice"), { roll: false });
  });
  const rules = rulesOf(given);''','''    Object.assign(entry(deadlines, "rule", "claim_notice"), { roll: false });
    Object.assign(entry(deadlines, "rule", "registry_answer"), { status: "researched" });
  });
  const rules = rulesOf(given, profiles);'''),
('''assert.deepEqual([...(reply?.withheld ?? [])].sort(), ["binds", "time"]);''','''const [held, altered] = given.view.profiles.map((profile) => ({ profile, basis: "TEST" }));
  assert.deepEqual(reply?.withheld, [
    {
      fact: "time",
      places: [
        { ...held, says: { amount: 28, units: "days", count: "calendar" } },
        { ...altered, says: { amount: 30, units: "days", count: "calendar" } },
      ],
    },
    {
      fact: "binds",
      places: [
        { ...held, says: "body" },
        { ...altered, says: "group" },
      ],
    },
  ]);'''),
('''"claim_notice")?.withheld, ["else"]);
''','''"claim_notice")?.withheld, [
    {
      fact: "else",
      places: [
        { ...held, says: "Test Stat. § 9.20" },
        { ...altered, says: "Test Stat. § 9.20" },
      ],
    },
  ]);
  // How a place's rule is known is no part of what the rule says.
  assert.deepEqual(rules.find(({ rule }) => rule === "registry_answer")?.withheld, []);
'''),
('''test("a key given to rules for two things stands once, as the rule the acts go by", () => {''','''// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a later text that the places give alike is told on the basis of each", () => {
  const { given, profiles } = withAltered(({ deadlines }) => {
    const { amended } = entry(deadlines, "rule", "records_response");
    Object.assign(amended as Entry, { basis: "2026-12-24 https://law.example/later" });
  }, false);
  const changes = rulesOf(given, profiles).find(({ rule }) => rule === "records_response")?.changes;
  assert.deepEqual(changes?.bases, [
    {
      profile: given.view.profiles[0],
      basis: "2026-12-23 https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip",
    },
    { profile: "altered", basis: "2026-12-24 https://law.example/later" },
  ]);
});

test("a key given to rules for two things stands once, as the rule the acts go by, and the other is named", () => {'''),
('''const listed = rulesOf(given).filter''','''const listed = rulesOf(given, profiles).filter'''),
('''  assert.equal(listed[0]?.time?.amount, 2);
''','''  assert.equal(listed[0]?.time?.amount, 2);
  assert.deepEqual(
    listed[0]?.passedOver.map(({ appliesTo, bases }) => ({ appliesTo, bases })),
    [{ appliesTo: { what: "claim" }, bases: [{ profile: "altered", basis: "TEST" }] }],
  );
'''),
("said to be differed on, with neither told","said to be differed on, with what each place means"),
('''        bases: given.view.profiles.map((profile) => ({ profile, basis: "TEST" })),
''','''        meanings: given.view.profiles.map((profile, index) => ({
          label: "harbour commission inquiry",
          forum: index === 0 ? "commission" : "court",
          bases: [{ profile, basis: "TEST" }],
        })),
'''),
])
t=P+"test/place-lists.test.ts"; s=open(t).read()
a=s.split("test(\"a kind of")
a[0]=a[0].replace("const given = withAltered","const { given, profiles } = withAltered")
a[1]=a[1].replace("const given = withAltered","const { given } = withAltered")
open(t,"w").write('test("a kind of'.join(a))
