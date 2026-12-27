// The contract's own record: its kinds, recording it, correcting its kind, and reading it with its parties.
import assert from "node:assert/strict";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { focusOf, promote } from "@civicsmith/kernel-record";
import { append, declareTable, read, run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CONTRACT_KINDS,
  CONTRACTS_PACKAGE,
  type ContractRecord,
  holdTerms,
  readContract,
  recordContract,
  setKind,
} from "../../contract.ts";
import { CONTRACT_TYPE } from "../../src/declare.ts";
import { UNSTATED } from "../../src/period.ts";
import { CONTRACT, SUBCONTRACT, VERSION } from "../../src/tables.ts";
import {
  act,
  actor,
  bound,
  captured,
  contract,
  contractDocument,
  entity,
  refusedWith,
  value,
  type World,
  whole,
  world,
} from "./support.ts";

const unstated = { valid: { from: null, to: null }, basis: [] };

export const Cases = casesObject({
  // canon:x5bmt4 — Franchises, grants, memoranda of understanding and settlement agreements are contracts
  // canon:r0sppm — A debt instrument is a contract; its authorization stays a norm
  "the kinds are the closed six, the debt instrument among them, and each is recorded": async (s) => {
    const w = await world(s);
    assert.deepEqual(CONTRACT_KINDS, [
      "franchise",
      "grant",
      "memorandum_of_understanding",
      "settlement_agreement",
      "debt_instrument",
      "other_contract",
    ]);
    for (const kind of CONTRACT_KINDS) {
      const made = await contract(w, kind);
      assert.equal(value(await act(w, readContract, { contract: made })).kind, kind);
    }
  },

  // canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  "a contract's record is keyed by its entity, with no terms and its period not stated, and needs no party": async (
    s,
  ) => {
    const w = await world(s);
    const made = await entity(w);
    const answer = value(await act(w, recordContract, { contract: made, kind: "grant", reason: "It is so." }));
    const expected: ContractRecord = {
      contract: made,
      kind: "grant",
      terms: null,
      period: {
        start: { stated: false },
        end: { stated: false },
        longestExtension: { stated: false },
        term: unstated,
        extended: unstated,
      } as unknown as ContractRecord["period"],
      grade: { scale: "capture", letter: null },
    };
    assert.deepEqual(answer.written, expected);
    assert.deepEqual([answer.by, answer.at], ["ann", "2026-12-21T09:30:00.250Z"]);
    assert.deepEqual(value(await act(w, readContract, { contract: made })), {
      ...expected,
      parties: { parties: "unread", refused: null },
      joinsRemoved: [],
    });
    assert.deepEqual(value(focusOf(w.record, "CTR-2026-0001" as Id<string>)), []);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "contracts indexed before the unpublished column read on after it, keyed or with no terms": async (s) => {
    // The index as its first step made it, before an instrument could read unpublished at source.
    const first = value(
      declareTable({
        name: "contract",
        mode: "mutable",
        key: [],
        purge: "clear",
        exportClass: "exported",
        bundleColumn: null,
        migrations: [
          {
            step: 1,
            statements: (t) => [
              sql`CREATE TABLE ${t} (entity TEXT PRIMARY KEY, bundle TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, instrument TEXT UNIQUE)`,
              sql`CREATE INDEX ${t}_by_kind ON ${t} (kind, entity)`,
            ],
          },
        ],
      }),
    );
    const b = bound(s, [first, VERSION, SUBCONTRACT]);
    const before = { ...b, ctx: await b.admit() } as unknown as World;
    const [keyed, bare] = [await entity(before), await entity(before)];
    const doc = captured(before);
    const KEY = "/eli/xx-port-ellery/port-ellery/contract/2025-031";
    const text = [whole(doc)];
    /** Writes a contract's record and its step-1 index row as contracts then did, with version 1 when keyed. */
    const early = (made: string, kind: string, instrument: string | null) =>
      value(
        transact(
          before.own,
          { producedBy: { component: CONTRACTS_PACKAGE.name, version: "test" }, actor: actor("ann") },
          (tx) => {
            const versions = instrument === null ? [] : [{ version: 1, text, amendedBy: null, clauses: [] }];
            const held = { contract: made, kind, instrument, period: UNSTATED };
            const promoted = promote(before.record, tx, before.ctx.ann, {
              target: { create: CONTRACT_TYPE, year: 2026, slug: null },
              writer: { writer: "authored" },
              files: [
                { held: "inline", path: "bundle.md", text: contractDocument(), sha256: null },
                { held: "inline", path: "contract.json", text: canonicalJson(held), sha256: null },
                ...versions.map((one) => ({
                  held: "inline" as const,
                  path: `terms/${one.version}.json`,
                  text: canonicalJson(one),
                  sha256: null,
                })),
              ],
              resolves: [],
            });
            if (!promoted.ok) return promoted;
            const { bundle, at } = promoted.value;
            value(
              run(
                tx,
                sql`INSERT INTO ${first} (entity, bundle, kind, instrument) VALUES (${made}, ${bundle}, ${kind}, ${instrument})`,
              ),
            );
            for (const one of versions)
              value(append(tx, VERSION, { entity: made, version: one.version, author: "ann", made_at: at }));
            return { ok: true as const, value: null };
          },
        ),
      );
    early(keyed, "franchise", KEY);
    early(bare, "grant", null);
    // The same store opened under this release: step 2 adds the column, every earlier row reading 0.
    const w = await world(s);
    assert.deepEqual(value(read(w.own, sql`SELECT entity, instrument, unpublished FROM ${CONTRACT} ORDER BY entity`)), [
      { entity: keyed, instrument: KEY, unpublished: 0 },
      { entity: bare, instrument: null, unpublished: 0 },
    ]);
    const read1 = value(await act(w, readContract, { contract: keyed }));
    assert.deepEqual(
      [read1.kind, read1.terms?.instrument, read1.terms?.versions.map((one) => [one.version, one.text])],
      ["franchise", KEY, [[1, text]]],
    );
    assert.equal(value(await act(w, readContract, { contract: bare })).terms, null);
    refusedWith(
      await act(w, holdTerms, {
        contract: await contract(w),
        citation: "Port Ellery Contract No. 2025-031",
        text,
        amendedBy: null,
        follows: null,
      }),
      "instrument_held",
      "the key indexed before still names its contract",
    );
    const held = value(
      await act(w, holdTerms, {
        contract: bare,
        citation: "the Ellery Water Board agreement for the Harbour Road main",
        text,
        amendedBy: null,
        follows: null,
      }),
    ).written;
    assert.deepEqual(held, { instrument: { key: "unpublished_at_source", contract: bare }, version: 1 });
  },

  // canon:ytmtxf — The whole id is the identity; its legible parts are hints
  "a record's bundle id carries the year it was made, read from the clock, never from the entity's id": async (s) => {
    const w = await world(s);
    const made = await entity(w);
    w.clock.advance(365 * 24 * 60 * 60 * 1000);
    value(await act(w, recordContract, { contract: made, kind: "grant", reason: "It is so." }));
    const rows = read(w.own, sql`SELECT bundle FROM ${CONTRACT} WHERE entity = ${made}`);
    assert.ok(rows.ok);
    assert.match(made, /^ENT-2026-/);
    assert.match(String(rows.value[0]?.bundle), /^CTR-2027-/);
  },

  "recording refuses arguments not of their type, an entity that is no contract, a kind outside the list, and a second record":
    async (s) => {
      const w = await world(s);
      const made = await entity(w);
      refusedWith(await act(w, recordContract, { contract: made, reason: "It is so." }), "arguments_malformed");
      refusedWith(
        await act(w, recordContract, { contract: made, kind: 4, reason: "It is so." }),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, recordContract, { contract: made, kind: "grant", x: 1, reason: "It is so." }),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, recordContract, { contract: "ENT-2026-9999", kind: "grant", reason: "It is so." }),
        "not_a_contract",
      );
      refusedWith(
        await act(w, recordContract, { contract: "not an id", kind: "grant", reason: "It is so." }),
        "not_a_contract",
      );
      const fund = await entity(w, "fund", "A fund");
      refusedWith(
        await act(w, recordContract, { contract: fund, kind: "grant", reason: "It is so." }),
        "not_a_contract",
      );
      refusedWith(
        await act(w, recordContract, { contract: made, kind: "purchase_order", reason: "It is so." }),
        "kind_unknown",
      );
      refusedWith(await act(w, readContract, { contract: made }), "record_absent", "nothing was written");
      value(await act(w, recordContract, { contract: made, kind: "grant", reason: "It is so." }));
      refusedWith(
        await act(w, recordContract, { contract: made, kind: "franchise", reason: "It is so." }),
        "record_held",
      );
      assert.equal(value(await act(w, readContract, { contract: made })).kind, "grant");
    },

  "the kind is corrected as the caller's act, and a correction is refused without a record or with a kind outside the list":
    async (s) => {
      const w = await world(s);
      const made = await contract(w, "franchise");
      const answer = value(await act(w, setKind, { contract: made, kind: "settlement_agreement" }));
      assert.equal(answer.written.kind, "settlement_agreement");
      assert.equal(answer.by, "ann");
      assert.equal(value(await act(w, readContract, { contract: made })).kind, "settlement_agreement");
      refusedWith(await act(w, setKind, { contract: made, kind: "lease" }), "kind_unknown");
      refusedWith(await act(w, setKind, { contract: made }), "arguments_malformed");
      refusedWith(
        await act(w, setKind, { contract: await entity(w, "person", "Pat"), kind: "grant" }),
        "not_a_contract",
      );
      refusedWith(await act(w, setKind, { contract: await entity(w), kind: "grant" }), "record_absent");
      // canon:p80hn5 — A fact from a public document follows that document's visibility
      const terms = { contract: made, citation: "Port Ellery Contract No. 2026-001", amendedBy: null, follows: null };
      value(await act(w, holdTerms, { ...terms, text: [whole(captured(w, true))] }));
      const told = async (ctx = w.ctx.ann) => {
        const { written } = value(await act(w, setKind, { contract: made, kind: "franchise" }, ctx));
        return [written.terms?.versions[0]?.text.length, written.grade.letter];
      };
      assert.deepEqual(
        [await told(), await told(w.ctx.bo)],
        [
          [1, "C"],
          [0, null],
        ],
        "Bo is told of no part of the text he may not see",
      );
    },

  "reads are refused an entity that is no contract, or a contract with no record": async (s) => {
    const w = await world(s);
    refusedWith(await act(w, readContract, {}), "arguments_malformed");
    refusedWith(await act(w, readContract, { contract: await entity(w, "body", "Council") }), "not_a_contract");
    refusedWith(await act(w, readContract, { contract: await entity(w) }), "record_absent");
  },

  // canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
  "the assistant reads a contract but never records or corrects one": async (s) => {
    const w = await world(s);
    const made = await contract(w);
    refusedWith(
      await act(w, recordContract, { contract: await entity(w), kind: "grant", reason: "It is so." }, w.ctx.assistant),
      "assistant_fenced",
    );
    refusedWith(await act(w, setKind, { contract: made, kind: "grant" }, w.ctx.assistant), "assistant_fenced");
    assert.equal(value(await act(w, readContract, { contract: made }, w.ctx.assistant)).kind, "franchise");
  },
});
