// Removing words for good, with the copies packages above keep of them; and the slots that those packages fill.
import assert from "node:assert/strict";
import { askHold } from "@civicsmith/kernel-store";
import { ACTION_KEEPING_PACKAGE } from "@civicsmith/slice-action-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  actionKindReader,
  copiesEmptied,
  deedsOf,
  expungeActionWords,
  markReplyPressure,
  type ReasonedChange,
  registerLawCites,
  registerWordsCopied,
} from "../../contract.ts";
import { actionsOf, change, changeFor, code, joined, received, shown, started, words, world } from "./world.ts";

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the copies packages above keep are emptied by the acts that wrote the words, and the words go in their commit":
    async (state, env) => {
      const w = world(state, env);
      const actions = actionsOf(w);
      const emptied: unknown[] = [];
      let may = true;
      const empty: Parameters<typeof registerWordsCopied>[2] = async (ctx, acts, ground, reason) => {
        emptied.push([ctx.caller, acts, ground.ground, reason]);
        return may ? { ok: true, value: true } : { ok: false, code: "hold_in_place", items: [id("FILE-1")] };
      };
      value(registerWordsCopied(actions, "slice/filings", empty));
      assert.equal(code(registerWordsCopied(actions, "slice/filings", empty)), "slot_filled");

      const office = await entity(w, "office", "Harbour Master");
      const { action } = await started(w, office);
      value(await change(w, action, { set: "stake", stake: words("Ann's child swims there.") }));
      const act = (await shown(w, action)).stake?.act as string;
      // The office's own words are shown with no act, and a mark that was replaced not at all.
      const { document } = await bring(w, "The answer.");
      const decided = {
        outcome: "denied",
        officeSays: "The child has no right.",
        status: null,
        exemptions: null,
      } as const;
      const reply = await received(w, action, { held: { document }, decided: { ...decided, noneExists: false } });
      const mark = (note: string) => ({ entry: reply.entry, pressure: { kind: "other", note: words(note) } }) as const;
      await w.done("ann", markReplyPressure, mark("They name the child."));
      await w.done("ann", markReplyPressure, mark("They name a child."));
      const ofReply = value(deedsOf(actions, await w.as("ann"), action, null, 3)).map((one) => one.act);
      const asked = {
        ...{ action, acts: [act], entries: [reply.entry] },
        ...{ ground: { ground: "unlawful_to_hold" }, reason: "Nobody agreed to it." },
      } as unknown as Parameters<typeof copiesEmptied>[2];
      const ann = await w.as("ann");
      const elsewhere = await started(w, office);
      assert.equal(code(await copiesEmptied(actions, ann, { ...asked, action: elsewhere.action })), "nothing_there");
      assert.equal(code(await copiesEmptied(actions, await w.as("cy"), asked)), "nothing_there");
      assert.deepEqual(emptied, []);
      may = false;
      assert.deepEqual(await copiesEmptied(actions, ann, asked), {
        ...{ ok: false, code: "hold_in_place", items: ["FILE-1"] },
      });
      may = true;
      value(await copiesEmptied(actions, ann, asked));
      assert.deepEqual(emptied.at(-1), ["ann", [act, ...ofReply], "unlawful_to_hold", "Nobody agreed to it."]);

      const expunge = (
        then: { readonly ok: true; readonly value: true } | { readonly ok: false; readonly code: string },
      ) =>
        askHold(w.holds(ACTION_KEEPING_PACKAGE).store, { form: "bundle", bundle: action }, (hold) =>
          joined(w, ann, (tx) => {
            value(expungeActionWords(actions, tx, ann, asked, hold));
            return then;
          }),
        );
      assert.equal(code(await expunge({ ok: false, code: "clock_moved" })), "clock_moved");
      assert.equal((await shown(w, action)).stake?.words, "Ann's child swims there.");
      value(await expunge({ ok: true, value: true }));
      assert.equal((await shown(w, action)).stake?.words, null);
      // Stopped after that, the act is repeated: the copies are asked for by the same acts, though the words are gone.
      value(await copiesEmptied(actions, ann, asked));
      assert.deepEqual(emptied.at(-1), emptied.at(-2));
      assert.deepEqual(w.keeps(ACTION_KEEPING_PACKAGE, "child"), []);
    },
  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a law whose citation is gone stays by its key while the list is stated anew": async (state, env) => {
    const w = world(state, env);
    const actions = actionsOf(w);
    const { action } = await started(w, await entity(w, "office", "Harbour Master"));
    const cites = (text: string) => ({ level: "state", citation: words(text), norm: null }) as const;
    const list = (laws: Extract<ReasonedChange, { set: "laws" }>["laws"]) =>
      changeFor(w, action, { set: "laws", laws });
    value(await list([cites("Jane's Law, § 1")]));
    const [law] = (await shown(w, action)).laws;
    if (law === undefined) throw new TypeError("the law is not on the list");
    const ann = await w.as("ann");
    const asked = {
      ...{ action, acts: [law.citation.act], entries: [] },
      ...{ ground: { ground: "unlawful_to_hold" }, reason: "It names a child." },
    } as unknown as Parameters<typeof copiesEmptied>[2];
    value(
      await askHold(w.holds(ACTION_KEEPING_PACKAGE).store, { form: "bundle", bundle: action }, (hold) =>
        joined(w, ann, (tx) => expungeActionWords(actions, tx, ann, asked, hold)),
      ),
    );
    value(registerLawCites(actions, () => ["CLCK-1"] as never));
    assert.equal(code(await list([cites("Test Stat. § 2")])), "law_cited");
    value(await list([{ law: law.law }, cites("Test Stat. § 2")]));
    assert.deepEqual(
      (await shown(w, action)).laws.map(({ law: key, citation }) => [key === law.law, citation.words]),
      [
        [true, null],
        [false, "Test Stat. § 2"],
      ],
    );
    assert.equal(code(await list([{ law: "nowhere" }])), "action_moved");
  },
  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  "a law leaves the list once no date is told to cite it": async (state, env) => {
    const w = world(state, env);
    const actions = actionsOf(w);
    const { action } = await started(w, await entity(w, "office", "Harbour Master"));
    const law = { level: "state", citation: words("Test Stat. § 1.140"), norm: null } as const;
    value(await changeFor(w, action, { set: "laws", laws: [law] }));
    let dates: readonly string[] | null = null;
    value(registerLawCites(actions, () => dates as never));
    assert.equal(code(registerLawCites(actions, () => [])), "slot_filled");
    const none = () => changeFor(w, action, { set: "laws", laws: [] });
    assert.equal(code(await none()), "law_cited");
    dates = ["CLCK-1"];
    const cited = await none();
    assert.deepEqual(cited.ok ? null : [cited.code, cited.items], ["law_cited", ["CLCK-1"]]);
    dates = [];
    assert.equal(code(await none()), "done");
  },
  // canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
  "a guide is told every kind that a member can start": async (state, env) => {
    const w = world(state, env);
    const kinds = actionKindReader(actionsOf(w))();
    assert.deepEqual(
      ["records_request", "request_for_comment", "other", "bylaw_complaint"].map((kind) => kinds.includes(kind)),
      [true, true, true, true],
    );
  },
});
