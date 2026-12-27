// Starting entities, its read for traversal through `kernel/dimension`, and the reads the packages above make through
// its handle.
import assert from "node:assert/strict";
import {
  bindDimensionPackage,
  createDimensions,
  dimensions,
  neighbours,
  registerDimension,
  relationshipsRemoved,
} from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { bindOpsPackage, type CallContext, createOps } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { bindPackage, openStore, parseStoreName, tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addAlias,
  addIdentifier,
  concerns,
  declareRelation,
  ENTITIES_PACKAGE,
  entitiesExpungedUnderHold,
  entitiesNamed,
  entitiesResting,
  entityByIdentifier,
  entityKinds,
  entityOf,
  entitySeen,
  identifierStatedIn,
  identifiersHeld,
  markReferencesStale,
  mentionAt,
  mentionsOf,
  namingDocuments,
  referencesIn,
  referencesRemoved,
  registerEntityRows,
  relationsOf,
  reportWrongResolution,
  resolutionsChangedAfter,
  resolve,
  startEntities,
  strongestByDocument,
  testify,
  withdrawAlias,
  withdrawIdentifier,
} from "../../contract.ts";
import {
  act,
  doc,
  entity,
  HARBOR,
  id,
  jurisdiction,
  onPage,
  pkg,
  ref,
  refusedWith,
  testClock,
  value,
  type World,
  whole,
  world,
} from "./support.ts";

const D1 = "DOC-2026-0001";
const D2 = "DOC-2026-0002";
const AT = "2026-06-01T12:00:00Z" as Parameters<typeof neighbours>[3]["at"];

/** The tables of entities' in which a text stands anywhere. */
const heldIn = (s: DurableObjectState, text: string) =>
  s.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%substrate%entities%'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => JSON.stringify(s.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(text));

export const Cases = casesObject({
  // canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
  "entities registers its three declared kinds and resolves_to, each with a hub bound of 1,000, and names them": async (
    s,
  ) => {
    const w = await world(s);
    const [entry] = dimensions(w.reader);
    assert.deepEqual(
      entry?.relationshipKinds.map((k) => [k.name, k.graded, k.hubBound, k.class]),
      [
        ["proxy_for", false, 1000, "declared"],
        ["member_of", false, 1000, "declared"],
        ["overlaps", false, 1000, "declared"],
        ["resolves_to", true, 1000, "evidenced"],
      ],
    );
    assert.deepEqual(entityKinds(w.entities), {
      declared: { proxy_for: "proxy_for", member_of: "member_of", overlaps: "overlaps" },
      resolvesTo: "resolves_to",
    });
  },

  // canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the record answers every entity held to every call, whatever documents name it, and no other id": async (s) => {
    const w = await world(s);
    const record = w.record();
    value(registerEntityRows(w.entities, record));
    const [named, unnamed] = [await entity(w, "person", "Pat", ["Pat"]), await entity(w, "body", "Harbor Board")];
    value(await act(w, resolve, { document: D1, references: [ref(D1, "x", null, "Pat")] }));
    w.hidden.add(D1);
    const answered = (ctx: CallContext) =>
      [named, unnamed, id("ENT-2026-0404")].map((one) => heldAndVisible(record, ctx, one).ok);
    assert.deepEqual(
      [answered(w.ctx.ann), answered(w.ctx.bo)],
      [
        [true, true, false],
        [true, true, false],
      ],
    );
  },

  "starting refuses kinds the registry will not take, naming its code, a second start of the same ops, and ops bound to another package":
    async (s) => {
      const w = await world(s);
      const clock = testClock();
      const store = value(
        openStore(s.storage, value(parseStoreName("other-team")), clock, { fill: (b) => crypto.getRandomValues(b) }),
      );
      const own = value(bindPackage(store, ENTITIES_PACKAGE));
      const registry = createDimensions();
      const squatter = value(bindDimensionPackage(registry, { ...ENTITIES_PACKAGE, name: pkg("squatter") }));
      value(
        registerDimension(squatter, {
          recordTypes: [],
          relationshipKinds: [{ name: "overlaps", graded: false, hubBound: 5 }],
          removed: () => [],
          neighbours: () => ({ ok: true, value: { items: [], next: null, hub: null } }),
        }),
      );
      const hold = value(bindDimensionPackage(registry, ENTITIES_PACKAGE));
      const ops = value(bindOpsPackage(createOps(clock), ENTITIES_PACKAGE));
      const refused = startEntities(
        own,
        ops,
        hold,
        () => jurisdiction(HARBOR),
        () => true,
        clock,
      );
      assert.deepEqual(refused, { ok: false, code: "kinds_unregistered", dimensionCode: "kind_taken" });
      const fresh = value(bindDimensionPackage(createDimensions(), ENTITIES_PACKAGE));
      value(
        startEntities(
          own,
          ops,
          fresh,
          () => jurisdiction(HARBOR),
          () => true,
          clock,
        ),
      );
      const again = value(bindDimensionPackage(createDimensions(), ENTITIES_PACKAGE));
      refusedWith(
        startEntities(
          own,
          ops,
          again,
          () => jurisdiction(HARBOR),
          () => true,
          clock,
        ),
        "op_name_taken",
      );
      const foreign = value(bindOpsPackage(createOps(clock), { ...ENTITIES_PACKAGE, name: pkg("squatter") }));
      refusedWith(
        startEntities(
          own,
          foreign,
          value(bindDimensionPackage(createDimensions(), ENTITIES_PACKAGE)),
          () => jurisdiction(HARBOR),
          () => true,
          clock,
        ),
        "op_not_owned",
      );
      assert.ok(w.entities);
    },

  // canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
  // canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
  // canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
  "the read answers declared relations ungraded and resolutions graded, timeless, citing what they rest on": async (
    s,
  ) => {
    const w = await world(s);
    const a = await entity(w, "person", "Pat", ["Pat"]);
    const b = await entity(w, "movement", "Forward");
    const relation = value(
      await act(w, declareRelation, { from: a, to: b, kind: "proxy_for", justification: "leads", cites: whole(D2) }),
    ).written.relation;
    value(await act(w, resolve, { document: D1, references: [ref(D1, "x", null, "Pat")] }));
    value(await act(w, testify, { document: D2, reference: ref(D2, "y"), entity: a, basis: "seen" }));
    const page = value(
      neighbours(w.reader, w.ctx.ann, ENTITIES_PACKAGE.name, {
        node: a,
        kinds: null,
        at: AT,
        after: null,
        limit: 100,
      }),
    );
    assert.deepEqual(page.hub, null);
    assert.deepEqual(
      page.items.map((r) => [r.kind, r.from, r.to, r.grounds, r.undeterminedAt, r.timeless]),
      [
        ["proxy_for", a, b, { basis: { cites: [D2] }, grade: null }, false, true],
        ["resolves_to", D1, a, { basis: { cites: [D1] }, grade: { scale: "connection", letter: "C" } }, false, true],
        [
          "resolves_to",
          D2,
          a,
          { basis: { cites: [D2] }, grade: { scale: "testimony", letter: "D", author: "ann" } },
          false,
          true,
        ],
      ],
    );
    // Timeless, each states no bound and holds at whatever moment is asked, long past or far ahead.
    assert.ok(page.items.every((r) => r.valid.valid.from === null && r.valid.valid.to === null));
    for (const moment of ["1850-01-01T00:00:00Z", "2999-12-31T23:59:59Z"]) {
      const far = value(
        neighbours(w.reader, w.ctx.ann, ENTITIES_PACKAGE.name, {
          node: a,
          kinds: null,
          at: moment as typeof AT,
          after: null,
          limit: 100,
        }),
      );
      assert.deepEqual(
        far.items.map((r) => [r.id, r.undeterminedAt, r.timeless]),
        page.items.map((r) => [r.id, false, true]),
      );
    }
    assert.equal(page.items[0]?.id, relation);
    const fromDocument = value(
      neighbours(w.reader, w.ctx.ann, ENTITIES_PACKAGE.name, {
        node: id(D1),
        kinds: null,
        at: null,
        after: null,
        limit: 100,
      }),
    );
    assert.deepEqual(
      fromDocument.items.map((r) => [r.from, r.to, r.undeterminedAt, r.timeless]),
      [[D1, a, false, true]],
    );
    w.hidden.add(D1);
    const unseen = value(
      neighbours(w.reader, w.ctx.bo, ENTITIES_PACKAGE.name, {
        node: a,
        kinds: null,
        at: null,
        after: null,
        limit: 100,
      }),
    );
    assert.deepEqual(
      unseen.items.map((r) => r.from),
      [a, D2],
      "a document the call may not see is left out",
    );
    w.hidden.add(D2);
    const uncited = value(
      neighbours(w.reader, w.ctx.bo, ENTITIES_PACKAGE.name, {
        node: a,
        kinds: null,
        at: null,
        after: null,
        limit: 100,
      }),
    );
    assert.deepEqual(
      uncited.items.map((r) => [r.kind, r.grounds.basis]),
      [["proxy_for", { cites: [] }]],
      "a declared hop's citation is left out for a call that may not see its document",
    );
    refusedWith(
      neighbours(w.reader, w.ctx.ann, ENTITIES_PACKAGE.name, {
        node: a,
        kinds: null,
        at: null,
        after: "not a cursor" as Parameters<typeof neighbours>[3]["after"],
        limit: 100,
      }),
      "position_malformed",
    );
  },

  "the read pages by kind and id, asks only the kinds given, and answers a hub by the size of its set": async (s) => {
    const w = await world(s);
    const hub = await entity(w, "body", "Council");
    const members = [];
    for (let i = 0; i < 3; i += 1) members.push(await entity(w, "person", `Member ${i}`));
    for (const m of members)
      value(
        await act(w, declareRelation, { from: m, to: hub, kind: "member_of", justification: "seated", cites: null }),
      );
    const ask = { node: hub, kinds: null, at: null, after: null, limit: 2 };
    const first = value(neighbours(w.reader, w.ctx.ann, ENTITIES_PACKAGE.name, ask));
    assert.equal(first.items.length, 2);
    const rest = value(neighbours(w.reader, w.ctx.ann, ENTITIES_PACKAGE.name, { ...ask, after: first.next }));
    assert.deepEqual([rest.items.length, rest.next], [1, null]);
    const kinds = entityKinds(w.entities);
    const none = value(
      neighbours(w.reader, w.ctx.ann, ENTITIES_PACKAGE.name, { ...ask, kinds: [kinds.declared.overlaps], limit: 10 }),
    );
    assert.deepEqual(none.items, []);
    const references = Array.from({ length: 500 }, (_, i) => ref(D1, `r${i}`, null, "Council"));
    value(await act(w, resolve, { document: D1, references }));
    for (let d = 2; d <= 9; d += 1) {
      const document = `DOC-2026-000${d}`;
      value(await act(w, resolve, { document, references: [ref(document, "c", null, "Council")] }));
    }
    const small = value(neighbours(w.reader, w.ctx.ann, ENTITIES_PACKAGE.name, { ...ask, limit: 100 }));
    assert.equal(small.items.length, 12, "one hop per document, however many references in it resolve");
  },

  "a node over the hub bound is answered with its set's size and no items": async (s) => {
    const w = await world(s);
    const hub = await entity(w, "body", "Council");
    for (let i = 1; i <= 1001; i += 1) w.documents.add(`DOC-2027-${String(i).padStart(4, "0")}`);
    for (let i = 1; i <= 1001; i += 1) {
      const document = `DOC-2027-${String(i).padStart(4, "0")}`;
      value(await act(w, resolve, { document, references: [ref(document, "c", null, "Council")] }));
    }
    const page = value(
      neighbours(w.reader, w.ctx.ann, ENTITIES_PACKAGE.name, {
        node: hub,
        kinds: null,
        at: null,
        after: null,
        limit: 100,
      }),
    );
    assert.deepEqual(page, { items: [], next: null, hub: { setSize: 1001 } });
  },

  "entityOf reads an entity from outside, or refuses": async (s) => {
    const w = await world(s);
    const a = await entity(w, "person", "Pat");
    assert.equal(value(entityOf(w.entities, w.ctx.ann, a)).label, "Pat");
    assert.deepEqual(
      entitiesNamed(w.entities, w.ctx.ann, ["nobody at all", "PAT", "Pat", "!"]).map((one) => one.id),
      [a],
    );
    refusedWith(entityOf(w.entities, w.ctx.ann, 3), "arguments_malformed");
    refusedWith(entityOf(w.entities, w.ctx.ann, "ENT-2026-0404"), "entity_unknown");
  },

  "the standing identifiers of an entity held are answered by space and value alone, and null for one not held": async (
    s,
  ) => {
    const w = await world(s);
    const vendor = await entity(w, "institution", "Paving Co");
    for (const [number, basis] of [
      ["V-123", whole(D1)],
      ["V-456", null],
    ])
      value(await act(w, addIdentifier, { entity: vendor, space: "vendor", value: number, valid: null, basis }));
    value(await act(w, withdrawIdentifier, { entity: vendor, space: "vendor", value: "V-456", reason: "Not theirs." }));
    w.hidden.add(D1);
    assert.deepEqual(identifiersHeld(w.entities, vendor), [{ space: "vendor", value: "V-123" }]);
    assert.equal(identifiersHeld(w.entities, "ENT-2026-0404"), null);
  },

  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "an entity is seen where a document it could have come from is, and one on a member's word alone by all": async (
    s,
  ) => {
    const w = await world(s);
    const [named, numbered, told] = [
      await entity(w, "person", "Pat Lee"),
      await entity(w, "body", "Council"),
      await entity(w, "body", "Harbor Board"),
    ];
    for (const document of [D1, D2]) value(await act(w, resolve, { document, references: [ref(document, "Pat Lee")] }));
    const identifier = { entity: numbered, space: "vendor", value: "V-000012", valid: null, basis: onPage(D2, 1) };
    value(await act(w, addIdentifier, identifier));
    const seen = (ctx: World["ctx"]["ann"]) =>
      [named, numbered, told, "ENT-2026-0404"].map((one) => entitySeen(w.entities, ctx, one));
    assert.deepEqual(seen(w.ctx.bo), [true, true, true, false]);
    assert.deepEqual(seen(w.ctx.assistant), [false, true, true, false], "a reference kept from the call doesn't count");
    w.hidden.add(D2);
    assert.deepEqual(seen(w.ctx.bo), [true, false, true, false]);
    assert.deepEqual(seen(w.ctx.ann), [true, true, true, false]);
  },

  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "an entity only a hidden document named stays unseen once that document is purged": async (s) => {
    const w = await world(s);
    const named = await entity(w, "person", "Pat Lee");
    value(await act(w, resolve, { document: D1, references: [ref(D1, "Pat Lee")] }));
    w.hidden.add(D1);
    assert.equal(entitySeen(w.entities, w.ctx.bo, named), false);
    await w.purgeDocument(doc(D1));
    assert.equal(entitySeen(w.entities, w.ctx.bo, named), false);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what was read out of an expunged document is gone, an identifier's value too, and each entity it named is told once":
    async (s) => {
      const w = await world(s, { following: true });
      assert.ok(w.following !== null);
      const { document, expunge, fire, holds } = w.following;
      const [gone, stays] = [document(), document()];
      const pat = await entity(w, "person", "Pat Lee");
      const firm = await entity(w, "body", "Harbor Supply");
      const add = async (space: string, value: string, basis: unknown) =>
        act(w, addIdentifier, { entity: firm, space, value, valid: null, basis });
      value(await add("vendor", "V-000012", onPage(gone, 6)));
      value(await add("vendor", "V-000013", onPage(gone, 9)));
      const again = value(await add("vendor", "V-000013", onPage(stays, 1)));
      assert.equal(again.written.identifier.basis?.document, gone, "given again, it is answered as held");
      assert.deepEqual(identifierStatedIn(w.entities, firm, { space: "vendor", value: "V-13" } as never), [
        gone,
        stays,
      ]);
      const read = [ref(gone, "Pat Lee", null, null, 7), ref(gone, "Mx Nobody", null, null, 7)];
      value(await act(w, resolve, { document: gone, references: read }));
      value(await act(w, resolve, { document: stays, references: [ref(stays, "Pat Lee")] }));
      value(
        await act(w, reportWrongResolution, { document: gone, reference: read[0], entity: pat, reason: "Not her." }),
      );
      value(await act(w, markReferencesStale, { document: gone, references: read }));
      const relation = {
        from: pat,
        to: firm,
        kind: "member_of",
        justification: "She said so.",
        cites: onPage(gone, 8),
      };
      const { written } = value(await act(w, declareRelation, relation));
      const texts = ["page 7", "page 8", "page 9", "V-000012", "V-12", "Mx Nobody", "Not her."];
      const standing = () => texts.filter((text) => heldIn(s, text).length > 0);
      assert.deepEqual(standing(), texts);
      const before = resolutionsChangedAfter(w.entities, null, 10).next;

      await expunge(gone, { ground: "confidential" });
      holds.add(gone);
      await fire();
      const told = resolutionsChangedAfter(w.entities, before, 10);
      assert.deepEqual(told.entities, [pat, firm].sort());
      assert.deepEqual(standing(), texts, "a hold keeps the rows");
      const numbers = () => identifiersHeld(w.entities, firm)?.map((one) => one.value);
      assert.deepEqual(
        numbers(),
        ["V-13"],
        "and nobody is answered what they say, but what another document says stands",
      );
      const [stated] = value(entityOf(w.entities, w.ctx.ann, firm)).identifiers;
      assert.deepEqual([stated?.value, stated?.basis?.document], ["V-13", stays]);

      holds.clear();
      w.clock.advance(86_400_000);
      await fire();
      assert.deepEqual(standing(), []);
      assert.deepEqual(resolutionsChangedAfter(w.entities, told.next, 10).entities, [], "each is told once");
      assert.deepEqual(numbers(), ["V-13"]);
      const [relationNow] = value(await act(w, relationsOf, { entity: firm }));
      assert.deepEqual([relationNow?.id, relationNow?.cites], [written.relation, null]);
      const left = tombstones(w.store, 0, 100).tombstones.filter(({ owner }) => owner === ENTITIES_PACKAGE.name);
      assert.ok(left.length > 0 && left.every(({ key }) => JSON.stringify(key) === JSON.stringify({ document: gone })));
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what was read in a file that gave way is hidden at once and goes, and what is read in the copy is held anew": async (
    s,
  ) => {
    const w = await world(s, { following: true });
    assert.ok(w.following !== null);
    const { document, expunge, givesWay, fire, holds } = w.following;
    const DAY = 86_400_000;
    const [letter, confidence, court] = [document(), document(), document()];
    const pat = await entity(w, "person", "Pat Lee");
    const firm = await entity(w, "body", "Harbor Supply");
    /** What a reading of the letter gives, a member's word on it, and what a member takes from it. */
    const reads = async (number: string) => {
      const named = ref(letter, "Pat Lee");
      value(await act(w, resolve, { document: letter, references: [named, ref(letter, `Mx Nobody ${number}`)] }));
      const report = { document: letter, reference: named, entity: pat, reason: `Not her ${number}.` };
      value(await act(w, reportWrongResolution, report));
      const basis = onPage(letter, 6);
      value(await act(w, addIdentifier, { entity: firm, space: "vendor", value: number, valid: null, basis }));
      const ends = { from: pat, to: firm, kind: "member_of", justification: "She said so.", cites: onPage(letter, 8) };
      return value(await act(w, declareRelation, ends)).written.relation;
    };
    /** All that the reads answer of the letter: its references, who it names, the numbers it gives, and what cites it. */
    const shown = async () => {
      const relations = value(await act(w, relationsOf, { entity: firm }));
      const concerned = value(await act(w, concerns, { entity: pat, after: null, limit: 10 })).items;
      const naming = value(await act(w, namingDocuments, { entity: pat, after: null, limit: 10 })).items;
      const walked = value(
        neighbours(w.reader, w.ctx.ann, ENTITIES_PACKAGE.name, {
          node: letter,
          kinds: null,
          at: AT,
          after: null,
          limit: 10,
        }),
      );
      const numbers = identifiersHeld(w.entities, firm)?.map((one) => one.value) ?? [];
      const byNumber = { space: "vendor", value: "V-12", at: "2026-06-01" };
      const read = {
        held: referencesIn(w.entities, w.ctx.ann, letter).map((one) => one.reference.text),
        numbers: numbers.concat(value(entityOf(w.entities, w.ctx.ann, firm)).identifiers.map((one) => one.value)),
        cited: relations.filter((one) => one.cites !== null).map((one) => one.id),
        seen: [entitySeen(w.entities, w.ctx.ann, pat), entitySeen(w.entities, w.ctx.ann, firm)],
      };
      const [mention] = value(mentionsOf(w.entities, w.ctx.ann, letter, pat, 10)).mentions;
      const isNamed = [concerned.length, naming.length, walked.items.length, mention === undefined ? 0 : 1];
      const found = value(await act(w, entityByIdentifier, byNumber)).found;
      return {
        ...read,
        isNamed,
        found,
        since: concerned[0]?.since ?? null,
        resting: entitiesResting(w.entities)([letter]),
      };
    };
    const NOTHING = {
      ...{ held: [], numbers: [], cited: [], seen: [false, false], isNamed: [0, 0, 0, 0], found: "none" },
      ...{ since: null, resting: [] },
    };
    const feed = (after: ReturnType<typeof resolutionsChangedAfter>["next"]) =>
      resolutionsChangedAfter(w.entities, after, 10);
    /** The days on which a call is told that something went: of the firm's numbers, of the documents that concern Pat, of
     *  what each relation cites, and of the letter's references. */
    const notes = async (ctx: CallContext) => {
      const relations = value(await act(w, relationsOf, { entity: firm }, ctx));
      const page = { entity: pat, after: null, limit: 10 };
      const letters = await act(w, referencesRemoved, { document: letter }, ctx);
      const told = [
        value(entityOf(w.entities, ctx, firm)).removed,
        value(await act(w, concerns, page, ctx)).removed,
        value(await act(w, namingDocuments, page, ctx)).removed,
        ...relations.map((one) => one.removed),
        letters.ok ? letters.value.removed : [],
      ];
      return told.map((of) =>
        of
          .map((one) => (one.document !== letter ? "another" : one.went === "document" ? `gone ${one.on}` : one.on))
          .join(),
      );
    };
    const UNTOLD = ["", "", "", "", ""];
    /** The days told to whoever asks who holds a number, and of what a walk finds at the letter, at Pat and at the firm. */
    const gaps = async (ctx: CallContext, value12 = "V-12") => {
      const asked = { space: "vendor", value: value12, at: "2026-06-01" };
      const at = (node: string) =>
        relationshipsRemoved(w.reader, ctx, ENTITIES_PACKAGE.name, { node: node as Id<string>, kinds: null });
      const told = [value(await act(w, entityByIdentifier, asked, ctx)).removed, at(letter), at(pat), at(firm)];
      return told.map((of) => [...new Set(of.map(({ on }) => on))].join());
    };

    // Read, and the file gives way on a confidence that a hold stops: hidden before any run, and told once by one.
    const old = await reads("V-000012");
    const before = await shown();
    assert.deepEqual(before.held, ["Pat Lee", "Mx Nobody V-000012"]);
    assert.deepEqual([before.numbers, before.cited, before.found], [["V-12", "V-12"], [old], "entity"]);
    assert.deepEqual([before.seen, before.isNamed, before.resting.length], [[true, true], [1, 1, 1, 1], 2]);
    assert.deepEqual(await notes(w.ctx.ann), UNTOLD);
    assert.deepEqual(await gaps(w.ctx.ann), ["", "", "", ""]);
    await expunge(confidence, { ground: "confidential" });
    await expunge(court, { ground: "court_order", order: "Order 14" });
    w.clock.advance(DAY);
    const from = feed(null).next;
    await givesWay(letter, confidence);
    assert.deepEqual(await shown(), NOTHING);
    // Whoever could not see the document removed is told of the letter alone, and on nobody's page.
    const [first, second] = ["2026-12-22", "2026-12-23"];
    const FIRST = [first, first, first, first, first];
    assert.deepEqual([await notes(w.ctx.ann), await notes(w.ctx.bo)], [FIRST, ["", "", "", "", first]]);
    const [WENT, NONE] = [Array(4).fill(first), ["", first, "", ""]];
    assert.deepEqual([await gaps(w.ctx.ann), await gaps(w.ctx.bo)], [WENT, NONE]);
    assert.deepEqual(await gaps(w.ctx.ann, "V-14"), ["", first, first, first], "nothing is told of another number");
    // Every text counts as kept inside the team here, so whoever is no member is told on what members state alone.
    assert.deepEqual(await notes(w.ctx.assistant), [first, "", "", first, ""]);
    holds.add(letter);
    await fire();
    assert.deepEqual(await notes(w.ctx.ann), FIRST);
    const told = feed(from);
    assert.deepEqual(told.entities, [pat, firm].sort());
    assert.ok(heldIn(s, "Not her V-000012.").length > 0, "a hold keeps the rows");

    // The same is read in the copy, in the very millisecond in which the file gave way: a row of its own for each.
    const again = await reads("V-000012");
    const now = await shown();
    assert.deepEqual({ ...now, since: null }, { ...before, cited: [again], resting: [firm, again], since: null });
    assert.notEqual(now.since, before.since);
    assert.deepEqual(
      await notes(w.ctx.ann),
      [first, first, first, first, "", first],
      "a list read again keeps its note",
    );

    // No hold stops a court's order: what was read in both files goes with the second, and neither is told again.
    const told2 = feed(told.next);
    w.clock.advance(DAY / 2);
    w.clock.advance(DAY / 2);
    await givesWay(letter, court);
    assert.deepEqual(await shown(), NOTHING);
    const LAST = [second, second, second, first, second, second];
    const OPEN = [second, second, second, "", second, second];
    assert.deepEqual([await notes(w.ctx.ann), await notes(w.ctx.bo)], [LAST, OPEN]);
    const third = await reads("V-000013");
    const last = feed(told2.next).next;
    await fire();
    assert.deepEqual(feed(last).entities, [pat, firm].sort(), "told of what the second file alone gave");
    assert.deepEqual(
      ["V-000012", "Not her V-000012."].flatMap((text) => heldIn(s, text)),
      [],
    );
    // What is told is the same once the rows are gone.
    assert.deepEqual(
      [await notes(w.ctx.ann), await notes(w.ctx.bo)],
      [LAST, OPEN].map((told) => [...told.slice(0, 5), "", second]),
    );
    assert.deepEqual([(await gaps(w.ctx.ann))[0], (await gaps(w.ctx.bo))[0]], [second, second], "by its mark alone");
    const { sql } = s.storage;
    const marked = sql.exec("SELECT mark FROM meaning__substrate_entities__number_mark").toArray();
    assert.ok(marked.length > 0 && marked.every(({ mark }) => /^[0-9a-f]{64}$/u.test(String(mark))));
    const left = await shown();
    assert.deepEqual([left.numbers, left.cited, left.isNamed], [["V-13", "V-13"], [third], [1, 1, 1, 1]]);
    assert.equal(value(await act(w, relationsOf, { entity: firm })).length, 3, "what a member declared stays");
    const over = entitiesExpungedUnderHold(w.entities, null, 10).expunged.map((one) => [
      one.over,
      one.ground,
      one.hold,
    ]);
    assert.deepEqual(over, [
      [letter, "court_order", "in_place"],
      [letter, "court_order", "in_place"],
    ]);

    // The letter is deleted: nothing of it is answered though no run has taken it yet, and then it goes.
    holds.clear();
    await expunge(letter, { ground: "unlawful_to_hold" });
    assert.deepEqual([identifiersHeld(w.entities, firm), (await shown()).found], [[], "none"]);
    // Whoever could see it is told so of all but its own references, before the run and after.
    const ends = async () => [
      await notes(w.ctx.ann),
      await notes(w.ctx.bo),
      await gaps(w.ctx.ann),
      await gaps(w.ctx.ann, "V-13"),
    ];
    const end = await ends();
    const day = `gone ${second}`;
    const walked = [second, "", second, second];
    assert.deepEqual(end, [[day, day, day, day, day, day, ""], [day, day, day, "", day, day, ""], walked, walked]);
    await fire();
    assert.deepEqual(await ends(), end);
    assert.deepEqual(
      ["V-000013", "Not her V-000013."].flatMap((text) => heldIn(s, text)),
      [],
    );
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "that a document named an entity by an alias given later, and that an identifier went, is told alike under a hold and without one, whatever a member withdraws after":
    async (s) => {
      for (const isKept of [false, true]) {
        const w = await world(s, { following: true });
        assert.ok(w.following !== null);
        const { document, expunge, givesWay, fire, holds } = w.following;
        const [letter, gone] = [document(), document()];
        const [pat, firm] = [await entity(w, "person", "Pat Lee"), await entity(w, "body", "Harbor Supply")];
        const number = { entity: firm, space: "vendor", value: "V-000012" };
        const states = async () =>
          value(await act(w, addIdentifier, { ...number, valid: null, basis: onPage(letter, 6) }));
        const told = async () => {
          const naming = value(await act(w, namingDocuments, { entity: pat, after: null, limit: 10 }));
          const { identifiers, removed } = value(entityOf(w.entities, w.ctx.ann, firm));
          return [naming.items.length, naming.removed.length, identifiers.length, removed.length];
        };
        value(await act(w, resolve, { document: letter, references: [ref(letter, "P. Lee")] }));
        value(await act(w, addAlias, { entity: pat, alias: "P. Lee" }));
        await states();
        assert.deepEqual(await told(), [1, 0, 1, 0]);
        await expunge(gone, { ground: "confidential" });
        w.clock.advance(86_400_000);
        await givesWay(letter, gone);
        assert.deepEqual(await told(), [0, 1, 0, 1]);
        if (isKept) holds.add(letter);
        await fire();
        w.clock.advance(1000);
        await states();
        value(await act(w, withdrawIdentifier, { ...number, reason: "Not theirs." }));
        value(await act(w, withdrawAlias, { entity: pat, alias: "P. Lee", reason: "Not hers." }));
        assert.deepEqual(await told(), [0, 1, 0, 1]);
        await s.storage.deleteAll();
      }
    },

  // canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
  "strongestByDocument answers each seen document's strongest resolution, strongest first then by id, at most the limit":
    async (s) => {
      const w = await world(s);
      const a = await entity(w, "person", "Pat", ["pat:1"]);
      value(await act(w, resolve, { document: D2, references: [ref(D2, "x", null, "Pat"), ref(D2, "p", "pat:1")] }));
      value(await act(w, resolve, { document: D1, references: [ref(D1, "y", null, "Pat")] }));
      value(
        await act(w, testify, {
          document: "DOC-2026-0003",
          reference: ref("DOC-2026-0003", "z"),
          entity: a,
          basis: "b",
        }),
      );
      const all = value(strongestByDocument(w.entities, w.ctx.ann, a, 10));
      assert.deepEqual(
        [all.documents.map((d) => [d.document, d.strongest.grade.letter]), all.more],
        [
          [
            [D2, "B"],
            [D1, "C"],
            ["DOC-2026-0003", "D"],
          ],
          false,
        ],
      );
      const two = value(strongestByDocument(w.entities, w.ctx.ann, a, 2));
      assert.deepEqual([two.documents.length, two.more], [2, true]);
      w.hidden.add(D2);
      const unseen = value(strongestByDocument(w.entities, w.ctx.bo, a, 10));
      assert.deepEqual(
        [unseen.documents.map((d) => d.document), unseen.more],
        [[D1, "DOC-2026-0003"], false],
        "a document the call may not see is left out",
      );
      refusedWith(strongestByDocument(w.entities, w.ctx.ann, a, 0), "arguments_malformed");
      refusedWith(strongestByDocument(w.entities, w.ctx.ann, "ENT-2026-0404" as typeof a, 10), "entity_unknown");
    },

  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  // canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
  "a document has named an entity since the first of its references was resolved to it, unless that one was reported":
    async (s) => {
      const w = await world(s);
      const fund = await entity(w, "fund", "The Fund");
      const [first, second] = [ref(D1, "p", "fund:1"), ref(D1, "1234")];
      const day = 86_400_000;
      const start = w.clock.now();
      const read = () => {
        const [one] = value(strongestByDocument(w.entities, w.ctx.ann, fund, 1)).documents;
        const dayOf = (at: string | undefined) => (Date.parse(at ?? "") - start) / day;
        return [one?.strongest.grade.letter, dayOf(one?.strongest.at), dayOf(one?.since)];
      };
      value(await act(w, testify, { document: D1, reference: first, entity: fund, basis: "It is on the cover." }));
      assert.deepEqual(read(), ["D", 0, 0]);
      w.clock.advance(day);
      value(await act(w, addAlias, { entity: fund, alias: "fund:1" }));
      value(await act(w, resolve, { document: D1, references: [first] }));
      assert.deepEqual(read(), ["B", 1, 0]);
      w.clock.advance(day);
      value(await act(w, addIdentifier, { entity: fund, space: "fund", value: "1234", valid: null, basis: null }));
      value(await act(w, resolve, { document: D1, references: [second] }));
      assert.deepEqual(read(), ["A", 2, 0]);
      value(await act(w, markReferencesStale, { document: D1, references: [first] }));
      assert.deepEqual(read(), ["A", 2, 0]);
      const report = (reference: typeof first) =>
        act(w, reportWrongResolution, { document: D1, reference, entity: fund, reason: "It is another fund." });
      value(await report(first));
      assert.deepEqual(read(), ["A", 2, 2]);
      value(await report(second));
      assert.deepEqual(read(), ["A", 2, 0]);
    },

  // canon:zgzxbd — A connection points at the specific mention in each document that established it
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "a document's mentions of an entity are answered strongest first, each once, a stale one saying so, and one alone by its reference":
    async (s) => {
      const w = await world(s);
      const a = await entity(w, "person", "Pat", ["pat:1"]);
      const other = await entity(w, "person", "Sam");
      const [named, keyed, told] = [ref(D1, "x", null, "Pat"), ref(D1, "p", "pat:1"), ref(D1, "z")];
      value(await act(w, resolve, { document: D1, references: [named, keyed, ref(D1, "s", null, "Sam"), told] }));
      value(await act(w, testify, { document: D1, reference: told, entity: a, basis: "I know the hand." }));
      value(await act(w, testify, { document: D1, reference: told, entity: a, basis: "So do I." }, w.ctx.bo));
      const read = (limit: number, ctx = w.ctx.ann) => value(mentionsOf(w.entities, ctx, id(D1), a, limit));
      const shown = ({ mentions }: ReturnType<typeof read>) =>
        mentions.map((one) => [one.reference.text, one.grade.letter, one.stale !== undefined]);
      assert.deepEqual(shown(read(10)), [
        ["p", "B", false],
        ["x", "C", false],
        ["z", "D", false],
      ]);
      const [first] = value(strongestByDocument(w.entities, w.ctx.ann, a, 1)).documents;
      assert.deepEqual(read(10).mentions[0], first?.strongest, "the first is the one a connection is graded by");
      assert.deepEqual([shown(read(2)).length, read(2).more, read(3).more], [2, true, false]);
      value(await act(w, markReferencesStale, { document: D1, references: [keyed] }));
      assert.deepEqual(shown(read(1)), [["p", "B", true]]);
      const now = (limit: number) => value(mentionsOf(w.entities, w.ctx.ann, id(D1), a, limit, "now"));
      assert.deepEqual([shown(now(1)), now(1).more, now(2).more], [[["x", "C", false]], true, false]);
      const at = (reference: typeof named, of = a, ctx = w.ctx.ann) =>
        mentionAt(w.entities, ctx, id(D1), of, reference);
      assert.deepEqual([at(named)?.grade.letter, at(named)?.stale], ["C", undefined]);
      assert.ok(at(keyed)?.stale !== undefined);
      assert.equal(at(named, other), null, "the reference names no other entity");
      assert.equal(at(ref(D1, "never read")), null);
      w.hidden.add(D1);
      assert.deepEqual(read(10, w.ctx.bo), { mentions: [], more: false });
      assert.equal(at(named, a, w.ctx.bo), null);
      for (const limit of [0, 1.5, 501])
        refusedWith(mentionsOf(w.entities, w.ctx.ann, id(D1), a, limit), "arguments_malformed");
      refusedWith(mentionsOf(w.entities, w.ctx.ann, id(D1), "ENT-2026-0404" as typeof a, 10), "entity_unknown");
    },

  // canon:dcw5xt — An id carries no count and is never issued again
  "the feed answers each entity whose resolutions were added or raised once, oldest change first, from a position":
    async (s) => {
      const w = await world(s);
      const a = await entity(w, "person", "Alpha", ["a:1"]);
      const b = await entity(w, "person", "Beta");
      const c = await entity(w, "person", "Gamma");
      assert.deepEqual(resolutionsChangedAfter(w.entities, null, 10), { entities: [], next: null });
      value(
        await act(w, resolve, { document: D1, references: [ref(D1, "x", null, "Alpha"), ref(D1, "y", null, "Beta")] }),
      );
      value(await act(w, resolve, { document: D1, references: [ref(D1, "x", null, "Alpha")] }));
      value(await act(w, resolve, { document: D2, references: [ref(D2, "a:1", null, "Alpha")] }));
      value(await act(w, resolve, { document: D2, references: [ref(D2, "z", null, "Gamma")] }));
      const first = resolutionsChangedAfter(w.entities, null, 2);
      assert.deepEqual(first.entities, [a, b], "Alpha's second change is passed over within the page");
      const rest = resolutionsChangedAfter(w.entities, first.next, 10);
      assert.deepEqual(rest.entities, [c]);
      assert.deepEqual(resolutionsChangedAfter(w.entities, rest.next, 10), { entities: [], next: rest.next });
      assert.throws(() => resolutionsChangedAfter(w.entities, null, 0), TypeError);
      const one = resolutionsChangedAfter(w.entities, null, 1);
      assert.deepEqual([one.entities, resolutionsChangedAfter(w.entities, one.next, 10).entities], [[a], [b, a, c]]);
      assert.ok(Number(one.next) > 1_000_000, "the clock's, not the first number");
      // The changes made in one millisecond ran ahead of the clock, which has not yet passed the last.
      await w.purgeWhole();
      w.clock.advance(1);
      const anew = await entity(w, "person", "Alpha");
      value(await act(w, resolve, { document: D1, references: [ref(D1, "x", null, "Alpha")] }));
      assert.deepEqual(
        resolutionsChangedAfter(w.entities, rest.next, 10).entities,
        [anew],
        "a reader that kept its place through a purge of the whole store misses none",
      );
    },
});
