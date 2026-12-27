// What somebody outside is told and sends, and who has standing on a case's docket.
import assert from "node:assert/strict";
import { inbox, inboxItem } from "@civicsmith/intake-inbox";
import type { Id } from "@civicsmith/kernel-grammar";
import { serve } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, TIPS } from "@civicsmith/world-docket";
import { OFFICE, publish, published } from "@civicsmith/world-docket/cases";
import { nextEntry, placeEntry } from "@civicsmith/world-published/publishers";
import { docketDoor, SUBMISSION_BYTES_MAX, sendToDocket, standingOf, subjectsOf } from "../../contract.ts";
import { type World, world } from "./world.ts";

const NO_CASE = "CASE-2026-0123456789abcdef";
const LETTER = { file: new TextEncoder().encode("We voted."), name: "reply.pdf", mediaType: "application/pdf" };

/** An entry on standing that bo, who owns the project, placed on a case's docket. */
async function placed(w: World, of: Id<"CASE">, body: Parameters<typeof nextEntry>[2]): Promise<number> {
  const at = { docket: w.gives.publicDocket, publication: w.gives.publication, clock: w.clock };
  const publishing = { ...at, team: "oakland-team" as never };
  const by = { ctx: await w.as("bo"), member: actor("bo"), key: w.keyOf("bo") };
  return placeEntry(publishing, by, nextEntry(publishing, of, body), { brings: null });
}
const granted = (holder: string) =>
  ({ kind: "standing_granted", shelf: "listed", holder, reason: "They signed the lease." }) as const;

export const Cases = casesObject({
  // canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  "whoever is about to send is told what it means, and a member or the assistant who gives a response for them the same":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const door = await w.done("stranger", docketDoor, { case: of });
      assert.deepEqual(door.editions, [1]);
      assert.ok(door.subjects.includes(OFFICE));
      assert.equal(door.bytesMax, SUBMISSION_BYTES_MAX);
      assert.equal(door.bounds.claimed.inEffect, null);
      const first = ["subject_is_listed", "withdrawal_is_told", "stays_listed", "tell_us_to_take_back"];
      assert.deepEqual(door.told.slice(0, 4), first);
      assert.ok(door.told.includes("home_details"));
      assert.ok(door.told.includes("sold_standard"));
      assert.equal(await w.refused("stranger", docketDoor, { case: NO_CASE }), "case_unknown");
      for (const who of ["dee", "run"] as const) {
        const { subjects, told } = await w.done(who, subjectsOf, { case: of, edition: 1 });
        assert.deepEqual([subjects, told], [door.subjects, first]);
      }
      assert.equal(await w.refused("dee", subjectsOf, { case: of, edition: 2 }), "edition_unknown");
    },
  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:y34vs4 — Only an authenticated member's act writes record state
  "what somebody sends waits in the inbox under the kind of what they claim, as their own words, seen by every member":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const said = { case: of, edition: 1, as: "subject", name: "Dana Whitfield", handed: LETTER } as const;
      const { receipt } = await w.done("guest-1", sendToDocket, { ...said, contact: "dana@example.org" });
      const other = await w.sent(of, "I was there.", "other", "A neighbor", "guest-2");
      const item = await w.done("dee", inboxItem, { item: receipt });
      assert.deepEqual(
        [item.kind, item.status, item.words, item.contact, item.file?.name, item.document],
        ["docket_response", "new", "Dana Whitfield", "dana@example.org", "reply.pdf", null],
      );
      const { kind, file } = await w.done("dee", inboxItem, { item: other });
      assert.deepEqual([kind, file?.mediaType], ["docket_submission", "text/plain"]);

      const send = (over: object) => w.ask("guest-1", sendToDocket, { ...said, contact: null, ...over });
      const code = async (over: object) => ((answer) => (answer.ok ? "kept" : answer.code))(await send(over));
      assert.equal(await code({ case: NO_CASE }), "case_unknown");
      assert.equal(await code({ edition: 2 }), "edition_unknown");
      assert.equal(await code({ name: "Dana\nWhitfield" }), "text_malformed");
      assert.equal(await code({ handed: { text: " \n" } }), "knock_empty");
      assert.deepEqual(await send({ name: "x".repeat(201) }), {
        ok: false,
        code: "text_malformed",
        facts: [
          { name: "field", code: "name" },
          { name: "size", value: 201 },
          { name: "bound", value: 200 },
        ],
      });
      assert.deepEqual(await send({ contact: "x".repeat(301) }), {
        ok: false,
        code: "words_malformed",
        facts: [
          { name: "field", code: "contact" },
          { name: "size", value: 301 },
          { name: "bound", value: 300 },
        ],
      });
      const all = { kind: null, status: null, order: "received", descending: true, after: null, limit: 20 } as const;
      assert.equal((await w.done("dee", inbox, all)).items.length, 2, "what was refused is kept nowhere");
    },
  // canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
  // canon:3w96wr — A would-be knocker is told whenever a limit is in effect
  "a sender's bound is their own, whichever case they send to, and is told before they send": async (state, env) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    const second = await publish(w, { project: TIPS, findings: [finding] });
    const from = (source: string, op: string, args: object) =>
      serve(w.ops, { op, args, credential: "stranger", source, dryRun: undefined, target: undefined });
    const send = async (source: string, to: string, as = "subject") => {
      const args = { case: to, edition: 1, as, name: "Dana", handed: { text: "We voted." }, contact: null };
      const answer = await from(source, "send_to_docket", args);
      return answer.ok ? "kept" : answer.code;
    };
    for (let i = 0; i < 5; i += 1) assert.equal(await send("192.0.2.1", i % 2 === 0 ? of : second.case), "kept");
    assert.equal(await send("192.0.2.1", of), "bound_reached_sender");
    assert.equal(await send("192.0.2.1", second.case), "bound_reached_sender");
    assert.equal(await send("192.0.2.1", of, "other"), "kept", "one that claims none is counted apart");
    assert.equal(await send("192.0.2.2", of), "kept", "and so is another sender");
    const door = await from("192.0.2.1", "docket_door", { case: of });
    const { claimed, unclaimed } = (door.ok ? (door.value as never as { bounds: never }).bounds : {}) as Record<
      string,
      { readonly inEffect: { readonly bound: string } | null }
    >;
    assert.equal(claimed?.inEffect?.bound, "bound_reached_sender");
    assert.equal(unclaimed?.inEffect, null);
  },
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  "the standing given on a case is read a page at a time, with what ended each": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const lessee = await placed(w, of, granted("Pier One LLC"));
    const ending = { kind: "standing_withdrawn", shelf: "listed", grant: lessee, reason: "They sold it." } as const;
    const ended = await placed(w, of, ending);
    const buyer = await placed(w, of, granted("Pier Two LLC"));
    const first = await w.done("dee", standingOf, { case: of, after: null, limit: 1 });
    assert.deepEqual(first.items, [
      {
        grant: lessee,
        holder: "Pier One LLC",
        reason: "They signed the lease.",
        from: w.today(),
        ended: { by: ended, day: w.today() },
      },
    ]);
    const rest = await w.done("dee", standingOf, { case: of, after: first.next, limit: 1 });
    assert.deepEqual([rest.items.map((one) => [one.grant, one.ended]), rest.next], [[[buyer, null]], null]);
    assert.equal(await w.refused("dee", standingOf, { case: of, after: "x", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("stranger", standingOf, { case: of, after: null, limit: 1 }), "class_refused");
  },
});
