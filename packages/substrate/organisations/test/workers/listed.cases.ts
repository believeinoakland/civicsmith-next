// What an export takes of organisations: the rows its tables let leave, and the lines listed for a rendering in
// the order of their ids.
import assert from "node:assert/strict";
import { fire } from "@civicsmith/kernel-scheduler";
import { type Exporter, exportRows, exportTables, nameExporter } from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareTie, type Line, linesListed, ORGANISATIONS_READINGS, tiesOf, withdrawLine } from "../../contract.ts";
import { document, entity, line, looked, onPage, pkg, refusedWith, value, world, wrote } from "./support.ts";

const tie = (to: string) => ({
  entity: to,
  kind: "holds",
  capacity: "employee",
  note: "I worked at the harbor in 2019.",
  attribution: "name",
});

/** Every row of organisations' tables that leaves with an export, by table. */
function leaving(exporter: Exporter): ReadonlyMap<string, readonly unknown[]> {
  return new Map(
    exportTables(exporter, "meaning")
      .filter((one) => one.owner === ORGANISATIONS_READINGS.owner && one.exportClass !== "never")
      .map((one) => [
        String(one.table),
        value(exportRows(exporter, "meaning", one.owner, String(one.table), null, 1000)).rows,
      ]),
  );
}

export const Cases = casesObject({
  // canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "lines leave with an export, and no row that leaves holds a declared tie": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const recorded = await line(w, person, office);
    const { line: tied } = await wrote(w, declareTie, tie(office));
    await wrote(w, withdrawLine, { line: tied, reason: "It ended before the harbor vote." });
    const exporter = value(nameExporter(w.database, pkg("slice-export")));
    const rows = leaving(exporter);
    assert.deepEqual(
      (rows.get("line") as { readonly id: string }[]).map((row) => row.id),
      [recorded],
    );
    const text = JSON.stringify([...rows]);
    for (const word of [tied, "harbor"]) assert.ok(!text.includes(word), word);
    assert.equal((await looked<unknown, readonly Line[], string>(w, tiesOf, { member: null })).length, 1);
  },

  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "declaring a tie, withdrawing it and matching it change no row that leaves with an export": async (s) => {
    const w = await world(s);
    const office = await entity(w, "office", "Town Clerk");
    const exporter = value(nameExporter(w.database, pkg("slice-export")));
    const before = [...leaving(exporter)];
    const { line: tied } = await wrote(w, declareTie, tie(office));
    assert.deepEqual([...leaving(exporter)], before);
    await fire(w.scheduler);
    await wrote(w, withdrawLine, { line: tied, reason: "It ended." });
    assert.deepEqual([...leaving(exporter)], before);
  },

  // canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "the lines are listed in the order of their ids, a page at a time, standing and seen alone": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const secret = document(w, true);
    const lines: string[] = [];
    for (let n = 0; n < 5; n += 1) lines.push(await line(w, person, office));
    const hidden = await line(w, person, office, { basis: { passage: onPage(secret) } });
    await wrote(w, declareTie, tie(office));
    const ended = lines.pop() as string;
    await wrote(w, withdrawLine, { line: ended, reason: "Read wrong." });
    const all = (ctx = w.ctx.ann): readonly string[] => {
      const ids: string[] = [];
      let after: string | null = null;
      do {
        const page: Page<Line> = value(linesListed(w.organisations, ctx, after, 2));
        assert.ok(page.items.length <= 2);
        ids.push(...page.items.map((one) => one.id));
        after = page.next;
      } while (after !== null);
      return ids;
    };
    assert.deepEqual(all(), [...lines, hidden].sort());
    assert.deepEqual(all(w.ctx.bo), [...lines].sort());
    refusedWith(linesListed(w.organisations, w.ctx.ann, "x", 2), "position_malformed");
    for (const limit of [0, 1001, 1.5])
      refusedWith(linesListed(w.organisations, w.ctx.ann, null, limit), "arguments_malformed");
  },
});
