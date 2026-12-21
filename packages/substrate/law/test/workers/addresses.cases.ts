// Following a provision across addresses: every key and portion it has been held under, through renumbering and
// recodification both ways, each with the relation that moved it.
import assert from "node:assert/strict";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type Norm, withdrawFact } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { ADDRESSES_MAX, type Address, type Addresses, addresses, addressesOf, relateLaw } from "../../contract.ts";
import { act, event, hiddenEvent, norm, portion, refusedWith, value, type World, world, wrote } from "./support.ts";

/** The addresses a read answers, asserting it was not cut at the bound. */
function listed<C extends string, D extends object>(outcome: Outcome<Addresses, C, D>): readonly Address[] {
  const read = value(outcome);
  assert.equal(read.truncated, false, "not cut at the bound");
  return read.addresses;
}

const keyOf = (n: Norm) => ("key" in n.instrument ? n.instrument.key : null);

/** A law at `P.E.B.L. § <n>`, holding a portion at `<n>(a)`. */
async function provision(w: World, n: number, over: Record<string, unknown> = {}): Promise<Norm> {
  const held = await norm(w, { citation: `P.E.B.L. § ${n}`, ...over });
  await portion(w, held, `${n}(a)`);
  return held;
}

/** Relates one provision's portion to another's by the role given, effective as given, as the context given. */
async function relate(
  w: World,
  role: string,
  from: Norm,
  to: Norm,
  effective: unknown,
  ctx = w.ctx.ann,
): Promise<string> {
  const path = (n: Norm) => `${n.citation.replace(/\D/g, "")}(a)`;
  const text = from.held.state === "text" ? from.held.text[0] : undefined;
  const written = await act(
    w,
    relateLaw,
    {
      role,
      from: { norm: from.id, path: path(from) },
      to: { norm: to.id, path: path(to) },
      cites: text,
      effective,
      reason: "The enacting bylaw says so.",
    },
    ctx,
  );
  return value(written).written.id;
}

export const Cases = casesObject({
  // canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
  // canon:m2e783 — A notice that cited law changed follows the provision across addresses
  "every key and portion a provision was held under, following renumbering and recodification both ways": async (s) => {
    const w = await world(s);
    const p = [await provision(w, 100), await provision(w, 101), await provision(w, 102), await provision(w, 103)];
    const [p0, p1, p2, p3] = p as [Norm, Norm, Norm, Norm];
    const renumbered = await relate(w, "renumbers", p1, p0, { date: "2011-01-01" });
    const recodified = await relate(w, "recodifies", p1, p2, { date: "2012-01-01" });
    await relate(w, "amends", p3, p0, { date: "2013-01-01" });
    const read = listed(await act(w, addressesOf, { norm: p0.id, path: "100(a)" }, w.ctx.bo));
    assert.deepEqual(
      read.map((a) => [a.norm, a.instrument, a.path, a.movedBy?.id ?? null, a.movedBy?.effective ?? null]),
      [
        [p0.id, keyOf(p0), "100(a)", null, null],
        [p1.id, keyOf(p1), "101(a)", renumbered, { date: "2011-01-01" }],
        [p2.id, keyOf(p2), "102(a)", recodified, { date: "2012-01-01" }],
      ],
      "an amendment is not an address",
    );
    assert.notEqual(keyOf(p0), null);
    assert.deepEqual(
      listed(await act(w, addressesOf, { norm: p2.id, path: "102(a)" })).map((a) => a.norm),
      [p2.id, p1.id, p0.id],
      "from the other end, the same provision",
    );
    assert.deepEqual(
      listed(await act(w, addressesOf, { norm: p0.id, path: null })).map((a) => a.norm),
      [p0.id, p1.id, p2.id],
      "asked as the whole norm",
    );
    assert.deepEqual(
      listed(addresses(w.law, w.ctx.bo, p0.id, "100(a)" as never)).map((a) => a.norm),
      [p0.id, p1.id, p2.id],
      "the handle's read answers the same",
    );
  },

  // canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
  "an address moved at an enactment event carries the event; a withdrawn move is not followed": async (s) => {
    const w = await world(s);
    const [p0, p1, p2] = [await provision(w, 100), await provision(w, 101), await provision(w, 102)];
    const at = await event(w, "2020-01-01");
    await relate(w, "renumbers", p1, p0, { event: at.id });
    const gone = await relate(w, "recodifies", p2, p0, { date: "2021-01-01" });
    await wrote(w, withdrawFact, { fact: gone, reason: "Not a recodification." });
    const read = listed(await act(w, addressesOf, { norm: p0.id, path: "100(a)" }));
    assert.deepEqual(
      read.map((a) => [a.norm, a.movedBy?.effective ?? null]),
      [
        [p0.id, null],
        [p1.id, { event: at.id }],
      ],
    );
  },

  // canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
  "a move resting on an event the viewer may not see is not followed for that viewer": async (s) => {
    const w = await world(s);
    const [p0, p1] = [await provision(w, 100), await provision(w, 101)];
    const hidden = await hiddenEvent(w, "2020-01-01");
    await relate(w, "recodifies", p1, p0, { event: hidden.id });
    assert.deepEqual(
      listed(await act(w, addressesOf, { norm: p0.id, path: "100(a)" }, w.ctx.ann)).map((a) => a.norm),
      [p0.id, p1.id],
    );
    assert.deepEqual(
      listed(await act(w, addressesOf, { norm: p0.id, path: "100(a)" }, w.ctx.bo)).map((a) => a.norm),
      [p0.id],
    );
  },

  // canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
  "a move recorded on an earlier version of the instrument is followed from a later one": async (s) => {
    const w = await world(s);
    const [p0, p1] = [await provision(w, 100), await provision(w, 101)];
    await relate(w, "renumbers", p1, p0, { date: "2011-01-01" });
    const later = await provision(w, 100, { supersedes: p0.id });
    assert.equal(keyOf(later), keyOf(p0));
    assert.deepEqual(
      listed(await act(w, addressesOf, { norm: later.id, path: "100(a)" })).map((a) => [a.norm, a.instrument]),
      [
        [later.id, keyOf(later)],
        [p1.id, keyOf(p1)],
      ],
      "the earlier version is the same address, and is not listed again",
    );
  },

  // canon:psn3md — Recodification is followed across addresses, and a provision answers every key and portion it was held under
  "a chain longer than eight moves, and a cycle, are followed to their end": async (s) => {
    const w = await world(s);
    const p: Norm[] = [];
    for (let i = 0; i < 11; i++) p.push(await provision(w, 100 + i));
    for (let i = 0; i < 10; i++)
      await relate(w, "renumbers", p[i + 1] as Norm, p[i] as Norm, { date: `20${10 + i}-01-01` });
    await relate(w, "renumbers", p[0] as Norm, p[10] as Norm, { date: "2030-01-01" });
    const read = listed(await act(w, addressesOf, { norm: (p[0] as Norm).id, path: "100(a)" }));
    assert.equal(read.length, 11);
    assert.deepEqual(new Set(read.map((a) => a.norm)), new Set(p.map((n) => n.id)));
  },

  // canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
  "the walk stops at the bound and says so; up to the bound it is whole": async (s) => {
    const w = await world(s);
    const p: Norm[] = [];
    for (let i = 0; i <= ADDRESSES_MAX; i++) p.push(await provision(w, 100 + i));
    let last = "";
    for (let i = 0; i < ADDRESSES_MAX; i++)
      last = await relate(w, "renumbers", p[i + 1] as Norm, p[i] as Norm, { date: "2011-01-01" });
    const first = (p[0] as Norm).id;
    const cut = value(await act(w, addressesOf, { norm: first, path: "100(a)" }));
    assert.deepEqual(
      [cut.truncated, cut.addresses.map((a) => a.norm)],
      [true, p.slice(0, ADDRESSES_MAX).map((n) => n.id)],
      "the nearest addresses first, and the cut stated",
    );
    await wrote(w, withdrawFact, { fact: last, reason: "Not a renumbering." });
    assert.equal(listed(await act(w, addressesOf, { norm: first, path: "100(a)" })).length, ADDRESSES_MAX);
  },

  "an unknown norm, an unknown portion and a path not of its type are refused": async (s) => {
    const w = await world(s);
    const p0 = await provision(w, 100);
    refusedWith(await act(w, addressesOf, { norm: "STD-2026-9999", path: null }), "norm_unknown");
    refusedWith(await act(w, addressesOf, { norm: p0.id, path: "9" }), "portion_unknown");
    refusedWith(await act(w, addressesOf, { norm: p0.id, path: "" }), "arguments_malformed");
    refusedWith(await act(w, addressesOf, { norm: p0.id }), "arguments_malformed");
    refusedWith(
      await act(w, addressesOf, { norm: p0.id, path: null, hasOwnProperty: "x" }),
      "arguments_malformed",
      "a key an object inherits is not an argument",
    );
    refusedWith(addresses(w.law, w.ctx.ann, "STD-2026-9999" as never, null), "norm_unknown");
    refusedWith(addresses(w.law, w.ctx.ann, p0.id, "9" as never), "portion_unknown");
  },
});
