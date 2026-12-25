// Expunging a line, by whom and on what ground, and what the packages above are told of one since expunged.
import assert from "node:assert/strict";
import { purge } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareTie, expunge, type Line, lineSeenBy, linesOf, readLine } from "../../contract.ts";
import {
  act,
  document,
  entity,
  hiddenEvent,
  line,
  looked,
  onPage,
  refusedWith,
  TEAM,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

type Page<T> = { readonly items: readonly T[]; readonly next: string | null };

const post = async (w: World, fields: Record<string, unknown> = {}) => {
  const [pat, office] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Town Clerk")];
  return { pat, office, id: await line(w, pat, office, fields) };
};

export const Cases = casesObject({
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "expunging a line leaves nothing to read; a ground must be complete": async (s) => {
    const w = await world(s);
    const { pat, id } = await post(w);
    refusedWith(
      await act(w, expunge, { item: { line: id }, ground: { ground: "court_order", order: "" } }),
      "ground_incomplete",
    );
    refusedWith(
      await act(w, expunge, { item: { line: id }, ground: { ground: "confidential" } }, w.ctx.sessionless),
      "not_a_member",
    );
    refusedWith(
      await act(w, expunge, { item: { line: "LIN-none" }, ground: { ground: "confidential" } }),
      "line_unknown",
    );
    for (const item of [{ thing: 1 }, { claim: "IDC-none" }])
      refusedWith(await act(w, expunge, { item, ground: { ground: "confidential" } }), "arguments_malformed");
    const demand = (demandKind: string, named = "No. 5") =>
      ({ ground: "lawful_demand", demandKind, demand: named }) as const;
    refusedWith(await act(w, expunge, { item: { line: id }, ground: demand("takedown") }), "demand_kind_unlisted");
    refusedWith(await act(w, expunge, { item: { line: id }, ground: demand("takedown", "") }), "ground_incomplete");
    await wrote(w, expunge, { item: { line: id }, ground: demand("records_subpoena") });
    refusedWith(await act(w, readLine, { line: id }), "line_unknown");
    const of = { entity: pat, kinds: null, direction: "both", withdrawn: true, after: null, limit: 10 };
    assert.deepEqual((await looked<unknown, Page<Line>, string>(w, linesOf, of)).items, []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "while any hold stands, or it cannot be told, no line is expunged as confidential, and under an order it is": async (
    s,
  ) => {
    const standing = { now: true as boolean | null };
    const w = await world(s, { holds: async () => standing.now });
    const { id } = await post(w);
    const confidential = { item: { line: id }, ground: { ground: "confidential" } } as const;
    refusedWith(await act(w, expunge, confidential), "hold_in_place");
    standing.now = null;
    refusedWith(await act(w, expunge, confidential), "hold_unknown");
    standing.now = true;
    await wrote(w, expunge, { item: { line: id }, ground: { ground: "court_order", order: "Order 14" } });
    refusedWith(await act(w, readLine, { line: id }), "line_unknown");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "what a line was seen by is told alike once it is expunged, a purge since too, and of a declared tie nothing": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const event = await hiddenEvent(w, "appointment", "2020-01-01");
    const valid = { valid: { from: { event: event.id, edge: "start" }, to: null, precision: "day" } };
    const { office, id } = await post(w, { basis: { passage: onPage(doc) }, valid });
    const { line: tie } = await wrote(w, declareTie, {
      entity: office,
      kind: "holds",
      capacity: "employee",
      note: "I worked there.",
      attribution: "team",
    });
    const of = (one: string) => lineSeenBy(w.organisations, one as never);
    const seenBy = { documents: [doc], events: [event.id] };
    assert.deepEqual([of(id), of(tie), of("LIN-none")], [{ held: true, purged: false, ...seenBy }, null, null]);
    for (const one of [id, tie])
      await wrote(w, expunge, { item: { line: one }, ground: { ground: "unlawful_to_hold" } });
    assert.deepEqual([of(id), of(tie)], [{ held: false, purged: false, ...seenBy }, null]);
    value(await purge(w.database, TEAM, { form: "bundle", bundle: doc as never }));
    assert.deepEqual(of(id), { held: false, purged: true, documents: [], events: [event.id] });
  },
});
