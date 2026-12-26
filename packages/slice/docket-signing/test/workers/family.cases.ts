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
  restateFiling,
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

/** Leaves a filing as it stood before it was seen that its entry is public: it was filed, and nothing since. */
function unfollowed(state: DurableObjectState, filing: string): void {
  for (const table of ["act", "session"]) lacks(state, `slice_docket__${table}`, "filing = ? AND act = 2", filing);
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
  "a copy of the team put back whose docket was read before a response was followed, and its placings before or after, owes it no more":
    async (state, env) => {
      const w = await family(state, env);
      const { case: of } = await published(w);
      const { filing } = await answered(w, of, LETTER);
      await placed(w, { place: "filing", filing });
      unfollowed(state, filing);
      assert.equal((await standsNow(w, filing)).is, "to_place");
      putBack(state, w);
      await w.settle();
      assert.deepEqual(await standsNow(w, filing), { is: "placed", entry: 1, takenBackBy: null });
      assert.deepEqual(await owed(w, of), ["numbers"]);

      // The next copy has no placing's row either.
      await w.pass(MINUTE);
      unfollowed(state, filing);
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
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "what a copy put back can't tell of a docket is told as that, for each kind of thing and each sort of entry, until it ends":
    async (state, env) => {
      const w = await family(state, env);
      const { case: of, finding } = await published(w);
      const entries = "published__slice_public_docket__entries";
      const signing = (table: string) => `slice_docket_signing__${table}`;
      const says = "One of us worked for the Port.";
      const own = { place: "disclosure", case: of, says, drafted: null, document: null } as const;
      const listing = (filing: string) => ({ place: "filing", filing }) as const;
      const back = (entry: number) =>
        ({ place: "take_back", case: of, entry, reason: "It is of another case." }) as const;
      const letter = async (n: number) => (await letterFiled(w, of, {}, `We answer for the ${n}th time.\n`)).filing;
      const late = {
        key: "late",
        code: "gap_found" as ForeignCode,
        values: {},
        since: new Date(w.clock.now()).toISOString(),
      } as unknown as LateDisclosure;
      value(registerLateDisclosures(w.signing, async () => [late]));

      /** What is told of each thing: the entries that may list it with whether others may, or whether it may be
       *  disclosed; and what couldn't be looked for. */
      const names = new Map<string, string>();
      const now = async () => {
        const { items, untold } = await w.done("bo", docketOwes, { case: of, after: null, limit: 50 });
        const each = items.flatMap((one): readonly (readonly [string, unknown])[] => {
          if (one.owes === "numbers") return [];
          if ("mayBeListedAs" in one)
            return [
              [
                one.owes === "filing" ? (names.get(one.filing) ?? one.filing) : "edition",
                one.notAllNamed ? [...one.mayBeListedAs, "and more"] : one.mayBeListedAs,
              ],
            ];
          return [
            [one.owes === "late" ? one.late.key : (names.get(one.candidate ?? "") ?? "unseen"), one.mayBeDisclosed],
          ];
        });
        return { ...Object.fromEntries(each), untold };
      };
      const codes = async () => new Set((await told(w, "bo")).map((one) => one.summary.code));
      type Last = { readonly number: number; readonly sha256: string } | null;
      const saying = (its: Id<"CASE">, edition: number, entry: Last) => {
        const { text } = value(editionAsSigned(w.publication, { case: its, edition }));
        const why = "Our old address shows it.";
        return { case: its, project: TIPS, edition: { number: edition, sha256: sha256(text) }, entry, why };
      };
      const compared = async (last: Last) => (await w.done("bo", settleCaseNumbers, saying(of, 2, last))).stand;
      const lastOf = (number: number) => ({ number, sha256: value(docketEntryAt(w.publicDocket, of, number)).sha256 });

      // Of another case, a listing and its taking back, of which only the filing says anything.
      const { case: second } = await published(w);
      const again = (await letterFiled(w, second)).filing;
      await placed(w, listing(again));
      await placed(w, { ...back(1), case: second });
      const lastOfSecond = { number: 2, sha256: value(docketEntryAt(w.publicDocket, second, 2)).sha256 };

      // Two letters of one day, each to go as a receipt, and no receipt says which it is of; and a member's disclosure
      // in the words an owner uses for something else.
      const naming = { namesPrivatePerson: true };
      const ada = (await letterFiled(w, of, naming, "Our clerk Ada Reyes was there.\n")).filing;
      const reyes = (await letterFiled(w, of, naming, "Our clerk Ada Reyes was not there.\n")).filing;
      const stated = { kind: "disclosure", case: of, edition: 1, says, drafted: null, origin: null } as const;
      const states = { ...stated, reason: "It bears on the lease.", printed: null };
      const members = (await w.done("ann", fileToDocket, { states, rests: null })).filing;
      const before = (await inConflict(w, finding.question, "The lease was put to a vote")).candidate;
      for (const [id, name] of [
        [ada, "ada"],
        [reyes, "reyes"],
        [members, "member's"],
        [before, "before"],
      ] as const)
        names.set(id, name);
      await w.pass(MINUTE);
      const receipt = { place: "receipt", filing: ada, reason: "It names somebody with no part in this." } as const;
      await placed(w, receipt);
      await placed(w, { ...own, edition: 1, answers: { late: "late" } });
      await w.pass(MINUTE);
      await publish(w, { project: TIPS, findings: [finding] }, of);
      const after = (await inConflict(w, finding.question, "The lease was voted on twice")).candidate;
      names.set(after, "after");
      const whole = { reyes: [], "member's": [], edition: [], before: false, after: false, untold: [] };
      assert.deepEqual(await now(), whole);

      // Unnamed: the copy holds both entries, and nothing of who placed them or what they answered.
      for (const table of ["placed", "sessions", "answered"]) lacks(state, signing(table));
      unfollowed(state, ada);
      putBack(state, w);
      await w.settle();
      const more = "and more";
      assert.deepEqual(await now(), {
        ada: [1, more],
        reyes: [1, more],
        "member's": [2, more],
        edition: [more],
        before: true,
        after: true,
        late: true,
        untold: ["taken_back"],
      });
      const uncompared = await codes();
      for (const code of ["numbers_to_compare", "listing_unsure_more", "edition_unsure", "late_unsure"])
        assert.ok(uncompared.has(code), code);
      assert.ok(!uncompared.has("taken_back_unsure"), "the numbers are compared first");
      assert.deepEqual(await compared(lastOf(2)), { numbers: "sure" });
      const unnamed = { ada: [1], reyes: [1], "member's": [2], before: true, after: false, late: true };
      assert.deepEqual(await now(), { ...unnamed, edition: [], untold: [] });
      assert.deepEqual((await prepared(w, receipt)).told.mayBeListedAs, [1]);

      // Lacking: four entries of which nothing here tells, one that a row here names, and one that its filing names.
      const [listed, named, stands] = [await letter(1), await letter(2), await letter(3)];
      const other = { who: "other", name: "The Harbor Post" } as const;
      const chosen = (await letterFiled(w, of, { from: other }, "We heard of it too.\n")).filing;
      for (const [id, name] of [
        [listed, "listed"],
        [named, "named"],
        [stands, "stands"],
      ] as const)
        names.set(id, name);
      await w.pass(MINUTE);
      const quoting = { place: "new_edition", case: of, newer: 2 } as const;
      const answering = { finding: finding.question, candidate: after };
      await placed(w, quoting);
      await placed(w, listing(listed));
      await placed(w, { ...own, edition: 2, answers: answering });
      await placed(w, back(1));
      await placed(w, listing(named));
      await placed(w, listing(stands));
      const last = lastOf(8);
      for (const table of [entries, signing("placed")]) lacks(state, table, "case_id = ?", second);
      const lost = [3, 4, 5, 6];
      lacks(state, entries, "entry > 2");
      for (const table of ["placed", "answered"])
        lacks(state, signing(table), "case_id = ? AND entry IN (3, 4, 5, 6, 8)", of);
      for (const one of [listed, named]) unfollowed(state, one);
      await w.pass(MINUTE);
      putBack(state, w);
      await w.settle();
      await w.pass(MINUTE);
      const newer = (await inConflict(w, finding.question, "The lease was never signed")).candidate;
      names.set(newer, "newer").set(await letter(4), "since");
      assert.equal((await unprepared(w, back(4))).code, "numbers_unsure");
      // The last is known by the filing that stands by it, and so is none of these.
      const theirs = { ada: [1, ...lost], reyes: [1, ...lost], "member's": [2, ...lost], late: true };
      const lacking = {
        ...theirs,
        ...{ listed: lost, edition: lost, since: [] },
        ...{ before: true, after: true, newer: false, untold: ["taken_back"] },
      };
      const stand = { numbers: "later_lost", edition: 2, entry: 8 };
      // No fewer can be said to be public than something here names.
      assert.deepEqual(await w.ask("bo", settleCaseNumbers, saying(of, 2, lastOf(2))), {
        ok: false,
        code: "numbers_unsure",
        facts: [{ name: "entry", value: 8 }],
      });
      assert.deepEqual(await compared(last), stand);
      assert.deepEqual(await now(), lacking);
      await w.done("bo", settleCaseNumbers, saying(second, 1, lastOfSecond));
      const ofSecond = await w.done("bo", docketOwes, { case: second, after: null, limit: 50 });
      assert.deepEqual(ofSecond.untold, ["taken_back"]);
      assert.deepEqual((await prepared(w, listing(named))).told.mayBeListedAs, [7]);
      assert.deepEqual((await prepared(w, quoting)).told.mayBeListedAs, lost);
      const saidNow = await codes();
      for (const code of ["listing_unsure", "edition_unsure", "contradiction_unsure", "taken_back_unsure"])
        assert.ok(saidNow.has(code), code);
      // An owner who has looked can put it away.
      const missing = (await told(w, "bo")).filter((one) => one.summary.code === "taken_back_unsure");
      assert.deepEqual(
        missing.map((one) => one.kind.resolves),
        ["general_resolve", "general_resolve"],
      );

      // Another copy that lacks no more brings no new doubt, and a last number mistyped is said again.
      putBack(state, w);
      await w.settle();
      await compared({ number: 5000, sha256: last.sha256 });
      const mistyped = await now();
      const hundred = Array.from({ length: 100 }, (_, i) => 4901 + i);
      assert.deepEqual((mistyped as Record<string, unknown>).listed, [...hundred, more]);
      assert.ok((await codes()).has("listing_unsure_more"));
      assert.deepEqual(await compared(last), stand);
      assert.deepEqual(await now(), lacking);

      // One kept to the record and made public again waits only since then, and may have been listed before.
      for (const on of ["record_only", "public"] as const) {
        const { states, seen } = await w.done("bo", readFiling, { filing: chosen });
        const restated = { ...states, where: { on } } as never;
        await w.done("bo", restateFiling, { filing: chosen, seen, states: restated, why: "It is so.", copy: null });
      }
      assert.deepEqual((await prepared(w, listing(chosen))).told.mayBeListedAs, lost);

      // An entry that the copy lacks is taken back by its number, within what was found.
      assert.deepEqual(await unprepared(w, back(9)), { code: "entry_unknown", tells: [["entry", 9]] });
      // One is final that only what followed from a deletion names.
      const carried = "(removal, case_id, is_entry, number, place, project, ground, at)";
      for (const [table, row] of [
        [
          "let_in",
          "(case_id, entry, project, by_actor, at, asked, state) VALUES (?, 3, 'p', 'bo', 'then', 'a', 'let_in')",
        ],
        ["told_held", "(case_id, entry, document, at) VALUES (?, 3, 'a document', 'then')"],
        ["told_published", `${carried} VALUES (? || '#3', 'another case', 0, 1, 'a file', 'p', 'g', 'then')`],
        ["reasons", "(kind, which, project, words) VALUES ('let_in', ? || '#3', 'p', 'why')"],
        ["expunged", "(kind, which, at, why) VALUES ('let_in', ? || '#3', 'then', 'why')"],
        [
          "under_hold",
          "(position, kind, which, project, ground, by_actor, at, hold) VALUES (1, 'let_in', ? || '#3', 'p', 'g', 'bo', 'then', 'unknown')",
        ],
      ] as const) {
        const inserted = `INSERT INTO meaning__${signing(table)} ${row}`;
        lacks(state, signing(table), "false");
        state.storage.sql.exec(inserted, of);
        assert.deepEqual(await unprepared(w, back(3)), { code: "entry_final", tells: [["entry", 3]] }, table);
        lacks(state, signing(table), table === "reasons" ? "kind = 'let_in'" : "true");
      }
      // One whose copy is still public lists a filing or is a disclosure, and quotes and takes back nothing.
      const stillPublic = `INSERT INTO meaning__${signing("told_published")} ${carried} VALUES ('1', ?, 1, 3, '', 'p', 'g', 'then')`;
      state.storage.sql.exec(stillPublic, of);
      assert.deepEqual(await now(), { ...lacking, edition: [4, 5, 6] });
      assert.equal((await prepared(w, back(3))).told.lacksTarget, false);
      lacks(state, signing("told_published"));
      assert.deepEqual(
        await Promise.all([4, 7, 8, 1].map(async (one) => (await prepared(w, back(one))).told.lacksTarget)),
        [true, false, false, false],
        "7 is named by a row here, 8 by its filing, and 1 is held",
      );
      await placed(w, back(4));
      assert.deepEqual(await unprepared(w, back(4)), {
        code: "entry_final",
        tells: [
          ["edition", 2],
          ["entry", 4],
        ],
      });
      await placed(w, back(7));
      // The filing that stood listed by one is owed again, though the copy never had what listed it.
      await placed(w, back(8));
      const left = [3, 5, 6];
      const then = await now();
      assert.deepEqual(then, {
        ...lacking,
        ...{ ada: [1, ...left], reyes: [1, ...left], "member's": [2, ...left] },
        ...{ listed: left, named: [], stands: [], edition: left },
      });

      // So is one whose listing was taken back in public already, by an entry that is lacking too.
      await w.done("bo", settleCaseNumbers, saying(second, 1, lastOfSecond));
      await placed(w, { ...back(1), case: second });
      const owedAgain = await w.done("bo", docketOwes, { case: second, after: null, limit: 50 });
      // Nothing here tells that the lacking one took it back, and not that it listed it again.
      assert.deepEqual(
        owedAgain.items.flatMap((one) => (one.owes === "filing" ? [[one.filing, one.mayBeListedAs]] : [])),
        [[again, [2]]],
      );
      await placed(w, listing(again));

      // Each ends as what it is about is done, and the last once nothing before what is lacking stands.
      await placed(w, listing(listed));
      await placed(w, quoting);
      await placed(w, { ...own, edition: 2, answers: answering });
      await placed(w, { ...own, edition: 2, answers: { late: "late" } });
      for (const entry of [1, 2]) await placed(w, back(entry));
      const { listed: _listed, edition: _edition, after: _after, late: _late, ...rest } = then as typeof lacking;
      assert.deepEqual(await now(), { ...rest, ada: left, reyes: left, "member's": left, untold: [] });
      assert.ok(!(await codes()).has("taken_back_unsure"));

      // Taken back again, each is owed, and none that is lacking before the entry that did it last may have done it: but
      // for a conflict that was answered together with another, of which its signer wasn't told each by itself.
      const placedLast = lastOf(16);
      assert.equal(placedLast.number, 16);
      const [{ placing }] = state.storage.sql
        .exec<{ placing: string }>(
          `SELECT placing FROM meaning__${signing("answered")} WHERE case_id = ? AND entry = 14`,
          of,
        )
        .toArray() as [{ placing: string }];
      for (const entry of [12, 13, 14, 15]) await placed(w, back(entry));
      const settled = { ...rest, ada: left, reyes: left, "member's": left, untold: [] };
      const sure = { listed: [], edition: [], after: false, late: false };
      assert.deepEqual(await now(), { ...settled, ...sure });
      state.storage.sql.exec(
        `INSERT INTO meaning__${signing("answered")} (placing, what, case_id, entry, edition, finding, candidate, late) VALUES (?, 'another', ?, 14, 2, ?, 'another', NULL)`,
        placing,
        of,
        finding.question,
      );
      assert.deepEqual(await now(), { ...settled, ...sure, after: true });
    },
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "what was taken back and done again by entries that a copy put back lacks may still be done, once an owner takes the first back here too":
    async (state, env) => {
      const w = await family(state, env);
      const { case: of, finding } = await published(w);
      const says = "One of us worked for the Port.";
      const since = new Date(w.clock.now()).toISOString();
      const late = { key: "late", code: "gap_found" as ForeignCode, values: {}, since } as unknown as LateDisclosure;
      value(registerLateDisclosures(w.signing, async () => [late]));
      const { filing } = await letterFiled(w, of, {}, "We answer once.\n");
      const { candidate } = await inConflict(w, finding.question, "The lease was put to a vote");
      await w.pass(MINUTE);
      await publish(w, { project: TIPS, findings: [finding] }, of);
      const each: readonly ListingAsked[] = [
        { place: "filing", filing },
        { place: "new_edition", case: of, newer: 2 },
        ...[{ finding: finding.question, candidate }, { late: "late" }].map(
          (answers) =>
            ({ place: "disclosure", case: of, edition: 2, says, drafted: null, document: null, answers }) as const,
        ),
      ];
      const takenBack = [1, 2, 3, 4].map(
        (entry) => ({ place: "take_back", case: of, entry, reason: "It is of another case." }) as const,
      );
      for (const asked of [...each, ...takenBack, ...each]) await placed(w, asked);
      const last = { number: 12, sha256: value(docketEntryAt(w.publicDocket, of, 12)).sha256 };

      // The copy has the first four, with all that says what they are, and nothing of the other eight.
      lacks(state, "published__slice_public_docket__entries", "entry > 4");
      for (const table of ["placed", "answered"]) lacks(state, `slice_docket_signing__${table}`, "entry > 4");
      for (const table of ["act", "session"]) lacks(state, `slice_docket__${table}`, "filing = ? AND act > 2", filing);
      await w.pass(MINUTE);
      putBack(state, w);
      await w.settle();
      const { text } = value(editionAsSigned(w.publication, { case: of, edition: 2 }));
      const edition = { number: 2, sha256: sha256(text) };
      const why = "Our old address shows it.";
      await w.done("bo", settleCaseNumbers, { case: of, project: TIPS, edition, entry: last, why });
      const now = async () => {
        const { items, untold } = await w.done("bo", docketOwes, { case: of, after: null, limit: 50 });
        const told = items.map((one) => [
          one.owes,
          "mayBeListedAs" in one ? one.mayBeListedAs : "mayBeDisclosed" in one && one.mayBeDisclosed,
        ]);
        return { ...Object.fromEntries(told), untold };
      };
      assert.deepEqual(await now(), { untold: ["taken_back"] });
      for (const asked of takenBack) await placed(w, asked);
      const lost = [5, 6, 7, 8, 9, 10, 11, 12];
      assert.deepEqual(await now(), {
        filing: lost,
        new_edition: lost,
        contradiction: true,
        late: true,
        untold: [],
      });
      for (const asked of each.slice(0, 2))
        assert.deepEqual((await prepared(w, asked)).told.mayBeListedAs, lost, asked.place);
    },
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an entry that may list a filing is no longer named once an owner who was told of it listed that anew, though they took that back":
    async (state, env) => {
      const w = await family(state, env);
      const { case: of } = await published(w);
      const naming = { namesPrivatePerson: true };
      const ada = (await letterFiled(w, of, naming, "Our clerk Ada Reyes was there.\n")).filing;
      const reyes = (await letterFiled(w, of, naming, "Our clerk Ada Reyes was not there.\n")).filing;
      const receipt = (filing: string) => ({ place: "receipt", filing, reason: "It names somebody." }) as const;
      await placed(w, receipt(ada));
      for (const table of ["placed", "sessions"]) lacks(state, `slice_docket_signing__${table}`);
      unfollowed(state, ada);
      await w.pass(MINUTE);
      putBack(state, w);
      await w.settle();
      const { text } = value(editionAsSigned(w.publication, { case: of, edition: 1 }));
      const entry = { number: 1, sha256: value(docketEntryAt(w.publicDocket, of, 1)).sha256 };
      const why = "Our old address shows it.";
      const edition = { number: 1, sha256: sha256(text) };
      await w.done("bo", settleCaseNumbers, { case: of, project: TIPS, edition, entry, why });
      const mayBe = async (filing: string) => (await prepared(w, receipt(filing))).told.mayBeListedAs;
      assert.deepEqual([await mayBe(ada), await mayBe(reyes)], [[1], [1]]);
      await placed(w, receipt(ada));
      await placed(w, { place: "take_back", case: of, entry: 2, reason: "It is of another case." });
      assert.deepEqual([await mayBe(ada), await mayBe(reyes)], [[], [1]]);
    },
});
