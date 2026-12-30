// What a case is given of what the team determined and of what came of it, in the case's own form.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { newDraftId } from "@civicsmith/kernel-work";
import { expungeFromDeterminations, readDetermination } from "@civicsmith/slice-determinations";
import { askForDate } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, TIPS } from "@civicsmith/world";
import { placed } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { judged, OFFICE } from "@civicsmith/world-determinations/cases";
import {
  carryOutcome,
  expungeFromSuccessRecords,
  outcomesCarried,
  outcomesPublished,
  type SuccessActId,
  withdrawCarried,
} from "../../contract.ts";
import { caseOf, readsOf } from "./given.ts";
import {
  breach,
  carrying,
  cured,
  day,
  event,
  foundPublished,
  governs,
  harm,
  laidIn,
  piece,
  putRight,
  recorded,
  rested,
  says,
  stating,
} from "./support.ts";
import { editionAddress, preparedOf, successesOf, world } from "./world.ts";

const letting = (act: string) => ({
  what: [{ act }],
  ground: { ground: "unlawful_to_hold" } as const,
  reason: "It was given in confidence.",
});

export const Cases = casesObject({
  // canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
  // canon:nh6ewp — The published form of an obligation-against-act finding
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  "a case is given each determination on its findings, whatever it found, and its own checks find no fault in it":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const paper = { piece: await passage(w, its.found.document) };
      const on = async (date: string) => event(w, day(date));
      const drafted = { draft: newDraftId(w.randomness), edited: false };
      const cause = { says: { words: "The clerk was away.", drafted }, shownBy: [paper.piece] };
      const more = { did: paper, cause };
      const broken = await its.determined("noncompliant", await on("2024-07-01"), its.findings, more);
      const asks = "Was the rule waived for that lease?";
      await its.determined("unclear", await on("2024-07-02"), its.findings, { asks });
      // One of them rests on a finding of another case too.
      const other = await foundPublished(w, "Was the ferry on time?");
      const elsewhere = { from: "published", ...other.edition, finding: other.question } as const;
      const [here] = its.findings;
      const at = await on("2024-07-03");
      const both = await its.determined("compliant", at, [here as typeof elsewhere, elsewhere]);
      // And one on that alone, which is none of this case's.
      await its.determined("compliant", at, [elsewhere]);

      const read = await given.read();
      assert.ok(read);
      assert.deepEqual(given.faults(read), []);
      assert.deepEqual(readsOf(read), [["not_followed"], ["not_followed"], ["undetermined"], ["followed"]]);
      const [, one] = read.determinations;
      assert.deepEqual(
        [one?.determination, one?.act, one?.rests, one?.cause, one?.by],
        [
          broken,
          {
            what: "An award of 2024-07-01 (what it concerned isn't given here)",
            named: {
              ...{ kind: "award", days: { first: "2024-07-01", last: "2024-07-01" }, concerned: [], parties: [] },
              ...{ office: { name: OFFICE, numbers: [] }, within: null, rows: [], settles: false },
            },
            office: OFFICE,
            when: { value: "2024-07-01", precision: "day", zone: "America/Halifax" },
            actedBy: [],
          },
          [{ from: "this_case", finding: given.key }],
          { says: "The clerk was away.", shownBy: [{ to: "material", material: given.paper }] },
          { level: "name", name: "ann" },
        ],
      );
      const { edition } = other;
      const [own, their] = read.determinations[3]?.rests ?? [];
      assert.deepEqual(own, { from: "this_case", finding: given.key });
      const theirs = their?.from === "published" ? [their.case, their.edition, their.finding, their.claim] : [];
      assert.deepEqual(theirs, [edition.case, edition.edition, other.question, "It was not"]);
      assert.equal(their?.from === "published" && their.published.address, editionAddress(edition));
      const [judged] = one?.rules ?? [];
      assert.deepEqual([one?.norms, one?.effect, judged?.rows, judged && "before" in judged], [[], null, [], false]);
      assert.deepEqual(
        [judged?.citedAs, judged?.inForce.answer, judged?.binding.answer, judged?.binding.body],
        [its.citation, "in_force", "binds", OFFICE],
      );
      // canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
      const act = "“An award of 2024-07-01 (what it concerned isn't given here)”";
      assert.ok(judged && "says" in judged && judged.says.includes(act), JSON.stringify(judged));
      // What it brings is settled alike each time, and once more of what was composed.
      const [once, again] = [await given.settle(), await given.settle()];
      assert.deepEqual(once.answer, again.answer);
      assert.deepEqual([once.answer?.brings, once.answer?.holdBack], [once.could, []]);
      assert.ok(once.answer?.brings.every(({ findings }) => findings.join() === its.found.question));
      assert.deepEqual(read.drafted, [{ part: "determinations", then: "adopted" }]);
      assert.deepEqual([read.undetermined, read.waiting, read.ended, read.unseen], [[], [], [], false]);
      assert.deepEqual([read.unstated, read.otherwise, read.unbroken, read.shownNoMore], [[], [], [], []]);

      // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
      // Whose act each is of is told before the case can state any, of the same ones.
      const mine = its.found.question;
      const acts = await given.offices("ann", [other.question]);
      assert.deepEqual(
        acts?.map(({ determination, office, findings: on }) => [determination, office, on]),
        read.determinations.map(({ determination }) => [
          ...[determination, its.office],
          determination === both ? [mine, other.question] : [mine],
        ]),
      );
      assert.deepEqual((await given.offices())?.find(({ determination }) => determination === both)?.findings, [mine]);

      // canon:nh6ewp — The published form of an obligation-against-act finding
      const written = (await w.done("ann", readDetermination, { determination: broken })).determination.cause?.says;
      await w.done("ann", expungeFromDeterminations, letting(written?.act ?? ""));
      const after = await given.read();
      assert.deepEqual(after?.determinations[1]?.cause, "not_established");
      assert.deepEqual([given.faults(after as never), after?.drafted], [[], []]);

      // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
      await given.moved();
      await placed(w, edition, { kind: "withdrawal", shelf: "listed", reason: "We misread the log." }, null);
      assert.equal(await given.moved(), true, "it fell, though nobody noted it yet");
      const fell = await given.read();
      assert.deepEqual([fell?.undetermined, fell?.determinations.length], [[both], 3]);
    },

  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  "a case is given what was carried to it and holds, with the breach it is of; once an edition states it, it waits no more":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      given.cites.all = true;
      const shown = await piece(w, "The minutes: the lease was put to a vote.");
      const { success } = await recorded(w, stating({ determination: its.id }, [shown.given]));
      const part = await harm(w, its);
      await putRight(w, its, part);
      const by = await its.kept();
      const cure = await cured(w, its, by);
      const other = await recorded(w, stating({ determination: its.id }, [shown.given]));
      const carried: SuccessActId[] = [];
      for (const what of [{ success }, { addressed: part }, { cure }, { success: other.success }])
        carried.push((await w.done("bo", carryOutcome, carrying(what, its))).carried.carried);
      const [first, second, third, last] = carried as [SuccessActId, SuccessActId, SuccessActId, SuccessActId];
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeFromSuccessRecords, { acts: [last], ground, reason: "It named a witness." });

      const read = await given.read();
      assert.ok(read);
      assert.deepEqual(given.faults(read), []);
      assert.deepEqual([read.carried, read.ended, read.waiting], [[first, second, third], [last], []]);
      // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
      given.cites.all = false;
      const bare = await given.read();
      assert.deepEqual([bare?.carried.includes(first), bare?.unshown.includes(first)], [false, true]);
      assert.equal(bare?.outcomes.length, bare?.carried.length);
      given.cites.all = true;
      const breached = { determination: 0, norm: 0 };
      const says = "The board put it right.";
      assert.ok(
        read.outcomes.every(({ shownBy }) => shownBy.length > 0 && !shownBy.some((one) => "notCarried" in one)),
      );
      const on = new Date(w.clock.now()).toISOString().slice(0, 10);
      assert.deepEqual(
        read.outcomes.map(({ carriedBy, carriedAt: _, shownBy: __, ...one }) => [one, carriedBy]),
        [
          { is: "success", success, on: "2026-04-01", says },
          { is: "harm_addressed", consequence: part, breach: breached, how: "compensated", on, says },
          { is: "cure", breach: breached, curedBy: { determination: 1, norm: 0 }, on, says },
        ].map((one) => [one, { level: "name", name: "bo" }]),
      );
      assert.deepEqual(
        read.determinations.map(({ determination }) => determination),
        [its.id, by],
      );
      assert.deepEqual(
        (await given.offices())?.map(({ determination }) => determination),
        [its.id, by],
      );

      // canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
      const next = await its.found.publish({ of: its.found.edition.case });
      const wait = async () =>
        (await w.done("ann", outcomesCarried, { case: its.case })).carried.map(({ carried: id }) => id);
      const tell = (of: readonly SuccessActId[], as = next) => outcomesPublished(successesOf(w), TIPS, of, as);
      // Nothing is told while the edition isn't published, or of another's outcome with those of the case.
      const code = (told: ReturnType<typeof tell>) => told.ok || told.code;
      assert.equal(code(tell([first], { ...next, edition: 9 })), "edition_unknown");
      assert.equal(code(tell([first, "nothing" as SuccessActId])), "carried_unknown");
      assert.deepEqual(await wait(), [first, second, third, last]);
      // One withdrawn as the edition was signed is told of as published too, and to tell again changes nothing.
      await w.done("ann", withdrawCarried, { carried: third });
      for (let again = 0; again < 2; again += 1) {
        given.slot.published(TIPS, read.carried, next);
        assert.deepEqual(await wait(), [last]);
      }
      assert.equal(await w.refused("ann", withdrawCarried, { carried: first }), "carried_unknown");
      assert.throws(() => given.slot.published(TIPS, ["nothing"], next));
      // The same outcome may be carried again.
      assert.equal(await w.refused("ann", carryOutcome, carrying({ addressed: part }, its)), "accepted");
    },

  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  // canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
  "what rests on a held finding waits, and is neither stated nor told as moved until its case is published": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const given = caseOf(w, its.found);
    given.cites.all = true;
    const prepared = preparedOf(w);
    const preparation = "PREP-1" as Id<"PREP">;
    const as = its.found.edition;
    const one = {
      ...{ preparation, as, finding: its.found.question as Id<"INQ">, version: "first" },
      ...({ role: "relied_on", checkedAt: "2026-01-01T00:00:00Z" as Instant } as const),
    };
    let now: ReturnType<typeof prepared.held.stands> = { is: "held" };
    const told: { readonly preparation: Id<"PREP">; readonly at: Instant }[] = [];
    prepared.held = {
      findings: () => ({ held: [one], untold: false }),
      stands: () => now,
      movedAfter: (_project, after) => ({
        moved: told.slice(Number(after ?? 0)) as never,
        next: (told.length || after) as never,
      }),
    };
    await given.moved();
    await w.settle();
    assert.equal(await given.moved(), false, "that an outcome was noted after the case asked is no move");
    assert.equal(given.slot.restsOn(TIPS, [{ determination: "DTM-none" as Id<string> }], null)[0], null);
    const held = await its.determined("noncompliant", await event(w, day("2024-07-01")), [
      { from: "held", preparation, finding: its.found.question },
    ]);
    const part = await harm(w, its, held);
    await putRight(w, its, part);
    const { carried } = (await w.done("ann", carryOutcome, carrying({ addressed: part }, its))).carried;
    await w.settle();
    assert.equal(await given.moved(), false);
    const read = await given.read();
    assert.deepEqual(read?.waiting, [{ determination: held }, { carried }]);
    const both = [{ determination: held as Id<string> }, { carried }];
    assert.deepEqual(given.slot.restsOn(TIPS, both, null), [null, null], "nothing of a held case may go outside");
    assert.deepEqual([read?.carried, read?.ended, read?.unseen], [[], [], false]);
    assert.deepEqual(
      read?.determinations.map(({ determination }) => determination),
      [its.id],
    );
    const named = async () => (await given.offices())?.map(({ determination }) => determination);
    assert.deepEqual(await named(), [its.id]);

    now = { is: "published", as } as never;
    told.push({ preparation, at: new Date(w.clock.now()).toISOString() as Instant });
    await w.settle();
    assert.equal(await given.moved(), true);
    const after = await given.read();
    assert.deepEqual([after?.waiting, after?.carried, after?.determinations.length], [[], [carried], 2]);
    assert.deepEqual(given.faults(after as never), []);
    assert.deepEqual(await named(), [its.id, held]);
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a case can't be given what its preparer may not read, and is told that something is out of their sight": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const given = caseOf(w, its.found);
    given.cites.all = true;
    assert.equal(await given.read("dee"), null);
    assert.equal(await given.offices("dee"), null);
    assert.equal(await given.read("ann", "PROJ-none" as Id<string>), null);
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const { success } = await recorded(w, stating({ determination: its.id }, [shown.given]));
    await w.done("ann", carryOutcome, carrying({ success }, its));
    assert.equal((await given.read("bo"))?.unseen, false);
    const kept = await piece(w, "The treasurer's own note.", DUES);
    const other = await recorded(w, stating({ determination: its.id }, [shown.given, kept.given]));
    const carried = (await w.done("ann", carryOutcome, carrying({ success: other.success }, its))).carried;
    assert.equal(carried.withheld, false);
    const [read, waits] = [await given.read("bo"), await w.done("bo", outcomesCarried, { case: its.case })];
    assert.deepEqual([read?.unseen, read?.outcomes.length], [true, 1]);
    // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
    assert.deepEqual(
      waits.carried.map(({ shownBy, withheld }) => [shownBy, withheld]),
      [
        [[shown.given], false],
        [[shown.given], true],
      ],
    );
    const { slot } = given;
    const all = [{ carried: waits.carried[0]?.carried ?? "" }, { carried: carried.carried }] as const;
    // Of a prepared case, by what it has of them; and of a cite, by all that they rest on.
    for (const had of [null, { rules: given.of.rules, rows: [], causes: [] }]) {
      const told = async (who: "ann" | "bo" | "dee") =>
        slot.sees(await w.as(who), TIPS, [...all, { determination: its.id as Id<string> }], had);
      assert.deepEqual(
        [await told("ann"), await told("bo"), await told("dee")],
        [
          [true, true, true],
          [true, false, true],
          [false, false, false],
        ],
      );
    }
  },

  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a cure that another project found is stated and told of to who may read that project, and the case waits for anybody else":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      given.cites.all = true;
      const rule = { norm: its.norm, document: its.shown.documents[0] as string };
      const of = { event: await event(w, day("2024-09-10")), office: its.office, findings: its.findings, rule };
      await rested();
      const by = await judged(w, { ...of, shownBy: [its.minutes], project: MINE }, "compliant");
      const { carried } = (await w.done("ann", carryOutcome, carrying({ cure: await cured(w, its, by) }, its))).carried;
      given.chosen.also.add(by);
      const [ann, bo] = [await given.read("ann"), await given.read("bo")];
      assert.deepEqual([readsOf(ann), ann?.carried, ann?.unseen], [[["not_followed"], ["followed"]], [carried], false]);
      assert.deepEqual(given.faults(ann as never), []);
      assert.deepEqual([bo?.carried, bo?.unseen], [[], true]);
      const named = [{ determination: by as Id<string> }, { carried }];
      for (const had of [null, { rules: given.of.rules, rows: [], causes: [] }]) {
        const told = async (who: "ann" | "bo") => given.slot.sees(await w.as(who), TIPS, named, had);
        assert.deepEqual(
          [await told("ann"), await told("bo")],
          [
            [true, true],
            [false, false],
          ],
        );
      }
      assert.equal(given.slot.restsOn(TIPS, named, given.of.rules).includes(null), false);
    },

  // canon:fef1ad — The outside reviewer
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "what a determination or an outcome rests on is told whole, by which a reader outside may be told of it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const { slot } = caseOf(w, its.found);
    const rests = (...named: Parameters<typeof slot.restsOn>[1]) =>
      slot
        .restsOn(TIPS, named, null)
        .map((all) => all?.map((one) => ("document" in one ? one.document : JSON.stringify(one))).sort() ?? null);
    const { edition, question } = its.found;
    const { documents, adopting } = its.shown;
    const norms = [its.norm, adopting].map((norm) => JSON.stringify({ kind: "standard", norm, portion: null }));
    const found = JSON.stringify({ kind: "published_case", ...edition, finding: question });
    const laid = (id: string) => laidIn(w, id).map(({ document }) => String(document));
    const all = (...of: readonly string[]) => [...new Set(of)].sort();
    const broken = all(...documents, ...laid(its.id), ...norms, found);
    assert.deepEqual(rests({ determination: its.id as Id<string> }), [broken]);

    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const { success, says: told } = await recorded(w, stating({ determination: its.id }, [shown.given]));
    const part = await harm(w, its);
    await putRight(w, its, part);
    const later = await event(w, day("2024-09-10"));
    const by = await its.determined("compliant", later);
    const cure = await cured(w, its, by);
    const carried: { carried: string }[] = [];
    for (const what of [{ success }, { addressed: part }, { cure }])
      carried.push({ carried: (await w.done("ann", carryOutcome, carrying(what, its))).carried.carried });
    // A day that a document gives rests on that one too.
    const { document } = await bring(w, "The lease was signed on 5 June 2024.");
    const on = { document, extent: paragraph(0) };
    const dated = { passage: on, kind: "meeting", value: day("2024-06-05"), method: "read" };
    const { id: datedFact } = await w.done("ann", askForDate, dated);
    await governs(w, its.act, { datedFact, passage: on });
    const now = all(...broken, document);
    assert.deepEqual(rests({ determination: its.id as Id<string> }), [now]);
    const both = all(...now, ...its.dating(later), ...laid(by));
    assert.deepEqual(rests(...carried), [[shown.document], now, both]);
    assert.deepEqual(slot.restsOn("PROJ-none" as Id<string>, carried, null), [null, null, null]);
    // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
    const ground = { ground: "unlawful_to_hold" } as const;
    const reason = "It named a witness.";
    await w.done("ann", expungeFromSuccessRecords, { acts: [told.act], ground, reason });
    const removed = [shown.document as string, JSON.stringify({ removed: true })].sort();
    assert.deepEqual(rests(...carried), [removed, now, both], "a sentence may repeat the success's own words");
    const acts = carried.slice(0, 1).map((one) => one.carried);
    await w.done("ann", expungeFromSuccessRecords, { acts, ground, reason });
    assert.deepEqual(rests(...carried), [null, now, both]);

    // canon:fef1ad — The outside reviewer
    // A determination whose cause was removed, and an outcome of it, may be repeated in a sentence.
    const cause = { says: says("The clerk was away."), shownBy: [shown.given.piece] };
    const other = await event(w, day("2024-07-01"));
    const determination = await its.determined("noncompliant", other, its.findings, { cause });
    const isRemoved = () =>
      slot.restsOn(TIPS, [{ determination }], null)[0]?.some((one) => "removed" in one && one.removed) === true;
    assert.equal(isRemoved(), false);
    const { act = "" } = (await w.done("ann", readDetermination, { determination })).determination.cause?.says ?? {};
    await w.done("ann", expungeFromDeterminations, letting(act));
    assert.equal(isRemoved(), true);
  },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what says when a norm was in force is among what a determination rests on, and counts for nothing once another project alone holds it":
    async (state, env) => {
      const w = world(state, env);
      const { document: gazette } = await bring(w, "The gazette: the rule is in force from 2000 to 2030.");
      const its = await breach(w, gazette);
      const { slot, read, offices } = caseOf(w, its.found);
      const named = [{ determination: its.id as Id<string> }];
      const bo = await w.as("bo");
      const rests = () =>
        slot.restsOn(TIPS, named, null)[0]?.some((one) => "document" in one && one.document === gazette);
      const stood = (given: Awaited<ReturnType<typeof read>>) => given?.determinations[0]?.rules?.[0]?.inForce;
      assert.equal(rests(), true);
      assert.equal(stood(await read("bo"))?.answer, "in_force");
      await limit(w, gazette, [DUES]);
      const given = await read("bo");
      assert.deepEqual([given?.unseen, given?.determinations.length, rests()], [false, 1, false]);
      assert.deepEqual(stood(given), { answer: "undetermined", because: "What this case carries doesn't show it." });
      assert.deepEqual(given, await read("ann"), "one who may read it is given the same case, and told no more");
      assert.deepEqual([slot.sees(bo, TIPS, named, null), (await offices("bo"))?.length], [[true], 1]);
    },

  "an outcome rests on what showed its cure, though a later judgment of that act finds otherwise": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const { slot } = caseOf(w, its.found);
    const minutes = await piece(w, "The later minutes: a vote was held.");
    const later = await event(w, day("2024-09-10"));
    const by = await its.determined("compliant", later, its.findings, { shownBy: [minutes.given.piece] });
    const cure = await cured(w, its, by);
    const { carried } = (await w.done("ann", carryOutcome, carrying({ cure }, its))).carried;
    const isAsked = () =>
      slot.restsOn(TIPS, [{ carried }], null)[0]?.some((one) => "document" in one && one.document === minutes.document);
    assert.equal(isAsked(), true);
    await its.determined("noncompliant", later, its.findings, { inPlaceOf: by });
    assert.equal(isAsked(), true);
  },
});
