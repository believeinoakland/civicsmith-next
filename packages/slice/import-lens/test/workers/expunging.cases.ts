// Removing for good why a statement was applied to an imported finding, alone and with its edition.
import assert from "node:assert/strict";
import { expungeImported, importsExpungedUnderHold } from "@civicsmith/slice-import";
import type { ImportedRef } from "@civicsmith/slice-import-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CasesEnv, caseOf, DREDGED, MINE, newKey, pack, type World, world } from "./world.ts";

const ground = { ground: "unlawful_to_hold" } as const;
const REASON = "It names somebody who may not be named.";

async function brought(w: World): Promise<ImportedRef> {
  const key = await newKey();
  return w.kept(await pack(caseOf(), key), key);
}
/** Has the hidden project hold a statement of its own, and apply it to the edition; and answers the application. */
async function applied(w: World, at: ImportedRef): Promise<C.ApplicationId> {
  await w.declares("Read it as our own project does.", "the Port", MINE);
  const { application } = await w.done("ann", C.applyOwnStatement, {
    at,
    under: MINE,
    finding: DREDGED,
    leg: 0,
    by: { of: "reader", statement: (await own(w, at)).own?.statements[0]?.id ?? "" },
    effect: { did: "excluded" },
    reason: "Jo Park wrote it.",
  });
  return application;
}
const own = (w: World, at: ImportedRef) => w.done("ann", C.weighImported, { at, lens: "own", under: MINE });
/** What kinds of words are held of the applications. */
const kindsHeld = (state: DurableObjectState, w: World) =>
  state.storage.sql
    .exec(`SELECT kind FROM "${w.tableOf("slice_import_lens", "applied_words")}"`)
    .toArray()
    .map(({ kind }) => kind);

export const Cases = casesObject({
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "why a project applied a statement goes alone, and nothing is said of it beside the case": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const at = await brought(w);
    const before = await w.history(at);
    const application = await applied(w, at);
    const goes = (who: "ann" | "bo", reason = REASON) =>
      w.refused(who, C.expungeAppliedWords, { application, ground, reason });
    assert.equal(await goes("bo"), "application_unknown");
    // Nothing could cut the reason of an expunging later.
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    assert.equal(await goes("ann", "https://news.example.org/search?q=park"), "text_malformed");
    assert.equal(await goes("ann"), "accepted");
    const [now] = (await own(w, at)).own?.applied ?? [];
    assert.ok(typeof now?.reason === "object" && now.bears === "now");
    assert.deepEqual(await w.history(at), before);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "the words of a statement taken off go by its id, under a hold on its own project alone": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const at = await brought(w);
    const application = await applied(w, at);
    await w.done("ann", C.takeOffStatement, { application, reason: "Jo Park asked us to." });
    w.here.hold = true;
    const goes = (on: Parameters<typeof w.done>[2] & object) =>
      w.refused("ann", C.expungeAppliedWords, { application, reason: REASON, ground: on as typeof ground });
    assert.equal(await goes({ ground: "confidential" }), "hold_in_place");
    assert.deepEqual(kindsHeld(state, w).sort(), ["off", "on"]);
    assert.equal(await goes(ground), "accepted");
    const { expunged } = C.appliedExpungedUnderHold(w.lens, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.application, one.over, one.hold]),
      [[application, MINE, "in_place"]],
    );
    assert.deepEqual(importsExpungedUnderHold(w.importing, null, 10).expunged, []);
    assert.deepEqual(kindsHeld(state, w), ["expunged"]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what was applied goes with its edition, a hidden project's too, and a rerun of it stays listed": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const at = await brought(w);
    const application = await applied(w, at);
    const { rerun } = await w.done("ann", C.startRerun, { project: MINE, at });
    const gone = await w.done("bo", expungeImported, { at, what: { at: "edition" }, ground, reason: REASON });
    assert.deepEqual(gone, { expunged: "edition", stillFiled: [], copiesLeft: [] });
    assert.deepEqual(kindsHeld(state, w), []);
    assert.equal(
      await w.refused("ann", C.expungeAppliedWords, { application, ground, reason: REASON }),
      "application_unknown",
    );
    assert.equal(await w.refused("ann", C.weighImported, { at, lens: "own", under: MINE }), "edition_expunged");
    assert.equal(await w.refused("ann", C.readRerun, { rerun, after: null, limit: 5 }), "edition_expunged");
    const listed = await w.done("ann", C.reruns, { project: null, of: null, after: null, limit: 5 });
    assert.deepEqual(
      listed.items.map((one) => one.rerun),
      [rerun],
    );
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an edition expunged while its text is read for a rerun is told as gone": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const at = await brought(w);
    const { rerun } = await w.done("ann", C.startRerun, { project: MINE, at });
    let going: Promise<unknown> | null = null;
    w.here.bucketDown = () => {
      going ??= w.done("bo", expungeImported, { at, what: { at: "edition" }, ground, reason: REASON });
      return false;
    };
    assert.equal(await w.refused("ann", C.readRerun, { rerun, after: null, limit: 5 }), "edition_expunged");
    assert.ok(going !== null);
    await going;
  },
});
