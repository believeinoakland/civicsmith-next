// An address cut back in what looks keeps: the looks at it and what they found, the leads that give it, and the
// messages looks came under; what is another address, or another's words, as it was; and what is refused.
import assert from "node:assert/strict";
import { askHold, type HoldCheck } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  carryLook,
  cutLookAddress,
  type FrontierLooked,
  type LookId,
  readFrontier,
  readLead,
  readLook,
  recordLead,
  recordLeadLook,
  registerFrontierSource,
  registerRepairReader,
  shareLead,
  subjectsLooked,
} from "../../contract.ts";
import {
  absent,
  append,
  ask,
  byScheduler,
  type CallerName,
  capture,
  code,
  expungings,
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
    value(registerRepairReader(w.looks, "documents", (_ctx, subjects) => subjects.map(() => code("newer_reader"))));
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
    const [stands] = subjectsLooked(w.looks, w.ctx.ann, "documents", [
      { subject: address(KEPT), entered: null, trace: "none" },
    ]);
    assert.ok(stands?.looked === true && stands.latest.id === bare);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut once is cut further by its shorter form, and each search stays its own": async (s) => {
    const w = await sweeping(s);
    const [one, two] = [PAID, NEAR].map((text) => logged(w, absent(w, { subject: address(text) }))) as [LookId, LookId];
    value(await cutting(w));
    value(await cutting(w, NEAR));
    const marks = [markOf(w, one), markOf(w, two)];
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
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a cut is a member's own, is refused under a hold or where none can be asked about, and is asked of the whole store":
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
      assert.deepEqual(reading(w, look).subject, address(PAID), "nothing was written");
    },
});
