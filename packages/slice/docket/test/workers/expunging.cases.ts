// Removing for good what a filing, a mark or a suggestion holds: gone from every table, what was done kept, and the
// inbox said to hold it still.
import assert from "node:assert/strict";
import { expungeItem } from "@civicsmith/intake-sources";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  CONFIDENTIAL,
  OFFICE,
  outcome,
  PAGE,
  published,
  reaction,
  response,
  UNLAWFUL,
  WEIGHED,
  type World,
  world,
} from "./support.ts";

const WHY = "It was asked for.";
const PRIVATE = "Quillfeather";
const expunge = (w: World, place: C.ExpungedPlace, ground: object = UNLAWFUL) =>
  w.ask("dee", C.expungeFromDocket, { places: [place], ground: ground as never, reason: WHY });
/** Every text a table holds that isn't what a consumer is told of. */
const left = (w: World) => w.keeps(PRIVATE);

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a filing's words and every reason on it go, with what was done, on what ground and by whom kept": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const document = await w.read("We put the lease to a vote in committee.\n");
    const states = response(edition, { reason: `${PRIVATE} brought it.`, origin: `a letter ${PRIVATE} sent` });
    const filing = await w.filed(states, { document });
    const moving = { filing, seen: await w.seen(filing), states: states as never, why: `${PRIVATE} asked again.` };
    await w.done("dee", C.restateFiling, { ...moving, states: { ...states, contests: true } as never });
    await w.done("dee", C.markPressure, { filing, pressure: "legal", note: `${PRIVATE} threatened us.` });
    assert.ok(left(w).length >= 3);
    const seen = await w.seen(filing);

    const place = { at: "filing", filing } as const;
    assert.deepEqual(await expunge(w, place), { ok: true, value: { stillInInbox: [] } });
    const read = await w.shown(filing);
    const by = "dee";
    const at = read.removed?.at;
    assert.deepEqual([read.states, read.removed, read.bars], [null, { ground: UNLAWFUL, by, at }, ["expunged"]]);
    assert.deepEqual(
      read.history.map(({ did, reason }) => [did, reason]),
      [
        ["filed", null],
        ["restated", null],
        ["marked_pressure", `${PRIVATE} threatened us.`],
        ["expunged", WHY],
      ],
    );
    assert.equal(read.pressure?.note, `${PRIVATE} threatened us.`, "a mark's note is named by itself");
    assert.equal(left(w).length, 1);
    assert.deepEqual((await expunge(w, { at: "pressure", filing })).ok, true);
    assert.deepEqual(left(w), []);
    const { pressure } = await w.shown(filing);
    assert.deepEqual([pressure?.kind, pressure?.note], ["legal", null]);
    assert.equal(await w.refused("dee", C.restateFiling, { ...moving, seen }), "filing_moved");
    const nothing = await expunge(w, place);
    assert.deepEqual(nothing.ok ? null : [nothing.code, nothing.items], ["nothing_there", [filing]]);

    // It stays owed until an owner ends it, on that ground alone.
    assert.equal(read.owed, true);
    assert.equal(await w.refused("bo", C.prepareEntry, { place: "filing", filing }), "filing_barred");
    const ending = { filing, seen: await w.seen(filing), reason: WHY };
    assert.equal(await w.refused("bo", C.declineFiling, { ...ending, because: "redacted" }), "accepted");
  },

  "one whose words were removed is ended as that, and the ground is what an owner gives": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const filing = await w.filed(response(edition), { document: await w.read("We voted on it.\n") });
    await expunge(w, { at: "filing", filing });
    const args = { filing, seen: await w.seen(filing), because: "expunged", reason: WHY } as const;
    const { stands } = await w.done("bo", C.declineFiling, args);
    assert.ok(stands.is === "declined" && stands.because === "expunged");
    assert.deepEqual((await w.owed()).items, []);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a ground is held to what it names, a hold stops one for confidentiality alone, and nothing goes when any place is unknown":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const [one, two] = [
        await w.filed(outcome(edition, { says: `${PRIVATE} resigned.` }), null),
        await w.filed(outcome(edition, { says: `${PRIVATE} was sworn in.` }), null),
      ];
      const place = { at: "filing", filing: one } as const;
      const code = async (ground: object, at: C.ExpungedPlace = place) => {
        const answer = await expunge(w, at, ground);
        return answer.ok ? "accepted" : answer.code;
      };
      assert.equal(await code({ ground: "court_order", order: " " }), "ground_incomplete");
      const demand = { ground: "lawful_demand", demandKind: "records_act_order", demand: "" };
      assert.equal(await code(demand), "ground_incomplete");
      assert.equal(await code({ ...demand, demand: "No. 7", demandKind: "a wish" }), "demand_kind_unlisted");
      const both = {
        places: [place, { at: "filing", filing: "DFIL-2026-0a1b2c3d4e5f6a7b" }] as const,
        ground: UNLAWFUL,
        reason: WHY,
      };
      assert.equal(await w.refused("dee", C.expungeFromDocket, both), "nothing_there");
      assert.equal(
        await w.refused("dee", C.expungeFromDocket, { ...both, places: [place], reason: "" }),
        "text_malformed",
      );
      assert.equal(await w.refused("unsigned", C.expungeFromDocket, { ...both, places: [place] }), "not_a_session");
      assert.equal(await code(UNLAWFUL, { at: "pressure", filing: one }), "nothing_there");
      w.here.hold = null;
      assert.equal(await code(CONFIDENTIAL), "hold_unknown");
      w.here.hold = true;
      assert.equal(await code(CONFIDENTIAL), "hold_in_place");
      assert.equal(left(w).length > 0, true, "nothing went");
      assert.equal(await code({ ...demand, demand: "No. 7" }), "accepted");
      const { expunged } = C.docketExpungedUnderHold(w.docket, null, 10);
      assert.deepEqual(
        expunged.map(({ what, ground, by, hold }) => [what, ground, by, hold]),
        [[{ filing: one }, "lawful_demand", "dee", "in_place"]],
      );
      w.here.hold = false;
      assert.equal(await code(CONFIDENTIAL, { at: "filing", filing: two }), "accepted");
      assert.deepEqual(left(w), []);
      assert.equal(C.docketExpungedUnderHold(w.docket, null, 10).expunged.length, 1);
    },

  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  "a filing of what somebody sent answers that the inbox holds what they wrote still, until it is expunged there":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const sent = { case: edition.case, edition: 1, as: "subject", name: OFFICE, contact: null } as const;
      const { receipt: item } = await w.done("stranger", C.sendToDocket, {
        ...sent,
        handed: { text: "We voted on it." },
      });
      const args = { states: response(edition) as never, rests: { item, stated: WEIGHED } };
      const { filing } = await w.done("dee", C.fileToDocket, args);
      const place = { at: "filing", filing } as const;
      assert.deepEqual(await expunge(w, place), { ok: true, value: { stillInInbox: [item] } });
      const gone = await w.ask("ann", expungeItem, { item, ground: UNLAWFUL, reason: WHY });
      assert.ok(gone.ok, JSON.stringify(gone));
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "why a claim was set aside goes, and the claim stays set aside": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const sent = { case: edition.case, edition: 1, as: "subject", name: OFFICE, contact: null } as const;
    const handed = { text: "We voted on it." };
    const { receipt: item } = await w.done("stranger", C.sendToDocket, { ...sent, handed });
    const place = { at: "claim", item } as const;
    const nothing = await expunge(w, place);
    assert.deepEqual(nothing.ok ? null : [nothing.code, nothing.items], ["nothing_there", [item]]);
    const reason = `${PRIVATE} wrote it, not the Port.`;
    await w.done("bo", C.setClaimAside, { item, because: "not_from_them", reason });
    assert.deepEqual(left(w), ["claim_reason"]);
    w.here.hold = true;
    assert.deepEqual(await expunge(w, place), { ok: true, value: { stillInInbox: [] } });
    assert.deepEqual(left(w), []);
    assert.deepEqual(
      C.docketExpungedUnderHold(w.docket, null, 10).expunged.map(({ what }) => what),
      [{ claim: item }],
    );
    const args = { states: response(edition) as never, rests: { item, stated: WEIGHED } };
    assert.equal(await w.refused("bo", C.fileToDocket, args), "submission_standing");
    assert.equal(
      await w.atDoor("dee", "expunge_from_docket", { places: [place], ground: UNLAWFUL }),
      "arguments_malformed",
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a filing taken up from a suggestion takes the suggestion's words with it": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const document = await w.read("The Gazette on the lease.\n");
    const from = { who: "other", name: "The Gazette" } as const;
    const words = `It quoted ${PRIVATE}.`;
    const about = { case: edition.case, edition: 1, document, kind: "reaction", from, why: "It is on it." } as const;
    const proposing = { request: null, proposal: { ...about, summary: words } as never };
    const { proposal } = await w.done("run", C.suggestResponse, proposing);
    const states = reaction(edition, { from, summary: { words, drafted: null } }) as never;
    const { filing } = await w.done("dee", C.takeUpResponse, {
      proposal: proposal as never,
      taken: { uptake: "as_proposed" },
      states,
    });
    assert.deepEqual([...left(w)].sort(), ["stated", "suggested"]);
    assert.ok((await expunge(w, { at: "filing", filing })).ok);
    assert.deepEqual(left(w), []);
    assert.equal((await w.shown(filing)).found, "assistant", "how it was taken up is kept");
  },

  "a suggestion's words go whether it is open or was decided": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const document = await w.read("We put the lease to a vote in committee.\n");
    const suggestion = {
      case: edition.case,
      edition: 1,
      document,
      kind: "response",
      from: { who: "subject", name: OFFICE },
      why: `${PRIVATE} signed it.`,
      summary: null,
    } as const;
    const suggest = async () =>
      String((await w.done("run", C.suggestResponse, { request: null, proposal: suggestion as never })).proposal);
    const first = await suggest();
    assert.equal((await expunge(w, { at: "suggestion", suggestion: first } as never)).ok, true);
    assert.deepEqual(left(w), []);
    assert.deepEqual(await w.done("dee", C.openSuggestedResponses, { request: null, ...PAGE }), []);
    const second = await suggest();
    await w.done("dee", C.setResponseAside, { proposal: second as never, reason: `${PRIVATE} did not.` });
    w.here.hold = true;
    assert.equal((await expunge(w, { at: "suggestion", suggestion: second } as never)).ok, true);
    assert.deepEqual(left(w), []);
    assert.deepEqual(
      C.docketExpungedUnderHold(w.docket, null, 10).expunged.map(({ what }) => what),
      [{ suggestion: second }],
    );
    const again = await expunge(w, { at: "suggestion", suggestion: second } as never);
    assert.equal(again.ok ? "accepted" : again.code, "nothing_there");
  },
});
