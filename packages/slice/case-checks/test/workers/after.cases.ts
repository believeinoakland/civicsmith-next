// What follows a case: the acknowledgments and outcomes of one that was published, a reason removed for good, what a
// copy put back keeps, what a review copy may still show and its sentences cite, and what a published case owes.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import {
  bindPackage,
  declareTable as declareStored,
  openStore,
  parseStoreName,
  projectStore,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import type { DraftCite } from "@civicsmith/slice-case-drafts";
import { bytesOf, readyEvidence } from "@civicsmith/slice-case-evidence";
import { expungeFromQuestion } from "@civicsmith/slice-citing";
import { docketOwes } from "@civicsmith/slice-docket-signing";
import { drawCaseId } from "@civicsmith/slice-publication";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { declareTable } from "@civicsmith/substrate-datasets";
import { casesObject } from "@civicsmith/workers-test/cases";
import { rebuilt } from "@civicsmith/workers-test/copies";
import { DAY, DUES, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { arrivedAt, bring, capture, limit } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { keyOf } from "@civicsmith/world/keys";
import { paragraph } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { publicationOf, publishedFamilyOf } from "@civicsmith/world/slice-publication";
import { held, publishCase } from "@civicsmith/world-published/publishers";
import * as C from "../../contract.ts";
import { composerOf } from "../../src/composer.ts";
import { standingOf } from "../../src/standing.ts";
import { runIn, State } from "../../src/state.ts";
import { ACKNOWLEDGED, ACKNOWLEDGED_SALT, TABLES } from "../../src/tables.ts";
import { checkedText } from "./checked-text.ts";
import {
  calculated,
  column,
  composed,
  drafted,
  finding,
  judged,
  kept,
  pause,
  sheet,
  wants,
  worded,
} from "./support.ts";
import { checksOf, evidenceOf, NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const MINUTES = "Item 7. The Board approved the lease.\n\nNo vote was taken.";
const project = TIPS as Id<string>;
/** A relied-on document that nothing confirms, and that an owner says they rely on all the same; with what else the
 *  finding rests on, and the document that is in. */
async function relied(w: World, also: { readonly sheet: string; readonly target: object } | null = null) {
  const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
  await checkedText(w, document, paragraph(0));
  const rests = also === null ? [] : [{ target: also.target } as never];
  const question = await finding(w, [{ document, place: paragraph(0) }, ...rests]);
  const documents = also === null ? [document] : [document, also.sheet];
  const draft = await drafted(w, [question], documents, { role: "relied_on" });
  await w.done("ann", readyEvidence, { project: TIPS, draft, after: null });
  const reason = "The Board publishes nothing else.";
  for (const one of (await composed(w, draft)).wants) {
    if (one.want !== "self_attested_acknowledged") continue;
    const of = { selfAttested: one.document, reason };
    await w.done("ann", C.acknowledgeForCase, { project: TIPS, draft, shown: one.shown as string, of });
  }
  await w.settle();
  await w.pass(SECOND);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const made = () => composed(w, draft, { as }, "ann", worded(question));
  return { document, question, draft, made };
}

/** Publishes a case as it was composed, with the files it would carry, and answers which edition it is. */
async function publishedAs(w: World, { document, files }: C.CaseComposed) {
  if (document === null) assert.fail("the case has no text");
  const ctx = await w.as("ann");
  for (const file of files)
    held(value(await bytesOf(evidenceOf(w), ctx, file, { offset: 0, length: 10_000_000 })).bytes);
  const all = { ...publishedFamilyOf(w), clock: w.clock, team: w.team() };
  await w.pass(SECOND);
  await publishCase(all, { ctx, member: "ann" as never, key: await keyOf(w, "ann") }, document);
  return { case: document.case, edition: document.edition };
}

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "a reason removed for good counts as none, voids the case that quoted it, and is told by its ground under a hold":
    async (state, env) => {
      const w = world(state, env);
      const checking = checksOf(w);
      const { document, draft, made } = await relied(w);
      const of = kept(await made());
      const places = [{ draft, document }];
      const twice = [...places, ...places];
      const act = { project: TIPS, places, ground: { ground: "confidential" }, reason: "It names a child." } as const;
      const none = { ...act, places: [...places, { draft, document: "INFO-2026-aaaaaaaaaaaaaaaa" }] };
      assert.equal(await w.refused("ann", C.expungeFromChecks, none), "nothing_there");
      assert.equal(await w.refused("bo", C.expungeFromChecks, act), "not_an_owner");
      const link = { ...act, reason: "https://port.example.gov/why" };
      assert.equal(await w.refused("ann", C.expungeFromChecks, link), "text_malformed");
      w.here.hold = true;
      assert.equal(await w.refused("ann", C.expungeFromChecks, act), "hold_in_place");
      const unlawful = { ...act, places: twice, ground: { ground: "unlawful_to_hold" } } as const;
      assert.deepEqual(await w.done("ann", C.expungeFromChecks, unlawful), { expunged: 1 });
      const { expunged } = C.checksExpungedUnderHold(checking, project, null, 10);
      assert.deepEqual(
        expunged.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
        [[TIPS, "unlawful_to_hold", "ann", "in_place"]],
      );
      assert.doesNotMatch(JSON.stringify(expunged), /child|publishes/);
      assert.deepEqual(C.whatMoved(checking, of, null).causes, ["check_fails"]);
      assert.deepEqual(
        (await judged(w, of)).faults.map(({ check }) => check),
        ["self_attested_misstated"],
      );
      assert.deepEqual(wants(await made()), ["self_attested_acknowledged"]);
    },

  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:rmtktn — The consequences of a change are written before the record of the change
  "a published case ends what was acknowledged for its draft, and its outcomes are told until whoever keeps them heard":
    async (state, env) => {
      const w = world(state, env);
      const checking = checksOf(w);
      const slots = slotsOf(w);
      slots.determined = { ...NOTHING_DETERMINED, carried: ["ACT-one", "ACT-two"] };
      const { draft, document, made } = await relied(w);
      const { worked } = C.acknowledgedAfter(checking, project, null, 10);
      assert.deepEqual(
        worked.map((one) => one.draft),
        [draft],
      );
      const of = kept(await made());
      const isUnseen = async () => C.seenOfCase(checking, await w.as("ann"), of.pins).unseen;
      assert.equal(await isUnseen(), false);
      slots.hides = true;
      assert.equal(await isUnseen(), true);
      const store = (checking as unknown as State).store(TIPS);
      const closed = () =>
        value(
          transact(
            store,
            { producedBy: { component: C.CASE_CHECKS_PACKAGE.name, version: "1" }, actor: "ann" as never },
            (tx) => {
              C.caseWasPublished(checking, tx, of.draft, of.as, of.pins);
              return { ok: true, value: true } as const;
            },
          ),
        );
      closed();
      slots.isAway = true;
      assert.equal(C.tellOutcomes(checking, project), false);
      slots.isAway = false;
      assert.equal(C.tellOutcomes(checking, project), true);
      assert.deepEqual(slots.published, [[TIPS, ["ACT-one", "ACT-two"], of.as]]);
      closed();
      assert.equal(C.tellOutcomes(checking, project), true);
      assert.equal(slots.published.length, 1);
      assert.deepEqual(wants(await made()), ["self_attested_acknowledged"]);
      assert.equal(C.caseStates(checking, of.pins, [document as Id<string>]), true);
      assert.equal(C.caseStates(checking, of.pins, ["INFO-2026-aaaaaaaaaaaaaaaa" as Id<string>]), false);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "a copy stands, and its sentences may cite and show, while what they rest on is held and open, and no longer": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const composer = composerOf(checksOf(w) as unknown as State);
    const text = `${MINUTES}\n\nWrite to 123 Elm Street, Oakland, CA 94607. 612 345 678 or 5550142, in 2025.`;
    // By a link that holds a key: nothing shows that it was public.
    const { document } = await capture(w, "https://port.example.gov/minutes?sig=1", text);
    const [question, other] = [
      await finding(w, [{ document, place: paragraph(2) }]),
      await finding(w, [document], {}, "It was put to a vote"),
    ];
    const claim = (one: string) => ({ claim: { question: one, version: "first" } });
    const contradiction = await conflict(w, claim(question), claim(other));
    await w.pass(SECOND);
    // Nobody has looked through the document yet, which may list private persons: it is named whole, and nothing is quoted.
    const draft = await drafted(w, [question], []);
    const whole = (await composed(w, draft)).asked.draft;
    const drawn = value(await composer.compose(await w.as("ann"), whole));
    const quoted = JSON.stringify(drawn.evidence.facts.chain);
    assert.doesNotMatch(quoted, /Elm Street|5550142|in 2025/);
    assert.deepEqual(
      drawn.evidence.facts.chain?.[0]?.legs.map((leg) => "passages" in leg && leg.passages),
      [[]],
    );
    assert.equal(composer.stands(drawn.rests), true);

    const cites = [
      { to: "material", document, capture: null },
      { to: "finding", question },
      { to: "contradiction", contradiction },
      { to: "level", level: "documents" },
      { to: "material", document: "INFO-2026-aaaaaaaaaaaaaaaa", capture: null },
      { to: "timeline", occurrence: "EVT-2026-aaaaaaaaaaaaaaaa" },
    ] as unknown as readonly DraftCite[];
    const named = [true, true, true, true, false, false];
    assert.deepEqual(composer.sees(await w.as("ann"), project, cites), named);
    assert.deepEqual(composer.mayShow(project, cites), named);
    await pause();
    await w.done("ann", expungeDocument, {
      document,
      ground: { ground: "unlawful_to_hold" },
      reason: "It names a child.",
    });
    await w.settle();
    assert.equal(composer.stands(drawn.rests), false);
    assert.deepEqual(composer.mayShow(project, cites), [false, false, false, true, false, false]);
    // The question that rested on it is held still, and so is not gone.
    const [paper, , , level, ...none] = cites;
    const those = [paper, { to: "finding", question }, level, ...none] as readonly DraftCite[];
    assert.deepEqual(composer.gone(project, those), [true, false, false, true, true]);
  },

  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "of a list of private persons that wasn't public a case and its copy tell the name alone, and one that rests on it alone is refused":
    async (state, env) => {
      const w = world(state, env);
      const roll = await sheet(w, "roll.csv", [column("name"), column("race")], ["Rosa Lind,Black", "Al Moe,White"]);
      const steps = [{ as: "count", op: "count", from: "roll" }];
      const recipe = { method: "bio-calc/2", inputs: [{ name: "roll", kind: "table" }], steps, output: "count" };
      const calculation = await calculated(w, { inputs: [{ name: "roll", ref: roll.ref }], recipe });
      const extent = { kind: "sheet-range", ref: "csv!A2:B2", sheet: "csv", range: "A2:B2" };
      const quoting = { document: roll.document, place: extent } as never;
      const alone = await finding(w, [quoting]);
      const made = await composed(
        w,
        await drafted(w, [alone], [roll.document], { lists: true }),
        {},
        "ann",
        worded(alone),
      );
      assert.doesNotMatch(JSON.stringify([made.text, made.evidence.facts]), /Rosa|Al Moe|A2:B2/);
      const [material] = made.evidence.facts.materials ?? [];
      assert.deepEqual([material?.travels.as, material?.text], ["private_list", null]);
      assert.notEqual(material?.sha256, roll.capture);
      const told = async (one: Awaited<ReturnType<typeof composed>>) =>
        (await judged(w, one)).faults.filter(({ check }) => check === "private_list_told").length;
      assert.equal(await told(made), 1);
      // Beside another document it may support a finding.
      const { document: minutes } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      // A link that somebody shared opens it to whoever is given the link, so the case gives its site alone.
      const link = "https://www.dropbox.com/scl/roll.txt?rlkey=f7";
      const { document: shared } = await capture(w, link, "Rosa Lind, Black\n");
      for (const list of [roll.document, shared]) {
        const leg = list === shared ? shared : quoting;
        const beside = await finding(w, [leg, { document: minutes, place: paragraph(0) }]);
        const draft = await drafted(w, [beside], [list, minutes], { lists: true });
        const sound = await composed(w, draft, {}, "ann", worded(beside));
        assert.equal(await told(sound), 0);
        if (list !== shared) continue;
        assert.ok(sound.text?.includes("https://www.dropbox.com (a private link"), wants(sound).join());
        assert.doesNotMatch(sound.text ?? "", /rlkey|Rosa/);
      }

      // A copy gives no figure made from it, before anybody looked through it too.
      const target = { kind: "calculation", calculation };
      const counted = await finding(w, [{ target } as never, { document: minutes, place: paragraph(0) }]);
      for (const looked of [[], [roll.document]]) {
        const whole = (await composed(w, await drafted(w, [counted], looked, { lists: true }))).asked.draft;
        const { evidence } = value(await composerOf(checksOf(w) as unknown as State).compose(await w.as("ann"), whole));
        assert.deepEqual([evidence.facts.calculations, evidence.undrawn.includes("calculations")], [null, true]);
        assert.doesNotMatch(JSON.stringify(evidence.facts), /Rosa|Al Moe/);
      }
    },

  // canon:fef1ad — The outside reviewer
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "a sentence on a determination or an outcome is shown outside while what that rests on may go outside, and is covered else":
    async (state, env) => {
      const w = world(state, env);
      const composer = composerOf(checksOf(w) as unknown as State);
      const slots = slotsOf(w);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const question = await finding(w, [{ document, place: paragraph(0) }]);
      const draft = await drafted(w, [question], [document]);
      const causes = [{ says: "The clerk was away.", shownBy: [] }, "not_established"];
      const office = "Port Board";
      const act: NonNullable<typeof slots.determined>["determinations"][number]["act"] = {
        named: {
          ...{ kind: "vote", days: null, office: { name: office, numbers: [] }, concerned: [], parties: [] },
          ...{ within: null, rows: [], settles: false },
        },
        ...{ what: "A vote", office, when: null, actedBy: [] },
      };
      const determinations = causes.map((cause, n) => ({
        ...{ determination: ["DTM-one", "DTM-two"][n], cause, rests: [], norms: [] },
        act,
        ...{ by: { level: "name", name: "Ann" }, at: "2026-01-01T00:00:00Z" },
      }));
      slots.determined = { ...NOTHING_DETERMINED, determinations: determinations as never, carried: ["ACT-one"] };
      const drawn = value(await composer.compose(await w.as("ann"), (await composed(w, draft)).asked.draft));
      const cites = [
        { to: "determination", determination: "DTM-one" },
        { to: "outcome", carried: "ACT-one" },
      ] as unknown as readonly DraftCite[];
      const shown = () => [composer.mayShow(project, cites), composer.stands(drawn.rests)];
      const calculation = "CALC-2026-aaaaaaaaaaaaaaaa" as Id<"CALC">;
      const inquiry = { kind: "inquiry", inquiry: question as Id<"INQ"> } as const;
      slots.restsOn = [{ document: document as Id<string> }, inquiry];
      assert.deepEqual(shown(), [[true, true], true]);
      // Which words the copy states is told to whoever knows of their removal.
      assert.deepEqual(slots.words, [{ determination: "DTM-one" }, { carried: "ACT-one" }]);
      // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
      slots.restsOn = [{ document: document as Id<string> }, { removed: true }];
      assert.deepEqual(shown(), [[false, false], true], "a sentence may repeat what the copy doesn't state");
      slots.restsOn = [inquiry, { kind: "calculation", calculation }];
      assert.deepEqual(shown(), [[false, false], false], "one thing that can't be told is enough");
      slots.restsOn = null;
      assert.deepEqual(shown(), [[false, false], false]);

      const { document: letter } = await bring(w, "The clerk's letter.");
      const arrived = arrivedAt(w, letter);
      await w.done("ann", recordGiver, {
        document: letter,
        arrived,
        giver: "no_one",
        reason: "It lay on the counter.",
      });
      slots.restsOn = [{ document: letter as Id<string> }];
      assert.deepEqual(shown(), [[true, true], true]);
      await limit(w, letter, [DUES]);
      assert.deepEqual(shown(), [[false, false], false]);

      // The case states a document whose source may not be named, and withholds the source; a sentence isn't shown.
      const { document: given } = await bring(w, "The lease was approved.\n\nNobody voted.");
      await givenBySomeone(w, given);
      const its = await drafted(w, [await finding(w, [given])], [given]);
      slots.restsOn = [{ document: given as Id<string> }];
      const again = value(await composer.compose(await w.as("ann"), (await composed(w, its)).asked.draft));
      assert.deepEqual([composer.mayShow(project, cites), composer.stands(again.rests)], [[false, false], true]);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a copy stands no more, and shows no finding by another account of it, once the claim it states was removed for good":
    async (state, env) => {
      const w = world(state, env);
      const composer = composerOf(checksOf(w) as unknown as State);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const question = await finding(w, [{ document, place: paragraph(0) }]);
      const draft = await drafted(w, [question], [document]);
      const drawn = value(await composer.compose(await w.as("ann"), (await composed(w, draft)).asked.draft));
      const cites = [{ to: "finding", question }] as unknown as readonly DraftCite[];
      assert.deepEqual([composer.stands(drawn.rests), composer.mayShow(project, cites)], [true, [true]]);
      const { seen } = await w.done("ann", readQuestion, { question });
      const places = [{ at: "version", version: "first" }];
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeFromQuestion, {
        ...{ question, seen, places, ground },
        reason: "It names a child.",
      } as never);
      await w.settle();
      assert.deepEqual([composer.stands(drawn.rests), composer.mayShow(project, cites)], [false, [false]]);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a published case whose calculation was given a table read anew since owes that, once it is known since when": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document: sheetOf, bytes } = await capture(
      w,
      "https://port.example.gov/paid.csv",
      "vendor,day\r\nA,2026-01-06\r\n",
    );
    const zone = "America/Los_Angeles";
    /** Declares the sheet a table of its period, by what its second column is said to hold. */
    const declared = (type: string) =>
      w.done("ann", declareTable, {
        capture: sha256(bytes),
        extent: { whole: "file" },
        columns: [column("vendor"), column("day", type)],
        header: ["vendor", "day"],
        vintage: { key: "paid", valid: { valid: { from: "2026-01-01", to: "2026-12-31", precision: "day", zone } } },
        focus: null,
      });
    const steps = [{ as: "count", op: "count", from: "paid" }];
    const calculation = await calculated(w, {
      inputs: [{ name: "paid", ref: { table: (await declared("string")).key } }],
      recipe: { method: "bio-calc/2", inputs: [{ name: "paid", kind: "table" }], steps, output: "count" },
    });
    const { made } = await relied(w, { sheet: sheetOf, target: { kind: "calculation", calculation } });
    const edition = await publishedAs(w, await made());
    const owed = async () => {
      const { items, untold } = await w.done("ann", docketOwes, { case: edition.case, after: null, limit: 10 });
      return { late: items.flatMap((one) => (one.owes === "late" ? [one.late] : [])), untold };
    };
    assert.deepEqual(await owed(), { late: [], untold: [] });
    await w.pass(SECOND);
    await declared("date");
    assert.deepEqual(await owed(), { late: [], untold: ["other_disclosures"] });
    await w.pass(DAY);
    await w.settle();
    const { late, untold } = await owed();
    assert.deepEqual(
      late.map(({ key, code, values }) => [key, code, values]),
      [[`calculation_differs ${calculation}`, "calculation_differs", { calculation }]],
    );
    assert.deepEqual(untold, []);
  },

  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  "an acknowledgment in a team's copy put back stands while its thing does, and what is acknowledged next is told after it":
    async (state, env) => {
      const w = world(state, env);
      const checking = checksOf(w);
      const { draft, document, question } = await relied(w);
      const { next } = C.acknowledgedAfter(checking, project, null, 10);
      const was = (await composed(w, draft)).wants;
      // A copy brings every row of this package but those that never leave, its secrets.
      (checking as unknown as State).transact(null, project, (tx) => {
        for (const table of TABLES) if (table.exportClass === "never") runIn(tx, sql`DELETE FROM ${table}`);
        return { ok: true, value: true } as const;
      });
      rebuilt(C.caseChecksRebuild(checking));
      assert.deepEqual([was, wants(await composed(w, draft, {}, "ann", worded(question)))], [[], []]);
      const claim = (one: string) => ({ claim: { question: one, version: "first" } });
      await conflict(w, claim(question), claim(await finding(w, [document], {}, "It was put to a vote")));
      const want = (await composed(w, draft)).wants.find((one) => one.want === "conflict_acknowledged");
      if (want?.want !== "conflict_acknowledged") assert.fail("it is not wanted");
      const of = { conflict: want.conflict as string, finding: want.finding as string };
      await w.done("ann", C.acknowledgeForCase, { project: TIPS, draft, shown: want.shown as string, of });
      const { worked } = C.acknowledgedAfter(checking, project, next, 10);
      assert.deepEqual(
        worked.map((one) => one.draft),
        [draft],
      );
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "an acknowledgment kept before its word had a table of its own is held, without that word, and is asked for again":
    async (state) => {
      const steady = { fill: (into: Uint8Array) => void crypto.getRandomValues(into) };
      const opened = () => value(openStore(state.storage, value(parseStoreName("team")), { now: () => 0 }, steady));
      const { migrations } = ACKNOWLEDGED;
      const first = value(declareStored({ ...ACKNOWLEDGED, migrations: migrations.slice(0, 1) } as never));
      const tables = [first, ...TABLES.filter((one) => one !== ACKNOWLEDGED && one !== ACKNOWLEDGED_SALT)];
      const before = value(bindPackage(opened(), { ...C.CASE_CHECKS_PACKAGE, tables }));
      const by = { producedBy: { component: C.CASE_CHECKS_PACKAGE.name, version: "1" }, actor: "ann" as never };
      transact(projectStore(before, project), by, (tx) => {
        runIn(
          tx,
          sql`INSERT INTO ${first} (project, act, draft, kind, thing, finding, salt, stood, by_actor, at, gone) VALUES (${TIPS}, 1, 'd', 'own_matter', '', '', 's', 'x', 'ann', '2026-12-26T00:00:00.000Z', 0)`,
        );
        return { ok: true, value: true } as const;
      });
      const store = value(bindPackage(opened(), C.CASE_CHECKS_PACKAGE));
      const now = new State({ store } as never);
      const of = { kind: "own_matter", thing: "", finding: "" } as const;
      assert.equal(
        now.rows(project, sql`SELECT * FROM ${ACKNOWLEDGED}`).some((row) => "salt" in row),
        false,
      );
      assert.deepEqual(standingOf(now, project, "d", of, { stood: "x" as never }), { is: "moved" });
    },
});
