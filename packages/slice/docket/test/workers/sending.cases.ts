import assert from "node:assert/strict";
import { inbox, itemRecorded } from "@civicsmith/intake-sources";
import { casesObject } from "@civicsmith/workers-test/cases";
import { HOUR, member, project, SECOND, STRANGER, TIPS, type World } from "@civicsmith/world";
import { type About, carried, placed, published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { docketDoor, sendToDocket, setClaimAside, standingOf, subjectsOf, suggestResponse } from "../../contract.ts";
import { submissionOf, submissionsWaiting } from "../../src/door.ts";
import { State } from "../../src/state.ts";
import { docketOf, world } from "./world.ts";

async function aCase(w: World, names: Pick<About, "office" | "people"> = {}) {
  const paper = await bring(w, "The Board approved the lease.\n");
  const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document as never);
  const about = { project: TIPS, question, papers: [paper] };
  return { ...(await published(w, { ...about, ...names })), about };
}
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

  "standing given is listed oldest first, page by page, and one ended says by what": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    await placed(w, one, {
      kind: "standing_granted",
      shelf: "listed",
      holder: "The Tenants",
      reason: "They live there.",
    } as never);
    await placed(w, one, {
      kind: "standing_granted",
      shelf: "listed",
      holder: "The Crew",
      reason: "They work there.",
    } as never);
    await placed(w, one, { kind: "standing_withdrawn", shelf: "listed", grant: 1, reason: "They moved." } as never);
    const page = (after: string | null) => w.done("dee", standingOf, { case: one.case, after, limit: 1 });
    const first = await page(null);
    const second = await page(first.next);
    const told = [...first.items, ...second.items].map(({ grant, holder, ended }) => [
      grant,
      holder,
      ended?.by ?? null,
    ]);
    assert.deepEqual(
      [told, second.next],
      [
        [
          [1, "The Tenants", 3],
          [2, "The Crew", null],
        ],
        null,
      ],
    );
    // What a holder sent before the end may be suggested still: the day it came is the member's to state.
    const { document } = await bring(w, "We disagree.");
    const holder = { who: "holder", name: "The Tenants" };
    const suggests = (grant: number) => ({
      request: null,
      proposal: {
        ...{ case: one.case, edition: 1, document, kind: "response", from: { ...holder, grant } },
        ...{ why: "They answer it.", summary: null },
      } as never,
    });
    await w.done("dee", suggestResponse, suggests(1));
    assert.equal(await w.refused("dee", suggestResponse, suggests(2)), "no_standing");
    assert.equal(await w.refused("dee", standingOf, { case: one.case, after: "1", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("dee", subjectsOf, { case: one.case, edition: 2 }), "edition_unknown");
  },

  "a name that an order withholds, or that only a deleted edition had, is told nobody": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w, { office: "Harbor Audit Office", people: ["Lee Park", "Kim Sol"] });
    const named = async (edition: number) => [
      (await w.done(STRANGER, docketDoor, { case: one.case })).subjects,
      (await w.done("dee", subjectsOf, { case: one.case, edition })).subjects,
    ];
    const all = ["Harbor Audit Office", "Lee Park", "Kim Sol"];
    assert.deepEqual(await named(1), [all, all]);
    const at = (path: string) => ({ part: "field" as const, edition: 1, at: path });
    await placed(w, one, {
      kind: "court_order",
      shelf: "listed",
      captured: {
        sha256: carried(w, "An order."),
        sealed: false,
        copy: null,
        origin: "The court",
        grade: null,
        archived: null,
        carried: false,
      },
      order: { effect: "redact", parts: [at("chain[0].againstOffice.office"), at("people[0].name")] },
      says: "Two names are withheld.",
    });
    assert.deepEqual(await named(1), [["Kim Sol"], ["Kim Sol"]]);

    const next = await published(w, { ...one.about, people: ["Ada Voss"] }, { of: one.case });
    assert.deepEqual(await named(2), [["Ada Voss"], ["Ada Voss"]]);
    const ground = { is: "unlawful_to_hold" } as const;
    await placed(w, next, { kind: "deletion", shelf: "listed", ground, reason: "It may not be held." });
    assert.deepEqual(await named(2), [[], []]);
  },
});
