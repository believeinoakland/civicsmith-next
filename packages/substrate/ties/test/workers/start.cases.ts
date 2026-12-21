// Starting ties: its kinds and `links_to` registered under the names the kernel gave, a registration refused with the
// kernel and its code, its slots closed at the first call it serves, and the check that refuses a leg resting on a
// theme by name.
import assert from "node:assert/strict";
import { bindDimensionPackage, createDimensions } from "@civicsmith/kernel-dimension";
import { bindRecordPackage, createRecord, registerCheck } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  connectionKinds,
  declareTheme,
  linksTo,
  registerHypothesisTest,
  startTies,
  systemRules,
  TIES_PACKAGE,
} from "../../contract.ts";
import { act, capture, promoteCapture, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  "its nine kinds and links_to are registered under their own names": async (state) => {
    const w = await world(state);
    const kinds = connectionKinds(w.ties);
    assert.deepEqual(Object.keys(kinds).sort(), [
      "asserted_referential",
      "asserted_temporal",
      "file_member",
      "mentioned_together",
      "shared_identifier",
      "source_link",
      "step_source",
      "theme_hunch",
      "theme_member",
    ]);
    for (const [kind, name] of Object.entries(kinds)) assert.equal(name, kind);
    assert.equal(linksTo(w.ties), "links_to");
    assert.deepEqual(TIES_PACKAGE.scope, "meaning");
  },

  "a registration refused names the kernel that refused it and that kernel's code": async (state) => {
    const w = await world(state);
    assert.deepEqual(startTies(w.start), {
      ok: false,
      code: "registration_refused",
      kernel: "kernel-dimension",
      kernelCode: "dimension_registered",
    });
    const fresh = () => value(bindDimensionPackage(createDimensions(), TIES_PACKAGE));
    assert.deepEqual(startTies({ ...w.start, dimension: fresh() }), {
      ok: false,
      code: "registration_refused",
      kernel: "kernel-record",
      kernelCode: "edge_kind_taken",
    });
    const freshRecord = () =>
      value(
        bindRecordPackage(
          createRecord(w.clock, { fill: (bytes) => crypto.getRandomValues(bytes) }),
          w.meaning,
          TIES_PACKAGE,
          [],
        ),
      );
    const checked = freshRecord();
    value(
      registerCheck(checked, {
        name: "theme_leg",
        invariant: 6,
        appliesTo: "every",
        scopes: ["meaning"],
        readsAcross: [],
        codes: ["theme_leg"],
        judge: () => [],
      }),
    );
    assert.deepEqual(startTies({ ...w.start, dimension: fresh(), record: checked }), {
      ok: false,
      code: "registration_refused",
      kernel: "kernel-record",
      kernelCode: "check_taken",
    });
    const refused = startTies({ ...w.start, dimension: fresh(), record: freshRecord() });
    assert.deepEqual(refused.ok ? null : [refused.code, refused.kernel], ["registration_refused", "kernel-scheduler"]);
  },

  // canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
  "the hypothesis test is filled once, and neither slot is filled after ties serves a call": async (state) => {
    const w = await world(state);
    refusedWith(
      registerHypothesisTest(w.ties, () => false),
      "slot_closed",
    );
    const unfilled = await world(state, { hypothesisTest: false });
    value(await act(unfilled, systemRules, {}));
    refusedWith(
      registerHypothesisTest(unfilled.ties, () => false),
      "slot_closed",
    );
  },

  // canon:2swc10 — A theme is never the basis of a claim, and the attempt is refused by name
  "a bundle resting on a theme, or on a placement in one, is refused by name; a severed edge is not": async (state) => {
    const w = await world(state);
    const theme = value(await act(w, declareTheme, { name: "Water", test: "about water" })).written;
    const document = capture(w);
    const refusal = (target: string, status = "confirmed") => {
      const landed = promoteCapture(w, [{ kind: "links_to", target, status, note: "rests on it" }]);
      return landed.ok
        ? null
        : [landed.code, ...((landed as { findings?: readonly { code: string }[] }).findings ?? []).map((f) => f.code)];
    };
    assert.deepEqual(refusal(theme.id), ["checks_failed", "theme_leg"]);
    assert.equal(refusal(theme.id, "severed"), null);
    assert.equal(refusal(document), null);
    const placement = refusal(`${theme.id}:abc`);
    assert.ok(placement !== null && placement.includes("theme_leg"));
  },
});
