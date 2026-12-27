// The proceeding's facet: registered and corrected by a member's act, every version kept, read with its label composed
// afresh and its caption kept to its document's sight, its parties read from organisations' lines, the judgments made
// in it, and the page of proceedings.
import assert from "node:assert/strict";
import { append, bindPackage, declareTable, openStore, parseStoreName, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  correctProceeding,
  judgmentsExpungedUnderHold,
  type ProceedingFacet,
  type ProceedingRead,
  proceedingOf,
  proceedings,
  proceedingsResting,
  readProceeding,
  registerProceeding,
} from "../../contract.ts";
import { FACET, JUDGMENTS_PACKAGE } from "../../src/declare.ts";
import { JudgmentsState } from "../../src/state.ts";
import {
  act,
  actor,
  captured,
  citedOver,
  detail,
  entity,
  expunged,
  facetArgs,
  givesWay,
  jurisdiction,
  looked,
  norm,
  page,
  party,
  portEllery,
  proceeding,
  refusedOver,
  refusedWith,
  UNCHECKED,
  value,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
  // canon:xmv4gf — Proceeding
  "a proceeding's facet is registered as the member's act, labeled forum, number and description": async (s) => {
    const w = await world(s);
    const forum = await entity(w, "institution", "Marlow County Court");
    const held = await entity(w, "proceeding", "Harbour Trust v. Port Ellery");
    const caption = page(captured(w), 0);
    const facet = await wrote(w, registerProceeding, facetArgs(held, forum, { caption, number: "  MC-2026-114 " }));
    assert.deepEqual(facet, {
      proceeding: held,
      forum,
      number: "MC-2026-114",
      kind: "commitment_suit",
      description: "Suit on the harbour dredging commitment",
      caption,
      placeUndetermined: [],
      removed: [],
      label: "Marlow County Court, MC-2026-114, Suit on the harbour dredging commitment",
      by: "ann",
      at: facet.at,
    });
    assert.deepEqual(value(proceedingOf(w.judgments, w.ctx.bo, held)), facet);
    refusedWith(await act(w, registerProceeding, facetArgs(held, forum)), "proceeding_held");
  },

  // canon:4w0qyr — A forum is an organization: a court, a commission, a grand jury, an auditor
  "a forum is an institution, a body or an office": async (s) => {
    const w = await world(s);
    for (const kind of ["institution", "body", "office"]) {
      const forum = await entity(w, kind, `A ${kind}`);
      const held = await entity(w, "proceeding", `Before a ${kind}`);
      assert.equal((await wrote(w, registerProceeding, facetArgs(held, forum))).forum, forum, kind);
    }
    for (const kind of ["person", "movement", "contract", "proceeding"]) {
      const forum = await entity(w, kind, `A ${kind}`);
      const held = await entity(w, "proceeding", `Before a ${kind}`);
      refusedWith(await act(w, registerProceeding, facetArgs(held, forum)), "forum_not_an_organisation", kind);
    }
  },

  "each refusal of a registration, in order": async (s) => {
    const w = await world(s);
    const forum = await entity(w, "institution", "Marlow County Court");
    const held = await entity(w, "proceeding", "Harbour Trust v. Port Ellery");
    const body = await entity(w, "body", "Port Ellery Selectboard");
    const hidden = page(captured(w, true), 0);
    refusedWith(
      await act(w, registerProceeding, { ...facetArgs(held, forum), extra: 1, reason: "It is so." }),
      "arguments_malformed",
    );
    refusedWith(await act(w, registerProceeding, facetArgs(held, forum, { number: 7 })), "arguments_malformed");
    refusedWith(await act(w, registerProceeding, facetArgs(held, forum), w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, registerProceeding, facetArgs(held, forum), w.ctx.assistant), "assistant_fenced");
    refusedWith(await act(w, registerProceeding, facetArgs(held, forum, { number: " " })), "text_malformed");
    refusedWith(
      await act(w, registerProceeding, facetArgs(held, forum, { number: "x".repeat(101) })),
      "text_malformed",
    );
    refusedWith(
      await act(w, registerProceeding, facetArgs(held, forum, { description: "x".repeat(301) })),
      "text_malformed",
    );
    refusedWith(await act(w, registerProceeding, facetArgs(held, forum, { caption: "page 1" })), "arguments_malformed");
    refusedWith(await act(w, registerProceeding, facetArgs("ENT-2026-9999", forum)), "entity_unknown");
    refusedWith(await act(w, registerProceeding, facetArgs(body, forum)), "not_a_proceeding");
    refusedWith(await act(w, registerProceeding, facetArgs(held, "ENT-2026-9999")), "entity_unknown");
    refusedWith(
      await act(w, registerProceeding, facetArgs(held, forum, { kind: "divorce" })),
      "proceeding_kind_unknown",
    );
    refusedWith(
      await act(w, registerProceeding, facetArgs(held, forum, { caption: hidden }), w.ctx.bo),
      "passage_unknown",
    );
    assert.equal(
      (await wrote(w, registerProceeding, facetArgs(held, forum, { caption: hidden }))).caption?.document,
      hidden.document,
    );
  },

  // canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
  "a proceeding kind two profiles give differently is withheld, and refused": async (s) => {
    const w = await world(s);
    const forum = await entity(w, "institution", "Marlow County Court");
    const held = await entity(w, "proceeding", "Harbour Trust v. Port Ellery");
    const other = portEllery();
    (other as { id: string }).id = "test-port-ellery-2";
    (other as unknown as { proceeding_kinds: unknown[] }).proceeding_kinds = [
      { kind: "commitment_suit", label: "a different suit", forum_kind: "court", basis: "TEST" },
      { kind: "harbour_inquiry", label: "harbour commission inquiry", forum_kind: "commission", basis: "TEST" },
    ];
    w.setJurisdiction(jurisdiction(portEllery(), other));
    refusedWith(await act(w, registerProceeding, facetArgs(held, forum)), "proceeding_kind_unknown");
    assert.equal(
      (await wrote(w, registerProceeding, facetArgs(held, forum, { kind: "harbour_inquiry" }))).kind,
      "harbour_inquiry",
      "a kind both give alike is named",
    );
  },

  "a correction records a new version with its reason; every earlier one is kept": async (s) => {
    const w = await world(s);
    const { proceeding: held, forum } = await proceeding(w);
    w.clock.advance(60_000);
    const corrected = await wrote(w, correctProceeding, {
      ...facetArgs(held, forum, { number: "MC-2026-0114" }),
      reason: "The clerk's register writes the number with four digits.",
    });
    assert.equal(corrected.number, "MC-2026-0114");
    assert.deepEqual(value(proceedingOf(w.judgments, w.ctx.ann, held)), corrected);
    const versions = JudgmentsState.of(w.judgments).rows(
      sql`SELECT version, number, reason, author FROM ${FACET} WHERE proceeding = ${held} ORDER BY version`,
    );
    assert.deepEqual(
      versions.map((row) => [row.version, row.number, row.reason, row.author]),
      [
        [1, "MC-2026-114", "It is so.", "ann"],
        [2, "MC-2026-0114", "The clerk's register writes the number with four digits.", "ann"],
      ],
    );
    const unregistered = await entity(w, "proceeding", "Unregistered");
    const body = await entity(w, "body", "Port Ellery Selectboard");
    const reason = "A reason.";
    refusedWith(await act(w, correctProceeding, { ...facetArgs(unregistered, forum), reason }), "proceeding_absent");
    refusedWith(await act(w, correctProceeding, { ...facetArgs(body, forum), reason }), "proceeding_absent");
    refusedWith(await act(w, correctProceeding, { ...facetArgs(held, forum), reason: " " }), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    const address = "https://db.example.com/?q=jane doe";
    refusedWith(await act(w, correctProceeding, { ...facetArgs(held, forum), reason: address }), "text_malformed");
    refusedWith(await act(w, correctProceeding, facetArgs(held, forum, { reason: undefined })), "arguments_malformed");
    refusedWith(
      await act(w, correctProceeding, { ...facetArgs(held, forum), reason }, w.ctx.sessionless),
      "not_a_member",
    );
    refusedWith(await act(w, correctProceeding, { ...facetArgs("ENT-2026-9999", forum), reason }), "entity_unknown");
    refusedWith(
      await act(w, correctProceeding, { ...facetArgs(held, body, { kind: "x" }), reason }),
      "proceeding_kind_unknown",
    );
    refusedWith(await act(w, correctProceeding, { ...facetArgs(held, held), reason }), "forum_not_an_organisation");
    refusedWith(
      await act(
        w,
        correctProceeding,
        { ...facetArgs(held, forum, { caption: page(captured(w, true), 0) }), reason },
        w.ctx.bo,
      ),
      "passage_unknown",
    );
  },

  // canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
  "a proceeding as read: its facet, its parties on the date, and the judgments made in it": async (s) => {
    const w = await world(s);
    const { proceeding: held, forum } = await proceeding(w);
    const trust = await entity(w, "institution", "Harbour Trust");
    const town = await entity(w, "body", "Port Ellery Selectboard");
    await party(w, trust, held, "plaintiff");
    await party(w, town, held, "defendant");
    const first = await norm(w, { issuer: { entity: forum }, detail: detail({ madeIn: { proceeding: held } }) });
    await norm(w);
    const second = await norm(w, { detail: detail({ form: "order", madeIn: { proceeding: held } }) });
    const read = await looked<unknown, ProceedingRead, string>(w, readProceeding, {
      proceeding: held,
      at: "2026-01-01",
    });
    assert.deepEqual(read.facet, value(proceedingOf(w.judgments, w.ctx.ann, held)));
    assert.deepEqual(
      read.parties.parties.map((one) => [one.party, one.role]).sort(),
      [
        [town, "defendant"],
        [trust, "plaintiff"],
      ].sort(),
    );
    assert.deepEqual(read.judgments, [first.id, second.id]);
    const before = await looked<unknown, ProceedingRead, string>(w, readProceeding, {
      proceeding: held,
      at: "2019-01-01",
    });
    assert.deepEqual(before.parties.parties, []);
    const ever = await looked<unknown, ProceedingRead, string>(w, readProceeding, { proceeding: held, at: null });
    assert.equal(ever.parties.parties.length, 2);
    refusedWith(await act(w, readProceeding, { proceeding: held, at: "2026-02-30" }), "date_malformed");
    refusedWith(await act(w, readProceeding, { proceeding: "ENT-2026-9999", at: null }), "entity_unknown");
    refusedWith(await act(w, readProceeding, { proceeding: town, at: null }), "proceeding_absent");
    refusedWith(await act(w, readProceeding, { proceeding: held }), "arguments_malformed");
    refusedWith(proceedingOf(w.judgments, w.ctx.ann, "ENT-2026-9999" as never), "entity_unknown");
    refusedWith(proceedingOf(w.judgments, w.ctx.ann, town), "proceeding_absent");
    // A profile holding no zone places no party on a calendar day: each is undetermined, the date never malformed.
    const unzoned = portEllery();
    delete (unzoned as { time_zone?: unknown }).time_zone;
    w.setJurisdiction(jurisdiction(unzoned));
    const placeless = await looked<unknown, ProceedingRead, string>(w, readProceeding, {
      proceeding: held,
      at: "2026-01-01",
    });
    assert.deepEqual(placeless.parties.parties, []);
    assert.deepEqual(
      placeless.parties.undetermined.map((one) => [one.party, one.why]).sort(),
      [
        [town, "zone_unstated"],
        [trust, "zone_unstated"],
      ].sort(),
    );
    assert.deepEqual(placeless.judgments, [first.id, second.id]);
    refusedWith(await act(w, readProceeding, { proceeding: held, at: "2026-02-30" }), "date_malformed");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a caption, and the number and description read there, are answered only to a call that may see its document": async (
    s,
  ) => {
    const w = await world(s);
    const forum = await entity(w, "institution", "Marlow County Court");
    const held = await entity(w, "proceeding", "Harbour Trust v. Port Ellery");
    const caption = page(captured(w, true), 0);
    await wrote(w, registerProceeding, facetArgs(held, forum, { caption }));
    assert.deepEqual(value(proceedingOf(w.judgments, w.ctx.ann, held)).caption, caption);
    const { number, description, label, caption: unseen } = value(proceedingOf(w.judgments, w.ctx.bo, held));
    assert.deepEqual([number, description, label, unseen], ["", "", "Marlow County Court", null]);
    const read = await looked<unknown, ProceedingRead, string>(
      w,
      readProceeding,
      { proceeding: held, at: null },
      w.ctx.bo,
    );
    assert.equal(read.facet.caption, null);
  },

  "proceedings answers a page of facets in the order registered, by forum and kind": async (s) => {
    const w = await world(s);
    const court = await entity(w, "institution", "Marlow County Court");
    const commission = await entity(w, "body", "Marlow Harbour Commission");
    const made: string[] = [];
    for (const [n, forum, kind] of [
      [1, court, "commitment_suit"],
      [2, commission, "harbour_inquiry"],
      [3, court, "commitment_suit"],
      [4, court, "harbour_inquiry"],
    ] as const) {
      const held = await entity(w, "proceeding", `Matter ${n}`);
      await wrote(w, registerProceeding, facetArgs(held, forum, { kind, number: `M-${n}` }));
      made.push(held);
    }
    // A correction leaves the order as registered and the page reads the corrected facet.
    await wrote(w, correctProceeding, {
      ...facetArgs(made[0] as string, court, { number: "M-1a" }),
      reason: "Renumbered.",
    });
    type P = { readonly items: readonly ProceedingFacet[]; readonly next: string | null };
    const all = await looked<unknown, P, string>(w, proceedings, { forum: null, kind: null, after: null, limit: 200 });
    assert.deepEqual(
      all.items.map((one) => one.number),
      ["M-1a", "M-2", "M-3", "M-4"],
    );
    assert.equal(all.next, null);
    const first = await looked<unknown, P, string>(w, proceedings, { forum: court, kind: null, after: null, limit: 2 });
    assert.deepEqual([first.items.map((one) => one.proceeding), first.next], [[made[0], made[2]], made[2]]);
    const rest = await looked<unknown, P, string>(w, proceedings, {
      forum: court,
      kind: null,
      after: first.next,
      limit: 2,
    });
    assert.deepEqual([rest.items.map((one) => one.proceeding), rest.next], [[made[3]], null]);
    const inquiries = await looked<unknown, P, string>(w, proceedings, {
      forum: null,
      kind: "harbour_inquiry",
      after: null,
      limit: 10,
    });
    assert.deepEqual(
      inquiries.items.map((one) => one.proceeding),
      [made[1], made[3]],
    );
    refusedWith(
      await act(w, proceedings, { forum: null, kind: null, after: "ENT-2026-9999", limit: 2 }),
      "position_malformed",
    );
    for (const limit of [0, 201, 1.5])
      refusedWith(await act(w, proceedings, { forum: null, kind: null, after: null, limit }), "arguments_malformed");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a caption is refused where its document is not in use or does not hold it, and a place not told is said to who sees it":
    async (s) => {
      const w = await world(s);
      const forum = await entity(w, "institution", "Marlow County Court");
      const held = await entity(w, "proceeding", "Harbour Trust v. Port Ellery");
      const caption = page(captured(w, true), 0);
      const registered = await citedOver(w, () => act(w, registerProceeding, facetArgs(held, forum, { caption })));
      const reason = "The number was misread.";
      const corrected = await citedOver(w, () =>
        act(w, correctProceeding, { ...facetArgs(held, forum, { caption }), reason }),
      );
      for (const { refused, written } of [registered, corrected]) {
        assert.deepEqual(refused, refusedOver(caption.document));
        assert.deepEqual(written.written.placeUndetermined, [{ ...caption, ...UNCHECKED }]);
      }
      const seen = (ctx: typeof w.ctx.ann) => {
        const facet = value(proceedingOf(w.judgments, ctx, held));
        return [facet.caption, facet.placeUndetermined];
      };
      assert.deepEqual(seen(w.ctx.ann), [caption, [{ ...caption, ...UNCHECKED }]]);
      assert.deepEqual(seen(w.ctx.bo), [null, []]);
      const again = { ...facetArgs(held, forum, { caption }), reason };
      assert.deepEqual((await wrote(w, correctProceeding, again)).placeUndetermined, []);
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a correction's blank or overlong reason is refused before the record is asked of its caption": async (s) => {
    const w = await world(s);
    const { proceeding: held, forum } = await proceeding(w);
    const caption = page(captured(w), 0);
    w.passages.holds = false;
    for (const reason of [" ", "x".repeat(2001)])
      refusedWith(
        await act(w, correctProceeding, { ...facetArgs(held, forum, { caption }), reason }),
        "text_malformed",
      );
    refusedWith(
      await act(w, correctProceeding, { ...facetArgs(held, forum, { caption }), reason: "Misread." }),
      "passage_outside_document",
    );
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a facet registered before a caption's place was kept is read on after it, and corrected": async (s) => {
    // The table as its first step made it.
    const first = value(
      declareTable({
        name: "proceeding_facet",
        mode: "append-only",
        key: ["proceeding", "version"],
        purge: "clear",
        exportClass: "exported",
        bundleColumn: null,
        migrations: [
          {
            step: 1,
            statements: (t) => [
              sql`CREATE TABLE ${t} (proceeding TEXT NOT NULL, version INTEGER NOT NULL, forum TEXT NOT NULL, number TEXT NOT NULL, kind TEXT NOT NULL, description TEXT NOT NULL, caption TEXT, reason TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, PRIMARY KEY (proceeding, version))`,
              sql`CREATE INDEX ${t}_by_forum ON ${t} (forum)`,
            ],
          },
        ],
      }),
    );
    const clock = { now: () => Date.UTC(2026, 11, 1) };
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const store = value(openStore(s.storage, value(parseStoreName("ellery-team")), clock, randomness));
    const own = value(bindPackage(store, { ...JUDGMENTS_PACKAGE, tables: [first] }));
    const [held, forum] = ["ENT-2026-0001", "ENT-2026-0002"];
    const row = {
      proceeding: held,
      version: 1,
      forum,
      number: "MC-2026-114",
      kind: "commitment_suit",
      description: "Suit on the harbour dredging commitment",
      caption: JSON.stringify(page("DOC-2026-0001", 0)),
      reason: null,
      author: "ann",
      made_at: "2026-12-01T00:00:00.000Z",
    };
    const attribution = { producedBy: { component: JUDGMENTS_PACKAGE.name, version: "0.0.9" }, actor: actor("ann") };
    value(transact(own, attribution, (tx) => append(tx, first, row)));
    // The same store under this release, its entities and document made with the ids the row names.
    const w = await world(s);
    assert.equal(await entity(w, "proceeding", "Harbour Trust v. Port Ellery"), held);
    assert.equal(await entity(w, "institution", "Marlow County Court"), forum);
    const caption = page(captured(w), 0);
    const facet = value(proceedingOf(w.judgments, w.ctx.ann, held as never));
    assert.deepEqual([facet.number, facet.caption, facet.placeUndetermined], ["MC-2026-114", caption, []]);
    w.passages.holds = null;
    const again = { ...facetArgs(held, forum, { caption }), reason: "The caption was read again." };
    assert.deepEqual((await wrote(w, correctProceeding, again)).placeUndetermined, [{ ...caption, ...UNCHECKED }]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a caption goes from every version of its facet once its document is expunged, with the number and the description read there, and the proceedings stand in their order":
    async (s) => {
      const w = await world(s);
      const doc = captured(w, true);
      const { proceeding: held, forum } = await proceeding(w);
      const later = await entity(w, "proceeding", "Port Ellery v. Harbour Trust");
      await wrote(w, registerProceeding, facetArgs(later, forum));
      w.passages.holds = null;
      const read = { number: "Sealed 7", description: "The harbour pilot's sealed suit" };
      for (const at of [6, 7])
        await wrote(w, correctProceeding, facetArgs(held, forum, { ...read, caption: page(doc, at) }));
      const first = await entity(w, "proceeding", "In re the dredging");
      await wrote(w, registerProceeding, facetArgs(first, forum, { ...read, caption: page(doc, 8) }));
      await wrote(w, registerProceeding, facetArgs(await entity(w, "proceeding", "In re the quay"), forum));
      const listed = async (ctx = w.ctx.ann) =>
        value(await act(w, proceedings, { forum: null, kind: null, after: null, limit: 10 }, ctx)).items;
      const rows = () => {
        const [table] = s.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%proceeding_facet'");
        return [...s.storage.sql.exec(`SELECT * FROM "${table?.name}" ORDER BY proceeding, version`)];
      };
      const kept = () =>
        rows().map(({ version, forum, reason, author, made_at }) => [version, forum, reason, author, made_at]);
      const bos = await listed(w.ctx.bo);
      await expunged(w, doc);
      const [before, versions] = [await listed(), kept()];
      // canon:tnxf4b — The removal of cited material is never silent
      const told = [{ went: "document", document: doc, on: new Date(w.clock.now()).toISOString().slice(0, 10) }];
      assert.deepEqual(
        before.map(({ removed }) => removed),
        bos.map(({ proceeding }) => ([held, first].includes(proceeding) ? told : [])),
      );
      assert.ok(JSON.stringify(rows()).includes("page 7"));
      await w.fireOnce();
      for (const text of [doc, "page 7", "page 8", "page 9", "not_held", ...Object.values(read)])
        assert.ok(!JSON.stringify(rows()).includes(text), text);
      const gone = { number: "", description: "", label: "Marlow County Court" };
      assert.deepEqual(
        await listed(),
        before.map((one) => (one.number === read.number ? { ...one, ...gone } : one)),
      );
      assert.deepEqual(await listed(w.ctx.bo), bos, "who could not see the document is told nothing");
      assert.deepEqual(kept(), versions, "who recorded each version, what and why");
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:tnxf4b — The removal of cited material is never silent
  "what a facet read in a file that gave way is hidden at once and goes once no hold keeps it, whoever may see the letter is told so, and what was read in the copy stays":
    async (s) => {
      const w = await world(s);
      const [letter, other] = [captured(w, true), captured(w)];
      const [confidence, unlawful] = [captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      await expunged(w, unlawful);
      const { proceeding: held, forum } = await proceeding(w);
      const caption = page(letter, 6);
      // The description is what a member had stated with no caption; the number is the letter's.
      const { description } = value(proceedingOf(w.judgments, w.ctx.ann, held));
      const read = { number: "Sealed 7", description, caption };
      await wrote(w, correctProceeding, facetArgs(held, forum, read));
      const facet = (ctx = w.ctx.ann) => {
        const { number, description, label, caption, removed } = value(proceedingOf(w.judgments, ctx, held));
        return [number, description, label, caption, removed.map((one) => [one.document, one.on])];
      };
      const resting = () => proceedingsResting(w.judgments)([letter]);
      const kept = () => {
        const [table] = s.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%proceeding_facet'");
        return [...s.storage.sql.exec(`SELECT number FROM "${table?.name}" ORDER BY version`)].map((one) => one.number);
      };
      const shown = [read.number, description, `Marlow County Court, Sealed 7, ${description}`, caption, []];
      const untold = ["", description, `Marlow County Court, ${description}`, null, []];
      assert.deepEqual([facet(), facet(w.ctx.bo), resting()], [shown, untold, [held]]);

      // It gives way while a hold stands in the team: hidden before anything is removed, and as long as that waits.
      w.holds.add(other);
      w.clock.advance(1000);
      await givesWay(w, letter, confidence);
      const day = new Date(w.clock.now()).toISOString().slice(0, 10);
      const hidden = [[...untold.slice(0, 4), [[letter, day]]], []];
      assert.deepEqual([facet(), resting()], hidden);
      assert.deepEqual(facet(w.ctx.bo), untold, "nothing changes for who may not see the letter");
      await w.fireOnce();
      assert.deepEqual([facet(), resting(), kept()], [...hidden, ["MC-2026-114", "Sealed 7"]]);

      // Read again in the copy, which gives way in its turn while the act waits: what is written was judged by the last.
      w.clock.advance(1000);
      let asked = 0;
      const again = async () => {
        asked += 1;
        w.clock.advance(1000);
        await givesWay(w, letter, confidence);
        w.clock.advance(1000);
        w.meanwhile.run = async () => void (asked += 1);
      };
      w.meanwhile.run = again;
      await wrote(w, correctProceeding, facetArgs(held, forum, read));
      assert.equal(asked, 2, "the record is asked again of the file that stands");
      assert.deepEqual([facet(), resting()], [shown, [held]]);

      // Once the hold has ended, what was read in the old files goes and the rest stays.
      w.holds.clear();
      w.clock.advance(86_400_000);
      await w.fireOnce();
      assert.deepEqual([facet(), kept()], [shown, ["MC-2026-114", "", "Sealed 7"]]);
      assert.deepEqual(judgmentsExpungedUnderHold(w.judgments, null, 10).expunged, []);

      // An act that no hold stops takes it though one stands, and tells so.
      w.holds.add(letter);
      await givesWay(w, letter, unlawful);
      await w.fireOnce();
      const later = new Date(w.clock.now()).toISOString().slice(0, 10);
      const gone = [...untold.slice(0, 4), [[letter, later]]];
      assert.deepEqual([facet(), facet(w.ctx.bo), kept()], [gone, untold, ["MC-2026-114", "", ""]]);
      // Read in the copy in the very millisecond in which it took the file's place, it is of the copy.
      await wrote(w, correctProceeding, facetArgs(held, forum, read));
      assert.deepEqual(facet(), shown);
      assert.deepEqual(
        judgmentsExpungedUnderHold(w.judgments, null, 10).expunged.map(({ over, ground, by, hold }) => [
          ...[over, ground, by, hold],
        ]),
        [null, letter].map((over) => [over, "unlawful_to_hold", "ann", "in_place"]),
      );
    },
});
