p='packages/edge/words/test/say.test.ts'
s=open(p).read()
a=s.index('test("why a refusal came is said'); b=s.index("// ---- what fills a sentence ----")
s=s[:a]+'''test("why a refusal came is said before its facts, a place as a person counts it, with the figure it is past", () => {
  const facts = (why: Omit<Refused, "code">) => refusalWords({ code: "last_owner", ...why }).facts;
  const told = (name: string, value: unknown) => ({
    key: "refusal.fact-told",
    values: { name: { key: `refusal.fact.${name}` }, value },
  });
  const outside = (field: string, value: string | number, figure: number | null) =>
    facts({ outside: { code: "extent_outside", field, value, figure } });
  const why = told("reason", { key: "passages.extent_outside" });
  assert.deepEqual(outside("page", 9, 4), [why, told("page", 10), told("bound", 4)]);
  assert.deepEqual(outside("at.para", 7, 3), [why, told("para", 8), told("bound", 3)]);
  assert.deepEqual(outside("slide", 3, 2), [why, told("slide", 3), told("bound", 2)]);
  assert.deepEqual(outside("sheet", "Budget", null), [why, told("sheet", "Budget")]);
  for (const [heldFor, key] of [
    ["scan_hold", "file-safety.scan_hold"],
    ["uses_unreadable", "record-declared.uses_unreadable"],
    ["not_citable_yet", "passages.not-citable.not_citable_yet"],
    ["observation_withdrawn", "refusal.observation_withdrawn.says"],
  ] as const)
    assert.deepEqual(facts({ heldFor }), [told("reason", { key })]);
  assert.deepEqual(facts({ heldFor: "not_in_the_list", browser: "stopped", facts: [{ name: "size", value: 12 }] }), [
    told("reason", "not_in_the_list"),
    told("reason", { key: "fetch.browser-fault.stopped" }),
    told("size", 12),
  ]);
});

'''+s[b:]
s=s.replace("  placeholdersOf,\n  refusalWords,","  placeholdersOf,\n  type Refused,\n  refusalWords,",1)
open(p,'w').write(s)
