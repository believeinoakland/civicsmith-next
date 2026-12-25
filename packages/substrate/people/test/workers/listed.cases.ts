// What an export takes of people: the rows its tables let leave, and the person facts listed for a rendering in the
// order of their ids.
import assert from "node:assert/strict";
import { type Exporter, exportRows, exportTables, exportTombstones, nameExporter } from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  expungeOfPerson,
  linkSourceToPerson,
  PEOPLE_READINGS,
  type PersonFact,
  personFactsListed,
  personFactsOf,
  recordPersonFact,
  withdrawPersonFact,
} from "../../contract.ts";
import {
  days,
  document,
  entity,
  looked,
  onPage,
  pkg,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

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

/** Every row of people's tables that leaves with an export, by table. */
function leaving(exporter: Exporter): ReadonlyMap<string, readonly unknown[]> {
  return new Map(
    exportTables(exporter, "meaning")
      .filter(
        ({ owner, exportClass }) =>
          owner === PEOPLE_READINGS.owner && exportClass !== "never" && exportClass !== "leaves_locked",
      )
      .map((one) => [
        String(one.table),
        value(exportRows(exporter, "meaning", one.owner, String(one.table), null, 1000)).rows,
      ]),
  );
}

export const Cases = casesObject({
  // canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
  // canon:gmza1f — Each fact about a person travels to another team with its citation
  "person facts leave with an export, and no row that leaves tells of a contact, a contact removed or a source": async (
    s,
  ) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const doc = document(w);
    const named = await fact(w, person, "name", "Patricia Lee", doc);
    const contact = await fact(w, person, "contact", "pat@quay.example", doc);
    w.sources.set("SRC-1", ["ann"]);
    await wrote(w, linkSourceToPerson, { source: "SRC-1", person, evidence: "x", sight: ["ann"] });
    const exporter = value(nameExporter(w.database, pkg("slice-export")));
    const travelling = () => JSON.stringify([...leaving(exporter)]);
    assert.deepEqual(
      (leaving(exporter).get("person_fact") as { readonly id: string }[]).map((row) => row.id),
      [named],
    );
    for (const word of [contact, "pat@quay.example", "SRC-1"]) assert.ok(!travelling().includes(word), word);
    await wrote(w, expungeOfPerson, { item: { fact: contact }, ground: { ground: "unlawful_to_hold" } });
    const markers = value(exportTombstones(exporter, "meaning", 0, 100));
    assert.ok(!JSON.stringify(markers.tombstones).includes(contact));
    assert.ok(!travelling().includes(contact));
  },

  "a person's facts are read as one list in the order recorded, whichever table holds each": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const doc = document(w);
    const made: string[] = [];
    for (const [kind, said] of [
      ["contact", "pat@quay.example"],
      ["name", "Patricia Lee"],
      ["locality", "Harbor Town"],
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
  "the person facts are listed in the order of their ids, a page at a time, standing and seen alone": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const doc = document(w);
    const secret = document(w, true);
    const facts: string[] = [];
    for (let n = 0; n < 3; n += 1) facts.push(await fact(w, person, "name", `Pat ${n}`, doc));
    const hidden = await fact(w, person, "name", "P. Lee", secret);
    await fact(w, person, "contact", "pat@quay.example", doc);
    await wrote(w, withdrawPersonFact, { fact: facts.pop() as string, reason: "Read wrong." });
    const all = (ctx = w.ctx.ann): readonly string[] => {
      const ids: string[] = [];
      let after: string | null = null;
      do {
        const page: Page<PersonFact> = value(personFactsListed(w.people, ctx, after, 2));
        assert.ok(page.items.length <= 2);
        ids.push(...page.items.map((one) => one.id));
        after = page.next;
      } while (after !== null);
      return ids;
    };
    assert.deepEqual(all(), [...facts, hidden].sort());
    assert.deepEqual(all(w.ctx.bo), [...facts].sort());
    refusedWith(personFactsListed(w.people, w.ctx.ann, "x", 2), "position_malformed");
    for (const limit of [0, 1001, 1.5])
      refusedWith(personFactsListed(w.people, w.ctx.ann, null, limit), "arguments_malformed");
  },
});
