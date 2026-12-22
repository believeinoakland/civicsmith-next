// What an export takes of organisations: the rows its tables let leave, and the lines and person facts listed for a
// rendering in the order of their ids.
import assert from "node:assert/strict";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { fire } from "@civicsmith/kernel-scheduler";
import { type Exporter, exportRows, exportTables, exportTombstones, nameExporter } from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareTie,
  expunge,
  type Line,
  linesListed,
  ORGANISATIONS_READINGS,
  type PersonFact,
  personFactsListed,
  personFactsOf,
  recordPersonFact,
  tiesOf,
  withdrawLine,
  withdrawPersonFact,
} from "../../contract.ts";
import {
  days,
  document,
  entity,
  line,
  looked,
  onPage,
  pkg,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const tie = (to: string) => ({
  entity: to,
  kind: "holds",
  capacity: "employee",
  note: "I worked at the harbor in 2019.",
  attribution: "name",
});

async function fact(w: World, person: string, kind: string, said: string, doc: string): Promise<string> {
  const { fact: id } = await wrote(w, recordPersonFact, {
    person,
    kind,
    value: said,
    valid: days(null, null),
    cites: onPage(doc),
  });
  return id;
}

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
  // canon:gmza1f — Each fact about a person travels to another team with its citation
  "lines and person facts leave with an export, and no row that leaves holds a declared tie, an address or a contact":
    async (s) => {
      const w = await world(s);
      const person = await entity(w, "person", "Pat Lee");
      const office = await entity(w, "office", "Town Clerk");
      const doc = document(w);
      const recorded = await line(w, person, office);
      const { line: tied } = await wrote(w, declareTie, tie(office));
      const named = await fact(w, person, "name", "Patricia Lee", doc);
      await fact(w, person, "address", "12 Quay Street", doc);
      const phone = await fact(w, person, "contact", "555-0100", doc);
      await wrote(w, withdrawLine, { line: tied, reason: "It ended before the harbor vote." });
      const exporter = value(nameExporter(w.database, pkg("slice-export")));
      const rows = leaving(exporter);
      assert.deepEqual(
        (rows.get("line") as { readonly id: string }[]).map((row) => row.id),
        [recorded],
      );
      assert.deepEqual(
        (rows.get("person_fact") as { readonly id: string }[]).map((row) => row.id),
        [named],
      );
      const text = JSON.stringify([...rows]);
      for (const word of [tied, "harbor", "12 Quay Street", "555-0100"]) assert.ok(!text.includes(word), word);
      await wrote(w, expunge, { item: { fact: phone }, ground: { ground: "unlawful_to_hold" } });
      const markers = value(exportTombstones(exporter, "meaning", 0, 100));
      assert.ok(!JSON.stringify(markers.tombstones).includes(phone));
      assert.equal((await looked<unknown, readonly Line[], string>(w, tiesOf, { member: null })).length, 1);
    },

  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "declaring a tie, withdrawing it and matching it change no row that leaves with an export": async (s) => {
    const w = await world(s);
    const office = await entity(w, "office", "Town Clerk");
    const exporter = value(nameExporter(w.database, pkg("slice-export")));
    // The first firing begins what the interest checks count, so that what follows is the tie's alone.
    await fire(w.scheduler);
    const before = [...leaving(exporter)];
    const { line: tied } = await wrote(w, declareTie, tie(office));
    assert.deepEqual([...leaving(exporter)], before);
    await fire(w.scheduler);
    await wrote(w, withdrawLine, { line: tied, reason: "It ended." });
    assert.deepEqual([...leaving(exporter)], before);
  },

  "a person's facts are read as one list in the order recorded, whichever table holds each": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const doc = document(w);
    const made: string[] = [];
    for (const [kind, said] of [
      ["address", "12 Quay Street"],
      ["name", "Patricia Lee"],
      ["contact", "555-0100"],
    ] as const) {
      w.clock.advance(1000);
      made.push(await fact(w, person, kind, said, doc));
    }
    await wrote(w, withdrawPersonFact, { fact: made[0], reason: "Another Pat Lee's." });
    const read = await looked<unknown, readonly PersonFact[], string>(w, personFactsOf, { person });
    assert.deepEqual(
      read.map((one) => [one.id, one.withdrawn === null]),
      [
        [made[0], false],
        [made[1], true],
        [made[2], true],
      ],
    );
  },

  // canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "the lines and person facts are listed in the order of their ids, a page at a time, standing and seen alone": async (
    s,
  ) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const doc = document(w);
    const secret = document(w, true);
    const lines: string[] = [];
    for (let n = 0; n < 5; n += 1) lines.push(await line(w, person, office));
    const hidden = await line(w, person, office, { basis: { passage: onPage(secret) } });
    await wrote(w, declareTie, tie(office));
    const ended = lines.pop() as string;
    await wrote(w, withdrawLine, { line: ended, reason: "Read wrong." });
    const facts: string[] = [];
    for (let n = 0; n < 3; n += 1) facts.push(await fact(w, person, "name", `Pat ${n}`, doc));
    await fact(w, person, "address", "12 Quay Street", doc);
    await wrote(w, withdrawPersonFact, { fact: facts.pop() as string, reason: "Read wrong." });
    type Listing = (
      ...given: Parameters<typeof linesListed>
    ) => Outcome<Page<{ readonly id: string }>, "arguments_malformed" | "position_malformed">;
    const all = (list: Listing, ctx = w.ctx.ann): readonly string[] => {
      const ids: string[] = [];
      let after: string | null = null;
      do {
        const page: Page<{ readonly id: string }> = value(list(w.organisations, ctx, after, 2));
        assert.ok(page.items.length <= 2);
        ids.push(...page.items.map((one) => one.id));
        after = page.next;
      } while (after !== null);
      return ids;
    };
    assert.deepEqual(all(linesListed), [...lines, hidden].sort());
    assert.deepEqual(all(linesListed, w.ctx.bo), [...lines].sort());
    assert.deepEqual(all(personFactsListed), [...facts].sort());
    refusedWith(linesListed(w.organisations, w.ctx.ann, facts[0] as string, 2), "position_malformed");
    refusedWith(personFactsListed(w.organisations, w.ctx.ann, "x", 2), "position_malformed");
    for (const limit of [0, 1001, 1.5])
      refusedWith(linesListed(w.organisations, w.ctx.ann, null, limit), "arguments_malformed");
  },
});
