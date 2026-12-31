// The one place a look is recorded: what a row carries, every refusal, routine revisits counted and not logged, and an
// earlier look answered by a later find.
import assert from "node:assert/strict";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AnsweredPosition,
  answeredAfter,
  appendLook,
  LOOK_PART_MAX,
  LOOK_WORDS_MAX,
  type LookGiven,
  type LookRefused,
  type LookSubject,
  looksUnder,
  readLook,
  recordLead,
  recordLeadLook,
  subjectsLooked,
} from "../../contract.ts";
import {
  absent,
  append,
  ask,
  type CallerName,
  capture,
  code,
  id,
  instant,
  inTx,
  logged,
  MINUTE,
  OPENED,
  onPage,
  present,
  purgeDocument,
  purged,
  refusedWith,
  SECOND,
  searched,
  show,
  TIPS,
  value,
  type World,
  world,
  written,
} from "./support.ts";

const ADDRESS: LookSubject = { kind: "address", address: "https://clerk.example.gov/minutes" };
const RUN = { kind: "run", act: id("RUN-1") } as const;

/** Every look answered so far, as the pair of the earlier look and the find. */
const answered = (w: World) => answeredAfter(w.looks, null, 200).answered.map((one) => [one.earlier, one.found]);

const standing = (w: World, who: CallerName = "scheduler", level: LookGiven["level"] = "documents") => {
  const [found] = subjectsLooked(w.looks, w.ctx[who], level, [{ subject: ADDRESS, entered: null, trace: "none" }]);
  return found?.looked === true ? found : null;
};

export const Cases = casesObject({
  // canon:5hfczm — What a row of the log carries
  "a look is read back as it was given, by the call that made it": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "scheduler", "bo");
    const held = capture(w, "minutes");
    const given: LookGiven = {
      at: instant(OPENED - MINUTE),
      level: "content",
      authority: { kind: "sweep", act: id("SWP-1") },
      subject: { kind: "passage", passage: { document: held.document, extent: onPage(2) } },
      state: "partial",
      governed: true,
      condition: code("two_pages_dark"),
      bound: { bound: code("page_limit"), limit: 40 },
      result: { kind: "passage", passage: { document: held.document, extent: onPage(1) } },
      change: "changed",
      detail: { code: code("text_tried"), values: { read: 1, whole: false, stands: code("part"), pagesUnread: null } },
    };
    const look = logged(w, given);
    assert.deepEqual(value(readLook(w.looks, w.ctx.bo, look)), {
      ...given,
      id: look,
      by: "scheduler",
      class: "scheduler",
      endsRun: false,
      revisits: 0,
      lastSeen: null,
      purged: [],
    });
  },

  // canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
  "a look is recorded in the capture's own transaction, and is undone with it": async (s) => {
    const w = await world(s);
    const kept = inTx(w, (tx) => {
      const held = capture(w, "minutes", undefined, tx);
      const authority = { kind: "capture", document: held.document } as const;
      return appendLook(w.looks, tx, w.ctx.ann, present(w, held, { authority, change: "first" }));
    });
    assert.equal(value(kept).logged, "row");
    assert.equal(standing(w)?.latest.by, "ann");
    inTx(w, (tx) => {
      value(appendLook(w.looks, tx, w.ctx.ann, absent(w, { change: "gone" })));
      return { ok: false as const, code: "undone" as const };
    });
    assert.equal(standing(w)?.latest.state, "present");
  },

  // canon:p832q6 — No transaction spans two scopes
  "a transaction open in another scope is a defect": async (s) => {
    const w = await world(s);
    const from = { producedBy: { component: "@civicsmith/slice-steps", version: "1" }, actor: "ann" };
    assert.throws(() =>
      transact(w.stepsStore, from as Parameters<typeof transact>[1], (tx) =>
        appendLook(w.looks, tx, w.ctx.scheduler, absent(w)),
      ),
    );
  },

  "a look of the wrong shape is refused, and nothing is written": async (s) => {
    const w = await world(s);
    const wrong: Readonly<Record<string, object>> = {
      "later than now": { at: instant(OPENED + 1) },
      "no instant": { at: "yesterday" },
      "no level": { level: "attic" },
      "no state": { state: "never_looked" },
      "a blank address": { subject: { kind: "address", address: "  " } },
      "words past the limit": { subject: { kind: "described", words: "w".repeat(LOOK_WORDS_MAX + 1) } },
      "blank words": { subject: { kind: "described", words: "" } },
      "a digest that is none": { subject: { kind: "capture", capture: "abc" as Sha256Hex } },
      "a lead": { authority: { kind: "lead", lead: "LEAD-1" } },
      "a derivation from no document": { authority: { kind: "derivation", from: [] } },
      "a bound of nothing": { bound: { bound: "page_limit", limit: 0 } },
      "a bound's name in words": { bound: { bound: "Page limit", limit: 1 } },
      "a detail in words": { detail: { code: "the clerk refused", values: {} } },
      "a detail's text in words": { detail: { code: "refused", values: { why: "the clerk refused" } } },
      "a detail's name in words": { detail: { code: "refused", values: { "the clerk": 1 } } },
      "a condition in words": { state: "looked_indeterminate", condition: "the clerk refused" },
      "the log's own condition": { state: "looked_indeterminate", condition: "nothing_named" },
      "a change that is none": { change: "moved" },
      "a result that is none": { state: "partial", result: { kind: "folder", id: "x" } },
    };
    assert.throws(() => append(w, absent(w), "away"), TypeError, "a member who is away writes nothing");
    for (const [label, given] of Object.entries(wrong))
      refusedWith(append(w, { ...absent(w), ...given } as LookGiven), "look_malformed", label);
    // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
    const [long, documents] = ["é".repeat(LOOK_PART_MAX / 2), new Array<Id<string>>(20_000).fill(id("DOC-2026-0001"))];
    const past: Readonly<Record<string, Partial<LookGiven>>> = {
      address: { subject: { kind: "address", address: long } },
      reference: { subject: { kind: "reference", reference: long, document: id("DOC-2026-0001") } },
      extent: {
        subject: {
          kind: "passage",
          passage: {
            document: id("DOC-2026-0001"),
            extent: { kind: "doc-part", ref: "part", part: long, element: "footnote 1" },
          },
        },
      },
      result: { state: "partial", result: { kind: "address", address: long } },
      act: { authority: { kind: "sweep", act: id(long) } },
      derivation: {
        authority: { kind: "derivation", from: documents.map((one, at) => id(`${one}-${at}`)) },
      },
      detail: {
        detail: { code: code("read"), values: Object.fromEntries(documents.map((_, at) => [`pages_${at}`, at])) },
      },
    };
    for (const [label, given] of Object.entries(past))
      refusedWith(append(w, absent(w, given)), "look_malformed", label);
    assert.equal(standing(w), null);
    const longest = "a".repeat(LOOK_PART_MAX - JSON.stringify({ kind: "address", address: "" }).length);
    const whole = {
      state: "partial",
      subject: { kind: "address", address: longest },
      result: { kind: "address", address: longest },
    } as const;
    assert.equal(value(append(w, absent(w, whole))).logged, "row", "a row holds every part at its limit");
    assert.equal(
      value(append(w, absent(w, { subject: { kind: "described", words: "𝒘".repeat(LOOK_WORDS_MAX) } }))).logged,
      "row",
    );
  },

  // canon:7mz2pk — An absence with no authority behind it is not recordable
  "a look with no authority, or one with a blank id, is refused": async (s) => {
    const w = await world(s);
    const unnamed: readonly unknown[] = [
      null,
      { act: "SWP-1" },
      { kind: "sweep", act: " " },
      { kind: "link", document: "" },
      { kind: "extraction" },
      { kind: "derivation", from: ["DOC-2026-0001", ""] },
      { kind: "capture", document: null, project: "" },
    ];
    for (const authority of unnamed)
      refusedWith(
        append(w, absent(w, { authority } as Partial<LookGiven>)),
        "authority_unnamed",
        JSON.stringify(authority),
      );
  },

  // canon:xsbbax — A machine's look for a run is recorded under the run, and its "present" with nothing named is indeterminate
  // canon:x2ecqv — A member's own search, view or read is not an observation
  "the assistant looks under its own run alone, and nobody but it and the scheduler under a run": async (s) => {
    const w = await world(s);
    show(w, "run RUN-1", "scheduler");
    refusedWith(append(w, absent(w), "run1"), "run_owed");
    refusedWith(append(w, absent(w, { authority: { kind: "run", act: id("RUN-2") } }), "run1"), "run_owed");
    refusedWith(append(w, absent(w, { authority: RUN }), "ann"), "run_not_theirs");
    refusedWith(append(w, absent(w, { authority: RUN }), "operator"), "run_not_theirs");
    value(append(w, absent(w, { authority: RUN }), "run1"));
    value(append(w, absent(w, { authority: RUN }), "scheduler"));
  },

  // canon:xsbbax — A machine's look for a run is recorded under the run, and its "present" with nothing named is indeterminate
  "the assistant's present that names nothing is recorded as one that could not tell": async (s) => {
    const w = await world(s);
    show(w, "run RUN-1", "scheduler");
    const answer = value(append(w, absent(w, { authority: RUN, state: "present" }), "run1"));
    assert.ok(answer.logged === "row");
    assert.equal(answer.state, "looked_indeterminate");
    const look = value(readLook(w.looks, w.ctx.scheduler, answer.look));
    assert.deepEqual([look.state, look.condition], ["looked_indeterminate", "nothing_named"]);
  },

  // canon:arfq6z — What each level's looks record
  "a run's search of the open web is kept with its engine and how it came out, and no words given beside them": async (
    s,
  ) => {
    const w = await world(s);
    show(w, "run RUN-1", "ann");
    const withWords = { kind: "web_search", engine: null, words: "towing contract" } as unknown as LookGiven["subject"];
    const refused = { state: "looked_indeterminate", condition: code("search_refused") } as const;
    const came = [
      logged(w, searched(w, { state: "partial" }), "run1"),
      logged(w, searched(w), "run1"),
      logged(w, searched(w, { subject: withWords, ...refused }), "run1"),
    ];
    const exa = { kind: "web_search", engine: "exa" };
    assert.deepEqual(
      came.map((look) => {
        const { at, subject, state, condition, result } = value(readLook(w.looks, w.ctx.ann, look));
        return [at, subject, state, condition, result];
      }),
      [
        [instant(OPENED), exa, "partial", null, null],
        [instant(OPENED), exa, "looked_absent", null, null],
        [instant(OPENED), { kind: "web_search", engine: null }, "looked_indeterminate", "search_refused", null],
      ],
    );
  },

  // canon:arfq6z — What each level's looks record
  // canon:q6he54 — An absence is never generalized without an authority for the generalization
  "a run's searches of the open web are never one subject: each writes a row, and none answers another": async (s) => {
    const w = await world(s);
    const sought = [logged(w, searched(w), "run1"), logged(w, searched(w), "run1")];
    w.clock.advance(MINUTE);
    sought.push(logged(w, searched(w, { state: "partial" }), "run1"));
    logged(w, searched(w, { at: instant(OPENED) }), "run1");
    assert.equal(new Set(sought).size, 3);
    assert.deepEqual(answered(w), []);
  },

  // canon:arfq6z — What each level's looks record
  // canon:d7c9f2 — The observation log records where a search went, and is never a transcript
  "what a run looked for in words is refused at every level, and so is a search of the open web that says too much":
    async (s) => {
      const w = await world(s);
      const subject = { kind: "described", words: "the towing contract" } as const;
      for (const level of ["internet", "documents", "content", "meaning"] as const)
        for (const who of ["run1", "scheduler"] as const)
          refusedWith(append(w, absent(w, { level, authority: RUN, subject }), who), "run_words", level);
      const held = capture(w, "minutes");
      const reference = { kind: "reference", reference: "the towing contract", document: held.document } as const;
      for (const who of ["run1", "scheduler"] as const)
        refusedWith(
          append(w, absent(w, { level: "internet", authority: RUN, subject: reference }), who),
          "run_words",
          "a reference",
        );
      value(append(w, absent(w, { level: "meaning", authority: RUN, subject: reference }), "run1"));
      const result = { kind: "capture", capture: held.capture } as const;
      const table: readonly [string, Partial<LookGiven>, LookRefused][] = [
        ["another level", { level: "documents" }, "look_malformed"],
        ["a result", { state: "partial", result }, "look_malformed"],
        ["a change", { state: "partial", change: "first" }, "look_malformed"],
        ["an engine in words", { subject: { kind: "web_search", engine: code("the towing one") } }, "look_malformed"],
        [
          "an engine in words joined by dots",
          { subject: { kind: "web_search", engine: code("a.b") } },
          "look_malformed",
        ],
        ["a bound", { bound: { bound: code("results"), limit: 10 } }, "look_malformed"],
        ["a detail", { detail: { code: code("searched"), values: {} } }, "look_malformed"],
        ["no engine said", { subject: { kind: "web_search" } as LookGiven["subject"] }, "look_malformed"],
        ["present", { state: "present" }, "present_unnamed"],
        ["refused, as nothing found", { condition: code("search_refused") }, "condition_misread"],
        ["refused, as found", { state: "partial", condition: code("search_refused") }, "condition_misread"],
        ["failed, without why", { state: "looked_indeterminate" }, "condition_misread"],
      ];
      for (const [label, given, refused] of table) refusedWith(append(w, searched(w, given), "run1"), refused, label);
      refusedWith(append(w, searched(w, { authority: { kind: "step", act: id("STP-1") } }), "ann"), "run_owed");
      refusedWith(append(w, searched(w), "ann"), "run_not_theirs");
    },

  // canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
  // canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
  // canon:k02as2 — A shell's match never reads "unchanged"
  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  // canon:m8ym60 — A look recorded as present names what it found, or is refused
  "a look that claims what its condition, change or result denies is refused, and every other is taken": async (s) => {
    const w = await world(s);
    const held = capture(w, "minutes");
    const states = ["present", "partial", "looked_absent", "looked_indeterminate"] as const;
    type Taken = LookRefused | "taken";
    const table: readonly [string, Partial<LookGiven>, readonly [Taken, Taken, Taken, Taken]][] = [
      ["nothing said", {}, ["taken", "taken", "taken", "taken"]],
      ["governed", { governed: true }, ["governed_definite", "taken", "governed_definite", "taken"]],
      ["a shell", { condition: "application_shell" }, ["shell_misread", "shell_misread", "shell_misread", "taken"]],
      [
        "unreachable",
        { condition: "source_unreachable" },
        ["condition_misread", "condition_misread", "condition_misread", "taken"],
      ],
      [
        "no reader",
        { condition: "no_reader" },
        ["condition_misread", "condition_misread", "condition_misread", "taken"],
      ],
      ["no text", { condition: "text_undetermined" }, ["condition_misread", "taken", "condition_misread", "taken"]],
      ["gone", { change: "gone" }, ["change_misread", "change_misread", "taken", "change_misread"]],
      ["changed", { change: "changed" }, ["taken", "taken", "change_misread", "taken"]],
      ["first", { change: "first" }, ["taken", "taken", "change_misread", "taken"]],
    ];
    for (const [label, given, answers] of table)
      states.forEach((state, at) => {
        const result = state === "looked_absent" ? null : ({ kind: "capture", capture: held.capture } as const);
        const outcome = append(w, absent(w, { state, result, ...given }));
        assert.equal(outcome.ok ? "taken" : outcome.code, answers[at], `${label}, ${state}`);
      });
    const shell = { condition: "application_shell", change: "unchanged", state: "looked_indeterminate" } as const;
    refusedWith(append(w, absent(w, shell)), "shell_misread");
    refusedWith(append(w, absent(w, { state: "present" })), "present_unnamed");
    refusedWith(append(w, present(w, held, { state: "looked_absent" })), "absent_named");
    // canon:qfja78 — A partial look names what was obtained where it can, and says so where nothing can be named
    assert.equal(value(append(w, absent(w, { state: "partial" }))).logged, "row");
  },

  // canon:5j76j9 — First looks and transitions are logged; a routine revisit that finds nothing changed writes no row
  "a routine revisit is counted on the row it repeats; every other look writes a row": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "scheduler");
    const held = capture(w, "minutes");
    const first = logged(w, present(w, held, { change: "first" }));
    w.clock.advance(MINUTE);
    const at = instant(w.clock.now());
    assert.deepEqual(value(append(w, present(w, held, { change: "unchanged" }))), { logged: "counted", lastSeen: at });
    const row = value(readLook(w.looks, w.ctx.scheduler, first));
    assert.deepEqual([row.at, row.revisits, row.lastSeen], [instant(OPENED), 1, at]);
    // One handed over late, made before the last, is counted and moves nothing back.
    const late = present(w, held, { change: "unchanged", at: instant(OPENED + SECOND) });
    assert.deepEqual(value(append(w, late)), { logged: "counted", lastSeen: at });
    assert.deepEqual(value(readLook(w.looks, w.ctx.scheduler, first)).revisits, 2);
    for (const look of [
      present(w, held, { change: "changed" }),
      absent(w, { state: "looked_indeterminate", governed: true }),
      present(w, held, { change: "unchanged" }),
      absent(w, { change: "gone" }),
      present(w, held, { change: "unchanged" }),
      present(w, held, { change: "unchanged", authority: { kind: "watch", act: id("WCH-1") } }),
      present(w, held, { change: "unchanged", level: "internet" }),
    ])
      logged(w, look);
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a routine revisit of a subject whose last look names something purged writes a row of its own": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "scheduler", "ann");
    const old = capture(w, "minutes");
    logged(w, present(w, old));
    await purgeDocument(w, old);
    const again = capture(w, "minutes");
    const look = logged(w, present(w, again, { change: "unchanged" }));
    assert.equal(standing(w, "ann")?.latest.id, look);
  },

  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a routine revisit is counted only on a row naming the same things, so a hidden look moves no row others see": async (
    s,
  ) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "ann", "bo");
    const [open, shut] = [capture(w, "open"), capture(w, "shut", TIPS)];
    const revisit = (held: typeof open) => {
      w.clock.advance(MINUTE);
      return present(w, held, { change: "unchanged" });
    };
    const first = logged(w, present(w, open));
    const before = standing(w, "bo");
    const hidden = logged(w, revisit(shut));
    assert.deepEqual(standing(w, "bo"), before);
    assert.equal(standing(w, "ann")?.latest.id, hidden);
    // The hidden row being the last, one they may see is counted on theirs.
    assert.equal(value(append(w, revisit(open))).logged, "counted");
    const now = standing(w, "bo");
    assert.deepEqual([now?.latest.id, now?.latest.revisits, now?.lastVerified], [first, 1, instant(w.clock.now())]);
    assert.equal(value(append(w, revisit(shut))).logged, "counted");
    assert.deepEqual(standing(w, "bo"), now);
    // A look that found nothing names nothing they may not see, so it still stands between two finds.
    logged(w, absent(w, { change: "gone" }));
    logged(w, revisit(open));
  },

  "found by one authority, gone to another, found again by the first: the first row says when it was last seen": async (
    s,
  ) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "scheduler");
    show(w, "watch WCH-1", "scheduler");
    const held = capture(w, "minutes");
    const first = logged(w, present(w, held));
    w.clock.advance(MINUTE);
    const gone = logged(w, absent(w, { change: "gone", authority: { kind: "watch", act: id("WCH-1") } }));
    assert.equal(standing(w)?.latest.id, gone);
    w.clock.advance(MINUTE);
    value(append(w, present(w, held, { change: "unchanged" })));
    const now = standing(w);
    assert.deepEqual(
      [now?.latest.id, now?.latest.lastSeen, now?.lastVerified],
      [first, instant(w.clock.now()), instant(w.clock.now())],
    );
  },

  "two derivations from the same documents are under one authority, and a look's id tells nothing of the others":
    async (s) => {
      const w = await world(s);
      const [a, b] = [capture(w, "one"), capture(w, "two")];
      const from = (...documents: readonly Id<string>[]) => ({ kind: "derivation", from: documents }) as const;
      const level = "meaning" as const;
      const look = logged(w, absent(w, { level, authority: from(b.document, a.document, b.document) }));
      const page = value(looksUnder(w.looks, w.ctx.bo, from(a.document, b.document), null, 10));
      assert.deepEqual(
        page.items.map((one) => one.id),
        [look],
      );
      assert.match(look, /^look-[0-9a-f]{32}$/);
    },

  // canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
  "a look that found nothing or could not tell is answered once by the first find made after it": async (s) => {
    const w = await world(s);
    const held = capture(w, "minutes");
    const steps = { kind: "step", act: id("STP-1") } as const;
    const nothing = logged(w, absent(w, { authority: steps }));
    w.clock.advance(MINUTE);
    const unsure = logged(w, absent(w, { state: "looked_indeterminate" }));
    logged(w, present(w, held, { state: "partial" }));
    logged(w, present(w, held, { level: "content" }));
    logged(w, present(w, held, { subject: { kind: "address", address: "https://elsewhere.example.gov" } }));
    assert.deepEqual(answered(w), [], "a part, another level and another subject answer nothing");
    w.clock.advance(MINUTE);
    const found = logged(w, present(w, held));
    assert.deepEqual(answered(w), [
      [nothing, found],
      [unsure, found],
    ]);
    const [one] = answeredAfter(w.looks, null, 1).answered;
    assert.deepEqual([one?.authority, one?.foundAt], [steps, instant(w.clock.now())]);
    const rest = answeredAfter(w.looks, one?.position ?? null, 10);
    assert.deepEqual(
      rest.answered.map((next) => next.earlier),
      [unsure],
    );
    assert.deepEqual(answeredAfter(w.looks, rest.next, 10), { answered: [], next: rest.next });
    w.clock.advance(MINUTE);
    logged(w, present(w, held, { change: "changed" }));
    assert.equal(answered(w).length, 2, "an answered look is not answered again");
  },

  // canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
  "a look handed over after its find was recorded is answered by the earliest find made after it": async (s) => {
    const w = await world(s);
    const held = capture(w, "minutes");
    const at = (minutes: number) => instant(OPENED + minutes * MINUTE);
    w.clock.advance(60 * MINUTE);
    const first = logged(w, present(w, held, { at: at(10) }));
    value(append(w, present(w, held, { at: at(30), change: "unchanged" })));
    const second = logged(w, present(w, held, { at: at(20), authority: { kind: "watch", act: id("WCH-1") } }));
    const early = logged(w, absent(w, { at: at(5) }));
    const between = logged(w, absent(w, { at: at(15) }));
    const later = logged(w, absent(w, { at: at(25) }));
    logged(w, absent(w, { at: at(40) }));
    assert.deepEqual(
      answeredAfter(w.looks, null, 10).answered.map((one) => [one.earlier, one.found, one.foundAt]),
      [
        [early, first, at(10)],
        // Whoever may not see what the first was made for may see what the second was.
        [early, second, at(20)],
        [between, second, at(20)],
        [between, first, at(30)],
        [later, first, at(30)],
      ],
    );
  },

  // canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "a look answered by a find some may not see is answered again by one they may, whichever was recorded first": async (
    s,
  ) => {
    const w = await world(s);
    const [secret, open] = [capture(w, "a copy given in confidence", TIPS), capture(w, "minutes")];
    const early = logged(w, absent(w));
    w.clock.advance(MINUTE);
    const hidden = logged(w, present(w, secret));
    w.clock.advance(MINUTE);
    const found = logged(w, present(w, open));
    assert.deepEqual(answered(w), [
      [early, hidden],
      [early, found],
    ]);
    // Another that names no more than those did tells nobody anything new.
    w.clock.advance(MINUTE);
    logged(w, present(w, open, { change: "changed" }));
    assert.equal(answered(w).length, 2);
    const late = logged(w, absent(w, { at: instant(OPENED) }));
    assert.deepEqual(answered(w).slice(2), [
      [late, hidden],
      [late, found],
    ]);
  },

  "an address looked for on the internet is answered by its capture among the documents, and not the other way": async (
    s,
  ) => {
    const w = await world(s);
    const held = capture(w, "minutes");
    const sought = logged(w, absent(w, { level: "internet" }));
    logged(w, absent(w, { subject: { kind: "address", address: "https://b.example.gov" } }));
    w.clock.advance(MINUTE);
    const found = logged(w, present(w, held));
    logged(w, present(w, held, { level: "internet", subject: { kind: "address", address: "https://b.example.gov" } }));
    assert.deepEqual(answered(w), [[sought, found]]);
  },

  "words looked for are answered by a find for the same words, and a lead's look by a later look on the lead": async (
    s,
  ) => {
    const w = await world(s);
    const held = capture(w, "minutes");
    const words = (text: string) => ({ level: "internet", subject: { kind: "described", words: text } }) as const;
    const sought = logged(w, absent(w, words("the 2024 towing contract")));
    logged(w, absent(w, words("another contract")));
    const lead = written(await ask(w, "ann", recordLead, { words: "a towing contract", locator: null })).lead;
    const say = (state: string, result: unknown) =>
      ask(w, "ann", recordLeadLook, { lead, at: null, state, result, words: "asked the clerk" });
    const asked = written(await say("looked_absent", null)).look.id;
    w.clock.advance(MINUTE);
    const found = logged(w, present(w, held, words("the 2024 towing contract")));
    const told = written(await say("present", { kind: "record", id: held.document })).look.id;
    assert.deepEqual(answered(w), [
      [sought, found],
      [asked, told],
    ]);
    const last = answeredAfter(w.looks, null, 10).answered.at(-1);
    assert.deepEqual(last?.authority, { kind: "lead", lead });
    // A purge of the whole store clears the feed, and a position kept by its reader is still behind what comes next.
    await purged(w, { form: "whole" });
    assert.deepEqual(answeredAfter(w.looks, null, 10).answered, []);
    logged(w, absent(w));
    w.clock.advance(MINUTE);
    logged(w, present(w, capture(w, "agenda")));
    assert.equal(answeredAfter(w.looks, last?.position ?? null, 10).answered.length, 1);
  },

  "a limit that is no positive whole number is read as one, and a position before the start as the start": async (
    s,
  ) => {
    const w = await world(s);
    const held = capture(w, "minutes");
    logged(w, absent(w));
    logged(w, absent(w, { authority: { kind: "capture", document: null, project: TIPS } }));
    w.clock.advance(MINUTE);
    logged(w, present(w, held));
    for (const limit of [0, -3, 1.5, Number.NaN])
      assert.equal(answeredAfter(w.looks, 0 as AnsweredPosition, limit).answered.length, 1);
    assert.equal(answeredAfter(w.looks, null, 1e9).answered.length, 2);
  },
});
