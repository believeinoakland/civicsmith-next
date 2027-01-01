// Expunging a line, by whom and on what ground, and what the packages above are told of one since expunged.
import assert from "node:assert/strict";
import { relationshipsRemoved } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import * as kernelStore from "@civicsmith/kernel-store";
import { purge } from "@civicsmith/kernel-store";
import type { EntityId, Removed } from "@civicsmith/substrate-entities";
import { holdEvent, readEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  acceptOrganisationsProposal,
  careerOf,
  declareTie,
  expunge,
  type HolderAt,
  holderAt,
  type Line,
  lineSeenBy,
  linesAboveMark,
  linesConcerning,
  linesExpungedUnderHold,
  linesMark,
  linesOf,
  linesRemovedOf,
  ORGANISATIONS_PACKAGE,
  openOrganisationsProposals,
  organisationsRebuild,
  proceedingLinks,
  proposeToOrganisations,
  type RemovedForGood,
  readLine,
  type SectorHeld,
  sectorRemoved,
  sectorRemovedFor,
  sectorsOf,
  setAsideOrganisationsProposal,
  setSector,
  staffingAt,
  structureAt,
  withdrawLine,
} from "../../contract.ts";
import {
  act,
  dated,
  document,
  entity,
  expungeDocument,
  fireOnce,
  hiddenEvent,
  line,
  looked,
  onPage,
  pkg,
  refusedWith,
  TEAM,
  value,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

type Page<T> = { readonly items: readonly T[]; readonly next: string | null };

const post = async (w: World, fields: Record<string, unknown> = {}) => {
  const [pat, office] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Town Clerk")];
  return { pat, office, id: await line(w, pat, office, fields) };
};

/** The tables of organisations' in which a text stands anywhere. */
const heldIn = (s: DurableObjectState, text: string) =>
  s.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%substrate_organisations%'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => JSON.stringify(s.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(text));

export const Cases = casesObject({
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "expunging a line leaves nothing to read; a ground must be complete": async (s) => {
    const w = await world(s);
    const { pat, id } = await post(w);
    refusedWith(
      await act(w, expunge, { item: { line: id }, ground: { ground: "court_order", order: "" } }),
      "ground_incomplete",
    );
    refusedWith(
      await act(w, expunge, { item: { line: id }, ground: { ground: "confidential" } }, w.ctx.sessionless),
      "not_a_member",
    );
    refusedWith(
      await act(w, expunge, { item: { line: "LIN-none" }, ground: { ground: "confidential" } }),
      "line_unknown",
    );
    for (const item of [{ thing: 1 }, { claim: "IDC-none" }])
      refusedWith(await act(w, expunge, { item, ground: { ground: "confidential" } }), "arguments_malformed");
    const demand = (demandKind: string, named = "No. 5") =>
      ({ ground: "lawful_demand", demandKind, demand: named }) as const;
    refusedWith(await act(w, expunge, { item: { line: id }, ground: demand("takedown") }), "demand_kind_unlisted");
    refusedWith(await act(w, expunge, { item: { line: id }, ground: demand("takedown", "") }), "ground_incomplete");
    await wrote(w, expunge, { item: { line: id }, ground: demand("records_subpoena") });
    refusedWith(await act(w, readLine, { line: id }), "line_unknown");
    const of = { entity: pat, kinds: null, direction: "both", withdrawn: true, after: null, limit: 10 };
    assert.deepEqual((await looked<unknown, Page<Line>, string>(w, linesOf, of)).items, []);
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "expunging a line taken up from a proposal leaves nothing it said in what was proposed": async (s) => {
    const w = await world(s);
    const [from, to] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Town Clerk")];
    const line = { kind: "holds", from, to, role: null, capacity: "elected", passage: onPage(document(w)) };
    const proposals = () => {
      const [table] = s.storage.sql
        .exec(
          "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%organisations%\\_proposal' ESCAPE '\\'",
        )
        .toArray();
      return s.storage.sql
        .exec(`SELECT id FROM "${table?.name}" ORDER BY seq`)
        .toArray()
        .map(({ id }) => id);
    };
    const propose = () => looked(w, proposeToOrganisations, { request: null, proposal: { line } }, w.ctx.assistant);
    const [{ proposal }, open] = [await propose(), await propose()];
    const { made } = await wrote(w, acceptOrganisationsProposal, { proposal, taken: { uptake: "as_proposed" } });
    assert.deepEqual(proposals(), [proposal, open.proposal]);
    await wrote(w, expunge, { item: { line: made }, ground: { ground: "unlawful_to_hold" } });
    assert.deepEqual(proposals(), [open.proposal]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "once a document is expunged its lines go and are told of as removed, a sector stands without its passage, and the marks move once":
    async (s) => {
      const held = new Set<string>();
      const w = await world(s, {
        holds: async (over) => (over.form === "bundle" ? held.has(over.bundle) : held.size > 0),
      });
      const [gone, other, stays] = [document(w, true), document(w), document(w)];
      const from = (doc: string, page: number) => ({ basis: { passage: onPage(doc, page) } });
      const { pat, office, id } = await post(w, { ...from(gone, 3), title: "Acting Clerk" });
      const [bureau, city] = [await entity(w, "body", "Water Bureau"), await entity(w, "body", "Harbor City")];
      await line(w, bureau, city, { kind: "part_of", capacity: null, ...from(gone, 4) });
      await wrote(w, setSector, { entity: bureau, sector: "company", basis: onPage(stays, 2) });
      await wrote(w, setSector, { entity: bureau, sector: "nonprofit", basis: onPage(gone, 5) });
      const stated = (doc: string, page: number) => ({
        line: { kind: "holds", from: pat, to: office, role: null, capacity: "elected", passage: onPage(doc, page) },
      });
      const propose = async (proposal: unknown) =>
        (await looked(w, proposeToOrganisations, { request: null, proposal }, w.ctx.assistant)).proposal;
      await propose(stated(gone, 6));
      const decided = await propose(stated(gone, 7));
      await wrote(w, setAsideOrganisationsProposal, { proposal: decided, reason: "It names another clerk." });
      const taken = { uptake: "edited", content: stated(stays, 8) };
      await wrote(w, acceptOrganisationsProposal, { proposal: decided, taken });
      const texts = ["Acting Clerk", ...[3, 4, 5, 6, 7].map((page) => `page ${page}`), "another clerk"];
      const standing = (of: readonly string[]) => of.filter((text) => heldIn(s, text).length > 0);
      assert.deepEqual(standing(texts), texts);
      const marks = () => [linesMark(w.organisations), linesAboveMark(w.organisations, bureau)];
      const before = marks();
      const sector = async (ctx = w.ctx.admin) =>
        (await looked<unknown, readonly SectorHeld[], string>(w, sectorsOf, { entity: bureau }, ctx))[0]?.sector;
      assert.equal(await sector(), "nonprofit");
      const told = async (entity: string, ctx = w.ctx.admin) =>
        (
          await looked<unknown, Page<RemovedForGood>, string>(w, linesRemovedOf, { entity, after: null, limit: 9 }, ctx)
        ).items.map(({ what, ground, by }) => [what, ground, by]);

      await expungeDocument(w, gone, { ground: "confidential" });
      held.add("elsewhere");
      await fireOnce(w);
      const lineTexts = texts.slice(0, 3);
      assert.deepEqual(standing(texts), lineTexts, "a hold anywhere keeps the lines, and none keeps the rest");
      const after = marks();
      assert.ok(
        after.every((mark, i) => mark !== before[i]),
        "and the marks tell of it at once",
      );
      refusedWith(await act(w, readLine, { line: id }, w.ctx.admin), "line_unknown");

      held.clear();
      w.clock.advance(86_400_000);
      await fireOnce(w);
      assert.deepEqual(standing(texts), []);
      assert.equal(standing(["page 8"]).length, 1, "what the member took up stands in another document");
      assert.deepEqual(marks(), after, "told once");
      const removed = [["line", "confidential", w.ctx.admin.caller]];
      assert.deepEqual([await told(pat), await told(bureau)], [removed, removed]);
      assert.deepEqual([await told(pat, w.ctx.bo), await told(office)], [[], []], "and to nobody more");
      const by = lineSeenBy(w.organisations, id as never);
      assert.deepEqual([by?.held, by?.purged], [false, true], "and what it hid stays hidden");
      assert.equal(await sector(), "company", "an act that rested on the document is shown to nobody");
      const open = { request: null, after: null, limit: 10 };
      for (const aside of [false, true])
        assert.deepEqual((await looked(w, openOrganisationsProposals, { ...open, aside })).items, []);
      refusedWith(await act(w, openOrganisationsProposals, { ...open, after: decided }), "position_malformed");

      await line(w, pat, office, from(other, 9));
      await expungeDocument(w, other, { ground: "unlawful_to_hold" });
      held.add("elsewhere");
      await fireOnce(w);
      assert.deepEqual(standing(["page 9"]), []);
      assert.deepEqual(
        linesExpungedUnderHold(w.organisations, null, 9).expunged.map(({ ground, by, hold }) => [ground, by, hold]),
        [["unlawful_to_hold", w.ctx.admin.caller, "in_place"]],
        "and the hold's keeper is told that it went on",
      );
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "what was read in a file that gave way is hidden at once and goes, and what is read in the copy is held anew": async (
    s,
  ) => {
    const DAY = 86_400_000;
    const held = new Set<string>();
    const w = await world(s, {
      holds: async (over) => (over.form === "bundle" ? held.has(over.bundle) : held.size > 0),
    });
    const [letter, confidence, court, another, stays] = [1, 2, 3, 4, 5].map(() => document(w)) as [
      string,
      string,
      string,
      string,
      string,
    ];
    const [pat, office] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Town Clerk")];
    const [bureau, city] = [await entity(w, "body", "Water Bureau"), await entity(w, "body", "Harbor City")];
    const [appeal, first] = [await entity(w, "proceeding", "Appeal"), await entity(w, "proceeding", "First case")];
    const from = (page: number) => ({ basis: { passage: onPage(letter, page) } });
    /** What a member and the assistant read in the letter; answers the line of who held the office. */
    const reads = async (title: string) => {
      const id = await line(w, pat, office, { ...from(3), title });
      await line(w, bureau, city, { kind: "part_of", capacity: null, ...from(4) });
      await line(w, appeal, first, { kind: "appeal_of", capacity: null, ...from(7) });
      await wrote(w, setSector, { entity: bureau, sector: "nonprofit", basis: onPage(letter, 5) });
      const proposal = { person: { label: `${title}, proposed`, passage: onPage(letter, 6) } };
      await looked(w, proposeToOrganisations, { request: null, proposal }, w.ctx.assistant);
      return id;
    };
    const shown = async () => {
      const on = { office, at: "2024-06-01" };
      const held = await looked<unknown, HolderAt, string>(w, holderAt, on);
      const lines = "lines" in held ? held.lines.length : 1;
      const [sector] = await looked<unknown, readonly SectorHeld[], string>(w, sectorsOf, { entity: bureau });
      const open = { request: null, after: null, limit: 10 };
      const [proposed, more] = (await looked(w, openOrganisationsProposals, open)).items;
      const label = proposed !== undefined && "person" in proposed.proposal ? proposed.proposal.person.label : null;
      return [held.holder, lines, sector?.sector, more === undefined ? label : more];
    };
    const HIDDEN = [null, 0, "company", null];
    /** The days on which a call is told that something went: of the lines at the person and at the bureau, in two reads each,
     *  and at the city and its parts; of the office's holder; of the bureau's sector; and of the first case's links. */
    const notes = async (ctx: CallContext) => {
      const paged = { after: null, limit: 9 };
      const at = "2024-06-01";
      const all = { kinds: null, direction: "both", withdrawn: false, ...paged };
      const concerning = linesConcerning(w.organisations, ctx, bureau as EntityId, ["part_of"], "both", null, 9);
      const told = [
        await looked<unknown, Removed, string>(w, linesOf, { entity: pat, ...all }, ctx),
        await looked<unknown, Removed, string>(w, careerOf, { person: pat, ...paged }, ctx),
        await looked<unknown, Removed, string>(w, structureAt, { entity: bureau, at, kinds: null }, ctx),
        value(concerning),
        await looked<unknown, Removed, string>(w, staffingAt, { organisation: city, at }, ctx),
        await looked<unknown, Removed, string>(w, holderAt, { office, at }, ctx),
        await looked<unknown, Removed, string>(w, sectorRemoved, { entity: bureau }, ctx),
        await looked<unknown, Removed, string>(w, proceedingLinks, { proceeding: first }, ctx),
      ];
      return told.map(({ removed }) =>
        removed
          .map((one) => (one.document !== letter ? "another" : one.went === "document" ? `gone ${one.on}` : one.on))
          .join(),
      );
    };
    const UNTOLD = Array(8).fill("");
    const standing = (...of: readonly string[]) => of.filter((text) => heldIn(s, text).length > 0);
    const above = [linesAboveMark(w.organisations, bureau)];
    /** The mark of the lines above the body moved, and never to one it was before. */
    const moved = (label: string) => {
      const mark = linesAboveMark(w.organisations, bureau);
      assert.ok(!above.includes(mark), label);
      above.push(mark);
    };
    const removed = async (of: string) =>
      (await looked(w, linesRemovedOf, { entity: of, after: null, limit: 9 }, w.ctx.admin)).items.map((x) => x.ground);
    await wrote(w, setSector, { entity: bureau, sector: "company", basis: onPage(stays, 2) });

    // Read, and the file gives way on a confidence that a hold stops: hidden before any run.
    const old = await reads("First Clerk");
    moved("a line was recorded");
    assert.deepEqual(await shown(), [pat, 1, "nonprofit", "First Clerk, proposed"]);
    assert.deepEqual(await notes(w.ctx.ann), UNTOLD);
    await expungeDocument(w, confidence, { ground: "confidential" });
    await expungeDocument(w, court, { ground: "court_order", order: "Order 14" });
    await expungeDocument(w, another, { ground: "confidential" });
    w.clock.advance(DAY);
    await w.givesWay(letter, confidence);
    assert.deepEqual(await shown(), HIDDEN);
    // Whoever could not see the document removed is told of nothing that stands on a person or an organisation.
    const [day1, day2] = ["2026-12-22", "2026-12-23"];
    assert.deepEqual(await notes(w.ctx.ann), Array(8).fill(day1));
    assert.deepEqual(await notes(w.ctx.bo), [...Array(7).fill(""), day1]);
    const walked = (ctx: CallContext) =>
      relationshipsRemoved(w.reader, ctx, ORGANISATIONS_PACKAGE.name, { node: bureau as Id<string>, kinds: null });
    assert.deepEqual([walked(w.ctx.ann).length, walked(w.ctx.bo).length], [1, 0]);
    refusedWith(await act(w, readLine, { line: old }), "line_unknown");
    assert.deepEqual(lineSeenBy(w.organisations, old as never)?.purged, true);
    moved("the file gave way");
    held.add(letter);
    const mark = linesMark(w.organisations);
    await fireOnce(w);
    assert.notEqual(linesMark(w.organisations), mark);
    assert.deepEqual(standing("First Clerk", "First Clerk, proposed").length, 2, "a hold keeps the rows");

    // The same is read in the copy, in the very millisecond in which the file gave way.
    await reads("First Clerk");
    assert.deepEqual(await shown(), [pat, 1, "nonprofit", "First Clerk, proposed"]);
    moved("a line was read in the copy");
    // A list read again keeps its note; who held the office, and the sector, are told by what was read since.
    const since = (day: string) => [day, day, day, day, day, "", "", day];
    assert.deepEqual(await notes(w.ctx.ann), since(day1));

    // No hold stops a court's order: what was read in both files goes with the second, and nobody is told by which act.
    w.clock.advance(DAY);
    await w.givesWay(letter, court);
    assert.deepEqual(await shown(), HIDDEN);
    assert.deepEqual([await notes(w.ctx.ann), await notes(w.ctx.bo)], [Array(8).fill(day2), Array(8).fill(day2)]);
    moved("the copy gave way");
    // An act that waits meanwhile rests on the file that stands as it writes.
    const [title, wait] = ["Third Clerk", w.meanwhile];
    await fireOnce(w);
    assert.deepEqual([await notes(w.ctx.ann), await notes(w.ctx.bo)], [Array(8).fill(day2), Array(8).fill(day2)]);
    assert.equal(linesAboveMark(w.organisations, bureau), above.at(-1), "no mark tells that a hold let go");
    const [sector] = sectorRemovedFor(w.organisations, w.ctx.ann, bureau as EntityId);
    assert.equal(sector?.on, day2);
    const third = await reads(title);
    await fireOnce(w);
    assert.deepEqual([await notes(w.ctx.ann), await notes(w.ctx.bo)], [since(day2), since(day2)]);
    assert.deepEqual(standing("First Clerk", title), [title]);
    assert.deepEqual(await shown(), [pat, 1, "nonprofit", `${title}, proposed`]);
    moved("the old lines went, and one was read in the copy");
    assert.equal(lineSeenBy(w.organisations, old as never), null, "nothing is kept of a line that went");
    assert.deepEqual([await removed(pat), await removed(bureau)], [[], []]);
    const feed = () => linesExpungedUnderHold(w.organisations, null, 50).expunged.map((one) => one.ground);
    assert.deepEqual(feed(), Array(8).fill("court_order"), "of each line, and once of each file");

    // It gives way once more, a member being about to cite it, and is expunged before the hold lets go of what was old.
    wait.then = async () => {
      held.clear();
      await w.givesWay(letter, another);
      held.add(letter);
    };
    const last = await line(w, pat, office, { ...from(3), title: "Last Clerk" });
    assert.deepEqual((await shown()).slice(0, 2), [pat, 1]);
    refusedWith(await act(w, readLine, { line: third }), "line_unknown");
    await fireOnce(w);
    assert.deepEqual(standing(title), [title]);
    await expungeDocument(w, letter, { ground: "unlawful_to_hold" });
    assert.deepEqual(await shown(), HIDDEN);
    assert.deepEqual(lineSeenBy(w.organisations, last as never)?.purged, true);
    const ends = async () => [await notes(w.ctx.ann), await notes(w.ctx.bo)];
    const end = await ends();
    const all = Array(8).fill(`gone ${day2}`);
    assert.deepEqual(end, [all, all]);
    await fireOnce(w);
    assert.deepEqual(standing(title, "Last Clerk"), []);
    assert.deepEqual(await ends(), end);
    assert.deepEqual(await removed(pat), ["unlawful_to_hold"], "of the line that was read in the file as it stood");
    assert.deepEqual(await removed(bureau), []);
    moved("the last lines went");
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a line went with a limited document purged before it was taken is told to nobody, in a copy put back too":
    async (s) => {
      const w = await world(s);
      const limited = document(w, true);
      const { pat } = await post(w, { basis: { passage: onPage(limited) } });
      await expungeDocument(w, limited, { ground: "confidential" });
      value(await purge(w.database, TEAM, { form: "bundle", bundle: limited as never }));
      await fireOnce(w);
      const told = async (now: World) =>
        (await looked(now, linesRemovedOf, { entity: pat, after: null, limit: 9 }, now.ctx.bo)).items.length;
      assert.equal(await told(w), 0);
      const copy = takeCopy(kernelStore, s, w.database, pkg("slice-export"));
      await s.storage.deleteAll();
      const again = await world(s);
      putBack(kernelStore, again.database, pkg("slice-export"), copy);
      assert.equal(await told(again), 0);
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a copy taken between the purge and the run tells nobody that the line went, and of one read in a document still held it does":
    async (s) => {
      const w = await world(s);
      const [limited, open] = [document(w, true), document(w)];
      const [{ pat }, { pat: kim }] = [
        await post(w, { basis: { passage: onPage(limited) } }),
        await post(w, { basis: { passage: onPage(open) } }),
      ];
      await expungeDocument(w, limited, { ground: "confidential" });
      value(await purge(w.database, TEAM, { form: "bundle", bundle: limited as never }));
      const copy = takeCopy(kernelStore, s, w.database, pkg("slice-export"));
      await s.storage.deleteAll();
      const again = await world(s);
      putBack(kernelStore, again.database, pkg("slice-export"), copy);
      rebuilt(organisationsRebuild(again.organisations));
      await fireOnce(again);
      const told = async (of: string) =>
        (await looked(again, linesRemovedOf, { entity: of, after: null, limit: 9 }, again.ctx.bo)).items.length;
      assert.equal(await told(pat), 0);
      await expungeDocument(again, open, { ground: "confidential" });
      await fireOnce(again);
      assert.equal(await told(kim), 1);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "a line bounded by an event that its own letter stated is told of though the event goes with it": async (s) => {
    const w = await world(s);
    const [letter, gone] = [document(w), document(w)];
    const fact = await dated(w, letter, "2024-01-01");
    const { id } = await wrote(w, holdEvent, {
      ...{ kind: "appointment", status: "scheduled", where: null, concerns: [], within: null },
      attestation: { datedFact: fact.id, passage: onPage(letter) },
    });
    const { pat, office } = await post(w, {
      basis: { passage: onPage(letter) },
      valid: { valid: { from: { event: id, edge: "start" }, to: null, precision: "day", zone: ZONE } },
    });
    const told = async () => {
      const lines = { kinds: null, direction: "both", withdrawn: false, after: null, limit: 9 };
      const of = await looked(w, linesOf, { entity: pat, ...lines });
      const { removed } = await looked<unknown, HolderAt, string>(w, holderAt, { office, at: "2024-06-01" });
      return [of.items.length, of.removed.length, removed.length];
    };
    assert.deepEqual(await told(), [1, 0, 0]);
    await expungeDocument(w, gone, { ground: "unlawful_to_hold" });
    w.clock.advance(86_400_000);
    await w.givesWay(letter, gone);
    // As time lets go of what it read in the file.
    for (const { name } of s.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%substrate_time%event%'")
      .toArray())
      s.storage.sql.exec(`DELETE FROM "${name}"`);
    refusedWith(await act(w, readEvent, { event: id }), "event_unknown");
    assert.deepEqual(await told(), [0, 1, 1]);
    await fireOnce(w);
    assert.deepEqual(await told(), [0, 1, 1]);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "a line that stands, bounded by an event that a letter alone stated, is told of once the event goes with the letter's file":
    async (s) => {
      const w = await world(s);
      const [letter, gone] = [document(w), document(w)];
      const fact = await dated(w, letter, "2024-01-01");
      const { id } = await wrote(w, holdEvent, {
        ...{ kind: "appointment", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { datedFact: fact.id, passage: onPage(letter) },
      });
      const { pat, office } = await post(w, {
        basis: { passage: onPage(document(w)) },
        valid: { valid: { from: { event: id, edge: "start" }, to: null, precision: "day", zone: ZONE } },
      });
      const told = async () => {
        const lines = { kinds: null, direction: "both", withdrawn: false, after: null, limit: 9 };
        const of = await looked(w, linesOf, { entity: pat, ...lines });
        const { holder, removed } = await looked<unknown, HolderAt, string>(w, holderAt, { office, at: "2024-06-01" });
        return [of.items.length, of.removed, holder, removed];
      };
      const [, , none] = await told();
      assert.deepEqual(await told(), [1, [], none, []]);
      await expungeDocument(w, gone, { ground: "unlawful_to_hold" });
      w.clock.advance(86_400_000);
      await w.givesWay(letter, gone);
      refusedWith(await act(w, readEvent, { event: id }), "event_unknown");
      const [, went] = await told();
      assert.deepEqual(
        (went as readonly { readonly document: string }[]).map((one) => one.document),
        [letter],
      );
      assert.deepEqual(await told(), [0, went, null, went]);
      await fireOnce(w);
      assert.deepEqual(await told(), [0, went, null, went]);
      await expungeDocument(w, letter, { ground: "unlawful_to_hold" });
      const whole = [{ went: "document", document: letter, on: "2026-12-22" }];
      assert.deepEqual(await told(), [0, whole, null, whole]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "who holds an office is told by a line recorded after one went with a letter's file, though the letter itself goes later":
    async (s) => {
      const w = await world(s);
      const [letter, gone] = [document(w), document(w)];
      const { pat, office } = await post(w, { basis: { passage: onPage(letter) } });
      const told = async () => {
        const lines = { kinds: null, direction: "both", withdrawn: false, after: null, limit: 9 };
        const of = await looked(w, linesOf, { entity: pat, ...lines });
        const { holder, removed } = await looked<unknown, HolderAt, string>(w, holderAt, { office, at: "2024-06-01" });
        return [of.removed.map((one) => one.went), holder, removed.map((one) => one.went)];
      };
      await expungeDocument(w, gone, { ground: "unlawful_to_hold" });
      w.clock.advance(86_400_000);
      await w.givesWay(letter, gone);
      assert.deepEqual(await told(), [["passage"], null, ["passage"]]);
      w.clock.advance(1000);
      await line(w, pat, office, { basis: { passage: onPage(document(w)) } });
      assert.deepEqual(await told(), [["passage"], pat, []]);
      w.clock.advance(86_400_000);
      await expungeDocument(w, letter, { ground: "unlawful_to_hold" });
      assert.deepEqual(await told(), [["document"], pat, []]);
      await fireOnce(w);
      assert.deepEqual(await told(), [["document"], pat, []]);
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a purge of a line's document brings back no mark of the lines above a body": async (s) => {
    const w = await world(s);
    const [bureau, council] = [await entity(w, "body", "Harbor Bureau"), await entity(w, "body", "Council")];
    const doc = document(w);
    const none = linesAboveMark(w.organisations, bureau);
    await line(w, bureau, council, { kind: "part_of", capacity: null, basis: { passage: onPage(doc) } });
    assert.notEqual(linesAboveMark(w.organisations, bureau), none);
    value(await purge(w.database, TEAM, { form: "bundle", bundle: doc as never }));
    assert.notEqual(linesAboveMark(w.organisations, bureau), none);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "while any hold stands, or it cannot be told, no line is expunged as confidential, and under an order it is": async (
    s,
  ) => {
    const standing = { now: true as boolean | null };
    const w = await world(s, { holds: async () => standing.now });
    const { id } = await post(w);
    const confidential = { item: { line: id }, ground: { ground: "confidential" } } as const;
    refusedWith(await act(w, expunge, confidential), "hold_in_place");
    standing.now = null;
    refusedWith(await act(w, expunge, confidential), "hold_unknown");
    standing.now = true;
    await wrote(w, expunge, { item: { line: id }, ground: { ground: "court_order", order: "Order 14" } });
    refusedWith(await act(w, readLine, { line: id }), "line_unknown");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "what a line was seen by is told alike once it is expunged, a purge since too, and of a declared tie nothing": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const event = await hiddenEvent(w, "appointment", "2020-01-01");
    const valid = { valid: { from: { event: event.id, edge: "start" }, to: null, precision: "day" } };
    const { office, id } = await post(w, { basis: { passage: onPage(doc) }, valid });
    const { line: tie } = await wrote(w, declareTie, {
      entity: office,
      kind: "holds",
      capacity: "employee",
      note: "I worked there.",
      attribution: "team",
    });
    const of = (one: string) => lineSeenBy(w.organisations, one as never);
    const seenBy = { documents: [doc], events: [event.id] };
    const at = new Date(w.clock.now()).toISOString();
    assert.deepEqual([of(id), of(tie), of("LIN-none")], [{ held: true, purged: false, ...seenBy, at }, null, null]);
    for (const one of [id, tie])
      await wrote(w, expunge, { item: { line: one }, ground: { ground: "unlawful_to_hold" } });
    assert.deepEqual([of(id), of(tie)], [{ held: false, purged: false, ...seenBy, at: null }, null]);
    value(await purge(w.database, TEAM, { form: "bundle", bundle: doc as never }));
    assert.deepEqual(of(id), { held: false, purged: true, documents: [], events: [event.id], at: null });
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "that a line was removed is told of the entity it led from, to whoever might see it, a page at a time, and of a tie never":
    async (s) => {
      const w = await world(s);
      const { pat, office, id: first } = await post(w);
      const under = async (doc: string) => line(w, pat, office, { basis: { passage: onPage(doc) } });
      const [limited, open] = [document(w, true), document(w)];
      const event = await hiddenEvent(w, "appointment", "2020-01-01");
      const valid = { valid: { from: { event: event.id, edge: "start" }, to: null, precision: "day" } };
      const lines = [first, await under(limited), await line(w, pat, office, { valid }), await under(open)];
      await wrote(w, withdrawLine, { line: first, reason: "Misread." });
      const tie = { entity: pat, kind: "associate_of", capacity: null, note: "A friend.", attribution: "team" };
      lines.push((await wrote(w, declareTie, tie)).line);
      const grounds = [
        { ground: "court_order", order: "Order 14" },
        { ground: "unlawful_to_hold" },
        { ground: "confidential" },
        { ground: "lawful_demand", demandKind: "records_subpoena", demand: "No. 5" },
        { ground: "unlawful_to_hold" },
      ];
      for (const [i, one] of lines.entries()) {
        w.clock.advance(1000);
        await wrote(w, expunge, { item: { line: one }, ground: grounds[i] });
      }
      const page = (entity: string, after: string | null, limit: number, ctx = w.ctx.ann) =>
        looked<unknown, Page<RemovedForGood>, string>(w, linesRemovedOf, { entity, after, limit }, ctx);
      const told = async (ctx = w.ctx.ann) =>
        (await page(pat, null, 10, ctx)).items.map(({ ground, named }) => [ground, named]);
      const [demand, confidential, unlawful, order] = [
        ["lawful_demand", "records_subpoena"],
        ["confidential", null],
        ["unlawful_to_hold", null],
        ["court_order", "Order 14"],
      ];
      assert.deepEqual(await told(), [demand, confidential, unlawful, order]);
      assert.deepEqual(await told(w.ctx.bo), [demand, order], "none that Bo might not have seen");
      const begun = await page(pat, null, 1);
      assert.deepEqual(Object.keys(begun.items[0] ?? {}).sort(), ["at", "by", "ground", "named", "what"]);
      const rest = await page(pat, begun.next, 3);
      assert.deepEqual(
        [rest.items.map(({ ground }) => ground), rest.next],
        [["confidential", "unlawful_to_hold", "court_order"], null],
      );
      const hidden = (await page(pat, begun.next, 1)).next;
      refusedWith(
        await act(w, linesRemovedOf, { entity: pat, after: hidden, limit: 1 }, w.ctx.bo),
        "position_malformed",
        "one that Bo is not told of",
      );
      assert.deepEqual(await page(office, null, 10), { items: [], next: null }, "where the lines led, nothing is told");
      value(await purge(w.database, TEAM, { form: "bundle", bundle: open as never }));
      assert.deepEqual(await told(w.ctx.admin), [confidential, unlawful, order], "seen by one purged since");
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an expunging that went on under a hold, or while none could be asked, is told once and in order, a tie's as any":
    async (s) => {
      const standing = { now: false as boolean | null };
      const w = await world(s, { holds: async () => standing.now });
      const { pat, office, id } = await post(w);
      const lines = [id, await line(w, pat, office), await line(w, pat, office)];
      await wrote(w, withdrawLine, { line: id, reason: "Misread." });
      const mine = { entity: office, kind: "holds", capacity: "employee", note: "Mine.", attribution: "team" };
      lines.push((await wrote(w, declareTie, mine)).line);
      for (const [i, now] of [true, false, null, true].entries()) {
        standing.now = now;
        await wrote(w, expunge, { item: { line: lines[i] }, ground: { ground: "unlawful_to_hold" } });
      }
      const all = linesExpungedUnderHold(w.organisations, null, 1000);
      assert.deepEqual(
        all.expunged.map(({ ground, by, hold }) => [ground, by, hold]),
        ["in_place", "unknown", "in_place"].map((hold) => ["unlawful_to_hold", "ann", hold]),
      );
      const paged = [];
      for (let after = linesExpungedUnderHold(w.organisations, null, 1); after.expunged.length > 0; ) {
        paged.push(...after.expunged);
        after = linesExpungedUnderHold(w.organisations, after.next, 1);
      }
      assert.deepEqual(paged, all.expunged);
      assert.deepEqual(linesExpungedUnderHold(w.organisations, all.next, 5), { expunged: [], next: all.next });
    },
});
