// What stays of something expunged: a claim is opened to nobody by the expunging of a line that corroborated it, a
// person's page is told that something of theirs was removed, and the package that keeps the holds is told of the acts
// made under one.
import assert from "node:assert/strict";
import { fire } from "@civicsmith/kernel-scheduler";
import * as kernelStore from "@civicsmith/kernel-store";
import { exportTombstones, nameExporter, purge } from "@civicsmith/kernel-store";
import { addIdentifier, type Page } from "@civicsmith/substrate-entities";
import { expunge, type RemovedForGood } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  claimIdentity,
  expungeOfPerson,
  type IdentityCluster,
  identityOf,
  linkSourceToPerson,
  peopleExpungedUnderHold,
  personFactsOf,
  recordPersonFact,
  removedOfPerson,
  withdrawIdentityClaim,
} from "../../contract.ts";
import {
  act,
  days,
  deleted,
  document,
  entity,
  expungeDocument,
  hiddenEvent,
  line,
  looked,
  onPage,
  pkg,
  refusedWith,
  TEAM,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** The package that takes a copy out and puts it back. */
const BY = pkg("slice-export");
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const ORDER = { ground: "court_order", order: "Order 14" } as const;

const fact = async (w: World, person: string, kind: string, value: string, doc: string): Promise<string> =>
  (await wrote(w, recordPersonFact, { person, kind, value, valid: days(null, null), cites: onPage(doc) })).fact;

const claimed = async (w: World, a: string, b: string, basis: unknown): Promise<string> =>
  (await wrote(w, claimIdentity, { a, b, kind: "same_as", basis, grade: "D", note: "One clerk." })).id;

/** Expunges an item of people's a second after what came before. */
async function expunged(w: World, item: unknown, ground: unknown = UNLAWFUL): Promise<void> {
  w.clock.advance(1000);
  await wrote(w, expungeOfPerson, { item, ground });
}

/** The tables of people's in which a text stands anywhere. */
const heldIn = (s: DurableObjectState, text: string) =>
  s.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%substrate_people%'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => JSON.stringify(s.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(text));

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "once a document is expunged its facts are gone and told of as removed, and a claim that rested on it says nothing and stays unseen":
    async (s) => {
      const held = new Set<string>();
      const w = await world(s, {
        holds: async (over) => (over.form === "bundle" ? held.has(over.bundle) : held.size > 0),
      });
      const [gone, open] = [document(w, true), document(w)];
      const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
      const office = await entity(w, "office", "Town Clerk");
      const read = [
        await fact(w, pat, "name", "Patricia Vane", gone),
        await fact(w, pat, "contact", "pat@quay.example", gone),
      ];
      const kept = await fact(w, pat, "name", "Patricia Lee", open);
      const name = { name: { a: onPage(gone, 5), b: onPage(open), directory: false } };
      const claim = { a: pat, b: kim, kind: "same_as", basis: name, grade: "D", note: "Both are P. Vane." };
      const { id: cites } = await wrote(w, claimIdentity, claim);
      const [a, b] = [await line(w, pat, office, { basis: { passage: onPage(gone, 6) } }), await line(w, kim, office)];
      const corroborated = { a: onPage(open), b: onPage(open, 2), fact: { a, b } };
      const rests = await claimed(w, pat, kim, { corroborated });
      const word = await claimed(w, pat, kim, { memberWord: "I know them both." });
      const claims = async (ctx: World["ctx"]["ann"]) =>
        (await looked<unknown, IdentityCluster, string>(w, identityOf, { person: pat }, ctx)).claims.map(
          (one) => one.id,
        );
      assert.deepEqual(await claims(w.ctx.ann), [cites, rests, word]);
      const texts = ["Patricia Vane", "pat@quay.example", "P. Vane", "page 5"];
      const standing = () => texts.filter((text) => heldIn(s, text).length > 0);
      assert.deepEqual(standing(), texts);

      await expungeDocument(w, gone, UNLAWFUL);
      assert.deepEqual(await claims(w.ctx.ann), [word]);
      held.add("elsewhere");
      await fire(w.scheduler);
      assert.deepEqual(standing(), []);
      assert.ok(read.every((id) => heldIn(s, id).length > 0) && heldIn(s, cites).length > 0);
      for (const ctx of [w.ctx.ann, w.ctx.admin])
        assert.deepEqual(await claims(ctx), [word], "nor is one that a line of the document corroborated seen again");
      const facts = await looked(w, personFactsOf, { person: pat });
      assert.deepEqual(
        facts.map((one) => one.id),
        [kept],
      );
      const told = async (ctx: World["ctx"]["ann"]) =>
        (await looked(w, removedOfPerson, { person: pat, after: null, limit: 9 }, ctx)).items.map(
          ({ what, ground, by }) => [what, ground, by],
        );
      const removed = ["person_fact", "unlawful_to_hold", w.ctx.admin.caller];
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], [[removed, removed], []]);
      assert.deepEqual(
        peopleExpungedUnderHold(w.people, null, 9).expunged.map(({ ground, by, hold }) => [ground, by, hold]),
        [0, 1, 2].map(() => ["unlawful_to_hold", w.ctx.admin.caller, "in_place"]),
        "the hold's keeper is told of the two facts and the claim",
      );
      await fire(w.scheduler);
      assert.equal((await told(w.ctx.ann)).length, 2, "each once");
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a claim on an identifier goes with the last document that stated it of either record, unseen at once and emptied once no hold stands":
    async (s) => {
      const hold = { stands: false };
      const w = await world(s, { holds: async () => hold.stands });
      const [gone, other] = [document(w), document(w)];
      const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
      const state = async (person: string, value: string, basis: unknown) =>
        wrote(w, addIdentifier, {
          ...{ entity: person, space: "person", value, basis },
          valid: person === pat ? days("2000-01-01", "2010-12-31") : days("2011-01-01", null),
        });
      for (const value of ["P-71", "P-72"]) {
        await state(pat, value, onPage(gone));
        await state(kim, value, null);
      }
      await state(pat, "P-72", onPage(other));
      const on = (value: string) => claimed(w, pat, kim, { identifiers: { space: "person", value } });
      const [lost, stands] = [await on("P-71"), await on("P-72")];
      const seen = async () =>
        (await looked<unknown, IdentityCluster, string>(w, identityOf, { person: pat })).claims.map(({ id }) => id);
      assert.deepEqual(await seen(), [lost, stands]);

      await expungeDocument(w, gone, { ground: "confidential" });
      hold.stands = true;
      await fire(w.scheduler);
      assert.deepEqual(await seen(), [stands]);
      assert.equal(heldIn(s, "P-71").length, 1, "a hold anywhere keeps what the claim says");
      hold.stands = false;
      w.clock.advance(86_400_000);
      await fire(w.scheduler);
      assert.deepEqual([heldIn(s, "P-71"), heldIn(s, "P-72").length], [[], 1]);
      assert.deepEqual(await seen(), [stands]);

      await expungeDocument(w, other, { ground: "confidential" });
      await fire(w.scheduler);
      assert.deepEqual([heldIn(s, "P-72"), await seen()], [[], []], "it rested on the second once the first was gone");
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "expunging a line opens the claim it corroborated to nobody it was hidden from, its document deleted after it too":
    async (s) => {
      const w = await world(s);
      const [open, hidden] = [document(w), document(w, true)];
      const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
      const office = await entity(w, "office", "Town Clerk");
      const event = await hiddenEvent(w, "appointment", "2020-01-01");
      const since = { valid: { from: { event: event.id, edge: "start" }, to: null, precision: "day" } };
      const lines = [
        await line(w, pat, office, { basis: { passage: onPage(hidden) } }),
        await line(w, pat, office, { valid: since }),
      ];
      const beside = await line(w, kim, office);
      const claims: string[] = [];
      for (const a of lines) {
        const corroborated = { a: onPage(open), b: onPage(open, 2), fact: { a, b: beside } };
        claims.push(await claimed(w, pat, kim, { corroborated }));
      }
      const seen = async (ctx: World["ctx"]["ann"]) =>
        (await looked<unknown, IdentityCluster, string>(w, identityOf, { person: pat }, ctx)).claims.map(
          ({ id }) => id,
        );
      const before = [await seen(w.ctx.ann), await seen(w.ctx.bo)];
      assert.deepEqual(before, [claims, []]);
      for (const one of [...lines, beside]) await wrote(w, expunge, { item: { line: one }, ground: UNLAWFUL });
      assert.deepEqual([await seen(w.ctx.ann), await seen(w.ctx.bo)], before);
      deleted(w, hidden);
      assert.deepEqual([await seen(w.ctx.ann), await seen(w.ctx.bo)], before);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a claim naming a line its maker may not see, held or expunged, stands for them as one naming no line": async (s) => {
    const w = await world(s);
    const [open, hidden] = [document(w), document(w, true)];
    const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
    const office = await entity(w, "office", "Town Clerk");
    const basis = { passage: onPage(hidden) };
    const [held, gone] = [await line(w, pat, office, { basis }), await line(w, pat, office, { basis })];
    const b = await line(w, kim, office);
    await wrote(w, expunge, { item: { line: gone }, ground: UNLAWFUL });
    for (const a of [held, gone, "LIN-2026-unknown"]) {
      const corroborated = { a: onPage(open), b: onPage(open, 2), fact: { a, b } };
      const asked = { a: pat, b: kim, kind: "same_as", basis: { corroborated }, grade: "C", note: "One clerk." };
      const { id } = await wrote(w, claimIdentity, asked, w.ctx.bo);
      const cluster = await looked<unknown, IdentityCluster, string>(w, identityOf, { person: pat }, w.ctx.bo);
      assert.deepEqual(
        cluster.claims.map((one) => one.id),
        [id],
        a,
      );
      await wrote(w, withdrawIdentityClaim, { claim: id, reason: "Read wrongly." }, w.ctx.bo);
    }
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a person's facts and first-named claims removed are told, latest first, to whoever might have seen them, and no more":
    async (s) => {
      const w = await world(s);
      const [open, hidden, corroborating] = [document(w), document(w, true), document(w, true)];
      const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
      const office = await entity(w, "office", "Town Clerk");
      const a = await line(w, pat, office, { basis: { passage: onPage(corroborating) } });
      const b = await line(w, kim, office);
      const items = [
        { claim: await claimed(w, pat, kim, { memberWord: "I know them both." }) },
        { fact: await fact(w, pat, "contact", "pat@quay.example", open) },
        { fact: await fact(w, pat, "name", "Patricia Lee", hidden) },
        {
          claim: await claimed(w, pat, kim, {
            corroborated: { a: onPage(open), b: onPage(open, 2), fact: { a, b } },
          }),
        },
      ];
      w.sources.set("SRC-1", ["ann"]);
      await wrote(w, linkSourceToPerson, { source: "SRC-1", person: pat, evidence: "Told us.", sight: ["ann"] });
      await expunged(w, items[0], ORDER);
      await expunged(w, items[1], { ground: "lawful_demand", demandKind: "records_subpoena", demand: "No. 5" });
      await expunged(w, items[2]);
      await expunged(w, items[3]);
      await expunged(w, { source: "SRC-1", person: pat });
      type Told = Page<RemovedForGood>;
      const told = (ctx: World["ctx"]["ann"], person: string = pat, after: string | null = null, limit = 10) =>
        looked<unknown, Told, string>(w, removedOfPerson, { person, after, limit }, ctx);
      const said = (page: Told) => page.items.map((one) => [one.what, one.ground, one.named, one.by]);
      const claimGone = ["identity_claim", "court_order", "Order 14", "ann"];
      const contactGone = ["person_fact", "lawful_demand", "records_subpoena", "ann"];
      const all = await told(w.ctx.ann);
      assert.deepEqual(said(all), [
        ["identity_claim", "unlawful_to_hold", null, "ann"],
        ["person_fact", "unlawful_to_hold", null, "ann"],
        contactGone,
        claimGone,
      ]);
      assert.deepEqual(said(await told(w.ctx.bo)), [contactGone, claimGone]);
      assert.deepEqual(await told(w.ctx.ann, kim), { items: [], next: null }, "the claim's other record");
      const one = await told(w.ctx.ann, pat, null, 1);
      assert.deepEqual(one.items, all.items.slice(0, 1));
      assert.deepEqual(await told(w.ctx.ann, pat, one.next, 3), { items: all.items.slice(1), next: null });
      const asked = { person: pat, after: one.next, limit: 1 };
      refusedWith(await act(w, removedOfPerson, asked, w.ctx.bo), "position_malformed", "a row Bo is not told of");
      refusedWith(await act(w, removedOfPerson, { ...asked, person: kim }), "position_malformed");
      refusedWith(await act(w, removedOfPerson, { ...asked, limit: 501 }), "arguments_malformed");
      refusedWith(await act(w, removedOfPerson, { ...asked, person: office }), "entity_refused");
      deleted(w, hidden);
      assert.deepEqual([said(await told(w.ctx.ann)).length, said(await told(w.ctx.bo)).length], [4, 2]);
    },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "what was seen by a document since purged is told to nobody, in a copy put back too": async (s) => {
    const w = await world(s);
    const [open, purged] = [document(w), document(w)];
    const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
    const office = await entity(w, "office", "Town Clerk");
    const a = await line(w, pat, office, { basis: { passage: onPage(purged) } });
    const b = await line(w, kim, office);
    const corroborated = { a: onPage(open), b: onPage(open, 2), fact: { a, b } };
    await claimed(w, pat, kim, { corroborated });
    await expunged(w, { fact: await fact(w, pat, "name", "Patricia Lee", purged) });
    await wrote(w, expunge, { item: { line: a }, ground: UNLAWFUL });
    const told = async (now: World) => [
      (await looked<unknown, IdentityCluster, string>(now, identityOf, { person: pat })).claims.length,
      (await looked(now, removedOfPerson, { person: pat, after: null, limit: 10 })).items.length,
    ];
    assert.deepEqual(await told(w), [1, 1]);
    value(await purge(w.database, TEAM, { form: "bundle", bundle: purged as never }));
    assert.deepEqual(await told(w), [0, 0]);
    const copy = takeCopy(kernelStore, s, w.database, BY);
    await s.storage.deleteAll();
    const again = await world(s);
    putBack(kernelStore, again.database, BY, copy);
    assert.deepEqual(await told(again), [0, 0]);
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  "nothing left of a source link expunged, replaced ones included, says whom it joined": async (s) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    w.sources.set("SRC-1", ["ann"]);
    for (const evidence of ["Told us.", "Told us again.", "Confirmed."])
      await wrote(w, linkSourceToPerson, { source: "SRC-1", person: pat, evidence, sight: ["ann"] });
    await expunged(w, { source: "SRC-1", person: pat });
    const db = s.storage.sql;
    const names = db.exec("SELECT name FROM sqlite_master WHERE type = 'table'").toArray();
    const holding = names
      .map(({ name }) => String(name))
      .filter((name) => !/^(_cf|sqlite)/.test(name))
      .filter((name) => JSON.stringify(db.exec(`SELECT * FROM "${name}"`).toArray()).includes("SRC-1"));
    assert.deepEqual(holding, []);
    const exporter = value(nameExporter(w.database, pkg("slice-export")));
    assert.deepEqual(value(exportTombstones(exporter, "meaning", 0, 100)).tombstones, []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "each act of people's that went on under a hold is told once, in order, and none that no hold stood over": async (
    s,
  ) => {
    const standing = { now: false as boolean | null };
    const w = await world(s, { holds: async () => standing.now });
    const doc = document(w);
    const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
    const facts: string[] = [];
    for (let n = 0; n < 3; n += 1) facts.push(await fact(w, pat, "name", `Pat ${n}`, doc));
    const claim = await claimed(w, pat, kim, { memberWord: "I know them both." });
    const elsewhere = await line(w, pat, await entity(w, "office", "Town Clerk"));
    w.sources.set("SRC-1", ["ann"]);
    for (const evidence of ["Told us.", "Confirmed."])
      await wrote(w, linkSourceToPerson, { source: "SRC-1", person: pat, evidence, sight: ["ann"] });
    await expunged(w, { fact: facts[0] });
    standing.now = true;
    await expunged(w, { fact: facts[1] });
    await wrote(w, expunge, { item: { line: elsewhere }, ground: UNLAWFUL });
    await expunged(w, { source: "SRC-1", person: pat }, ORDER);
    standing.now = false;
    await expunged(w, { fact: facts[2] }, { ground: "confidential" });
    standing.now = null;
    await expunged(w, { claim });
    const { expunged: all, next } = peopleExpungedUnderHold(w.people, null, 1000);
    assert.deepEqual(
      all.map((one) => [one.ground, one.by, one.hold]),
      [
        ["unlawful_to_hold", "ann", "in_place"],
        ["court_order", "ann", "in_place"],
        ["unlawful_to_hold", "ann", "unknown"],
      ],
    );
    assert.equal(next, all[2]?.position);
    const first = peopleExpungedUnderHold(w.people, null, 1);
    assert.deepEqual(first, { expunged: all.slice(0, 1), next: all[0]?.position });
    assert.deepEqual(peopleExpungedUnderHold(w.people, first.next, 1000).expunged, all.slice(1));
    assert.deepEqual(peopleExpungedUnderHold(w.people, next, 1000), { expunged: [], next });
  },
});
