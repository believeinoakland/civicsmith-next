// The reverse reads and the reads of names: which documents concern an entity and which name it, the entities a
// member's words name, and the labels of ids.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import {
  append,
  bindPackage,
  declareTable,
  openStore,
  parseStoreName,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addIdentifier,
  concerns,
  ENTITIES_PACKAGE,
  type Entity,
  entitiesListed,
  entityDirectory,
  entityOf,
  type KeptReader,
  labelsOf,
  markReferencesStale,
  namingDocuments,
  referencesIn,
  registerKeptReader,
  resolutionsFor,
  resolve,
  subjectsNamed,
  testify,
  withdrawAlias,
} from "../../contract.ts";
import { act, actor, entity, id, ref, refusedWith, value, whole, world } from "./support.ts";

const doc = (n: number) => `DOC-2026-000${n}`;

export const Cases = casesObject({
  // canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "every entity is listed in the order of its id, a page at a time, each as the call may see it": async (s) => {
    const w = await world(s);
    const held: string[] = [];
    for (let n = 0; n < 5; n += 1) held.push(await entity(w, "person", `Pat ${n}`));
    const vendor = { entity: held[1], space: "vendor", value: "V-12", valid: null, basis: whole(doc(1)) };
    value(await act(w, addIdentifier, vendor));
    w.hidden.add(doc(1));
    const listed = [];
    let after: string | null = null;
    do {
      const page: { readonly items: readonly Entity[]; readonly next: string | null } = value(
        entitiesListed(w.entities, w.ctx.bo, after, 2),
      );
      assert.ok(page.items.length <= 2);
      listed.push(...page.items);
      after = page.next;
    } while (after !== null);
    assert.deepEqual(
      listed,
      [...held].sort().map((id) => value(entityOf(w.entities, w.ctx.bo, id))),
    );
    assert.equal(listed.find((one) => one.id === held[1])?.identifiers[0]?.basis, null);
    refusedWith(entitiesListed(w.entities, w.ctx.ann, "x", 2), "position_malformed");
    for (const limit of [0, 1001, 1.5])
      refusedWith(entitiesListed(w.entities, w.ctx.ann, null, limit), "arguments_malformed");
  },

  // canon:n8eedk — The record answers which documents concern an entity and which name it
  "the documents that concern an entity, each with its strongest resolution, strongest first and then by document, page by page":
    async (s) => {
      const w = await world(s);
      const fund = await entity(w, "fund", "Sewer Fund", ["fund:2310"]);
      value(await act(w, addIdentifier, { entity: fund, space: "fund", value: "2310", valid: null, basis: null }));
      value(await act(w, resolve, { document: doc(3), references: [ref(doc(3), "x", null, "Sewer Fund")] }));
      value(await act(w, resolve, { document: doc(1), references: [ref(doc(1), "y", null, "sewer fund")] }));
      value(
        await act(w, resolve, {
          document: doc(2),
          references: [ref(doc(2), "a", null, "Sewer Fund"), ref(doc(2), "fund:2310", "2310", null)],
        }),
      );
      value(await act(w, testify, { document: doc(4), reference: ref(doc(4), "z"), entity: fund, basis: "seen" }));
      const first = value(await act(w, concerns, { entity: fund, after: null, limit: 2 }));
      assert.deepEqual(
        first.items.map((c) => [c.document, c.strongest.grade.letter, c.strongest.reference.text]),
        [
          [doc(2), "A", "fund:2310"],
          [doc(1), "C", "y"],
        ],
      );
      assert.equal(typeof first.next, "string");
      const rest = value(await act(w, concerns, { entity: fund, after: first.next, limit: 2 }));
      assert.deepEqual(
        rest.items.map((c) => [c.document, c.strongest.grade.letter]),
        [
          [doc(3), "C"],
          [doc(4), "D"],
        ],
      );
      assert.equal(rest.next, null);
      w.hidden.add(doc(2));
      assert.deepEqual(
        value(await act(w, concerns, { entity: fund, after: null, limit: 500 }, w.ctx.bo)).items.map((c) => c.document),
        [doc(1), doc(3), doc(4)],
        "a document the call may not see is left out",
      );
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a reference in a text kept inside the team is given to no caller but a member, who alone reads any until the slot is filled":
    async (s) => {
      const w = await world(s);
      const fund = await entity(w, "fund", "Sewer Fund", ["fund:2310"]);
      value(await act(w, addIdentifier, { entity: fund, space: "fund", value: "2310", valid: null, basis: null }));
      const KEPT_PAGE = 3;
      const strong = (document: string) => ref(document, "fund:2310", "2310", null, KEPT_PAGE);
      const read = async (document: string, references: readonly ReturnType<typeof ref>[]) =>
        value(await act(w, resolve, { document, references }));
      await read(doc(1), [strong(doc(1))]);
      w.clock.advance(1000);
      await read(doc(1), [ref(doc(1), "Sewer Fund"), ref(doc(1), "Nobody")]);
      await read(doc(2), [strong(doc(2))]);
      await read(doc(3), [ref(doc(3), "Sewer Fund")]);
      await read(doc(4), [ref(doc(4), "Sewer Fund")]);
      // What stood on an open page in an earlier reading may stand in the kept text by the current one.
      value(await act(w, markReferencesStale, { document: doc(4), references: [ref(doc(4), "Sewer Fund")] }));
      // A name of the entity, in the kept text alone.
      await read(doc(6), [ref(doc(6), "Sewer Fund", null, null, KEPT_PAGE)]);
      const { ann, assistant } = w.ctx;
      const named = async (document: string, ctx = assistant) =>
        value(await act(w, resolutionsFor, { document }, ctx)).map((one) => [one.reference.text, one.membersOnly]);
      const concerned = (ctx = assistant, after: string | null = null) =>
        act(w, concerns, { entity: fund, after, limit: 1 }, ctx);
      const naming = async (ctx = assistant) => value(await act(w, namingDocuments, { entity: fund, limit: 10 }, ctx));
      const walked = (node: string = fund, ctx = assistant) =>
        value(
          neighbours(w.reader, ctx, ENTITIES_PACKAGE.name, {
            node: id(node),
            kinds: null,
            at: null,
            after: null,
            limit: 10,
          }),
        ).items.map((hop) => [hop.from, hop.grounds.grade?.letter]);
      const everything = async () => [
        await named(doc(1), ann),
        value(await concerned(ann)),
        await naming(ann),
        walked(fund, ann),
      ];
      const whole = await everything();
      assert.deepEqual(whole[0], [
        ["fund:2310", undefined],
        ["Sewer Fund", undefined],
        ["Nobody", undefined],
      ]);

      const nothing = { items: [], next: null, membersOnly: true, removed: [] };
      assert.deepEqual([value(await concerned()), await naming(), walked()], [nothing, nothing, []]);
      refusedWith(await act(w, resolutionsFor, { document: doc(3) }, assistant), "not_a_session");
      assert.deepEqual(await named(doc(5)), [], "where nothing is held nothing is left out");

      const kept: KeptReader = (ctx) => (document) =>
        ctx.class === "assistant" && document !== doc(3)
          ? (place) => place.kind === "pdf-page" && place.page === KEPT_PAGE
          : null;
      registerKeptReader(w.entities, kept);
      assert.throws(() => registerKeptReader(w.entities, kept), TypeError);
      assert.deepEqual(await named(doc(1)), [
        ["Sewer Fund", true],
        ["Nobody", true],
      ]);
      for (const document of [doc(2), doc(4)])
        refusedWith(await act(w, resolutionsFor, { document }, assistant), "not_a_session", undefined, document);
      assert.deepEqual(await named(doc(3)), [["Sewer Fund", undefined]]);
      const told = [];
      for (
        let after: string | null = null, page = value(await concerned());
        ;
        page = value(await concerned(assistant, after))
      ) {
        told.push(...page.items);
        assert.equal(page.membersOnly, true);
        after = page.next;
        if (after === null) break;
      }
      assert.deepEqual(
        told.map((one) => [one.document, one.strongest.grade.letter, one.strongest.matched, one.since]),
        told.map((one, i) => [doc(i === 0 ? 1 : 3), "C", "Sewer Fund", one.strongest.at]),
        "nothing of a kept reference is told, the day it was resolved included",
      );
      assert.equal(told.length, 2);
      assert.deepEqual(await naming(), { items: [doc(1), doc(3)], next: null, membersOnly: true, removed: [] });
      const free = [
        [doc(1), "C"],
        [doc(3), "C"],
      ];
      assert.deepEqual([walked(), walked(doc(1)), walked(doc(2))], [free, [free[0]], []]);
      assert.deepEqual(await everything(), whole, "a member reads what they did");
      assert.equal(referencesIn(w.entities, assistant, doc(1) as never).length, 3, "a package is given them all");
      // The answer is the same where what is kept isn't held at all, so it confirms no guess at it.
      const last = [value(await concerned(assistant, `c:2:${doc(1)}`)), await naming()];
      for (const n of [2, 4, 6]) w.documents.delete(doc(n));
      assert.deepEqual([value(await concerned(assistant, `c:2:${doc(1)}`)), await naming()], last);
    },

  "the reverse reads refuse an unknown entity, a limit outside 1 to 500 and a position they did not make": async (
    s,
  ) => {
    const w = await world(s);
    const e = await entity(w, "fund", "F");
    const reads: readonly ((args: object) => Promise<Outcome<unknown, string>>)[] = [
      (args) => act(w, concerns, args),
      (args) => act(w, namingDocuments, args),
    ];
    for (const read of reads) {
      refusedWith(await read({ entity: "ENT-2026-0404", after: null, limit: 10 }), "entity_unknown");
      refusedWith(await read({ entity: e, after: null, limit: 0 }), "arguments_malformed");
      refusedWith(await read({ entity: e, after: null, limit: 501 }), "arguments_malformed");
      refusedWith(await read({ entity: e, after: null, limit: 1.5 }), "arguments_malformed");
      refusedWith(await read({ entity: e, after: "somewhere", limit: 10 }), "position_malformed");
      for (const forged of ["c:3:anything at all", "c:3:", "n:anything at all", "n:"])
        refusedWith(await read({ entity: e, after: forged, limit: 10 }), "position_malformed", undefined, forged);
      assert.deepEqual(value(await read({ entity: e, limit: 500 })), { items: [], next: null, removed: [] });
    }
  },

  // canon:n8eedk — The record answers which documents concern an entity and which name it
  "the documents that name an entity: a reference whose text or name is one of its standing aliases, resolved or not":
    async (s) => {
      const w = await world(s);
      const office = await entity(w, "office", "Harbor Clerk", ["The Clerk"]);
      value(await act(w, resolve, { document: doc(5), references: [ref(doc(5), "q", null, "THE clerk")] }));
      value(await act(w, resolve, { document: doc(2), references: [ref(doc(2), "Harbor  Clerk")] }));
      value(await act(w, resolve, { document: doc(3), references: [ref(doc(3), "q", "harbor clerk", null)] }));
      value(await act(w, resolve, { document: doc(1), references: [ref(doc(1), "Clerk's office")] }));
      const page = value(await act(w, namingDocuments, { entity: office, after: null, limit: 1 }));
      assert.deepEqual(page.items, [doc(2)]);
      const rest = value(await act(w, namingDocuments, { entity: office, after: page.next, limit: 10 }));
      assert.deepEqual([rest.items, rest.next], [[doc(5)], null], "a key is neither text nor name");
      w.hidden.add(doc(2));
      assert.deepEqual(
        value(await act(w, namingDocuments, { entity: office, after: null, limit: 10 }, w.ctx.bo)).items,
        [doc(5)],
        "a document the call may not see is left out",
      );
      w.hidden.clear();
      value(await act(w, withdrawAlias, { entity: office, alias: "The Clerk", reason: "ambiguous" }));
      assert.deepEqual(value(await act(w, namingDocuments, { entity: office, after: null, limit: 10 })).items, [
        doc(2),
      ]);
    },

  // canon:8fbmdz — A statement's subject is a registry entry, never free text
  "subjects named: every word folded in the label or one standing alias, of the kinds asked, in id order, page by page":
    async (s) => {
      const w = await world(s);
      const fund = await entity(w, "fund", "Sewer Service Fund");
      const ordinance = await entity(w, "ordinance", "Rate Ordinance", ["Sewer Fund rate"]);
      await entity(w, "fund", "Sewerage Fund");
      const withdrawn = await entity(w, "fund", "Parks", ["Sewer fund parks"]);
      value(await act(w, withdrawAlias, { entity: withdrawn, alias: "Sewer fund parks", reason: "wrong" }));
      const found = value(await act(w, subjectsNamed, { words: "sewer, FUND", kinds: null, after: null, limit: 200 }));
      assert.deepEqual([found.items.map((e) => e.id), found.next], [[fund, ordinance], null]);
      const funds = value(
        await act(w, subjectsNamed, { words: "sewer fund", kinds: ["fund"], after: null, limit: 200 }),
      );
      assert.deepEqual(
        funds.items.map((e) => e.id),
        [fund],
      );
      const one = value(await act(w, subjectsNamed, { words: "sewer fund", kinds: null, after: null, limit: 1 }));
      assert.deepEqual(
        one.items.map((e) => e.id),
        [fund],
      );
      const two = value(await act(w, subjectsNamed, { words: "sewer fund", kinds: null, after: one.next, limit: 1 }));
      assert.deepEqual([two.items.map((e) => e.id), two.next], [[ordinance], null]);
      refusedWith(
        await act(w, subjectsNamed, { words: " ,. ", kinds: null, after: null, limit: 10 }),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, subjectsNamed, { words: "x", kinds: null, after: null, limit: 201 }),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, subjectsNamed, { words: "x", kinds: ["theme"], after: null, limit: 10 }),
        "kind_unknown",
      );
      refusedWith(
        await act(w, subjectsNamed, { words: "x", kinds: null, after: "ENT-1", limit: 10 }),
        "position_malformed",
      );
      for (const forged of ["s:anything at all", "s:", "s:ENT-1"])
        refusedWith(
          await act(w, subjectsNamed, { words: "x", kinds: null, after: forged, limit: 10 }),
          "position_malformed",
          undefined,
          forged,
        );
    },

  // canon:3j471j — People
  "the directory: the entities of the kinds asked, newest first or by label folded, page by page, each once": async (
    s,
  ) => {
    const w = await world(s);
    const zoe = await entity(w, "person", "zoe Reyes");
    const angel = await entity(w, "person", "Ángel Díaz");
    w.clock.advance(1000);
    const council = await entity(w, "body", "City Council");
    await entity(w, "parcel", "Lot 9");
    w.clock.advance(1000);
    const clerk = await entity(w, "office", "“City” Clerk");
    const abe = await entity(w, "person", "Abe Lin");
    const secondAbe = await entity(w, "person", "abe  LIN");
    const vendor = { entity: abe, space: "vendor", value: "V-12", valid: null, basis: whole(doc(1)) };
    value(await act(w, addIdentifier, vendor));
    w.hidden.add(doc(1));
    const kinds = ["person", "office", "body", "person"];
    const paged = async (order: string): Promise<readonly Entity[]> => {
      const items: Entity[] = [];
      let after: string | null = null;
      do {
        const page: { readonly items: readonly Entity[]; readonly next: string | null } = value(
          await act(w, entityDirectory, { kinds, order, after, limit: 2 }, w.ctx.bo),
        );
        assert.ok(page.items.length === 2);
        items.push(...page.items);
        after = page.next;
      } while (after !== null);
      return items;
    };
    const newest = await paged("newest");
    assert.deepEqual(
      newest.map((one) => one.id),
      [secondAbe, abe, clerk, council, angel, zoe],
    );
    assert.deepEqual(
      newest,
      newest.map((one) => value(entityOf(w.entities, w.ctx.bo, one.id))),
      "each as the call may see it",
    );
    assert.deepEqual(
      (await paged("name")).map((one) => one.id),
      [abe, secondAbe, angel, clerk, council, zoe],
    );
    const every = value(await act(w, entityDirectory, { kinds: null, order: "name", after: null, limit: 200 }));
    assert.deepEqual([every.items.length, every.next], [7, null]);
  },

  "the directory refuses a kind, an order or a limit it does not take, and a position of another order or other kinds":
    async (s) => {
      const w = await world(s);
      const first = await entity(w, "person", "Pat");
      await entity(w, "person", "Lee");
      const ask = (args: object) =>
        act(w, entityDirectory, { kinds: null, order: "name", after: null, limit: 1, ...args });
      refusedWith(await ask({ kinds: ["theme"] }), "kind_unknown");
      for (const wrong of [{ order: "oldest" }, { limit: 0 }, { limit: 201 }, { limit: 1.5 }])
        refusedWith(await ask(wrong), "arguments_malformed");
      const { next } = value(await ask({}));
      value(await ask({ after: next }));
      refusedWith(await ask({ order: "newest", after: next }), "position_malformed");
      const people = value(await ask({ kinds: ["person", "body"] })).next;
      value(await ask({ kinds: ["body", "person"], after: people }));
      for (const kinds of [["person"], ["person", "body", "office"], null])
        refusedWith(await ask({ kinds, after: people }), "position_malformed");
      const ofPeople = { kinds: ["person"] };
      const council = await entity(w, "body", "Council");
      for (const forged of ["d:name:person:", first, "d:name:person:ENT-2026-0404", `d:name:person:${council}`])
        refusedWith(await ask({ ...ofPeople, after: forged }), "position_malformed", undefined, forged);
      value(await ask({ ...ofPeople, after: `d:name:person:${first}` }));
      await w.purgeWhole();
      refusedWith(await ask({ after: next }), "position_malformed");
    },

  // canon:3j471j — People
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "what was held before a step reads as what came since: names by their plain letters, resolutions by their first day":
    async (s) => {
      // In the order they are to be listed in: of those that are plain-equal the one in plain letters first, then by id.
      const names = [
        "Angel Diaz",
        "Ángel Díaz",
        "ÁNGEL díaz",
        "Angela Cruz",
        "Đặng Thị Ánh",
        "Dante Ruiz",
        "ʻIolani Kealoha",
        "Łukasz Nowak",
        "Nguyen Van An",
        "Nguyễn Văn Ân",
        "Søren Ægidius",
        "Zoe Reyes",
        "Μαρια",
        "Μαρία",
        "Жанна",
        "Җәмилә",
        "Йосип Коваль",
        "Кравець Ольга",
        "Румянцев",
        "Румʼянцев",
        "Сара",
        "Ҫәйҙә",
        "Тимур",
        "שרה",
        "שָׂרָה",
        "احمد",
        "أحمد",
        "फिरोज",
        "फ़िरोज़",
        "हरि कुमार",
        "हिमानी",
        "が行",
      ];
      const clock = { now: () => Date.UTC(2026, 11, 1) };
      const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
      const store = value(openStore(s.storage, value(parseStoreName("harbor-team")), clock, randomness));
      // The tables of entities, of aliases and of resolutions alone as their first steps made them: another table's step names its
      // neighbors by declaration.
      const first = (name: string) => {
        const current = ENTITIES_PACKAGE.tables.find((one) => one.name === name) ?? assert.fail(`no table ${name}`);
        return value(declareTable({ ...current, migrations: current.migrations.slice(0, 1) } as never));
      };
      const held = first("entity");
      const aliases = first("alias");
      const resolutions = first("resolution");
      // The table of the entities a document named was made since.
      const tables = ENTITIES_PACKAGE.tables
        .filter(({ name }) => name !== "named")
        .map((one) => [held, aliases, resolutions].find(({ name }) => name === one.name) ?? one);
      const own = value(bindPackage(store, { ...ENTITIES_PACKAGE, tables }));
      const by = actor("ann");
      const at = "2026-12-01T00:00:00.000Z";
      const folded = (name: string) => name.normalize("NFC").toLowerCase();
      value(
        await transact(own, { producedBy: { component: ENTITIES_PACKAGE.name, version: "0.0.1" }, actor: by }, (tx) => {
          names.forEach((label, n) => {
            const id = `ENT-2026-${String(n + 1).padStart(4, "0")}`;
            const row = { id, kind: "person", label, label_fold: folded(label), author: by, made_at: at };
            value(append(tx, held, row));
            for (const name of [label, `Zz ${n}`])
              value(
                run(
                  tx,
                  sql`INSERT INTO ${aliases} (entity, alias, fold, author, made_at) VALUES (${id}, ${name}, ${folded(name)}, ${by}, ${at})`,
                ),
              );
          });
          for (const [reference, testifier, made] of [
            ["one", "", "day 3"],
            ["one", "ann", "day 1"],
            ["two", "", "day 2"],
          ] as const)
            value(
              run(
                tx,
                sql`INSERT INTO ${resolutions} (document, ref_key, entity, method, rank, matched, made_at, testifier) VALUES (${doc(1)}, ${reference}, 'ENT-2026-0001', 'a method', 1, 'a name', ${made}, ${testifier})`,
              ),
            );
          return { ok: true, value: true } as const;
        }),
      );
      const w = await world(s);
      const kept = s.storage.sql.exec("SELECT made_at, first_at FROM meaning__substrate_entities__resolution");
      assert.deepEqual(kept.toArray(), [
        { made_at: "day 3", first_at: "day 1" },
        { made_at: "day 1", first_at: "day 1" },
        { made_at: "day 2", first_at: "day 2" },
      ]);
      const listed = async (order: string): Promise<readonly string[]> => {
        const labels: string[] = [];
        let after: string | null = null;
        do {
          const page: { readonly items: readonly Entity[]; readonly next: string | null } = value(
            await act(w, entityDirectory, { kinds: ["person"], order, after, limit: 1 }),
          );
          labels.push(...page.items.map((one) => one.label));
          after = page.next;
        } while (after !== null);
        return labels;
      };
      assert.deepEqual(await listed("name"), names, "held before");
      assert.deepEqual(await listed("newest"), names.toReversed());
      await w.purgeWhole();
      for (const label of names) {
        const id = await entity(w, "person", label, ["Aa"]);
        value(await act(w, withdrawAlias, { entity: id, alias: label, reason: "She goes by another name." }));
      }
      assert.deepEqual(await listed("name"), names, "registered since, the label withdrawn as an alias");
    },

  "labels of up to 500 ids of any kind, null for an id that names no entity, in the order asked": async (s) => {
    const w = await world(s);
    const a = await entity(w, "person", "Pat Lee");
    const answer = value(await act(w, labelsOf, { ids: ["DOC-2026-0001", a, a] }));
    assert.deepEqual(answer, [
      { id: "DOC-2026-0001", label: null, kind: null },
      { id: a, label: "Pat Lee", kind: "person" },
      { id: a, label: "Pat Lee", kind: "person" },
    ]);
    assert.equal(value(await act(w, labelsOf, { ids: Array.from({ length: 500 }, () => a) })).length, 500);
    refusedWith(await act(w, labelsOf, { ids: Array.from({ length: 501 }, () => a) }), "ids_over");
    refusedWith(await act(w, labelsOf, { ids: [3] }), "arguments_malformed");
  },
});
