import assert from "node:assert/strict";
import { newDraftId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, MINE, SCHEDULER, TIPS } from "@civicsmith/world";
import {
  answerStage,
  attachAction,
  beforeEscalating,
  changePursuit,
  declineToEscalate,
  ESCALATION_PACKAGE,
  type EscalationAct,
  type EscalationPage,
  endEscalation,
  escalationHistory,
  escalations,
  evaluateResponse,
  expungeFromEscalation,
  openEscalation,
  takeUpEscalation,
  whetherEscalated,
} from "../../contract.ts";
import { breach, change, changed, judgedAnew, open, WHY, wrote } from "./breaches.ts";
import { world } from "./world.ts";

const all = { project: null, determination: null, stage: null, state: null, after: null, limit: 20 };

export const Cases = casesObject({
  // canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
  // canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
  "a member opens an escalation, or says why the team opens none, only of a breach that stands and nobody pursues":
    async (state, env) => {
      const w = world(state, env);
      const one = await breach(w);
      const { determination } = one;
      const whether = async () => (await w.done("bo", whetherEscalated, { determination })).stands;
      const both = async (who: Parameters<typeof w.refused>[0], given: string, words = WHY) => {
        const asked = { determination: given, reason: words };
        const codes = [await w.refused(who, openEscalation, asked), await w.refused(who, declineToEscalate, asked)];
        assert.equal(codes[0], codes[1]);
        return codes[0];
      };
      assert.equal(await whether(), "neither");
      assert.equal(await both("ann", determination, wrote(" ")), "text_malformed");
      assert.equal(await both("ann", determination, wrote("x".repeat(2001))), "text_malformed");
      assert.equal(await both("ann", id("DETR-2026-aaaaaaaaaaaaaaaa")), "determination_unknown");
      // Whoever may not read the project is told as of one that names nothing.
      assert.equal(await both("dee", determination), "determination_unknown");

      const before = await w.done("ann", beforeEscalating, { determination });
      assert.deepEqual(before.refusedFor, []);
      assert.deepEqual([before.facts?.act.event, before.facts?.act.office], [one.event, one.office]);
      assert.deepEqual([before.facts?.norms.length, before.facts?.actions, before.facts?.withheld], [2, [], false]);
      await w.done("ann", declineToEscalate, { determination, reason: wrote("The budget comes first.") });
      assert.equal(await whether(), "declined");
      const { escalation } = await w.done("ann", openEscalation, { determination, reason: WHY });
      assert.deepEqual([escalation.why.words, escalation.why.drafted], [WHY.words, null]);
      assert.equal(await whether(), "escalated");
      assert.equal(await both("bo", determination), "already_escalated");
      const declines = await w.done("bo", whetherEscalated, { determination });
      assert.deepEqual(
        declines.declines.map(({ why }) => why.words),
        ["The budget comes first."],
      );
      // A reopening after a decline is the latest word again.
      const stopped = await changed(w, escalation, "stop");
      await w.done("bo", declineToEscalate, { determination, reason: WHY });
      assert.equal(await whether(), "declined");
      await changed(w, stopped, "reopen");
      assert.equal(await whether(), "escalated");

      const anew = await judgedAnew(w, one, { publish: "compliant" });
      assert.equal(await both("ann", determination), "determination_superseded");
      assert.equal(await both("ann", anew), "not_a_breach");
      const none = await w.done("ann", beforeEscalating, { determination: anew });
      assert.deepEqual([none.refusedFor, none.facts], [["not_a_breach", "already_escalated"], null]);
    },

  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  // canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
  "no reason is taken that has the mark of a machine's draft, whatever a member does to an escalation": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { determination } = await breach(w);
    const one = await open(w, determination);
    const reason = {
      words: "It broke two rules.",
      drafted: { draft: newDraftId(w.randomness), edited: true },
    } as never;
    const { escalation, seen } = one;
    const asked = { escalation, seen, reason };
    assert.deepEqual(
      [
        await w.refused("ann", openEscalation, { determination, reason }),
        await w.refused("ann", declineToEscalate, { determination, reason }),
        await w.refused("ann", changePursuit, { ...asked, change: "stop" }),
        await w.refused("ann", endEscalation, { ...asked, ending: "no_breach" }),
        await w.refused("ann", answerStage, { ...asked, answer: "advance", to: "notification" }),
        await w.refused("ann", evaluateResponse, { ...asked, found: "none", responses: [] }),
        await w.refused("ann", attachAction, { ...{ escalation, action: "x", purpose: null, norms: [] }, reason }),
      ],
      Array(7).fill("arguments_malformed"),
    );
  },

  // canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
  // canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "an escalation is told, whole or by pages, to whoever sees its project, and to nobody else": async (state, env) => {
    const w = world(state, env);
    const hidden = await breach(w, MINE);
    const kept = await open(w, hidden.determination);
    const one = await breach(w);
    const first = await open(w, one.determination);
    await w.done("bo", takeUpEscalation, { escalation: first.escalation });
    await w.done("bo", takeUpEscalation, { escalation: first.escalation });
    const last = await changed(w, await changed(w, first, "suspend"), "resume");
    assert.equal(last.with, "bo");
    // canon:e7erc9 — The plan never moves an escalation
    assert.deepEqual(
      last.reached.map(({ is }) => is),
      ["open", "documentation", "suspended", "open"],
    );
    assert.ok(last.reached.every(({ at }) => at === last.at));
    const mine = await w.done("ann", escalations, { ...all, limit: 1 });
    assert.deepEqual([mine.items[0]?.escalation, mine.next !== null], [first.escalation, true]);
    const rest = await w.done("ann", escalations, { ...all, limit: 1, after: mine.next });
    assert.deepEqual([rest.items[0]?.escalation, rest.next], [kept.escalation, null]);

    const theirs = await w.done("bo", escalations, { ...all, limit: 1 });
    assert.deepEqual([theirs.items.length, theirs.next], [1, null]);
    for (const by of [{ project: MINE }, { determination: hidden.determination }])
      assert.deepEqual(await w.done("bo", escalations, { ...all, ...by }), { items: [], next: null });
    const absent = { escalation: "ESCL-2026-aaaaaaaaaaaaaaaa" };
    const page = { after: null, limit: 20 };
    for (const { escalation } of [absent, kept]) {
      assert.equal(await w.refused("bo", escalationHistory, { escalation, ...page }), "escalation_unknown");
      assert.equal(await w.refused("bo", takeUpEscalation, { escalation }), "escalation_unknown");
      assert.equal(
        await w.refused("bo", changePursuit, change({ ...kept, ...{ escalation } } as never, "stop")),
        "escalation_unknown",
      );
    }
    assert.deepEqual((await w.done("ann", escalations, { ...all, project: TIPS, state: "suspended" })).items, []);

    const { escalation } = first;
    const acts: EscalationAct[] = [];
    for (let after: string | null = null; ; ) {
      const read: EscalationPage<EscalationAct> = await w.done("bo", escalationHistory, {
        escalation,
        after,
        limit: 1,
      });
      acts.push(...read.items);
      after = read.next;
      if (after === null) break;
    }
    assert.deepEqual(
      acts.map(({ did, by, why }) => [did, by, why?.words ?? null]),
      [
        ["resume", "ann", "So we resume it."],
        ["suspend", "ann", "So we suspend it."],
        ["taken_up", "bo", null],
        ["opened", "ann", WHY.words],
      ],
    );
    assert.equal(
      await w.refused("bo", escalationHistory, { escalation, after: "0".repeat(28), limit: 1 }),
      "position_malformed",
    );
    assert.equal(await w.refused(SCHEDULER, takeUpEscalation, { escalation }), "class_refused");
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a reason is removed for good, of an escalation or of a decline, and a litigation hold keeps it as its ground says":
    async (state, env) => {
      const w = world(state, env);
      const { determination } = await breach(w);
      const secret = "Heard from Rory at home.";
      const why = wrote(secret);
      const { declined } = await w.done("ann", declineToEscalate, { determination, reason: why });
      const { escalation: made } = await w.done("ann", openEscalation, { determination, reason: why });
      const acts = [declined.why.act, made.why.act];
      const asked = { acts, ground: { ground: "confidential" }, reason: "It names a child." } as const;
      const refused = (more: object) => w.refused("ann", expungeFromEscalation, { ...asked, ...more });
      assert.equal(await refused({ acts: ["escalation-none"] }), "nothing_there");
      assert.equal(await refused({ reason: "https://example.org/x says so" }), "text_malformed");
      assert.equal(await refused({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
      const demand = { ground: "lawful_demand", demandKind: "whim", demand: "7" };
      assert.equal(await refused({ ground: demand }), "demand_kind_unlisted");
      // A hold on the breach alone keeps both, since neither goes before every hold was asked.
      w.here.hold = determination;
      assert.equal(await refused({}), "hold_in_place");
      w.here.hold = null;
      assert.equal(await refused({}), "hold_unknown");
      assert.ok(w.keeps(ESCALATION_PACKAGE, secret).length > 0);
      w.here.hold = made.escalation;
      await w.done("ann", expungeFromEscalation, { ...asked, ground: { ground: "unlawful_to_hold" } });
      assert.deepEqual(w.keeps(ESCALATION_PACKAGE, secret), []);

      const history = async () =>
        (await w.done("ann", escalationHistory, { escalation: made.escalation, after: null, limit: 20 })).items;
      const [removed, opened] = await history();
      assert.deepEqual([removed?.did, removed?.why?.words, removed?.by], ["expunged", asked.reason, "ann"]);
      assert.deepEqual([opened?.did, opened?.why?.words, opened?.why?.gone], ["opened", null, "expunged"]);
      const { declines } = await w.done("ann", whetherEscalated, { determination });
      assert.equal(declines[0]?.why.gone, "expunged");
      // Done again after a stop, it passes over what is gone; and its own reason is no word to remove.
      await w.done("ann", expungeFromEscalation, { ...asked, ground: { ground: "unlawful_to_hold" } });
      assert.equal((await history()).length, 2);
      assert.equal(await refused({ acts: [removed?.act] }), "nothing_there");
      // Where all of one thing is gone, a hold placed on it since keeps back nothing of another.
      await changed(w, made, "stop");
      const act = (await history())[0]?.act ?? assert.fail();
      w.here.hold = determination;
      await w.done("ann", expungeFromEscalation, { ...asked, acts: [declined.why.act, act] });
      assert.deepEqual(w.keeps(ESCALATION_PACKAGE, "So we stop it."), []);
    },
});
