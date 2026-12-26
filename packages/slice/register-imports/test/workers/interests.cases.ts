// What a project's stated interest has read, what rests on a member and on a document, what a copy put back goes on
// with, one number watched, and the assisted part.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { FOLLOWING_PACKAGE, followSubject } from "@civicsmith/slice-following";
import { registerRead } from "@civicsmith/slice-register-list";
import { searchRegisters } from "@civicsmith/slice-registers";
import { addIdentifier, createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, at, DAY, DUES, MINE, SCHEDULER, TIPS, value, type Who, type World } from "@civicsmith/world";
import {
  acceptForRegisters,
  askForRegisters,
  declineForRegisters,
  identifierSubject,
  importReadings,
  importRegister,
  interestSource,
  openRegisterProposals,
  planImport,
  proposeForRegisters,
  REGISTER_IMPORTS_PACKAGE,
  type RegisterProposal,
  readImportAgain,
  readPlan,
  registerImportsRebuild,
  registerImportsResting,
  standingBehind,
  takeOverStanding,
} from "../../contract.ts";
import {
  ADA,
  AT,
  BEN,
  begins,
  broughtIn,
  CID,
  csv,
  importOf,
  stopsAfter,
  tableNamed,
  yearIs,
  yearOf,
} from "./bringing.ts";
import {
  brought,
  COLUMNS,
  EVERY,
  importingOf,
  listed,
  listOf,
  named,
  PART,
  profilesOf,
  reads,
  sourcesOf,
  world,
} from "./world.ts";

/** A register the profiles list, whose rows name a supplier by the number the team's registry keeps. */
function suppliers(w: World) {
  const vendor = { heading: "Supplier", role: { holds: "identifier", is: "registration", space: "vendor" } } as const;
  const read = listed(w, ["Filing ID"], [...COLUMNS, vendor]);
  const [register] = profilesOf(w).registers;
  assert.ok(register);
  const answers = [{ is: "registration" as const, address: "https://records.example.gov/vendor?id={value}" }];
  profilesOf(w).registers = [{ ...register, answers }];
  return value(registerRead(listOf(w), read.register));
}
const tips = { project: TIPS as string };
const WEEK = 7 * DAY;
const asked = (w: World): number => sourcesOf(w).asked.filter(({ address }) => address === AT).length;
const told = async (w: World, who: string) =>
  (await w.items(who, REGISTER_IMPORTS_PACKAGE)).map(({ kind, summary, detail }) => [
    kind.name,
    summary.code,
    detail.code,
  ]);
const changes = async (w: World, who: string) =>
  (await w.items(who, FOLLOWING_PACKAGE)).map(
    ({ case: bears }) => bears !== null && bears !== "installation" && bears.id,
  );
const under = (w: World, nth: number): Instant => at(w.clock.now() + nth) as Instant;

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "a watched import is read each week, and its project is told once of a change, and no other": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const { at: serves } = sourcesOf(w);
    serves.set(AT, { body: csv(ADA), etag: '"a"' });
    const held = await broughtIn(w, read, tips);
    assert.deepEqual(await changes(w, "bo"), []);
    serves.set(AT, { body: csv(ADA, BEN), etag: '"b"' });
    await w.pass(2 * WEEK);
    const { last, watched } = await importOf(w, held);
    assert.deepEqual([last.because, last.as, last.doing], ["watched", "ann", "done"]);
    assert.ok(watched.watched && watched.turn.runs && watched.turn.next !== null);
    assert.deepEqual([await changes(w, "bo"), await changes(w, "cy")], [[TIPS], []]);
    const before = asked(w);
    await w.pass(WEEK);
    // It is asked once more, and says that nothing is new.
    assert.deepEqual([asked(w) - before, await changes(w, "bo")], [1, [TIPS]]);
  },
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a turn is one reading however often it is asked, and meets a member's own": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const { at: serves } = sourcesOf(w);
    serves.set(AT, { body: csv(ADA), etag: '"a"' });
    const held = await broughtIn(w, read, tips);
    const source = interestSource(importingOf(w));
    const id = held.import as Id<string>;
    const ctx = await w.as(SCHEDULER);
    const turn = async (counted: Instant) => {
      for (let n = 0; n < 40; n += 1) {
        const came = await source.read(ctx, id, counted);
        if (came.came !== "going_on") return came;
        w.clock.advance(1000);
        await w.settle();
      }
      return assert.fail("the turn never ends");
    };
    serves.set(AT, { body: csv(ADA, BEN), etag: '"b"' });
    const first = under(w, 0);
    const came = await turn(first);
    assert.deepEqual(came.came === "read" && came.rows, { added: 1, changed: 0, gone: 0, notFound: 0 });
    // Its answer was lost, and it is asked again: the same reading tells the same.
    const before = asked(w);
    assert.deepEqual([await turn(first), asked(w)], [came, before]);
    // A member's own reading, met by a turn, is that turn: the source is asked once.
    serves.set(AT, { body: csv(ADA, BEN, CID), etag: '"c"' });
    await w.done("bo", readImportAgain, { import: held.import, from: { at: "source" }, stated: [], reason: null });
    const met = await turn(under(w, 5));
    assert.equal(met.came === "read" && met.rows.added, 1);
    const { items } = await w.done("ann", importReadings, { import: held.import, after: null, limit: 10 });
    assert.deepEqual(
      [items.length, items[0]?.because, met.came === "read" && met.reading, asked(w) - before],
      [3, "member_asked", items[0]?.reading, 1],
    );
    assert.deepEqual((await turn(under(w, 9))).came, "unchanged");
  },
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "what a member stands behind is told before they leave, and is put before its owners after": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"a"' });
    const held = await broughtIn(w, read, { ...tips, who: "bo" });
    const behind = async (who: string) => standingBehind(importingOf(w))(who as Actor);
    assert.deepEqual([await behind("bo"), await behind("ann")], [[{ ref: held.import, project: TIPS }], []]);
    (w.here.members.get("bo") as { active: boolean }).active = false;
    const paused = ["register_standing_paused", "import", "member_gone"];
    assert.deepEqual([await told(w, "ann"), await told(w, "cy")], [[paused], []]);
    await w.done("ann", takeOverStanding, { standing: held.import });
    assert.deepEqual([await told(w, "ann"), (await behind("ann"))?.length], [[], 1]);
  },
  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  "the end of a reading and of a count is told to the member who began it alone": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const { at: serves } = sourcesOf(w);
    serves.set(AT, { body: csv(ADA), etag: '"a"' });
    await broughtIn(w, read, { ...tips, who: "bo" });
    assert.deepEqual(await told(w, "bo"), [["register_import_ended", "ready", "ready"]]);
    assert.deepEqual(await told(w, "ann"), []);
    const { plan } = await w.done("ann", planImport, {
      register: read.register as string,
      parts: null,
      filter: EVERY,
      from: { at: "source" },
      for: "team",
      stated: [yearIs(2024)],
      by: "count",
    });
    await w.settle();
    assert.equal((await w.done("ann", readPlan, { plan })).counted.count, "done");
    assert.deepEqual(await told(w, "ann"), [["register_import_ended", "counted", "counted"]]);
    // A file that says another period cuts it, and the item says why.
    serves.set(AT, { body: "Contributor,Amount\nAda Lane,1.00\n", etag: '"b"' });
    const confirmed = [{ part: PART, covers: yearOf(2024) }];
    await w.done("ann", importRegister, { plan, confirmed, reason: null });
    await w.settle();
    const said = (await told(w, "ann")).map(([, code, why]) => [code, why]).sort();
    assert.deepEqual(said, [
      ["counted", "counted"],
      ["cut", "headings_changed"],
    ]);
  },
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a reading and a count from a document rest on it for whoever would lose it": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const document = await brought(w, csv(ADA));
    const resting = (within: readonly string[]) =>
      registerImportsResting(importingOf(w))([document] as never, within as never, [TIPS, DUES, MINE] as never);
    const { import: held } = await begins(w, read, { ...tips, document });
    const { plan } = await w.done("bo", planImport, {
      register: read.register as string,
      parts: null,
      filter: EVERY,
      from: { at: "document", document },
      for: "team",
      stated: [yearIs(2024)],
      by: "count",
    });
    // Bo sees the one project, and nobody else ever sees his plan.
    assert.deepEqual([resting([TIPS]), resting([DUES])], [[], [held.import, plan]]);
    await w.settle();
    assert.deepEqual(resting([DUES]), []);
  },
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  "a reading under way as a copy was taken goes on in it, and comes to the same rows": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const ends = async (year: number, stopAt: number) => {
      const document = await brought(w, `${csv(ADA, BEN, CID)}Year ${year},${year}.00,F-${year}\n`);
      const { import: begun } = await begins(w, read, { year, document });
      const writes = await stopsAfter(w, stopAt);
      if (stopAt > 0) {
        // Neither what it worked with nor what it had set aside is in a copy.
        for (const table of ["work", "piece"]) state.storage.sql.exec(`DELETE FROM "${tableNamed(state, table)}"`);
        assert.equal(registerImportsRebuild(importingOf(w)).rebuild(null), null);
      }
      await w.pass(DAY);
      const { last } = await importOf(w, begun);
      return { writes, came: [last.doing, last.rows, last.rowsRead, last.files.length, last.documents.length] };
    };
    const whole = await ends(2001, 0);
    for (let stopAt = 1; stopAt <= whole.writes; stopAt += 1) {
      assert.deepEqual((await ends(2001 + stopAt, stopAt)).came, whole.came, `stopped after ${stopAt}`);
    }
  },
  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  "one number of a register is followed at the address that answers for it alone": async (state, env) => {
    const w = world(state, env);
    suppliers(w);
    const one = { register: "ellery", is: "registration" as const, value: " S-00042 " };
    const { entity } = await w.done("ann", createEntity, { kind: "institution", label: "Lane Supplies", aliases: [] });
    await w.done("ann", addIdentifier, { entity, space: "vendor", value: "S-00042", valid: null, basis: null });
    const subject = await w.done("bo", identifierSubject, one);
    assert.deepEqual(subject, {
      of: "register_query",
      address: "https://records.example.gov/vendor?id=S-00042",
      identifier: "S-00042",
      is: "registration",
      entity,
    });
    const settings = { every: "weekly", page: "as_served", access: "open", archiveSave: "declined" } as const;
    const { follow } = await w.done("bo", followSubject, { subject, settings, ...tips, until: null });
    assert.deepEqual(follow.subject, subject);
    const refused = (more: object) => w.refused("bo", identifierSubject, { ...one, ...more });
    assert.deepEqual(
      [await refused({ is: "docket" }), await refused({ value: "Lane" }), await refused({ register: "other" })],
      ["no_answer_for_one", "identifier_unnamed", "register_unknown"],
    );
  },
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
  "the assisted part waits, and once it has come a proposal is held for those who may see it": async (state, env) => {
    const w = world(state, env);
    const read = suppliers(w);
    await reads(w, read, "Contributor,Amount,Filing ID,Supplier\nAda Lane,100.00,F-1,S-00042\n");
    const words = { want: "search", words: "Who gave the most?", registers: null } as const;
    const proposal = (more: object): RegisterProposal =>
      ({
        why: "They gave most.",
        propose: "search",
        registers: null,
        filter: { ...EVERY, names: ["ada"] },
        ...more,
      }) as never;
    const open = (who: Who, after: string | null = null) =>
      w.done(who, openRegisterProposals, { request: null, after, limit: 1 });
    assert.deepEqual(
      [
        await w.refused("ann", askForRegisters, words),
        await w.refused(aiIn(TIPS), proposeForRegisters, { request: null, proposal: proposal({}) }),
        (await open("ann")).items,
      ],
      ["assisted_waits", "assisted_waits", []],
    );
    (importingOf(w) as unknown as { assistedWaits: boolean }).assistedWaits = false;
    // Whoever takes the request finds the row of who asked already there.
    const push = w.requests.push.bind(w.requests);
    let isKept = false;
    w.requests.push = (...taken) => {
      isKept = taken.every(({ id }) => w.keeps(REGISTER_IMPORTS_PACKAGE, id).length === 1);
      return push(...taken);
    };
    const { request } = await w.done("ann", askForRegisters, words);
    assert.equal(isKept, true);
    assert.deepEqual(w.keeps(REGISTER_IMPORTS_PACKAGE, "Who gave"), []);
    const sends = async (who: Who, more: object, to: typeof request | null = request) => {
      const { proposal: id } = await w.done(who, proposeForRegisters, { request: to, proposal: proposal(more) });
      return id ?? assert.fail("nothing is held");
    };
    // A search is its asker's alone, in a list, as a place in one, and to decide.
    const search = await sends(aiIn(TIPS), {});
    const { asker } = { asker: await open("ann") };
    assert.deepEqual(
      [asker.items.map(({ id, machine }) => [id, machine]), (await open("bo")).items],
      [[[search, true]], []],
    );
    const asIs = { uptake: "as_proposed" } as const;
    assert.deepEqual(
      [
        await w.refused("bo", openRegisterProposals, { request: null, after: search, limit: 1 }),
        await w.refused("bo", acceptForRegisters, { proposal: search, taken: asIs }),
        await w.refused("ann", declineForRegisters, { proposal: search, reason: "paid.example.com/result" }),
      ],
      ["position_malformed", "proposal_unknown", "reason_malformed"],
    );
    const took = await w.done("ann", acceptForRegisters, { proposal: search, taken: asIs });
    assert.deepEqual(took.took === "search" && took.filter.names, ["ada"]);
    assert.equal(await w.refused("ann", acceptForRegisters, { proposal: search, taken: asIs }), "proposal_unknown");
    // One for a project is told to those who see it, and refused as the act itself would be.
    const watch = { propose: "watch", register: read.register, is: "filer", value: "S-00042", project: TIPS };
    const { registers: _, filter: __, ...bare } = proposal({}) as Record<string, unknown>;
    const asked = { request: null, proposal: { ...bare, ...watch } as never };
    assert.equal(await w.refused(aiIn(TIPS), proposeForRegisters, asked), "no_answer_for_one");
    const follows = { ...bare, ...watch, is: "registration" } as never;
    const { proposal: number } = await w.done(aiIn(TIPS), proposeForRegisters, { request: null, proposal: follows });
    assert.deepEqual([(await open("bo")).items.map(({ id }) => id), (await open("cy")).items], [[number], []]);
    const taken = await w.done("bo", acceptForRegisters, { proposal: number ?? assert.fail(), taken: asIs });
    assert.ok(taken.took === "watch" && taken.follow);
    const { entity } = await w.done("ann", createEntity, { kind: "institution", label: "Lane Supplies", aliases: [] });
    const { items } = await w.done("ann", searchRegisters, {
      registers: null,
      filter: EVERY,
      standing: false,
      order: "as_filed",
      after: null,
      limit: 1,
    });
    // The assistant reads no row until its part has come beneath too, so a member proposes it here.
    const match = { ...bare, propose: "match", row: items[0]?.row, heading: "Supplier", entity } as never;
    const { proposal: theirs } = await w.done("bo", proposeForRegisters, { request: null, proposal: match });
    const matched = await w.done("cy", acceptForRegisters, { proposal: theirs ?? assert.fail(), taken: asIs });
    assert.deepEqual(matched.took === "match" && matched.row.matches, [{ heading: "Supplier", entity }]);
    const own = { why: "https://paid.example.com/1" };
    assert.equal(
      await w.refused("bo", proposeForRegisters, { request: null, proposal: proposal(own) }),
      "reason_malformed",
    );
    const mine = await sends("bo", {}, null);
    assert.deepEqual((await w.done("bo", declineForRegisters, { proposal: mine, reason: null })).by, "bo");
    assert.deepEqual((await open("bo")).items, []);
  },
});
