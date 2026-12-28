// Sight across the core: what a norm answers of passages and events the call may not see, a restricted successor, the
// hub size of the neighbours read, the events a fact names, a reading-room text's portions, forces and days checked,
// and a portion's existence; each answered as if what the call may not see were not held.
import assert from "node:assert/strict";
import { type NeighboursCursor, neighbours } from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, readFile } from "@civicsmith/kernel-record";
import { append, bindPackage, declareTable, openStore, parseStoreName, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  holdPortion,
  inForce,
  inForceAt,
  keptTexts,
  type LayerHold,
  NORMS_PACKAGE,
  type Norm,
  normChangesSeen,
  normsChangedAfter,
  normsExpungedUnderHold,
  normsIn,
  portionOf,
  recordForce,
  recordKnownThrough,
  relationsOf,
  roleKinds,
  versionInForce,
  withdrawFact,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import { NORM, TABLES } from "../../src/tables.ts";
import {
  act,
  actor,
  attestedEvent,
  attestedToo,
  captured,
  declaration,
  expunged,
  hiddenEvent,
  norm,
  on,
  PROJECT_A,
  page,
  portion,
  readOf,
  refusedWith,
  released,
  testClock,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const at = (w: World, n: Norm, date: string, ctx = w.ctx.ann, path: string | null = null) =>
  value(inForce(w.norms, ctx, { norm: n.id, path: path as never, date }));

const firstText = (n: Norm) => (n.held.state === "text" ? n.held.text[0] : undefined) as never;

async function relate(
  w: World,
  hold: LayerHold,
  role: string,
  from: Norm,
  to: Norm,
  over: Record<string, unknown> = {},
) {
  const kinds = roleKinds(w.norms) as Record<string, string>;
  return value(
    await writeRelation(hold, w.ctx.ann, {
      kind: (kinds[role] ?? role) as never,
      from: { norm: from.id, path: null },
      to: { norm: to.id, path: null },
      cites: firstText(from),
      effective: null,
      detail: null,
      reason: "The text says so.",
      proposal: null,
      ...over,
    } as never),
  );
}

/** Whether a fact's id is held to the call, by `kernel/record`. */
const factHeld = (w: World, id: string, ctx = w.ctx.ann) => heldAndVisible(w.start.record, ctx, id as Id<string>).ok;

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a norm's citing passage, copy, period and basis in a document the viewer may not see are answered as not held":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const cited = await released(w, [], {
        citation: "Harbour notice 40",
        held: { state: "cited", citedBy: whole(hidden) },
        copy: {
          declared: "codifier",
          saysOfItself: [page(hidden, 1), page(doc, 1)],
          currentThrough: { date: "2025-01-01", cites: page(hidden, 3) },
        },
        period: { start: on("2020-01-01", page(hidden, 2)), end: UNSTATED },
        basis: { enactment: page(hidden, 0) },
      });
      assert.deepEqual(cited.held, { state: "cited", citedBy: whole(hidden) });
      const read = await readOf(w, cited.id, w.ctx.bo);
      assert.deepEqual(read.norm.held, { state: "cited", citedBy: null });
      assert.deepEqual(read.norm.copy, { declared: "codifier", saysOfItself: [page(doc, 1)], currentThrough: null });
      const untold = { ...UNSTATED, removed: [] };
      assert.deepEqual(read.norm.period, { start: untold, end: untold });
      assert.equal(read.norm.basis, null);
      assert.ok(!JSON.stringify(read).includes(hidden));
      const n = await released(w, whole(doc), {
        citation: "Harbour notice 41",
        period: { start: on("2020-01-01", page(hidden, 0)), end: on("2030-12-31", page(doc, 0)) },
      });
      assert.equal(at(w, n, "2025-06-01").answer, "in_force");
      assert.deepEqual(at(w, n, "2025-06-01", w.ctx.bo).reason, { boundNotStated: "start" });
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:w039b7 — A norm is superseded by at most one norm
  "a restricted successor is neither counted nor answered to a viewer who may not see it; a second successor is refused":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const entry = await wrote(
        w,
        declareNorm,
        declaration([], { kind: "policy", citation: "HSO 9/21", held: { state: "cited", citedBy: whole(doc) } }),
      );
      const before = at(w, entry, "2025-01-01", w.ctx.bo);
      assert.deepEqual(before.reason, { textNotHeld: "cited" });
      await norm(w, { kind: "policy", citation: "HSO 9/21", supersedes: entry.id, restrictedTo: [PROJECT_A] }, hidden);
      assert.deepEqual(at(w, entry, "2025-01-01", w.ctx.bo), before);
      assert.deepEqual(at(w, entry, "2025-01-01").reason, { boundNotStated: "start" });
      assert.equal((await readOf(w, entry.id, w.ctx.bo)).norm.supersededBy, null);
      refusedWith(
        await act(
          w,
          declareNorm,
          declaration(whole(doc), { kind: "policy", citation: "HSO 9/21", supersedes: entry.id }),
          w.ctx.bo,
        ),
        "supersession_refused",
      );
    },

  // canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
  "the neighbours read counts a hub's size only over the relations the viewer may see": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const decision = await norm(w, { kind: "agency", citation: "MHC Decision 21-01" });
    for (const n of [1, 2, 3]) {
      const policy = await norm(w, { kind: "policy", citation: `HSO ${n}/22`, restrictedTo: [PROJECT_A] }, hidden);
      await relate(w, w.layers.judgments, "court_interprets", decision, policy);
    }
    const ask = { node: decision.id as Id<string>, kinds: null, at: null, after: null, limit: 10 };
    assert.deepEqual(value(neighbours(w.reader, w.ctx.bo, NORMS_PACKAGE.name, ask)), {
      items: [],
      next: null,
      hub: null,
    });
    assert.deepEqual(value(neighbours(w.reader, w.ctx.ann, NORMS_PACKAGE.name, ask)).hub, { setSize: 3 });
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the pages of a norm's relations tell nothing of a hidden one between them, and refuse its id as one never made":
    async (s) => {
      const w = await world(s);
      const secret = captured(w, { restrictedTo: [PROJECT_A] });
      const law = await norm(w, { kind: "statute", citation: "Harbour Act s. 4" });
      const open: string[] = [];
      const hidden: string[] = [];
      const implement = async (policy: Norm) => (await relate(w, w.layers.policies, "implements", policy, law)).id;
      for (const n of [1, 2, 3]) {
        open.push(await implement(await norm(w, { kind: "policy", citation: `HSO ${n}/21` })));
        const over = { kind: "policy", citation: `HSO ${n}/22`, restrictedTo: [PROJECT_A] };
        hidden.push(await implement(await norm(w, over, secret)));
      }
      const never = "NRF-2026-aaaaaaaaaaaaaaaa";
      const near = (after: string | null, limit = 1, ctx = w.ctx.bo) =>
        neighbours(w.reader, ctx, NORMS_PACKAGE.name, {
          node: law.id as Id<string>,
          kinds: null,
          at: null,
          after: after as NeighboursCursor | null,
          limit,
        });
      const listed = (after: string | null, limit = 1, ctx = w.ctx.bo) =>
        act(w, relationsOf, { norm: law.id, set: "referential", side: "both", withdrawn: false, after, limit }, ctx);
      type Listing = { readonly items: readonly { readonly id: string }[]; readonly next: string | null };
      type Read = (after: string | null, limit?: number, ctx?: typeof w.ctx.bo) => Promise<Outcome<Listing, string>>;
      const reads: readonly (readonly [string, Read])[] = [
        ["neighbours", async (...asked) => near(...asked)],
        ["relationsOf", listed],
      ];
      for (const [name, read] of reads) {
        const pages: unknown[] = [];
        for (let after: string | null = null, n = 0; n === 0 || after !== null; n += 1) {
          const page: Listing = value(await read(after));
          pages.push([page.items.map((one) => one.id), page.next]);
          after = page.next;
        }
        const [a, b, c] = open;
        assert.deepEqual(pages, [
          [[a], a],
          [[b], b],
          [[c], null],
        ]);
        for (const id of [...hidden, never, "1", "nowhere"])
          refusedWith(await read(id), "position_malformed", `${name} ${id}`);
        const rest = value(await read(hidden[0] ?? null, 10, w.ctx.ann));
        assert.deepEqual(
          rest.items.map((one) => one.id),
          [open[1], hidden[1], open[2], hidden[2]],
        );
      }
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a fact resting on an event the viewer may not see is not held to them, read or withdrawn by them": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const secret = await hiddenEvent(w, "2026-03-01");
    const old = await norm(
      w,
      { citation: "Harbour notice 30", period: { start: on("2020-01-01", page(doc, 0)), end: UNSTATED } },
      doc,
    );
    const amending = await norm(w, { citation: "Harbour notice 31" });
    const amendment = await relate(w, w.layers.law, "amends", amending, old, { effective: { event: secret.id } });
    assert.ok(!factHeld(w, amendment.id, w.ctx.bo));
    const relations = value(
      await act(
        w,
        relationsOf,
        { norm: old.id, set: "temporal", side: "to", withdrawn: true, after: null, limit: 10 },
        w.ctx.bo,
      ),
    );
    assert.deepEqual(relations.items, []);
    assert.equal(at(w, old, "2026-06-01").answer, "not_in_force");
    assert.deepEqual(at(w, old, "2026-06-01", w.ctx.bo).reason, { boundNotStated: "end" });
    refusedWith(await act(w, withdrawFact, { fact: amendment.id, reason: "Wrong." }, w.ctx.bo), "fact_unknown");

    const bounded = await norm(
      w,
      {
        citation: "Harbour notice 32",
        period: { start: on("2020-01-01", page(doc, 0)), end: { stated: true, event: secret.id } },
      },
      doc,
    );
    const read = (await readOf(w, bounded.id, w.ctx.bo)).norm;
    assert.deepEqual(read.period.end, { ...UNSTATED, removed: [] });
    assert.deepEqual(at(w, bounded, "2025-01-01", w.ctx.bo).reason, { boundNotStated: "end" });
    assert.ok(!JSON.stringify(read).includes(secret.id));

    const target = await norm(
      w,
      {
        citation: "Harbour notice 33",
        period: { start: on("2020-01-01", page(doc, 0)), end: on("2040-12-31", page(doc, 0)) },
      },
      doc,
    );
    await portion(w, target, "2");
    const policy = await norm(
      w,
      {
        kind: "policy",
        citation: "HSO 4/21",
        period: { start: on("2020-01-01", page(doc, 0)), end: on("2040-12-31", page(doc, 0)) },
      },
      doc,
    );
    await portion(w, policy, "1");
    const override = value(
      await writeOverride(w.layers.policies, w.ctx.ann, {
        by: { norm: policy.id, path: "1" as never },
        target: { norm: target.id, path: "2" as never },
        until: { event: secret.id },
        cites: whole(doc),
        reason: "Displaced until the closed session.",
      }),
    );
    assert.ok(!factHeld(w, override.id, w.ctx.bo));
    assert.equal(at(w, target, "2025-01-01", w.ctx.ann, "2").answer, "overridden");
    assert.equal(at(w, target, "2025-01-01", w.ctx.bo, "2").answer, "in_force");
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a reading-room text's portions and forces, and a day checked against it, are answered to no caller that is not a member":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const detail = { access: "reading_room" };
      const period = { start: on("2020-01-01", page(doc, 0)), end: UNSTATED };
      const room = await norm(w, { kind: "standard", citation: "MHS 101", detail, period }, doc);
      await portion(w, room, "1");
      const force = await wrote(w, recordForce, {
        norm: room.id,
        path: "1",
        force: "requires",
        cites: whole(doc),
        detail: null,
        reason: "It says shall.",
      });
      const checked = { norm: room.id, through: "2026-06-10", reason: "Read that day." };
      await wrote(w, recordKnownThrough, { ...checked, source: whole(doc) });
      const elsewhere = await wrote(w, recordKnownThrough, { ...checked, source: whole(captured(w)) });
      const lately = normsChangedAfter(w.norms, null, 500).changes.slice(-2);
      const told = (ctx: CallContext) =>
        normChangesSeen(
          w.norms,
          ctx,
          lately.map(({ position }) => position),
        );
      for (const ctx of [w.ctx.assistant, w.ctx.sessionless]) {
        const read = await readOf(w, room.id, ctx);
        assert.deepEqual([read.norm.held, read.portions, read.forces], [{ state: "text", text: [] }, [], []]);
        assert.deepEqual(read.knownThrough, [elsewhere]);
        const inForceThen = value(versionInForce(w.norms, ctx, { norm: room.id, date: "2026-06-10" }));
        assert.deepEqual([inForceThen.answer.answer, inForceThen.knownThrough], ["in_force", [elsewhere]]);
        refusedWith(portionOf(w.norms, ctx, room.id, "1" as never), "portion_unknown");
        refusedWith(
          await act(w, inForceAt, { norm: room.id, instrument: null, path: "1", date: "2025-01-01" }, ctx),
          "portion_unknown",
        );
        assert.ok(!factHeld(w, force.id, ctx));
        assert.deepEqual(told(ctx), ["withheld", "seen"]);
      }
      assert.deepEqual(told(w.ctx.ann), ["seen", "seen"]);
      const member = await readOf(w, room.id);
      assert.deepEqual([member.portions.length, member.forces.length, member.knownThrough.length], [1, 1, 2]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a portion whose passage the viewer may not see is unknown to every read and ask": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await released(w, [whole(doc), whole(hidden)], { citation: "Harbour notice 50" }, async (r) => {
      await portion(w, r, "1");
      await wrote(w, holdPortion, { norm: r.id, path: "2", passage: whole(hidden), requires: [] });
    });
    assert.equal(value(portionOf(w.norms, w.ctx.bo, n.id, "1" as never)).path, "1");
    refusedWith(portionOf(w.norms, w.ctx.bo, n.id, "2" as never), "portion_unknown");
    refusedWith(
      await act(w, inForceAt, { norm: n.id, instrument: null, path: "2", date: "2025-01-01" }, w.ctx.bo),
      "portion_unknown",
    );
    const ask = { kind: null, instrument: null, citation: "Harbour notice 50", at: null, after: null, limit: 10 };
    assert.equal(value(await act(w, normsIn, { ...ask, path: "2" }, w.ctx.bo)).items.length, 0);
    assert.equal(value(await act(w, normsIn, { ...ask, path: "2" })).items.length, 1);
    assert.equal(value(await act(w, normsIn, { ...ask, path: "1" }, w.ctx.bo)).items.length, 1);
  },

  // canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a place kept inside the team is opened by a correction that names it no more, and by nothing else that comes after":
    async (s) => {
      // Norms of the release before a member could say it, each later one in the place of an earlier.
      const before = value(
        declareTable({
          ...{ name: "norm", mode: "append-only", key: ["id"], purge: "clear", exportClass: "exported" },
          ...{ bundleColumn: null, migrations: NORM.migrations.slice(0, 3) },
        }),
      );
      const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
      const store = value(openStore(s.storage, value(parseStoreName("ellery-team")), testClock(), randomness));
      const tables = TABLES.map((one) => (one === NORM ? before : one));
      const own = value(bindPackage(store, { ...NORMS_PACKAGE, tables }));
      const doc = "DOC-2026-0001";
      const old = (id: string, at: number, supersedes: string | null, access = "reading_room") => ({
        ...{ id, kind: "standard", citation: "Harbour Code 9", issuer: "{}", source: "{}", held_state: "text" },
        ...{ held: JSON.stringify({ state: "text", text: [page(doc, at)] }), text_versions: "[null]", copy: "{}" },
        ...{ period: "{}", supersedes, declared_by: "bo", declared_at: "2026-01-01T00:00:00.000Z", reason: "Held." },
        ...{ restricted: 0, detail: JSON.stringify({ access }) },
      });
      const attribution = { producedBy: { component: NORMS_PACKAGE.name, version: "0.0.9" }, actor: actor("bo") };
      value(
        transact(own, attribution, (tx) => {
          value(append(tx, before, old("STD-2025-0001", 0, null)));
          value(append(tx, before, old("STD-2025-0002", 20, "STD-2025-0001")));
          value(append(tx, before, old("STD-2025-0003", 7, null)));
          return append(tx, before, old("STD-2025-0004", 7, "STD-2025-0003", "free"));
        }),
      );

      const w = await world(s);
      assert.equal(captured(w), doc);
      const other = captured(w);
      const entered = (
        text: readonly ReturnType<typeof page>[],
        after: Norm | null = null,
        corrects: boolean | null = null,
        access: string | null = "reading_room",
      ) =>
        norm(w, {
          ...{ kind: "standard", citation: "Harbour Code 9", held: { state: "text", text }, detail: { access } },
          ...{ supersedes: after?.id ?? null, corrects },
        });
      const part = (at: number, rect: readonly number[]) => {
        const { document, extent } = page(doc, at);
        return { document, extent: { ...extent, rect } } as unknown as ReturnType<typeof page>;
      };
      const isKept = (one: ReturnType<typeof page>) =>
        keptTexts(w.norms)?.(one.document)?.(one.extent as never) ?? false;
      const kept = (...pages: readonly number[]) => pages.map((at) => isKept(page(doc, at)));
      assert.deepEqual(kept(0, 20, 7), [true, true, true], "nobody was asked");

      const alone = await entered([page(doc, 1)]);
      assert.deepEqual(kept(1), [true], "nothing comes after it");
      await entered([page(doc, 1)], alone, true, "free");
      assert.deepEqual(kept(1), [false], "the correction holds it as a text that isn't kept");
      await entered([page(doc, 8)], await entered([page(doc, 8)]), false, "free");
      assert.deepEqual(kept(8), [true], "a later edition that isn't kept holds it");

      const followed = await entered([page(doc, 2)]);
      const edition = await entered([page(doc, 21)], followed, false);
      assert.deepEqual(kept(2, 21), [true, true], "a later edition follows");
      await entered([page(doc, 27)], edition, true);
      assert.deepEqual(kept(2, 21), [true, false], "that edition is corrected, which never named it");

      const same = await entered([page(doc, 10)], await entered([page(doc, 10)]), false);
      await entered([page(doc, 28)], same, true);
      assert.deepEqual(kept(10), [true], "that edition is corrected, which named the place again");
      await entered([page(doc, 11)], await entered([page(doc, 11), page(doc, 12)]), true, null);
      assert.deepEqual(kept(11, 12), [true, false], "nobody knows whether the correction's text is kept");

      const wrong = await entered([page(doc, 3)]);
      const right = await entered([page(doc, 22)], wrong, true);
      assert.deepEqual(kept(3, 22), [false, true], "a correction follows");
      const newer = await entered([page(doc, 23)], right, false);
      assert.deepEqual(kept(3, 22, 23), [false, true, true], "the correction is followed in its turn");
      const again = await entered([page(doc, 3)], newer, false);
      assert.deepEqual(kept(3), [true], "a later norm of the line holds it again");
      await entered([page(doc, 24)], again, true);
      assert.deepEqual(kept(3, 23), [false, true], "and that one is corrected");
      await entered([page(doc, 3)]);
      assert.deepEqual(kept(3), [true], "another norm keeps it");

      const page4 = await entered([page(doc, 4)]);
      await entered([part(4, [0, 600, 600, 800])], page4, true);
      const parts = [part(4, [0, 0, 600, 100]), part(4, [0, 700, 600, 750])];
      assert.deepEqual(parts.map(isKept), [false, true], "the correction holds a part of it");

      const [first, second] = [await entered([page(doc, 5)]), await entered([page(doc, 6)])];
      await entered([page(doc, 25), page(other, 1)], first, true);
      const purged = await entered([page(doc, 26)], second, true);
      assert.deepEqual(kept(5, 6), [false, false]);
      await expunged(w, other, { ground: "unlawful_to_hold" });
      await w.fireOnce();
      await w.purged(purged.id);
      assert.deepEqual(kept(5, 6), [true, true], "the correction no longer says all that it named");
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what norms read from an expunged document goes once no hold keeps it, and every reader is answered as before it went":
    async (s) => {
      const w = await world(s);
      const [doc, other] = [captured(w), captured(w)];
      const [gone, stays] = [page(doc, 6), page(other, 2)];
      w.passages.of = (document) => (document === doc ? null : true);
      const n = await norm(w, {
        ...{ kind: "policy", citation: "Harbour notice 9", held: { state: "text", text: [stays, gone] } },
        copy: { declared: "official", saysOfItself: [gone], currentThrough: { date: "2031-01-01", cites: gone } },
        period: { start: on("2031-01-02", gone), end: on("2032-01-01", stays) },
        basis: { enactment: gone },
        detail: { lone: gone, list: [gone, stays], own: "stays" },
      });
      const law = await norm(w, { citation: "Harbour law 1" });
      const held = (path: string, passage: object, requires: readonly object[]) =>
        wrote(w, holdPortion, { norm: n.id, path, passage, requires });
      await held("1", stays, [stays]);
      await held("2", stays, [gone]);
      const forced = async (detail: object) => {
        const given = { norm: n.id, path: "1", force: "mandatory", cites: stays, reason: "It says shall." };
        return wrote(w, recordForce, { ...given, detail } as never);
      };
      const first = await forced({ lone: gone });
      await wrote(w, withdrawFact, { fact: first.id, reason: "It was read too fast." });
      await forced({ lone: stays });
      const known = { norm: n.id, through: "2031-01-03", source: gone, reason: "Read that day." };
      await wrote(w, recordKnownThrough, known);
      const kind = roleKinds(w.norms).implements;
      if (kind === undefined) assert.fail("the role is claimed");
      const related = (cites: typeof gone, detail: object) =>
        writeRelation(w.layers.policies, w.ctx.ann, {
          ...{ kind, from: { norm: n.id, path: null }, to: { norm: law.id, path: null }, reason: "It says so." },
          ...{ cites, effective: { date: "2031-01-04" }, detail: detail as never, proposal: null },
        });
      for (const [cites, detail] of [
        [stays, { lone: gone }],
        [stays, { lone: stays }],
        [gone, {}],
      ] as const)
        value(await related(cites, detail));

      const standing = (text: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter(
            (name) =>
              !name.startsWith("_cf") &&
              JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(text),
          );
      const words = ["page 7", "2031-01-01", "2031-01-02", "2031-01-03"];
      const reads = async () => ({
        norm: await readOf(w, n.id),
        relations: value(
          await act(w, relationsOf, {
            ...{ norm: n.id, set: "referential", side: "both", withdrawn: true, after: null, limit: 10 },
          }),
        ),
        listed: value(
          await act(w, normsIn, {
            ...{ kind: null, instrument: null, path: null, citation: "Harbour", at: null, after: null, limit: 10 },
          }),
        ),
        inForce: value(inForce(w.norms, w.ctx.ann, { norm: n.id, path: null, date: "2031-06-01" })),
        file: readFile(w.intake.hold, w.ctx.ann, n.id as Id<string>, "norm.json").ok,
      });
      await expunged(w, doc, { ground: "confidential" });
      const before = await reads();
      assert.equal(before.norm.portions.length, 1);
      assert.equal(before.file, false);
      // canon:tnxf4b — The removal of cited material is never silent
      const told = [{ went: "document", document: doc, on: "2026-12-21" }];
      const { removed, period } = before.norm.norm;
      assert.deepEqual([removed, period.start, before.inForce.removed], [told, { stated: false, removed: told }, told]);

      w.holds.stands = true;
      await w.fireOnce();
      for (const text of words) assert.notDeepEqual(standing(text), [], text);
      w.holds.stands = false;
      w.clock.advance(86_400_000);
      await w.fireOnce();
      for (const text of words) assert.deepEqual(standing(text), [], text);
      assert.deepEqual(await reads(), before);
      refusedWith(portionOf(w.norms, w.ctx.ann, n.id, "2" as never), "portion_unknown", "never as requiring nothing");
      assert.deepEqual(normsExpungedUnderHold(w.norms, null, 10).expunged, []);

      w.holds.stands = true;
      await expunged(w, other, { ground: "unlawful_to_hold" });
      await w.fireOnce();
      assert.deepEqual(standing("page 3"), []);
      const under = normsExpungedUnderHold(w.norms, null, 100).expunged;
      assert.deepEqual(
        [...new Set(under.map(({ over, ground, by, hold }) => [over, ground, by, hold].join(" ")))].sort(),
        [` unlawful_to_hold ${w.ctx.ann.caller} in_place`, `${n.id} unlawful_to_hold ${w.ctx.ann.caller} in_place`],
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  // canon:tnxf4b — The removal of cited material is never silent
  "a change of a norm is told to whoever could see all that it was on, and what goes with an expunged document is told once":
    async (s) => {
      const w = await world(s);
      const [doc, hiddenDoc, gone] = [captured(w), captured(w), captured(w)];
      const law = await norm(w, { citation: "Harbour law 1" }, doc);
      // One document states both what amends the law and the day of the event by which it does.
      const own = { state: "text", text: [whole(gone)] };
      const amending = await norm(w, { kind: "policy", citation: "Harbour notice 9", held: own });
      const policy = await norm(
        w,
        { kind: "policy", citation: "Harbour notice 10", restrictedTo: [PROJECT_A] },
        hiddenDoc,
      );
      const event = await attestedEvent(w, gone);
      const from = normsChangedAfter(w.norms, null, 500).next;
      const kind = roleKinds(w.norms).implements;
      if (kind === undefined) assert.fail("the role is claimed");
      const related = async (by: string, cites: string, effective: object) =>
        value(
          await writeRelation(w.layers.policies, w.ctx.ann, {
            ...{ kind, from: { norm: by, path: null }, to: { norm: law.id, path: null }, reason: "It says so." },
            ...{ cites: whole(cites), effective, detail: null, proposal: null },
          } as never),
        );
      const open = await related(amending.id, gone, { event: event.id });
      const hidden = await related(policy.id, hiddenDoc, { date: "2026-02-01" });
      // Ann reads the day of a third by a paper that bo doesn't see. One that both see states the event later, and both go.
      const [secret, later, printed] = [captured(w, { restrictedTo: [PROJECT_A] }), captured(w), captured(w)];
      const words = { state: "text", text: [whole(printed)] };
      const third = await norm(w, { kind: "policy", citation: "Harbour notice 11", held: words });
      const met = await attestedEvent(w, secret);
      const dark = await related(third.id, printed, { event: met.id });
      await attestedToo(w, met.id, later);
      // The end of a fourth rests on the paper that bo doesn't see, and its start on one that he does.
      const fourth = await released(w, [whole(printed)], {
        citation: "Harbour notice 12",
        period: { start: on("2020-01-01", whole(later)), end: on("2030-12-31", whole(secret)) },
      });
      const known = { norm: law.id, through: "2026-01-01", source: whole(gone), reason: "Read that day." };
      const record = await wrote(w, recordKnownThrough, known);
      for (const document of [gone, secret, later]) await expunged(w, document, { ground: "unlawful_to_hold" });
      await w.fireOnce();
      const { changes, next } = normsChangedAfter(w.norms, from, 500);
      const subjectOf = (one: (typeof changes)[number]) => ("fact" in one ? one.fact : one.norm);
      assert.deepEqual(
        changes.map((one) => [subjectOf(one), one.did]),
        [
          [open.id, "recorded"],
          [hidden.id, "recorded"],
          [third.id, "declared"],
          [dark.id, "recorded"],
          [fourth.id, "declared"],
          [fourth.id, "released"],
          [record.id, "recorded"],
          [open.id, "withdrawn"],
          [record.id, "withdrawn"],
          [fourth.id, "expunged"],
          [fourth.id, "expunged"],
        ],
      );
      const lost = changes.slice(-2).map(({ expunged: by }) => by);
      assert.deepEqual(lost.toSorted(), [[secret], [later]].toSorted());
      const told = (ctx: CallContext) =>
        normChangesSeen(
          w.norms,
          ctx,
          changes.map(({ position }) => position),
        );
      assert.deepEqual(told(w.ctx.ann), Array(11).fill("seen"));
      assert.deepEqual(told(w.ctx.bo), [
        ...["seen", "withheld", "seen", "seen", "seen", "seen", "seen", "seen", "seen"],
        ...lost.map(([by]) => (by === later ? "seen" : "withheld")),
      ]);
      w.clock.advance(86_400_000);
      await w.fireOnce();
      assert.deepEqual(normsChangedAfter(w.norms, next, 500).changes, []);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "a document purged once it was expunged, and a norm purged before, keep nothing read from a document": async (s) => {
    const w = await world(s);
    const [doc, other] = [captured(w), captured(w)];
    const declared = { kind: "policy", reason: "The council passed it." };
    const cleared = await norm(w, { ...declared, held: { state: "text", text: [page(doc, 6)] } });
    const stated = page(other, 8);
    // Of a text kept inside the team, the place in the document that goes and the one that stays: read after, as before.
    const third = captured(w);
    await norm(w, {
      ...{ kind: "standard", citation: "Harbour code 9", detail: { access: "reading_room" } },
      held: { state: "text", text: [page(doc, 4), page(third, 4)] },
    });
    const keptOn = (document: Id<string>) =>
      [4, 5].map(
        (at) => keptTexts(w.norms)?.(document as never)?.(page(document as never, at).extent as never) ?? null,
      );
    assert.deepEqual(
      [keptOn(doc as never), keptOn(third as never)],
      [
        [true, false],
        [true, false],
      ],
    );
    const n = await norm(w, {
      ...{ ...declared, citation: "Harbour notice 9", held: { state: "text", text: [stated] } },
      detail: {
        cited: [
          { volume: "volume 88", by: stated },
          { volume: "volume 12", by: null },
        ],
      },
    });
    await w.purged(cleared.id);
    for (const one of [doc, other]) await expunged(w, one, { ground: "unlawful_to_hold" });
    await w.purged(other);
    await w.fireOnce();
    const tables = [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
      .map(({ name }) => String(name))
      .filter((name) => !name.startsWith("_cf"));
    const kept = JSON.stringify(tables.map((name) => [...s.storage.sql.exec(`SELECT * FROM "${name}"`)]));
    for (const text of ["page 7", "page 9", "volume 88"]) assert.ok(!kept.includes(text), text);
    assert.deepEqual((await readOf(w, n.id)).norm.detail, { cited: [{ volume: "volume 12", by: null }] });
    assert.deepEqual(
      [keptOn(doc as never), keptOn(third as never)],
      [
        [true, true],
        [true, false],
      ],
    );
  },
});
