// The reads a package asks of the log: when it was opened, the looks under an authority, how subjects stand, and what
// can be said of a capture's text.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type CaptureSubject,
  LOOKS_PAGE_MAX,
  type LookGiven,
  type LookId,
  type LookSubject,
  logOpened,
  looksUnder,
  readLook,
  recordLead,
  recordLeadLook,
  type SubjectAsked,
  subjectsLooked,
  type TextState,
  textStates,
} from "../../contract.ts";
import {
  absent,
  append,
  ask,
  type CallerName,
  type Captured,
  capture,
  code,
  DAY,
  digest,
  id,
  idsOf,
  instant,
  logged,
  MINUTE,
  OPENED,
  onPage,
  present,
  purgeDocument,
  purged,
  refusedWith,
  remove,
  show,
  TIPS,
  value,
  type World,
  world,
  written,
} from "./support.ts";

const SWEEP = { kind: "sweep", act: id("SWP-1") } as const;
const ADDRESS: LookSubject = { kind: "address", address: "https://clerk.example.gov/minutes" };

const asked = <S extends LookSubject>(subject: S, entered: Instant | null = null): SubjectAsked<S> => ({
  subject,
  entered,
  trace: "none",
});

const standing = (w: World, who: CallerName = "ann", level: LookGiven["level"] = "documents") => {
  const [found] = subjectsLooked(w.looks, w.ctx[who], level, [asked(ADDRESS)]);
  return found?.looked === true ? found : null;
};

/** The state of one capture's text, as a caller is answered it. */
function textOf(w: World, held: Pick<Captured, "capture">, who: CallerName = "ann", entered: Instant | null = null) {
  const subject: CaptureSubject = { kind: "capture", capture: held.capture };
  const [state] = textStates(w.looks, w.ctx[who], [asked(subject, entered)]);
  return state as TextState | null;
}

/** Records a reading of a capture's text, or its indexing. */
function text(w: World, held: Captured, what: "extraction" | "derivation", given: Partial<LookGiven>): LookId {
  w.clock.advance(MINUTE);
  const passage = { document: held.document, extent: onPage(1) };
  const found = given.state === "present" || given.state === "partial";
  return logged(
    w,
    absent(w, {
      level: "content",
      authority:
        what === "extraction"
          ? { kind: "extraction", document: held.document }
          : { kind: "derivation", from: [held.document] },
      subject: { kind: "capture", capture: held.capture },
      result: found ? { kind: "passage", passage } : null,
      ...given,
    }),
  );
}

export const Cases = casesObject({
  // canon:kj10z9 — A hidden project's run never moves the earliest-look date
  // canon:jxz31e — The date of the first recorded look at a level is the same for every viewer
  "the log is opened once, at its first start, and no look or restart moves it": async (s) => {
    const w = await world(s);
    const opened = { first: instant(OPENED), since: instant(OPENED) };
    assert.deepEqual(logOpened(w.looks), opened);
    w.clock.advance(DAY);
    logged(w, absent(w, { at: instant(OPENED - DAY) }));
    const again = await world(s, { startedAt: OPENED + DAY });
    assert.deepEqual(logOpened(again.looks), opened);
  },

  // canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
  // canon:t3e882 — A subject with no recorded look has three possible causes, read in order
  "a purge of the whole store clears the log and opens it again from that instant, with no restart": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "scheduler");
    const look = logged(w, absent(w));
    w.clock.advance(DAY);
    const held = capture(w, "minutes");
    await purgeDocument(w, held);
    assert.equal(readLook(w.looks, w.ctx.scheduler, look).ok, true, "purging a document clears no look");
    assert.deepEqual(logOpened(w.looks).since, instant(OPENED));
    await purged(w, { form: "whole" });
    refusedWith(readLook(w.looks, w.ctx.scheduler, look), "look_unknown");
    assert.deepEqual(logOpened(w.looks), { first: instant(OPENED), since: instant(OPENED + DAY) });
    const between = asked(ADDRESS, instant(OPENED + DAY / 2));
    const [missing] = subjectsLooked(w.looks, w.ctx.scheduler, "documents", [between]);
    assert.deepEqual(missing, {
      looked: false,
      missing: { missing: "undetermined", notRuledOut: ["purged", "nobody_looked"], atOpening: false },
    });
    logged(w, absent(w));
  },

  // canon:t3e882 — A subject with no recorded look has three possible causes, read in order
  "a purge of the whole store made before looks first started is no purge of the log": async (s) => {
    const w = await world(s, { startedAt: OPENED - 5 * DAY, purgedBefore: 5 * DAY });
    assert.deepEqual(logOpened(w.looks), { first: instant(OPENED), since: instant(OPENED) });
    const [missing] = subjectsLooked(w.looks, w.ctx.ann, "documents", [asked(ADDRESS, instant(OPENED - 10 * DAY))]);
    assert.deepEqual(missing, {
      looked: false,
      missing: { missing: "nobody_looked", notRuledOut: ["nobody_looked"], atOpening: false },
    });
  },

  "the looks under an authority are read oldest first, a page at a time, the hidden ones leaving no gap": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann", "bo");
    show(w, "sweep SWP-2", "ann");
    const [open, shut] = [capture(w, "open"), capture(w, "shut", TIPS)];
    const seen: LookId[] = [];
    const hidden: LookId[] = [];
    for (let n = 0; n < 5; n += 1) {
      w.clock.advance(MINUTE);
      seen.push(logged(w, present(w, open)));
      hidden.push(logged(w, present(w, shut)));
    }
    const page = (after: string | null, limit: number, who: CallerName = "bo") =>
      looksUnder(w.looks, w.ctx[who], SWEEP, after, limit);
    const first = value(page(null, 3));
    assert.deepEqual([idsOf(first.items), first.next], [seen.slice(0, 3), seen[2]]);
    const second = value(page(first.next, 3));
    assert.deepEqual([idsOf(second.items), second.next], [seen.slice(3), null]);
    assert.equal(value(page(seen[2] ?? null, 2)).next, null, "a hidden look after the last is not told of");
    assert.equal(value(page(null, 0)).items.length, 1);
    assert.equal(value(page(null, 1e6, "ann")).items.length, 10);
    const elsewhere = logged(w, absent(w, { authority: { kind: "sweep", act: id("SWP-2") } }));
    for (const after of ["look-0", "", hidden[0] as string, elsewhere])
      refusedWith(page(after, 3), "position_malformed", after);
    assert.deepEqual(value(looksUnder(w.looks, w.ctx.ann, { kind: "sweep", act: id("") }, null, 3)).items, []);
  },

  "a look of an id that is none, or of another's lead, is unknown": async (s) => {
    const w = await world(s);
    const { lead } = written(await ask(w, "ann", recordLead, { words: "a towing contract", locator: null }));
    const say = { lead, at: null, state: "looked_absent", result: null, words: "asked the clerk" };
    const told = written(await ask(w, "ann", recordLeadLook, say)).look.id;
    assert.equal(value(readLook(w.looks, w.ctx.ann, told)).id, told);
    for (const look of ["look-0" as LookId, told])
      assert.deepEqual(readLook(w.looks, w.ctx.bo, look), { ok: false, code: "look_unknown" });
  },

  // canon:de8atk — "Last verified" and "source unreachable since" are read from the looks
  // canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
  // canon:qrmz9n — An indeterminate result never inherits a definite result's lifetime
  "last verified is the latest find, and unreachable since the earliest look after it that could not reach the source":
    async (s) => {
      const w = await world(s);
      show(w, "sweep SWP-1", "ann");
      const held = capture(w, "minutes");
      const at = (minutes: number) => instant(OPENED + minutes * MINUTE);
      const unsure = (minutes: number, condition: string | null, governed = false) => {
        w.clock.advance(MINUTE);
        const given = { at: at(minutes), state: "looked_indeterminate", governed } as const;
        return logged(w, absent(w, { ...given, condition: condition === null ? null : code(condition) }));
      };
      w.clock.advance(60 * MINUTE);
      unsure(1, "source_unreachable");
      assert.deepEqual([standing(w)?.lastVerified, standing(w)?.unreachableSince], [null, at(1)]);
      logged(w, present(w, held, { at: at(2) }));
      assert.deepEqual([standing(w)?.lastVerified, standing(w)?.unreachableSince], [at(2), null]);
      value(append(w, present(w, held, { at: at(3), change: "unchanged" })));
      unsure(4, "application_shell");
      unsure(5, "no_reader");
      unsure(6, "text_undetermined");
      unsure(7, "source_unreachable", true);
      unsure(8, null);
      assert.deepEqual([standing(w)?.lastVerified, standing(w)?.unreachableSince], [at(3), null]);
      unsure(9, "source_unreachable");
      const last = unsure(10, "source_unreachable");
      assert.deepEqual(
        [standing(w)?.latest.id, standing(w)?.lastVerified, standing(w)?.unreachableSince],
        [last, at(3), at(9)],
      );
    },

  // canon:r6qz6p — A statement of absence names the search level it was found at
  // canon:q6he54 — An absence is never generalized without an authority for the generalization
  "subjects are answered in the order asked, each from the looks at it and at the level asked alone": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    const held = capture(w, "minutes");
    const passage = (page: number) =>
      ({ kind: "passage", passage: { document: held.document, extent: onPage(page) } }) as const;
    const swapped = {
      kind: "passage",
      passage: { extent: { page: 0, ref: "page 1", kind: "pdf-page" }, document: held.document },
    } as const;
    const reference = (document: typeof held.document) =>
      ({ kind: "reference", reference: "the clerk", document }) as const;
    const other = capture(w, "agenda");
    const looks = [
      logged(w, absent(w, { subject: passage(1) })),
      logged(w, absent(w, { subject: reference(held.document) })),
      logged(w, absent(w, { subject: { kind: "described", words: "the towing contract" } })),
    ];
    logged(w, absent(w, { subject: ADDRESS, level: "internet" }));
    const late = instant(OPENED + DAY);
    const answers = subjectsLooked(w.looks, w.ctx.ann, "documents", [
      asked(ADDRESS, late),
      asked(swapped),
      asked(passage(2), late),
      asked(reference(held.document)),
      asked(reference(other.document), late),
      asked({ kind: "described", words: "the towing contract" }),
      asked({ kind: "described", words: "the Towing contract" }, late),
      asked({ kind: "address", address: "https://clerk.example.gov/" }, late),
    ]);
    const nobody = { missing: "nobody_looked", notRuledOut: ["nobody_looked"], atOpening: false };
    assert.deepEqual(
      answers.map((one) => (one.looked ? one.latest.id : one.missing)),
      [nobody, looks[0], nobody, looks[1], nobody, looks[2], nobody, nobody],
    );
    const many = new Array(LOOKS_PAGE_MAX + 1).fill(asked(ADDRESS));
    assert.throws(() => subjectsLooked(w.looks, w.ctx.ann, "documents", many));
    assert.equal(subjectsLooked(w.looks, w.ctx.ann, "documents", many.slice(1)).length, LOOKS_PAGE_MAX);
  },

  "of two looks made at one instant the one recorded last is the latest": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann");
    logged(w, absent(w));
    const last = logged(w, absent(w, { state: "looked_indeterminate" }));
    assert.equal(standing(w)?.latest.id, last);
  },

  // canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
  "a capture's text reads by its latest reading and its latest indexing": async (s) => {
    const w = await world(s);
    const held = capture(w, "minutes");
    const bound = { bound: code("page_limit"), limit: 40 };
    const steps: readonly [string, "extraction" | "derivation", Partial<LookGiven>, TextState][] = [
      ["read, not known to be indexed", "extraction", { state: "present" }, { state: "undetermined", missing: null }],
      ["indexed whole", "derivation", { state: "present" }, { state: "indexed_whole" }],
      ["indexed to a bound", "derivation", { state: "partial", bound }, { state: "indexed_part", bound }],
      ["read in part", "extraction", { state: "partial" }, { state: "indexed_part", bound }],
      ["indexed all that was read", "derivation", { state: "present" }, { state: "indexed_part", bound: null }],
      [
        "read again and not made out",
        "extraction",
        { state: "looked_indeterminate", condition: "text_undetermined" },
        { state: "not_indexed", why: "text_undetermined" },
      ],
      ["holds no text", "extraction", { state: "looked_absent" }, { state: "not_indexed", why: "no_text" }],
      ["read whole", "extraction", { state: "present" }, { state: "indexed_whole" }],
      ["nothing to index", "derivation", { state: "looked_absent" }, { state: "not_indexed", why: "no_text" }],
      [
        "the index could not take it",
        "derivation",
        { state: "looked_indeterminate", condition: code("index_failed") },
        { state: "not_indexed", why: code("index_failed") },
      ],
      ["tried and not said why", "extraction", { state: "looked_indeterminate" }, { state: "not_indexed", why: null }],
    ];
    for (const [label, what, given, expected] of steps) {
      text(w, held, what, given);
      assert.deepEqual(textOf(w, held), expected, label);
    }
    show(w, "request REQ-1", "ann");
    logged(w, {
      ...present(w, held, { level: "content", subject: { kind: "capture", capture: held.capture } }),
      authority: { kind: "request", act: id("REQ-1") },
    });
    assert.deepEqual(
      textOf(w, held),
      { state: "not_indexed", why: null },
      "a look under another authority is not read",
    );
  },

  // canon:ny4mmn — Where the causes cannot be excluded, the answer is undetermined and names them on the row
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a capture nobody tried to read, one held out of use, and one the caller may not see": async (s) => {
    const w = await world(s);
    const held = capture(w, "minutes");
    const late = instant(OPENED + DAY);
    assert.deepEqual(textOf(w, held, "bo", late), { state: "not_extracted" });
    assert.deepEqual(textOf(w, held, "bo", instant(OPENED)), {
      state: "undetermined",
      missing: { missing: "undetermined", notRuledOut: ["before_log", "nobody_looked"], atOpening: true },
    });
    text(w, held, "extraction", { state: "present" });
    text(w, held, "derivation", { state: "present" });
    w.held.set(held.document, { use: "held", code: code("awaiting_verdict") });
    assert.deepEqual(textOf(w, held), { state: "held", code: "awaiting_verdict" });
    // The same bytes in use under another home are read there, by who sees it.
    capture(w, "held twice");
    const twice = capture(w, "held twice", TIPS);
    w.held.set(twice.document, { use: "held", code: code("awaiting_verdict") });
    assert.deepEqual(textOf(w, twice, "ann", late), { state: "not_extracted" });
    w.held.delete(held.document);
    assert.deepEqual(textOf(w, held), { state: "indexed_whole" });
    const shut = capture(w, "shut", TIPS);
    assert.deepEqual(textOf(w, shut, "ann", late), { state: "not_extracted" });
    assert.equal(textOf(w, shut, "bo", late), null);
    assert.equal(textOf(w, { capture: digest("never held") }, "bo", late), null);
    remove(w, held);
    assert.equal(textOf(w, held), null);
    const many = new Array(LOOKS_PAGE_MAX + 1).fill(asked({ kind: "capture", capture: held.capture }));
    assert.throws(() => textStates(w.looks, w.ctx.ann, many));
  },
});
