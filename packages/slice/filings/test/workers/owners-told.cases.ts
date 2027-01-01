// What the owners of a project are told of a letter that is approved and not sent, of which they know more than it says: to
// each by their own sight, until it is sent or written anew; and to nobody else, not even that there is anything.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import { linkCure } from "@civicsmith/slice-breach-effects";
import { declareNorm, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, value, type Who, type World } from "@civicsmith/world";
import { arrivedAt, bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { stateInCase } from "@civicsmith/world/stated-cases";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { canceled } from "@civicsmith/world-determinations/cases";
import { FILINGS_PACKAGE } from "../../contract.ts";
import { carrying, statementsOpened } from "./cited.ts";
import { approve, prepare, revise, send } from "./saying.ts";
import { opened, world } from "./world.ts";

const LETTER = "We write about the contract. {{statement}} Please answer us.";
/** What a member's feed has of letters: each by its kind, its code and the rules it names, whom it is with last. */
const fed = async (w: World, who: Who) =>
  (await w.items(who, FILINGS_PACKAGE)).map(({ kind, summary, instances, addressed }) => [
    String(kind.name),
    summary.code,
    instances.map(({ id }) => id),
    typeof addressed === "string" ? addressed : addressed.map(({ to }) => to),
  ]);
const OWN_TURN = ["approved_unsent", "approved_unsent", [], ["member"]];
const owners = (code: string, norm: string) => ["approved_told_otherwise", code, [norm], ["member"]];

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "an owner who sees that a breach was put right has a To-do on the approved letter that states it, until it is sent or written anew, and nobody else learns of one":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      await statementsOpened(w, one, one.determination);
      stateInCase(w, one);
      const action = await opened(w, one.office, carrying(one, "not_followed"));
      const { text } = await prepare(w, action, LETTER, { who: "bo" });
      const { document, piece } = await canceled(w, { on: "2026-08-04", by: one.office });
      const gave = { arrived: arrivedAt(w, document as never), giver: "no_one", reason: "It lay there." };
      await w.done("ann", recordGiver, { document, ...gave } as never);
      await limit(w, document, [DUES]);
      const breach = { breach: one.determination, norm: one.norm, portion: null };
      await w.done("ann", linkCure, { ...breach, cure: { undone: piece }, why: null });
      assert.deepEqual([await fed(w, "ann"), await fed(w, "bo")], [[], []], "no approval stands yet");

      await approve(w, text, "bo");
      const told = [owners("approved_rule_put_right", one.norm)];
      assert.deepEqual(await fed(w, "ann"), told);
      assert.ok(!JSON.stringify(await w.items("ann", FILINGS_PACKAGE)).includes(document));
      assert.deepEqual(await fed(w, "bo"), [OWN_TURN], "its writer has their own reminder, as it was");
      const project = w.here.projects.get(TIPS) ?? assert.fail("the project is there");
      project.owners.add("bo");
      assert.deepEqual(await fed(w, "bo"), [OWN_TURN], "an owner who doesn't see the paper");
      const dues = w.here.projects.get(DUES) ?? assert.fail("the other project is there");
      dues.joined.add("bo");
      assert.deepEqual(await fed(w, "bo"), [OWN_TURN, ...told], "a second owner who sees it");
      const mine = async (who: Who) => (await w.items(who, FILINGS_PACKAGE)).at(-1)?.id;
      assert.notEqual(await mine("ann"), await mine("bo"), "each has one of their own, which no other ends");
      dues.joined.delete("bo");
      project.joined.add("ann");
      project.owners.delete("ann");
      assert.deepEqual(await fed(w, "ann"), [], "who sees it and is no owner");
      project.owners.add("ann");

      await revise(w, text, `${LETTER} Thank you.`, { who: "bo" });
      assert.deepEqual(await fed(w, "ann"), [], "a newer version that nobody approved");
      const { approval } = await approve(w, text, "bo");
      assert.deepEqual(await fed(w, "ann"), told);
      await send(w, text, 2, (await bring(w, approval.file?.words ?? "")).document, "bo");
      assert.deepEqual([await fed(w, "ann"), await fed(w, "bo")], [[], []]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an owner who sees that a rule in an approved letter had ended by then is told so by a code of its own": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w, { outcome: "compliant" });
    await statementsOpened(w, one, one.determination);
    const action = await opened(w, one.office, carrying(one, "followed"));
    const { text } = await prepare(w, action, LETTER, { who: "bo" });
    await approve(w, text, "bo");
    assert.deepEqual(await fed(w, "ann"), []);

    const { document } = await bring(w, "Order 1: what was the rule is repealed.", { limitedTo: [DUES] });
    const cites = { document, extent: paragraph(0) };
    const bound = (on: string) => ({
      ...{ stated: true, cites, date: { value: on, precision: "day", zone: "America/Halifax" } },
    });
    const { id: by } = await w.done("ann", declareNorm, {
      ...{ citation: "Order 1", kind: "policy", issuer: { name: "The Selectboard" } },
      ...{ held: { state: "text", text: [cites] }, basis: null, supersedes: null },
      copy: { declared: "official", saysOfItself: [], currentThrough: null },
      period: { start: bound("2026-04-01"), end: bound("2027-12-31") },
      ...{ reason: "It says so.", inquiry: null, detail: null, restrictedTo: [DUES] },
    } as never);
    const relation = {
      ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: by, path: null }, to: { norm: one.norm, path: null } },
      ...{ effective: { date: "2026-04-01" }, cites, detail: null, reason: "It says so.", proposal: null },
    };
    value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Parameters<typeof writeRelation>[2]));
    await w.settle();
    assert.deepEqual(await fed(w, "ann"), [owners("approved_rule_otherwise", one.norm)]);
    assert.deepEqual(await fed(w, "bo"), [OWN_TURN]);
  },
});
