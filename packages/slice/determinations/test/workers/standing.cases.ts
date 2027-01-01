// How a determination stands as what it rests on moves and is put back; what a norm said on the day of its act; and how
// it is read by who may see all of it, some of it and nothing of it.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { HeldFinding, HeldState } from "@civicsmith/slice-case-preparation";
import { recordAdoption, recordOutside, withdrawBinding } from "@civicsmith/substrate-norm-binding";
import {
  declareNorm,
  holdPortion,
  NORMS_PACKAGE,
  normsFollowExpunged,
  recordKnownThrough,
} from "@civicsmith/substrate-norms";
import { confirmOffices, correctOffice, recordLine, withdrawLine } from "@civicsmith/substrate-organisations";
import { recordImplements, recordOverride } from "@civicsmith/substrate-policies";
import { attest, holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { placed as entered } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { normsOf } from "@civicsmith/world/substrate-policies";
import {
  beginDetermination,
  breachStands,
  DETERMINATIONS_PACKAGE,
  type DeterminationHeld,
  determinationOf,
  determinationsMark,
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
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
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
      norms: [its],
    });
    assert.deepEqual([await stands(w, id), breach(w, id)], ["live", "no_breach"]);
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
    assert.equal((await held(w, id)).norms[0]?.reads, "undetermined");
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
      norms: [its],
    });
    const before = await w.done("ann", readDetermination, { determination: id });
    assert.deepEqual([before.determination.stirred, before.determination.withheld], [[], false]);
    await found.publish({ of: edition.case });
    assert.equal(await judged(w, asked), "edition_not_standing newer_edition");
    const after = await w.done("ann", readDetermination, { determination: id });
    assert.deepEqual(
      [after.determination.standing, after.determination.stirred],
      [{ is: "live" }, ["newer_edition_same"]],
    );
    assert.notEqual(after.determination.seen, before.determination.seen);
  },

  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  "whether a norm binds fells no determination, and is marked beside it though it was put back": async (state, env) => {
    const w = world(state, env);
    const { office, its, withdraw, act, found } = await begun(w);
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const states = { event: act, office, findings: [asked] };
    const stirred = async (id: string) => {
      const { standing, stirred: by } = await seenBy(w, id);
      assert.deepEqual(standing, { is: "live" });
      return by;
    };
    const looksAt = async (id: string) => {
      await w.pass(SECOND);
      assert.ok((await looked(w, id)).ok);
      assert.deepEqual(await stirred(id), []);
      await w.pass(SECOND);
    };
    const id = await determined(w, { ...states, norms: [its] });
    assert.deepEqual([await stirred(id), breach(w, id)], [[], "no_breach"]);
    const citing = await norm(w, "LP 201");
    await w.done("ann", recordImplements, {
      ...{ policy: { norm: citing.norm, path: null }, implemented: { norm: its.norm, path: null } },
      ...{ cites: { document: citing.document, extent: paragraph(0) }, reason: "It says so." },
    });
    assert.deepEqual(await stirred(id), [], "what cites a norm changes nothing of it");
    await withdraw();
    assert.deepEqual(await stirred(id), ["norm_reads_otherwise"]);
    await adopts(w, its, office);
    assert.equal((await held(w, id)).norms[0]?.binds?.answer, "binds");
    assert.deepEqual(await stirred(id), ["norm_reads_otherwise"]);

    // By a law that imposes it, which no answer names, put out of force on the day and back.
    const [imposed, passed] = [await norm(w, "LP 505"), await event(w, day("2024-01-10"))];
    await imposes(w, imposed, office, passed);
    const byLaw = await determined(w, { ...states, norms: [imposed] });
    const elsewhere = await entity(w, "office", "Port Quay Board");
    await (await adopts(w, imposed, elsewhere))();
    assert.deepEqual(await stirred(byLaw), [], "whether it binds another office is nothing to this one");
    for (const later of ["2024-09-10", "2024-01-10"]) await placed(w, passed, day(later));
    assert.equal((await held(w, byLaw)).norms[0]?.binds?.answer, "binds");
    assert.deepEqual(await stirred(byLaw), ["norm_reads_otherwise"]);

    // By what another took up, which was corrected to it: that one was another for a while.
    const [theirs, wharf] = [await norm(w, "LP 606"), await entity(w, "office", "Port Wharf Board")];
    await adopts(w, theirs, wharf);
    await w.done("ann", correctOffice, { office: wharf, to: office });
    const byThem = await determined(w, { ...states, norms: [theirs] });
    const isle = await entity(w, "office", "Port Isle Board");
    await w.done("ann", correctOffice, { office, to: isle });
    assert.deepEqual(await stirred(byThem), ["norm_reads_otherwise"], "both came to be read as a third by one act");
    await looksAt(byThem);
    await w.done("ann", confirmOffices, { offices: [wharf] });
    await w.done("ann", correctOffice, { office: wharf, to: isle });
    assert.equal((await held(w, byThem)).norms[0]?.binds?.answer, "binds");
    assert.deepEqual(await stirred(byThem), ["norm_reads_otherwise"]);
  },

  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a line to the city was recorded or withdrawn, or that the office is outside all of the city, is marked beside the city's policy for whoever may see it":
    async (state, env) => {
      const w = world(state, env);
      const { office, act, found } = await begun(w);
      const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
      const city = await entity(w, "body", "Port Ellery");
      const theirs = await norm(w, "LP 303", undefined, city);
      const id = await determined(w, { event: act, office, findings: [asked], norms: [{ ...theirs }] });
      const line = async (limits: object = {}, to = city) => {
        const { document } = await bring(w, `Offices of ${to}: the board. ${JSON.stringify(limits)}`, limits);
        const its = await w.done("ann", recordLine, {
          ...{ kind: "part_of", from: office, to, role: null, capacity: null, title: null },
          valid: { valid: { from: "2010-01-01", to: "2030-12-31", precision: "day", zone: "America/Halifax" } },
          basis: { passage: { document, extent: paragraph(0) } },
        } as never);
        return its.line;
      };
      /** Whether it is marked, for ann and for bo; and then ann looks. */
      const marked = async (of = id) => {
        await w.pass(SECOND);
        const all = [await seenBy(w, of), await seenBy(w, of, "bo")].map(({ norms }) => norms[0]?.changed);
        assert.equal((await looked(w, of)).ok, true);
        await w.pass(SECOND);
        return all;
      };
      const answer = async () => (await held(w, id)).norms[0]?.binds?.answer;
      assert.deepEqual([await answer(), await marked()], ["undetermined", [false, false]]);
      const open = await line();
      assert.deepEqual([await answer(), await marked()], ["binds", [true, true]]);
      await line({ limitedTo: [DUES] });
      const hidden = [await seenBy(w, id), await seenBy(w, id, "bo")].map(({ norms }) => norms[0]?.changed);
      assert.deepEqual(hidden, [true, false]);
      assert.equal((await looked(w, id)).ok, true);
      const charter = await bring(w, "The board is outside the city's rules.");
      const outside = await w.done("ann", recordOutside, {
        ...{ of: { allOf: city, kinds: null }, body: office, from: null, to: null, reason: "It says so." },
        cites: { document: charter.document, extent: paragraph(0) },
      } as never);
      assert.deepEqual([await answer(), await marked()], ["benchmark", [true, true]]);
      await w.done("ann", withdrawLine, { line: open, reason: "It was read wrong." });
      assert.deepEqual(await marked(), [true, true]);
      // That the city adopted another's policy is told by a paper that bo can't see, and by the record of the office neither.
      const [league, by] = [await norm(w, "LP 404"), await norm(w, "Resolution 9", undefined, city, DUES)];
      await w.done("ann", recordAdoption, {
        takes: { whole: true },
        ...{ norm: league.norm, body: null, act: { norm: by.norm }, from: { date: "2020-01-01" }, detail: null },
        ...{ cites: { document: by.document, extent: paragraph(0) }, reason: "The city adopted it." },
      } as never);
      const other = await determined(w, { event: act, office, findings: [asked], norms: [{ ...league }] });
      assert.deepEqual(await marked(other), [false, false]);
      await w.done("ann", withdrawBinding, { fact: outside.id, reason: "It was read wrong." });
      assert.deepEqual(await marked(other), [true, false]);
      // By a line that bo can't see alone, he is told neither that it leads to the body that made the policy, once that one is
      // read as the body it goes to, nor that it was withdrawn.
      const [county, shire] = [await entity(w, "office", "Port County"), await entity(w, "office", "The County")];
      const ruled = await norm(w, "LP 505", undefined, shire);
      const third = await determined(w, { event: act, office, findings: [asked], norms: [{ ...ruled }] });
      const alone = await line({ limitedTo: [DUES] }, county);
      assert.deepEqual(await marked(third), [false, false]);
      await w.done("ann", correctOffice, { office: shire, to: county });
      assert.equal((await held(w, third)).norms[0]?.binds?.answer, "binds");
      assert.deepEqual(await marked(third), [true, false]);
      await w.done("ann", withdrawLine, { line: alone, reason: "It was read wrong." });
      assert.deepEqual(await marked(third), [true, false]);
      // Nor, by a record that he can't see, that the office is outside all of a body which came to be read as the one that
      // made the policy.
      const [quay, pier] = [await entity(w, "office", "Port Quay"), await entity(w, "office", "The Pier")];
      const last = await norm(w, "LP 606", undefined, quay);
      await line({}, quay);
      const letter = await bring(w, "The board is outside the pier's rules.", { limitedTo: [DUES] });
      await w.done("ann", recordOutside, {
        ...{ of: { allOf: pier, kinds: ["policy"] }, body: office, from: null, to: null, reason: "It says so." },
        cites: { document: letter.document, extent: paragraph(0) },
      } as never);
      const fourth = await determined(w, { event: act, office, findings: [asked], norms: [{ ...last }] });
      const binds = async () => (await held(w, fourth)).norms[0]?.binds?.answer;
      assert.deepEqual([await binds(), await marked(fourth)], ["binds", [false, false]]);
      const corrects = () => w.done("ann", correctOffice, { office: pier, to: quay });
      await corrects();
      assert.deepEqual([await binds(), await marked(fourth)], ["benchmark", [true, false]]);
      // canon:4v8k5m — A held check is void as soon as anything it covered changes
      const mark = () => determinationsMark(determinationsOf(w), [fourth as never]);
      const before = mark();
      await w.done("ann", confirmOffices, { offices: [pier] });
      await corrects();
      assert.equal(await binds(), "benchmark");
      assert.notDeepEqual(mark(), before, "it bound the office for a while");
      // canon:2fvj3r — Expunging
      assert.deepEqual(w.keeps(DETERMINATIONS_PACKAGE, "2010-01-01"), [], "no look keeps a day that a paper states");
    },

  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "a portion that was overridden for a while is marked beside what names it, whatever ends the override": async (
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
      const norms = [its];
      const { norms: stated, ...rest } = await stating(w, { event: act, office, findings: [asked], norms });
      const args = { project: TIPS, ...rest, norms: stated.map((one) => ({ ...one, portion: path })) };
      return (await w.done("ann", beginDetermination, args)).determination as string;
    };
    const [first, second] = [await on("1"), await on("2")];
    const isMarked = async (id: string) => (await seenBy(w, id)).norms[0]?.changed;
    const both = async () => [await isMarked(first), await isMarked(second)];
    assert.deepEqual(await both(), [false, false]);
    for (const later of ["2024-09-10", "2024-01-10"]) await placed(w, meeting, day(later));
    assert.deepEqual(await both(), [true, false]);
    for (const later of ["2024-09-10", "2024-01-10"]) await placed(w, start, day(later));
    assert.deepEqual(await both(), [true, true]);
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
        const states = { event: on, office, findings: [asked], norms: [its] } as const;
        const args = { project: TIPS, ...(await stating(w, states)) };
        const made = await w.ask("ann", beginDetermination, args);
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

  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  "that an act was placed at another day stirs, and nothing falls by it": async (state, env) => {
    const w = world(state, env);
    const { office, its, act, found } = await begun(w);
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const norms = [its];
    const id = await determined(w, { event: act, office, findings: [asked], norms });
    await placed(w, act, day("2024-06-04"));
    const { determination } = await w.done("ann", readDetermination, { determination: id });
    assert.deepEqual([determination.standing, determination.stirred], [{ is: "live" }, ["event_moved"]]);
    await w.pass(SECOND);
    const again = await determined(w, { event: act, office, findings: [asked], norms, inPlaceOf: id });
    assert.deepEqual([await stands(w, id), await stands(w, again)], ["superseded", "live"]);
    assert.equal(breach(w, id), "superseded");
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
    const rows = [did, requires].map((piece): RowAsked => ({ requires, did: { piece }, note: null }));
    const id = await determined(w, {
      event: act,
      office,
      findings: [asked],
      norms: [{ ...its, rows }],
    });
    const shown = async (who: Who) => {
      const read = await held(w, id, who);
      return [read.withheld, read.norms[0]?.rows.map((row) => row.did)];
    };
    assert.deepEqual(await shown("ann"), [false, [{ piece: did }, { piece: requires }]]);
    assert.deepEqual(await shown("bo"), [true, [{ piece: requires }]]);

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
    const of = { event: happened.id, office, findings: [asked], norms: [its] };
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
      const norms = [its, other].map((one) => ({ ...one }) as const);
      const id = await determined(w, { event: act, office, findings: [asked], norms });
      const adoptedUnseen = async () =>
        (
          await w.done("ann", recordAdoption, {
            takes: { whole: true },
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
      const states = { event: act, office, findings: [asked], norms: [its] };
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
    const norms = [its];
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
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  "what goes with a document is marked beside the norm, and no day that it stated is kept": async (state, env) => {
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
    const [met, sat, cited, both] = [
      await paper("The board met."),
      await paper("The city's council met."),
      await paper("LP 303."),
      await paper("From 2020 to 2030."),
    ];
    const [byEvent, byPaper] = [await norm(w, "LP 202"), await norm(w, "LP 303")];
    await adopts(w, byEvent, office, { event: (await eventOn(w, met, "2020-06-05")).id });
    // And the day by which a body that the office is part of adopted one.
    const [city, byCity] = [await entity(w, "body", "Port Ellery"), await norm(w, "LP 606")];
    const list = { document: await paper("Offices of the city: the board."), extent: paragraph(0) };
    await w.done("ann", recordLine, {
      ...{ kind: "part_of", from: office, to: city, role: null, capacity: null, title: null },
      valid: { valid: { from: "2010-01-01", to: "2030-12-31", precision: "day", zone: "America/Halifax" } },
      basis: { passage: list },
    } as never);
    await adopts(w, byCity, city, { event: (await eventOn(w, sat, "2020-06-05")).id });
    const held = await eventOn(w, cited, "2020-06-05");
    await w.done("ann", attest, {
      event: held.id,
      attestation: { testimony: { basis: "I was there.", date: day("2020-06-05") } },
    } as never);
    await w.done("ann", recordAdoption, {
      takes: { whole: true },
      ...{ norm: byPaper.norm, body: office, act: { event: held.id }, detail: null, reason: "The board adopted it." },
      ...{ cites: { document: cited, extent: paragraph(0) }, from: { date: "2020-07-01" } },
    } as never);
    const bounded = await begins(w, "LP 404", (await eventOn(w, both, "2020-06-05")).id, both);
    for (const [one, document, was, now] of [
      [byEvent, met, ["in_force", "binds"], ["in_force", "undetermined"]],
      [byCity, sat, ["in_force", "binds"], ["in_force", "undetermined"]],
      [byPaper, cited, ["in_force", "binds"], ["in_force", "undetermined"]],
      [bounded, both, ["in_force", "undetermined"], ["undetermined", "undetermined"]],
    ] as const) {
      const norms = [{ ...one }] as const;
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

    const open = await norm(w, "LP 505", ["2000-01-01", null]);
    await adopts(w, open, office);
    const checked = async (through: string, document: string) =>
      (
        await w.done("ann", recordKnownThrough, {
          ...{ norm: open.norm, through, reason: "Read that day." },
          source: { document, extent: paragraph(0) },
        } as never)
      ).id;
    const id = await determined(w, {
      ...{ event: act, office, findings: [asked], norms: [{ ...open }] },
    });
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
    const norms = [its];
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
