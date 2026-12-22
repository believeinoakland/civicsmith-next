// Looks handed over a moment after an act in another scope: once only, by the same rules, read in the order they were
// made.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { carryLook, expungeWords, type LookedBy, type LookGiven, looksUnder, readLook } from "../../contract.ts";
import {
  absent,
  ask,
  byRun,
  byScheduler,
  capture,
  id,
  idsOf,
  instant,
  logged,
  MINUTE,
  OPENED,
  present,
  refusedWith,
  STEPS,
  show,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const STEP = { kind: "step", act: id("STP-1") } as const;

const carry = (w: World, message: string, look: LookGiven, by: LookedBy = byScheduler(w)) =>
  carryLook(w.looks, w.ctx.scheduler, STEPS, message, by, look);

const underStep = (w: World) => value(looksUnder(w.looks, w.ctx.scheduler, STEP, null, 50)).items;

export const Cases = casesObject({
  // canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
  "a look handed over again under its message records nothing more and is answered as at first": async (s) => {
    const w = await world(s);
    show(w, "step STP-1", "scheduler");
    const look = absent(w, { authority: STEP });
    const first = value(carry(w, "m-1", look));
    w.clock.advance(MINUTE);
    assert.deepEqual(value(carry(w, "m-1", look)), first);
    assert.equal(underStep(w).length, 1);
    value(carry(w, "m-2", look));
    assert.equal(underStep(w).length, 2, "another message is another look");
    const held = capture(w, "minutes");
    value(carry(w, "m-3", present(w, held, { authority: STEP })));
    const again = present(w, held, { authority: STEP, change: "unchanged" });
    const counted = value(carry(w, "m-4", again));
    assert.equal(counted.logged, "counted");
    w.clock.advance(MINUTE);
    assert.deepEqual(value(carry(w, "m-4", again)), counted);
    assert.equal(underStep(w).at(-1)?.revisits, 1);
  },

  "another look, or another looker, under a message already taken is refused": async (s) => {
    const w = await world(s);
    const look = absent(w, { authority: STEP, subject: { kind: "described", words: "the towing contract" } });
    value(carry(w, "m-1", look));
    refusedWith(carry(w, "m-1", { ...look, state: "looked_indeterminate" }), "message_reused");
    refusedWith(carry(w, "m-1", { ...look, subject: { kind: "described", words: "the lease" } }), "message_reused");
    refusedWith(carry(w, "m-1", look, { by: w.ctx.ann.caller, class: "interface", run: null }), "message_reused");
    value(
      carryLook(w.looks, w.ctx.scheduler, { ...STEPS, name: w.ctx.ann.caller as never }, "m-1", byScheduler(w), look),
    );
  },

  "a described look handed over again after its words were expunged is still answered as at first": async (s) => {
    const w = await world(s);
    show(w, "step STP-1", "ann", "scheduler");
    const look = absent(w, { authority: STEP, subject: { kind: "described", words: "the towing contract" } });
    const first = value(carry(w, "m-1", look));
    assert.ok(first.logged === "row");
    value(await ask(w, "ann", expungeWords, { item: { look: first.look }, ground: { ground: "unlawful_to_hold" } }));
    assert.deepEqual(value(carry(w, "m-1", look)), first);
    assert.deepEqual(value(readLook(w.looks, w.ctx.ann, first.look)).subject, { kind: "described", words: null });
  },

  "a blank or long message id is refused, and so is a look by the log's own rules, which leaves its message free":
    async (s) => {
      const w = await world(s);
      show(w, "run RUN-1", "scheduler");
      for (const message of ["", "  ", "m".repeat(201)]) refusedWith(carry(w, message, absent(w)), "message_malformed");
      value(carry(w, "m".repeat(200), absent(w)));
      refusedWith(carry(w, "m-1", absent(w, { governed: true })), "governed_definite");
      refusedWith(carry(w, "m-1", absent(w), byRun(w)), "run_owed");
      const RUN = { kind: "run", act: id("RUN-1") } as const;
      refusedWith(carry(w, "m-1", absent(w, { authority: RUN }), byRun(w, "RUN-2")), "run_owed");
      refusedWith(
        carry(w, "m-1", absent(w, { authority: RUN }), { by: w.ctx.ann.caller, class: "interface", run: id("RUN-1") }),
        "run_not_theirs",
      );
      const made = value(carry(w, "m-1", absent(w, { authority: RUN }), byRun(w)));
      assert.ok(made.logged === "row");
      const look = value(readLook(w.looks, w.ctx.scheduler, made.look));
      assert.deepEqual([look.by, look.class], ["ai-1", "assistant"]);
    },

  "looks are read in the order they were made, whenever they were handed over": async (s) => {
    const w = await world(s);
    show(w, "step STP-1", "scheduler");
    w.clock.advance(10 * MINUTE);
    const at = (minutes: number) => instant(OPENED + minutes * MINUTE);
    const late = logged(w, absent(w, { authority: STEP, at: at(5) }));
    const early = value(carry(w, "m-1", absent(w, { authority: STEP, at: at(1) })));
    assert.deepEqual(idsOf(underStep(w)), [early.logged === "row" ? early.look : "", late]);
  },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a capture's home is kept as the call that hands the look over sees it, and read afresh where it sees none": async (
    s,
  ) => {
    const w = await world(s);
    show(w, "step STP-1", "scheduler", "ann", "bo");
    const held = capture(w, "a memo", TIPS);
    const look = present(w, held, { authority: STEP });
    const [seen, unseen] = [w.ctx.scheduler, w.ctx.bo].map((ctx, at) => {
      const made = value(carryLook(w.looks, ctx, STEPS, `m-${at}`, byScheduler(w), look));
      return made.logged === "row" ? made.look : assert.fail("counted");
    });
    for (const made of [seen, unseen]) {
      assert.ok(made !== undefined);
      assert.equal(readLook(w.looks, w.ctx.ann, made).ok, true);
      refusedWith(readLook(w.looks, w.ctx.bo, made), "look_unknown");
    }
  },
});
