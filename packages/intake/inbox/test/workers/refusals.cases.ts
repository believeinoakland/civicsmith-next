// What each act refuses, and to whom, and that a refused act writes nothing.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { Nature, Op } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as contract from "../../contract.ts";
import { type CallerName, id, kept, refusedWith, SECRET, STATED, TIPS, type World, world } from "./support.ts";

type AnyOp = Op<unknown, JsonValue, string, Nature>;
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;

/** Every op a member's session alone reaches, with arguments that would be taken but for who asks. */
async function acts(w: World) {
  const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
  const looks: readonly (readonly [unknown, unknown])[] = [
    [contract.inbox, { kind: null, status: null, order: "received", descending: false, after: null, limit: 9 }],
    [contract.inboxItem, { item: receipt }],
    [contract.knocksTurnedAway, {}],
    [contract.gatekeeper, {}],
    [contract.setGatekeeper, { on: true }],
  ];
  const acting: readonly (readonly [unknown, unknown])[] = [
    [contract.pullItem, { item: receipt, stated: STATED, reason: "x" }],
    [contract.discardItems, { items: [receipt], reason: "x" }],
    [contract.returnItem, { item: receipt, reason: "x" }],
    [contract.expungeItem, { item: receipt, ground: UNLAWFUL, reason: "x" }],
  ];
  return { looks, acting, receipt };
}
const ask = (w: World, who: CallerName, [op, args]: readonly [unknown, unknown]) => w.ask(who, op as AnyOp, args);

export const Cases = casesObject({
  // canon:y34vs4 — Only an authenticated member's act writes record state
  "every op is a member's own session's: no machine, no member away, none who has left, and none who may not act":
    async (state, env) => {
      const w = await world(state, env);
      const { looks, acting } = await acts(w);
      const before = kept(w);
      for (const each of [...looks, ...acting]) {
        const { name, nature } = (each[0] as AnyOp).description;
        for (const who of ["scheduler", "operator"] as const) refusedWith(await ask(w, who, each), "class_refused");
        refusedWith(await ask(w, "run", each), nature === "look" ? "class_refused" : "assistant_fenced");
        refusedWith(await ask(w, "away", each), "session_required");
        const stranger = await w.atDoor(String(name), each[1]);
        refusedWith(stranger, "class_refused");
      }
      w.here.gone.add("bo");
      for (const each of [...looks, ...acting]) refusedWith(await ask(w, "bo", each), "not_a_session");
      w.here.gone.delete("bo");
      w.here.idle.add("bo");
      for (const each of acting) refusedWith(await ask(w, "bo", each), "capability_missing");
      assert.equal(kept(w), before);
    },

  // canon:m3nb22 — A count is a disclosure
  "what is not held and what the caller may not see are refused alike, by every op that names one": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
    await w.pulled("ann", receipt, [TIPS]);
    for (const item of ["INBX-none", receipt])
      for (const [op, args] of [
        [contract.inboxItem, { item }],
        [contract.pullItem, { item, stated: STATED, reason: "x" }],
        [contract.returnItem, { item, reason: "x" }],
        [contract.expungeItem, { item, ground: UNLAWFUL, reason: "x" }],
      ] as const)
        refusedWith(await ask(w, "cy", [op, args]), "item_unknown");
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5jebps — The member reads the inbox and moves the material into the record, or discards it, with a reason
  "an act with no reason, or an expunging on a ground that names too little, is refused": async (state, env) => {
    const w = await world(state, env);
    const { acting, receipt } = await acts(w);
    const before = kept(w);
    for (const [op, args] of acting)
      for (const reason of ["", " \n", "r".repeat(2001)])
        refusedWith(await ask(w, "ann", [op, { ...(args as object), reason }]), "words_malformed");
    for (const [ground, code] of [
      [{ ground: "court_order", order: " " }, "ground_incomplete"],
      [{ ground: "lawful_demand", demandKind: "records_act_order", demand: "" }, "ground_incomplete"],
      [{ ground: "lawful_demand", demandKind: "", demand: "no. 7" }, "ground_incomplete"],
      [{ ground: "lawful_demand", demandKind: "a_polite_letter", demand: "no. 7" }, "demand_kind_unlisted"],
    ] as const)
      refusedWith(await w.ask("ann", contract.expungeItem, { item: receipt, ground, reason: "x" }), code);
    assert.equal(kept(w), before);
  },

  "arguments of another type are refused at the door by every op, and nothing is written": async (state, env) => {
    const w = await world(state, env);
    const { looks, acting } = await acts(w);
    const before = kept(w);
    for (const [op, args] of [...looks, ...acting]) {
      const name = String((op as AnyOp).description.name);
      const bad = [null, "text", { ...(args as object), more: 1 }];
      const [first] = Object.keys(args as object);
      if (first !== undefined) bad.push({ ...(args as object), [first]: 7 } as never);
      for (const one of bad)
        assert.deepEqual(
          [name, await w.atDoor(name, one, "192.0.2.1", "ann")],
          [name, { ok: false, code: "arguments_malformed" }],
        );
    }
    assert.equal(kept(w), before);
  },

  // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
  "the inbox does not start without a key of its own, nor twice, and names whose registration was refused": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    for (const secretKey of [undefined, null, 7, "", "thirty-one characters, no more."])
      refusedWith(contract.startInbox({ ...w.start, secretKey }), "secret_key_malformed");
    const again = contract.startInbox(w.start);
    assert.ok(!again.ok);
    assert.deepEqual([again.code, again.package], ["registration_refused", "@civicsmith/kernel-scheduler"]);
    assert.throws(() => contract.senderOf({} as never, id("SRC-none")));
    assert.throws(() => contract.boundOfKind({} as never, {} as never, null));
    assert.throws(() => contract.answersHeld({} as never, null));
  },
});
