// How a determination stands as what it rests on moves and is put back; what a norm said on the day of its act; and how
// it is read by who may see all of it, some of it and nothing of it.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { HeldFinding, HeldState } from "@civicsmith/slice-case-preparation";
import { declareBenchmark, recordAdoption, withdrawBinding } from "@civicsmith/substrate-norm-binding";
import {
  declareNorm,
  holdPortion,
  NORMS_PACKAGE,
  normsFollowExpunged,
  recordKnownThrough,
  withdrawFact,
} from "@civicsmith/substrate-norms";
import { confirmOffices, correctOffice } from "@civicsmith/substrate-organisations";
import { recordImplements, recordOverride } from "@civicsmith/substrate-policies";
import { attest, holdEventFound, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { placed as entered } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { normsOf } from "@civicsmith/world/substrate-policies";
import {
  breachStands,
  type DeterminationHeld,
  determinationOf,
  determine,
  type FindingAsked,
  type FindingRefused,
  judgeFinding,
  type RowAsked,
  readDetermination,
} from "../../contract.ts";
import { wholeEyes } from "../../src/eyes.ts";
import { determinationKept } from "../../src/kept.ts";
import { causesRead } from "../../src/questions.ts";
import { State } from "../../src/state.ts";
import { questionsSeen, seenHolds, seenOf, underPins } from "../../src/stirred.ts";
import {
  adopts,
  begins,
  day,
  determined,
  entity,
  event,
  eventOn,
  finding,
  imposes,
  looked,
  norm,
  placed,
  secretly,
  seenBy,
  stated,
  stating,
} from "./support.ts";
import { determinationsOf, preparedOf, world } from "./world.ts";

const held = async (w: World, id: string, who: Who = "ann"): Promise<DeterminationHeld> =>
  value(determinationOf(determinationsOf(w), await w.as(who), id));
/** How it stands in short: `live`, or every cause. */
const stands = async (w: World, id: string): Promise<string> => {
  const { standing } = await held(w, id);
  return standing.is === "undetermined" ? standing.because.join(" ") : standing.is;
};
const breach = (w: World, id: string) => breachStands(determinationsOf(w), id as never)?.is;
const judged = async (w: World, asked: FindingAsked, project: string | null = TIPS) => {
  const got = await judgeFinding(determinationsOf(w), await w.as("ann"), project, asked);
  return got.ok
    ? "accepted"
    : [got.code satisfies FindingRefused, ...(got.facts ?? []).map(({ code }) => code)].join(" ");
};
const PREPARED = "PREP-1";
/** A board that adopted a standard, its breach on a day, and the finding that shows it. */
async function begun(w: World, over?: readonly [string | null, string | null]) {
  const office = await entity(w, "office", "Port Ellery Board");
  const its = await norm(w, "LP 101", over);
  const withdraw = await adopts(w, its, office);
  const act = await event(w, day("2024-06-03"));
  const found = await finding(w);
  return { office, its, withdraw, act, found };
}

/** A later version of a policy, which starts at an event. */
const revisionOf = (citation: string, document: string, start: string) =>
  ({
    citation,
    kind: "policy",
    issuer: { name: "The League of Ports" },
    held: { state: "text", text: [{ document, extent: paragraph(0) }] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: true, event: start }, end: { stated: false } },
    basis: null,
    supersedes: null,
    reason: "The league revised it.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
  }) as never;

export const Cases = casesObject({
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  // canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
  "one that rests on a held finding stands while its check does, moves to the edition, and falls with it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, its, act, found } = await begun(w);
    const of = { from: "held", preparation: PREPARED, finding: found.question } as const;
    let now: HeldState = { is: "held" };
    const checkedAt = at(w.clock.now());
    const one = {
      preparation: PREPARED,
      as: { case: "CASE-2026-aaaaaaaaaaaaaaaa", edition: 1 },
      finding: found.question,
      version: "first",
      role: "finding",
      checkedAt,
    } as unknown as HeldFinding;
    preparedOf(w).held = {
      findings: (_ctx, project) => ({
        held: project === TIPS && now.is === "held" ? [one] : [],
        untold: now.is === "undetermined",
      }),
      stands: (project, preparation) => (project === TIPS && preparation === PREPARED ? now : null),
      movedAfter: (_project, after) => ({ moved: [], next: after }),
    };
    assert.equal(await judged(w, of, null), "not_held");
    assert.equal(await judged(w, of, DUES), "not_held");
    const id = await determined(w, {
      event: act,
      office,
      findings: [of],
      norms: [{ ...its, outcome: "noncompliant" }],
    });
    assert.deepEqual([await stands(w, id), breach(w, id)], ["live", "live"]);
    now = { is: "undetermined" };
    assert.deepEqual([await stands(w, id), breach(w, id)], ["check_unread", "undetermined"]);
    assert.equal(await judged(w, of), "held_untold");
    const again = async () =>
      (({ ok, ...rest }) => (ok ? "accepted" : "code" in rest && rest.code))(await looked(w, id));
    assert.equal(await again(), "held_untold");
    now = { is: "void", why: ["ended"], findings: [] };
    assert.equal(await stands(w, id), "check_void");
    assert.equal(await judged(w, of), "not_held");
    assert.equal(await again(), "not_held");
    now = { is: "held" };
    assert.equal(await stands(w, id), "live");

    const edition = await found.publish();
    now = { is: "published", as: edition };
    assert.deepEqual((await held(w, id)).rests, [
      { from: "published", at: edition, finding: found.question, checkedAt },
    ]);
    assert.equal(await stands(w, id), "live");
    const withdrawal = { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." } as const;
    await entered(w, edition, withdrawal, null);
    assert.equal(await stands(w, id), "edition_withdrawn");
    assert.equal((await held(w, id)).norms[0]?.outcome, "undetermined");
    assert.equal((await held(w, id)).norms[0]?.determined, "noncompliant");
    const asked = { from: "published", ...edition, finding: found.question } as const;
    assert.equal(await judged(w, asked), "edition_not_standing withdrawn");
  },

  // canon:zx7qjw — A determination rests on published, held or accepted findings
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  "a newer edition stirs one that stands, and none is begun on the older": async (state, env) => {
    const w = world(state, env);
    const { office, its, act, found } = await begun(w);
    const edition = await found.publish();
    const asked = { from: "published", ...edition, finding: found.question } as const;
    assert.equal(await judged(w, asked, null), "accepted");
    assert.equal(await judged(w, { ...asked, edition: 9 }), "edition_unknown");
    const id = await determined(w, {
      event: act,
      office,
      findings: [asked],
      norms: [{ ...its, outcome: "noncompliant" }],
    });
    const before = await w.done("ann", readDetermination, { determination: id });
    assert.deepEqual([before.determination.stirred, before.determination.withheld], [[], false]);
    await found.publish({ of: edition.case });
    assert.equal(await judged(w, asked), "edition_not_standing newer_edition");
    const after = await w.done("ann", readDetermination, { determination: id });
    assert.deepEqual([after.determination.standing, after.determination.stirred], [{ is: "live" }, ["newer_edition"]]);
    assert.notEqual(after.determination.seen, before.determination.seen);
  },

  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  // canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
  "a norm that is found not to bind fells a breach, still once it is put back, and stirs what found no breach": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, its, withdraw, act, found } = await begun(w);
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const states = { event: act, office, findings: [asked] };
    const broke = await determined(w, { ...states, norms: [{ ...its, outcome: "noncompliant" }] });
    const kept = await determined(w, { ...states, norms: [{ ...its, outcome: "compliant" }] });
    assert.deepEqual([await stands(w, broke), await stands(w, kept)], ["live", "live"]);
    assert.equal(breach(w, kept), "no_breach");
    await withdraw();
    assert.deepEqual([await stands(w, broke), await stands(w, kept)], ["norm_moved", "live"]);
    const { determination } = await w.done("ann", readDetermination, { determination: kept });
    assert.deepEqual(determination.stirred, ["norm_reads_otherwise"]);
    await adopts(w, its, office);
    assert.equal((await held(w, broke)).norms[0]?.binds?.answer, "binds");
    assert.deepEqual([await stands(w, broke), await stands(w, kept)], ["norm_moved", "live"]);

    // By a law that imposes it, which no answer names, put out of force on the day and back.
    const [imposed, passed] = [await norm(w, "LP 505"), await event(w, day("2024-01-10"))];
    await imposes(w, imposed, office, passed);
    const byLaw = await determined(w, { ...states, norms: [{ ...imposed, outcome: "noncompliant" }] });
    const elsewhere = await entity(w, "office", "Port Quay Board");
    await (await adopts(w, imposed, elsewhere))();
    assert.equal(await stands(w, byLaw), "live", "whether it binds another office is nothing to this one");
    for (const later of ["2024-09-10", "2024-01-10"]) await placed(w, passed, day(later));
    assert.equal((await held(w, byLaw)).norms[0]?.binds?.answer, "binds");
    assert.equal(await stands(w, byLaw), "norm_moved");

    // The office was another for a while, and what it took up itself bound it all the while.
    await adopts(w, its, elsewhere);
    assert.ok((await looked(w, broke)).ok);
    const confirm = (one: string) => w.done("ann", confirmOffices, { offices: [one] });
    await confirm(office);
    assert.equal(await stands(w, broke), "live");
    await w.done("ann", correctOffice, { office, to: elsewhere });
    await confirm(elsewhere);
    assert.deepEqual(
      [await stands(w, broke), await stands(w, byLaw)],
      ["live", "norm_moved"],
      "that one adopted it too",
    );
    await confirm(office);
    await w.done("ann", correctOffice, { office, to: elsewhere });
    assert.deepEqual([await stands(w, broke), await stands(w, kept)], ["live", "live"]);

    // By what another took up, which was corrected to it: that one was another for a while.
    const [theirs, wharf] = [await norm(w, "LP 606"), await entity(w, "office", "Port Wharf Board")];
    await adopts(w, theirs, wharf);
    await w.done("ann", correctOffice, { office: wharf, to: elsewhere });
    const byThem = await determined(w, { ...states, norms: [{ ...theirs, outcome: "noncompliant" }] });
    const keptThem = await determined(w, { ...states, norms: [{ ...theirs, outcome: "compliant" }] });
    const isle = await entity(w, "office", "Port Isle Board");
    await w.done("ann", correctOffice, { office: elsewhere, to: isle });
    assert.equal(await stands(w, byThem), "live", "both came to be read as a third by one act");
    assert.ok((await looked(w, keptThem)).ok);
    const stirred = async () =>
      (await w.done("ann", readDetermination, { determination: keptThem })).determination.stirred;
    assert.deepEqual(await stirred(), []);
    await confirm(wharf);
    await w.done("ann", correctOffice, { office: wharf, to: isle });
    assert.equal((await held(w, byThem)).norms[0]?.binds?.answer, "binds");
    assert.deepEqual([await stands(w, byThem), await stirred()], ["norm_moved", ["norm_reads_otherwise"]]);

    // A correction of the office alone does nothing to what it is bound by under its own id, whatever else moved once.
    const [ordered, signed] = [await norm(w, "LP 707"), await event(w, day("2024-01-10"))];
    await imposes(w, ordered, office, signed);
    const byOrder = await determined(w, { ...states, norms: [{ ...ordered, outcome: "noncompliant" }] });
    await placed(w, signed, day("2024-01-09"));
    await w.done("ann", correctOffice, { office: isle, to: await entity(w, "office", "Port Cay Board") });
    assert.equal(await stands(w, byOrder), "live");
  },

  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  "what cites a norm leaves what names it standing, however often": async (state, env) => {
    const w = world(state, env);
    const { office, its, act, found } = await begun(w);
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const states = { event: act, office, findings: [asked] };
    const broke = await determined(w, { ...states, norms: [{ ...its, outcome: "noncompliant" }] });
    const kept = await determined(w, { ...states, norms: [{ ...its, outcome: "compliant" }] });
    for (const citation of ["LP 201", "LP 202"]) {
      const citing = await norm(w, citation);
      const cites = { document: citing.document, extent: paragraph(0) };
      const ends = { policy: { norm: citing.norm, path: null }, implemented: { norm: its.norm, path: null } };
      await w.done("ann", recordImplements, { ...ends, cites, reason: "It says so." });
    }
    assert.deepEqual([await stands(w, broke), await stands(w, kept)], ["live", "live"]);
  },

  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  // canon:zpzwpr — A member may record that a held version is known to be in force through a date
  "that a norm or its next version is known to be in force for longer leaves what names it standing; that it was unknown for a while fells a breach":
    async (state, env) => {
      const w = world(state, env);
      const { office, its, act, found } = await begun(w, ["2000-01-01", null]);
      const known = async (of: typeof its, through: string) => {
        const source = { document: of.document, extent: paragraph(0) };
        const reason = "The clerk's list has it.";
        return (await w.done("ann", recordKnownThrough, { norm: of.norm, through, source, reason })).id;
      };
      const first = await known(its, "2024-12-31");
      const old = await norm(w, "HSO 3/21", ["2000-01-01", "2024-06-30"]);
      await adopts(w, old, office);
      const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
      const states = { event: act, office, findings: [asked] };
      const on = async (of: typeof its) =>
        [
          await determined(w, { ...states, norms: [{ ...of, outcome: "noncompliant" }] }),
          await determined(w, { ...states, norms: [{ ...of, outcome: "compliant" }] }),
        ] as const;
      const [open, ended] = [await on(its), await on(old)];
      const both = async ([broke, kept]: typeof open) => [await stands(w, broke), await stands(w, kept)];
      const next = await norm(w, "HSO 3/21", ["2024-07-01", null]);
      for (const through of ["2025-01-31", "2025-02-28"]) for (const of of [its, next]) await known(of, through);
      assert.deepEqual(
        [await both(open), await both(ended)],
        [
          ["live", "live"],
          ["live", "live"],
        ],
      );

      const reason = "It was read wrong.";
      await w.done("ann", withdrawFact, { fact: first, reason });
      assert.deepEqual(await both(open), ["live", "live"], "others say so still");
      const alone = await norm(w, "LP 404", ["2000-01-01", null]);
      await adopts(w, alone, office);
      const said = await known(alone, "2024-12-31");
      const single = await on(alone);
      await w.done("ann", withdrawFact, { fact: said, reason });
      await known(alone, "2024-12-31");
      assert.deepEqual(await both(single), ["norm_moved", "live"]);
    },

  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "a portion that was overridden for a while leaves what names it to be looked at, whatever ends the override": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, its, act, found } = await begun(w);
    const portion = async (of: typeof its, path: string) => {
      const passage = { document: of.document, extent: paragraph(0) };
      await w.done("ann", holdPortion, { norm: of.norm, path, passage, requires: [] } as never);
      return { norm: of.norm, path };
    };
    const overrides = async (path: string, by: typeof its, until: object) => {
      const target = await portion(its, path);
      const cites = { document: by.document, extent: paragraph(0) };
      const ends = { by: await portion(by, "1"), target, until, cites, reason: "It says so." };
      await w.done("ann", recordOverride, ends as never);
    };
    const [meeting, start] = [await event(w, day("2024-01-10")), await event(w, day("2024-01-10"))];
    await overrides("1", await norm(w, "LP 701"), { event: meeting });
    const revised = await norm(w, "HSO 7/21", ["2001-01-01", "2030-12-31"]);
    await overrides("2", revised, { revision: true });
    await w.done("ann", declareNorm, revisionOf("HSO 7/21", revised.document, start));
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const on = async (path: string) => {
      const norms = [{ ...its, outcome: "compliant" as const }];
      const { norms: stated, ...rest } = await stating(w, { event: act, office, findings: [asked], norms });
      const args = { project: TIPS, ...rest, norms: stated.map((one) => ({ ...one, portion: path })) };
      return (await w.done("ann", determine, args)).determination as string;
    };
    const [first, second] = [await on("1"), await on("2")];
    const both = async () => [await stands(w, first), await stands(w, second)];
    assert.deepEqual(await both(), ["live", "live"]);
    for (const later of ["2024-09-10", "2024-01-10"]) await placed(w, meeting, day(later));
    assert.deepEqual(await both(), ["norm_moved", "live"]);
    for (const later of ["2024-09-10", "2024-01-10"]) await placed(w, start, day(later));
    assert.deepEqual(await both(), ["norm_moved", "norm_moved"]);
  },

  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  "a breach stands while something unmoved binds the office, and falls by a move told under an id since merged": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, its, withdraw, act, found } = await begun(w);
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const states = { event: act, office, findings: [asked] };
    const passed = await event(w, day("2024-01-10"));
    await imposes(w, its, office, passed);
    const id = await determined(w, { ...states, norms: [{ ...its, outcome: "noncompliant" }] });
    const there = { norm: its.norm, body: office, reason: "We compare by it." };
    const { id: fact } = await w.done("ann", declareBenchmark, there);
    await w.done("ann", withdrawBinding, { fact, reason: "It binds." });
    await (await adopts(w, its, office))();
    for (const later of ["2024-09-10", "2024-01-10"]) await placed(w, passed, day(later));
    assert.equal(await stands(w, id), "live", "its first adoption bound it all the while");
    await withdraw();
    assert.equal((await held(w, id)).norms[0]?.binds?.answer, "binds");
    assert.equal(await stands(w, id), "norm_moved", "and then the law alone, which had been out of force");

    const [other, start] = [await norm(w, "LP 606"), await event(w, day("2024-01-10"))];
    await adopts(w, other, office, { event: start });
    const started = await determined(w, { ...states, norms: [{ ...other, outcome: "noncompliant" }] });
    for (const later of ["2024-09-10", "2024-01-10"]) await placed(w, start, day(later));
    assert.equal(await stands(w, started), "norm_moved");
    const same = await event(w, day("2024-01-10"));
    await w.done("ann", mergeEvents, { keep: same, absorb: start, reason: "They are one meeting." });
    assert.equal(await stands(w, started), "norm_moved", "though the event is now another");
    assert.ok((await looked(w, started)).ok);
    await placed(w, same, day("2024-01-11"));
    assert.equal(await stands(w, started), "live", "one move, told by either id, is one");
  },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a norm is read on the day of the act, at both ends of one dated less exactly, and not at all where it has none":
    async (state, env) => {
      const w = world(state, env);
      const { office, its, found } = await begun(w, ["2024-06-15", "2030-12-31"]);
      const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
      const read = async (date: unknown) => {
        const on = await event(w, date as never);
        const states = { event: on, office, findings: [asked], norms: [{ ...its, outcome: "unclear" }] } as const;
        const args = { project: TIPS, ...(await stating(w, states)) };
        const made = await w.ask("ann", determine, args);
        if (!made.ok) return [made.code];
        const id = made.value.determination;
        const [one] = (await held(w, id)).norms;
        return [
          one?.inForce?.answer,
          one?.binds?.answer === "undetermined" ? one.binds.why : one?.binds?.answer,
          Object.keys(one?.inForce?.reason ?? {})[0],
          await stands(w, id),
        ];
      };
      const span = (written: string) => ({ ...day(written), precision: "edtf" });
      assert.deepEqual(await read(day("2024-06-15")), ["in_force", "binds", "covered", "live"]);
      assert.deepEqual(await read(day("2024-06-14")), ["norm_not_in_force"]);
      assert.deepEqual(await read(span("2024-05")), ["norm_not_in_force"]);
      assert.deepEqual((await read(span("2024-06"))).slice(0, 2), ["undetermined", "date_undetermined"]);
      assert.deepEqual(await read(null), ["undetermined", "date_undetermined", "eventUndated", "live"]);
    },

  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  "an act placed at another day and back again leaves its norms to be looked at": async (state, env) => {
    const w = world(state, env);
    const { office, its, act, found } = await begun(w);
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const norms = [{ ...its, outcome: "noncompliant" }] as const;
    const id = await determined(w, { event: act, office, findings: [asked], norms });
    await placed(w, act, day("2024-06-04"));
    const { determination } = await w.done("ann", readDetermination, { determination: id });
    assert.deepEqual([determination.standing, determination.stirred], [{ is: "live" }, ["event_moved"]]);
    await placed(w, act, day("2024-06-03"));
    assert.equal(await stands(w, id), "norm_moved");
    await w.pass(SECOND);
    const again = await determined(w, { event: act, office, findings: [asked], norms, inPlaceOf: id });
    assert.deepEqual([await stands(w, id), await stands(w, again)], ["superseded", "live"]);
    assert.equal(breach(w, id), "superseded");
  },

  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  "an act that gave no day for a while, being put off or canceled, leaves its norms to be looked at": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, its, act, found } = await begun(w);
    const states = {
      event: act,
      office,
      findings: [{ from: "published", ...(await found.publish()), finding: found.question } as const],
    };
    const broke = await determined(w, { ...states, norms: [{ ...its, outcome: "noncompliant" }] });
    const kept = await determined(w, { ...states, norms: [{ ...its, outcome: "compliant" }] });
    const both = async () => [await stands(w, broke), await stands(w, kept)];
    for (const off of ["postponed", "canceled"] as const) {
      await stated(w, act, off);
      assert.deepEqual(await both(), ["norm_moved", "live"], "no day is no reason to refuse what found no breach");
      await stated(w, act, "scheduled");
      assert.deepEqual(await both(), ["norm_moved", "norm_moved"]);
      assert.equal((await looked(w, broke)).ok && (await looked(w, kept)).ok, true);
      assert.deepEqual(await both(), ["live", "live"], "what was seen at a look is behind it");
    }
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a call is told of what it may not see that something is withheld, and of a project not its own nothing": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, its, act, found } = await begun(w);
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const { document } = await bring(w, "The chair wrote to the tenant before any vote.");
    const did = await passage(w, document);
    await limit(w, document, [DUES]);
    const requires = await passage(w, its.document, 0);
    const row = (reading: RowAsked["reading"], piece: typeof did): RowAsked => ({
      requires,
      did: { piece },
      reading,
      note: null,
    });
    const rows = [row("diverges", did), row("aligns", requires)];
    const id = await determined(w, {
      event: act,
      office,
      findings: [asked],
      norms: [{ ...its, outcome: "noncompliant", rows }],
    });
    const readings = async (who: Who) => {
      const read = await held(w, id, who);
      return [read.withheld, read.norms[0]?.disagrees, read.norms[0]?.rows.map(({ reading }) => reading)];
    };
    assert.deepEqual(await readings("ann"), [false, false, ["diverges", "aligns"]]);
    assert.deepEqual(await readings("bo"), [true, true, ["aligns"]]);

    // Of an event kept from them, neither the day nor what the norm said on it is told, and nothing reads as unsettled.
    const { document: minutes } = await bring(w, "The lease was signed on 3 June 2024.");
    const happened = await w.done("ann", holdEventFound, {
      kind: "award",
      status: "scheduled",
      passage: { document: minutes, extent: paragraph(0) },
      date: {
        passage: { document: minutes, extent: paragraph(0) },
        kind: "meeting",
        value: day("2024-06-03"),
        method: "read",
      },
      directness: "direct",
      where: null,
      concerns: [],
      within: null,
    } as never);
    const of = { event: happened.id, office, findings: [asked], norms: [{ ...its, outcome: "noncompliant" as const }] };
    const other = await determined(w, of);
    await limit(w, minutes, [DUES]);
    const told = async (who: Who) => {
      const { act: judged, norms, withheld } = await held(w, other, who);
      return [judged.event, norms[0]?.inForce?.answer ?? null, norms[0]?.binds?.answer ?? null, withheld];
    };
    assert.deepEqual(await told("ann"), [happened.id, "in_force", "binds", false]);
    assert.deepEqual(await told("bo"), [null, null, null, true]);
    for (const who of ["dee", "cy"] as const)
      assert.equal(await w.refused(who, readDetermination, { determination: id }), "determination_unknown");
    assert.equal(await w.refused("ann", readDetermination, { determination: "DETR-nothing" }), "determination_unknown");
  },

  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "what was changed of a norm is marked beside it for whoever may see the change, until one who was shown it looks":
    async (state, env) => {
      const w = world(state, env);
      const { office, its, withdraw, act, found } = await begun(w);
      const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
      const other = await norm(w, "LP 202");
      const secret = await norm(w, "Resolution 9", undefined, office, DUES);
      const norms = [its, other].map((one) => ({ ...one, outcome: "compliant" }) as const);
      const id = await determined(w, { event: act, office, findings: [asked], norms });
      const adoptedUnseen = async () =>
        (
          await w.done("ann", recordAdoption, {
            ...{ norm: other.norm, body: null, act: { norm: secret.norm }, detail: null },
            ...{ cites: { document: secret.document, extent: paragraph(0) }, from: { date: "2020-01-01" } },
            reason: "The board adopted it behind closed doors.",
          })
        ).id;
      /** Beside which norms the mark stands, for ann and for bo, and what is withheld from him. */
      const marked = async (on = id) => {
        const [ann, bo] = [await seenBy(w, on), await seenBy(w, on, "bo")];
        for (const { norms: each, stirred } of [ann, bo])
          assert.equal(
            stirred.includes("norm_reads_otherwise"),
            each.some(({ changed }) => changed),
          );
        assert.deepEqual([ann.standing.is, bo.withheld], ["live", false]);
        return [ann, bo].map((one) => one.norms.map(({ changed }) => changed));
      };
      const [none, first, second] = [
        [false, false],
        [true, false],
        [false, true],
      ];
      assert.deepEqual(await marked(), [none, none]);

      // An open adoption goes, and one that bo doesn't see comes and goes: each is told by itself, to whom it is no secret.
      await w.pass(SECOND);
      await withdraw();
      assert.deepEqual(await marked(), [first, first]);
      const hidden = await adoptedUnseen();
      await w.done("ann", withdrawBinding, { fact: hidden, reason: "It was read wrong." });
      assert.deepEqual(await marked(), [[true, true], first]);

      // What bo was shown his look settles for all, and the rest stands for ann until she looks.
      await w.pass(SECOND);
      assert.equal((await looked(w, id, null, "bo")).ok, true);
      assert.deepEqual(await marked(), [second, none]);
      await w.pass(SECOND);
      assert.equal((await looked(w, id)).ok, true);
      assert.deepEqual(await marked(), [none, none]);
      // So where he puts another determination in its place.
      await adoptedUnseen();
      const states = { event: act, office, findings: [asked], norms: norms.toReversed(), inPlaceOf: id };
      assert.deepEqual(await marked(await determined(w, states, "bo")), [first, none]);
    },

  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a change stays told to whoever it was told to, though what led from it to the norm was undone and another looked":
    async (state, env) => {
      const w = world(state, env);
      const { office, act, found } = await begun(w);
      const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
      const its = await norm(w, "LP 202");
      const met = await secretly(w, "2020-06-05", "2020-06-03");
      const withdraw = await adopts(w, its, office, { event: met.event });
      const states = { event: act, office, findings: [asked], norms: [{ ...its, outcome: "compliant" as const }] };
      const [late, early] = [await determined(w, states), await determined(w, states)];
      const marked = async (id: string) => [
        (await seenBy(w, id)).norms[0]?.changed,
        (await seenBy(w, id, "bo")).norms[0]?.changed,
      ];
      const look = async (id: string, who: Who) => {
        await w.pass(SECOND);
        assert.equal((await looked(w, id, null, who)).ok, true);
      };
      await w.pass(SECOND);
      await met.govern("said");
      assert.deepEqual(await marked(early), [true, false]);
      // He looks at one before the adoption goes too, and at both after.
      await look(early, "bo");
      assert.deepEqual(await marked(early), [true, false]);
      await withdraw();
      for (const id of [late, early]) {
        assert.deepEqual(await marked(id), [true, true]);
        await look(id, "bo");
        assert.deepEqual(await marked(id), [true, false]);
        await look(id, "ann");
        assert.deepEqual(await marked(id), [false, false]);
      }
    },

  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  "that another version of a norm begins on another day is a change of the norm": async (state, env) => {
    const w = world(state, env);
    const { office, act, found } = await begun(w);
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const its = await norm(w, "HSO 7/21");
    const start = await event(w, day("2024-01-01"));
    await begins(w, "HSO 7/21", start, (await bring(w, "HSO 7/21 ends in 2030.")).document);
    const norms = [{ ...its, outcome: "compliant" }] as const;
    const id = await determined(w, { event: act, office, findings: [asked], norms });
    const read = async () => {
      const [one] = (await seenBy(w, id)).norms;
      return [one?.inForce?.answer, one?.changed];
    };
    assert.deepEqual(await read(), ["undetermined", false]);
    await placed(w, start, day("2025-01-01"));
    assert.deepEqual(await read(), ["in_force", true]);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  "what goes with a document is marked beside the norm, and one removal is one change of it": async (state, env) => {
    const w = world(state, env);
    value(normsFollowExpunged(normsOf(w), w.holds(NORMS_PACKAGE).scheduler));
    const { office, act, found } = await begun(w);
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const ground = { ground: "unlawful_to_hold" } as const;
    const expunges = (document: string) =>
      w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
    const goes = async (document: string) => {
      await expunges(document);
      await w.settle();
    };
    const paper = async (words: string) => (await bring(w, words)).document as string;
    // The day of the board's meeting, by which it adopted one; what an adoption of another cites; and both ends of a third.
    const [met, cited, both] = [
      await paper("The board met."),
      await paper("LP 303."),
      await paper("From 2020 to 2030."),
    ];
    const [byEvent, byPaper] = [await norm(w, "LP 202"), await norm(w, "LP 303")];
    await adopts(w, byEvent, office, { event: (await eventOn(w, met, "2020-06-05")).id });
    const held = await eventOn(w, cited, "2020-06-05");
    await w.done("ann", attest, {
      event: held.id,
      attestation: { testimony: { basis: "I was there.", date: day("2020-06-05") } },
    } as never);
    await w.done("ann", recordAdoption, {
      ...{ norm: byPaper.norm, body: office, act: { event: held.id }, detail: null, reason: "The board adopted it." },
      ...{ cites: { document: cited, extent: paragraph(0) }, from: { date: "2020-07-01" } },
    } as never);
    const bounded = await begins(w, "LP 404", (await eventOn(w, both, "2020-06-05")).id, both);
    for (const [one, document, was, now] of [
      [byEvent, met, ["in_force", "binds"], ["in_force", "undetermined"]],
      [byPaper, cited, ["in_force", "binds"], ["in_force", "undetermined"]],
      [bounded, both, ["in_force", "undetermined"], ["undetermined", "undetermined"]],
    ] as const) {
      const norms = [{ ...one, outcome: "compliant" }] as const;
      const id = await determined(w, { event: act, office, findings: [asked], norms });
      const read = async () => {
        const {
          norms: [shown],
          standing,
        } = await seenBy(w, id);
        return [shown?.inForce?.answer, shown?.binds?.answer, shown?.changed, standing.is];
      };
      await w.pass(SECOND);
      assert.deepEqual(await read(), [...was, false, "live"]);
      await goes(document);
      assert.deepEqual(await read(), [...now, true, "live"]);
    }

    // So with days until which a version was known in force: what was said of others than the act's counts for nothing.
    const open = await norm(w, "LP 505", ["2000-01-01", null]);
    await adopts(w, open, office);
    const checked = async (through: string, document: string) =>
      (
        await w.done("ann", recordKnownThrough, {
          ...{ norm: open.norm, through, reason: "Read that day." },
          source: { document, extent: paragraph(0) },
        } as never)
      ).id;
    const first = await checked("2025-01-01", await paper("In force in 2025."));
    const old = await paper("In force in 2010, and in 2011.");
    for (const through of ["2010-01-01", "2011-01-01"]) await checked(through, old);
    const id = await determined(w, {
      ...{ event: act, office, findings: [asked], norms: [{ ...open, outcome: "noncompliant" }] },
    });
    await w.pass(SECOND);
    await checked("2025-01-02", await paper("In force on 2 January 2025."));
    await w.done("ann", withdrawFact, { fact: first, reason: "It was read wrong." });
    await goes(old);
    assert.equal(await stands(w, id), "live");

    // A document's going is no part of what is done later to an event that it dated and didn't govern.
    const paperOf = await paper("The league met. It ends in 2030.");
    const start = (await eventOn(w, paperOf, "2001-02-03")).id as string;
    await placed(w, start, day("2001-02-03"));
    const twice = await begins(w, "LP 606", start, paperOf);
    const on = { event: act, office, findings: [asked], norms: [{ ...twice, outcome: "compliant" }] } as const;
    const changed = await determined(w, on);
    await w.pass(SECOND);
    await goes(paperOf);
    assert.equal(await stands(w, changed), "live");
    await w.pass(SECOND);
    await placed(w, start, day("2002-02-03"));
    assert.equal(await stands(w, changed), "norm_moved");
    // Two that dated one event are two changes, whether or not they go in one run.
    const [before, after] = [await paper("The league met on 1 March 2001."), await paper("It met on 2 March 2001.")];
    const said = (await eventOn(w, before, "2001-03-01")).id;
    const other = (await eventOn(w, after, "2001-03-02")).id;
    await w.done("ann", mergeEvents, { keep: said, absorb: other, reason: "They are one meeting." });
    const dated = await begins(w, "LP 707", said, await paper("LP 707 ends in 2030."));
    const twoDays = { event: act, office, findings: [asked], norms: [{ ...dated, outcome: "compliant" }] } as const;
    const two = await determined(w, twoDays);
    await w.pass(SECOND);
    for (const document of [before, after]) await expunges(document);
    await w.settle();
    assert.equal(await stands(w, two), "norm_moved");

    // Nor is any day kept that one stated.
    const last = await paper("In force through the spring of 2025.");
    await checked("2025-04-05", last);
    assert.ok((await looked(w, id)).ok);
    await goes(last);
    const tables = [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
      .map(({ name }) => String(name))
      .filter((name) => !name.startsWith("_cf"));
    const kept = tables.filter((name) =>
      JSON.stringify([...state.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes("2025-04-05"),
    );
    assert.deepEqual(kept, []);
  },

  // canon:343836 — A write over a stale base is never silently applied
  "the stamp of how one read holds until something under it moves": async (state, env) => {
    const w = world(state, env);
    const { office, its, withdraw, act, found } = await begun(w);
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const norms = [{ ...its, outcome: "compliant" }] as const;
    const id = await determined(w, { event: act, office, findings: [asked], norms });
    const own = State.of(determinationsOf(w));
    const kept = determinationKept(own, id);
    assert.ok(kept !== null);
    const eyes = wholeEyes(own, kept.project);
    await w.settle();
    const seen = (await w.done("bo", readDetermination, { determination: id })).determination.seen;
    await w.settle();
    await w.pass(SECOND);
    const under = underPins(eyes, kept, await causesRead(own, eyes.ctx, questionsSeen(eyes, kept)));
    assert.equal(seenOf(eyes, kept, under), seen);
    assert.equal(seenHolds(eyes, kept, seen, under), true);
    // Another norm's binding moves nothing here.
    await (await adopts(w, await norm(w, "LP 202"), office))();
    assert.equal(seenHolds(eyes, kept, seen, under), true);
    await withdraw();
    assert.equal(seenHolds(eyes, kept, seen, under), false);
  },
});
