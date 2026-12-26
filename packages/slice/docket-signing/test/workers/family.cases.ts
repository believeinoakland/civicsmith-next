// What crosses the three pieces of the docket, which the tests of none can show by itself: something sent at the door,
// filed, listed and taken back; a document destroyed, a filing expunged and a copy of the team put back, each while an
// entry is being placed.
import assert from "node:assert/strict";
import { inboxItem } from "@civicsmith/intake-inbox";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { tombstones } from "@civicsmith/kernel-store";
import { DOCKET_PACKAGE, docketExpungedUnderHold, expungeFromDocket, readFiling } from "@civicsmith/slice-docket";
import {
  docketInboxExpungedUnderHold,
  fileSubmission,
  sendToDocket,
  suggestResponse,
  takeUpResponse,
} from "@civicsmith/slice-docket-inbox";
import { docketEntryAt, publicDocketRebuild } from "@civicsmith/slice-public-docket";
import { dropCarried, editionAsSigned, readPublishedFile } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value } from "@civicsmith/world-docket";
import { fileOf, MINUTES, OFFICE, publish, published } from "@civicsmith/world-docket/cases";
import {
  DOCKET_SIGNING_PACKAGE,
  docketOwes,
  type ListingAsked,
  placeEntry,
  type Signed,
  settleCaseNumbers,
  signingExpungedUnderHold,
} from "../../contract.ts";
import {
  deleted,
  deletionOf,
  LETTER,
  letterFiled,
  placed,
  prepared,
  preparedAndSigned,
  standing,
  stoppedAt,
  told,
  uncited,
  unprepared,
} from "./support.ts";
import { type Family, family } from "./world.ts";

const MINUTE = 60_000;
const RANGE = { offset: 0, length: 100 };
const FROM = { who: "subject", name: OFFICE } as const;

/** What a member states of a response by the office a case is about, to be public. */
const answering = (w: Family, of: Id<"CASE">) =>
  ({
    case: of,
    edition: 1,
    reason: "They answered the case.",
    kind: "response",
    from: FROM,
    received: w.today(),
    origin: "sent to this docket",
    contests: true,
    namesPrivatePerson: false,
    where: { on: "public" },
    inPlaceOf: null,
    homeDetails: "none",
  }) as const;
/** What the office sends at the door about a case's first edition, filed by a member: its receipt and its filing. */
async function answered(w: Family, of: Id<"CASE">, text: string) {
  const sent = { case: of, edition: 1, as: "subject", name: OFFICE, handed: { text }, contact: null } as const;
  const { receipt } = await w.done("guest-1", sendToDocket, sent);
  const stated = {
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
  } as const;
  const { filing } = await w.done("dee", fileSubmission, { item: receipt, stated, states: answering(w, of) });
  await w.settle();
  return { receipt, filing };
}
const standsNow = async (w: Family, filing: string) => (await w.done("ann", readFiling, { filing })).stands;
const owed = async (w: Family, of: string) =>
  (await w.done("bo", docketOwes, { case: of, after: null, limit: 50 })).items.map((one) =>
    one.owes === "filing" ? one.filing : one.owes,
  );
const readable = async (w: Family, text: string) => (await readPublishedFile(w.publication, fileOf(text), RANGE)).ok;

/** Has an owner's signed listing placed by a call that is stopped once the public docket has the entry, before the
 *  commit here that follows it. */
async function stoppedBetween(
  { storage }: DurableObjectState,
  w: Family,
  of: Id<"CASE">,
  entry: number,
  signed: Signed<ListingAsked>,
): Promise<void> {
  const usual = storage.transactionSync;
  let isInside = false;
  Object.defineProperty(storage, "transactionSync", {
    configurable: true,
    value: (work: () => unknown) => {
      if (isInside) return Reflect.apply(usual, storage, [work]);
      isInside = true;
      try {
        if (docketEntryAt(w.publicDocket, of, entry).ok) throw new Error("the instance is stopped");
        return Reflect.apply(usual, storage, [work]);
      } finally {
        isInside = false;
      }
    },
  });
  try {
    await assert.rejects(w.ask("bo", placeEntry, signed), /the instance is stopped/);
  } finally {
    Reflect.deleteProperty(storage, "transactionSync");
  }
}

/** Leaves of what is held here what a copy of the team brings back: nothing of the tables of a placing that never leave,
 *  and the public docket knowing that a copy was put back. */
function putBack({ storage }: DurableObjectState, w: Family): void {
  const scoped = (of: string) => `meaning__${of.replace("@civicsmith/", "").replaceAll("-", "_")}`;
  for (const { name, tables } of [DOCKET_PACKAGE, DOCKET_SIGNING_PACKAGE])
    for (const table of tables)
      if (table.exportClass === "never" && ["placing", "under_way", "carried"].includes(table.name))
        storage.sql.exec(`DELETE FROM ${scoped(name)}__${table.name}`);
  publicDocketRebuild(w.publicDocket).rebuild(null);
}

export const Cases = casesObject({
  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "what somebody sent at the door is listed as they sent it, over a stop between its two commits, and then taken back":
    async (state, env) => {
      const w = await family(state, env);
      const { case: of } = await published(w);
      const { receipt, filing } = await answered(w, of, LETTER);
      assert.equal((await w.done("dee", inboxItem, { item: receipt })).status, "handled");
      assert.deepEqual(await owed(w, of), [filing]);

      const signed = await preparedAndSigned(w, { place: "filing", filing });
      await stoppedBetween(state, w, of, 1, signed);
      const { body } = value(docketEntryAt(w.publicDocket, of, 1)).says.entry;
      assert.ok(body.kind === "response" && body.from.name === OFFICE);
      assert.deepEqual([body.from, await readable(w, LETTER)], [FROM, true]);
      assert.deepEqual(await standing(w, of), [[1, "filing", "going_on"]]);
      assert.equal((await standsNow(w, filing)).is, "placing");
      await w.pass(2 * MINUTE);
      assert.deepEqual(await standing(w, of), [[1, "filing", "placed"]]);
      assert.deepEqual(await standsNow(w, filing), { is: "placed", entry: 1, takenBackBy: null });
      assert.deepEqual(await owed(w, of), []);

      await placed(w, { place: "take_back", case: of, entry: 1, reason: "It was listed under the wrong edition." });
      assert.deepEqual(await standsNow(w, filing), { is: "placed", entry: 1, takenBackBy: 2 });
      assert.deepEqual(await owed(w, of), [filing]);
    },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  "a document destroyed in the edition that a response answers goes out by no entry then being placed, on any docket":
    async (state, env) => {
      const w = await family(state, env);
      const document = await w.fetched("minutes", MINUTES);
      const finding = await w.claimed("lease", "The lease was approved without a vote", MINUTES, { document });
      const { case: of } = await publish(w, { project: TIPS, findings: [{ ...finding, office: OFFICE }] });
      const other = await publish(w, { project: TIPS, findings: [(await uncited(w)).finding] });
      // The office answers with the very minutes the edition rests on, and another case is to disclose them.
      const { filing } = await answered(w, of, MINUTES);
      const listing = { place: "filing", filing } as const;
      const disclosing = {
        place: "disclosure",
        case: other.case,
        edition: 1,
        says: "We held these minutes before we asked for them.",
        drafted: null,
        document: {
          document,
          origin: null,
          printed: { is: "none" },
        },
        answers: null,
      } as const;
      await stoppedAt(w, 2, placeEntry, await preparedAndSigned(w, listing));
      await stoppedAt(w, 2, placeEntry, await preparedAndSigned(w, disclosing));
      const { told } = await deleted(w, deletionOf(of, { material: fileOf(MINUTES), from: 1 }));
      assert.deepEqual(told.stays, [], "nothing that isn't public yet is said to stay");
      await w.pass(2 * MINUTE);
      assert.deepEqual(await standing(w, of), [
        [1, "deletion", "placed"],
        [1, "filing", "stopped", "entry_stale"],
      ]);
      assert.deepEqual(await standing(w, other.case), [[1, "disclosure", "stopped", "material_unlawful"]]);
      assert.equal(await readable(w, MINUTES), false);
      const barred = [
        ["case", of],
        ["entry", 1],
      ];
      assert.deepEqual(await unprepared(w, listing), { code: "material_unlawful", tells: barred.slice(1) });
      assert.deepEqual(await unprepared(w, disclosing), { code: "material_unlawful", tells: barred });
      assert.deepEqual(await owed(w, of), [filing], "the response is owed all the same");
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a filing expunged under a hold takes its suggestion and the entry being placed with it, and is told of once": async (
    state,
    env,
  ) => {
    const w = await family(state, env);
    const { case: of } = await published(w);
    const document = await w.read(LETTER);
    const proposal = {
      case: of,
      edition: 1,
      document,
      kind: "response",
      from: FROM,
      why: "It answers the case.",
      summary: null,
    } as const;
    const { proposal: suggestion } = await w.done("run", suggestResponse, { request: null, proposal });
    const { filing } = await w.done("dee", takeUpResponse, {
      proposal: suggestion ?? assert.fail("nothing is suggested"),
      taken: { uptake: "as_proposed" },
      states: answering(w, of),
      came: null,
    });
    await stoppedAt(w, 2, placeEntry, await preparedAndSigned(w, { place: "filing", filing }));
    const suggestionsGone = () =>
      tombstones(w.inboxStore, 0, 1000).tombstones.flatMap(({ key }) => key.suggestion ?? []);
    const expunging = (ground: "confidential" | "unlawful_to_hold") =>
      w.refused("ann", expungeFromDocket, {
        places: [{ at: "filing", filing }],
        ground: { ground },
        reason: "It names somebody who has no part in this.",
      });

    w.here.hold = true;
    assert.equal(await expunging("confidential"), "hold_in_place");
    assert.deepEqual([suggestionsGone(), await standing(w, of)], [[], [[1, "filing", "going_on"]]]);
    assert.equal(await expunging("unlawful_to_hold"), "accepted");
    assert.deepEqual(suggestionsGone(), [suggestion]);
    assert.deepEqual(await standing(w, of), [[1, "filing", "stopped", "filing_barred"]]);
    await w.pass(2 * MINUTE);
    assert.equal(docketEntryAt(w.publicDocket, of, 1).ok, false);
    assert.equal(value(await dropCarried(w.publication, fileOf(LETTER))), "not_held", "its file went already");
    assert.deepEqual(
      docketExpungedUnderHold(w.docket, null, 10).expunged.map((one) => [one.filing, one.over, one.hold]),
      [[filing, document, "in_place"]],
    );
    assert.deepEqual(docketInboxExpungedUnderHold(w.docketInbox, null, 10).expunged, []);
    assert.deepEqual(signingExpungedUnderHold(w.signing, null, 10).expunged, []);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "a copy of the team put back that was taken between a placing's two commits has the response listed once, and any placing not public yet is gone from it":
    async (state, env) => {
      const w = await family(state, env);
      const [{ case: of }, other] = [await published(w), await published(w)];
      const { filing } = await answered(w, of, LETTER);
      const signed = await preparedAndSigned(w, { place: "filing", filing });
      await stoppedBetween(state, w, of, 1, signed);
      const granting = {
        place: "standing_granted",
        case: other.case,
        edition: 1,
        holder: "Tenants' Union",
        reason: "Asked.",
      } as const;
      await stoppedAt(w, 2, placeEntry, await preparedAndSigned(w, granting));
      putBack(state, w);
      await w.settle();
      assert.deepEqual(await standing(w, of), [[1, "filing", "placed"]]);
      assert.deepEqual(await standsNow(w, filing), { is: "placed", entry: 1, takenBackBy: null });
      assert.deepEqual(await owed(w, of), ["numbers"]);
      assert.deepEqual(await standing(w, other.case), []);

      // Once an owner has said that nothing later was published, the docket goes on after what the copy holds.
      const { text } = value(editionAsSigned(w.publication, { case: of, edition: 1 }));
      const { stand } = await w.done("bo", settleCaseNumbers, {
        case: of,
        project: TIPS,
        edition: { number: 1, sha256: sha256(text) },
        entry: { number: 1, sha256: sha256(signed.text) },
        why: "Nothing later is at our address.",
      });
      assert.deepEqual([stand, await owed(w, of)], [{ numbers: "sure" }, []]);
      assert.equal((await unprepared(w, { place: "filing", filing })).code, "filing_settled");
      assert.equal((await placed(w, { ...granting, case: of })).entry, 2);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
  "a copy of the team put back whose docket was read before a response was followed, and its placings before or after, owes it no more, or says that it may be listed":
    async (state, env) => {
      const w = await family(state, env);
      const [{ case: of }, other] = [await published(w), await published(w)];
      const { filing } = await answered(w, of, LETTER);
      await placed(w, { place: "filing", filing });
      // Of two letters of one day, each to go as a receipt, no receipt says which it is of.
      const naming = { namesPrivatePerson: true };
      const letters = [
        (await letterFiled(w, other.case, naming, "Our clerk Ada Reyes was there.\n")).filing,
        (await letterFiled(w, other.case, naming, "Our clerk Ada Reyes was not there.\n")).filing,
      ] as const;
      const receipt = {
        place: "receipt",
        filing: letters[0],
        reason: "It names somebody with no part in this.",
      } as const;
      await placed(w, receipt);
      const { sql } = state.storage;
      const lacks = (table: string, where: string, ...values: readonly string[]) => {
        // Such a table takes no removal, and the copy never had the row.
        const guards = sql.exec("SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = ?", table);
        for (const { name } of guards.toArray()) sql.exec(`DROP TRIGGER "${name}"`);
        sql.exec(`DELETE FROM ${table} WHERE ${where}`, ...values);
      };
      const unfollowed = (of: string) => {
        for (const table of ["act", "session"]) lacks(`meaning__slice_docket__${table}`, "filing = ? AND act = 2", of);
      };
      unfollowed(filing);
      assert.equal((await standsNow(w, filing)).is, "to_place");
      putBack(state, w);
      await w.settle();
      assert.deepEqual(await standsNow(w, filing), { is: "placed", entry: 1, takenBackBy: null });
      assert.deepEqual(await owed(w, of), ["numbers"]);

      // The next copy has no placing's row either.
      await w.pass(MINUTE);
      for (const one of [filing, letters[0]]) unfollowed(one);
      for (const table of ["placed", "sessions", "brought"]) lacks(`meaning__slice_docket_signing__${table}`, "true");
      putBack(state, w);
      await w.settle();
      assert.deepEqual(await standsNow(w, filing), { is: "placed", entry: 1, takenBackBy: null });
      const { history } = await w.done("ann", readFiling, { filing });
      assert.deepEqual(
        history.slice(1).map((one) => [one.did, one.by]),
        [["placed", null]],
      );
      assert.deepEqual([await standing(w, of), await owed(w, of)], [[], ["numbers"]]);

      const { items } = await w.done("bo", docketOwes, { case: other.case, after: null, limit: 50 });
      const unsure = items.flatMap((one) => (one.owes === "filing" ? [[one.filing, one.mayBeListedAs]] : []));
      assert.deepEqual(new Map(unsure as [string, readonly number[]][]), new Map(letters.map((one) => [one, [1]])));
      const listing = (await told(w, "bo")).filter(({ summary }) => summary.code === "listing_unsure");
      assert.deepEqual(
        listing.map(({ summary, detail }) => [summary.values.entries, detail.code]),
        letters.map(() => ["1", "response_owed"]),
      );
      const { text } = value(editionAsSigned(w.publication, { case: other.case, edition: 1 }));
      const last = value(docketEntryAt(w.publicDocket, other.case, 1));
      await w.done("bo", settleCaseNumbers, {
        case: other.case,
        project: TIPS,
        edition: { number: 1, sha256: sha256(text) },
        entry: { number: 1, sha256: last.sha256 },
        why: "Nothing later is at our address.",
      });
      assert.deepEqual((await prepared(w, receipt)).told.mayBeListedAs, [1]);
      // Whoever lists the second all the same is told no more of it, and of the first as before.
      await placed(w, { ...receipt, filing: letters[1] });
      assert.deepEqual((await prepared(w, receipt)).told.mayBeListedAs, [1]);
      assert.deepEqual(await owed(w, other.case), [letters[0]]);
    },
});
