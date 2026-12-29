// Each document of a case as the case may tell it: which file of it travels, by which fingerprint it is stated, who may
// see it, what of a person is covered in it, and what confirms it.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import { writeCalculationInput } from "@civicsmith/slice-case-facts";
import { drawOn } from "@civicsmith/slice-project-stances";
import { RENDITIONS_PACKAGE } from "@civicsmith/slice-renditions";
import { calculationForCase, createCalculation } from "@civicsmith/substrate-analysis";
import { declareTable } from "@civicsmith/substrate-datasets";
import { declareNorm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINE, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { paragraph } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { draftOn, findingsOf } from "@civicsmith/world-drafts";
import { concludedFor } from "@civicsmith/world-stances/cases";
import * as C from "../../contract.ts";
import { account, finding, lapsed, looksFromBefore, lookThrough, on, pinned, reachOf } from "./support.ts";
import { evidenceOf, world } from "./world.ts";

type Told = Extract<C.MaterialHere, { readonly own: Sha256Hex }>;
/** What a case tells of one document, in a member's sight. */
async function told(w: World, draft: string, document: string, who: Who = "ann"): Promise<Told> {
  const one = (await pinned(w, draft, who)).materials.find(({ material }) => material === document);
  return one !== undefined && "own" in one ? one : assert.fail(JSON.stringify(one));
}
const reads = async (w: World, draft: string, document: string, who: Who) => {
  const reach = await reachOf(w, draft, who);
  const { materials } = await C.materialOf(evidenceOf(w), await w.as(who), reach, [document as Id<string>]);
  return materials[0]?.is;
};
const bytesOf = async (w: World, file: C.FileBehind, range = { offset: 0, length: 100_000 }) => {
  const read = await C.bytesOf(evidenceOf(w), await w.as("ann"), file, range);
  return read.ok ? sha256(read.value.bytes) : read.code;
};
/** A picture of one point. */
const PIXEL = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="),
  (letter) => letter.charCodeAt(0),
);
const HOME = "The Board heard Rosa Lind, 510 555 0142, on the lease.";

export const Cases = casesObject({
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  "a document is stated by its own fingerprint only where it travels whole, and each file is given by its digest":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example/minutes", HOME);
      const seen = await account(w, "bo", "The clerk read the lease aloud.");
      const draft = await draftOn(w, [{ question: await finding(w, [document, seen]) }]);

      // Until somebody has looked through it nothing of it travels, and its own fingerprint is stated nowhere.
      const before = await told(w, draft, document);
      assert.deepEqual([before.travels.as, before.sealed, before.files], ["unchecked", true, []]);
      assert.notEqual(before.stated, before.own);

      const { copy } = await lookThrough(w, draft, document, "none");
      const covered = await told(w, draft, document);
      assert.deepEqual([covered.travels.as, covered.sealed, covered.text === null], ["covered_copy", true, false]);
      assert.deepEqual(covered.files.map(({ is }) => is).sort(), ["copy", "copy_text"]);
      const { own: _, ...stated } = covered;
      assert.ok(!JSON.stringify(stated).includes(covered.own));
      assert.equal(covered.files[0]?.sha256, copy?.digest);
      for (const file of covered.files) assert.equal(await bytesOf(w, file), file.sha256, file.is);

      await lookThrough(w, draft, document, "all");
      const whole = await told(w, draft, document);
      assert.deepEqual([whole.travels.as, whole.sealed, whole.stated], ["whole", false, whole.own]);
      assert.deepEqual(whole.files.map(({ is }) => is).sort(), ["original", "text"]);
      const theirs = await told(w, draft, seen);
      assert.deepEqual([theirs.is, theirs.sealed, theirs.source.withheld], ["observation", false, false]);
      for (const file of [...whole.files, ...theirs.files]) assert.equal(await bytesOf(w, file), file.sha256, file.is);

      // Another copy is never given in the place of the one asked for.
      const file = whole.files.find(({ is }) => is === "original") ?? assert.fail();
      assert.equal(await bytesOf(w, { ...file, sha256: sha256("another") }), "file_absent");
      assert.equal(await bytesOf(w, file, { offset: -1, length: 1 }), "range_malformed");
    },

  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  // canon:343836 — A write over a stale base is never silently applied
  "a member looks through a document as it was shown, and marks what was not found": async (state, env) => {
    const w = world(state, env);
    const { document } = await capture(w, "https://port.example/minutes", `${HOME}\n\nShe lives by the lake.`);
    const draft = await draftOn(w, [{ question: await finding(w, [document]) }]);
    const asked = { ...on(draft), document };
    const { shown, found, checked } = await w.done("bo", C.homeDetails, asked);
    assert.deepEqual([found.map(({ inTheCase }) => inTheCase.as), checked], [["covered"], null]);
    const given = { ...asked, shown, notPersonal: [], marked: [], lists: { is: "none" } } as const;
    const wrong = { ...given, notPersonal: ["nothing found"] };
    assert.equal(await w.refused("bo", C.checkHomeDetails, wrong), "detail_unknown");
    const place = { at: "extent", extent: paragraph(1) } as const;
    const marked = [{ what: "home_address", place }] as const;
    const after = await w.done("bo", C.checkHomeDetails, { ...given, marked });
    assert.deepEqual(
      [after.checked?.by, after.marked, after.copy?.covered.includes("home_address")],
      ["bo", marked, true],
    );
    // Somebody looked meanwhile: what the first was shown stands no more.
    assert.equal(await w.refused("ann", C.checkHomeDetails, given), "shown_moved");
    assert.equal(await w.refused("dee", C.homeDetails, asked), "draft_unknown");
    await findingsOf(w, draft, []);
    assert.equal(await w.refused("bo", C.homeDetails, asked), "not_in_the_case");
  },

  // canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "an area covers one number that was found without a place, and one marked for a listed person's name none": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const page =
      "<html><body><nav>Call Ann at (510) 555-0142, or Bo at (510) 555-0143</nav><p>Jane Doe, Black, denied.</p></body></html>";
    const { document } = await bring(w, page, { name: "applicants.html" });
    const draft = await draftOn(w, [{ question: await finding(w, [document]) }]);
    const asked = { ...on(draft), document };
    const { shown, found } = await w.done("ann", C.homeDetails, asked);
    assert.deepEqual(
      found.map(({ what, stands }) => [what, stands.map(({ places }) => places.length)]),
      [
        ["phone_number", [0]],
        ["phone_number", [0]],
      ],
    );
    const area = (what: string, top: number) => ({ what, place: { at: "area", page: 0, box: [0, top, 90, top + 20] } });
    const [name, ann, bo] = [area("listed_person", 0), area("phone_number", 20), area("phone_number", 40)];
    for (const [marked, code] of [
      [[name], "detail_unplaced"],
      [[name, ann], "detail_unplaced"],
      [[name, ann, ann], "detail_unplaced"],
      // Then each has an area; but a web page has no areas, so no copy is made.
      [[name, ann, bo], "detail_unknown"],
    ] as const) {
      const given = { ...asked, shown, notPersonal: [], marked, lists: { is: "covered" } } as never;
      assert.equal(await w.refused("ann", C.checkHomeDetails, given), code);
    }
  },

  // canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "whoever looks says whether it lists private persons, as they covered it, and a look from before that was asked counts for nothing":
    async (state, env) => {
      const w = world(state, env);
      const list = "Jane Doe, Black, denied.\n\nRoy Poe, White, granted.\n\nThe clerk read the list aloud.";
      const { document } = await capture(w, "https://port.example/applicants", list);
      const draft = await draftOn(w, [{ question: await finding(w, [document]) }]);
      const asked = { ...on(draft), document };
      const marked = [
        { what: "listed_person", place: { at: "extent", extent: paragraph(0), chars: [0, 8] } },
        { what: "listed_person", place: { at: "extent", extent: paragraph(1), chars: [0, 7] } },
      ] as const;
      const { shown } = await w.done("ann", C.homeDetails, asked);
      const given = { ...asked, shown, notPersonal: [] };
      const [none, covered] = [{ is: "none" }, { is: "covered" }] as const;
      const other = [{ ...marked[0], what: "home_address" }] as const;
      for (const [says, places] of [
        [covered, []],
        [covered, other],
        [none, marked],
      ] as const) {
        const wrong = { ...given, marked: places, lists: says };
        assert.equal(await w.refused("ann", C.checkHomeDetails, wrong), "list_uncovered");
      }
      // Nothing was made of what was refused.
      for (const what of ["listed_person", "home_address"]) assert.deepEqual(w.keeps(RENDITIONS_PACKAGE, what), []);

      const looked = await w.done("ann", C.checkHomeDetails, { ...given, marked, lists: covered });
      assert.deepEqual([looked.checked?.lists, looked.copy?.covered], [covered, ["listed_person"]]);
      const { pins } = await pinned(w, draft);
      const its = await told(w, draft, document);
      assert.deepEqual([its.travels.as, its.sealed], ["covered_copy", true]);
      assert.deepEqual(its.files.map(({ is }) => is).sort(), ["copy", "copy_text"]);
      for (const file of its.files) {
        const read = value(await C.bytesOf(evidenceOf(w), await w.as("ann"), file, { offset: 0, length: 100_000 }));
        const words = new TextDecoder().decode(read.bytes);
        assert.doesNotMatch(words, /Jane|Doe|Roy|Poe/, file.is);
        // The race stays readable beside what is covered, in the copy and in its text, which is read from it.
        assert.match(words, /Black, denied[^]*White, granted/, file.is);
      }
      assert.deepEqual(await lapsed(w, draft, pins), []);

      looksFromBefore(w);
      assert.deepEqual(await lapsed(w, draft, pins), ["cover_changed"]);
      const before = await told(w, draft, document);
      assert.deepEqual([before.travels.as, before.covers.looked, before.files], ["unchecked", null, []]);
      // What was marked then is there to be saved anew, with the answer.
      const again = await w.done("bo", C.homeDetails, asked);
      assert.deepEqual([again.checked, again.copy, again.marked], [null, null, marked]);
      await w.done("bo", C.checkHomeDetails, { ...given, shown: again.shown, marked, lists: covered });
      assert.equal((await told(w, draft, document)).travels.as, "covered_copy");
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "what the call may not see, or could never have seen, reads alike": async (state, env) => {
    const w = world(state, env);
    const kept = await bring(w, "The Board approved the lease.", { limitedTo: [MINE] });
    const open = await capture(w, "https://port.example/open", "The Board approved the lease.");
    const theirs = await finding(w, [kept.document], "Who wrote about the lease?", MINE);
    const draft = await draftOn(w, [{ question: await finding(w, [open.document]) }, { question: theirs }]);
    assert.equal(await reads(w, draft, kept.document, "bo"), "unseen");
    assert.equal(await reads(w, draft, open.document, { away: "ann" }), "unseen");
    const { withheld, materials, findings } = await reachOf(w, draft, "bo");
    const sights = materials.map(({ material, seen }) => [material, seen]);
    assert.deepEqual(
      [withheld, sights, findings.map(({ seen }) => seen)],
      [
        true,
        [
          [open.document, true],
          [kept.document, false],
        ],
        [true, false],
      ],
    );

    // What was removed says who could see it only while its bytes are held as something else yet.
    const ground = { ground: "unlawful_to_hold" } as const;
    const remove = (document: string) =>
      w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
    await remove(open.document);
    assert.equal(await reads(w, draft, open.document, "bo"), "gone");
    assert.equal(await reads(w, draft, kept.document, "bo"), "unseen");
    await remove(kept.document);
    assert.equal(await reads(w, draft, open.document, "bo"), "unseen");
    assert.equal(await reads(w, draft, kept.document, "bo"), "unseen");
  },

  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  // canon:enk06k — Only a concluded finding may be a member of a case
  "a case reaches the document that holds a law, a photo and an account, and of a question not concluded on nothing":
    async (state, env) => {
      const w = world(state, env);
      const law = await capture(w, "https://port.example/code", "Every lease is posted within ten days.");
      const norm = await w.done("ann", declareNorm, {
        citation: "Port Ellery Municipal Code 1.01",
        kind: "ordinance",
        issuer: { name: "City of Port Ellery" },
        held: { state: "text", text: [{ document: law.document, extent: paragraph(0) }] },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: { stated: false }, end: { stated: false } },
        basis: null,
        supersedes: null,
        reason: "It binds the port.",
        inquiry: null,
        restrictedTo: null,
        detail: null,
      } as never);
      const photo = await bring(w, PIXEL, { name: "sign.png" });
      const tip = await account(w, "cy", "A clerk said that nobody voted.", { relays: "unnamed" });
      const question = await opened(w, "Was the lease posted?");
      await cited(w, question, { target: { kind: "standard", norm: norm.id, portion: null } } as never);
      for (const document of [photo.document, tip]) await cited(w, question, { document, place: null });
      await accepted(w, question, "The lease was never posted");
      await w.done("ann", drawOn, { project: TIPS, question });
      const draft = await draftOn(w, [{ question }]);
      const open = await reachOf(w, draft);
      assert.deepEqual(
        [open.findings.map(({ version, seen }) => [version, seen]), open.materials, open.withheld],
        [[[null, true]], [], false],
      );

      await concludedFor(w, TIPS, question);
      const { reach, materials, days } = await pinned(w, draft);
      assert.deepEqual(reach.unread, []);
      const by = new Map(reach.materials.map((one) => [one.material as string, one.by]));
      assert.deepEqual([by.get(law.document), by.get(photo.document)], [["standard"], ["leg"]]);
      const is = new Map(materials.map((one) => [one.material as string, one]));
      const picture = is.get(photo.document);
      assert.deepEqual(
        picture !== undefined && "own" in picture && [picture.is, picture.own, picture.sealed, picture.files],
        ["photo", sha256(PIXEL), true, []],
      );
      const relayed = is.get(tip);
      assert.equal(relayed !== undefined && "own" in relayed && relayed.source.withheld, true);
      assert.equal(days.length, 1);
    },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  "in a case with an unnamed source a timestamp of that day waits, and what tells its hour is left out or put back":
    async (state, env) => {
      const w = world(state, env);
      const fetched = await capture(w, "https://port.example/minutes", "The Board approved the lease.");
      const given = await bring(w, "A letter about the lease.\n");
      await givenBySomeone(w, given.document);
      const draft = await draftOn(w, [{ question: await finding(w, [fetched.document, given.document]) }]);
      const { made, next } = await w.done("ann", C.readyEvidence, { ...on(draft), after: null });
      assert.deepEqual([made.length, made.every(({ waits }) => waits), next], [2, true, null]);
      assert.ok(made.every(({ lacking }) => lacking.includes("timestamp")));
      const { days } = await pinned(w, draft);
      const now = new Date(w.clock.now()).toISOString() as never;
      assert.match(String(C.momentOf(days, now)), /^\d{4}-\d\d-\d\d$/);
      const tomorrow = new Date(w.clock.now() + DAY).toISOString() as never;
      assert.equal(C.momentOf(days, tomorrow), tomorrow);
      await w.pass(2 * DAY);
      assert.equal((await told(w, draft, given.document)).confirmed.waits, false);

      // Nothing is held of a timestamp here, so there is none that tells the hour; a signed account any owner may judge.
      const out = { ...on(draft), document: fetched.document, leftOut: true } as const;
      assert.equal(await w.refused("ann", C.leaveOutOfCase, { ...out, what: "timestamp" }), "tells_no_hour");
      await w.done("ann", C.leaveOutOfCase, { ...out, what: "signed_accounts" });
      assert.deepEqual((await told(w, draft, fetched.document)).leftOut, ["signed_accounts"]);
      await w.done("ann", C.leaveOutOfCase, { ...out, what: "signed_accounts", leftOut: false });
      assert.deepEqual((await told(w, draft, fetched.document)).leftOut, []);
      assert.equal(await w.refused("bo", C.leaveOutOfCase, { ...out, what: "signed_accounts" }), "not_an_owner");

      const knows = { ...on(draft), material: fetched.document, knows: { notSafeToSay: true } } as const;
      assert.equal(await w.refused("ann", C.sayHowTheyKnow, knows), "source_not_withheld");
      await w.done("ann", C.sayHowTheyKnow, { ...knows, material: given.document });
      assert.deepEqual((await told(w, draft, given.document)).source.howTheyKnow, { notSafeToSay: true });
    },

  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  // canon:fp4kz9 — What the case file holds
  "how a calculation read the identifiers it joined on is given by its digest, as the table a stranger reads it from":
    async (state, env) => {
      const w = world(state, env);
      const column = { name: "vendor", type: "string", role: null, resolves: null, unit: null, combinedMeasure: false };
      const listed = async (name: string, numbers: readonly string[]) => {
        const { bytes } = await bring(w, `vendor\r\n${numbers.join("\r\n")}\r\n`, { name, mediaType: "text/csv" });
        const { key } = await w.done("ann", declareTable, {
          capture: sha256(bytes),
          extent: { whole: "file" },
          columns: [{ ...column, locale: null }],
          header: ["vendor"],
          vintage: null,
          focus: null,
        });
        return { table: key };
      };
      const inputs = [
        { name: "a", ref: await listed("paid.csv", ["V-000500", "V-501"]) },
        { name: "b", ref: await listed("billed.csv", ["v 500", "Acme"]) },
      ];
      const { id: calculation } = await w.done("ann", createCalculation, {
        question: "How many were paid?",
        terms: { counts: "vendors", population: null, definition: null, measuresOn: null },
        period: { value: "2025", precision: "edtf", zone: "America/Los_Angeles" },
        kind: "count",
        inputs,
        recipe: {
          method: "bio-calc/1",
          inputs: inputs.map(({ name }) => ({ name, kind: "table" })),
          steps: [
            { as: "met", op: "join", left: "a", right: "b", on: { left: "vendor", right: "vendor" }, space: "vendor" },
            { as: "n", op: "count", from: "met" },
          ],
          output: "n",
        },
        threshold: null,
        methodNote: null,
        evidenceOf: [],
        focus: null,
      } as never);
      const held = calculationForCase(analysisOf(w), await w.as("ann"), calculation);
      const { readings } = (held.ok && held.value.settings.spaces[0]) || assert.fail("no space was read");
      const table = {
        fields: ["written", "normal"].map((name) => ({ name, type: "string" })),
        rows: readings.map((one) => ({ written: one.written, normal: one.normal ?? "" })),
      };
      const digest = sha256(writeCalculationInput(table as never));
      assert.equal(await bytesOf(w, { calculation, is: "readings", sha256: digest }), digest);
      assert.equal(await bytesOf(w, { calculation, is: "input", sha256: digest }), "file_absent");
    },
});
