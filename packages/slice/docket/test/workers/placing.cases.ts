// What an owner signs is placed on the public docket: each kind of listing as it would be public, what keeps one from
// it, who signed it, standing given and ended, and an entry taken back, which leaves what it answered owed.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { docketEntryAt, docketOf, type EntryBody, writeDocketEntry } from "@civicsmith/slice-public-docket";
import { readPublishedFile } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { fileOf, publish } from "@civicsmith/world-docket/cases";
import * as C from "../../contract.ts";
import {
  bytesOf,
  DAY,
  OFFICE,
  outcome,
  PAGE,
  published,
  reaction,
  response,
  TIPS,
  UNLAWFUL,
  value,
  type World,
  world,
} from "./support.ts";

const LETTER = "We put the lease to a vote in committee.\n";
const bodyAt = (w: World, of: string, entry: number): EntryBody => {
  const { says } = value(docketEntryAt(w.publicDocket, of as never, entry));
  return "entry" in says ? says.entry.body : assert.fail("an order withholds it");
};
const servedOf = async (w: World, text: string): Promise<string | null> => {
  const read = await readPublishedFile(w.publication, fileOf(text), { offset: 0, length: 1_000_000 });
  return read.ok ? new TextDecoder().decode(read.value.bytes) : null;
};

export const Cases = casesObject({
  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
  "a response is placed whole under an owner's signature over its exact text, and members alone are told whose": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const document = await w.read(LETTER);
    const filing = await w.filed(response(edition), { document });
    const asked = { place: "filing", filing } as const;
    for (const who of ["dee", "cy", "ann"] as const)
      assert.equal(await w.refused(who, C.prepareEntry, asked), "not_an_owner", who);
    assert.equal(await w.refused("unsigned", C.prepareEntry, asked), "not_a_session");
    const prepared = await w.done("bo", C.prepareEntry, asked);
    assert.deepEqual(await w.done("bo", C.prepareEntry, asked), prepared, "the same asked again gives the same text");
    const { told, text, statement, sha256 } = prepared;
    assert.equal(statement, `bio-docket ${edition.case} 1 ${sha256}\n`);
    assert.deepEqual(told, {
      stamps: [],
      reaches: [],
      entries: [],
      otherForms: [],
      final: false,
      otherLimited: false,
      persons: [],
      truncated: false,
    });
    assert.equal(value(docketOf(w.publicDocket, edition.case, null, 10)).items.length, 0, "nothing is written");

    const signed = await w.signed(asked);
    const placed = await w.done("bo", C.placeEntry, signed);
    const at = new Date(w.clock.now()).toISOString();
    assert.deepEqual(placed, { placing: placed.placing, case: edition.case, entry: 1, state: "placed", at });
    assert.deepEqual(await w.done("bo", C.placeEntry, signed), placed, "sent again, it is answered as it stands");
    assert.deepEqual(bodyAt(w, edition.case, 1), {
      kind: "response",
      shelf: "listed",
      from: { who: "subject", name: OFFICE },
      received: "2026-12-22",
      captured: {
        sha256: fileOf(LETTER),
        sealed: false,
        copy: null,
        origin: "a letter to the team",
        grade: "B",
        archived: null,
        carried: true,
      },
    });
    assert.equal(await servedOf(w, LETTER), LETTER);
    assert.ok(!text.includes('bo"') && !text.includes("dee"), "no member is named");
    const read = await w.shown(filing);
    assert.deepEqual([read.stands, read.owed], [{ is: "placed", entry: 1, takenBackBy: null }, false]);
    assert.deepEqual(
      read.history.map(({ did, by }) => [did, by]),
      [
        ["filed", "dee"],
        ["placed", "bo"],
      ],
    );
    const { items } = await w.done("dee", C.placings, { case: edition.case, ...PAGE });
    assert.deepEqual(items, [
      {
        placing: placed.placing,
        case: edition.case,
        entry: 1,
        place: "filing",
        filing,
        drafted: null,
        by: "bo",
        signedAt: at,
        stands: { is: "placed", at, destroyed: null },
      },
    ]);
    assert.equal(await w.refused("run", C.placings, { case: edition.case, ...PAGE }), "class_refused");
    assert.equal(await w.refused("bo", C.prepareEntry, asked), "filing_settled");
  },

  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  "a text signed for one thing is not placed as another, nor by another's key, nor once what it rests on moved": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const filing = await w.filed(response(edition), { document: await w.read(LETTER) });
    const one = { place: "filing", filing } as const;
    const signed = await w.signed(one);
    const other = await w.filed(outcome(edition), null);
    const code = (args: C.Signed<C.ListingAsked>, who: "bo" | "ann" = "bo") => w.refused(who, C.placeEntry, args);
    assert.equal(await code({ ...signed, asked: { place: "filing", filing: other } }), "entry_differs");
    assert.equal(await code({ ...signed, text: signed.text.replace("Port", "port") }), "entry_differs");
    assert.equal(await code({ ...signed, text: "{}" }), "entry_differs");
    const back = JSON.parse(signed.text) as Parameters<typeof writeDocketEntry>[0];
    const dated = writeDocketEntry({ ...back, date: "2026-12-20" });
    assert.equal(await code({ ...signed, text: dated }), "entry_differs", "no entry is dated back");
    assert.equal(await code({ ...signed, signature: "no signature" }), "signature_refused");
    const { signature } = await w.signed({ place: "filing", filing: other });
    assert.equal(await code({ ...signed, signature }), "signature_refused");
    w.here.revoked.add("bo");
    assert.equal(await code(signed), "key_not_accepted");
    w.here.revoked.delete("bo");
    w.here.team = null;
    assert.equal(await code(signed), "team_differs");
    w.here.team = "oakland-team" as never;
    assert.equal(await w.refused("bo", C.withdrawEditions, signed as never), "arguments_malformed");

    // Restated to a day after the one its text bears, it could not have been signed then.
    const early = await w.signed({ place: "filing", filing: other });
    w.clock.advance(DAY);
    const states = outcome(edition, { on: "2026-12-23" }) as never;
    await w.done("dee", C.restateFiling, { filing: other, seen: await w.seen(other), states, why: "It was the 23rd." });
    assert.equal(await code(early), "entry_misdated");

    await w.place({ place: "filing", filing: other });
    assert.equal(await code(signed), "entry_differs", "another entry took its number");
    // Signed before midnight and placed after, it is the day it was signed.
    const late = await w.signed(one);
    w.clock.advance(DAY);
    const placed = await w.done("bo", C.placeEntry, late);
    assert.equal(placed.state, "placed");
    assert.equal(value(docketEntryAt(w.publicDocket, edition.case, placed.entry)).date, "2026-12-23");
    assert.deepEqual((await w.done("bo", C.placings, { case: edition.case, ...PAGE })).items.length, 2);
  },

  // canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
  // canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
  "a reaction shows its summary and its archive copy and never the article; an outcome and a disclosure say what was filed":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const article = "The Gazette on the lease of pier one.\n";
      const bare = await w.fetched("gazette", article);
      const filing = await w.filed(reaction(edition, { summary: null }), { document: bare });
      assert.deepEqual((await w.shown(filing)).bars, ["archive_copy_missing", "summary_missing"]);
      assert.equal(await w.refused("bo", C.prepareEntry, { place: "filing", filing }), "filing_barred");
      const saved = await w.fetched("gazette-two", "The Gazette again, on the lease.\n", true);
      const drafted = { draft: `draft-${"a".repeat(32)}`, edited: true } as never;
      const summary = { words: "It reported the case.", drafted };
      const second = await w.filed(reaction(edition, { summary }), { document: saved });
      const { bars, archived } = await w.shown(second);
      assert.deepEqual(bars, []);
      assert.match(String(archived), /^https:\/\/web\.archive\.org\/web\//);
      await w.place({ place: "filing", filing: second });
      const body = bodyAt(w, edition.case, 1);
      assert.ok(body.kind === "reaction" && body.shelf === "reactions");
      assert.deepEqual([body.summary, body.captured.archived, body.captured.carried], [summary.words, archived, false]);
      assert.equal(body.captured.origin, "https://city.example.org/gazette-two");
      assert.equal(await servedOf(w, "The Gazette again, on the lease.\n"), null);

      const report = await w.fetched("minutes", "The Board's minutes of the vote.\n");
      const stated = outcome(edition, { origin: "the Board's own minutes" });
      await w.place({ place: "filing", filing: await w.filed(stated, { document: report }) });
      const ended = bodyAt(w, edition.case, 2);
      assert.ok(ended.kind === "outcome" && ended.captured?.origin === "the Board's own minutes");
      assert.deepEqual([ended.outcome, ended.on, ended.says], ["success", "2026-12-21", stated.says]);
      const missed: C.FilingStated = {
        kind: "disclosure",
        case: edition.case,
        edition: 1,
        reason: "It was left out.",
        says: "Our treasurer rents a berth there.",
        drafted: null,
        origin: null,
      };
      const disclosed = await w.filed(missed, null);
      assert.equal((await w.shown(disclosed)).owed, true);
      await w.place({ place: "filing", filing: disclosed });
      assert.deepEqual(bodyAt(w, edition.case, 3), {
        kind: "disclosure",
        shelf: "listed",
        says: missed.kind === "disclosure" ? missed.says : "",
        captured: null,
      });
    },

  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
  "a reply that names a private person is listed as received, without its text or its fingerprint, and one sent again takes its place":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const letter = "Ms. Vale of the clerk's office told us otherwise.\n";
      const document = await w.read(letter);
      const filing = await w.filed(response(edition, { namesPrivatePerson: true }), { document });
      assert.deepEqual((await w.shown(filing)).bars, ["names_private_person"]);
      assert.equal(await w.refused("bo", C.prepareEntry, { place: "filing", filing }), "filing_barred");
      const plain = await w.filed(outcome(edition), null);
      const receipt = { place: "receipt", filing, reason: "It names a private person." } as const;
      assert.equal(await w.refused("bo", C.prepareEntry, { ...receipt, filing: plain }), "receipt_not_fitting");
      assert.equal(await w.refused("bo", C.prepareEntry, { ...receipt, reason: "" }), "text_malformed");
      await w.place(receipt);
      assert.deepEqual(bodyAt(w, edition.case, 1), {
        kind: "receipt",
        shelf: "listed",
        from: { who: "subject", name: OFFICE },
        received: "2026-12-22",
        reason: "It names a private person.",
      });
      assert.ok(!JSON.stringify(docketOf(w.publicDocket, edition.case, null, 9)).includes(fileOf(letter)));
      assert.equal(await servedOf(w, letter), null);
      const { stands, owed, history } = await w.shown(filing);
      assert.deepEqual([stands, owed], [{ is: "received", entry: 1, takenBackBy: null }, false]);
      assert.equal(history.at(-1)?.did, "received");

      const again = await w.read("The clerk's office told us otherwise.\n");
      const resent = response(edition, { inPlaceOf: filing as never });
      const elsewhere = { ...resent, from: { who: "subject", name: "Dana Whitfield" } } as const;
      const code = await w.refused("dee", C.fileToDocket, { states: elsewhere as never, rests: { document: again } });
      assert.equal(code, "nothing_replaced");
      await w.place({ place: "filing", filing: await w.filed(resent, { document: again }) });
      assert.equal(bodyAt(w, edition.case, 2).kind, "response");
    },

  // canon:yq4kcs — Only the submitter redacts its own material
  "a response with its sender's own address is placed whole once they agreed, and one with another's only as received":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const document = await w.read("I live at 1221 Oak Street, beside the berth.\n");
      const unasked = response(edition, { homeDetails: "own_unasked" });
      const filing = await w.filed(unasked, { document });
      const barred = async (place: "filing" | "receipt") =>
        w.refused(
          "bo",
          C.prepareEntry,
          place === "filing" ? { place, filing } : { place, filing, reason: "An address." },
        );
      const restated = async (homeDetails: C.HomeDetails) => {
        const states = { ...unasked, homeDetails } as never;
        await w.done("bo", C.restateFiling, { filing, seen: await w.seen(filing), states, why: "They answered." });
        return (await w.shown(filing)).bars;
      };
      assert.deepEqual((await w.shown(filing)).bars, ["sender_not_asked"]);
      assert.deepEqual([await barred("filing"), await barred("receipt")], ["filing_barred", "receipt_not_fitting"]);
      assert.deepEqual(await restated("not_to_show"), ["tells_home_details"]);
      assert.equal(await barred("filing"), "filing_barred");
      assert.equal(await barred("receipt"), "accepted");
      assert.deepEqual(await restated("own_agreed"), []);
      assert.equal(await barred("receipt"), "receipt_not_fitting");
      await w.place({ place: "filing", filing });
      assert.equal(bodyAt(w, edition.case, 1).kind, "response");
    },

  // canon:yz1ber — There are no confidential docket entries
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "what a filing rests on keeps it from the public docket while it is unchecked, limited, gone, unnamed or of no stated origin":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const document = await w.brought(bytesOf(LETTER));
      const filing = await w.filed(response(edition), { document });
      const bars = async (one = filing) => (await w.shown(one, "bo")).bars;
      const barred = async (one = filing) => w.refused("bo", C.prepareEntry, { place: "filing", filing: one });
      assert.deepEqual([await bars(), await barred()], [["document_not_in_use"], "filing_barred"]);
      await w.settle();
      assert.deepEqual(await bars(), []);
      const signed = await w.signed({ place: "filing", filing });
      await w.limit(document, [TIPS]);
      assert.deepEqual([await bars(), await barred()], [["document_limited"], "filing_barred"]);
      assert.equal(await w.refused("bo", C.placeEntry, signed), "filing_barred", "though it was signed before");

      // Given by somebody nobody has said may be named, a statement of the subject's is not theirs to have shown.
      const given = { arrival: { came: "given", from: "a clerk", where: null } } as const;
      const paper = await w.read("The Port said in public that it voted.\n", given);
      const { inPlaceOf: _, ...said } = response(edition, { origin: null });
      const statement = { ...said, kind: "statement", from: { who: "subject", name: OFFICE } } as C.FilingStated;
      const second = await w.filed(statement, { document: paper });
      assert.deepEqual(await bars(second), ["source_protected", "origin_missing"]);
      assert.equal((await w.shown(second)).owed, true, "and it is owed all the same");
      const kept = await w.filed(response(edition, { origin: null }), { document: paper });
      assert.deepEqual(await bars(kept), ["origin_missing"]);
      await w.done("ann", expungeDocument, { document: paper, ground: UNLAWFUL, reason: "It shows a child." });
      assert.deepEqual([await bars(kept), await barred(kept)], [["document_gone"], "filing_barred"]);
    },

  // canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
  "what a member kept to the record is placed only once somebody restates it so, with why": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const from = { who: "other", name: "Lee" } as const;
    const kept = response(edition, { from, where: { on: "record_only" } });
    const filing = await w.filed(kept, { document: await w.read(LETTER) });
    const asked = { place: "filing", filing } as const;
    assert.equal(await w.refused("bo", C.prepareEntry, asked), "filing_settled");
    const note = "Lee rents the berth beside it.";
    const states = { ...kept, where: { on: "both", note } } as never;
    await w.done("bo", C.restateFiling, { filing, seen: await w.seen(filing), states, why: "Readers should see it." });
    await w.place(asked);
    assert.ok(!JSON.stringify(bodyAt(w, edition.case, 1)).includes("berth"), "the note is the team's alone");
  },

  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  "somebody given standing has the subject's rights for what came before it ended, that day included": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    const { case: of } = edition;
    const granting = {
      place: "standing_granted",
      case: of,
      edition: 1,
      holder: "Bo Chen",
      reason: "It is about his berth.",
    };
    await w.place(granting as C.ListingAsked);
    const given = async () => (await w.done("cy", C.standingOf, { case: of, ...PAGE })).items;
    const grant = { grant: 1, holder: "Bo Chen", reason: "It is about his berth.", from: "2026-12-22", ended: null };
    assert.deepEqual(await given(), [grant]);
    const from = { who: "holder", name: "Bo Chen", grant: 1 } as const;
    const first = await w.filed(response(edition, { from }), { document: await w.read(LETTER) });
    assert.equal((await w.shown(first)).owed, true);
    w.clock.advance(DAY);
    const ending = { place: "standing_withdrawn", case: of, grant: 1, reason: "He sold the berth." } as const;
    await w.place(ending);
    assert.deepEqual(await given(), [{ ...grant, ended: { by: 2, day: "2026-12-23" } }]);
    assert.equal(await w.refused("bo", C.prepareEntry, ending), "entry_final");
    assert.equal(await w.refused("bo", C.prepareEntry, { ...ending, grant: 2 }), "entry_unknown");
    w.clock.advance(2 * DAY);
    const document = await w.read("Another word from Bo Chen.\n");
    const file = (over: object) =>
      w.refused("dee", C.fileToDocket, { states: response(edition, { from, ...over }) as never, rests: { document } });
    assert.equal(await file({ received: "2026-12-24" }), "no_standing");
    assert.equal(await file({ received: "2026-12-23", from: { ...from, name: "Bo Chan" } }), "no_standing");
    assert.equal(await file({ received: "2026-12-23" }), "accepted");
    await w.place({ place: "filing", filing: first });
    const page = await w.done("dee", C.standingOf, { case: of, after: null, limit: 1 });
    assert.equal(page.next, null);
    assert.equal(await w.refused("dee", C.standingOf, { case: of, after: "2", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("dee", C.standingOf, { case: "CASE-x", ...PAGE }), "case_unknown");
    assert.deepEqual((await w.done("run", C.subjectsOf, { case: of, edition: 1 })).subjects, [
      OFFICE,
      "Dana Whitfield",
    ]);
    assert.equal(await w.refused("run", C.subjectsOf, { case: of, edition: 4 }), "edition_unknown");
  },

  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "an entry taken back stays, marked, and leaves what it listed owed again, to be placed again or ended by an owner":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const { case: of } = edition;
      const filing = await w.filed(response(edition), { document: await w.read(LETTER) });
      await w.place({ place: "filing", filing });
      const before = await w.seen(filing);
      const back = { place: "take_back", case: of, entry: 1, reason: "It was the wrong letter." } as const;
      assert.equal((await w.done("bo", C.prepareEntry, back)).told.final, true);
      await w.place(back);
      const { stands, owed, seen } = await w.shown(filing);
      assert.deepEqual([stands, owed], [{ is: "placed", entry: 1, takenBackBy: 2 }, true]);
      assert.notEqual(seen, before);
      assert.deepEqual(
        (await w.owed(of)).items.map((one) => one.owes === "filing" && one.filing),
        [filing],
      );
      assert.equal(await w.refused("bo", C.prepareEntry, back), "entry_final");
      assert.equal(await w.refused("bo", C.prepareEntry, { ...back, entry: 2 }), "entry_final");
      assert.equal(await w.refused("bo", C.prepareEntry, { ...back, entry: 9 }), "entry_unknown");
      await w.place({ place: "filing", filing });
      assert.deepEqual((await w.shown(filing)).stands, { is: "placed", entry: 3, takenBackBy: null });
      assert.deepEqual((await w.owed(of)).items, []);
    },

  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  "a counsel matter's docket lists nothing more, but a withdrawal and a taking back go on": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const { case: of } = edition;
    const filing = await w.filed(outcome(edition), null);
    await w.place({ place: "filing", filing });
    const next = await w.filed(outcome(edition, { says: "It was signed anew." }), null);
    const signed = await w.signed({ place: "filing", filing: next });
    w.here.counsel.add(TIPS);
    assert.equal(await w.refused("bo", C.placeEntry, signed), "counsel_matter");
    assert.equal(await w.refused("bo", C.prepareEntry, { place: "filing", filing: next }), "counsel_matter");
    await w.place({ place: "take_back", case: of, entry: 1, reason: "It was too soon." });
    const withdrawal = { place: "withdrawal", case: of, editions: { through: 1 }, reason: "We were wrong." } as const;
    await w.done("bo", C.withdrawEditions, await w.signed(withdrawal));
    assert.equal(value(docketOf(w.publicDocket, of, null, 9)).items.length, 3);
    // Who files on it is any member, as before.
    await w.filed(outcome(edition, { says: "It was signed a third time." }), null);
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "a newer edition is quoted by what it says changed, once, and one that no entry can hold is said to be too long":
    async (state, env) => {
      const w = await world(state, env);
      const edition = await published(w);
      const { case: of } = edition;
      const next = (whatChanged: readonly string[]) =>
        publish(w, { project: TIPS, whatChanged, findings: [{ ...edition.finding, office: OFFICE }] }, of);
      w.clock.advance(DAY);
      await next(["We corrected the date.", "We added a paper."]);
      const asked = { place: "new_edition", case: of, newer: 2 } as const;
      assert.deepEqual(await w.told(), [["docket_owes", "edition_owed"]]);
      assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, newer: 3 }), "edition_unknown");
      assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, newer: 1 }), "edition_unknown");
      await w.place(asked);
      const { says } = value(docketEntryAt(w.publicDocket, of, 1));
      assert.ok("entry" in says && says.entry.edition === 1);
      assert.deepEqual(says.entry.body, {
        kind: "new_edition",
        shelf: "listed",
        newer: 2,
        whatChanged: ["We corrected the date.", "We added a paper."],
      });
      assert.equal(await w.refused("bo", C.prepareEntry, asked), "nothing_owed");
      w.clock.advance(DAY);
      await next(Array.from({ length: 40 }, (_, i) => "We worded it anew. ".repeat(80 + i)));
      assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, newer: 3 }), "entry_too_long");
      assert.deepEqual(
        (await w.owed(of)).items.map((one) => one.owes === "new_edition" && one.newer),
        [3],
        "and it stays owed",
      );
    },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "an owner is told of the persons in no public role their words may name, and decides": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const person = await w.entity("person", "Marta Vale");
    const says = "Marta Vale rents a berth from the Port.";
    const asked = {
      place: "disclosure",
      case: edition.case,
      edition: 1,
      says,
      drafted: null,
      document: null,
      answers: null,
    };
    const { told } = await w.done("bo", C.prepareEntry, asked as C.ListingAsked);
    assert.deepEqual(told.persons, [{ person, label: "Marta Vale", publicRole: false }]);
    await w.place(asked as C.ListingAsked);
  },

  "a page of placings goes on where the one before ended, and a position of another case's is refused": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const edition = await published(w);
    for (const says of ["One.", "Two.", "Three."])
      await w.place({ place: "filing", filing: await w.filed(outcome(edition, { says }), null) });
    const first = await w.done("dee", C.placings, { case: edition.case, after: null, limit: 2 });
    const rest = await w.done("dee", C.placings, { case: edition.case, after: first.next, limit: 2 });
    assert.deepEqual(
      [...first.items, ...rest.items].map(({ entry }) => entry),
      [3, 2, 1],
    );
    assert.equal(
      await w.refused("dee", C.placings, { case: edition.case, after: "x", limit: 2 }),
      "position_malformed",
    );
    assert.equal(await w.refused("dee", C.placings, { case: "CASE-x", ...PAGE }), "case_unknown");
    const findings = [{ ...edition.finding, office: OFFICE }] as const;
    const other = await publish(w, { project: TIPS, title: "Another", findings });
    const elsewhere = { case: other.case, after: first.next, limit: 2 };
    assert.equal(await w.refused("dee", C.placings, elsewhere), "position_malformed");
  },
});
