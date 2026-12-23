// An address cut back in what looks keeps: the looks at it and what they found, the leads that give it, and the
// messages looks came under; what is another address, or another's words, as it was; and what is refused.
import assert from "node:assert/strict";
import { askHold, type HoldCheck, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  carryLook,
  cutLookAddress,
  type FrontierLooked,
  type LookId,
  looksUnder,
  readFrontier,
  readLead,
  readLook,
  recordLead,
  recordLeadLook,
  registerFrontierSource,
  registerRepairReader,
  type SubjectSeen,
  shareLead,
  subjectsLooked,
} from "../../contract.ts";
import {
  absent,
  actor,
  append,
  ask,
  byScheduler,
  type CallerName,
  capture,
  code,
  expungings,
  id,
  idsOf,
  inTx,
  logged,
  MINUTE,
  present,
  refusedWith,
  STEPS,
  show,
  TIPS,
  value,
  type World,
  world,
  written,
} from "./support.ts";

const PAID = "https://paid.example.org/results?name=jane+doe&page=1";
const KEPT = "https://paid.example.org/results";
const NEAR = "https://paid.example.org/results?name=ortiz";
const address = (text: string) => ({ kind: "address", address: text }) as const;

const cutting = (w: World, from = PAID, kept = KEPT, who: CallerName = "bo") =>
  askHold(w.intakeStore, { form: "whole" }, (hold) =>
    inTx(w, (tx) => cutLookAddress(w.looks, tx, w.ctx[who], { address: from, kept, hold })),
  );
const reading = (w: World, look: LookId) => value(readLook(w.looks, w.ctx.scheduler, look));
const markOf = (w: World, look: LookId): string => {
  const { subject } = reading(w, look);
  return subject.kind === "cut_address" ? subject.was : assert.fail("the address was not cut");
};
/** Every row of looks' own tables, as one text. */
const rowsHeld = ({ storage: { sql } }: DurableObjectState): string =>
  JSON.stringify(
    [...sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%looks%'")].map(({ name }) => [
      ...sql.exec(`SELECT * FROM "${String(name)}"`),
    ]),
  );

async function sweeping(s: DurableObjectState, holds?: HoldCheck): Promise<World> {
  const w = await world(s, holds === undefined ? {} : { holds });
  show(w, "sweep SWP-1", "ann", "scheduler");
  return w;
}

export const Cases = casesObject({
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
  "every look at the address, however it spells it, and every look that found something there keeps the shorter alone, and all else it said":
    async (s) => {
      const w = await sweeping(s);
      const held = capture(w, "result");
      const about = [
        PAID,
        "HTTPS://Paid.Example.org:443/results?page=1&name=jane+doe#top",
        "http://paid.example.org/results?name=jane+doe&page=1",
        `https://web.archive.org/web/20200102030405id_/${PAID}`,
      ].map((text) => logged(w, present(w, held, { subject: address(text), change: "first" })));
      const described = logged(w, absent(w, { level: "internet", subject: { kind: "described", words: PAID } }));
      const found = logged(
        w,
        absent(w, { subject: address("https://clerk.example.gov/"), state: "present", result: address(PAID) }),
      );
      const near = logged(w, absent(w, { subject: address(NEAR) }));
      const words = logged(w, absent(w, { subject: { kind: "described", words: `beside ${NEAR}` } }));
      w.clock.advance(MINUTE);
      value(append(w, present(w, held, { subject: address(PAID), change: "unchanged" })));
      const before = [...about, described, found, near, words].map((look) => reading(w, look));
      value(await cutting(w));
      const cut = { kind: "cut_address", address: KEPT, was: markOf(w, described) };
      assert.deepEqual(
        [...about, described, found, near, words].map((look) => reading(w, look)),
        before.map((look) => ({
          ...look,
          subject: [...about, described].includes(look.id) ? cut : look.subject,
          result: look.id === found ? cut : look.result,
        })),
      );
      assert.equal(reading(w, about[0] as LookId).revisits, 1);
      assert.ok(!rowsHeld(s).includes("jane"));
      assert.equal(expungings(w).filter(([table]) => table === "look").length, 6);
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:wcnrqy — The frontier is the list of the next repairs
  "a cut address is one subject still, no other search's nor the shorter address', and nothing offers it again": async (
    s,
  ) => {
    const w = await sweeping(s);
    const asked: unknown[] = [];
    for (const channel of ["link", "adjacency", "proposal"] as const)
      value(
        registerFrontierSource(w.looks, "documents", channel, {
          page: () => ({ ok: true, value: { items: [], next: null } }),
          known: (_ctx, subjects) => {
            asked.push(...subjects);
            return { ok: true, value: subjects.map(() => null) };
          },
        }),
      );
    const weighed: SubjectSeen[] = [];
    value(
      registerRepairReader(w.looks, "documents", (_ctx, subjects) => {
        weighed.push(...subjects);
        return subjects.map(() => code("newer_reader"));
      }),
    );
    const look = (text: string) => {
      w.clock.advance(MINUTE);
      return logged(w, absent(w, { subject: address(text) }));
    };
    const [first, other, second, bare] = [look(PAID), look(NEAR), look(PAID), look(KEPT)] as const;
    value(await cutting(w));
    assert.equal(markOf(w, first), markOf(w, second));
    value(await cutting(w, NEAR));
    assert.notEqual(markOf(w, first), markOf(w, other));
    const later = look(PAID);
    const page = value(
      await ask(w, "ann", readFrontier, { level: "documents", part: "looked", after: null, limit: 9 }),
    );
    const entries = page.entries.items as readonly FrontierLooked[];
    assert.deepEqual(
      entries.map((entry) => [entry.latest.id, entry.candidate, entry.repair]),
      [
        [later, true, "newer_reader"],
        [bare, true, "newer_reader"],
        [second, false, null],
        [other, false, null],
      ],
    );
    assert.equal(page.tally?.looked_absent, 4);
    assert.equal(asked.length, 3 * 2, "no channel is asked of what names no page");
    assert.deepEqual(weighed, [address(PAID), address(KEPT)], "nor is what could be read better");
    const [stands] = subjectsLooked(w.looks, w.ctx.ann, "documents", [
      { subject: address(KEPT), entered: null, trace: "none" },
    ]);
    assert.ok(stands?.looked === true && stands.latest.id === bare);
    value(await cutting(w));
    assert.notEqual(markOf(w, later), markOf(w, first), "nothing kept joins a look to those cut before it was made");
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "the address is found on a host spelled otherwise, with no scheme, and in every form an archive's copy names it by":
    async (s) => {
      const w = await sweeping(s);
      const bare = PAID.slice("https://".length);
      const look = (text: string) => logged(w, absent(w, { subject: address(text) }));
      const spelled = [
        bare,
        "https://p%61id.example.org/results?name=jane+doe&page=1",
        "https://ｐaid.example.org/results?name=jane+doe&page=1",
        `https://web.archive.org/web/20200102030405/${bare}`,
        `https://web.archive.org/web/2020/${PAID}`,
        `https://web.archive.org/web/20200102030405id_/${encodeURIComponent(PAID)}`,
        `https://web.archive.org/web/${PAID}`,
        `https://web.archive.org/web/2021/https://web.archive.org/web/2020/${PAID}`,
      ].map(look);
      const near = look(`https://web.archive.org/web/2020/${NEAR}`);
      value(await cutting(w));
      for (const one of spelled) assert.equal(markOf(w, one), markOf(w, spelled[0] as LookId));
      assert.equal(reading(w, near).subject.kind, "address");
      assert.ok(!rowsHeld(s).includes("jane"));

      const foreign = look("https://bücher.example/r?name=jane");
      value(await cutting(w, "https://bücher.example/r?name=jane", "https://bücher.example/r"));
      assert.equal(reading(w, foreign).subject.kind, "cut_address");
      const numbered = look("http://0x7f.1/r?name=jane");
      value(await cutting(w, "http://127.0.0.1/r?name=jane", "http://127.0.0.1/r"));
      assert.equal(reading(w, numbered).subject.kind, "cut_address");
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "words that follow a # are cut, and another search there, or the page itself, keeps its address": async (s) => {
    const w = await sweeping(s);
    const look = (text: string) => logged(w, absent(w, { subject: address(text) }));
    const paid = `${KEPT}#name=jane doe`;
    const [jane, escaped, ortiz, page] = [
      look(paid),
      look(`${KEPT}#name=jane%20doe`),
      look(`${KEPT}#name=ortiz`),
      look(KEPT),
    ] as const;
    value(await cutting(w, paid));
    assert.deepEqual(reading(w, jane).subject, { kind: "cut_address", address: KEPT, was: markOf(w, escaped) });
    assert.deepEqual(
      [ortiz, page].map((one) => reading(w, one).subject),
      [address(`${KEPT}#name=ortiz`), address(KEPT)],
    );
    const app = look("https://paid.example.org/#/search?name=jane");
    value(await cutting(w, "https://paid.example.org/#/search?name=jane", "https://paid.example.org/"));
    assert.equal(reading(w, app).subject.kind, "cut_address");
    assert.ok(!rowsHeld(s).includes("jane"));
  },

  // canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a cut moves no look: of those made at one instant the latest stays so, and a page read on goes on from its place":
    async (s) => {
      const w = await sweeping(s);
      const { lead } = written(await ask(w, "ann", recordLead, { words: "Ask the clerk", locator: null }));
      const on = async (state: "present" | "looked_absent") =>
        written(
          await ask(w, "ann", recordLeadLook, {
            lead,
            at: null,
            state,
            result: state === "present" ? address(PAID) : null,
            words: "Looked.",
          }),
        ).look.id;
      const looks = [await on("present"), await on("looked_absent"), await on("looked_absent")];
      const subjects = [PAID, NEAR, KEPT].map((text) => logged(w, absent(w, { subject: address(text) })));
      const leadPage = async (after: string | null) => value(await ask(w, "ann", readLead, { lead, after, limit: 2 }));
      const under = (after: string | null) =>
        value(looksUnder(w.looks, w.ctx.ann, { kind: "sweep", act: id("SWP-1") }, after, 2));
      const before = await leadPage(null);
      const first = under(null);
      value(await cutting(w));
      value(await cutting(w, KEPT, "https://paid.example.org/"));
      const after = await leadPage(null);
      assert.equal(after.lead.state, "looked_absent");
      assert.deepEqual(
        after.looks.items.map(({ look }) => look.id),
        before.looks.items.map(({ look }) => look.id),
      );
      assert.deepEqual(
        (await leadPage(before.looks.next)).looks.items.map(({ look }) => look.id),
        looks.slice(2),
      );
      assert.deepEqual(idsOf(first.items), subjects.slice(0, 2));
      assert.deepEqual(idsOf(under(first.next).items), subjects.slice(2));
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut once is cut further by its shorter form, and each search stays its own": async (s) => {
    const w = await sweeping(s);
    const [one, two] = [PAID, NEAR].map((text) => logged(w, absent(w, { subject: address(text) }))) as [LookId, LookId];
    value(await cutting(w));
    value(await cutting(w, NEAR));
    const marks = [markOf(w, one), markOf(w, two)];
    assert.notEqual(marks[0], marks[1]);
    const tombs = expungings(w).length;
    value(await cutting(w));
    value(await cutting(w, KEPT, KEPT));
    assert.equal(expungings(w).length, tombs, "a cut with nothing to cut writes nothing");
    value(await cutting(w, KEPT, "https://paid.example.org/"));
    assert.deepEqual(
      [one, two].map((look) => reading(w, look).subject),
      marks.map((was) => ({ kind: "cut_address", address: "https://paid.example.org/", was })),
    );
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:cntv9f — A lead is readable by its author and those it was shared with
  "a lead that gives the address alone gives the shorter one, as does a look on it, and its author's sentences stay":
    async (s) => {
      const w = await sweeping(s);
      const sentence = `look for her at ${PAID}, she said`;
      const { lead } = written(await ask(w, "ann", recordLead, { words: sentence, locator: PAID }));
      const bare = written(await ask(w, "ann", recordLead, { words: PAID, locator: null })).lead;
      value(await ask(w, "ann", shareLead, { lead, project: TIPS, reason: PAID }));
      const told = { lead, at: null, state: "present", result: address(PAID) };
      const look = written(await ask(w, "cy", recordLeadLook, { ...told, words: PAID })).look.id;
      value(await cutting(w));
      const read = async (one: string) => value(await ask(w, "ann", readLead, { lead: one, after: null, limit: 9 }));
      const { lead: after, looks } = await read(lead);
      assert.deepEqual(
        [after.words, after.locator, after.expunged, after.sharedWith[0]?.reason, after.state],
        [sentence, KEPT, false, KEPT, "present"],
      );
      const [on] = looks.items;
      assert.deepEqual([on?.look.id, on?.words], [look, KEPT]);
      assert.ok(on?.look.result?.kind === "cut_address" && on.look.result.address === KEPT);
      assert.equal((await read(bare)).lead.words, KEPT);
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
  "a look handed over before the cut is answered as at first when handed over again, and no digest of its address stays":
    async (s) => {
      const w = await sweeping(s);
      const digests = () => rowsHeld(s).match(/"digest":"[^"]*"/g);
      const carry = (message: string, text: string) =>
        value(carryLook(w.looks, STEPS, message, byScheduler(w), absent(w, { subject: address(text) })));
      const [paid, near] = [carry("m-1", PAID), carry("m-2", NEAR)];
      const [, kept] = digests() ?? [];
      value(await cutting(w));
      assert.deepEqual(digests()?.sort(), ['"digest":"address_cut"', kept].sort());
      assert.deepEqual([carry("m-1", PAID), carry("m-2", NEAR)], [paid, near]);
      assert.ok(!rowsHeld(s).includes("jane"), "it was not recorded anew");

      // One counted on a look that found the subject elsewhere.
      const found = (message: string, text: string, change: "first" | "unchanged") =>
        value(
          carryLook(
            w.looks,
            STEPS,
            message,
            byScheduler(w),
            absent(w, { state: "present", result: address(text), change }),
          ),
        );
      const held = digests()?.length ?? 0;
      found("m-3", "https://clerk.example.gov/x", "first");
      assert.equal(found("m-4", PAID, "unchanged").logged, "counted");
      const counted = digests() ?? [];
      value(await cutting(w));
      const left = digests() ?? [];
      assert.deepEqual([held + 2, left.length], [counted.length, counted.length]);
      assert.equal(left.filter((one) => one.includes("address_cut")).length, 2, "m-1 and m-4");
      assert.equal(found("m-4", PAID, "unchanged").logged, "counted");
      assert.ok(!rowsHeld(s).includes("jane"));
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:p832q6 — No transaction spans two scopes
  "a cut is a member's own, is refused under a hold or where none can be asked about, is asked of the whole store, only shortens, and joins no other scope":
    async (s) => {
      const standing = { now: false as boolean | null };
      const w = await sweeping(s, async () => standing.now);
      const look = logged(w, absent(w, { subject: address(PAID) }));
      for (const who of ["run1", "scheduler", "operator", "stranger"] as const)
        refusedWith(await cutting(w, PAID, KEPT, who), "cut_unauthored", who);
      for (const [now, refused] of [
        [true, "hold_in_place"],
        [null, "hold_unknown"],
      ] as const) {
        standing.now = now;
        refusedWith(await cutting(w), refused);
        refusedWith(await cutting(w, "https://elsewhere.example.org/?q=1"), refused, "whether or not it is held");
      }
      standing.now = false;
      const { document } = capture(w, "result");
      await assert.rejects(
        askHold(w.intakeStore, { form: "bundle", bundle: document }, (hold) =>
          inTx(w, (tx) => cutLookAddress(w.looks, tx, w.ctx.bo, { address: PAID, kept: KEPT, hold })),
        ),
        TypeError,
      );
      await assert.rejects(cutting(w, PAID, KEPT, "away"), TypeError, "a member who is away cuts nothing");
      for (const kept of ["https://evil.example/", `${PAID}&page=2`])
        await assert.rejects(cutting(w, PAID, kept), TypeError, kept);
      await assert.rejects(
        askHold(w.stepsStore, { form: "whole" }, (hold) =>
          Promise.resolve(
            transact(
              w.stepsStore,
              { producedBy: { component: STEPS.name, version: "1.0.0" }, actor: actor("bo") },
              (tx) => cutLookAddress(w.looks, tx, w.ctx.bo, { address: PAID, kept: KEPT, hold }),
            ),
          ),
        ),
        "in another scope",
      );
      assert.deepEqual(reading(w, look).subject, address(PAID), "nothing was written");
    },
});
