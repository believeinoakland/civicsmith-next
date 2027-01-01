// What a case reaches beyond the call's own sight, and what of a document stands or falls with something beside it: the day
// it came in, the archive that travels with it, and the words of whoever captured it.
import assert from "node:assert/strict";
import { captureAccountStatement, NS_RATIFY } from "@civicsmith/found-signatures";
import { attestationsOf } from "@civicsmith/intake-attestations";
import { captureAddress, filesInArchive } from "@civicsmith/intake-gathering";
import { addCaptureAccount } from "@civicsmith/intake-review";
import { recordDisclosure, recordGiver, sourcesOf } from "@civicsmith/intake-sources";
import { neighbours } from "@civicsmith/kernel-dimension";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { acceptCalculation, createCalculation } from "@civicsmith/substrate-analysis";
import { freezeSet } from "@civicsmith/substrate-datasets";
import { createEntity, testify } from "@civicsmith/substrate-entities";
import { declareNorm } from "@civicsmith/substrate-norms";
import {
  declareObligation,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  obligationKinds,
  occurrencesOf,
} from "@civicsmith/substrate-obligations";
import { chooseMention, connectionsOf, deriveThrough } from "@civicsmith/substrate-ties";
import { askForDate, attest, chooseGoverning, holdEvent, holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, bytesOf, DAY, MINE, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import { bring, capture, gatheringOf } from "@civicsmith/world/intake-capture";
import { pagesOf } from "@civicsmith/world/intake-fetch";
import { threatsOf } from "@civicsmith/world/intake-file-safety";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { digestOf, keyOf, sign } from "@civicsmith/world/keys";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { draftOn } from "@civicsmith/world-drafts";
import { concludedFor } from "@civicsmith/world-stances/cases";
import * as C from "../../contract.ts";
import { account, finding, hereOf, lapsed, lookThrough, on, pinned, pulled, reachOf } from "./support.ts";
import { evidenceOf, world } from "./world.ts";
import { zipped } from "./zip.ts";

type Told = Extract<C.MaterialHere, { readonly own: Sha256Hex }>;
const told = async (w: World, draft: string, document: string): Promise<Told> => {
  const one = (await pinned(w, draft)).materials.find(({ material }) => material === document);
  return one !== undefined && "own" in one ? one : assert.fail(JSON.stringify(one));
};
/** Has ann capture an address whose copy she asks a public archive to make too. */
async function captureAsking(w: World, address: string, body: Uint8Array, type = "text/plain"): Promise<string> {
  pagesOf(w).set(address, { type, body });
  const ended = await w.done("ann", captureAddress, {
    address,
    page: "as_served",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    archiveSave: "ask",
    signIn: null,
  });
  await w.settle();
  return ended.outcome === "captured" ? ended.document : assert.fail(JSON.stringify(ended));
}
/** How often an archive was asked for a copy of a capture. */
const archiveAsked = async (w: World, own: Sha256Hex): Promise<number> => {
  const held = attestationsOf(attestingOf(w), await w.as("ann"), own);
  return held.ok ? held.value.attempts.filter(({ kind }) => kind === "archive_save").length : assert.fail(held.code);
};
/** Has ann ask for an archive's copy of an address that serves an archive, and names the files cut from it. */
async function captureFiles(w: World, files: Parameters<typeof zipped>[0]) {
  const archive = await captureAsking(w, "https://port.example/files.zip", zipped(files), "application/zip");
  const listed = filesInArchive(gatheringOf(w), archive as Id<string>, null, 10);
  assert.ok(listed.ok, "no archive");
  return listed.value.entries.items.map(({ state: { entry, ...of } }) =>
    entry === "filed" && "document" in of ? String(of.document) : assert.fail(entry),
  );
}
const PIXEL = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="),
  (letter) => letter.charCodeAt(0),
);

export const Cases = casesObject({
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what the call may not see is reached unseen, and the days it came in on are the same for whoever asks": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const kept = await bring(w, "The Board approved the lease.", { limitedTo: [MINE] });
    await givenBySomeone(w, kept.document);
    await w.pass(2 * DAY);
    const tip = await account(w, "ann", "A clerk said that nobody voted.", { relays: "unnamed", project: MINE });
    const theirs = await finding(w, [kept.document, tip], "Who wrote about the lease?", MINE);
    const draft = await draftOn(w, [{ question: theirs }]);
    const ann = await reachOf(w, draft, "ann");
    const [found] = ann.findings;
    assert.ok(found !== undefined && found.version !== null);
    // Asked as a prepared case is, by the version it pins.
    const findings = [
      { question: found.question, entry: found.entry, role: "relied_on", version: found.version },
    ] as const;
    const bo = await C.reachOf(evidenceOf(w), await w.as("bo"), { ...hereOf(w, draft), findings, chosen: [] });
    assert.deepEqual([bo.findings[0]?.seen, bo.withheld, bo.unread, bo.chains.size], [false, true, [], 0]);
    assert.deepEqual(
      bo.materials.map(({ material, seen }) => [material, seen]).sort(),
      [
        [kept.document, false],
        [tip, false],
      ].sort(),
    );
    const daysFor = async (who: "ann" | "bo", reach: C.CaseReach) =>
      [...(await C.materialOf(evidenceOf(w), await w.as(who), reach, null)).days].sort();
    const days = await daysFor("ann", ann);
    assert.equal(days.length, 2);
    assert.deepEqual(await daysFor("bo", bo), days);
  },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "the day a knock came in is kept though it was pulled later, for whoever may not see its document too": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const knocked = new Date(w.clock.now()).toISOString().slice(0, 10);
    const { document } = await pulled(w, "Nobody voted on the lease.", "ann", [MINE], 2 * DAY);
    const draft = await draftOn(w, [{ question: await finding(w, [document], "Who voted?", MINE) }]);
    const reach = await reachOf(w, draft, "ann");
    for (const who of ["ann", "bo"] as const) {
      const { days } = await C.materialOf(evidenceOf(w), await w.as(who), reach, null);
      assert.equal(days.length, 2, who);
      assert.ok(days.map(String).includes(knocked), who);
    }
  },

  // canon:sxt8qr — What a leg may rest on, and nothing else
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a connection of a duty and its event is held in the documents of both, and one whose event the call may not see is told as out of its sight":
    async (state, env) => {
      const w = world(state, env);
      const port = (await w.done("ann", createEntity, { kind: "office", label: "Port", aliases: [] })).entity;
      const zone = "America/Los_Angeles";
      const day = (value: string) => ({ value, precision: "day", zone });
      const { document: report } = await capture(w, "https://port.example/report", "Inspect every pier in 2026.");
      const place = (document: string) => ({ document, extent: paragraph(0) });
      const { obligation } = await w.done("ann", declareObligation, {
        clause: "every pier",
        fields: {
          ...{ modality: "duty", obligor: port, obligee: null, actingFor: null },
          performance: { act: "Inspect every pier", moneyFacts: [], reaches: [] },
          source: { kind: "practice", statement: "It does so each year.", cites: [place(report)] },
          ...{ commitsTo: null, trigger: { kind: "date", date: day("2026-11-01") } },
          due: { basis: "window", date: day("2026-12-01") },
          ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
          ...{ delegation: null, reviews: null, focus: null },
        },
      } as never);
      const { document: kept } = await bring(w, "The piers were inspected on November 20, 2026.", {
        limitedTo: [MINE],
      });
      const date = { passage: place(kept), kind: "meeting", value: day("2026-11-20"), method: "read" };
      const { id: event } = await w.done("ann", holdEventFound, {
        ...{ kind: "inspection", status: "scheduled", passage: place(kept), date, directness: "direct" },
        ...{ where: null, concerns: [port], within: null },
      } as never);
      const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
      const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
      const [{ key: occurrence } = assert.fail("no occurrence")] = occurrences;
      const match = { obligation, occurrence, event, exception: null, payment: null, reason: "It is the one visit." };
      await w.done("ann", matchOccurrence, match);
      await w.pass(SECOND);
      const { metBy } = obligationKinds(obligationsOf(w));
      const ask = { node: obligation, kinds: [metBy], at: at(w.clock.now()), after: null, limit: 10 };
      const { items } = value(neighbours(everyDimension(w), await w.as("ann"), OBLIGATIONS_PACKAGE.name, ask as never));
      const [met = assert.fail("nothing met it")] = items;
      const target = {
        ...{ kind: "derived_connection", id: met.id, relationship: metBy, from: met.from, to: met.to },
        ...met.derivation,
      } as never;
      const behind = async (who: "ann" | "bo") => C.connectionBehind(evidenceOf(w), await w.as(who), TIPS, target);
      const ann = value(await behind("ann"));
      assert.deepEqual([...ann.documents].sort(), [report, kept].sort());
      assert.deepEqual(ann.is === "duty_met" && [ann.by, ann.event, ann.undocumented, ann.withheld], [
        "ann",
        event,
        [],
        false,
      ]);
      const bo = await behind("bo");
      assert.equal(bo.ok ? "seen" : bo.code, "connection_unseen");
      // Of a case of the project that has both, by its own papers; of one that lacks the event's, by what the call sees.
      const mine = value(C.connectionBehind(evidenceOf(w), await w.as("ann"), MINE, target));
      assert.deepEqual(mine, { ...ann, ofProject: true });
      assert.equal(ann.is === "duty_met" && ann.ofProject, false);
    },

  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  "a duty whose law ended before it was due, as only a document out of the call's sight says, stays in its sight":
    async (state, env) => {
      const w = world(state, env);
      const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
      const { entity: port } = await w.done("ann", createEntity, { kind: "office", label: "Port", aliases: [] });
      const { id: event } = await w.done("ann", holdEvent, {
        ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { testimony: { basis: "The clerk said so.", date: day("2030-12-31") } },
      } as never);
      const { document: ordinance } = await bring(w, "Harbour Ordinance 9: every pier is inspected.");
      const cites = { document: ordinance, extent: paragraph(0) };
      const { id: norm } = await w.done("ann", declareNorm, {
        ...{ citation: "Harbour Ordinance 9", kind: "ordinance", issuer: { entity: port } },
        ...{ basis: { enactment: cites }, held: { state: "text", text: [cites] } },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: { stated: true, date: day("2020-01-01"), cites }, end: { stated: true, event } },
        ...{ supersedes: null, reason: "It binds the port.", inquiry: null, restrictedTo: null, detail: null },
      } as never);
      const { obligation } = await w.done("ann", declareObligation, {
        clause: "every pier",
        fields: {
          ...{ modality: "duty", obligor: port, obligee: null, actingFor: null },
          performance: { act: "Inspect every pier", moneyFacts: [], reaches: [] },
          source: { kind: "norm", norm, path: null },
          ...{ commitsTo: null, trigger: { kind: "date", date: day("2026-05-20") } },
          due: { basis: "window", date: day("2026-07-01") },
          ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
          ...{ delegation: null, reviews: null, focus: null },
        },
      } as never);
      const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
      const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
      const question = await opened(w, "Were the piers inspected?");
      const occurrence = occurrences[0]?.key ?? assert.fail("no occurrence");
      await cited(w, question, { target: { kind: "occurrence", obligation, occurrence } } as never);
      await accepted(w, question, "They were not");
      await concludedFor(w, TIPS, question);
      const draft = await draftOn(w, [{ question }]);
      const seenBy = async (who: "ann" | "bo") => {
        const { withheld, unread, materials } = await reachOf(w, draft, who);
        return [withheld, unread, materials.map(({ material, seen }) => [material, seen])];
      };
      const whole = [false, [], [[ordinance, true]]];
      assert.deepEqual([await seenBy("ann"), await seenBy("bo")], [whole, whole]);

      const { document } = await bring(w, "The ordinance ended on June 30, 2026.", { limitedTo: [MINE] });
      const passage = { document, extent: paragraph(0) };
      const read = { passage, kind: "meeting", value: day("2026-06-30"), method: "typed" };
      const { id: datedFact } = await w.done("ann", askForDate, read as never);
      const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
      const attestation = String(attestations.at(-1)?.id);
      await w.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
      assert.deepEqual([await seenBy("ann"), await seenBy("bo")], [whole, whole]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "a connection that joins two documents by what is left, a letter's mention that a member chose having gone, says so to whoever sees both, and is the same otherwise":
    async (state, env) => {
      const w = world(state, env);
      lettersOf(w);
      const page = async (name: string, text: string) =>
        (await capture(w, `https://port.example/${name}`, text)).document;
      const of = {
        letter: await page("letter", "Acme Dredging signed.\n\nAcme Dredging was paid."),
        other: await page("minutes", "Acme Dredging signed the lease."),
      };
      const { entity } = await w.done("ann", createEntity, {
        kind: "institution",
        label: "Acme Dredging",
        aliases: [],
      });
      const named = (document: string, para: number) => ({
        passage: { document, extent: paragraph(para) },
        text: "Acme Dredging",
        key: null,
        name: "Acme Dredging",
      });
      const says = (document: string, para: number) =>
        w.done("ann", testify, {
          document,
          entity,
          basis: "I know the firm.",
          reference: named(document, para),
        } as never);
      const joined = async () => {
        await w.done("ann", deriveThrough, { entity, bound: null });
        const { items } = await w.done("ann", connectionsOf, { of: of.letter, after: null, limit: 10 });
        const one = items.find(({ derivation }) => derivation !== null) ?? assert.fail("none was derived");
        const { id, kind: relationship, from, to, derivation } = one;
        return { kind: "derived_connection", id, relationship, from, to, ...derivation } as never;
      };
      const chosen = (target: never, para: number) => {
        const { id: connection, from } = target as { readonly id: string; readonly from: string };
        const end = from === of.letter ? "from" : "to";
        return w.done("ann", chooseMention, { connection, end, reference: named(of.letter, para) } as never);
      };
      const read = async (target: never) => {
        const behind = value(C.connectionBehind(evidenceOf(w), await w.as("ann"), TIPS, target));
        return behind.is === "named_alike" ? behind : assert.fail(behind.is);
      };
      await says(of.other, 0);
      await says(of.letter, 0);
      await says(of.letter, 1);
      const before = await joined();
      await chosen(before, 1);
      assert.deepEqual((await read(before)).removed, []);

      const note = await passageGone(w, of.letter);
      await w.settle();
      await says(of.letter, 0);
      const after = await joined();
      const told = await read(after);
      assert.deepEqual(told.removed, [note]);
      await chosen(after, 0);
      assert.deepEqual(await read(after), { ...told, removed: [] });
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a calculation of which not every document can be told is said to be read in part": async (state, env) => {
    const w = world(state, env);
    const { document } = await capture(w, "https://port.example/minutes", "The Board approved the lease.");
    const other = await finding(w, [document]);
    const counted = async (ids: readonly string[]) => {
      const { key } = await w.done("ann", freezeSet, { query: "what was counted", ids, focus: null });
      const period = { value: "2025", precision: "edtf", zone: "America/Los_Angeles" };
      const { id: made } = await w.done("ann", createCalculation, {
        question: "How many?",
        terms: { counts: "records", population: null, definition: null, measuresOn: null },
        period,
        kind: "count",
        inputs: [{ name: "n", ref: { set: key } }],
        recipe: null,
        threshold: null,
        methodNote: null,
        evidenceOf: [],
        focus: null,
      } as never);
      await w.done("ann", acceptCalculation, { calculation: made, reason: "It adds up." });
      const question = await opened(w, "How many are there?");
      await cited(w, question, { target: { kind: "calculation", calculation: made } } as never);
      await accepted(w, question, "There is one");
      await concludedFor(w, TIPS, question);
      const reach = await reachOf(w, await draftOn(w, [{ question }]));
      return [reach.unread, reach.withheld, reach.materials.map(({ material, by }) => [material, by])];
    };
    assert.deepEqual(await counted([document]), [[], false, [[document, ["calculation"]]]]);
    assert.deepEqual((await counted([document, other]))[0], ["calculations"]);
    // One that a member's testimony alone attests stands in no document, and hides none.
    const { id: event } = await w.done("ann", holdEvent, {
      kind: "waiver",
      status: "scheduled",
      attestation: { testimony: { basis: "I was there.", date: "2026-02-12" } },
      where: null,
      concerns: [],
      within: null,
    } as never);
    assert.deepEqual(await counted([document, event]), [[], false, [[document, ["calculation"]]]]);
  },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  "where one of two who gave a document may be named, its day is kept and its timestamp is owed for the day's end":
    async (state, env) => {
      const w = world(state, env);
      const words = "The lease was never put to a vote.";
      const { document } = await pulled(w, words, "ann", null);
      const source =
        (await w.done("ann", sourcesOf, { document })).arrivals[0]?.source ?? assert.fail("nobody gave it");
      await w.pass(SECOND);
      await w.done("ann", recordDisclosure, {
        source,
        revealed: { kind: "name", value: "Rosa Lind" },
        revealing: { how: "source" },
        knownTo: "public",
        publicAt: { address: "https://paper.example/lind" },
        evidence: { words: "She told the paper that she wrote it.", cites: null },
        readers: ["ann"],
        supersedes: null,
        confirms: null,
      });
      // Somebody else gave bo the same, who may not be named.
      assert.equal((await bring(w, words, {}, "bo")).document, document);
      const { arrivals } = await w.done("bo", sourcesOf, { document });
      const arrived = arrivals.at(-1)?.arrived ?? assert.fail("it came once");
      await w.done("bo", recordGiver, { document, arrived, giver: "someone_new", reason: "I was there." });
      const draft = await draftOn(w, [{ question: await finding(w, [document]) }]);
      await lookThrough(w, draft, document);
      const { days, materials } = await pinned(w, draft);
      const [one] = materials;
      assert.ok(one !== undefined && "own" in one);
      assert.deepEqual([one.source.rests, one.source.timestamps, days.length], ["named", "day_end", 1]);
      // On a later day too no other timestamp is asked for, since the case could never show it.
      await w.pass(2 * DAY);
      const { made } = await w.done("ann", C.readyEvidence, { ...on(draft), after: null });
      assert.deepEqual(made, [{ document, lacking: ["timestamp"], waits: true }]);
    },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  "on the day an unnamed source's material came in no archive is asked, and it is asked once that day has ended":
    async (state, env) => {
      const w = world(state, env);
      const fetched = await captureAsking(w, "https://port.example/minutes", bytesOf("The Board approved the lease."));
      const given = await bring(w, "A letter about the lease.\n");
      await givenBySomeone(w, given.document);
      const draft = await draftOn(w, [{ question: await finding(w, [fetched, given.document]) }]);
      await lookThrough(w, draft, fetched);
      const { own, confirmed } = await told(w, draft, fetched);
      assert.ok(confirmed.lacking.includes("archive_save"));
      assert.equal(confirmed.archiveUnasked, false);
      const before = await archiveAsked(w, own);
      await w.done("ann", C.readyEvidence, { ...on(draft), after: null });
      assert.equal(await archiveAsked(w, own), before);
      assert.equal((await told(w, draft, fetched)).confirmed.waits, true);
      await w.pass(2 * DAY);
      // What was put off counts as asked for only once it has been.
      const later = await archiveAsked(w, own);
      assert.equal((await told(w, draft, fetched)).confirmed.askedAgain, null);
      await w.done("ann", C.readyEvidence, { ...on(draft), after: null });
      assert.ok((await archiveAsked(w, own)) > later);
      assert.notEqual((await told(w, draft, fetched)).confirmed.askedAgain, null);
    },

  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  "for a file cut from an archive the archive's own failed copy is asked for again, but on no day that would tell an hour":
    async (state, env) => {
      const w = world(state, env);
      const files = [["a.txt", bytesOf("The Board approved the lease.")]] as const;
      const archive = sha256(zipped(files));
      const [cut = ""] = await captureFiles(w, files);
      const given = await bring(w, "A letter about the lease.\n");
      await givenBySomeone(w, given.document);
      const draft = await draftOn(w, [{ question: await finding(w, [cut, given.document]) }]);
      await lookThrough(w, draft, cut);
      const before = await archiveAsked(w, archive);
      assert.ok(before > 0);
      const { confirmed } = await told(w, draft, cut);
      assert.deepEqual([confirmed.cutFromServed, confirmed.archiveUnasked], [true, false]);
      assert.ok(confirmed.lacking.includes("archive_save"));
      await w.done("ann", C.readyEvidence, { ...on(draft), after: null });
      assert.equal(await archiveAsked(w, archive), before);
      // Longer than what is owed is asked for by itself, so that nothing else asks from here.
      await w.pass(4 * DAY);
      const later = await archiveAsked(w, archive);
      await w.done("ann", C.readyEvidence, { ...on(draft), after: null });
      assert.ok((await archiveAsked(w, archive)) > later);
    },

  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  // canon:51xhbz — How a firsthand observation is attributed is the member's choice among four levels
  "whoever captured a document has each account they signed of it shown once they are credited by name": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document, bytes } = await capture(w, "https://port.example/minutes", "The Board approved the lease.", "bo");
    const key = await keyOf(w, "bo");
    for (const words of ["I saved it at noon.", "I saw the page change after."]) {
      const signature = await sign(key, NS_RATIFY, captureAccountStatement(digestOf(sha256(bytes)), words));
      await w.done("bo", addCaptureAccount, { document, words, signature, key: key.key } as never);
      await w.pass(SECOND);
    }
    const draft = await draftOn(w, [{ question: await finding(w, [document]) }]);
    await lookThrough(w, draft, document);
    const shown = async () => (await told(w, draft, document)).confirmed.accounts;
    assert.deepEqual(
      (await shown()).map(({ inTheCase }) => inTheCase),
      [false, false],
    );
    const before = await pinned(w, draft);
    const mine = { ...on(draft), for: "everything_else" } as const;
    await w.done("bo", C.chooseCredit, { on: mine, credit: { level: "name" }, reason: "I stand by it." });
    assert.deepEqual(
      (await shown()).map(({ inTheCase }) => inTheCase),
      [true, true],
    );
    assert.equal(new Set((await shown()).map((one) => one.account)).size, 2);
    assert.deepEqual(await lapsed(w, draft, before.pins), ["credit_changed"]);
    // To the owner it is no credit of theirs, and of whom it is isn't told.
    const { credits } = await w.done("ann", C.credits, { ...on(draft), after: null, limit: 100 });
    assert.equal(credits.items.filter((one) => one.for === "everything_else").length, 1);
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  "a case with an archive stands no longer once somebody covers something in another file of it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const files = [
      ["a.txt", bytesOf("The Board approved the lease.")],
      ["b.txt", bytesOf("The Board heard Rosa Lind, 510 555 0142, on the lease.")],
    ] as const;
    const [first = "", second = ""] = await captureFiles(w, files);
    const draft = await draftOn(w, [{ question: await finding(w, [first]) }]);
    await lookThrough(w, draft, first);
    await lookThrough(w, draft, second);
    const before = await pinned(w, draft);
    const [one] = before.materials;
    assert.ok(one !== undefined && "own" in one);
    assert.deepEqual(one.files.map(({ is }) => is).sort(), ["container", "original", "text"]);
    assert.deepEqual(await lapsed(w, draft, before.pins), []);
    await lookThrough(w, draft, second, "none");
    assert.deepEqual(await lapsed(w, draft, before.pins), ["cover_changed"]);
  },

  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a photo stated by its fingerprint alone stands until it is out of use, and is then told as held": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const photo = await bring(w, PIXEL, { name: "sign.png" });
    const seen = await account(w, "bo", "The clerk read the lease aloud.");
    const draft = await draftOn(w, [
      { question: await finding(w, [seen]) },
      { question: await finding(w, [photo.document], "Is there a sign?"), role: "supporting" },
    ]);
    const { pins } = await pinned(w, draft);
    assert.deepEqual(await lapsed(w, draft, pins), []);
    threatsOf(w).set(sha256(PIXEL), ["Eicar-Test"]);
    await w.pass(8 * DAY);
    const held = await told(w, draft, photo.document);
    assert.equal(held.travels.as, "held");
    for (const who of ["ann", null] as const) assert.deepEqual(await lapsed(w, draft, pins, who), ["material_removed"]);
  },
});
