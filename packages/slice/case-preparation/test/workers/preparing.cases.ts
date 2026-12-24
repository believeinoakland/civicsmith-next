// A case taken from a draft to a signature: everything it still wants is told and nothing is passed over; it is prepared
// only as it was shown; and what an owner signs is what every read here gives.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { editionsOf } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { publish } from "./editions.ts";
import { DUES, ON, TIPS, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
  // canon:36t8tj — The checks before signing
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  "a case says all it wants, is ready once each is answered, and is held": async (state, env) => {
    const w = await world(state, env);
    const { asked, document } = await w.evidenced("Was the harbor lease paid?");
    const draft = await w.drafted(asked);
    const named = { project: TIPS, draft };
    // Not concluded, it is a fault, and is prepared by nobody.
    assert.ok((await w.faults(draft)).includes("finding_moved"));
    await w.conclude(asked, "first", {}, "ann");
    assert.deepEqual(await w.wants(draft), ["credit", "home_details_check", "self_attested_acknowledged"]);
    const checked = await w.check(draft);
    assert.equal(checked.ready, false);
    assert.equal(
      await w.refused("ann", C.prepareCase, { ...named, ...ON, over: checked.over, noUndeclaredTie: true }),
      "case_not_ready",
    );
    // What nothing outside confirms is acknowledged only once it was asked for again.
    const alone = checked.wants.find((one) => one.want === "self_attested_acknowledged");
    assert.ok(alone?.want === "self_attested_acknowledged" && alone.askedAgain === null);
    const acknowledging = {
      ...named,
      shown: alone.shown,
      of: { selfAttested: document, reason: "The city shows it." },
    };
    assert.equal(await w.refused("ann", C.acknowledgeForCase, acknowledging), "not_asked_again");
    await w.ready(draft);
    const now = await w.check(draft);
    assert.deepEqual([now.ready, now.faults, now.wants], [true, [], []]);
    assert.equal(await w.refused("bo", C.checkCase, { ...named, ...ON }), "not_an_owner");
    assert.equal(await w.refused("cy", C.checkCase, { ...named, ...ON }), "draft_unknown");
    assert.equal(
      await w.refused("ann", C.prepareCase, { ...named, ...ON, over: now.over, noUndeclaredTie: false }),
      "ties_unattested",
    );
    const prepared = await w.prepare(draft);
    assert.deepEqual([prepared.state, prepared.as.edition, prepared.by], [{ is: "held" }, 1, "ann"]);
    // The same act sent twice changes nothing: what it would replace is not what was shown.
    assert.equal(
      await w.refused("ann", C.prepareCase, { ...named, ...ON, over: now.over, noUndeclaredTie: true }),
      "check_moved",
    );
    assert.deepEqual(w.stands(prepared.preparation), { is: "held" });
  },

  // canon:343836 — A write over a stale base is never silently applied
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a draft changed since it was checked is not prepared, and one changed since it was prepared keeps its text": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { draft, prepared } = await w.held();
    const { over, replaces } = await w.check(draft);
    assert.equal(replaces, prepared.preparation);
    await w.write(draft, { area: "The port" });
    const named = { project: TIPS, draft, ...ON, noUndeclaredTie: true };
    assert.equal(await w.refused("ann", C.prepareCase, { ...named, over }), "check_moved");
    const { items } = await w.done("ann", C.preparedCases, { project: TIPS, after: null, limit: 10 });
    assert.deepEqual([items[0]?.draftMoved, items[0]?.state], [true, { is: "held" }]);
    // Prepared again for the same edition, the newer stands and the older is gone.
    const again = await w.prepare(draft);
    assert.deepEqual(again.as, prepared.as);
    assert.deepEqual(w.voidedBy(prepared.preparation), ["replaced"]);
    const older = await w.done("ann", C.readPrepared, { project: TIPS, preparation: prepared.preparation });
    assert.deepEqual([older.text, w.stands(again.preparation)], [null, { is: "held" }]);
  },

  // canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a prepared case is read a season later by its project alone, and an owner may end it": async (state, env) => {
    const w = await world(state, env);
    const { prepared, asked } = await w.held();
    const named = { project: TIPS, preparation: prepared.preparation };
    w.clock.advance(100 * 24 * 60 * 60_000);
    const read = await w.done("bo", C.readPrepared, named);
    assert.equal(sha256(read.text ?? ""), prepared.sha256);
    // What an owner is shown before signing is an owner's.
    assert.equal(read.notices, null);
    assert.ok((await w.done("ann", C.readPrepared, named)).notices !== null);
    for (const who of ["cy", "eve"] as const)
      assert.equal(await w.refused(who, C.readPrepared, named), "preparation_unknown");
    assert.equal(await w.refused("ann", C.readPrepared, { ...named, project: DUES }), "preparation_unknown");
    const bo = await w.as("bo");
    assert.deepEqual(
      C.heldFindings(w.preparing, bo, TIPS, asked).held.map(({ preparation }) => preparation),
      [prepared.preparation],
    );
    assert.deepEqual(C.heldFindings(w.preparing, await w.as("cy"), TIPS, asked), { held: [], untold: false });
    const why = { ...named, reason: "The council votes first." };
    assert.equal(await w.refused("bo", C.endHold, why), "not_an_owner");
    assert.equal(await w.refused("ann", C.endHold, { ...why, reason: "Call 510-555-0143." }), "text_malformed");
    await w.done("ann", C.endHold, why);
    assert.deepEqual(w.voidedBy(prepared.preparation), ["ended"]);
    assert.equal((await w.done("bo", C.readPrepared, named)).text, null);
  },

  // canon:cg6zej — Publication ceremony
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  // canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
  "what is signed is published with every file it is owed, and is held no more": async (state, env) => {
    const w = await world(state, env);
    const { prepared, draft } = await w.held();
    const { preparation } = prepared;
    // Only who prepared it signs it.
    const byBo = C.preparedFor(w.preparing, await w.as("bo"), TIPS, preparation);
    assert.equal(byBo.ok ? null : byBo.code, "not_an_owner");
    const signed = value(C.preparedFor(w.preparing, await w.as("ann"), TIPS, preparation));
    const other = { sha256: sha256("no file of this case"), as: { is: "original", material: sha256("none") } } as const;
    const range = { offset: 0, length: 8 };
    const unowed = await C.readOwedFile(w.preparing, await w.as("ann"), signed, other as never, range);
    assert.equal(unowed.ok ? null : unowed.code, "file_not_owed");
    const as = await publish(w, preparation);
    assert.deepEqual(as, prepared.as);
    assert.equal(editionsOf(w.publication, as.case).at(-1)?.sha256, prepared.sha256);
    assert.deepEqual(w.stands(preparation), { is: "published", as });
    const { moved } = C.heldMovedAfter(w.preparing, TIPS, null, 10);
    assert.deepEqual(
      moved.map((one) => [one.preparation, one.state.is]),
      [[preparation, "published"]],
    );
    const late = C.preparedFor(w.preparing, await w.as("ann"), TIPS, preparation);
    assert.equal(late.ok ? null : late.code, "not_held");
    assert.equal(await w.refused("ann", C.checkCase, { project: TIPS, draft, ...ON }), "draft_published");
  },
});
