// A draft checked, and the case of it prepared: what an owner is shown, what refuses them, and that a stop or a second
// act leaves the case held before as it was.
import assert from "node:assert/strict";
import { setDraftAside } from "@civicsmith/slice-case-drafts";
import { chooseCredit } from "@civicsmith/slice-case-evidence";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS } from "@civicsmith/world";
import * as C from "../../contract.ts";
import { check, prepare, readBack, ready, write } from "./support.ts";
import { slotsOf, world } from "./world.ts";

const said = { project: TIPS, opens: "closed", noUndeclaredTie: true } as const;

export const Cases = casesObject({
  // canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
  // canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
  // canon:cs1yvh — A draft is bound to its case only by the publisher's named act
  "a case that passes every check is held, with its text and what it pins, and is listed to the project alone": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { question, draft } = await ready(w);
    const first = await check(w, draft);
    assert.deepEqual([first.ready, first.foreseen, first.faults, first.wants], [true, true, [], []]);
    assert.deepEqual([first.stands, first.replaces], [{ as: "new_case" }, null]);
    assert.equal((await check(w, draft)).over, first.over);
    assert.deepEqual((await w.done("ann", C.preparedCases, { project: TIPS, after: null, limit: 5 })).items, []);

    const made = await w.done("ann", C.prepareCase, { ...said, draft, over: first.over as string });
    assert.deepEqual([made.state, made.by, made.unseen, made.draftMoved], [{ is: "held" }, "ann", false, false]);
    assert.equal(made.as.edition, 1);
    assert.deepEqual(
      made.findings.map(({ finding, role }) => [finding, role]),
      [[question, "relied_on"]],
    );
    await w.pass(SECOND);
    const read = await readBack(w, made.preparation);
    assert.match(read.text ?? "", new RegExp(made.as.case));
    assert.deepEqual([read.state, read.documents?.length], [{ is: "held" }, 1]);
    // Whoever only joined reads the text and none of what an owner is shown before signing.
    const joined = await readBack(w, made.preparation, "bo");
    assert.deepEqual([joined.text, joined.notices, joined.documents], [read.text, null, null]);
    for (const who of ["cy", "dee"] as const) {
      const named = { project: TIPS, preparation: made.preparation };
      assert.equal(await w.refused(who, C.readPrepared, named), "preparation_unknown");
      const all = { project: TIPS, after: null, limit: 5 };
      assert.equal(await w.refused(who, C.preparedCases, all), "project_unknown");
      assert.equal(await w.refused(who, C.checkCase, { project: TIPS, draft, opens: "closed" }), "draft_unknown");
    }
    assert.equal(await w.refused("bo", C.checkCase, { project: TIPS, draft, opens: "closed" }), "not_an_owner");
  },

  // canon:343836 — A write over a stale base is never silently applied
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  "an owner prepares what they were shown and nothing else, and a refusal records nothing": async (state, env) => {
    const w = world(state, env);
    const { draft } = await ready(w);
    const { over } = await check(w, draft);
    const act = { ...said, draft, over: over as string };
    assert.equal(await w.refused("ann", C.prepareCase, { ...act, noUndeclaredTie: false }), "ties_unattested");
    assert.equal(await w.refused("ann", C.prepareCase, { ...act, opens: "public" }), "check_moved");
    assert.equal(await w.refused("bo", C.prepareCase, act), "not_an_owner");
    // A level chosen anew, though it is the same one, is another act than the one the case was shown over.
    const on = { project: TIPS, draft, for: "publishing" } as const;
    await w.done("ann", chooseCredit, { on, credit: { level: "team" }, reason: "It is still the team's." });
    await w.pass(SECOND);
    assert.equal(await w.refused("ann", C.prepareCase, act), "check_moved");
    await write(w, draft, { title: null });
    const unready = await check(w, draft);
    assert.equal(unready.ready, false);
    assert.equal(await w.refused("ann", C.prepareCase, { ...act, over: unready.over as string }), "case_not_ready");
    assert.deepEqual((await w.done("ann", C.preparedCases, { project: TIPS, after: null, limit: 5 })).items, []);
    await w.done("ann", setDraftAside, { project: TIPS, draft } as never);
    assert.equal(await w.refused("ann", C.prepareCase, act), "draft_aside");
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:dcw5xt — An id carries no count and is never issued again
  "one act sent twice prepares one case; preparing again voids it, under the same case and another check": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { draft } = await ready(w);
    const { over } = await check(w, draft);
    const act = { ...said, draft, over: over as string };
    const twice = await Promise.all([w.ask("ann", C.prepareCase, act), w.ask("ann", C.prepareCase, act)]);
    assert.deepEqual(twice.map((one) => (one.ok ? "held" : one.code)).sort(), ["check_moved", "held"]);
    const list = () => w.done("ann", C.preparedCases, { project: TIPS, after: null, limit: 5 });
    const [first, ...none] = (await list()).items;
    assert.deepEqual([first?.state, none], [{ is: "held" }, []]);
    await w.pass(SECOND);
    assert.equal(await w.refused("ann", C.prepareCase, act), "check_moved");

    assert.equal((await check(w, draft)).replaces, first?.preparation);
    const second = await prepare(w, draft);
    assert.notEqual(second.preparation, first?.preparation);
    assert.deepEqual(second.as, first?.as);
    const { items, next } = await w.done("ann", C.preparedCases, { project: TIPS, after: null, limit: 1 });
    assert.deepEqual(
      items.map(({ state: stands }) => stands),
      [{ is: "held" }],
    );
    const rest = await w.done("ann", C.preparedCases, { project: TIPS, after: next, limit: 5 });
    assert.deepEqual(
      rest.items.map(({ state: stands }) => stands),
      [{ is: "void", why: ["replaced"], findings: [] }],
    );
    assert.equal((await readBack(w, String(first?.preparation))).text, null);
    const past = { project: TIPS, after: "0".repeat(28), limit: 5 };
    assert.equal(await w.refused("ann", C.preparedCases, past), "position_malformed");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  "a preparation that something stopped after the owner's word leaves no case, and the next goes on from its ids":
    async (state, env) => {
      const w = world(state, env);
      const { draft } = await ready(w);
      const { over } = await check(w, draft);
      const act = { ...said, draft, over: over as string };
      // What `slice/action-dates` gives moves while the case is prepared: it can't be recorded over what was shown.
      const slots = slotsOf(w);
      const read = Object.getOwnPropertyDescriptor(slots, "outward");
      let asked = 0;
      Object.defineProperty(slots, "outward", {
        configurable: true,
        get: () => {
          asked += 1;
          if (asked === 2) slots.moved.outward += 1;
          return read?.value;
        },
      });
      const stopped = await w.ask("ann", C.prepareCase, act);
      assert.equal(stopped.ok ? "held" : stopped.code, "check_moved");
      Object.defineProperty(slots, "outward", { ...read });
      assert.deepEqual((await w.done("ann", C.preparedCases, { project: TIPS, after: null, limit: 5 })).items, []);
      await w.pass(SECOND);
      assert.deepEqual((await prepare(w, draft)).state, { is: "held" });
    },
});
