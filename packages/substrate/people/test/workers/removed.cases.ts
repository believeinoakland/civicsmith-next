// What stays of something expunged: a claim is opened to nobody by the expunging of a line that corroborated it, a
// person's page is told that something of theirs was removed, and the package that keeps the holds is told of the acts
// made under one.
import assert from "node:assert/strict";
import { relationshipsRemoved } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { fire } from "@civicsmith/kernel-scheduler";
import * as kernelStore from "@civicsmith/kernel-store";
import { exportTombstones, nameExporter, purge } from "@civicsmith/kernel-store";
import { addIdentifier, type Page, type Removed } from "@civicsmith/substrate-entities";
import { expunge, type RemovedForGood } from "@civicsmith/substrate-organisations";
import { eventAttestedOnce } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  claimIdentity,
  expungeOfPerson,
  type IdentityCluster,
  identityOf,
  linkSourceToPerson,
  PEOPLE_PACKAGE,
  peopleExpungedUnderHold,
  peopleRebuild,
  personAt,
  personFactsOf,
  personFactsRemoved,
  recordPersonFact,
  removedOfPerson,
  withdrawIdentityClaim,
} from "../../contract.ts";
import {
  act,
  days,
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
      // Expunged, it takes nothing more: the claim stands by what is kept of the line.
      await expungeDocument(w, hidden, UNLAWFUL);
      const told = async (ctx: World["ctx"]["ann"]) =>
        (await looked<unknown, IdentityCluster, string>(w, identityOf, { person: pat }, ctx)).removed;
      assert.deepEqual([await seen(w.ctx.ann), await seen(w.ctx.bo), await told(w.ctx.ann)], [...before, []]);
      // The event that bounded the other goes with what stated it, and so does that claim, told to who could see it.
      const [[stated = ""] = []] = eventAttestedOnce(w.time, event.id);
      await expungeDocument(w, stated, UNLAWFUL);
      assert.deepEqual([await seen(w.ctx.ann), await seen(w.ctx.bo)], [claims.slice(0, 1), []]);
      const removed = [{ went: "document", document: stated, on: "2026-12-21" }];
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], [removed, []]);
      await fire(w.scheduler);
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], [removed, []]);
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
      await expungeDocument(w, hidden, UNLAWFUL);
      assert.deepEqual([said(await told(w.ctx.ann)).length, said(await told(w.ctx.bo)).length], [4, 2]);
      // A call from which the material of a project is kept is told of nothing seen by a document of that project.
      const both = document(w, "both");
      await expunged(w, { fact: await fact(w, pat, "name", "Patricia Ray", both) });
      await expungeDocument(w, both, UNLAWFUL);
      const [bo, apart] = [said(await told(w.ctx.bo)), said(await told(w.ctx.apart))];
      assert.deepEqual([bo.length, apart], [3, [contactGone, claimGone]]);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "what was read in a file that gave way is hidden at once and goes, and what is read in the copy is held anew": async (
    s,
  ) => {
    const DAY = 86_400_000;
    const held = new Set<string>();
    const w = await world(s, {
      holds: async (over) => (over.form === "bundle" ? held.has(over.bundle) : held.size > 0),
    });
    const [letter, confidence, court, another] = [document(w), document(w), document(w), document(w)];
    const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
    const number = { space: "person", value: "P-12" };
    const states = async (of: string, valid: unknown, basis: unknown) =>
      value(await act(w, addIdentifier, { entity: of, ...number, valid, basis }));
    /** What a member reads in the letter of Pat: a name, a contact, and that Pat is Kim. */
    const reads = async (name: string) => {
      await fact(w, pat, "name", name, letter);
      await fact(w, pat, "contact", `${name.split(" ")[0]?.toLowerCase()}@quay.example`, letter);
      return claimed(w, pat, kim, { name: { a: onPage(letter, 5), b: onPage(letter, 6), directory: false } });
    };
    const shown = async () => {
      const { claims } = await looked<unknown, IdentityCluster, string>(w, identityOf, { person: kim });
      const facts = await looked(w, personFactsOf, { person: pat });
      return [facts.map((one) => one.value), claims.map((one) => one.id)];
    };
    const HIDDEN = [[], []];
    /** The days on which a call is told that something went: of Pat's facts, in two reads, and of the claims on each. */
    const notes = async (ctx: CallContext) => {
      const told = [
        await looked<unknown, Removed, string>(w, personFactsRemoved, { person: pat }, ctx),
        await looked<unknown, Removed, string>(w, personAt, { person: pat, at: "2024-06-01" }, ctx),
        await looked<unknown, Removed, string>(w, identityOf, { person: pat }, ctx),
        await looked<unknown, Removed, string>(w, identityOf, { person: kim }, ctx),
      ];
      return told.map(({ removed }) =>
        removed
          .map((one) => (one.document !== letter ? "another" : one.went === "document" ? `gone ${one.on}` : one.on))
          .join(),
      );
    };
    const every = (day: string) => [day, day, day, day];
    const standing = (...of: readonly string[]) => of.filter((text) => heldIn(s, text).length > 0);
    const told = async () => {
      const of = async (person: string) =>
        (await looked(w, removedOfPerson, { person, after: null, limit: 9 }, w.ctx.admin)).items.map((x) => x.ground);
      return [await of(pat), await of(kim)];
    };

    // Read, and the file gives way on a confidence that a hold stops: hidden before any run. The letter alone states the
    // identifier of Kim that one claim rests on.
    await states(pat, days(null, "2010-12-31"), null);
    await states(kim, days("2011-01-01", null), onPage(letter, 7));
    const { id: shared } = await wrote(w, claimIdentity, {
      ...{ a: pat, b: kim, kind: "same_as", basis: { identifiers: number }, grade: "A", note: "One number." },
    });
    const old = await reads("Ada Vane");
    assert.deepEqual(await shown(), [
      ["Ada Vane", "ada@quay.example"],
      [shared, old],
    ]);
    assert.deepEqual(await notes(w.ctx.ann), every(""));
    await expungeDocument(w, confidence, { ground: "confidential" });
    await expungeDocument(w, court, ORDER);
    await expungeDocument(w, another, { ground: "confidential" });
    w.clock.advance(DAY);
    await w.givesWay(letter, confidence);
    assert.deepEqual(await shown(), HIDDEN);
    // Whoever could not see the document removed is told of nothing on a person.
    const [day1, day2] = ["2026-12-22", "2026-12-23"];
    assert.deepEqual([await notes(w.ctx.ann), await notes(w.ctx.bo)], [every(day1), every("")]);
    const walked = (ctx: CallContext) =>
      relationshipsRemoved(w.reader, ctx, PEOPLE_PACKAGE.name, { node: pat as Id<string>, kinds: null }).length;
    assert.deepEqual([walked(w.ctx.ann), walked(w.ctx.bo)], [1, 0]);
    held.add(letter);
    await fire(w.scheduler);
    assert.deepEqual(standing("Ada Vane", "P-12"), ["Ada Vane", "P-12"], "a hold keeps the rows");

    // The same is read in the copy, in the very millisecond in which the file gave way. The claim on the identifier
    // stands again as the copy states it.
    const again = await reads("Ada Vane");
    assert.deepEqual(await shown(), [["Ada Vane", "ada@quay.example"], [again]]);
    await states(kim, days("2011-01-01", null), onPage(letter, 7));
    assert.deepEqual((await shown())[1], [shared, again]);
    assert.deepEqual(await notes(w.ctx.ann), every(day1), "a list read again keeps its note");

    // No hold stops a court's order: what was read in both files goes with the second, and nobody is told by which act.
    w.clock.advance(DAY);
    await w.givesWay(letter, court);
    assert.deepEqual(await shown(), HIDDEN);
    assert.deepEqual([await notes(w.ctx.ann), await notes(w.ctx.bo)], [every(day2), every(day2)]);
    const third = await reads("Bea Vane");
    await fire(w.scheduler);
    assert.deepEqual([await notes(w.ctx.ann), await notes(w.ctx.bo)], [every(day2), every(day2)]);
    assert.deepEqual(standing("Ada Vane", "ada@quay.example", "P-12", "One number."), []);
    assert.deepEqual(await shown(), [["Bea Vane", "bea@quay.example"], [third]]);
    assert.deepEqual(await told(), [[], []]);
    const feed = () => peopleExpungedUnderHold(w.people, null, 50).expunged.map((one) => one.ground);
    assert.deepEqual(feed(), Array(9).fill("court_order"), "of each fact and claim, and once of each file");

    // It gives way once more, a member being about to cite it, and is expunged before the hold lets go of what was old.
    w.meanwhile.then = async () => {
      held.clear();
      await w.givesWay(letter, another);
      held.add(letter);
    };
    await fact(w, pat, "name", "Cy Vane", letter);
    assert.deepEqual(await shown(), [["Cy Vane"], []]);
    await fire(w.scheduler);
    assert.deepEqual(standing("Bea Vane"), ["Bea Vane"]);
    await expungeDocument(w, letter, UNLAWFUL);
    assert.deepEqual(await shown(), HIDDEN);
    const ends = async () => [await notes(w.ctx.ann), await notes(w.ctx.bo)];
    const end = await ends();
    assert.deepEqual(end, [every("gone 2026-12-23"), every("gone 2026-12-23")]);
    await fire(w.scheduler);
    assert.deepEqual(standing("Bea Vane", "Cy Vane"), []);
    assert.deepEqual(await ends(), end);
    assert.deepEqual(await told(), [["unlawful_to_hold"], []], "of the fact that was read in the file as it stood");
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a fact went with a limited document purged before it was taken is told to nobody, in a copy put back too":
    async (s) => {
      const w = await world(s);
      const limited = document(w, true);
      const pat = await entity(w, "person", "Pat Lee");
      await fact(w, pat, "name", "Patricia Vane", limited);
      await expungeDocument(w, limited, { ground: "confidential" });
      value(await purge(w.database, TEAM, { form: "bundle", bundle: limited as never }));
      await fire(w.scheduler);
      const told = async (now: World) =>
        (await looked(now, removedOfPerson, { person: pat, after: null, limit: 9 }, now.ctx.bo)).items.length;
      assert.equal(await told(w), 0);
      const copy = takeCopy(kernelStore, s, w.database, BY);
      await s.storage.deleteAll();
      const again = await world(s);
      putBack(kernelStore, again.database, BY, copy);
      assert.equal(await told(again), 0);
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a copy taken between the purge and the run tells nobody that the fact went, and of one read in a document still held it does":
    async (s) => {
      const w = await world(s);
      const [limited, open] = [document(w, true), document(w)];
      const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
      await fact(w, pat, "name", "Patricia Vane", limited);
      await fact(w, kim, "name", "Kimberly Ray", open);
      await expungeDocument(w, limited, { ground: "confidential" });
      value(await purge(w.database, TEAM, { form: "bundle", bundle: limited as never }));
      const copy = takeCopy(kernelStore, s, w.database, BY);
      await s.storage.deleteAll();
      const again = await world(s);
      putBack(kernelStore, again.database, BY, copy);
      rebuilt(peopleRebuild(again.people));
      await fire(again.scheduler);
      const told = async (person: string) =>
        (await looked(again, removedOfPerson, { person, after: null, limit: 9 }, again.ctx.bo)).items.length;
      assert.equal(await told(pat), 0);
      await expungeDocument(again, open, { ground: "confidential" });
      await fire(again.scheduler);
      assert.equal(await told(kim), 1);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a claim that only a line read in a letter corroborated is told of on both its records as the line goes, before the run and after, the letter expunged itself too":
    async (s) => {
      const standing = { now: false };
      const w = await world(s, { holds: async () => standing.now });
      const [letter, confidence, other] = [document(w), document(w), document(w)];
      const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
      const office = await entity(w, "office", "Town Clerk");
      const a = await line(w, pat, office, { basis: { passage: onPage(letter) } });
      const fact = { a, b: await line(w, kim, office) };
      await claimed(w, pat, kim, { corroborated: { a: onPage(other), b: onPage(other, 2), fact } });
      const told = async (ctx: CallContext) => {
        const of = async (person: string) => {
          const read = await looked<unknown, IdentityCluster, string>(w, identityOf, { person }, ctx);
          return [read.claims.length, ...read.removed.map((one) => one.document)];
        };
        return [await of(pat), await of(kim)];
      };
      assert.deepEqual(await told(w.ctx.ann), [[1], [1]]);
      await expungeDocument(w, confidence, { ground: "confidential" });
      w.clock.advance(86_400_000);
      await w.givesWay(letter, confidence);
      const went = [
        [0, letter],
        [0, letter],
      ];
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], [went, [[0], [0]]]);
      // A hold keeps what went with the file, and the letter is expunged on a ground that none stops.
      standing.now = true;
      await fire(w.scheduler);
      await expungeDocument(w, letter, UNLAWFUL);
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], [went, [[0], [0]]]);
      await fire(w.scheduler);
      // As organisations lets go of the line in its own run, keeping nothing of one read in a file that gave way.
      const lines = s.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%organisations%line'")
        .toArray();
      assert.equal(lines.length, 1);
      s.storage.sql.exec(`DELETE FROM "${lines[0]?.name}" WHERE id = ?`, a);
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], [went, [[0], [0]]]);
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a claim on an identifier made before it was kept what stated that goes with the letter's file, or the document, that alone stated it":
    async (s) => {
      for (const went of ["file", "document"]) {
        const w = await world(s);
        const [letter, gone] = [document(w), document(w)];
        const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
        const identifiers = { space: "person", value: "P-12" };
        const states = async (of: string, valid: unknown, basis: unknown) =>
          value(await act(w, addIdentifier, { entity: of, ...identifiers, valid, basis }));
        await states(pat, days(null, "2010-12-31"), null);
        await states(kim, days("2011-01-01", null), onPage(letter));
        const claim = { a: pat, b: kim, kind: "same_as", basis: { identifiers }, grade: "A", note: "One number." };
        await wrote(w, claimIdentity, claim);
        const [claims] = heldIn(s, "One number.");
        s.storage.sql.exec(`UPDATE "${claims}" SET stated_in = NULL`);
        const seen = async () => {
          const read = await looked<unknown, IdentityCluster, string>(w, identityOf, { person: pat });
          return [read.claims.length, read.removed.length];
        };
        assert.deepEqual(await seen(), [1, 0]);
        await expungeDocument(w, went === "file" ? gone : letter, UNLAWFUL);
        w.clock.advance(86_400_000);
        if (went === "file") await w.givesWay(letter, gone);
        assert.equal((await seen())[0], 0);
        await fire(w.scheduler);
        assert.deepEqual(heldIn(s, "One number."), []);
        assert.deepEqual(await seen(), [0, 1]);
        await s.storage.deleteAll();
      }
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
