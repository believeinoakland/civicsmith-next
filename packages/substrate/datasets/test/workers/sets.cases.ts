// Frozen sets, draws from them and from a table's rows, visits and the estimate over them, and how each is told to the
// package that computes; and frozen tables of the uses of powers.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { linkUse } from "@civicsmith/substrate-obligations";
import {
  addParticipant,
  attest,
  chooseGoverning,
  eventOf,
  holdEvent,
  mergeEvents,
  setStatus,
  splitEvent,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  countedOf,
  type DrawKey,
  drawsFrom,
  drawsHeld,
  drawWhole,
  freezeSet,
  freezeUses,
  readDraw,
  readTable,
  recordDraw,
  recordVisit,
  setWhole,
  spotCheck,
} from "../../contract.ts";
import {
  act,
  attested,
  captured,
  column,
  day,
  entity,
  event,
  heldUses,
  looked,
  PROJECT_A,
  refusedWith,
  table,
  value,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

/** Freezes the documents given as a set, as Ann. */
const frozen = (w: World, ids: readonly string[]) =>
  wrote(w, freezeSet, { query: "requests answered late", ids, focus: null });

/** Records a draw of n from the set with the seed, carrying a question. */
const drawn = (w: World, set: string, n: number, seed = "2025-04-01 lottery") =>
  wrote(w, recordDraw, { set, n, seed, question: "Was the request answered?", focus: null });

/** Records Ann's visit, her testimony a fresh document she wrote. */
const visit = (w: World, draw: string, item: string, finding: string, ctx = w.ctx.ann, author = "ann") =>
  act(
    w,
    recordVisit,
    { draw, item, testimony: captured(w, false, author), finding, exhibits: [], observedAt: day("2025-04-02") },
    ctx,
  );

export const Cases = casesObject({
  // canon:vja5dn — A count over the team's own record is a recipe over a frozen set, with its denominator
  "a frozen set holds the ids a query answered, the same ids again answering the set held, and is absent where one is hidden":
    async (s) => {
      const w = await world(s);
      const ids = [captured(w), captured(w), captured(w)];
      const set = await frozen(w, ids);
      assert.deepEqual([set.size, set.ids, set.key], [3, [...ids].sort(), sha256([...ids].sort().join("\n"))]);
      assert.deepEqual(await frozen(w, [...ids].reverse()), set);
      const told = {
        fingerprint: set.key,
        grade: { scale: "capture", letter: null },
        why: "no_capture",
        document: null,
      };
      assert.deepEqual(value(countedOf(w.datasets, w.ctx.bo, { set: set.key })), told);
      assert.deepEqual(value(setWhole(w.datasets, w.ctx.bo, set.key)), set);
      const hidden = captured(w, true);
      refusedWith(await act(w, freezeSet, { query: "q", ids: [...ids, hidden] }, w.ctx.bo), "ids_refused");
      refusedWith(await act(w, freezeSet, { query: "q", ids: [ids[0], ids[0]], focus: null }), "ids_refused");
      refusedWith(await act(w, freezeSet, { query: "q", ids: ["DOC-2026-9999"], focus: null }), "ids_refused");
      refusedWith(await act(w, freezeSet, { query: " ", ids, focus: null }), "text_malformed");
      refusedWith(await act(w, freezeSet, { query: "q", ids, focus: PROJECT_A }, w.ctx.bo), "focus_refused");
      refusedWith(await act(w, freezeSet, { query: "q", ids, focus: null }, w.ctx.sessionless), "not_a_member");
      refusedWith(
        await act(w, freezeSet, {
          query: "q",
          ids: Array.from({ length: 100_001 }, (_, i) => `DOC-${i}`),
          focus: null,
        }),
        "ids_over",
      );
      w.fakes.hypotheses.add(ids[1] as string);
      refusedWith(await act(w, freezeSet, { query: "q", ids, focus: null }), "hypothesis_cited");
      const untested = await world(s, { hypothesisTest: false });
      refusedWith(await act(untested, freezeSet, { query: "q", ids: [], focus: null }), "hypotheses_unreadable");
      w.fakes.hypotheses.clear();
      const withHidden = await frozen(w, [...ids, captured(w, true)]);
      refusedWith(countedOf(w.datasets, w.ctx.bo, { set: withHidden.key }), "set_unknown");
      refusedWith(setWhole(w.datasets, w.ctx.bo, withHidden.key), "set_unknown");
    },

  // canon:mwxrgv — A draw is made over a frozen set and reproduces exactly from its seed, the set's fingerprint and the items drawn
  // canon:k3jpex — A draw ranks every key on the SHA-256 of the seed and the key, takes the first n, and reads no clock
  // canon:rg0c19 — A draw may carry the question each drawn item is judged by
  "a draw over a frozen set reproduces from its seed, carries its question, and refuses a sample larger than the set":
    async (s) => {
      const w = await world(s);
      const ids = Array.from({ length: 6 }, () => captured(w));
      const set = await frozen(w, ids);
      const one = await drawn(w, set.key, 3);
      const again = await drawn(w, set.key, 3);
      assert.deepEqual(again, one);
      assert.deepEqual(
        [one.n, one.frameSize, one.sample.length, one.method, one.question],
        [3, 6, 3, "bio-draw/1", "Was the request answered?"],
      );
      const other = await drawn(w, set.key, 3, "another seed");
      assert.notEqual(other.key, one.key);
      refusedWith(
        await act(w, recordDraw, { set: set.key, n: 7, seed: "s", question: null, focus: null }),
        "draw_refused",
      );
      refusedWith(
        await act(w, recordDraw, { set: set.key, n: 2, seed: "", question: null, focus: null }),
        "draw_refused",
      );
      refusedWith(
        await act(w, recordDraw, { set: set.key, n: 2, seed: "s".repeat(401), question: null, focus: null }),
        "text_malformed",
      );
      refusedWith(
        await act(w, recordDraw, { set: sha256("x"), n: 2, seed: "s", question: null, focus: null }),
        "set_unknown",
      );
      refusedWith(
        await act(w, recordDraw, { set: set.key, n: 2, seed: "s", question: " ", focus: null }),
        "text_malformed",
      );
      refusedWith(
        await act(w, recordDraw, { set: set.key, n: 1.5, seed: "s", question: null, focus: null }),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, recordDraw, { set: set.key, n: 2, seed: "s", question: null, focus: PROJECT_A }, w.ctx.bo),
        "focus_refused",
      );
      refusedWith(
        await act(w, recordDraw, { set: set.key, n: 2, seed: "s", question: null, focus: null }, w.ctx.sessionless),
        "not_a_member",
      );
    },

  // canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
  // canon:ybe348 — A spot-check visit needs no photo
  "a visit is a member's own testimony about a drawn item, with or without a photo": async (s) => {
    const w = await world(s);
    const set = await frozen(
      w,
      Array.from({ length: 4 }, () => captured(w)),
    );
    const d = await drawn(w, set.key, 2);
    const item = d.sample[0] as string;
    const made = value(await visit(w, d.key, item, "yes")).written;
    assert.deepEqual([made.finding, made.exhibits, made.by], ["yes", [], "ann"]);
    const notDrawn = set.ids.find((id) => !d.sample.includes(id)) as string;
    refusedWith(await visit(w, d.key, notDrawn, "yes"), "item_not_drawn");
    refusedWith(await visit(w, d.key, item, "yes", w.ctx.ann, "bo"), "testimony_refused");
    refusedWith(await visit(w, d.key, item, "maybe"), "vocabulary_unknown");
    refusedWith(await visit(w, sha256("x"), item, "yes"), "set_unknown");
    refusedWith(await visit(w, d.key, item, "yes", w.ctx.sessionless), "not_a_member");
    const base = { draw: d.key, item, testimony: captured(w, false, "ann"), finding: "no", exhibits: [] };
    refusedWith(await act(w, recordVisit, { ...base, observedAt: { value: "soon" } }), "date_malformed");
    refusedWith(
      await act(w, recordVisit, { ...base, testimony: captured(w, true, "bo") }, w.ctx.bo),
      "document_unknown",
    );
    refusedWith(
      await act(
        w,
        recordVisit,
        { ...base, testimony: captured(w, false, "bo"), exhibits: [captured(w, true)], observedAt: null },
        w.ctx.bo,
      ),
      "document_unknown",
    );
    const row = await entity(w);
    refusedWith(await act(w, recordVisit, { ...base, exhibits: [row], observedAt: null }), "document_unknown");
    const photo = captured(w);
    const many = Array.from({ length: 501 }, (_, i) => `DOC-${i}`);
    for (const exhibits of [[photo, photo], many])
      refusedWith(await act(w, recordVisit, { ...base, exhibits, observedAt: null }), "arguments_malformed");
  },

  // canon:tzemsc — An estimate over visits states its assumption in words, takes testimony's grade, and is refused with no item judged
  // canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
  "an estimate, and a count over the visits, are graded as a visitor's account, never the account of who drew the sample":
    async (s) => {
      const w = await world(s);
      const set = await frozen(w, [captured(w), captured(w)]);
      const d = await drawn(w, set.key, 2);
      const counted = () => value(countedOf(w.datasets, w.ctx.ann, { draw: d.key }));
      const before = counted();
      assert.deepEqual(
        [before.grade, before.why],
        [{ scale: "capture", letter: null }, "no_capture"],
        "nobody has visited yet",
      );
      await visit(w, d.key, d.sample[0] as string, "could_not_tell", w.ctx.ada, "ada");
      await visit(w, d.key, d.sample[1] as string, "yes", w.ctx.bo, "bo");
      const { estimate } = await looked(w, spotCheck, { draw: d.key, confidence: "0.90" });
      assert.deepEqual(estimate.grade, { scale: "testimony", letter: "D", author: "bo" });
      const { fingerprint, grade, why } = counted();
      assert.deepEqual([grade, why], [{ scale: "testimony", letter: "D", author: "ada" }, "testimony"]);
      assert.notEqual(fingerprint, before.fingerprint);
      assert.deepEqual(value(drawWhole(w.datasets, w.ctx.ann, d.key)).standings, [
        { item: d.sample[0], standing: "could_not_tell" },
        { item: d.sample[1], standing: "yes" },
      ]);
    },

  // canon:5cz5s7 — A population estimate is answered only over a recorded draw, with its exact interval
  // canon:1ptkjv — Where visits to one item disagree, both are kept and shown in tension, and neither is picked
  // canon:5wzt0c — Items that could not be judged are counted apart by reason, never as no and never as zero
  // canon:tzemsc — An estimate over visits states its assumption in words, takes testimony's grade, and is refused with no item judged
  // canon:t6hk4d — The interval is exact for sampling without replacement, at 0.95 unless the terms state another, and the count is never rounded to a whole one
  // canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
  "the estimate over visits gives the judged share, its exact interval and what was counted apart": async (s) => {
    const w = await world(s);
    const set = await frozen(
      w,
      Array.from({ length: 20 }, () => captured(w)),
    );
    const d = await drawn(w, set.key, 5);
    refusedWith(await act(w, spotCheck, { draw: d.key, confidence: null }), "none_judged");
    const [a, b, c, e] = d.sample as [string, string, string, string, string];
    await visit(w, d.key, a, "yes");
    await visit(w, d.key, b, "no");
    await visit(w, d.key, c, "yes");
    await visit(w, d.key, c, "no", w.ctx.bo, "bo");
    await visit(w, d.key, e, "could_not_tell");
    const read = await looked(w, spotCheck, { draw: d.key, confidence: null });
    const est = read.estimate;
    assert.deepEqual(
      [est.setSize, est.drawn, est.judged, est.yes, est.share, est.estimated, est.assumption],
      [20, 5, 2, 1, "0.500000000000", "10.000000000000", "simple_random_draw"],
    );
    assert.deepEqual(est.apart, { couldNotTell: 1, disagree: 1, notVisited: 1 });
    assert.deepEqual(est.inTension, [c]);
    assert.equal(est.interval.confidence, "0.95");
    assert.equal(est.interval.low <= 10 && est.interval.high >= 10, true);
    assert.deepEqual(est.grade, { scale: "testimony", letter: "D", author: "ann" });
    assert.equal(read.visits.length, 5);
    const narrow = (await looked(w, spotCheck, { draw: d.key, confidence: "0.5" })).estimate.interval;
    assert.equal(narrow.high - narrow.low <= est.interval.high - est.interval.low, true);
    refusedWith(await act(w, spotCheck, { draw: d.key, confidence: "1.5" }), "arguments_malformed");
    // Of two judged no and one yes the share doesn't end, and the count is worked out before anything is rounded.
    await visit(w, d.key, d.sample.find((one) => ![a, b, c, e].includes(one)) as string, "no");
    const third = (await looked(w, spotCheck, { draw: d.key, confidence: null })).estimate;
    assert.deepEqual([third.share, third.estimated], ["0.333333333333", "6.666666666667"]);
    await act(w, recordVisit, {
      draw: d.key,
      item: a,
      testimony: captured(w, true, "ann"),
      finding: "yes",
      exhibits: [],
      observedAt: null,
    });
    refusedWith(await act(w, spotCheck, { draw: d.key, confidence: null }, w.ctx.bo), "set_unknown");
  },

  // canon:h1g4tx — Members spot-check a sample picked by a recorded random draw
  // canon:prp5rz — Draw
  // canon:mhz15q — A spot-check: freeze a set, draw with a recorded seed, visit, and estimate over the visits
  "a sample is drawn from a declared table's rows, each named by its table and its row, visited, read and estimated":
    async (s) => {
      const w = await world(s);
      const lines = Array.from({ length: 6 }, (_, i) => `R-${i}`);
      const t = value(await table(w, `report\r\n${lines.join("\r\n")}\r\n`, [column("report")])).written;
      const d = await drawn(w, t.key, 3);
      const rows = d.sample.map((name) => Number(name.slice(65)));
      assert.deepEqual([d.set, d.frameSize], [t.key, 6]);
      assert.deepEqual(
        d.sample,
        rows.map((row) => `${t.key}:${row}`),
      );
      const [first, second, third] = d.sample as [string, string, string];
      const made = value(await visit(w, d.key, second, "yes")).written;
      const { sample: _, ...without } = d;
      const thing = (n: 0 | 1 | 2, visits: readonly unknown[]) => ({
        item: d.sample[n],
        row: { row: rows[n], cells: [`R-${(rows[n] ?? 0) - 2}`] },
        visits,
      });
      const page = async (after: string | null) => looked(w, readDraw, { draw: d.key, after, limit: 2 });
      assert.deepEqual(await page(null), {
        draw: without,
        things: { items: [thing(0, []), thing(1, [made])], next: second },
      });
      assert.deepEqual((await page(second)).things, { items: [thing(2, [])], next: null });
      refusedWith(await act(w, readDraw, { draw: d.key, after: `${t.key}:99`, limit: 2 }), "position_malformed");
      refusedWith(await visit(w, d.key, `${t.key}:99`, "yes"), "item_not_drawn");
      const { estimate } = await looked(w, spotCheck, { draw: d.key, confidence: null });
      assert.deepEqual([estimate.setSize, estimate.judged, estimate.yes], [6, 1, 1]);
      assert.deepEqual(value(drawWhole(w.datasets, w.ctx.ann, d.key)).standings, [
        { item: first, standing: "not_visited" },
        { item: second, standing: "yes" },
        { item: third, standing: "not_visited" },
      ]);
    },

  // canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
  // canon:m3nb22 — A count is a disclosure
  "a draw one of whose visits is hidden is absent however it is reached, and drawn again is the caller's own": async (
    s,
  ) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const set = await frozen(w, [captured(w), captured(w)]);
    const asked = { set: set.key, n: 1, seed: "s", question: null, focus: null };
    const theirs = await wrote(w, recordDraw, asked);
    const other = await wrote(w, recordDraw, { ...asked, seed: "t" });
    assert.deepEqual(await wrote(w, recordDraw, asked, bo), theirs, "nothing of it is hidden yet");
    const hidden = captured(w, true, "ann");
    const seen = { draw: theirs.key, item: theirs.sample[0], finding: "yes", exhibits: [], observedAt: null };
    await wrote(w, recordVisit, { ...seen, testimony: hidden });
    const list = async (ctx = bo, after: DrawKey | null = null, limit = 10) => {
      const page = await looked(w, drawsFrom, { set: set.key, after, limit }, ctx);
      return [page.items.map((one) => one.key), page.next];
    };
    const held = async (ctx = bo, after: DrawKey | null = null, limit = 10) => {
      const page = await looked(w, drawsHeld, { after, limit }, ctx);
      return [page.items.map((one) => one.key), page.next];
    };
    const reached = async () => [
      await act(w, readDraw, { draw: theirs.key, after: null, limit: 1 }, bo),
      await act(w, spotCheck, { draw: theirs.key, confidence: null }, bo),
      await act(w, recordVisit, { ...seen, testimony: captured(w, false, "bo") }, bo),
      drawWhole(w.datasets, bo, theirs.key),
      countedOf(w.datasets, bo, { draw: theirs.key }),
    ];
    for (const one of await reached()) refusedWith(one as Parameters<typeof refusedWith>[0], "set_unknown");
    assert.deepEqual(await list(), [[other.key], null]);
    assert.deepEqual(await list(ann, null, 1), [[theirs.key], theirs.key]);
    assert.deepEqual(await list(ann, theirs.key, 1), [[other.key], null]);
    refusedWith(await act(w, drawsFrom, { set: set.key, after: theirs.key, limit: 1 }, bo), "position_malformed");
    refusedWith(await act(w, drawsFrom, { set: sha256("x"), after: null, limit: 1 }), "set_unknown");
    // All that are held are listed too, whatever each was drawn from, the last first, by the same sight.
    const apart = await wrote(w, recordDraw, { ...asked, set: (await frozen(w, [captured(w)])).key });
    assert.deepEqual(await held(), [[apart.key, other.key], null]);
    assert.deepEqual(await held(ann, null, 2), [[apart.key, other.key], other.key]);
    assert.deepEqual(await held(ann, other.key, 2), [[theirs.key], null]);
    refusedWith(await act(w, drawsHeld, { after: theirs.key, limit: 1 }, bo), "position_malformed");
    const own = await wrote(w, recordDraw, asked, bo);
    assert.notEqual(own.key, theirs.key);
    assert.deepEqual([own.sample, own.by], [theirs.sample, "bo"]);
    assert.deepEqual(await wrote(w, recordDraw, asked, bo), own);
    assert.deepEqual(await wrote(w, recordDraw, asked), theirs);
  },

  "a sample too long to be kept in one piece is held and read whole": async (s) => {
    const w = await world(s);
    const size = 20_000;
    const t = value(await table(w, `n\r\n${"1\r\n".repeat(size)}`, [column("n")])).written;
    const d = await wrote(w, recordDraw, { set: t.key, n: size, seed: "s", question: null, focus: null });
    assert.deepEqual([d.sample.length, new Set(d.sample).size], [size, size]);
  },

  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  "the same ids frozen again in other words or another focus are a freezing of their own, never another member's words":
    async (s) => {
      const w = await world(s);
      const ids = [captured(w), captured(w)];
      const ann = await wrote(w, freezeSet, { query: "the project's own question", ids, focus: PROJECT_A });
      const bo = await wrote(w, freezeSet, { query: "requests in March", ids, focus: null }, w.ctx.bo);
      assert.equal(bo.key, ann.key);
      assert.deepEqual([bo.query, bo.by, bo.focus], ["requests in March", "bo", null]);
      assert.deepEqual(await wrote(w, freezeSet, { query: "the project's own question", ids, focus: PROJECT_A }), ann);
    },

  // canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
  // canon:4x1he7 — Each row of a frozen table of acts takes its act's governing attestation's grade, and the table its weakest row's
  // canon:b0fwqj — A relationship column that is empty reads "none held", never "none"
  "a member freezes the held uses of powers into a table, one row per act, each graded by its governing attestation":
    async (s) => {
      const w = await world(s);
      const { clerk, events } = await heldUses(w, ["waiver", "discretion"]);
      const [waiver, discretion] = events;
      const uses = await wrote(w, freezeUses, {
        powers: null,
        classBy: null,
        office: clerk,
        from: null,
        to: null,
        focus: null,
      });
      assert.deepEqual(uses.table.header, [
        ...["event", "act", "provision", "covered", "decider", "subject", "subject_class", "relationship"],
        ...["date", "month", "year", "reason_said", "reason", "decision_said", "decision"],
      ]);
      assert.equal(uses.table.rows, 2);
      assert.deepEqual([uses.table.capture, uses.table.extent], [null, null], "it was read from no document");
      const cells = await looked(w, readTable, { table: uses.table.key, after: null, limit: 10 });
      assert.deepEqual(
        cells.rows.items.map((one) => one.cells[7]),
        ["none held", "none held"],
      );
      assert.deepEqual(uses.rowGrades, [
        { scale: "testimony", letter: "D", author: "ann" },
        { scale: "testimony", letter: "D", author: "ann" },
      ]);
      assert.deepEqual(uses.grade, { scale: "testimony", letter: "D", author: "ann" });
      const d = await wrote(w, recordDraw, { set: uses.table.key, n: 1, seed: "s", question: null, focus: null });
      assert.equal([waiver?.id, discretion?.id].includes(d.sample[0] as never), true);
      refusedWith(
        await act(w, freezeUses, {
          powers: null,
          classBy: null,
          office: "ENT-2026-nothing",
          from: null,
          to: null,
          focus: null,
        }),
        "entity_unknown",
      );
      refusedWith(
        await act(w, freezeUses, { powers: null, classBy: null, office: null, from: "Feb", to: null, focus: null }),
        "date_malformed",
      );
      refusedWith(
        await act(
          w,
          freezeUses,
          { powers: null, classBy: null, office: null, from: null, to: null, focus: PROJECT_A },
          w.ctx.bo,
        ),
        "focus_refused",
      );
      refusedWith(
        await act(
          w,
          freezeUses,
          { powers: null, classBy: null, office: null, from: null, to: null, focus: null },
          w.ctx.sessionless,
        ),
        "not_a_member",
      );
      refusedWith(
        await act(
          w,
          freezeUses,
          { powers: null, classBy: null, office: null, from: null, to: null, focus: null },
          w.ctx.scheduler,
        ),
        "class_refused",
      );
    },

  // canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
  // canon:4x1he7 — Each row of a frozen table of acts takes its act's governing attestation's grade, and the table its weakest row's
  "an act that is a use of two powers is one row, drawn from as any other, and frozen again as it is graded now":
    async (s) => {
      const w = await world(s);
      const one = await heldUses(w, ["waiver"]);
      const other = await heldUses(w, []);
      const act1 = one.events[0]?.id as string;
      await wrote(w, linkUse, { obligation: other.power, event: act1, linked: true, reason: "it cites § 12" });
      const freeze = () =>
        wrote(w, freezeUses, { powers: null, classBy: null, office: null, from: null, to: null, focus: null });
      const first = await freeze();
      const read = await looked(w, readTable, { table: first.table.key, after: null, limit: 10 });
      assert.deepEqual(
        read.rows.items.map(({ cells }) => [cells[0], new Set(cells[4]?.split("; "))]),
        [[act1, new Set([one.clerk, other.clerk])]],
      );
      const draw = { set: first.table.key, n: 1, seed: "s", question: null, focus: null };
      assert.deepEqual((await wrote(w, recordDraw, draw)).sample, [act1]);
      // Another member's testimony comes to govern: it names no document, so the grade alone is another.
      const day = value(eventOf(w.time, w.ctx.ann, act1)).when;
      const said = { testimony: { basis: "I was there.", date: day } };
      const after = await wrote(w, attest, { event: act1, attestation: said }, w.ctx.bo);
      const theirs = after.attestations.find((each) => JSON.stringify(each.grade).includes('"bo"'))?.id;
      await wrote(w, chooseGoverning, { event: act1, attestation: theirs, reason: "Bo was nearer." });
      const again = await freeze();
      assert.deepEqual(again.rowGrades, [{ scale: "testimony", letter: "D", author: "bo" }]);
      assert.equal(again.table.key, first.table.key);
    },

  // canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a frozen act names the subject it states and no other thing, and says what of it is undetermined and why": async (
    s,
  ) => {
    const w = await world(s);
    const { clerk, power } = await heldUses(w, []);
    const [applicant, matter] = [await entity(w, "person", "Mara Quill"), await entity(w, "office", "Harbour Ledger")];
    const spring = { value: "2026-03/2026-05", precision: "edtf", zone: ZONE };
    const one = await event(w, "waiver", spring, [clerk, matter]);
    await wrote(w, linkUse, { obligation: power, event: one.id, linked: true, reason: "it cites § 12" });
    const frozenUse = async () => {
      const { table } = await wrote(w, freezeUses, {
        powers: null,
        classBy: null,
        office: clerk,
        from: null,
        to: null,
        focus: null,
      });
      const read = await looked(w, readTable, { table: table.key, after: null, limit: 10 });
      return { cells: read.rows.items[0]?.cells, undetermined: read.table.undetermined };
    };
    assert.equal((await frozenUse()).cells?.[5], null, "what it concerns is not its subject");
    const attestation = one.attestations[0]?.id;
    await wrote(w, addParticipant, { event: one.id, entity: applicant, role: "subject", attestation, vote: null });
    const { cells, undetermined } = await frozenUse();
    assert.deepEqual([cells?.[5], cells?.[8]], [applicant, "2026-03/2026-05"]);
    assert.deepEqual(undetermined, {
      count: 5,
      listed: [
        { row: 1, column: "subject_class", why: "not_looked_for" },
        { row: 1, column: "date", why: "type_mismatch" },
        { row: 1, column: "month", why: "not_settled" },
        { row: 1, column: "reason", why: "not_looked_for" },
        { row: 1, column: "decision", why: "not_looked_for" },
      ],
    });
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a frozen table of uses is absent to who may not see what states a kind, a decider, a subject, a day or a status in it":
    async (s) => {
      const w = await world(s);
      const { clerk, power } = await heldUses(w, []);
      const [one, other] = [await entity(w, "person", "Mara Quill"), await entity(w, "person", "Ivo Tarn")];
      const used = async (on: string) => {
        const { id } = await event(w, "waiver", on, [clerk]);
        await wrote(w, linkUse, { obligation: power, event: id, linked: true, reason: "it cites § 12" });
        return id;
      };
      const took = (id: string, entity: string, role: string, attestation: string) =>
        wrote(w, addParticipant, { event: id, entity, role, attestation, vote: null });
      /** The cells of the acts of a day, frozen by Ann, and whether Bo, who sees every act, may see the table. */
      const frozenOn = async (on: string) => {
        const { table } = await wrote(w, freezeUses, {
          powers: null,
          classBy: null,
          office: clerk,
          from: on,
          to: on,
          focus: null,
        });
        const ask = { table: table.key, after: null, limit: 10 };
        const seen = await act(w, readTable, ask, w.ctx.bo);
        if (!seen.ok) refusedWith(seen, "table_unknown");
        return {
          key: table.key,
          canceled: table.frozen?.canceled,
          cells: (await looked(w, readTable, ask)).rows.items[0]?.cells ?? [],
          bo: seen.ok,
        };
      };

      for (const [on, role, column] of [
        ["2026-02-10", "decider", 4],
        ["2026-02-11", "subject", 5],
      ] as const) {
        const id = await used(on);
        const hidden = await attested(w, id, on, true);
        assert.equal((await frozenOn(on)).bo, true, "an act attested by a hidden document tells nothing of it");
        await took(id, one, role, hidden.attestation);
        const told = await frozenOn(on);
        assert.deepEqual([told.cells[column], told.bo], [one, false], role);
        const draw = { set: told.key, n: 1, seed: "s", question: null, focus: null };
        refusedWith(await act(w, recordDraw, draw, w.ctx.bo), "set_unknown");
        // Stated by a document Bo sees too, the same cells frozen again are his to read.
        await took(id, one, role, (await attested(w, id, on)).attestation);
        assert.deepEqual(await frozenOn(on), { ...told, bo: true });
        await took(id, other, role, hidden.attestation);
        assert.equal((await frozenOn(on)).bo, false, "each of several named is stated to who reads them");
      }

      const dated = await used("2026-02-12");
      const day = await attested(w, dated, "2026-02-20", true);
      await wrote(w, chooseGoverning, { event: dated, attestation: day.attestation, reason: "The order says so." });
      const moved = await frozenOn("2026-02-20");
      assert.deepEqual([moved.cells[8], moved.bo], ["2026-02-20", false]);

      // An act that a hidden document states to be a waiver, merged with one Bo reads as discretion.
      const read = await event(w, "discretion", "2026-02-14", [clerk]);
      const { fact } = await attested(w, read.id, "2026-02-14", true);
      const kept = await wrote(w, holdEvent, {
        kind: "waiver",
        status: "scheduled",
        attestation: { datedFact: fact, passage: null },
        where: null,
        concerns: [],
        within: null,
      });
      await wrote(w, linkUse, { obligation: power, event: kept.id, linked: true, reason: "it cites § 12" });
      await wrote(w, mergeEvents, { keep: kept.id, absorb: read.id, reason: "One act." });
      await wrote(w, setStatus, {
        event: kept.id,
        status: "scheduled",
        attestation: { testimony: { basis: "The notice says so.", date: null } },
      });
      const governing = read.attestations[0]?.id;
      await wrote(w, chooseGoverning, { event: kept.id, attestation: governing, reason: "The notice says so." });
      const told = await frozenOn("2026-02-14");
      assert.deepEqual([told.cells[0], told.cells[1], told.bo], [kept.id, "waiver", false]);
      const bos = value(eventOf(w.time, w.ctx.bo, kept.id));
      assert.deepEqual([bos.kind, bos.status], ["discretion", "scheduled"]);

      // What a hidden document states of an act's status outlives a split that takes that document to another event.
      const off = await used("2026-02-13");
      const said = await attested(w, off, "2026-02-13", true);
      const stating = { datedFact: said.fact, passage: null };
      await wrote(w, setStatus, { event: off, status: "canceled", attestation: stating });
      const canceled = await frozenOn("2026-02-13");
      assert.deepEqual(
        [canceled.cells, canceled.canceled, canceled.bo],
        [[], 1, false],
        "it is counted beside, and hidden",
      );
      await wrote(w, splitEvent, {
        event: off,
        attestations: [said.attestation],
        reason: "Two acts were read as one.",
      });
      assert.equal((await frozenOn("2026-02-13")).bo, false);
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "an act put off or canceled is no row of a frozen table, and is counted beside, since it did not happen on the day held":
    async (s) => {
      const w = await world(s);
      const { clerk, events } = await heldUses(w, ["waiver", "discretion"]);
      const dates = async () => {
        const uses = await wrote(w, freezeUses, {
          powers: null,
          classBy: null,
          office: clerk,
          from: null,
          to: null,
          focus: null,
        });
        const read = await looked(w, readTable, { table: uses.table.key, after: null, limit: 10 });
        const rows = read.rows.items.map((one) => one.cells[0]);
        return [rows, uses.table.frozen?.undated, uses.table.frozen?.canceled];
      };
      const [off, kept] = events;
      assert.deepEqual(await dates(), [[off?.id, kept?.id], 0, 0]);
      const said = { testimony: { basis: "The notice says so.", date: null } };
      await wrote(w, setStatus, { event: off?.id, status: "postponed", attestation: said });
      assert.deepEqual(await dates(), [[kept?.id], 1, 0]);
      await wrote(w, setStatus, { event: off?.id, status: "canceled", attestation: said });
      assert.deepEqual(await dates(), [[kept?.id], 0, 1]);
    },
});
