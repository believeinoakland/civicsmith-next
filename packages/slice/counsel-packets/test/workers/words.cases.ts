import assert from "node:assert/strict";
import * as store from "@civicsmith/kernel-store";
import { parseWorkProposalId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { aiIn, DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  askForTheories,
  assemblePacket,
  COUNSEL_PACKETS_PACKAGE,
  counselPacketsRebuild,
  exportPacket,
  expungeFromPackets,
  openTheories,
  packetsExpungedUnderHold,
  proposeTheory,
  readPacket,
  setTheoryAside,
  type TheoryProposal,
} from "../../contract.ts";
import { asking, assembled, holdsOf, LAWYER, next, theory, wrote } from "./saying.ts";
import { packetsOf, world } from "./world.ts";

const EVERY = { request: null, after: null, limit: 50 };
const AI = aiIn(TIPS);
const idOf = (proposal: unknown) => {
  const read = parseWorkProposalId(proposal);
  if (!read.ok) assert.fail("no proposal's id");
  return read.value;
};
/** Has somebody propose a theory about a question, and answers the proposal's id. */
async function proposed(w: World, who: Who, question: string, says: string, over: Partial<TheoryProposal> = {}) {
  const proposal = { project: TIPS, about: [{ question }], says, remedy: null, norms: [], why: "It fits.", ...over };
  return idOf((await w.done(who, proposeTheory, { request: null, proposal })).proposal);
}

export const Cases = casesObject({
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a theory the assistant proposes in a run over a project is that project's, though it says otherwise": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await opened(w, "Was the lease published?");
    const id = await proposed(w, AI, question, "A writ.", { project: null });
    const told = async (who: Who) =>
      (await w.done(who, openTheories, EVERY)).map(({ id, proposal }) => [id, proposal.project]);
    assert.deepEqual([await told("bo"), await told("cy")], [[[id, TIPS]], []]);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "a theory proposed waits for a member, and is taken into one packet, set aside before or not": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Was the lease published?");
    const about = [{ question }];
    const { request } = await w.done("ann", askForTheories, { project: TIPS, about });
    // The run that takes it on is over the project, or it could read nothing of that.
    assert.deepEqual([w.requests.at(-1)?.id, w.requests.at(-1)?.subject], [request, TIPS]);
    const listed = async (who: Who) => (await w.done(who, openTheories, EVERY)).map(({ id }) => id);
    const [one, two, third] = [
      await proposed(w, AI, question, "A writ."),
      await proposed(w, AI, question, "A claim in contract."),
      await proposed(w, "bo", question, "A petition."),
    ];
    assert.deepEqual(
      (await w.done("bo", openTheories, EVERY)).map(({ id, machine }) => [id, machine]),
      [
        [one, true],
        [two, true],
        [third, false],
      ],
    );
    // Nobody outside the project learns of one, nor sets it aside.
    assert.deepEqual(await listed("cy"), []);
    assert.equal(await w.refused("cy", setTheoryAside, { proposal: one, reason: null }), "proposal_unknown");

    // open, set aside: aside, apart from the open ones, until a packet takes it.
    await w.done("ann", setTheoryAside, { proposal: two, reason: "It was tried before." });
    assert.equal(await w.refused("ann", setTheoryAside, { proposal: two, reason: null }), "proposal_unknown");
    const naming = (proposal: string, says: string) => ({
      project: TIPS,
      about,
      theories: [theory(says, { proposal })],
    });
    const apart = async (who: Who, about: readonly string[] | null = null) =>
      (await w.done(who, openTheories, { ...EVERY, aside: true, about })).map((one) => [
        one.id,
        one.aside?.by,
        one.aside?.reason,
        one.taken?.by,
      ]);
    const ofTwo = [two, "ann", "It was tried before."];
    assert.deepEqual([await listed("bo"), await apart("bo")], [[one, third], [[...ofTwo, undefined]]]);
    assert.deepEqual([await apart("cy"), await apart("cy", [TIPS, question])], [[], []]);
    assert.deepEqual([(await apart("bo", [question])).length, await apart("bo", [DUES])], [1, []]);
    await w.done("bo", assemblePacket, asking(naming(two, "A claim in contract.")));
    assert.equal(
      await w.refused("ann", assemblePacket, asking(naming(two, "A claim in contract."))),
      "proposal_unknown",
    );
    assert.deepEqual([await listed("ann"), await apart("ann")], [[one, third], [[...ofTwo, "bo"]]]);
    // open, taken: taken, and named again by its packet alone.
    const first = await assembled(w, naming(one, "A writ."));
    assert.deepEqual(
      holdsOf(first).theories.map(({ by, machine, proposal }) => [by, machine, proposal]),
      [["ai-1", true, one]],
    );
    assert.deepEqual(await listed("ann"), [third]);
    assert.equal(await w.refused("ann", setTheoryAside, { proposal: one, reason: null }), "proposal_unknown");
    assert.equal(await w.refused("ann", assemblePacket, asking(naming(one, "A writ."))), "proposal_unknown");
    const { packet: second } = await w.done("bo", assemblePacket, next(first, { ...naming(one, "A writ, edited.") }));
    assert.deepEqual(
      holdsOf(second).theories.map(({ says, machine }) => [says.words, machine]),
      [["A writ, edited.", true]],
    );
    // Given back with no proposal named, it is still the machine's, and a colleague's stays theirs.
    const again = { about, theories: [theory("A writ, edited."), theory("Bo's own.")] };
    const { packet: colleague } = await w.done("bo", assemblePacket, next(second, again));
    const { packet: last } = await w.done("ann", assemblePacket, next(colleague, again));
    assert.deepEqual(
      holdsOf(last).theories.map(({ by, machine }) => [by, machine]),
      [
        ["ai-1", true],
        ["bo", false],
      ],
    );
    // Of two packets that name one theory at once, one takes it.
    const both = await Promise.all(
      [1, 2].map(() => w.refused("ann", assemblePacket, asking(naming(third, "A petition.")))),
    );
    assert.deepEqual(both.sort(), ["accepted", "proposal_unknown"]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "all that one version's member wrote goes with its act, and of a proposal with it; a hold stops one ground alone":
    async (state, env) => {
      const w = world(state, env);
      const question = await opened(w, "Was the lease published?");
      const SECRET = "Zanzibar";
      const said = wrote(`${SECRET} is named here.`);
      const taken = await proposed(w, AI, question, said.words);
      const packet = await assembled(w, {
        ...{ project: TIPS, for: "defense", about: [{ question }], reason: said, brief: said },
        ...{ challenged: [{ statement: said, findings: [] }], counsel: { ...LAWYER, name: SECRET } },
        theories: [theory(said.words, { remedy: said, proposal: taken })],
      });
      const { packet: kept } = await w.done("ann", assemblePacket, next(packet, { about: [{ question }] }));
      const proposal = await proposed(w, AI, question, said.words);
      await w.done("ann", setTheoryAside, { proposal, reason: `${SECRET} again.` });
      const what = [{ act: packet.why.act }, { proposal }];
      const confidential = { ground: "confidential" } as const;
      const removing = { what, ground: confidential, reason: "It names somebody." };

      assert.equal(await w.refused("cy", expungeFromPackets, removing), "nothing_there");
      assert.equal(
        await w.refused("ann", expungeFromPackets, { ...removing, reason: "https://a.example/x" }),
        "text_malformed",
      );
      const unlisted = { ground: "lawful_demand", demandKind: "a_whim", demand: "1" } as const;
      assert.equal(
        await w.refused("ann", expungeFromPackets, { ...removing, ground: unlisted }),
        "demand_kind_unlisted",
      );
      assert.equal(await w.refused("ann", expungeFromPackets, removing, { password: null }), "password_required");
      // A hold over the packet stops the whole act, so nothing of either goes.
      w.here.hold = packet.packet;
      assert.equal(await w.refused("ann", expungeFromPackets, removing), "hold_in_place");
      w.here.hold = null;
      assert.equal(await w.refused("ann", expungeFromPackets, removing), "hold_unknown");
      assert.ok(w.keeps(COUNSEL_PACKETS_PACKAGE, SECRET).length > 0);
      w.here.hold = true;
      const unlawful = { ...removing, ground: { ground: "unlawful_to_hold" } } as const;
      await w.done("ann", expungeFromPackets, unlawful);
      assert.deepEqual(w.keeps(COUNSEL_PACKETS_PACKAGE, SECRET), []);
      // Asked again after a stop, it finds nothing left and tells of no second removal.
      await w.done("ann", expungeFromPackets, unlawful);
      const { removed, next: end } = packetsExpungedUnderHold(packetsOf(w), null, 10);
      assert.deepEqual(
        removed.map(({ over, project, ground, by, hold }) => [over, project, ground, by, hold]),
        [
          [packet.packet, TIPS, "unlawful_to_hold", "ann", "in_place"],
          [null, TIPS, "unlawful_to_hold", "ann", "in_place"],
        ],
      );
      assert.deepEqual(packetsExpungedUnderHold(packetsOf(w), end, 10), { removed: [], next: end });

      const { packet: emptied } = await w.done("bo", readPacket, { packet: packet.packet, version: 1 });
      const holds = holdsOf(emptied);
      const gone = { act: packet.why.act, words: null, drafted: null };
      assert.deepEqual(
        [emptied.counsel, emptied.why, holds.brief, holds.challenged[0]?.statement],
        ["expunged", gone, gone, gone],
      );
      assert.deepEqual([holds.theories[0]?.says, holds.theories[0]?.remedy], [gone, gone]);
      assert.equal(
        (await w.done("bo", readPacket, { packet: packet.packet, version: 2 })).packet.why.words,
        kept.why.words,
      );
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back has every packet as it was, and its feed of removals goes on past the last position": async (
    state,
    env,
  ) => {
    let w = world(state, env);
    const question = await opened(w, "Was the lease published?");
    const one = await proposed(w, AI, question, "A writ.");
    const left = await proposed(w, AI, question, "A petition.");
    const about = [{ question }];
    const packet = await assembled(w, { project: TIPS, about, theories: [theory("A writ.", { proposal: one })] });
    const other = await assembled(w, { project: TIPS, about, reason: wrote("Another.") });
    w.here.hold = true;
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeFromPackets, { what: [{ act: other.why.act }], ground, reason: "It may not be held." });
    const before = packetsExpungedUnderHold(packetsOf(w), null, 10);
    const taken = takeCopy(store as never, state, w.store, "ann");
    await state.storage.sync();
    await state.storage.deleteAll();
    w = world(state, env);
    await state.storage.sync();
    putBack(store as never, w.store, "ann", taken);
    w.here.hold = true;
    assert.equal(rebuilt(counselPacketsRebuild(packetsOf(w))), 1);
    assert.deepEqual((await w.done("ann", readPacket, { packet: packet.packet, version: 1 })).packet, packet);
    assert.deepEqual(await w.done("ann", openTheories, EVERY), []);
    assert.equal(await w.refused("ann", setTheoryAside, { proposal: left, reason: null }), "proposal_unknown");
    // The theory taken is the packet's own still, though its proposal didn't travel.
    const { packet: later } = await w.done(
      "ann",
      assemblePacket,
      next(packet, { about, theories: [theory("A writ.", { proposal: one })] }),
    );
    assert.equal(holdsOf(later).theories[0]?.machine, true);
    await w.done("ann", expungeFromPackets, { what: [{ act: later.why.act }], ground, reason: "It may not be held." });
    const after = packetsExpungedUnderHold(packetsOf(w), before.next, 10);
    assert.deepEqual(
      after.removed.map(({ over }) => over),
      [packet.packet],
    );
  },

  // canon:343836 — A write over a stale base is never silently applied
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a version made over words expunged since is refused, and one made over the packet as it is now is kept": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await opened(w, "Was the lease published?");
    const about = [{ question }];
    const proposal = await proposed(w, AI, question, "Zanzibar owes it.");
    const stated = { about, reason: wrote("Zanzibar."), theories: [theory("Zanzibar owes it.", { proposal })] };
    const read = await assembled(w, { project: TIPS, ...stated });
    w.here.hold = false;
    const ground = { ground: "unlawful_to_hold" } as const;
    const what = [{ act: read.why.act }, { proposal }];
    await w.done("bo", expungeFromPackets, { what, ground, reason: "It may not be held." });
    assert.equal(await w.refused("ann", assemblePacket, next(read, stated)), "packet_moved");
    assert.deepEqual(w.keeps(COUNSEL_PACKETS_PACKAGE, "Zanzibar"), []);
    const { packet: now } = await w.done("ann", readPacket, { packet: read.packet, version: null });
    const { packet: second } = await w.done("ann", assemblePacket, next(now, { about }));
    assert.equal(second.version, 2);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a theory taken on other norms than proposed is kept as edited, and one hidden is no place to read on from": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { question, norm } = await oneOfEach(w);
    const hidden = await proposed(w, "ann", question, "A claim.", { project: DUES });
    const [one, two] = [
      await proposed(w, AI, question, "A writ.", { norms: [norm] }),
      await proposed(w, "bo", question, "A petition.", { project: null }),
    ];
    const after = async (proposal: string) =>
      (await w.done("bo", openTheories, { ...EVERY, after: proposal })).map(({ id }) => id);
    assert.deepEqual([await after(hidden), await after(one)], [[], [two]]);
    const taking = (proposal: string, norms: readonly string[]) => ({
      ...{ project: TIPS, about: [{ question }], theories: [theory("A writ.", { proposal, norms })] },
    });
    const first = await assembled(w, taking(one, []));
    const kept = (how: string) => w.keeps(COUNSEL_PACKETS_PACKAGE, how).length > 0;
    assert.deepEqual([kept("as_proposed"), kept("edited")], [false, true]);
    assert.equal(holdsOf(first).theories[0]?.machine, true);
    // Once taken, a proposal goes by the packet that took it: for whoever may not know of that, it is gone.
    const open = await proposed(w, "bo", question, "A tort claim.", { project: null });
    const more = [theory("A writ.", { proposal: one }), theory("A claim in tort.", { proposal: open })];
    const about = [{ question }];
    await w.done("ann", assemblePacket, next(first, { about, theories: more }));
    w.here.hold = true;
    const ground = { ground: "unlawful_to_hold" } as const;
    const removing = { what: [{ proposal: open }], ground, reason: "It may not be held." };
    assert.equal(await w.refused("dee", expungeFromPackets, removing), "nothing_there");
    await w.done("ann", expungeFromPackets, removing);
    assert.deepEqual(w.keeps(COUNSEL_PACKETS_PACKAGE, "A tort claim."), []);
    assert.deepEqual(
      packetsExpungedUnderHold(packetsOf(w), null, 10).removed.map(({ over, project }) => [over, project]),
      [[first.packet, TIPS]],
    );
    // A purge of the packet takes what it took with it, and leaves what waits.
    w.here.hold = false;
    await w.purge(first.packet);
    assert.deepEqual(w.keeps(COUNSEL_PACKETS_PACKAGE, "A writ."), []);
    assert.ok(w.keeps(COUNSEL_PACKETS_PACKAGE, "A petition.").length > 0);
    // What it is about is purged: it is still told of, and what it says can still be removed for good.
    await w.purge(question);
    assert.deepEqual(
      (await w.done("dee", openTheories, EVERY)).map(({ id }) => id),
      [two],
    );
    await w.done("dee", expungeFromPackets, { ...removing, what: [{ proposal: two }] });
    assert.deepEqual(w.keeps(COUNSEL_PACKETS_PACKAGE, "A petition."), []);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a file made while its words are expunged carries none of them": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Was the lease published?");
    const { packet, why } = await assembled(w, { about: [{ question }], reason: wrote("Zanzibar is named here.") });
    w.here.hold = false;
    const told = "what_leaves_cannot_be_revoked";
    const done: string[] = [];
    await state.storage.sync();
    const [{ text }] = await Promise.all([
      w
        .atOnce("bo", exportPacket, { packet, version: 1, credit: { level: "team" }, told })
        .finally(() => done.push("the file")),
      w
        .atOnce("ann", expungeFromPackets, {
          ...{ what: [{ act: why.act }], ground: { ground: "confidential" }, reason: "It names somebody." },
        })
        .finally(() => done.push("the expunging")),
    ]);
    assert.deepEqual(done, ["the expunging", "the file"], "the words went while the file was made");
    assert.doesNotMatch(text, /Zanzibar/);
  },
});
