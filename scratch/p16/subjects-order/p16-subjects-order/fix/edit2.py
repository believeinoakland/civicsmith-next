exec(open('/tmp/claude-0/s/952222146101/scratchpad/subjects-order/p16-subjects-order/fix/edit.py').read().split("sub(R+'proceeding-page.ts'")[0])
sub(R+'standard-forms.ts',('''  const at = (name: string): string => `adopt-${name}-${made.adopt}`;
  const edition = editionOf(norm);
''','''  const at = (name: string): string => `adopt-${name}-${made.adopt}`;
  // By the body: what one did is never taken for another's.
  const eventOf = at(`event-${memory.whom.adopt.chosen?.id ?? ""}`);
  const edition = editionOf(norm);
'''))
T='/home/user/p16-subjects-order/packages/ui/subjects/test/subjects.test.ts'
sub(T,('typing({ "due-day": "2026-10-30" })','typing({ [`due-day-${sets}`]: "2026-10-30" })'),
('''  const typed = { "act-0": "Produce the 2024 rent schedules", "clause-0": "paragraph 4" };
  const heldFrom = (from: string) => {
    const { act } = matter(
      registered,
      { form: "order", from, source: CHOSEN, whom: { ...proceeding.memory.whom, obligor: office } },
      { zone: yes("America/Halifax") },
    );
    const args = act(OPS.declareObligation)?.args;
''','''  const jury = { words: "", chosen: { id: "ENT-8", label: "Civil Grand Jury", kind: "body" } };
  const judged = yes({ given: page({ norm: "STD-1", form: "order", citation: "Order of October 2" }), more: {} });
  const heldFrom = (from: string) => {
    const typed = { "act-0": "Produce the 2024 rent schedules", [`clause-${from}-0`]: "paragraph 4" };
    const { act } = matter(
      registered,
      { form: "order", from, source: CHOSEN, whom: { ...proceeding.memory.whom, obligor: office, maker: jury } },
      { zone: yes("America/Halifax"), judged },
    );
    const args = act(OPS.declareObligation)?.args;
    // One chosen before the list's page was turned is no longer offered.
    if (from === "court")
      assert.deepEqual(args?.(typing(typed, { "order-0": "STD-2" })), { missing: "screen.proceeding.order-needed" });
'''),
('typing({ ...typed, "by-0": "2026-10-30" }, chosen)','typing({ ...typed, [`by-${from}-0`]: "2026-10-30" }, chosen)'),
('{ kind: "recommendation", cites: FROM, by: "ENT-9" }','{ kind: "recommendation", cites: FROM, by: "ENT-8" }'),
('''  const { keys: held, text } = drawn(dueDate, {
    subject: "DUT-1",
    within: "OCC-1",
    readings: {
      ...FACTS,
      duty: named(duty),
      beside: yes({ given: duty, more: { ahead: yes({ ahead: { ...none, occurrences: [occurrence] } }), norm } }),
      occurrences: yes(none),
    },
  });
''','''  const ahead = yes({ ahead: { ...none, occurrences: [occurrence] } });
  const shown = (one: object, more: object) =>
    drawn(dueDate, {
      subject: "DUT-1",
      within: "OCC-1",
      readings: {
        ...FACTS,
        duty: named(one),
        beside: yes({ given: one, more: { ahead, norm, ...more } }),
        occurrences: yes(none),
      },
    });
  const { keys: held, text } = shown(duty, {});
'''),
('''  const own = drawn(dueDate, { readings: { ...FACTS, worked: yes(due("window", "team")) } }).keys;
''','''  // canon:9080e6 — The member sees the due date's basis
  const byLaw = { basis: "rule", statedBy: "law", norm: "STD-7", date: null, cites: FROM };
  const lawful = shown(
    { ...duty, fields: { ...duty.fields, due: byLaw } },
    {
      "day-law": yes({ norm: { norm: { citation: "Reply statute" } } }),
      "day-law-held": yes({ inForce: { answer: "not_in_force" } }),
    },
  );
  assert.ok(lawful.text.includes("Reply statute") && lawful.keys.includes("norms.in-force-answer.answer.not_in_force"));
  const own = drawn(dueDate, { readings: { ...FACTS, worked: yes(due("window", "team")) } }).keys;
'''))
