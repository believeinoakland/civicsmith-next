// What crosses the three pieces of the docket, which the tests of none can show by itself: something sent at the door,
// filed, listed and taken back; a document destroyed, a filing expunged and a copy of the team put back, each while an
// entry is being placed.
import assert from "node:assert/strict";
import { inboxItem } from "@civicsmith/intake-inbox";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { tombstones } from "@civicsmith/kernel-store";
import {
  DOCKET_PACKAGE,
  docketExpungedUnderHold,
  expungeFromDocket,
  fileToDocket,
  readFiling,
} from "@civicsmith/slice-docket";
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
  type LateDisclosure,
  type ListingAsked,
  placeEntry,
  registerLateDisclosures,
  type Signed,
  settleCaseNumbers,
  signingExpungedUnderHold,
} from "../../contract.ts";
import {
  deleted,
  deletionOf,
  inConflict,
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

/** Takes from a table that takes no removal the rows that a copy never had. */
function lacks({ storage: { sql } }: DurableObjectState, of: string, where = "true", ...values: readonly string[]) {
  const table = of.startsWith("published__") ? of : `meaning__${of}`;
  const guards = sql.exec("SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = ?", table);
  for (const { name } of guards.toArray()) sql.exec(`DROP TRIGGER "${name}"`);
  sql.exec(`DELETE FROM ${table} WHERE ${where}`, ...values);
}

/** Has the owner say what was published last of a case: what is held here, or an entry that a copy put back lacks. */
async function compared(w: Family, of: Id<"CASE">, edition: number, entry: number, lost: number | null = null) {
  const { text } = value(editionAsSigned(w.publication, { case: of, edition }));
  const last = lost === null ? value(docketEntryAt(w.publicDocket, of, entry)).sha256 : sha256("an entry lost");
  const [project, why] = [TIPS, "Our address shows it."];
  const said = { edition: { number: edition, sha256: sha256(text) }, entry: { number: lost ?? entry, sha256: last } };
  return (await w.done("bo", settleCaseNumbers, { case: of, project, ...said, why })).stand;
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
      const unfollowed = (of: string) => {
        for (const table of ["act", "session"]) lacks(state, `slice_docket__${table}`, "filing = ? AND act = 2", of);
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
      for (const table of ["placed", "sessions"]) lacks(state, `slice_docket_signing__${table}`);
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
      assert.deepEqual(await compared(w, other.case, 1, 1), { numbers: "sure" });
      assert.deepEqual((await prepared(w, receipt)).told.mayBeListedAs, [1]);
      // Whoever lists the second all the same is told no more of it, and of the first as before.
      await placed(w, { ...receipt, filing: letters[1] });
      assert.deepEqual((await prepared(w, receipt)).told.mayBeListedAs, [1]);
      assert.deepEqual(await owed(w, other.case), [letters[0]]);

      // The next copy lacks an entry itself, which it says was placed; and later ones, of which it says nothing.
      await w.pass(MINUTE);
      unfollowed(letters[1]);
      lacks(state, "published__slice_public_docket__entries", "case_id = ? AND entry = 2", other.case);
      putBack(state, w);
      await w.settle();
      const mayList = async () => {
        const { items } = await w.done("bo", docketOwes, { case: other.case, after: null, limit: 50 });
        return new Map(items.flatMap((one) => (one.owes === "filing" ? [[one.filing, one.mayBeListedAs]] : [])));
      };
      const [first, second] = letters;
      assert.deepEqual(
        await mayList(),
        new Map([
          [first, [1]],
          [second, [1, 2]],
        ]),
      );
      const lost = { numbers: "later_lost", edition: 1, entry: 3 };
      assert.deepEqual(await compared(w, other.case, 1, 1, 3), lost);
      await w.pass(MINUTE);
      const { filing: later } = await letterFiled(w, other.case, {}, "The lease was let in May.\n");
      assert.deepEqual(
        await mayList(),
        new Map([
          [first, [1, 3]],
          [second, [1, 2, 3]],
          [later, []],
        ]),
      );
      assert.deepEqual((await prepared(w, receipt)).told.mayBeListedAs, [1, 3]);
      assert.deepEqual((await prepared(w, { place: "filing", filing: later })).told.mayBeListedAs, []);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a disclosure that a copy put back tells nothing of is never taken for a member's in the same words, and may answer what came before it, on whichever edition":
    async (state, env) => {
      const w = await family(state, env);
      const { case: of, finding } = await published(w);
      const says = "One of us worked for the Port.";
      const words = { kind: "disclosure", case: of, edition: 1, says, drafted: null, origin: null } as const;
      const states = { ...words, reason: "It bears on the lease.", printed: null };
      const { filing } = await w.done("ann", fileToDocket, { states, rests: null });
      const lateNow = (key: string) => {
        const since = new Date(w.clock.now()).toISOString();
        return { key, code: "gap_found" as ForeignCode, values: {}, since } as unknown as LateDisclosure;
      };
      const late = [lateNow("answered"), lateNow("before")];
      value(registerLateDisclosures(w.signing, async () => late));
      const before = await inConflict(w, finding.question, "The lease was put to a vote");
      await w.pass(MINUTE);
      const own = { place: "disclosure", case: of, edition: 1, says, drafted: null, document: null } as const;
      await placed(w, { ...own, answers: { late: "answered" } });
      await w.pass(MINUTE);
      // An entry answers for its case, so one on the edition before counts for this one.
      await publish(w, { project: TIPS, findings: [finding] }, of);
      // Its giver has the one answered as new.
      late[0] = lateNow("answered");
      late.push(lateNow("after"));
      const after = await inConflict(w, finding.question, "The lease was voted on twice");
      /** What is owed, each with whether it may be done already. */
      const mayBeDone = async () => {
        const { items } = await w.done("bo", docketOwes, { case: of, after: null, limit: 50 });
        const each = items.flatMap((one): readonly (readonly [string, boolean | readonly number[]])[] => {
          if (one.owes === "filing") return [[one.filing, one.mayBeListedAs]];
          if (one.owes === "contradiction") return [[one.candidate ?? "", one.mayBeDisclosed]];
          return one.owes === "late" ? [[one.late.key, one.mayBeDisclosed]] : [];
        });
        return new Map(each);
      };
      const known = [
        [filing, []],
        [before.candidate, false],
        [after.candidate, false],
        ["before", false],
        ["after", false],
      ] as const;
      assert.deepEqual(await mayBeDone(), new Map<string, unknown>(known));

      // The copy read who placed the entry before it was, and what it answered after.
      lacks(state, "slice_docket_signing__placed");
      putBack(state, w);
      await w.settle();
      // Until an owner has compared the numbers, an entry may be public that isn't here.
      const all = known.map(([one, may]) => [one, may === false ? true : may] as const);
      assert.deepEqual(await mayBeDone(), new Map<string, unknown>(all));
      assert.deepEqual(await compared(w, of, 2, 1), { numbers: "sure" });
      assert.deepEqual(await mayBeDone(), new Map<string, unknown>(known));

      // The next copy read neither.
      await w.pass(MINUTE);
      lacks(state, "slice_docket_signing__answered");
      putBack(state, w);
      await w.settle();
      await compared(w, of, 2, 1);
      const unsure = new Map<string, unknown>([
        [filing, [1]],
        [before.candidate, true],
        [after.candidate, false],
        ["answered", true],
        ["before", true],
        // Nothing keeps when a key was first given, so that this one came later can't be told.
        ["after", true],
      ]);
      assert.deepEqual(await mayBeDone(), unsure);

      // An entry comes to light that this copy lacks: it may be of all there was as the copy was put back.
      await compared(w, of, 2, 1, 2);
      await w.pass(MINUTE);
      const last = await inConflict(w, finding.question, "The lease was never put to a vote");
      unsure.set(filing, [1, 2]).set(after.candidate, true).set(last.candidate, false);
      assert.deepEqual(await mayBeDone(), unsure);
    },
});
