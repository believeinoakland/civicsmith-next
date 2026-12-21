// The contract's own record: its kinds, recording it, correcting its kind, and reading it with its parties.
import assert from "node:assert/strict";
import { read, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { CONTRACT_KINDS, type ContractRecord, readContract, recordContract, setKind } from "../../contract.ts";
import { CONTRACT } from "../../src/tables.ts";
import { act, contract, entity, refusedWith, value, world } from "./support.ts";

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
  "a contract's record is keyed by its entity, with no terms and its period not stated, and needs no party": async (
    s,
  ) => {
    const w = await world(s);
    const made = await entity(w);
    const answer = value(await act(w, recordContract, { contract: made, kind: "grant" }));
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
    };
    assert.deepEqual(answer.written, expected);
    assert.deepEqual([answer.by, answer.at], ["ann", "2026-12-21T09:30:00.250Z"]);
    assert.deepEqual(value(await act(w, readContract, { contract: made })), {
      ...expected,
      parties: { parties: "unread", refused: null },
    });
  },

  // canon:ytmtxf — The whole id is the identity; its legible parts are hints
  "a record's bundle id carries the year it was made, read from the clock, never from the entity's id": async (s) => {
    const w = await world(s);
    const made = await entity(w);
    w.clock.advance(365 * 24 * 60 * 60 * 1000);
    value(await act(w, recordContract, { contract: made, kind: "grant" }));
    const rows = read(w.own, sql`SELECT bundle FROM ${CONTRACT} WHERE entity = ${made}`);
    assert.ok(rows.ok);
    assert.match(made, /^ENT-2026-/);
    assert.match(String(rows.value[0]?.bundle), /^CTR-2027-/);
  },

  "recording refuses arguments not of their type, an entity that is no contract, a kind outside the list, and a second record":
    async (s) => {
      const w = await world(s);
      const made = await entity(w);
      refusedWith(await act(w, recordContract, { contract: made }), "arguments_malformed");
      refusedWith(await act(w, recordContract, { contract: made, kind: 4 }), "arguments_malformed");
      refusedWith(await act(w, recordContract, { contract: made, kind: "grant", x: 1 }), "arguments_malformed");
      refusedWith(await act(w, recordContract, { contract: "ENT-2026-9999", kind: "grant" }), "not_a_contract");
      refusedWith(await act(w, recordContract, { contract: "not an id", kind: "grant" }), "not_a_contract");
      const fund = await entity(w, "fund", "A fund");
      refusedWith(await act(w, recordContract, { contract: fund, kind: "grant" }), "not_a_contract");
      refusedWith(await act(w, recordContract, { contract: made, kind: "purchase_order" }), "kind_unknown");
      refusedWith(await act(w, readContract, { contract: made }), "record_absent", "nothing was written");
      value(await act(w, recordContract, { contract: made, kind: "grant" }));
      refusedWith(await act(w, recordContract, { contract: made, kind: "franchise" }), "record_held");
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
      await act(w, recordContract, { contract: await entity(w), kind: "grant" }, w.ctx.assistant),
      "assistant_fenced",
    );
    refusedWith(await act(w, setKind, { contract: made, kind: "grant" }, w.ctx.assistant), "assistant_fenced");
    assert.equal(value(await act(w, readContract, { contract: made }, w.ctx.assistant)).kind, "franchise");
  },
});
