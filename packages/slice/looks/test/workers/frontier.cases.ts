// The frontier at a level: every subject at its latest look the caller may see, those to look at again, and those known
// of and not looked at; with what was not read said, and a count that a hidden look does not move.
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  appendLook,
  expungeWords,
  type FrontierChannel,
  type FrontierLooked,
  type FrontierNotLooked,
  type FrontierPage,
  type FrontierSource,
  type KnownHow,
  type KnownSubject,
  type LookGiven,
  type LookId,
  type LookSubject,
  type NotRead,
  type RepairReader,
  readFrontier,
  readLook,
  recordLead,
  recordLeadLook,
  registerEntityReader,
  registerFrontierSource,
  registerKeptReader,
  registerRepairReader,
  type SubjectSeen,
  shareLead,
  subjectsLooked,
  TALLY_MAX,
} from "../../contract.ts";
import {
  absent,
  append,
  ask,
  type CallerName,
  capture,
  code,
  DAY,
  id,
  instant,
  inTx,
  logged,
  MINUTE,
  OPENED,
  present,
  refusedWith,
  searched,
  show,
  TIPS,
  value,
  type World,
  world,
  written,
} from "./support.ts";

type Asked = Partial<{ level: string; part: string; after: string | null; limit: number }>;

const read = (w: World, who: CallerName, given: Asked = {}) =>
  ask(w, who, readFrontier, { level: "documents", part: "looked", after: null, limit: 50, ...given });

const lookedOf = (page: FrontierPage) => page.entries.items as readonly FrontierLooked[];
const notLookedOf = (page: FrontierPage) => page.entries.items as readonly FrontierNotLooked[];
const latest = (page: FrontierPage): readonly LookId[] => lookedOf(page).map((entry) => entry.latest.id);

const at = (n: number): Extract<LookSubject, { kind: "address" }> => ({
  kind: "address",
  address: `https://clerk.example.gov/${n}`,
});

/** A source that knows of the subjects given, page by page, its position the number answered. */
function source(subjects: readonly (Partial<KnownSubject> & { readonly subject: LookSubject })[]): FrontierSource {
  const known: readonly KnownSubject[] = subjects.map((one) => ({
    entered: instant(OPENED + DAY),
    trace: "none",
    foundIn: null,
    throughHunch: false,
    ...one,
  }));
  return {
    page: (_ctx, after, limit) => {
      const from = Number(after ?? 0);
      const items = known.slice(from, from + limit);
      return { ok: true, value: { items, next: from + limit < known.length ? String(from + limit) : null } };
    },
    known: (_ctx, asked) => ({
      ok: true,
      value: asked.map((subject): KnownHow | null => {
        const held = known.find((one) => isDeepStrictEqual(one.subject, subject));
        return held === undefined ? null : { foundIn: held.foundIn, throughHunch: held.throughHunch };
      }),
    }),
  };
}

const UNFILLED = "channel_unfilled";

/** Runs the work and counts the statements it runs on the case's storage. */
async function counting<T>(
  { storage: { sql } }: DurableObjectState,
  work: () => Promise<T>,
): Promise<{ readonly reads: number; readonly answer: T }> {
  const { exec } = sql;
  let reads = 0;
  sql.exec = ((...given: Parameters<typeof exec>) => {
    reads += 1;
    return exec.apply(sql, given);
  }) as typeof exec;
  try {
    return { answer: await work(), reads };
  } finally {
    sql.exec = exec;
  }
}

export const Cases = casesObject({
  // canon:dwgd18 — The frontier at a level is the latest row for each subject, a view of the log
  // canon:9bva5m — Frontier
  "each subject stands once, at its latest look, the latest first and a page at a time": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    const held = capture(w, "minutes");
    const looks: LookId[] = [];
    const look = (n: number, given: Partial<LookGiven> = {}) => {
      w.clock.advance(MINUTE);
      return logged(w, absent(w, { subject: at(n), ...given }));
    };
    const first = look(1, { state: "present", result: { kind: "capture", capture: held.capture } });
    look(2);
    look(3);
    look(4, { level: "content" });
    looks.push(look(2, { state: "looked_indeterminate" }), look(5));
    const third = look(3, { state: "partial" });
    w.clock.advance(MINUTE);
    value(append(w, present(w, held, { subject: at(1), change: "unchanged" })));
    const order = [first, third, looks[1], looks[0]] as readonly LookId[];
    const whole = value(await read(w, "ann"));
    assert.deepEqual(latest(whole), order, "a revisited subject stands where it was last seen");
    assert.deepEqual(
      [whole.level, whole.opened, whole.entries.next],
      ["documents", { first: instant(OPENED), since: instant(OPENED) }, null],
    );
    assert.deepEqual(lookedOf(whole)[0]?.lastVerified, instant(w.clock.now()));
    const top = value(await read(w, "ann", { limit: 3 }));
    assert.deepEqual(latest(top), order.slice(0, 3));
    const rest = value(await read(w, "ann", { limit: 3, after: top.entries.next }));
    assert.deepEqual([latest(rest), rest.entries.next], [order.slice(3), null]);
    assert.deepEqual(whole.tally, {
      present: 1,
      partial: 1,
      looked_absent: 1,
      looked_indeterminate: 1,
      bounded: false,
    });
    assert.deepEqual(rest.tally, whole.tally, "the tally is of the level, not the page");
  },

  // canon:dwgd18 — The frontier at a level is the latest row for each subject, a view of the log
  "a subject answered is not answered again on the next page, though it was looked at again in between": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    const held = capture(w, "minutes");
    const [one, two, three] = [1, 2, 3].map((n) => logged(w, present(w, held, { subject: at(n) })));
    const first = value(await read(w, "ann", { limit: 2 }));
    assert.deepEqual(latest(first), [three, two]);
    value(append(w, present(w, held, { subject: at(2), change: "unchanged" })));
    assert.deepEqual(latest(value(await read(w, "ann", { limit: 2, after: first.entries.next }))), [one]);
  },

  // canon:56px7a — No test depends on load, and load on a copy never causes an error
  "a source that stays out of reach costs a page the walk of its looks once, not once for each": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    const LOOKS = 400;
    value(
      inTx(w, (tx) => {
        for (let n = 0; n < LOOKS; n += 1) {
          w.clock.advance(MINUTE);
          value(appendLook(w.looks, tx, w.ctx.scheduler, absent(w, { state: "looked_indeterminate" })));
        }
        return { ok: true as const, value: true };
      }),
    );
    const { reads, answer } = await counting(s, () => read(w, "ann", { limit: 1 }));
    assert.equal(lookedOf(value(answer)).length, 1);
    assert.ok(reads > 0 && reads < LOOKS / 4, `${reads} statements for ${LOOKS} looks`);
  },

  // canon:56px7a — No test depends on load, and load on a copy never causes an error
  "subjects already looked at are passed over a page of their channel at a time": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    const known = Array.from({ length: 1000 }, (_, n) => ({ subject: at(n) }));
    const { page, known: how } = source(known);
    let calls = 0;
    const counted: FrontierSource["page"] = (...asked) => {
      calls += 1;
      return page(...asked);
    };
    value(registerFrontierSource(w.looks, "documents", "link", { page: counted, known: how }));
    value(
      inTx(w, (tx) => {
        for (let n = 0; n < 999; n += 1)
          if (n !== 500) value(appendLook(w.looks, tx, w.ctx.scheduler, absent(w, { subject: at(n) })));
        return { ok: true as const, value: true };
      }),
    );
    const first = value(await read(w, "ann", { part: "not_looked", limit: 1 }));
    assert.deepEqual(
      notLookedOf(first).map((one) => one.subject),
      [at(500)],
    );
    const rest = value(await read(w, "ann", { part: "not_looked", limit: 1, after: first.entries.next }));
    assert.deepEqual([notLookedOf(rest).map((one) => one.subject), rest.entries.next], [[at(999)], null]);
    assert.ok(calls <= 12, `${calls} calls`);
  },

  // canon:wcnrqy — The frontier is the list of the next repairs
  "a subject is worth looking at again when its latest look did not find it, or when it could now be read better":
    async (s) => {
      const w = await world(s);
      show(w, "sweep SWP-1", "ann");
      const held = capture(w, "minutes");
      const make = (n: number, state: LookGiven["state"]) => {
        w.clock.advance(MINUTE);
        const result = state === "looked_absent" ? null : ({ kind: "capture", capture: held.capture } as const);
        return logged(w, absent(w, { subject: at(n), state, result }));
      };
      const looks = [
        make(1, "present"),
        make(2, "present"),
        make(3, "looked_absent"),
        make(4, "present"),
        make(5, "partial"),
      ];
      const again = value(await read(w, "ann", { part: "candidates" }));
      assert.deepEqual(latest(again), [looks[4], looks[2]]);
      assert.deepEqual(again.notRead[0], { what: "repair", why: UNFILLED });
      value(
        registerRepairReader(w.looks, "documents", (_ctx, subjects) =>
          subjects.map((one) =>
            one.kind === "address" && one.address === at(1).address ? code("readers_newer") : null,
          ),
        ),
      );
      refusedWith(
        registerRepairReader(w.looks, "documents", () => []),
        "repair_reader_registered",
      );
      const now = value(await read(w, "ann", { part: "candidates", limit: 2 }));
      assert.deepEqual(latest(now), [looks[4], looks[2]]);
      const last = value(await read(w, "ann", { part: "candidates", limit: 2, after: now.entries.next }));
      assert.deepEqual([latest(last), last.entries.next], [[looks[0]], null]);
      assert.deepEqual(
        lookedOf(last).map((one) => [one.candidate, one.repair]),
        [[true, "readers_newer"]],
      );
      assert.equal(
        last.notRead.some((one) => one.what === "repair"),
        false,
      );
      const all = lookedOf(value(await read(w, "ann")));
      assert.deepEqual(
        all.map((one) => one.candidate),
        [true, false, true, false, true],
      );
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:m3nb22 — A count is a disclosure
  "the words of a text kept inside the team, and whom they name, are told to members alone, and no guess shows": async (
    s,
  ) => {
    const w = await world(s, { keptSaid: false });
    value(registerEntityReader(w.looks, () => true));
    show(w, "run RUN-1", "run1");
    const [paid, open] = [capture(w, "a paid standard").document, capture(w, "minutes").document];
    const level = "meaning" as const;
    const named = (document: string, reference = "Jane Roe") =>
      ({ kind: "reference", reference, document: id(document) }) as const;
    const drawn = (document: string, subject: LookSubject, given: Partial<LookGiven> = {}) => {
      w.clock.advance(MINUTE);
      return logged(
        w,
        absent(w, { level, authority: { kind: "derivation", from: [id(document)] }, subject, ...given }),
      );
    };
    const entity = id("ENT-2026-0001");
    const found = { state: "present", result: { kind: "record", id: entity } } as const;
    const looks = [
      drawn(open, named(open), found),
      drawn(paid, named(paid), found),
      drawn(paid, { kind: "entity", entity }),
    ] as const;
    value(registerFrontierSource(w.looks, level, "mention", source([{ subject: named(paid, "John Doe") }])));
    const all = async (who: CallerName) => {
      const page = value(await read(w, who, { level }));
      return [lookedOf(page).map(({ latest: { id, subject, result } }) => [id, subject, result]), page.tally];
    };
    const untold = { ...named(paid), reference: null, membersOnly: true };
    const closed = (document: string) => ({ ...untold, document });
    const none = { partial: 0, looked_absent: 0, looked_indeterminate: 0, bounded: false };
    // While nobody says which documents have such a text, each may.
    assert.deepEqual(await all("run1"), [
      [
        [looks[1], untold, null],
        [looks[0], closed(open), null],
      ],
      { ...none, present: 2 },
    ]);
    value(registerKeptReader(w.looks, () => (document) => document === paid));
    const told = [
      [looks[1], untold, null],
      [looks[0], named(open), found.result],
    ];
    assert.deepEqual(await all("run1"), [told, { ...none, present: 2 }]);
    // A run that looks for a name it guessed learns nothing by how the reference stands, nor by any count or page.
    for (const guess of ["Jane Roe", "John Doe", "Nobody Known"]) {
      w.clock.advance(MINUTE);
      const own = absent(w, { level, authority: { kind: "run", act: id("RUN-1") }, subject: named(paid, guess) });
      const look = logged(w, own, "run1");
      assert.deepEqual(value(readLook(w.looks, w.ctx.run1, look)).subject, untold);
      const [asked] = subjectsLooked(w.looks, w.ctx.run1, level, [
        { subject: named(paid, guess), entered: instant(OPENED + DAY), trace: "none" },
      ]);
      assert.deepEqual([asked?.looked, asked?.looked === false && asked.membersOnly], [false, true]);
    }
    assert.deepEqual(await all("run1"), [told, { ...none, present: 2 }]);
    const waiting = async (who: CallerName) =>
      notLookedOf(value(await read(w, who, { level, part: "not_looked" }))).map(({ subject }) => subject);
    assert.deepEqual(await waiting("run1"), [untold]);
    // A member is told all of it, and that a run looked for the name since.
    show(w, "run RUN-1", "ann");
    const [entries] = await all("ann");
    assert.deepEqual(new Set((entries as unknown[][]).map(([, subject]) => JSON.stringify(subject))).size, 5);
    assert.deepEqual((entries as unknown[][]).at(-1), [looks[0], named(open), found.result]);
    const { subject, result } = value(readLook(w.looks, w.ctx.ann, looks[1]));
    assert.deepEqual([subject, result, await waiting("ann")], [named(paid), found.result, []]);
  },

  // canon:d8fea6 — A proposed area to explore is never indistinguishable from a member's lead
  // canon:2jc2b0 — A hunch stays visible in whatever builds a plan, and never lends a plan a grade
  "a subject proposed, or reached through a hunch, still says so once it is looked at": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    const page = capture(w, "a page").document;
    value(registerFrontierSource(w.looks, "documents", "proposal", source([{ subject: at(1) }, { subject: at(2) }])));
    value(
      registerFrontierSource(
        w.looks,
        "documents",
        "adjacency",
        source([{ subject: at(1), foundIn: page, throughHunch: true }]),
      ),
    );
    logged(w, absent(w, { subject: at(1) }));
    logged(w, absent(w, { subject: at(2) }));
    logged(w, absent(w, { subject: at(3) }));
    for (const part of ["looked", "candidates"]) {
      const answer = value(await read(w, "ann", { part }));
      assert.deepEqual(
        lookedOf(answer).map((one) => one.known),
        [
          [],
          [{ channel: "proposal", foundIn: null, throughHunch: false }],
          [
            { channel: "adjacency", foundIn: page, throughHunch: true },
            { channel: "proposal", foundIn: null, throughHunch: false },
          ],
        ],
      );
      assert.deepEqual(answer.notRead, [
        { what: "repair", why: UNFILLED },
        { what: "link", why: UNFILLED },
      ]);
    }
  },

  // canon:0jk819 — The frontier has two sources: derived and authored
  // canon:ny4mmn — Where the causes cannot be excluded, the answer is undetermined and names them on the row
  "what is known of and not looked at is read channel by channel, however the pages fall": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    const page = capture(w, "a page").document;
    const linked = [1, 2, 3, 4].map((n) => ({ subject: at(n), foundIn: page }));
    value(registerFrontierSource(w.looks, "documents", "link", source(linked)));
    const proposed = [
      { subject: at(5), entered: null, trace: "positive_only" as const },
      { subject: at(2) },
      { subject: at(6) },
    ];
    value(registerFrontierSource(w.looks, "documents", "proposal", source(proposed)));
    for (const n of [2, 6]) logged(w, absent(w, { subject: at(n) }));
    const whole = value(await read(w, "ann", { part: "not_looked" }));
    const nobody = { missing: "nobody_looked", notRuledOut: ["nobody_looked"], atOpening: false };
    const all = ["before_log", "purged", "nobody_looked"];
    const link = (n: number) => ({
      looked: false,
      missing: nobody,
      foundIn: page,
      throughHunch: false,
      subject: at(n),
      channel: "link",
    });
    const expected = [
      link(1),
      link(3),
      link(4),
      {
        ...link(5),
        foundIn: null,
        channel: "proposal",
        missing: { missing: "undetermined", notRuledOut: all, atOpening: false },
      },
    ];
    assert.deepEqual([whole.entries.items, whole.entries.next], [expected, null]);
    assert.deepEqual(whole.notRead, [{ what: "adjacency", why: UNFILLED }]);
    assert.equal(notLookedOf(value(await read(w, "bo", { part: "not_looked" }))).length, 7, "Bo sees no look");
    for (const limit of [1, 2, 3, 4]) {
      const items: FrontierNotLooked[] = [];
      let after: string | null = null;
      do {
        const next: FrontierPage = value(await read(w, "ann", { part: "not_looked", limit, after }));
        assert.ok(notLookedOf(next).length > 0, "no page is empty but the only one");
        items.push(...notLookedOf(next));
        after = next.entries.next;
      } while (after !== null);
      assert.deepEqual(items, expected, `by ${limit}`);
    }
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a channel that is not filled, refuses, throws or answers anything else is named, and the rest still read": async (
    s,
  ) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    logged(w, absent(w, { subject: at(9) }));
    const refusing: FrontierSource = {
      page: () => ({ ok: false, code: code("links_unreadable") }),
      known: () => ({ ok: false, code: code("links_unreadable") }),
    };
    const throwing = () => {
      throw new Error("no");
    };
    value(registerFrontierSource(w.looks, "documents", "link", refusing));
    value(registerFrontierSource(w.looks, "documents", "adjacency", { page: throwing, known: throwing }));
    value(registerFrontierSource(w.looks, "documents", "proposal", source([{ subject: at(1) }])));
    const failing: readonly NotRead[] = [
      { what: "link", why: code("links_unreadable") },
      { what: "adjacency", why: "channel_unreadable" },
    ];
    const answer = value(await read(w, "ann", { part: "not_looked" }));
    assert.deepEqual([answer.notRead, answer.entries.items.length], [failing, 1]);
    assert.deepEqual(value(await read(w, "ann")).notRead, [{ what: "repair", why: UNFILLED }, ...failing]);
    const wrong: Readonly<Record<string, FrontierSource["page"]>> = {
      "no page": () => ({ ok: true, value: null as never }),
      "no items": () => ({ ok: true, value: { next: null } as never }),
      "a subject that is none": () => ({
        ok: true,
        value: { items: [{ subject: { kind: "site" } } as never], next: null },
      }),
      "more than asked": (ctx, _after, limit) =>
        source(new Array(limit + 1).fill({ subject: at(1) })).page(ctx, null, limit + 1),
      "a page that stands still": () => ({ ok: true, value: { items: [], next: "0" } }),
    };
    let answering: FrontierSource["page"] = throwing;
    let knowing: FrontierSource["known"] = throwing;
    const changing: FrontierSource = {
      page: (...given) => answering(...given),
      known: (...given) => knowing(...given),
    };
    value(registerFrontierSource(w.looks, "content", "held", changing));
    for (const [label, page] of Object.entries(wrong)) {
      answering = page;
      const { notRead } = value(await read(w, "ann", { level: "content", part: "not_looked" }));
      assert.deepEqual(notRead, [{ what: "held", why: "channel_unreadable" }], label);
    }
    // What a channel answers of the subjects looked at, and what could be read better, are held to their shapes too.
    let repairing: RepairReader = throwing;
    value(registerRepairReader(w.looks, "content", (...given) => repairing(...given)));
    logged(w, absent(w, { subject: at(9), level: "content" }));
    const answers: Readonly<Record<string, unknown>> = {
      "too few": [],
      "too many": [null, null],
      "no list": "none",
      "one that is none": [{ foundIn: 1 }],
    };
    for (const [label, answer] of Object.entries({ thrown: undefined, ...answers })) {
      knowing = answer === undefined ? throwing : () => ({ ok: true, value: answer as never });
      repairing = answer === undefined ? throwing : () => answer as never;
      const page = value(await read(w, "ann", { level: "content" }));
      assert.deepEqual(
        page.notRead,
        [
          { what: "repair", why: "channel_unreadable" },
          { what: "held", why: "channel_unreadable" },
        ],
        label,
      );
      assert.deepEqual(
        lookedOf(page).map((one) => [one.repair, one.known]),
        [[null, []]],
        label,
      );
    }
  },

  "a channel feeds only its levels, once, and the leads are read by the log itself": async (s) => {
    const w = await world(s);
    const nothing = source([]);
    const misplaced = [
      ["internet", "lead"],
      ["internet", "link"],
      ["documents", "held"],
      ["content", "mention"],
      ["meaning", "proposal"],
    ] as const satisfies readonly (readonly [LookGiven["level"], FrontierChannel])[];
    for (const [level, channel] of misplaced)
      refusedWith(registerFrontierSource(w.looks, level, channel, nothing), "channel_misplaced", `${level} ${channel}`);
    value(registerFrontierSource(w.looks, "internet", "proposal", nothing));
    value(registerFrontierSource(w.looks, "documents", "proposal", nothing));
    refusedWith(registerFrontierSource(w.looks, "internet", "proposal", nothing), "frontier_source_registered");
  },

  // canon:dwbk5b — At the internet level the frontier reads looks on a lead, a run's searches and capture attempts, each only to a viewer who may see why it was made
  // canon:nyx5qk — At the internet level, everyone outside a lead's reach is answered as for a lead that does not exist
  // canon:1ddnn4 — Counts of a member's leads and of indeterminate-marker reads are not published; the log's tallies are taken through the viewer's sight
  "at the internet level leads stand beside searches and captures, to those they reach alone, and nothing is counted":
    async (s) => {
      const w = await world(s);
      show(w, "run RUN-1", "ann");
      const write = async (words: string) => written(await ask(w, "ann", recordLead, { words, locator: null })).lead;
      w.clock.advance(DAY);
      const [followed, waiting] = [await write("a towing contract"), await write("a lease")];
      const empty = JSON.stringify(value(await read(w, "bo", { level: "internet" })));
      const emptyWaiting = JSON.stringify(value(await read(w, "bo", { level: "internet", part: "not_looked" })));
      const say = { lead: followed, at: null, state: "looked_absent", result: null, words: "asked the clerk" };
      value(await ask(w, "ann", recordLeadLook, say));
      w.clock.advance(MINUTE);
      const onLead = written(await ask(w, "ann", recordLeadLook, { ...say, state: "looked_indeterminate" })).look.id;
      const level = "internet" as const;
      const run = logged(w, searched(w), "run1");
      w.clock.advance(MINUTE);
      const failed = { kind: "capture", document: null, project: TIPS } as const;
      const attempt = logged(w, absent(w, { level, subject: at(1), authority: failed }), "ann");
      const order = [attempt, run, onLead];
      const whole = value(await read(w, "ann", { level }));
      assert.deepEqual([latest(whole), whole.tally], [order, null]);
      assert.deepEqual(
        lookedOf(whole).map((one) => one.known),
        [[], [], [{ channel: "lead", foundIn: null, throughHunch: false }]],
      );
      for (const limit of [1, 2]) {
        const seen: LookId[] = [];
        let after: string | null = null;
        do {
          const page: FrontierPage = value(await read(w, "ann", { level, limit, after }));
          seen.push(...latest(page));
          after = page.entries.next;
        } while (after !== null);
        assert.deepEqual(seen, order, `by ${limit}`);
      }
      const unlooked = value(await read(w, "ann", { level, part: "not_looked" }));
      assert.deepEqual(
        notLookedOf(unlooked).map((one) => [one.channel, one.subject, one.missing.missing]),
        [["lead", { kind: "lead", lead: waiting, words: "a lease" }, "nobody_looked"]],
      );
      assert.equal(JSON.stringify(value(await read(w, "bo", { level }))), empty);
      assert.equal(JSON.stringify(value(await read(w, "bo", { level, part: "not_looked" }))), emptyWaiting);
      value(await ask(w, "ann", shareLead, { lead: followed, project: TIPS, reason: "ours" }));
      assert.deepEqual(latest(value(await read(w, "cy", { level }))), [attempt, onLead]);
      assert.deepEqual(latest(value(await read(w, "run1", { level }))), [attempt, onLead]);
      assert.deepEqual(latest(value(await read(w, "dee", { level }))), [attempt], "an administrator reads no lead");
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a hidden look changes no entry, order, page or count, and one naming a hidden document gives way to the look before it":
    async (s) => {
      const w = await world(s);
      show(w, "sweep SWP-1", "ann", "bo");
      const [open, shut] = [capture(w, "open"), capture(w, "shut", TIPS)];
      for (const n of [1, 2, 3]) {
        w.clock.advance(MINUTE);
        logged(w, present(w, open, { subject: at(n) }));
      }
      const pages = async (who: CallerName) => {
        const top = value(await read(w, who, { limit: 2 }));
        const rest = value(await read(w, who, { limit: 2, after: top.entries.next }));
        return JSON.stringify([top, rest, value(await read(w, who, { part: "candidates" }))]);
      };
      const [bo, ann] = [await pages("bo"), await pages("ann")];
      for (const n of [1, 4, 5]) {
        w.clock.advance(MINUTE);
        logged(w, present(w, shut, { subject: at(n), state: "partial" }));
      }
      assert.equal(await pages("bo"), bo);
      assert.notEqual(await pages("ann"), ann);
    },

  // canon:arfq6z — What each level's looks record
  // canon:dwbk5b — At the internet level the frontier reads looks on a lead, a run's searches and capture attempts, each only to a viewer who may see why it was made
  "each of a run's searches of the open web stands alone, no reader is asked about it, and it is never one to make again":
    async (s) => {
      const w = await world(s);
      show(w, "run RUN-1", "ann");
      const asked: (readonly LookSubject[])[] = [];
      value(
        registerFrontierSource(w.looks, "internet", "proposal", {
          ...source([]),
          known: (_ctx, subjects) => {
            asked.push(subjects);
            return { ok: true, value: subjects.map(() => null) };
          },
        }),
      );
      const weighed: SubjectSeen[] = [];
      value(
        registerRepairReader(w.looks, "internet", (_ctx, subjects) => {
          weighed.push(...subjects);
          return subjects.map(() => code("newer_reader"));
        }),
      );
      const first = logged(w, searched(w), "run1");
      const second = logged(w, searched(w, { state: "partial" }), "run1");
      const page = value(await read(w, "ann", { level: "internet" }));
      assert.deepEqual(latest(page), [second, first]);
      assert.deepEqual(
        lookedOf(page).map((one) => [one.candidate, one.repair, one.known]),
        [1, 2].map(() => [false, null, []]),
      );
      assert.ok(asked.every((subjects) => subjects.length === 0));
      assert.deepEqual(weighed, []);
      // Among them, what the reader answers of an address stays that address's.
      const address = logged(
        w,
        absent(w, { level: "internet", subject: at(1), authority: { kind: "run", act: id("RUN-1") } }),
        "run1",
      );
      const third = logged(w, searched(w), "run1");
      const mixed = value(await read(w, "ann", { level: "internet" }));
      assert.deepEqual(
        lookedOf(mixed).map((one) => [one.latest.id, one.repair]),
        [
          [third, null],
          [address, "newer_reader"],
          [second, null],
          [first, null],
        ],
      );
      assert.deepEqual(weighed, [at(1)]);
      assert.deepEqual(latest(value(await read(w, "ann", { level: "internet", part: "candidates" }))), [address]);
    },

  "a described subject whose words are gone stands alone, and no reader is asked about it": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    const asked: (readonly LookSubject[])[] = [];
    value(
      registerFrontierSource(w.looks, "documents", "proposal", {
        ...source([]),
        known: (_ctx, subjects) => {
          asked.push(subjects);
          return { ok: true, value: subjects.map(() => null) };
        },
      }),
    );
    const weighed: (readonly SubjectSeen[])[] = [];
    value(
      registerRepairReader(w.looks, "documents", (_ctx, subjects) => {
        weighed.push(subjects);
        return subjects.map(() => null);
      }),
    );
    const search: LookSubject = { kind: "described", words: "the towing contract" };
    const [first, second] = [logged(w, absent(w, { subject: search })), logged(w, absent(w, { subject: search }))];
    assert.deepEqual(latest(value(await read(w, "ann"))), [second]);
    value(await ask(w, "ann", expungeWords, { item: { look: second }, ground: { ground: "unlawful_to_hold" } }));
    const page = value(await read(w, "ann"));
    assert.deepEqual([latest(page), page.tally?.looked_absent], [[second, first], 2]);
    assert.deepEqual([asked.at(-1), weighed.at(-1)], [[search], [search]]);
  },

  "a level, a part or a position that is none is refused": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    for (const n of [1, 2]) logged(w, absent(w, { subject: at(n) }));
    refusedWith(await read(w, "ann", { level: "attic" }), "level_unknown");
    refusedWith(await read(w, "ann", { part: "all" }), "part_unknown");
    const { next } = value(await read(w, "ann", { limit: 1 })).entries;
    assert.ok(next !== null);
    const wrong: readonly [CallerName, Asked][] = [
      ["ann", { after: "" }],
      ["ann", { after: "[]" }],
      ["ann", { after: JSON.stringify(["looked", "documents", 1, "look-0"]) }],
      ["ann", { after: next, part: "candidates" }],
      ["ann", { after: next, level: "content" }],
      ["bo", { after: next }],
      ["ann", { after: JSON.stringify(["not_looked", "documents", "held", null]), part: "not_looked" }],
      [
        "bo",
        { after: JSON.stringify(["not_looked", "internet", "lead", "LEAD-1"]), part: "not_looked", level: "internet" },
      ],
    ];
    for (const [who, given] of wrong)
      refusedWith(await read(w, who, given), "position_malformed", JSON.stringify(given));
    assert.equal(latest(value(await read(w, "ann", { limit: 0 }))).length, 1);
    refusedWith(await read(w, "scheduler"), "class_refused");
  },

  "a tally stops at its bound and says so": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    const fill = (from: number, to: number) =>
      value(
        inTx(w, (tx) => {
          for (let n = from; n < to; n += 1)
            value(appendLook(w.looks, tx, w.ctx.scheduler, absent(w, { subject: at(n) })));
          return { ok: true as const, value: true };
        }),
      );
    fill(0, TALLY_MAX);
    const counted = { present: 0, partial: 0, looked_absent: TALLY_MAX, looked_indeterminate: 0 };
    assert.deepEqual(value(await read(w, "ann", { limit: 1 })).tally, { ...counted, bounded: false });
    fill(TALLY_MAX, TALLY_MAX + 1);
    assert.deepEqual(value(await read(w, "ann", { limit: 1 })).tally, { ...counted, bounded: true });
  },
});
