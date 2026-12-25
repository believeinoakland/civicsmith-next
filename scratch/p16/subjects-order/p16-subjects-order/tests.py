p='packages/ui/subjects/test/subjects.test.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r('''/** What a button of a view does. */
function pressed(''','''/** What choosing in a field of a view does at once. */
function choosing(view: unknown, name: string): (value: string) => void {
  const found = (at: unknown): ((value: string) => void) | undefined => {
    if (typeof at !== "object" || at === null) return undefined;
    const { name: is, atOnce } = at as { name?: string; atOnce?: { choose: (value: string) => void } };
    if (is === name && atOnce !== undefined) return atOnce.choose;
    return Object.values(at)
      .map(found)
      .find((one) => one !== undefined);
  };
  const choose = found(view);
  assert.ok(choose, name);
  return choose;
}

/** What a button of a view does. */
function pressed(''')
r('''    withdrawn: null,
  };
  const none = { occurrences: [], undated: [], unread: [] };
''','''    withdrawn: null,
  };
  const said = yes({ words: { items: [{ text: "The City will do so by June.", place: { kind: "pdf-page", ref: "page 9" } }] } });
  const none = { occurrences: [], undated: [], unread: [] };
''')
r('beside: yes({ given: one, more: { ahead, norm, statuses, ...more } }),','beside: yes({ given: one, more: { ahead, norm, statuses, "answer 0": said, ...more } }),')
r('''  assert.ok(text.includes(IMPLEMENTED.label) && text.includes("page 9") && !text.includes(IMPLEMENTED.status));
''','''  for (const part of [IMPLEMENTED.label, "page 9", "The City will do so by June."]) assert.ok(text.includes(part), part);
  assert.ok(!text.includes(IMPLEMENTED.status));
''')
r('''// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
// canon:fgdedr — Only a rule may be called a deadline the law sets
test("what an order or a report requires''','''// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
test("an answer that comes after a duty is held is quoted beside those quoted before, another member's among them", async () => {
  const quote = (status: string) => ({ status, cites: FROM });
  const duty = {
    id: "DUT-1",
    fields: {
      obligor: "ENT-2",
      performance: { act: "Answer the recommendation" },
      source: { kind: "recommendation", cites: FROM, by: null },
      reported: [quote("implemented")],
    },
    withdrawn: null,
  };
  const { act } = drawn(dueDate, {
    subject: "DUT-1",
    memory: { isQuoting: true, status: "implemented", reported: CHOSEN },
    readings: {
      ...FACTS,
      duty: named(duty),
      beside: yes({ given: duty, more: {} }),
      statuses: yes({ places: ["Port Ellery"], statuses: [IMPLEMENTED] }),
    },
  });
  const options = act(OPS.reviseObligation) as unknown as {
    args: (given: object) => object;
    first: (args: object, given: object, send: () => Promise<object>) => Promise<object>;
  };
  const args = options.args({ ...typing(), reason: "The City answered." });
  const [before, more] = [quote("implemented"), { status: "implemented", cites: CHOSEN.chosen.passage }];
  assert.deepEqual(args, {
    obligation: "DUT-1",
    changes: { reported: [before, more] },
    reason: "The City answered.",
  });
  const now = { fields: { ...duty.fields, reported: [before, quote("declined")] } };
  assert.deepEqual(await options.first(args, typing(), async () => now), {
    ...args,
    changes: { reported: [before, quote("declined"), more] },
  });
});

// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
// canon:fgdedr — Only a rule may be called a deadline the law sets
test("what an order or a report requires''')
r('''  const statuses = yes({ places: ["Port Ellery"], statuses: [IMPLEMENTED, differed] });
  const heldFrom''','''  const agreed = {
    status: "finding_agreed",
    differs: false,
    label: "Agrees with the finding",
    givenBy: [
      { citation: "Port Act § 2", appliesTo: null, bases: [PORT] },
      { citation: "Penal Code § 933.05", appliesTo: null, bases: [OAKLAND] },
    ],
  };
  const statuses = yes({ places: ["Oakland", "Port Ellery"], statuses: [IMPLEMENTED, agreed, differed] });
  const heldFrom''')
r('''    const { act } = matter(
      registered,
      {
        form: "order",
        from,
        source: CHOSEN,
        status,
        reported,
''','''    const { act, view, remembered } = matter(
      registered,
      {
        form: "order",
        from,
        source: CHOSEN,
        quoted: from === "court" ? [] : [{ status: "finding_agreed", source: CHOSEN.chosen }],
        status,
        reported,
''')
r('''    const args = act(OPS.declareObligation)?.args;
    // One''','''    const args = act(OPS.declareObligation)?.args;
    // What an office answered to one document is no answer to another.
    choosing(view, "from-0")(from === "court" ? "recommendation" : "court");
    const { status: kept, reported: passage, quoted } = remembered[0] as Record<string, unknown>;
    assert.deepEqual([kept, passage, quoted], [null, { words: "", chosen: null }, []]);
    // One''')
r('''  assert.deepEqual(report.reported, [{ status: "implemented", cites: { ...FROM, document: "INFO-2" } }]);
''','''  // An office may answer a finding and a recommendation in one reply, and each answer is quoted.
  assert.deepEqual(report.reported, [
    { status: "finding_agreed", cites: FROM },
    { status: "implemented", cites: { ...FROM, document: "INFO-2" } },
  ]);
  // Where places give one status under laws of their own, each law stands with its place's name.
  const offered = matter(registered, { form: "order", from: "court" }, { judged, statuses, places: PLACES }).text;
  for (const part of ["Oakland", "Port Ellery"]) assert.ok(offered.includes(part), part);
''')
open(p,'w').write(s)
