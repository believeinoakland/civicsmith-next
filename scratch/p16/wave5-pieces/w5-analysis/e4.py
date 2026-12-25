def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a[:80],s.count(a))
        s=s.replace(a,b)
    open(f,'w').write(s)
F='packages/found/formats/test/xlsx.test.ts'
s=open(F).read()
s=s.replace('''test("phonetic runs are not a string's text''','''// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
test("a cell the file stores as a number is told from a text that reads as one, and from a date", async () => {
  const xml = sheet(
    `<row r="1"><c r="B1"><v>1.234</v></c><c r="C1" t="str"><v>1.234</v></c><c r="D1" s="1"><v>45000</v></c></row><row r="3"><c r="B3" t="inlineStr"><is><t>7</t></is></c><c r="C3"><f>1+1</f><v>2</v></c></row>`,
  );
  const read = await cells(xlsx({ sheets: [{ name: "S", xml }], styles: styles([0, 14]) }), at("S"));
  assert.deepEqual([read.rowNumbers, read.numbers], [[1, 3], [[2], [3]]]);
});

test("phonetic runs are not a string's text''',1)
open(F,'w').write(s)
T='packages/substrate/datasets/test/workers/'
sub(T+'tables.cases.ts',[
('''    refusedWith(await declared("decimal_dot"), "vocabulary_unknown");
  },
''','''    refusedWith(await declared("decimal_dot"), "vocabulary_unknown");

    // Each end of a range is read in the column's locale, and either may be what makes it undetermined.
    const ranges = async (locale: string | null) => {
      const read = value(
        await table(w, "amount\\r\\n1.500-2.000\\r\\n500-1.200\\r\\n0.125\\r\\n", [column("amount", "number", { locale })]),
      ).written;
      const { items } = (await looked(w, readTable, { table: read.key, after: null, limit: 10 })).rows;
      return [items.map((one) => one.cells[0]), read.undetermined.listed.map((one) => one.row)];
    };
    assert.deepEqual(await ranges("decimal_comma"), [["1,500-2,000", "500-1,200", "0,125"], [4]]);
    assert.deepEqual(await ranges(null), [
      ["1.500-2.000", "500-1.200", "0.125"],
      [2, 3],
    ]);
  },

  // canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
  "a number that a workbook stores as one is held as that number whatever locale its column states": async (s) => {
    const w = await world(s);
    const rows = [
      [{ text: "amount" }],
      [{ number: "12.345" }],
      [{ number: "1234.5" }],
      [{ text: "1.234,5" }],
      [{ text: "1.234" }],
    ];
    const bytes = spreadsheet([{ name: "Ledger", rows }]);
    const held = async (locale: string | null) => {
      const read = await wrote(w, declareTable, {
        capture: capture(w, bytes),
        extent: { sheet: "Ledger", range: null },
        columns: [column("amount", "number", { locale })],
        header: ["amount"],
        vintage: null,
        focus: null,
      });
      const { items } = (await looked(w, readTable, { table: read.key, after: null, limit: 10 })).rows;
      return [items.map((one) => one.cells[0]), read.undetermined.listed.map((one) => one.row)];
    };
    assert.deepEqual(await held("decimal_comma"), [["12.3450", "1234.5", "1,234.5", "1,234"], []]);
    assert.deepEqual(await held(null), [
      ["12.3450", "1234.5", "1.234,5", "1.234"],
      [4, 5],
    ]);
  },
'''),
('''      assert.deepEqual(await wrote(w, declareTable, given), first);
''','''      assert.deepEqual(await wrote(w, declareTable, given), first);
      // A vintage is the same whatever order its parts are sent in.
      const dated = vintage("ledger", "2025-01-01", "2025-12-31");
      const { from, to, precision, zone } = dated.valid.valid;
      const held = await wrote(w, declareTable, { ...given, vintage: dated });
      const turned = { valid: { valid: { zone, precision, to, from } }, key: "ledger" };
      await wrote(w, declareTable, { ...given, vintage: turned }, w.ctx.bo);
      assert.equal((await wrote(w, declareTable, { ...given, vintage: turned }, w.ctx.bo)).by, held.by);
'''),
])
sub(T+'money.cases.ts',[
('''  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "no money fact is written from a table whose document''','''  // canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
  // canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
  "no money fact is written from an amount or a day the table holds undetermined": async (s) => {
    const w = await world(s);
    const town = await entity(w, "body", "Town of Ellery");
    await identifier(w, town, "vendor", "V-999");
    await identifier(w, town, "fund", "231-00");
    const line = (amount: string, paid: string) => `V-999,V-999,231-00,"${amount}",${paid}\\r\\n`;
    const csv = `vendor,payer,fund,amount,paid\\r\\n${line("1.234", "2025-03-15")}${line("1.234,5", "2025-03-15")}${line("20", "2025")}`;
    const outcomes = async (type: string, locale: string | null) => {
      const columns = COLUMNS.map((one) => (one.name === "amount" ? { ...one, type, locale } : one));
      const t = value(await table(w, csv, columns)).written;
      const { key } = await wrote(w, adoptBinding, { table: t.key, roles: ROLES, reason: "It is so." });
      const { ingest } = await wrote(w, writeMoneyFromTable, { binding: key, rows: [2, 3, 4], reason: null });
      await fireOnce(w);
      const { items } = (await looked(w, readMoneyIngest, { ingest, after: null, limit: 10 })).outcomes;
      const figures: unknown[] = [];
      for (const one of items) {
        const fact = "written" in one ? await looked(w, readFact, { fact: one.written }) : null;
        const code = "refused" in one ? one.refused : null;
        figures.push(fact !== null && "value" in fact.fact.figure ? fact.fact.figure.value : code);
      }
      return figures;
    };
    for (const type of ["number", "string"]) {
      assert.deepEqual(await outcomes(type, null), ["figure_malformed", "figure_malformed", "period_malformed"]);
      assert.deepEqual(await outcomes(type, "decimal_comma"), ["1234", "1234.5", "period_malformed"]);
    }
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "no money fact is written from a table whose document'''),
])
sub(T+'sets.cases.ts',[
('''        await act(w, recordDraw, { set: set.key, n: 2, seed: "", question: null, focus: null }),
        "draw_refused",
      );
''','''        await act(w, recordDraw, { set: set.key, n: 2, seed: "", question: null, focus: null }),
        "draw_refused",
      );
      refusedWith(
        await act(w, recordDraw, { set: set.key, n: 2, seed: "s".repeat(401), question: null, focus: null }),
        "text_malformed",
      );
'''),
('''    const row = await entity(w);
    refusedWith(await act(w, recordVisit, { ...base, exhibits: [row], observedAt: null }), "document_unknown");
''','''    const row = await entity(w);
    refusedWith(await act(w, recordVisit, { ...base, exhibits: [row], observedAt: null }), "document_unknown");
    const photo = captured(w);
    const many = Array.from({ length: 501 }, (_, i) => `DOC-${i}`);
    for (const exhibits of [[photo, photo], many])
      refusedWith(await act(w, recordVisit, { ...base, exhibits, observedAt: null }), "arguments_malformed");
'''),
('''    await act(w, recordVisit, {
      draw: d.key,
      item: a,
''','''    // Of two judged no and one yes the share doesn't end, and the count is worked out before anything is rounded.
    await visit(w, d.key, d.sample.find((one) => ![a, b, c, e].includes(one)) as string, "no");
    const third = (await looked(w, spotCheck, { draw: d.key, confidence: null })).estimate;
    assert.deepEqual([third.share, third.estimated], ["0.333333333333", "6.666666666667"]);
    await act(w, recordVisit, {
      draw: d.key,
      item: a,
'''),
('''  // canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a frozen act names''','''  // canon:2pb6vf — A member may freeze the held uses of powers they may see into a table, one row per act; a machine never does
  // canon:4x1he7 — Each row of a frozen table of uses takes its act's governing attestation's grade, and the table its weakest row's
  "an act that is a use of two powers is one row, drawn from as any other, and frozen again as it is graded now":
    async (s) => {
      const w = await world(s);
      const one = await heldUses(w, ["waiver"]);
      const other = await heldUses(w, []);
      const act1 = one.events[0]?.id as string;
      await wrote(w, linkUse, { obligation: other.power, event: act1, linked: true, reason: "it cites § 12" });
      const freeze = () => wrote(w, freezeUses, { office: null, from: null, to: null, focus: null });
      const first = await freeze();
      const read = await looked(w, readTable, { table: first.table.key, after: null, limit: 10 });
      assert.deepEqual(
        read.rows.items.map(({ cells }) => [cells[0], new Set(cells[2]?.split("; "))]),
        [[act1, new Set([one.clerk, other.clerk])]],
      );
      const draw = { set: first.table.key, n: 1, seed: "s", question: null, focus: null };
      assert.deepEqual((await wrote(w, recordDraw, draw)).sample, [act1]);
      // Another member's testimony comes to govern: it names no document, so the grade alone is another.
      const day = value(eventOf(w.time, w.ctx.ann, act1)).when;
      const said = { testimony: { basis: "I was there.", date: day } };
      const after = await wrote(w, attest, { event: act1, attestation: said }, w.ctx.bo);
      const theirs = after.attestations.find((each) => JSON.stringify(each.grade).includes('"bo"'))?.id;
      await wrote(w, chooseGoverning, { event: act1, attestation: theirs, reason: "Bo was nearer." });
      const again = await freeze();
      assert.deepEqual(again.rowGrades, [{ scale: "testimony", letter: "D", author: "bo" }]);
      assert.equal(again.table.key, first.table.key);
    },

  // canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a frozen act names'''),
])
P='packages/substrate/patterns/test/workers/patterns.cases.ts'
sub(P,[
('''        restsOn: [events[0]?.id, power, events[1]?.id],
''','''        restsOn: [...events.map(({ id }) => id)].sort().flatMap((id, i) => (i === 0 ? [id, power] : [id])),
'''),
('''    const kept = (key: string, derivation: string, at: string, restsOn: readonly string[]) => {
''','''    const [uses] = db.exec(`SELECT rests_on FROM "${table.name}"`).toArray();
    const kept = (key: string, derivation: string, at: string, restsOn: unknown) => {
'''),
('''        JSON.stringify(restsOn),
''','''        restsOn,
'''),
('''found, first.restsOn);
    kept("aa", "earlier, by its key the first", found, first.restsOn);
    kept("cc", "withheld", found, ["DOC-2026-9999"]);
''','''found, uses?.rests_on);
    kept("aa", "earlier, by its key the first", found, uses?.rests_on);
    kept("cc", "withheld", found, String(uses?.rests_on).replaceAll('"waiver"', '"discretion"'));
'''),
('''  "a pattern named, a gate and a page given are judged": async (s) => {''','''  // canon:n6sz2x — A pattern's result resting on a row the viewer may not see is withheld whole and not counted
  // canon:m3nb22 — A count is a disclosure
  "a result tells nothing of what a hidden document states of an act: neither its kind nor its day": async (s) => {
    const w = await world(s);
    const { events, power } = await heldUses(w, ["waiver", "discretion"]);
    await wrote(w, recordPatternGate, { pattern: "waiver_share", goldSet: "g", falseAlarmRate: "0.1" }, w.ctx.ada);
    const ask = { project: "PRJ-2026-0002", pattern: null, after: null, limit: 10 };
    const items = async (ctx = w.ctx.bo) => (await looked(w, patternResults, ask, ctx)).items;
    await fireOnce(w);
    const before = await items();
    assert.equal(before.length, 1);

    /** An attestation by a document only project A sees, stating a day. */
    const hidden = async (on: string) => {
      const passage = page(captured(w, true));
      const fact = await wrote(w, askForDate, { passage, kind: "signed", value: day(on), method: "read" });
      return { datedFact: fact.id, passage };
    };
    // A hidden document dates the second act before the first: Bo's answer, and when it was found, stay as they were.
    const second = events[1]?.id as string;
    const { attestations } = await wrote(w, attest, { event: second, attestation: await hidden("2026-01-05") });
    const theirs = attestations.find(({ by }) => "datedFact" in by)?.id;
    await wrote(w, chooseGoverning, { event: second, attestation: theirs, reason: "It says so." });
    later(w, 61);
    await fireOnce(w);
    assert.deepEqual(await items(), before);

    // An act that a hidden document states to be a waiver, merged with one Bo reads as discretion, is one use, and what
    // is worked out from it is withheld from him, who reads it otherwise.
    const kept = await wrote(w, holdEvent, {
      kind: "waiver",
      status: "scheduled",
      attestation: await hidden("2026-02-10"),
      where: null,
      concerns: [],
      within: null,
    });
    await wrote(w, linkUse, { obligation: power, event: kept.id, linked: true, reason: "it cites § 12" });
    await wrote(w, mergeEvents, { keep: kept.id, absorb: second, reason: "One act." });
    later(w, 61);
    await fireOnce(w);
    assert.deepEqual(await items(), []);
    const [told] = await items(w.ctx.ann);
    assert.deepEqual(told?.denominator, { counted: 2, sample: false, whole: 2 });
    assert.deepEqual(told?.value, { figure: { value: "1.000000000000", sign: "+", precision: "exact" } });
  },

  "a pattern named, a gate and a page given are judged": async (s) => {'''),
('''      await act(w, recordPatternGate, { pattern: "waiver_share", goldSet: " ", falseAlarmRate: "0.1" }, w.ctx.ada),
      "gate_malformed",
    );
''','''      await act(w, recordPatternGate, { pattern: "waiver_share", goldSet: " ", falseAlarmRate: "0.1" }, w.ctx.ada),
      "gate_malformed",
    );
    const long = { pattern: "waiver_share", goldSet: "g", falseAlarmRate: `0.${"0".repeat(200)}` };
    refusedWith(await act(w, recordPatternGate, long, w.ctx.ada), "gate_malformed");
'''),
('''import { linkUse } from "@civicsmith/substrate-obligations";
''','''import { linkUse } from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
'''),
("import {\n  act,\n  event,\n","import {\n  act,\n  captured,\n  day,\n  event,\n"),
("  looked,\n  PROJECT_A,","  looked,\n  page,\n  PROJECT_A,"),
])
s=open(P).read(); s=s.replace("const page = (after: string | null) => value(noticed({ after, limit: 1 }));\n    const pages = [page(null)];","const pageAt = (after: string | null) => value(noticed({ after, limit: 1 }));\n    const pages = [pageAt(null)];").replace("pages.push(page(next))","pages.push(pageAt(next))"); open(P,'w').write(s)
A='packages/substrate/analysis/test/workers/'
sub(A+'calculations.cases.ts',[
('''  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a calculation measured against a released policy''','''  // canon:4994gh — A recipe calculation can be exported as a spreadsheet that opens anywhere and recomputes to the stored results
  "a rounding whose tie a spreadsheet takes the other way is exported as its stored value": async (s) => {
    const w = await world(s);
    const cites = page(captured(w));
    const names = ["low", "high", "one", "many"];
    const inputs = ["2.5", "3.5", "1", "8192"].map((one, i) => ({
      name: names[i],
      ref: { figure: figure(one), cites },
    }));
    const recipe = {
      method: "bio-calc/1",
      inputs: names.map((name) => ({ name, kind: "figure" })),
      steps: [
        { as: "to_even", op: "round", of: "low", places: 0, mode: "half_even" },
        { as: "to_even_up", op: "round", of: "high", places: 0, mode: "half_even" },
        { as: "up", op: "round", of: "low", places: 0, mode: "half_up" },
        { as: "part", op: "ratio", numerator: "one", denominator: "many" },
      ],
      output: "part",
    };
    const made = await wrote(w, createCalculation, args(inputs, { kind: "ratio", recipe }));
    const { file } = await looked(w, exportCalculation, { calculation: made.id });
    const read = await readEnvelope(Uint8Array.from(atob(file), (ch) => ch.charCodeAt(0)));
    if (!read.ok) assert.fail(`the export was not read: ${read.code}`);
    assert.deepEqual(
      read.formulas.map((one) => [one.cell, one.formula, one.cached]),
      [
        ["B3", "ROUND('figures'!B2,0)", "4"],
        ["B4", "ROUND('figures'!B1,0)", "3"],
      ],
    );
    assert.deepEqual(
      read.constants.filter((one) => one.sheet === "steps" && !one.cell.startsWith("A")).map((one) => one.value),
      ["2", "0.000122070312"],
    );
  },

  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a calculation measured against a released policy'''),
('''    refusedWith(
      await act(w, createCalculation, args([{ name: "all", ref: { table: whole.key } }], { kind: "target" })),
      "threshold_refused",
    );
''','''    // A target that is a range is met where all the measure may stand for lies in it, and settles nothing at its edge.
    const range = (low: string, high: string) => ({ low, high, sign: "+", precision: "range" });
    const against = async (within: Record<string, unknown>) => {
      const { id } = await targetPolicy(w, harbour, "within", within);
      const { target } = await wrote(w, createCalculation, targetArgs(part.key, whole.key, id));
      return target !== null && "met" in target.reading ? target.reading.met : null;
    };
    assert.deepEqual(
      [
        await against(range("0.2", "0.25")),
        await against(range("0.26", "0.3")),
        await against({ ...range("0.2", "0.3"), lowPrecision: "rounded" }),
        await against({ ...range("0.1", "0.3"), lowPrecision: "rounded" }),
      ],
      ["met", "not_met", "undetermined", "met"],
    );
    refusedWith(
      await act(w, createCalculation, args([{ name: "all", ref: { table: whole.key } }], { kind: "target" })),
      "threshold_refused",
    );
'''),
])
sub(A+'proposals.cases.ts',[
('''    const toEdit = await propose(9, recipe);
''','''    const toEdit = await propose(9, recipe);
    const gone = { recipe: { ...recipe.recipe, inputs: [{ name: "requests", ref: { table: "a".repeat(64) } }] } };
    const lost = await act(w, acceptAnalysisProposal, {
      proposal: toEdit,
      taken: { uptake: "edited", content: gone },
      reason: "It is so.",
    });
    refusedWith(lost, "input_unknown");
    assert.deepEqual((lost as { facts?: unknown }).facts, [{ name: "input", value: "requests" }]);
'''),
])
sub(A+'workbooks.cases.ts',[
('''    assert.deepEqual(
      lint.filter((one) => one.kind === "range_short").map((one) => one.cell),
      ["D1", "D2", "E2"],
    );
  },
''','''    assert.deepEqual(
      lint.filter((one) => one.kind === "range_short").map((one) => one.cell),
      ["D1", "D2", "E2"],
    );
    // A label that reads as a figure is no number, and a number kept as text is one.
    const below = ["2019-2020", "5%", "about 5", "00123", "7"].map((label, i) => ({
      name: `S${i}`,
      rows: [[n("1"), read("SUM(A1:A2)")], [n("2")], [{ text: label }]],
    }));
    const labeled = await looked(w, readWorkbook, { calculation: await added(w, spreadsheet(below)) });
    assert.deepEqual(
      labeled.lint.filter((one) => one.kind === "range_short").map((one) => one.sheet),
      ["S4"],
    );
  },

  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  "a large workbook whose every row is summed is held and read in a moment": async (s) => {
    const w = await world(s);
    const five = ["1", "2", "3", "4", "5"].map((number) => ({ number }));
    const rows = Array.from({ length: 20_000 }, (_, i) => [
      ...five,
      { formula: `SUM(A${i + 1}:E${i + 1})`, cached: { number: "15" } },
    ]);
    const id = await added(w, spreadsheet([{ name: "Model", rows }]));
    const { lint, grade } = await looked(w, readWorkbook, { calculation: id });
    assert.deepEqual([lint, grade.inputs.map((one) => one.name)], [[], ["unbound", "formulas"]]);
  },

  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  "a workbook is not held in a project its member left while the file was read": async (s) => {
    const w = await world(s);
    const address = capture(w, spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]));
    const held = w.fakes.captures.get(address);
    if (held === undefined) assert.fail("the capture is held");
    w.fakes.captures.set(address, {
      ...held,
      get bytes() {
        w.fakes.positions.set(`ann ${PROJECT_A}`, "invited");
        return held.bytes;
      },
    });
    refusedWith(
      await act(w, addWorkbook, { capture: address, question: "q", period: YEAR, focus: PROJECT_A }),
      "focus_refused",
    );
  },
'''),
])
