// A leg on a passage as its document is published again or read again, and as a member narrows it.
import assert from "node:assert/strict";
import { judgeBytes, releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { bytesOf, DAY, inDocument, MINUTE, onQuestion, PARA, text, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const VOTE = "The Board approved the lease of pier one without a vote on Tuesday.";
const FEES = "The fee for the pier is 4,200 dollars a year, paid in May.";
const reason = "It bears on the claim.";
const LIVE = { in: "live" } as const;
const beside = (version: string, name: string) =>
  ({ in: "version", version, name, description: "One leg moved." }) as const;

/** A page captured, cited by ann, and captured again a day later as given. */
async function published(w: World, ...then: readonly string[]) {
  const document = await w.fetched("ann", "minutes", text(VOTE, FEES));
  const { question } = await w.open(LEASE, { about: [{ document }] }, "bo");
  const { leg } = await w.cite(question, inDocument(document, PARA(0)));
  await w.settle();
  w.clock.advance(DAY);
  const newer = await w.fetched("bo", "minutes", text(...then));
  await w.settle();
  return { document, newer, question, leg };
}
const codes = async (w: World, who: "ann" | "bo") => (await w.items(who)).map((one) => one.summary.code);
const noticed = (w: World, question: string, leg: string, version: string | null = null, who: "ann" | "bo" = "ann") =>
  w.done(who, C.newerCopiesNoticed, { question, version, leg });

export const Cases = casesObject({
  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  "whoever cited a passage is told once of a newer copy that changed it, and adopts it by an act": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { document, newer, question, leg } = await published(w, VOTE.replace("Tuesday", "Monday"), FEES);
    assert.deepEqual([await codes(w, "ann"), await codes(w, "bo")], [["changed"], []]);
    const [one] = await noticed(w, question, leg);
    assert.deepEqual([one?.document, one?.survives?.grade], [newer, "C"]);
    const adopt = (given: object = {}) =>
      w.refused("ann", C.adoptNewerCopy, {
        question,
        leg,
        where: LIVE,
        document: newer,
        place: PARA(0),
        limited: false,
        ...given,
      });
    assert.equal(await adopt({ document }), "not_a_newer_copy");
    assert.equal(await adopt({ place: PARA(9) }), "place_outside");
    assert.equal(await adopt(), "accepted");
    const [now] = (await w.shown(question)).basis.legs;
    assert.ok(now?.target.kind === "content" && now.target.document === newer);
    assert.deepEqual(await codes(w, "ann"), []);
    const { items } = await w.done("bo", C.questionHistory, { question, after: null, limit: 1 });
    assert.equal(items[0]?.did, "newer_copy_adopted");
  },
  "nothing is said of a newer copy that holds the passage, and one kept as cited closes its notice for good": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const same = await published(w, FEES, "A new line.", VOTE);
    assert.deepEqual([await codes(w, "ann"), await noticed(w, same.question, same.leg)], [[], []]);
    const keep = { question: same.question, leg: same.leg, document: same.newer, reason };
    assert.equal(await w.refused("ann", C.keepCited, keep), "nothing_to_keep");
    w.clock.advance(DAY);
    const gone = await w.fetched("ann", "minutes", text("The page was taken down."));
    await w.settle();
    assert.deepEqual(await codes(w, "ann"), ["not_found"]);
    assert.equal(await w.refused("ann", C.keepCited, { ...keep, leg: "none" }), "leg_unknown");
    assert.equal(await w.refused("ann", C.keepCited, { ...keep, document: gone }), "accepted");
    await w.pass(DAY);
    assert.deepEqual(await codes(w, "ann"), []);
    // Its citer gone, the question's asker is told of the next one instead.
    w.here.left.add("ann");
    await w.fetched("bo", "minutes", text("The page was taken down for good."));
    await w.settle();
    assert.deepEqual(await codes(w, "bo"), ["not_found"]);
  },

  // canon:rc826r — Narrowing is a member's act that writes a new version of the basis, one leg narrower
  // canon:fjkdhm — The machine may propose candidate passages for narrowing, and never narrows
  "a member narrows a leg to a part of its passage, in the live basis or in an account beside the one that holds it":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read(text(VOTE, FEES));
      const board = await w.entity("office", "Port Board");
      await w.mention(document, "Port Board", PARA(0));
      const { question } = await w.open(LEASE, { about: [{ entity: board }] });
      const { leg } = await w.cite(question, inDocument(document));
      const beneath = await w.open("Who sat on the Board?");
      const other = await w.cite(question, onQuestion(beneath.question));
      await w.version(question, "first", { claim: "x" });
      await w.attest(document, PARA(1));
      const parts = await w.done("run", C.narrowerParts, { question, version: null, leg });
      assert.deepEqual([parts.textRead, parts.truncated], [true, false]);
      assert.deepEqual(
        parts.parts.map((one) => [(one.place as { para: number }).para, one.because, one.wordsWider]),
        [
          [0, "mention", false],
          [1, "marked_by_member", false],
        ],
      );
      assert.equal(await w.refused("ann", C.narrowerParts, { question, version: null, leg: other.leg }), "no_passage");
      const narrow = (given: object = {}, who: "ann" | "run" = "ann") =>
        w.refused(who, C.narrowLeg, { question, leg, where: LIVE, place: PARA(0), ...given });
      assert.deepEqual(
        [
          await narrow({}, "run"),
          await narrow({ leg: "none" }),
          await narrow({ place: { kind: "nowhere", ref: "x" } }),
          await narrow({ place: null }),
          await narrow({ place: { kind: "document", ref: "document" } }),
          await narrow({ place: PARA(9) }),
          await narrow({ where: beside("none", "b") }),
          await narrow({ where: beside("first", "first") }),
        ],
        [
          "assistant_fenced",
          "leg_unknown",
          "place_malformed",
          "place_malformed",
          "not_narrower",
          "place_outside",
          "version_unknown",
          "version_name_refused",
        ],
      );
      const unread = await w.ask("ann", C.narrowLeg, { question, leg, where: LIVE, place: PARA(-1) });
      assert.deepEqual(unread, {
        ok: false,
        code: "place_malformed",
        items: [document],
        facts: [
          { name: "field", value: "para" },
          { name: "reason", code: "not_whole", owner: "@civicsmith/found-passages" },
        ],
      });
      const moved = await w.done("ann", C.narrowLeg, { question, leg, where: LIVE, place: PARA(0) });
      assert.deepEqual([moved.version, moved.leg.connection.letter], [null, "C"]);
      const made = await w.done("ann", C.narrowLeg, {
        question,
        leg,
        where: beside("first", "narrow"),
        place: PARA(1),
      });
      assert.equal(made.version, "narrow");
      const first = await w.done("ann", C.readVersion, { question, version: "first" });
      const narrower = await w.done("ann", C.readVersion, { question, version: "narrow" });
      assert.deepEqual(
        [first.basis.legs[0]?.leg, narrower.basis.legs[0]?.leg, narrower.basis.legs.length],
        [leg, made.leg.leg, 2],
      );
      await w.cite(question, inDocument(document));
      assert.equal(await narrow(), "leg_held");
    },

  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  "a leg held in several accounts is told of once, and one in an account hidden or rejected as that is brought back":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", "minutes", text(VOTE, FEES));
      const { question } = await w.open(LEASE, { about: [{ document }] });
      const { leg } = await w.cite(question, inDocument(document, PARA(0)));
      for (const name of ["shown", "hidden", "rejected"]) await w.version(question, name, { claim: "x" });
      const hide = (version: string, hidden: boolean) => w.done("ann", C.hideVersion, { question, version, hidden });
      const move = (to: "accepted" | "rejected") =>
        w.done("ann", C.moveVersion, { question, version: "rejected", to, reason });
      await hide("hidden", true);
      await move("rejected");
      await w.settle();
      w.clock.advance(DAY);
      const newer = await w.fetched("bo", "minutes", text(VOTE.replace("Tuesday", "Monday"), FEES));
      await w.settle();
      const told = async () => (await w.items("ann")).map((one) => [one.summary.code, one.id]);
      const [first] = await told();
      assert.deepEqual([await told(), first?.[0]], [[first], "changed"]);
      const counts = async (...at: readonly (string | null)[]) =>
        Promise.all(at.map(async (one) => (await noticed(w, question, leg, one)).length));
      assert.deepEqual(await counts(null, "shown", "hidden", "rejected"), [1, 1, 0, 0]);
      // With the others gone, the one brought back is what tells of it, and it is the same notice.
      await w.done("ann", C.withdrawLeg, { question, leg, reason });
      await hide("shown", true);
      assert.deepEqual(await told(), []);
      await hide("hidden", false);
      assert.deepEqual([await told(), await counts("shown", "hidden", "rejected")], [[first], [0, 1, 0]]);
      await hide("hidden", true);
      await move("accepted");
      assert.deepEqual(await told(), [first]);
      // One answered is answered for good, whichever account comes to hold the leg after.
      await w.done("ann", C.keepCited, { question, leg, document: newer, reason: null });
      await w.version(question, "after", { derivedFrom: "shown", legs: [leg] });
      await w.settle();
      assert.deepEqual(await told(), []);
    },
  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  // canon:rmtb4v — Silence is earned, and only a member re-points a reference
  "a newer copy that cannot be compared is told of as undetermined, and as it is once it can be": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", "minutes", text(VOTE, FEES));
    const { question } = await w.open(LEASE, { about: [{ document }] });
    const { leg } = await w.cite(question, inDocument(document, PARA(0)));
    await w.hold(text(VOTE, FEES));
    w.clock.advance(DAY);
    const newer = await w.fetched("bo", "minutes", text("The page was taken down."));
    await w.settle();
    assert.deepEqual(await codes(w, "ann"), ["undetermined"]);
    assert.deepEqual(await noticed(w, question, leg), [{ document: newer, survives: null }]);
    const { items } = await w.done("ann", standingHolds, { after: null, limit: 1 });
    for (const who of ["ann", "bo"] as const)
      await w.done(who, releaseHold, { hold: items[0]?.hold ?? "", reason: "I looked at it." });
    await w.settle();
    assert.deepEqual((await w.shown(question)).basis.legs[0]?.conditions, []);
    assert.deepEqual(await codes(w, "ann"), ["not_found"]);
  },
  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  "a text cleared is told of as that, never as read again, and the next reading is compared anew": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const said = text(VOTE, FEES);
    const document = await w.read(said);
    const { question } = await w.open(LEASE, { about: [{ document }] });
    const { leg } = await w.cite(question, inDocument(document, PARA(0)));
    await w.settle();
    /** Has the storage hold other bytes in the place of the file's, or its own again. */
    const store = async (bytes: Uint8Array) => {
      const { objects } = await env.FILES.list();
      for (const { key } of objects) if (key.includes(sha256(bytesOf(said)))) await env.FILES.put(key, bytes);
    };
    const told = async () =>
      (await w.items("ann")).map((one) => [one.summary.code, one.detail?.code, one.door?.length]);
    const conditions = async () => (await w.shown(question)).basis.legs[0]?.conditions.map((one) => one.what);
    const altered = async () => {
      await store(bytesOf(said.toUpperCase()));
      const now = new Date(w.clock.now()).toISOString() as Instant;
      w.clock.advance(MINUTE);
      const judged = await judgeBytes(w.safety, await w.as("scheduler"), document, null, now);
      assert.deepEqual(judged, { ok: true, value: "altered" });
    };
    await altered();
    // What is cited is of another chain than the reading to come has, and in other words.
    w.readOtherwise(document);
    const { sql } = state.storage;
    const [piece] = sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%slice_content%_piece'").toArray();
    sql.exec(`UPDATE "${piece?.name}" SET words = 'The Board let pier nine go.', digest = '${"a".repeat(64)}'`);
    await w.settle();
    const cleared = ["undetermined", "text_cleared", 1];
    assert.deepEqual([await told(), await conditions()], [[cleared], ["out_of_use", "text_cleared"]]);
    assert.equal(await w.refused("ann", C.keepCited, { question, leg, document, reason }), "accepted");
    assert.deepEqual(await told(), []);
    await store(bytesOf(said));
    await w.pass(2 * DAY);
    assert.deepEqual([await told(), await conditions()], [[["undetermined", "read_again", 2]], ["read_again"]]);
    await altered();
    await w.settle();
    assert.deepEqual(await told(), [cleared]);
  },
});
