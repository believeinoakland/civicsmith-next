// The facts a member records of whom a norm binds: adoptions, impositions and benchmark declarations, and their
// withdrawal.
import assert from "node:assert/strict";
import { declareNorm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareBenchmark, recordAdoption, recordImposition, withdrawBinding } from "../../contract.ts";
import {
  act,
  attestedEvent,
  captured,
  declaration,
  entity,
  event,
  norm,
  PROJECT_A,
  page,
  portion,
  refusedTelling,
  refusedWith,
  toldPart,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
  // canon:nxfm3b — An adoption cites the passage of the adopting act that states it, and the adopting body is that act's issuer
  "an adoption by a held norm takes its body from the act's issuer; by an event, from the body named": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const actDoc = captured(w);
    const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} }, doc);
    const resolution = await norm(w, { issuer: { entity: board } }, actDoc);
    const adopted = await wrote(w, recordAdoption, {
      takes: { whole: true },
      norm: code.id,
      body: null,
      act: { norm: resolution.id },
      cites: whole(actDoc),
      from: { date: "2025-01-01" },
      detail: { edition: "2024" },
      reason: "The board adopted it by resolution.",
    });
    assert.equal(adopted.body, board);
    assert.deepEqual(adopted.act, { norm: resolution.id });
    assert.deepEqual(adopted.from, { date: "2025-01-01" });
    assert.deepEqual(adopted.detail, { edition: "2024" });
    const vote = await attestedEvent(w, actDoc, "2025-02-01", "vote", [board]);
    const byEvent = await wrote(w, recordAdoption, {
      takes: { whole: true },
      norm: code.id,
      body: board,
      act: { event: vote.id },
      cites: whole(actDoc),
      from: { event: vote.id },
      detail: null,
      reason: "Adopted at the February meeting.",
    });
    assert.deepEqual(byEvent.act, { event: vote.id });
  },

  "an adoption is refused on each of its grounds": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const actDoc = captured(w);
    const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} }, doc);
    const named = await norm(w, {}, actDoc);
    const resolution = await norm(w, { issuer: { entity: board } }, actDoc);
    const undated = await event(w, null, "vote");
    const base = {
      takes: { whole: true },
      norm: code.id,
      body: null,
      act: { norm: resolution.id },
      cites: whole(actDoc),
      from: { date: "2025-01-01" },
      detail: null,
      reason: "Adopted.",
    };
    const cases: [Record<string, unknown>, string][] = [
      [{ act: { contract: "x" } }, "arguments_malformed"],
      [{ from: "2025" }, "arguments_malformed"],
      [{ from: { date: "2025-13-01" } }, "date_malformed"],
      [{ reason: "" }, "text_malformed"],
      [{ norm: "STD-2026-9999" }, "norm_unknown"],
      [{ from: { event: "EVT-2026-9999" } }, "event_unknown"],
      [{ act: { norm: "STD-2026-9999" } }, "adopting_act_refused"],
      [{ cites: whole(doc) }, "adopting_act_refused"],
      [{ act: { norm: named.id } }, "entity_unknown"],
      [{ body: "ENT-2026-9999" }, "adopting_act_refused"],
      [{ act: { event: undated.id }, body: board }, "adopting_act_refused"],
      [{ act: { event: undated.id } }, "adopting_act_refused"],
    ];
    for (const [over, code0] of cases)
      refusedWith(await act(w, recordAdoption, { ...base, ...over }), code0, JSON.stringify(over));
    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    refusedTelling(await act(w, recordAdoption, { ...base, detail: { bad: true } }), "detail_refused", [
      { name: "reason", code: "mode_unknown", owner: "@civicsmith/substrate-standards" },
    ]);
    const dated = await attestedEvent(w, actDoc, "2025-02-01", "vote");
    refusedWith(await act(w, recordAdoption, { ...base, act: { event: dated.id } }), "arguments_malformed");
    // canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
    // An event whose attestations cite no document holding the passage is not the act that states it.
    const told = await event(w, "2025-02-01", "vote");
    refusedWith(
      await act(w, recordAdoption, { ...base, act: { event: told.id }, body: board }),
      "adopting_act_refused",
    );
    refusedWith(
      await act(w, recordAdoption, { ...base, act: { event: dated.id }, body: board, cites: whole(doc) }),
      "adopting_act_refused",
    );
    value(await act(w, recordAdoption, { ...base, act: { event: dated.id }, body: board }));
    refusedWith(
      await act(w, recordAdoption, { ...base, act: { event: dated.id }, body: "ENT-2026-9999" }),
      "entity_unknown",
    );
    refusedWith(await act(w, recordAdoption, base, w.ctx.sessionless), "not_a_member");
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    refusedWith(await act(w, recordAdoption, { ...base, cites: whole(hidden) }, w.ctx.bo), "passage_unknown");
  },

  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  "a held law imposes a norm on a body, citing its own passage; a policy or a law with no text imposes nothing": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const lawDoc = captured(w);
    const imposed = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} }, doc);
    const law = await norm(w, { kind: "statute", citation: "Harbour Act s. 4" }, lawDoc);
    await portion(w, law, "4");
    const args = {
      takes: { whole: true },
      norm: imposed.id,
      body: board,
      by: { norm: law.id, path: "4" },
      cites: whole(lawDoc),
      reason: "The Act requires the board to follow it.",
    };
    const held = await wrote(w, recordImposition, args);
    assert.deepEqual(held.by, { norm: law.id, path: "4" });
    assert.equal(held.author, "ann");
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, lawDoc);
    refusedWith(await act(w, recordImposition, { ...args, by: { norm: policy.id, path: null } }), "not_an_imposer");
    const cited = await wrote(
      w,
      declareNorm,
      declaration([], { kind: "statute", held: { state: "cited", citedBy: whole(doc) } }),
    );
    refusedWith(await act(w, recordImposition, { ...args, by: { norm: cited.id, path: null } }), "not_an_imposer");
    refusedWith(await act(w, recordImposition, { ...args, by: { norm: law.id, path: "9" } }), "portion_unknown");
    refusedWith(await act(w, recordImposition, { ...args, body: "ENT-2026-9999" }), "entity_unknown");
    refusedWith(await act(w, recordImposition, { ...args, norm: "STD-2026-9999" }), "norm_unknown");
    refusedTelling(await act(w, recordImposition, { ...args, cites: whole(doc) }), "portion_not_in_text", [
      toldPart("within", "whole_text"),
    ]);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    refusedWith(await act(w, recordImposition, { ...args, cites: whole(hidden) }, w.ctx.bo), "passage_unknown");
    refusedWith(await act(w, recordImposition, { ...args, by: law.id }), "arguments_malformed");
    refusedWith(await act(w, recordImposition, { ...args, reason: "" }), "text_malformed");
    refusedWith(await act(w, recordImposition, args, w.ctx.sessionless), "not_a_member");
  },

  // canon:0fxjfx — A member may declare a comparison a benchmark, and a declaration never makes a norm bind
  "a member declares a norm a benchmark for a body": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const n = await norm(w);
    const held = await wrote(w, declareBenchmark, { norm: n.id, body: board, reason: "Compared against it." });
    assert.equal(held.body, board);
    refusedWith(await act(w, declareBenchmark, { norm: n.id, body: "ENT-2026-9999", reason: "x" }), "entity_unknown");
    refusedWith(await act(w, declareBenchmark, { norm: "STD-2026-9999", body: board, reason: "x" }), "norm_unknown");
    refusedWith(await act(w, declareBenchmark, { norm: n.id, body: board, reason: "" }), "text_malformed");
    refusedWith(
      await act(w, declareBenchmark, { norm: n.id, body: board, reason: "x" }, w.ctx.sessionless),
      "not_a_member",
    );
    refusedWith(await act(w, declareBenchmark, { norm: n.id, body: board }), "arguments_malformed");
  },

  // canon:fgppdq — A portion's passage must be part of the norm's held text
  "an imposition cites its portion's words, never another provision's": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const law = await wrote(w, declareNorm, declaration([page(doc, 0), page(doc, 1)], { kind: "statute" }));
    await portion(w, law, "1");
    const imposed = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} });
    const imposition = {
      takes: { whole: true },
      norm: imposed.id,
      body: board,
      by: { norm: law.id, path: "1" },
      reason: "The Act requires the board to follow it.",
    };
    refusedTelling(await act(w, recordImposition, { ...imposition, cites: page(doc, 1) }), "portion_not_in_text", [
      toldPart("within", "portion_passage"),
    ]);
    assert.equal((await wrote(w, recordImposition, { ...imposition, cites: page(doc, 0) })).by.path, "1");
    assert.equal(
      (await wrote(w, recordImposition, { ...imposition, by: { norm: law.id, path: null }, cites: page(doc, 1) })).by
        .path,
      null,
    );
  },

  "a withdrawal is refused for a fact unknown or unseen, a blank reason, and a caller not a member": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
    const benchmark = await wrote(w, declareBenchmark, { norm: n.id, body: board, reason: "Compared." });
    refusedWith(await act(w, withdrawBinding, { fact: "NBF-nothing", reason: "x" }), "fact_unknown");
    refusedWith(await act(w, withdrawBinding, { fact: benchmark.id, reason: "" }), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(
      await act(w, withdrawBinding, { fact: benchmark.id, reason: "https://db.example.com/?q=jane doe" }),
      "text_malformed",
    );
    refusedWith(await act(w, withdrawBinding, { fact: benchmark.id, reason: "x" }, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, withdrawBinding, { fact: benchmark.id }), "arguments_malformed");
  },
});
