// What somebody outside sends about a case: what they are told, how much they may send, that it waits, and how a member
// files it or an owner sets a false claim aside.
import assert from "node:assert/strict";
import { discardItems, expungeItem, inbox, inboxItem, inboxLocked } from "@civicsmith/intake-inbox";
import { casesObject } from "@civicsmith/workers-test/cases";
import { publish } from "@civicsmith/world-docket/cases";
import * as C from "../../contract.ts";
import {
  type ArgsOf,
  bytesOf,
  DAY,
  HOUR,
  OFFICE,
  outcome,
  PAGE,
  published,
  reaction,
  response,
  TIPS,
  WEIGHED,
  type World,
  world,
} from "./support.ts";

type Sending = ArgsOf<typeof C.sendToDocket>;
const sending = (of: { readonly case: string }, over: Partial<Sending> = {}): Sending => ({
  case: of.case,
  edition: 1,
  as: "subject",
  name: OFFICE,
  handed: { text: "We put the lease to a vote in committee." },
  contact: "clerk@port.example.org",
  ...over,
});
const waiting = async (w: World) =>
  (
    await w.done("ann", inbox, {
      kind: null,
      status: "new",
      order: "received",
      descending: false,
      after: null,
      limit: 50,
    })
  ).items;
const REASON = "It is not from the Port.";

export const Cases = casesObject({
  // canon:3w96wr — A would-be knocker is told whenever a limit is in effect
  // canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
  "somebody with no account is told what a docket is, and which bound holds, before they send, and a flood on one closes no other":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const other = await publish(w, {
        project: TIPS,
        title: "Another case",
        findings: [{ ...edition.finding, office: OFFICE }],
      });
      const door = await w.done("stranger", C.docketDoor, { case: edition.case });
      const free = { bounds: { perSender: 5, inAll: 60, minutes: 60 }, inEffect: null };
      assert.deepEqual(door, {
        editions: [1],
        subjects: [OFFICE, "Dana Whitfield"],
        told: [
          "listed_whole",
          "subject_is_listed",
          "team_decides",
          "only_you_redact",
          "private_person",
          "home_details",
          "contact_stays",
          "not_evidence",
        ],
        bytesMax: 8_388_608,
        bounds: { claimed: free, unclaimed: free },
      });
      assert.equal(await w.refused("stranger", C.docketDoor, { case: "CASE-2026-0a1b2c3d4e5f6a7b" }), "case_unknown");
      for (let i = 0; i < 5; i += 1) await w.done("stranger", C.sendToDocket, sending(edition));
      assert.equal(await w.refused("stranger", C.sendToDocket, sending(edition)), "bound_reached_sender");
      const { bounds } = await w.done("stranger", C.docketDoor, { case: edition.case });
      assert.equal(bounds.claimed.inEffect?.bound, "bound_reached_sender");
      assert.equal(bounds.unclaimed.inEffect, null, "the two kinds are counted apart");
      await w.done("stranger", C.sendToDocket, sending(edition, { as: "other", name: "Lee" }));
      // Eleven more senders of five each fill one case's hour; the other case's door stays open.
      for (let i = 0; i < 55; i += 1) await w.done(`guest-${Math.floor(i / 5)}`, C.sendToDocket, sending(edition));
      assert.equal(await w.refused("cy", C.sendToDocket, sending(edition)), "bound_reached_all");
      assert.equal(await w.refused("cy", C.sendToDocket, sending(other)), "accepted");
      w.clock.advance(2 * HOUR);
      assert.equal(await w.refused("stranger", C.sendToDocket, sending(edition)), "accepted");
    },

  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:y34vs4 — Only an authenticated member's act writes record state
  "what is sent is material that waits, in no row of the docket's, and each fault of it is refused": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const code = (over: Partial<Sending>) => w.refused("stranger", C.sendToDocket, sending(edition, over));
    assert.equal(await code({ case: "CASE-x" }), "case_unknown");
    assert.equal(await code({ edition: 2 }), "edition_unknown");
    assert.equal(await code({ name: " " }), "text_malformed");
    assert.equal(await code({ name: "Port, 12 Harbor Street" }), "text_malformed");
    assert.equal(await code({ handed: { text: "  " } }), "knock_empty");
    assert.equal(await code({ handed: { file: new Uint8Array(), name: null, mediaType: null } }), "knock_empty");
    const large = { file: new Uint8Array(8_388_609).fill(65), name: null, mediaType: null };
    assert.equal(await code({ handed: large }), "knock_too_large");
    assert.equal(await code({ contact: "x".repeat(400) }), "words_malformed");
    assert.equal(
      await w.atDoor("stranger", "send_to_docket", sending(edition, { as: "friend" as never })),
      "arguments_malformed",
    );
    assert.deepEqual(await waiting(w), []);

    const { receipt } = await w.done("stranger", C.sendToDocket, sending(edition));
    const [item] = await waiting(w);
    assert.deepEqual(
      [item?.item, item?.kind, item?.words, item?.contact],
      [receipt, "docket_response", OFFICE, "clerk@port.example.org"],
    );
    assert.deepEqual(w.keeps("Port"), []);
    assert.deepEqual((await w.done("dee", C.filings, { case: null, stands: null, ...PAGE })).items, []);
    assert.deepEqual((await w.owed()).items, []);
  },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "what was sent of either kind is in a member's part of a team's copy, made while they are away": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const one = await w.done("stranger", C.sendToDocket, sending(edition));
    const other = await w.done("stranger", C.sendToDocket, sending(edition, { as: "other", name: "Lee" }));
    const { seen } = inboxLocked(w.inbox);
    const part = seen(await w.as("away"));
    assert.deepEqual(part, seen(await w.as("ann")));
    for (const { receipt } of [one, other]) assert.ok(part.some(({ key }) => key === receipt));
  },

  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
  "a member files what was sent: it becomes a document, then a filing, and leaves the inbox; asked again, it is as it was":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const { receipt: item } = await w.done("stranger", C.sendToDocket, sending(edition));
      const args = { states: response(edition) as never, rests: { item, stated: WEIGHED } };
      const { filing, stands } = await w.done("dee", C.fileToDocket, args);
      assert.deepEqual(stands, { is: "to_place" });
      const read = await w.shown(filing);
      assert.deepEqual([read.item, read.found, read.owed], [item, "sent", true]);
      assert.deepEqual(read.bars, ["document_not_in_use"], "it waits for its safety check");
      await w.settle();
      assert.deepEqual((await w.shown(filing)).bars, []);
      assert.deepEqual(await waiting(w), []);
      const held = await w.done("ann", inboxItem, { item });
      assert.deepEqual([held.status, held.document], ["handled", read.document]);
      assert.deepEqual(await w.done("cy", C.fileToDocket, args), { filing, stands: { is: "to_place" } });
      assert.equal((await w.done("dee", C.filings, { case: null, stands: null, ...PAGE })).items.length, 1);

      // Taken back, it is filed again from its document, which is not brought in twice.
      await w.done("bo", C.takeBackFiling, { filing, seen: await w.seen(filing), reason: "Filed too soon." });
      const again = await w.done("dee", C.fileToDocket, args);
      assert.notEqual(again.filing, filing);
      assert.equal((await w.shown(again.filing)).document, read.document);
    },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:rmtktn — The consequences of a change are written before the record of the change
  "stopped between its document and its filing, the same call goes on and brings no second document": async (
    state,
    env,
  ) => {
    const stopped = { at: 0, calls: 0 };
    const w = await world(state, env, {
      start: {
        today: () => {
          stopped.calls += 1;
          if (stopped.calls === stopped.at) throw new Error("the instance is stopped");
          return "2026-12-22";
        },
      },
    });
    const edition = await published(w);
    const { receipt: item } = await w.done("stranger", C.sendToDocket, sending(edition));
    const args = { states: response(edition) as never, rests: { item, stated: WEIGHED } };
    // The day is asked as the statement is judged: before the document is made, and again as the filing is written.
    stopped.calls = 0;
    stopped.at = 2;
    await assert.rejects(w.ask("dee", C.fileToDocket, args), /stopped/);
    const [left] = await waiting(w);
    assert.ok(left?.document !== null, "its document is made, and it waits still");
    assert.equal(await w.refused("bo", discardItems, { items: [item], reason: "x" }), "accepted");
    stopped.at = 0;
    const { filing } = await w.done("dee", C.fileToDocket, args);
    assert.equal((await w.shown(filing)).document, left?.document);
    assert.deepEqual(await waiting(w), []);
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  "a response that says it is the subject's leaves the inbox only as that, or by an owner's act with a reason": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const send = async (over: Partial<Sending> = {}) =>
      (await w.done("stranger", C.sendToDocket, sending(edition, over))).receipt;
    const item = await send();
    const [discarded] = await w.done("ann", discardItems, { items: [item], reason: REASON });
    assert.equal(discarded?.outcome.ok === false && discarded.outcome.code, "item_standing");
    const rests = { item, stated: WEIGHED };
    const other = response(edition, { from: { who: "other", name: OFFICE }, where: { on: "record_only" } });
    const elsewhere = reaction(edition, { from: { who: "other", name: OFFICE } });
    for (const states of [other, elsewhere, outcome(edition)])
      assert.equal(await w.refused("dee", C.fileToDocket, { states: states as never, rests }), "owner_decides");
    const wrong = { states: outcome({ ...edition, edition: 2 }) as never, rests };
    assert.equal(await w.refused("bo", C.fileToDocket, wrong), "submission_other");
    const aside = { item, because: "not_from_them", reason: REASON } as const;
    assert.equal(await w.refused("dee", C.setClaimAside, aside), "not_an_owner");
    assert.equal(await w.refused("ann", C.setClaimAside, aside), "not_an_owner", "nor an administrator");
    assert.equal(await w.refused("bo", C.setClaimAside, { ...aside, reason: "" }), "text_malformed");
    assert.equal(await w.refused("unsigned", C.setClaimAside, aside), "not_a_session");
    assert.equal(await w.refused("bo", C.setClaimAside, { ...aside, item: "INBX-x" }), "submission_unknown");
    assert.equal((await w.done("bo", C.setClaimAside, aside)).item, item);
    assert.equal(await w.refused("bo", C.setClaimAside, aside), "submission_standing");
    assert.equal(await w.refused("bo", C.fileToDocket, { states: other as never, rests }), "submission_standing");
    assert.deepEqual(await waiting(w), []);

    // Each reason a claim is set aside for is taken.
    const same = await send();
    const before = { item: same, because: "sent_before", reason: REASON } as const;
    assert.equal((await w.done("bo", C.setClaimAside, before)).item, same);

    // An owner may file it as anyone else's.
    const second = { item: await send({ handed: { text: "Another letter." } }), stated: WEIGHED };
    const { filing } = await w.done("bo", C.fileToDocket, { states: other as never, rests: second });
    assert.equal((await w.shown(filing)).owed, false);
    // Of one that was sent, the edition can't change.
    const moved = { filing, seen: await w.seen(filing), states: { ...other, edition: 1 } as never, why: REASON };
    assert.equal(await w.refused("bo", C.restateFiling, moved), "accepted");
    w.clock.advance(DAY);
    await publish(w, { project: TIPS, findings: [{ ...edition.finding, office: OFFICE }] }, edition.case);
    const onSecond = { filing, seen: await w.seen(filing), states: { ...other, edition: 2 } as never, why: REASON };
    assert.equal(await w.refused("bo", C.restateFiling, onSecond), "submission_other");
  },

  // canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
  "what claims no standing is discarded in the inbox by any member, and filed by any as what it is": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const from = { who: "other", name: "Lee" } as const;
    const { receipt: item } = await w.done("stranger", C.sendToDocket, sending(edition, { as: "other", name: "Lee" }));
    const claim = { item, because: "no_response", reason: REASON } as const;
    assert.equal(await w.refused("bo", C.setClaimAside, claim), "no_claim_made");
    const states = response(edition, { from, where: { on: "both", note: "Lee rents the berth beside it." } });
    const { filing } = await w.done("dee", C.fileToDocket, {
      states: states as never,
      rests: { item, stated: WEIGHED },
    });
    assert.equal((await w.shown(filing)).owed, false);

    const handed = { file: bytesOf("Another letter."), name: "note.txt", mediaType: "text/plain" };
    const next = await w.done("stranger", C.sendToDocket, sending(edition, { as: "other", handed, contact: null }));
    const [discarded] = await w.done("dee", discardItems, { items: [next.receipt], reason: "Spam." });
    assert.equal(discarded?.outcome.ok, true);
    const rests = { item: next.receipt, stated: WEIGHED };
    assert.equal(await w.refused("dee", C.fileToDocket, { states: states as never, rests }), "submission_standing");
    const third = await w.done("stranger", C.sendToDocket, sending(edition));
    await w.done("ann", expungeItem, {
      item: third.receipt,
      ground: { ground: "confidential" },
      reason: "It names a child.",
    });
    const gone = { states: response(edition) as never, rests: { item: third.receipt, stated: WEIGHED } };
    assert.equal(await w.refused("dee", C.fileToDocket, gone), "submission_standing");
  },
});
