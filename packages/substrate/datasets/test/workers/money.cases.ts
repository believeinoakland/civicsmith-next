// Money facts from tables: adopting a binding, asking for rows to be written, the consumer writing them through money's
// act, and the resolver money's slot is filled with.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { readFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { adoptBinding, bindingResolver, readMoneyIngest, stateTableData, writeMoneyFromTable } from "../../contract.ts";
import {
  act,
  capture,
  column,
  day,
  entity,
  fireOnce,
  identifier,
  later,
  looked,
  page,
  refusedWith,
  spreadsheet,
  table,
  value,
  world,
  wrote,
} from "./support.ts";

const CSV =
  "vendor,payer,fund,amount,paid\r\nV-100,V-999,231-00,1500.00,2025-03-15\r\nV-404,V-999,231-00,20.00,2025-03-16\r\nV-100,V-999,999-99,7.00,2025-03-17\r\n";
const COLUMNS = [
  column("vendor", "string", { role: "payee", resolves: { space: "vendor" } }),
  column("payer", "string", { role: "payer", resolves: { space: "vendor" } }),
  column("fund", "string", { role: "fund", resolves: { space: "fund" } }),
  column("amount", "number", { role: "amount", unit: "USD" }),
  column("paid", "date", { role: "period" }),
];
const ROLES = {
  amount: { column: "amount" },
  payer: { column: "payer" },
  payee: { column: "vendor" },
  payer_fund: { column: "fund" },
  period: { column: "paid" },
  kind: { value: "payment" },
  phase: { value: "actual" },
  stage: { value: "paid" },
  basis: { value: "cash" },
  currency: { value: "USD" },
};

export const Cases = casesObject({
  // canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
  "a binding maps money's roles to columns declared with them, or one value for every row, and is adopted once": async (
    s,
  ) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const binding = await wrote(w, adoptBinding, { table: t.key, roles: ROLES, reason: "It is so." });
    assert.deepEqual([binding.table, binding.by, binding.roles.kind], [t.key, "ann", { value: "payment" }]);
    assert.deepEqual(await wrote(w, adoptBinding, { table: t.key, roles: ROLES, reason: "It is so." }), binding);
    // A copy put back holds no secret of the first, and the binding is the same one there.
    s.storage.sql.exec("DELETE FROM meaning__substrate_datasets__stand_in_key");
    assert.deepEqual(await wrote(w, adoptBinding, { table: t.key, roles: ROLES, reason: "It is so." }), binding);
    const refused = async (roles: unknown) =>
      refusedWith(await act(w, adoptBinding, { table: t.key, roles, reason: "It is so." }), "binding_roles_refused");
    await refused({ ...ROLES, payee: { column: "amount" } });
    await refused({ ...ROLES, kind: { value: "loan" } });
    await refused({ ...ROLES, kind: { value: "constructor" } });
    await refused({ ...ROLES, payer: { value: "V-999" } });
    const { currency: _c, ...missing } = ROLES;
    await refused(missing);
    await refused({ ...ROLES, colour: { value: "red" } });
    refusedWith(
      await act(w, adoptBinding, { table: sha256("none"), roles: ROLES, reason: "It is so." }),
      "table_unknown",
    );
    refusedWith(
      await act(w, adoptBinding, { table: t.key, roles: ROLES, reason: "It is so." }, w.ctx.sessionless),
      "not_a_member",
    );
    const untested = await world(s, { hypothesisTest: false });
    refusedWith(
      await act(untested, adoptBinding, { table: t.key, roles: ROLES, reason: "It is so." }),
      "hypotheses_unreadable",
    );
  },

  // canon:r4txre — Rows that could not be written are listed with their reasons, and taking every row needs a stated reason
  // canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  "a member's request is written in the background, each row's outcome kept, a repeat writing no row twice": async (
    s,
  ) => {
    const w = await world(s);
    const town = await entity(w, "body", "Town of Ellery");
    const vendor = await entity(w, "institution", "Acme Paving");
    const sewer = await entity(w, "fund", "Sewer Fund");
    await identifier(w, town, "vendor", "V-999");
    await identifier(w, vendor, "vendor", "V-100");
    await identifier(w, sewer, "fund", "231-00");
    const t = value(await table(w, CSV, COLUMNS)).written;
    const binding = await wrote(w, adoptBinding, { table: t.key, roles: ROLES, reason: "It is so." });
    refusedWith(
      await act(w, writeMoneyFromTable, { binding: binding.key, rows: null, reason: null }),
      "reason_missing",
    );
    refusedWith(await act(w, writeMoneyFromTable, { binding: binding.key, rows: null, reason: " " }), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(
      await act(w, writeMoneyFromTable, {
        binding: binding.key,
        rows: null,
        reason: "https://db.example.com/?q=jane doe",
      }),
      "text_malformed",
    );
    refusedWith(
      await act(w, writeMoneyFromTable, { binding: binding.key, rows: [99], reason: null }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, writeMoneyFromTable, { binding: sha256("none"), rows: [2], reason: null }),
      "binding_unknown",
    );
    refusedWith(
      await act(w, writeMoneyFromTable, { binding: binding.key, rows: [2], reason: null }, w.ctx.sessionless),
      "not_a_member",
    );
    const { ingest } = await wrote(w, writeMoneyFromTable, {
      binding: binding.key,
      rows: null,
      reason: "the whole year's ledger",
    });
    const before = await looked(w, readMoneyIngest, { ingest, after: null, limit: 10 });
    assert.deepEqual(
      [before.done, before.outcomes.items, before.reason, before.rows],
      [false, [], "the whole year's ledger", null],
    );
    await fireOnce(w);
    const after = await looked(w, readMoneyIngest, { ingest, after: null, limit: 10 });
    assert.equal(after.done, true);
    const [written, refusedPayee, refusedFund] = after.outcomes.items;
    assert.deepEqual(refusedPayee, { row: "3", refused: "binding_refused", detail: "payee" });
    assert.deepEqual(refusedFund, { row: "4", refused: "binding_refused", detail: "payerFund" });
    const fact = written !== undefined && "written" in written ? written.written : "";
    const read = await looked(w, readFact, { fact });
    assert.deepEqual(
      [read.fact.by, read.fact.source, read.fact.payer.stated && read.fact.payer.fund],
      ["machine:substrate-money", { tableRow: { table: t.key, row: "2", binding: binding.key } }, sewer],
    );
    const again = await wrote(w, writeMoneyFromTable, { binding: binding.key, rows: [2], reason: null });
    await fireOnce(w);
    const repeat = await looked(w, readMoneyIngest, { ingest: again.ingest, after: null, limit: 10 });
    assert.deepEqual(repeat.outcomes.items, [{ row: "2", alreadyWritten: fact }]);
    assert.deepEqual(repeat.rows, [2]);
    refusedWith(await act(w, readMoneyIngest, { ingest: sha256("none"), after: null, limit: 10 }), "ingest_unknown");
    refusedWith(await act(w, readMoneyIngest, { ingest, after: "x", limit: 10 }), "position_malformed");
    refusedWith(await act(w, readMoneyIngest, { ingest, after: null, limit: 0 }), "arguments_malformed");
  },

  // canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
  // canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
  "no money fact is written from an amount or a day the table holds undetermined": async (s) => {
    const w = await world(s);
    const town = await entity(w, "body", "Town of Ellery");
    await identifier(w, town, "vendor", "V-999");
    await identifier(w, await entity(w, "fund", "Sewer Fund"), "fund", "231-00");
    const line = (amount: string, paid: string) => `V-999,V-999,231-00,"${amount}",${paid}\r\n`;
    const csv = `vendor,payer,fund,amount,paid\r\n${line("1.234", "2025-03-15")}${line("1.234,5", "2025-03-15")}${line("20", "2025")}`;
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
  "no money fact is written from a table whose document is no longer released for use, asked before or after": async (
    s,
  ) => {
    const w = await world(s);
    const town = await entity(w, "body", "Town of Ellery");
    const vendor = await entity(w, "institution", "Acme Paving");
    await identifier(w, town, "vendor", "V-999");
    await identifier(w, vendor, "vendor", "V-100");
    const t = value(await table(w, CSV, COLUMNS)).written;
    const document = w.fakes.captures.get(t.capture ?? "")?.document as string;
    const { payer_fund: _f, ...roles } = ROLES;
    const binding = await wrote(w, adoptBinding, { table: t.key, roles, reason: "It is so." });
    const ask = () => act(w, writeMoneyFromTable, { binding: binding.key, rows: [2], reason: null });
    const outcomes = async (ingest: string) => {
      const read = await looked(w, readMoneyIngest, { ingest, after: null, limit: 10 });
      return [read.done, read.outcomes.items];
    };
    const { ingest } = value(await ask()).written;
    w.fakes.notInUse.add(document);
    assert.deepEqual(await ask(), {
      ok: false,
      code: "document_not_in_use",
      items: [document],
      heldFor: "no_verdict",
    });
    await fireOnce(w);
    assert.deepEqual(await outcomes(ingest), [
      true,
      [{ row: "2", refused: "binding_refused", detail: "document_not_in_use" }],
    ]);
    // The same table declared from another capture, which is released, is written from.
    assert.equal(value(await table(w, CSV.replaceAll(",", ";"), COLUMNS)).written.key, t.key);
    later(w, 1);
    const again = value(await ask()).written;
    await fireOnce(w);
    const [done, [written]] = (await outcomes(again.ingest)) as [boolean, [object]];
    assert.deepEqual([done, "written" in written], [true, true]);
    // What was written stays read after its document's release is withdrawn.
    for (const one of w.fakes.captures.values()) w.fakes.notInUse.add(one.document);
    await looked(w, readFact, { fact: (written as { readonly written: string }).written });
  },

  // canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
  "a party's column read through a captured crosswalk resolves through its other end's space": async (s) => {
    const w = await world(s);
    const town = await entity(w, "body", "Town of Ellery");
    const vendor = await entity(w, "institution", "Acme Paving");
    await identifier(w, town, "vendor", "V-999");
    await identifier(w, vendor, "vendor", "V-100");
    const walk = value(
      await table(w, "local,official\r\nacme,V-100\r\n", [
        column("local", "string", { role: "crosswalk_from" }),
        column("official", "string", { role: "crosswalk_to", resolves: { space: "vendor" } }),
      ]),
    ).written;
    const t = value(
      await table(w, "vendor,payer,amount,paid\r\nacme,V-999,5.00,2025-03-15\r\n", [
        column("vendor", "string", { role: "payee", resolves: { crosswalk: walk.key } }),
        column("payer", "string", { role: "payer", resolves: { space: "vendor" } }),
        column("amount", "number", { role: "amount", unit: "USD" }),
        column("paid", "date", { role: "period" }),
      ]),
    ).written;
    const { payer_fund: _f, ...roles } = ROLES;
    const binding = await wrote(w, adoptBinding, { table: t.key, roles, reason: "It is so." });
    const { ingest } = await wrote(w, writeMoneyFromTable, { binding: binding.key, rows: [2], reason: null });
    await fireOnce(w);
    const [outcome] = (await looked(w, readMoneyIngest, { ingest, after: null, limit: 10 })).outcomes.items;
    const fact = outcome !== undefined && "written" in outcome ? outcome.written : "";
    const read = await looked(w, readFact, { fact });
    assert.equal(read.fact.payee.stated && read.fact.payee.entity, vendor);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a binding, an ingest and a fact whose payee a hidden crosswalk tells are absent to who may not see the crosswalk":
    async (s) => {
      const w = await world(s);
      await identifier(w, await entity(w, "body", "Town of Ellery"), "vendor", "V-999");
      await identifier(w, await entity(w, "institution", "Acme Paving"), "vendor", "V-100");
      const pairs = "local,official\r\nacme,V-100\r\n";
      const walk = value(
        await table(
          w,
          pairs,
          [
            column("local", "string", { role: "crosswalk_from" }),
            column("official", "string", { role: "crosswalk_to", resolves: { space: "vendor" } }),
          ],
          { capture: capture(w, pairs, true) },
        ),
      ).written;
      const t = value(
        await table(w, "vendor,payer,amount,paid\r\nacme,V-999,5.00,2025-03-15\r\n", [
          column("vendor", "string", { role: "payee", resolves: { crosswalk: walk.key } }),
          column("payer", "string", { role: "payer", resolves: { space: "vendor" } }),
          column("amount", "number", { role: "amount", unit: "USD" }),
          column("paid", "date", { role: "period" }),
        ]),
      ).written;
      const { payer_fund: _f, ...roles } = ROLES;
      const adopting = { table: t.key, roles, reason: "It is so." };
      const binding = await wrote(w, adoptBinding, adopting);
      const { ingest } = await wrote(w, writeMoneyFromTable, { binding: binding.key, rows: [2], reason: null });
      await fireOnce(w);
      const asked = { ingest, after: null, limit: 10 };
      const [outcome] = (await looked(w, readMoneyIngest, asked)).outcomes.items;
      const fact = outcome !== undefined && "written" in outcome ? outcome.written : "";
      await looked(w, readFact, { fact });
      const { bo } = w.ctx;
      refusedWith(await act(w, readFact, { fact }, bo), "fact_unknown");
      refusedWith(await act(w, readMoneyIngest, asked, bo), "ingest_unknown");
      refusedWith(
        await act(w, writeMoneyFromTable, { binding: binding.key, rows: [2], reason: null }, bo),
        "binding_unknown",
      );
      refusedWith(await act(w, adoptBinding, adopting, bo), "binding_roles_refused");
    },

  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  "a money fact written from a table is as settled as the row says, or else as the table's source is said to call it, read afresh":
    async (s) => {
      const w = await world(s);
      for (const number of ["V-100", "V-999"])
        await identifier(w, await entity(w, "institution", number), "vendor", number);
      const { payer_fund: _f, ...roles } = ROLES;
      /** A table of rows paid on days of their own, each with a cell of `settled` where there is one; and its facts. */
      const written = async (settled: readonly string[] | null, rows: number) => {
        const lines = Array.from({ length: rows }, (_, i) => {
          const cell = settled === null ? [] : [settled[i] ?? ""];
          return ["V-100", "V-999", `${i + 1}.00`, `2025-03-${10 + i}`, ...cell].join(",");
        });
        const extra = settled === null ? [] : [column("settled", "string", { role: "standing" })];
        const columns = [...COLUMNS.filter(({ name }) => name !== "fund"), ...extra];
        const csv = `${columns.map(({ name }) => name).join(",")}\r\n${lines.join("\r\n")}\r\n`;
        const t = value(await table(w, csv, columns)).written;
        const { key } = await wrote(w, adoptBinding, { table: t.key, roles, reason: "It is so." });
        const { ingest } = await wrote(w, writeMoneyFromTable, { binding: key, rows: null, reason: "all of it" });
        await fireOnce(w);
        const { items } = (await looked(w, readMoneyIngest, { ingest, after: null, limit: 10 })).outcomes;
        const facts = items.map((one) => ("written" in one ? one.written : assert.fail(JSON.stringify(one))));
        const says = (said: object) =>
          wrote(w, stateTableData, {
            table: t.key,
            capture: t.capture,
            focus: null,
            said: { standing: null, resolution: null, sourceDate: null, ...said },
          });
        const standings = async () => {
          const read = [];
          for (const fact of facts) read.push((await looked(w, readFact, { fact })).fact.standing);
          return read;
        };
        const bound = () => value(bindingResolver(w.datasets)(w.ctx.ann, t.key, key));
        return { says, standings, bound, document: w.fakes.captures.get(t.capture ?? "")?.document ?? "" };
      };

      const whole = await written(null, 1);
      const undetermined = (why: string) => ({ standing: "undetermined", why });
      assert.deepEqual(await whole.standings(), [undetermined("not_read")]);
      const preliminary = { standing: "preliminary", words: "Unaudited", passage: page(whole.document) };
      const date = day("2025-04-01");
      await whole.says({ standing: preliminary, sourceDate: { date, reason: "The clerk's letter" } });
      assert.deepEqual(await whole.standings(), [preliminary]);
      assert.deepEqual(whole.bound()?.dated, date);
      await whole.says({ standing: { standing: "undetermined" }, sourceDate: "undetermined" });
      assert.deepEqual(await whole.standings(), [undetermined("not_stated")]);
      assert.equal(whole.bound()?.dated, undefined);

      const byRow = await written(["Final", "", "as filed"], 3);
      const ofRows = [
        { standing: "final", words: "Final", passage: null },
        undetermined("not_stated"),
        undetermined("row_says_other"),
      ];
      assert.deepEqual(await byRow.standings(), ofRows);
      await byRow.says({ standing: { ...preliminary, passage: page(byRow.document) } });
      assert.deepEqual(await byRow.standings(), ofRows, "the table's never takes the row's place");
    },

  "the binding resolver answers an adopted binding only for its table and only to a call that sees the table": async (
    s,
  ) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const binding = await wrote(w, adoptBinding, { table: t.key, roles: ROLES, reason: "It is so." });
    const resolver = bindingResolver(w.datasets);
    const document = w.fakes.captures.get(t.capture ?? "")?.document;
    assert.deepEqual(value(resolver(w.ctx.ann, t.key, binding.key)), {
      binding: binding.key,
      table: t.key,
      passage: { document, extent: { kind: "document", ref: "the whole document" } },
      adoptedBy: "ann",
      at: binding.at,
    });
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    const second = capture(w, CSV.replaceAll("\r\n", "\n"));
    assert.equal(value(await table(w, CSV, COLUMNS, { capture: second })).written.key, t.key);
    w.fakes.keptIn.set(w.fakes.captures.get(second)?.document ?? "", () => true);
    const [toMember, toAssistant] = [w.ctx.ann, w.ctx.assistant].map((ctx) => value(resolver(ctx, t.key, binding.key)));
    assert.deepEqual([toMember?.membersOnly, toAssistant?.membersOnly], [undefined, true]);
    assert.equal(toAssistant?.passage?.document, document, "though the passage it names is open");
    assert.equal(value(resolver(w.ctx.ann, sha256("other") as never, binding.key)), null);
    assert.equal(value(resolver(w.ctx.ann, t.key, sha256("other") as never)), null);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "the passage a binding names is the sheet's range, of a declaration whose document is in use where one is": async (
    s,
  ) => {
    const w = await world(s);
    const cells = CSV.trim()
      .split("\r\n")
      .map((line) => line.split(",").map((text) => ({ text })));
    const extent = { sheet: "Ledger", range: "A1:E4" };
    const t = value(
      await table(w, "", COLUMNS, { capture: capture(w, spreadsheet([{ name: "Ledger", rows: cells }])), extent }),
    ).written;
    const binding = await wrote(w, adoptBinding, { table: t.key, roles: ROLES, reason: "It is so." });
    const named = () => value(bindingResolver(w.datasets)(w.ctx.ann, t.key, binding.key))?.passage;
    const first = w.fakes.captures.get(t.capture ?? "")?.document as string;
    const ranged = { kind: "sheet-range", sheet: "Ledger", range: "A1:E4", ref: "Ledger!A1:E4" };
    assert.deepEqual(named(), { document: first, extent: ranged });
    w.fakes.notInUse.add(first);
    assert.equal(named()?.document, first, "with no other, the one it was adopted over");
    const other = value(await table(w, CSV, COLUMNS)).written;
    assert.equal(other.key, t.key);
    const second = [...w.fakes.captures.values()].map((one) => one.document).find((one) => one !== first);
    assert.deepEqual(named(), { document: second, extent: { kind: "document", ref: "the whole document" } });
  },
});
