import assert from "node:assert/strict";
import { inbox, itemRecorded } from "@civicsmith/intake-sources";
import { casesObject } from "@civicsmith/workers-test/cases";
import { HOUR, member, project, SECOND, STRANGER, TIPS, type World } from "@civicsmith/world";
import { DOCKET_PACKAGE, docketDoor, sendToDocket, setClaimAside } from "../../contract.ts";
import { submissionOf, submissionsWaiting } from "../../src/door.ts";
import { State } from "../../src/state.ts";
import { aCase, docketOf, world } from "./world.ts";

const letter = (of: string, over: object = {}) => ({
  case: of,
  edition: 1,
  as: "subject" as const,
  name: "The Port Board",
  handed: { text: "We disagree." },
  contact: "port@example.org",
  ...over,
});
const kept = async (w: World) => {
  const all = { kind: null, status: null, order: "received", descending: false, after: null, limit: 200 } as const;
  return (await w.done("dee", inbox, all)).items;
};

export const Cases = casesObject({
  "what a stranger sends waits, whole, for members alone, and its limits are held and told for each kind apart": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const one = await aCase(w);
    const door = () => w.done(STRANGER, docketDoor, { case: one.case });
    assert.deepEqual((await door()).bounds.claimed.inEffect, null);
    assert.equal(await w.refused(STRANGER, docketDoor, { case: "CASE-2026-aaaaaaaaaaaaaaaa" }), "case_unknown");
    const sends = (over: object, source?: string) =>
      w.refused(STRANGER, sendToDocket, letter(one.case, over), source === undefined ? {} : { source });
    assert.equal(await sends({ edition: 2 }), "edition_unknown");
    assert.equal(await sends({ handed: { text: " \n" } }), "knock_empty");
    assert.equal(await sends({ handed: { file: new Uint8Array(), name: null, mediaType: null } }), "knock_empty");
    assert.equal(await sends({ name: "The Board\nof the Port" }), "text_malformed");
    assert.deepEqual(await kept(w), []);

    const { receipt } = await w.done(STRANGER, sendToDocket, letter(one.case));
    const state = State.of(docketOf(w));
    const [dee, stranger] = [await w.as("dee"), await w.as(STRANGER)];
    const sent = await submissionOf(state, dee, receipt);
    assert.deepEqual(
      [sent?.case, sent?.edition, sent?.as, sent?.name, sent?.waits],
      [one.case, 1, "subject", "The Port Board", true],
    );
    assert.deepEqual(
      [await submissionOf(state, stranger, receipt), await submissionsWaiting(state, stranger)],
      [null, []],
    );

    for (let n = 0; n < 4; n += 1) assert.equal(await sends({}), "accepted");
    assert.equal(await sends({}), "bound_reached_sender");
    assert.equal((await door()).bounds.claimed.inEffect?.bound, "bound_reached_sender");
    // Who claims no standing is counted apart, and so is every other sender.
    assert.equal((await door()).bounds.unclaimed.inEffect, null);
    assert.equal(await sends({ as: "other", name: "A neighbor" }), "accepted");
    assert.equal(await sends({}, "198.51.100.7"), "accepted");
    assert.equal((await submissionsWaiting(state, dee)).length, 7);
    await w.pass(3 * HOUR);
    assert.equal(await sends({}), "accepted");
  },

  "an owner alone sets a claim aside, once, and one stopped before the inbox heard of it is ended all the same": async (
    s,
    env,
  ) => {
    const members = { ann: member(), bo: member(), dee: member({ administers: true }) };
    const w = world(s, env, { members, projects: { [TIPS]: project(["ann"], ["bo"]) } });
    const one = await aCase(w);
    const sends = async (over: object = {}) => {
      await w.pass(SECOND);
      return (await w.done(STRANGER, sendToDocket, letter(one.case, over))).receipt;
    };
    const [claimed, other, stopped] = [await sends(), await sends({ as: "other" }), await sends({ as: "holder" })];
    // Each owner is told of what waits, and no other member.
    const items = await w.items("ann", DOCKET_PACKAGE);
    const told = new Map(items.map(({ id, summary, door }) => [String(id), [summary.code, door]]));
    const acts = (item: string) => {
      const [code, door] = told.get(`docket-1:${item}`) ?? [];
      return [code, Array.isArray(door) ? door.map(({ op }) => op.name) : door];
    };
    assert.deepEqual(acts(claimed), ["claimed_response_waits", ["file_to_docket", "set_claim_aside"]]);
    assert.deepEqual(acts(other), ["submission_waits", ["file_to_docket", "discard_items"]]);
    assert.deepEqual([told.size, (await w.items("bo", DOCKET_PACKAGE)).length], [3, 0]);
    const because = "not_from_them" as const;
    const aside = (item: string) => ({ item, because, reason: "The Board says it sent nothing." });
    for (const who of ["bo", "dee"]) assert.equal(await w.refused(who, setClaimAside, aside(claimed)), "not_an_owner");
    assert.equal(await w.refused("ann", setClaimAside, aside(other)), "no_claim_made");
    assert.equal(await w.refused("ann", setClaimAside, aside("INBX-2026-aaaaaaaaaaaaaaaa")), "submission_unknown");
    assert.equal(await w.refused("ann", setClaimAside, { ...aside(claimed), reason: " " }), "text_malformed");

    await w.done("ann", setClaimAside, aside(claimed));
    assert.equal(await w.refused("ann", setClaimAside, aside(claimed)), "submission_standing");
    const state = State.of(docketOf(w));
    const ann = await w.as("ann");
    const waits = async () => (await submissionsWaiting(state, ann)).map(({ item }) => item);
    assert.deepEqual(await waits(), [other, stopped]);
    const statusOf = async (item: string) => (await kept(w)).find((it) => it.item === item)?.status;
    assert.deepEqual([await statusOf(claimed), await statusOf(stopped)], ["handled", "new"]);

    // The instance is stopped once its own act is written: the inbox is told by the same call made again.
    const { response } = state.inbox ?? assert.fail("it is bound");
    state.inbox = { response: {} as typeof response, submission: response };
    await w.ask("ann", setClaimAside, aside(stopped)).catch(() => null);
    state.inbox = { response, submission: response };
    assert.deepEqual([await waits(), await statusOf(stopped)], [[other], "new"]);
    assert.equal(await w.refused("ann", setClaimAside, aside(stopped)), "submission_standing");
    assert.equal(await statusOf(stopped), "handled");
    assert.equal(itemRecorded(response, ann, stopped).ok, true);
  },
});
