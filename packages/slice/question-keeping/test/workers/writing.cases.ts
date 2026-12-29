import assert from "node:assert/strict";
import { type Instant, writeDocument } from "@civicsmith/kernel-grammar";
import { promote, readBundle, readOwnFile } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actsHeld,
  type HeldAct,
  type HeldLeg,
  type HeldNext,
  type HeldOpening,
  type HeldQuestion,
  type HeldVersion,
  heldFlag,
  limitWhenMade,
  linesSeen,
  movesOn,
  movesSeen,
  openHeld,
  QUESTION_KEEPING_PACKAGE,
  writeHeld,
} from "../../contract.ts";
import {
  AT,
  asked,
  CONCLUSION,
  type Ctx,
  code,
  concludedOn,
  content,
  divide,
  expunged,
  holding,
  on,
  onQuestion,
  open,
  QUESTION,
  SURFACED,
  statement,
  versionOf,
  type World,
  wait,
  write,
  wrote,
} from "./support.ts";
import { DUES, id, MINE, TIPS, value, world } from "./world.ts";

/** What a call is told of the acts on a question, the oldest first: by the lines of its history, and by the flag on one
 *  that rests there. */
const toldOf = (w: World, ctx: Ctx, question: HeldQuestion, above: HeldQuestion) => {
  const lines = actsHeld(w.held, question.id, null, 100).toReversed();
  const places = lines.map(({ place }) => place);
  const seen = linesSeen(w.held, ctx, question.id, places);
  const instants = heldFlag(w.held, above.id).map(({ at }) => at);
  return {
    lines: lines.filter((_, n) => seen[n] === "seen").map(({ did }) => did),
    flag: movesSeen(w.held, ctx, question.id, instants),
  };
};

export const Cases = casesObject({
  // canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  "a question of a member's own matter is seen there alone until its asker opens it, and its project's statements then come off":
    async (state, env) => {
      const w = await world(state, env);
      const [ann, bo] = [await w.as("ann"), await w.as("bo")];
      assert.deepEqual(
        [limitWhenMade(w.held, MINE, false), limitWhenMade(w.held, TIPS, false), limitWhenMade(w.held, TIPS, true)],
        [[MINE], null, [TIPS]],
      );
      const document = await w.document(null);
      const leg = on(content(document), { applied: [statement(MINE), statement(null)] });
      const mine = asked(w, bo, { project: MINE, legs: [leg] });
      assert.deepEqual([mine.limitedTo, mine.ownMatter, mine.askedBy], [[MINE], true, "bo"]);
      assert.equal(code(write(w, ann, mine, "reworded", { words: "Seen?" })), "question_moved");
      const held = wrote(w, bo, mine, "version_written", { versions: [versionOf("A", [leg])] });
      const opened = wrote(w, bo, held, "made_team_question", { limitedTo: null });
      assert.equal(opened.limitedTo, null);
      assert.equal(opened.versions[0]?.digest, held.versions[0]?.digest);
      for (const { applied } of [...opened.live.legs, ...(opened.versions[0]?.legs ?? [])])
        assert.deepEqual(applied, [statement(null)]);
      assert.equal(code(write(w, ann, opened, "reworded", { words: "Seen?" })), "ok");
    },

  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  "a question surfaced over a project is opened by whoever takes it up; one of a member's own matter by that member":
    async (state, env) => {
      const w = await world(state, env);
      const [ann, bo] = [await w.as("ann"), await w.as("bo")];
      const over = asked(w, bo, { project: TIPS, surfaced: SURFACED });
      assert.deepEqual([over.state, over.askedBy, over.limitedTo], ["surfaced", null, [TIPS]]);
      assert.equal(code(write(w, ann, over, "made_team_question", { limitedTo: null })), "not_the_asker");
      const up = wrote(w, bo, over, "taken_up", {});
      assert.deepEqual([up.state, up.askedBy, up.limitedTo], ["open", "bo", [TIPS]]);
      assert.equal(code(write(w, ann, up, "made_team_question", { limitedTo: null })), "not_the_asker");
      const other = asked(w, bo, { project: TIPS, surfaced: SURFACED });
      assert.equal(other.id, over.id);
      const third = asked(w, bo, { words: "And who signed it?", project: TIPS, surfaced: SURFACED });
      const opened = wrote(w, ann, third, "taken_up", { words: "Who signed it?", limitedTo: null });
      assert.deepEqual([opened.state, opened.askedBy, opened.limitedTo], ["open", "ann", null]);
      assert.deepEqual(opened.origin.from === "machine" && opened.origin.takenUp, {
        by: "ann",
        at: opened.origin.from === "machine" && opened.origin.takenUp?.at,
        reworded: true,
      });
    },

  // canon:7xjzw9 — A published child names its parent and its siblings
  // canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
  // canon:gse9ge — Retirement is refused while a live edge cites the item
  "a question is divided once nothing the member sees rests on it; its parts name it, each other and its asker, and nothing more is done to it":
    async (state, env) => {
      const w = await world(state, env);
      const [ann, bo, cy] = [await w.as("ann"), await w.as("bo"), await w.as("cy")];
      const leg = on(content(await w.document(null)));
      const whole = asked(w, ann, { legs: [leg] });
      const hidden = asked(w, cy, { words: "Who gained?", project: DUES, surfaced: SURFACED });
      wrote(w, cy, hidden, "leg_cited", { live: { legs: [onQuestion(whole)], grounds: [] } });
      const above = asked(w, ann, { words: "Was it lawful?", legs: [onQuestion(whole)] });
      assert.deepEqual(divide(w, bo, whole), { ok: false, code: "rested_on", items: [above.id] });
      wrote(w, ann, above, "leg_withdrawn", {
        live: { legs: [], grounds: [] },
        withdrawn: above.live.legs.map((one) => ({ leg: one, by: "" as never, at: AT })),
      });
      const divided = value(divide(w, bo, whole));
      const parts = divided.dividedInto.map(({ question }) => question);
      assert.deepEqual([divided.state, parts.length], ["divided", 2]);
      const [one, two] = parts.map((part) => w.read(ann, part));
      assert.deepEqual(one?.origin, { from: "division", parent: whole.id, siblings: [two?.id] });
      assert.deepEqual([one?.askedBy, one?.state], ["ann", "open"]);
      assert.equal(code(write(w, ann, divided, "reopened")), "question_divided");
      assert.equal(code(write(w, ann, divided, "leg_cited", { live: divided.live })), "question_divided");
    },

  // canon:gse9ge — Retirement is refused while a live edge cites the item
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a question that a project cites is dismissed and divided by nobody who sees the project, who are told by what; others do it":
    async (state, env) => {
      const w = await world(state, env);
      const [ann, bo] = [await w.as("ann"), await w.as("bo")];
      const question = asked(w, ann, { legs: [on(content(await w.document(null)))] });
      const selection = await w.select(DUES, question.id, "cy");
      const refused = { ok: false, code: "rested_on", items: [selection] };
      assert.deepEqual(write(w, ann, question, "set_aside", { state: "dismissed" }), refused);
      assert.deepEqual(divide(w, ann, question), refused);
      const deferred = wrote(w, ann, question, "set_aside", { state: "deferred" });
      assert.equal(wrote(w, bo, deferred, "set_aside", { state: "dismissed" }).state, "dismissed");
    },

  // canon:gse9ge — Retirement is refused while a live edge cites the item
  // canon:cqpe2q — A cascade flags every direct dependent
  "a retirement is one event for a question that rests there unseen, and for one that rested there once": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [ann, bo] = [await w.as("ann"), await w.as("bo")];
    const beneath = asked(w, ann);
    const legs = [onQuestion(beneath)];
    const unseen = asked(w, bo, { words: "Who gained by it?", project: MINE, legs });
    const once = asked(w, ann, { words: "Was it lawful?", legs });
    wrote(w, ann, once, "leg_withdrawn", {
      live: { legs: [], grounds: [] },
      withdrawn: legs.map((leg) => ({ leg, by: "" as never, at: AT })),
    });
    wrote(w, ann, beneath, "set_aside", { state: "dismissed" });
    assert.deepEqual(
      [unseen, once].map(({ id }) => heldFlag(w.held, id).map(({ cause, source }) => [cause, source])),
      [[["source_status", beneath.id]], [["source_status", beneath.id]]],
    );
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "of an act on what a member may not see they learn nothing: not by the flag above it, its line, nor what they judge by":
    async (state, env) => {
      const w = await world(state, env);
      const [ann, bo] = [await w.as("ann"), await w.as("bo")];
      const open = on(content(await w.document(null)));
      const [one, two] = [on(content(await w.document([MINE], "bo"))), on(content(await w.document([MINE], "bo")))];
      const about = [{ document: await w.document([MINE], "bo") }];
      const mine = asked(w, bo, { project: MINE, legs: [open], about });
      const question = wrote(w, bo, mine, "made_team_question", { limitedTo: null });
      const above = asked(w, ann, { words: "Was it lawful?", legs: [onQuestion(question)] });
      const act = (did: HeldAct["did"], next: HeldNext, leg?: HeldLeg) => {
        w.clock.advance(1);
        const said = leg === undefined ? {} : { on: { leg: leg.leg, target: leg.target, stood: leg.stood } };
        wrote(w, bo, w.read(bo, question.id), did, next, { said });
      };
      act("leg_cited", { live: { legs: [open, one], grounds: [] } }, one);
      // That something is withheld is told, and from here on it is.
      const { seen } = w.read(ann, question.id);
      act("leg_cited", { live: { legs: [open, one, two], grounds: [] } }, two);
      const by = "bo" as never;
      const grounds = [{ label: "a", statement: "Both are needed", assertedBy: by, at: AT, drafted: null }];
      const [first, second] = [
        { ...one, ground: "a" },
        { ...two, ground: "a" },
      ];
      act("legs_grouped", { live: { legs: [open, first, second], grounds }, structure: { by, at: AT } });
      const applied = { ...first, applied: [statement(null)] };
      act("statement_applied", { live: { legs: [open, applied, second], grounds } }, first);
      act("subjects_tied", { about: [] });
      assert.deepEqual(toldOf(w, ann, question, above), {
        lines: ["asked", "made_team_question"],
        flag: Array(5).fill("withheld"),
      });
      const read = w.read(ann, question.id);
      assert.equal(read.seen, seen);
      w.clock.advance(1);
      // The instant a flag in another scope has, which a replay set: no act's.
      const replayed = [new Date(w.clock.now()).toISOString() as Instant];
      assert.deepEqual(movesSeen(w.held, ann, question.id, replayed), ["withheld"]);
      wrote(w, ann, read, "reworded", { words: "Was there a vote?" });
      assert.equal(toldOf(w, ann, question, above).flag.at(-1), "seen");
      const lines = ["leg_cited", "leg_cited", "legs_grouped", "statement_applied", "subjects_tied", "reworded"];
      assert.deepEqual(toldOf(w, bo, question, above), {
        lines: ["asked", "made_team_question", ...lines],
        flag: Array(6).fill("seen"),
      });
    },

  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "whoever sees one thing that an act was on is told that the question moved, of a thing released later is told then, and a removal is given all that each act was on":
    async (state, env) => {
      const w = await world(state, env);
      const [ann, bo] = [await w.as("ann"), await w.as("bo")];
      const event = id("EVT-2026-aaaaaaaaaaaaaaaa");
      w.rows.set(event, [MINE]);
      const open = on(content(await w.document(null)));
      const stood = { limited: [MINE], startedBy: event, cited: null, through: [], compared: null };
      const limited = on(content(await w.document(null)), { stood });
      const question = asked(w, bo, { legs: [open] });
      const above = asked(w, ann, { words: "Was it lawful?", legs: [onQuestion(question)] });
      const cited = wrote(w, bo, question, "leg_cited", { live: { legs: [open, limited], grounds: [] } });
      w.clock.advance(1);
      wrote(w, bo, cited, "leg_withdrawn", {
        live: { legs: [], grounds: [] },
        withdrawn: [open, limited].map((leg) => ({ leg, by: "" as never, at: AT })),
      });
      assert.deepEqual(toldOf(w, ann, question, above).flag, ["withheld", "seen"]);
      assert.deepEqual(toldOf(w, bo, question, above).flag, ["seen", "seen"]);
      // What each was on is named whole, for a removal that no member is told of; and nothing for the question itself.
      w.clock.advance(1);
      wrote(w, ann, w.read(ann, question.id), "reworded", { words: "Was there a vote?" });
      const instants = heldFlag(w.held, above.id).map(({ at }) => at);
      const [one, two] = [open, limited].map(({ target }) => (target.kind === "content" ? target.document : ""));
      assert.deepEqual(
        movesOn(w.held, question.id, instants).map((ids) => ids.toSorted()),
        [[two, event].toSorted(), [one, two, event].toSorted(), []],
      );
      w.rows.set(event, null);
      assert.deepEqual(toldOf(w, ann, question, above), {
        lines: ["asked", "leg_cited", "leg_withdrawn", "reworded"],
        flag: ["seen", "seen", "seen"],
      });
    },

  // canon:tkrc1g — A version is frozen once written, and editing makes a new version
  "a statement of the team's comes off no version, whoever writes the document": async (state, env) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const leg = on(content(await w.document(null)), { applied: [statement(null)] });
    const versions = [versionOf("A", [leg])];
    const { id } = wrote(w, ann, asked(w, ann), "version_written", { versions });
    const { record } = w.start;
    const { version: base, fields, body } = value(readBundle(record, ann, id));
    const held = value(readOwnFile(record, ann, id, "held.json")).text;
    const landing = (one: typeof fields) =>
      w.itself(ann, (tx) =>
        promote(record, tx, ann, {
          target: { bundle: id, base },
          writer: { writer: "authored" },
          files: [
            { held: "inline", path: "bundle.md", text: writeDocument(one as never, body), sha256: null },
            { held: "inline", path: "held.json", text: held, sha256: null },
          ],
          resolves: [],
        }),
      );
    // The document holds what a statement did to a leg under names of the leg's own.
    const bare = JSON.parse(JSON.stringify(fields), (key, one) => (key.startsWith("applied_") ? undefined : one));
    assert.notDeepEqual(bare, fields);
    assert.equal(code(landing(bare)), "checks_failed");
    assert.equal(code(landing(fields)), "ok");
  },

  // canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
  "what is raised again joins the question raised before, where that is seen and held alike": async (state, env) => {
    const w = await world(state, env);
    const [ann, bo] = [await w.as("ann"), await w.as("bo")];
    const [first, second] = [await w.document(null), await w.document(null)];
    const raise = (ctx: Ctx, instances: readonly string[], more: Partial<HeldOpening> = {}) =>
      open(w, ctx, { surfaced: { ...SURFACED, instances }, ...more });
    const one = value(raise(ann, [first]));
    const again = value(raise(ann, [second, first], { words: ` ${QUESTION.words.replace(" ", "  ")}` }));
    assert.deepEqual([one.already, again.already, again.question.id], [false, true, one.question.id]);
    assert.deepEqual(again.question.origin.from === "machine" && again.question.origin.instances, [second, first]);
    assert.equal(value(raise(ann, [first], { project: TIPS })).already, false);
    const opened = { by: "@civicsmith/slice-contradiction" as never, of: "CAND-1", concludesItself: true };
    // One that a package opened in those words is its own.
    const words = "Which date holds?";
    const apart = value(raise(ann, [first], { opened: { ...opened, of: "CAND-2" }, words }));
    assert.deepEqual([apart.already, value(raise(ann, [first], { words })).already], [false, false]);
    const theirs = value(raise(ann, [first], { opened, project: TIPS }));
    assert.deepEqual([theirs.already, theirs.question.concludedBy], [false, opened.by]);
    assert.equal(value(raise(bo, [second], { opened, words: "In other words?" })).question.id, theirs.question.id);
    assert.equal(value(raise(await w.as("cy"), [second], { opened })).already, false);
    const [unheld, narrow] = ["INFO-2026-zzzzzzzzzzzzzzzz", await w.document([DUES])];
    assert.deepEqual(raise(bo, [first, unheld, narrow]), {
      ok: false,
      code: "instance_unknown",
      items: [unheld, narrow],
    });
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "a member who asks a question is warned of the persons it names, and one who acts on it only of those the act adds":
    async (state, env) => {
      const w = await world(state, env);
      const ann = await w.as("ann");
      const [jane, omar] = [await w.entity("person", "Jane Smith"), await w.entity("person", "Omar Diaz")];
      const words = "Did Jane Smith gain by it?";
      const refused = { ok: false, code: "person_unacknowledged" };
      assert.deepEqual(open(w, ann, { words }), { ...refused, items: [jane] });
      const raised = asked(w, ann, { words, surfaced: SURFACED });
      assert.deepEqual(write(w, ann, raised, "taken_up"), { ...refused, items: [jane] });
      const taken = wrote(w, ann, raised, "taken_up", {}, { acknowledged: [jane] });
      const tie = { about: [{ subject: { entity: omar as never }, by: "" as never, at: AT, seen: true }] };
      assert.deepEqual(write(w, ann, taken, "subjects_tied", tie), { ...refused, items: [omar] });
      const tied = wrote(w, ann, taken, "subjects_tied", tie, { acknowledged: [omar] });
      assert.equal(tied.about[0]?.by, "ann");
      const aside = wrote(w, ann, tied, "set_aside", { state: "deferred" });
      assert.equal(code(write(w, ann, aside, "reopened")), "ok");
    },

  // canon:343836 — A write over a stale base is never silently applied
  "of two acts on one reading the second is refused, save where the first changed nothing it judges or writes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const read = asked(w, ann);
    const waiting = wrote(w, ann, read, "wait_set", { waits: [wait("w1")] });
    // A wait is no part of what a member judges, but one is never lost to another.
    assert.equal(waiting.seen, read.seen);
    assert.equal(code(write(w, ann, read, "wait_set", { waits: [wait("w2")] })), "question_moved");
    const reworded = wrote(w, ann, read, "reworded", { words: "Was there a vote?" });
    assert.equal(reworded.waits.length, 1);
    assert.equal(code(write(w, ann, waiting, "set_aside", { state: "dismissed" })), "question_moved");
    const answered = wrote(w, ann, reworded, "wait_answered", { waits: [{ ...wait("w1"), by: "2027-02-01" }] });
    assert.deepEqual([answered.waits[0]?.by, answered.waits[0]?.ended], ["2027-02-01", null]);
    const aside = wrote(w, ann, answered, "set_aside", { state: "dismissed" }, { said: { reason: "Settled" } });
    assert.notEqual(aside.waits[0]?.ended, null);
    assert.deepEqual([aside.aside?.by, aside.aside?.reason], ["ann", "Settled"]);
  },

  "an act of the system's is nobody's, and a package hands back a question that a member wrote": async (state, env) => {
    const w = await world(state, env);
    const [ann, system] = [await w.as("ann"), await w.as("scheduler")];
    const raised = asked(w, ann, { surfaced: SURFACED });
    const aside = wrote(w, system, raised, "set_aside", { state: "deferred" }, { said: { reason: "unasked" } });
    assert.deepEqual([aside.state, aside.aside?.by, aside.aside?.reason], ["deferred", null, "unasked"]);
    const by = "@civicsmith/slice-contradiction" as never;
    const theirs = asked(w, ann, { words: "Which date holds?", opened: { by, of: "CAND-1", concludesItself: true } });
    const back = wrote(w, system, theirs, "handed_back", { concludedBy: null });
    assert.deepEqual([back.concludedBy, back.seen], [null, theirs.seen]);
  },

  // canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
  // canon:z7fmf4 — A published finding cannot be set down
  "a published finding is never set down, and is reworded and regrouped only once it is reopened, until the next edition":
    async (state, env) => {
      const w = await world(state, env);
      const ann = await w.as("ann");
      const leg = on(content(await w.document(null)), { ground: "Minutes" });
      const other = on(content(await w.document(null)));
      const ground = { label: "Minutes", assertedBy: "ann", at: AT, statement: null, drafted: null };
      const plain = asked(w, ann, { legs: [{ ...leg, ground: null }, other] });
      const grouped = wrote(w, ann, plain, "legs_grouped", {
        live: { legs: [leg, other], grounds: [ground] },
        structure: { by: "" as never, at: AT },
      });
      assert.equal(grouped.structure?.by, "ann");
      const of = await w.publish(grouped.id);
      const locked = w.read(ann, grouped.id);
      assert.equal(locked.published, "locked");
      const without = { live: { legs: [other], grounds: [] } };
      const codes = [
        write(w, ann, locked, "reworded", { words: "Was there a vote?" }),
        write(w, ann, locked, "legs_grouped", without),
        write(w, ann, locked, "leg_withdrawn", without),
        write(w, ann, locked, "set_aside", { state: "deferred" }),
      ].map(code);
      // An account written beside it can't group the legs otherwise either.
      const versions = (...legs: readonly HeldLeg[]) => ({ versions: [versionOf("A", legs)] });
      assert.equal(
        code(write(w, ann, locked, "version_written", versions({ ...leg, ground: null }, other))),
        "in_published_case",
      );
      assert.deepEqual(codes, ["in_published_case", "in_published_case", "in_published_case", "published_finding"]);
      assert.equal(code(write(w, ann, locked, "leg_withdrawn", { live: { legs: [leg], grounds: [ground] } })), "ok");
      const reopened = wrote(w, ann, w.read(ann, grouped.id), "reopened");
      assert.deepEqual([reopened.state, reopened.published], ["open", "reopened"]);
      assert.equal(code(write(w, ann, reopened, "reopened")), "nothing_to_reopen");
      assert.equal(code(write(w, ann, reopened, "set_aside", { state: "deferred" })), "published_finding");
      assert.equal(code(write(w, ann, reopened, "reworded", { words: "Was there a vote?" })), "ok");
      await w.publish(grouped.id, of);
      assert.equal(w.read(ann, grouped.id).published, "locked");
      // Whoever takes one up that nobody asked may do no more to it.
      const raised = asked(w, ann, { words: "Who signed it?", surfaced: SURFACED });
      await w.publish(raised.id);
      const theirs = w.read(ann, raised.id);
      assert.equal(code(write(w, ann, theirs, "taken_up", { words: "Who paid?" })), "in_published_case");
      assert.equal(code(write(w, ann, theirs, "taken_up")), "ok");
    },

  // canon:tkrc1g — A version is frozen once written, and editing makes a new version
  // canon:crekvg — Clearing a hunch means the case still holds without it
  "a version goes where its table lets it, never while the question is concluded on it; and what no act comes to throws":
    async (state, env) => {
      const w = await world(state, env);
      const ann = await w.as("ann");
      const leg = on(content(await w.document(null)));
      const plain = asked(w, ann, { legs: [leg] });
      const [a] = [versionOf("A", [leg])];
      const written = wrote(w, ann, plain, "version_written", { versions: [a] });
      const moved = (question: HeldQuestion, to: HeldVersion["state"]) =>
        write(w, ann, question, "version_moved", {
          versions: question.versions.map((version) => ({ ...version, state: to })),
        });
      const accepted = value(moved(written, "accepted"));
      assert.deepEqual([accepted.versions[0]?.state, accepted.versions[0]?.moved?.by], ["accepted", "ann"]);
      assert.equal(code(moved(accepted, "accepted")), "state_unchanged");
      // One kept while members were still asked whether an office broke a rule: their answer is read by nobody.
      const { conclusion } = concludedOn(a);
      const answered = { ...(conclusion as NonNullable<typeof conclusion>), againstOffice: { against: false } };
      const concluded = wrote(w, ann, accepted, "concluded", { conclusion: answered });
      assert.match(value(readOwnFile(w.start.record, ann, concluded.id, "held.json")).text, /"againstOffice"/);
      assert.deepEqual([concluded.state, concluded.conclusion?.adopted], ["concluded", true]);
      assert.equal("againstOffice" in (concluded.conclusion ?? {}), false);
      assert.deepEqual(moved(concluded, "rejected"), {
        ok: false,
        code: "version_concluded_on",
        facts: [{ name: "version", value: "A" }],
      });
      assert.equal(code(write(w, ann, concluded, "reworded", { words: "Was there a vote?" })), "conclusion_stands");
      const again = wrote(w, ann, concluded, "reopened");
      assert.deepEqual([again.state, again.conclusion], ["open", null]);
      const hunch = { ...leg, hunch: true };
      const held = wrote(w, ann, again, "leg_withdrawn", {
        live: { legs: [], grounds: [] },
        withdrawn: [{ leg: hunch, by: "" as never, at: AT }],
      });
      const waiting = wrote(w, ann, asked(w, ann, { words: "Who paid?", legs: [leg] }), "wait_set", {
        waits: [wait("w1")],
      });
      const past = { leg: hunch, by: "" as never, at: AT };
      const theirs = { conclusion: { ...CONCLUSION, version: "A", digest: a.digest, applied: [statement(MINE)] } };
      assert.throws(() => write(w, ann, held, "concluded", theirs));
      assert.throws(() => write(w, ann, waiting, "wait_answered", { waits: [{ ...wait("w1"), what: "Another" }] }));
      assert.throws(() => write(w, ann, waiting, "leg_changed", { withdrawn: [past] }));
      assert.deepEqual(w.read(ann, waiting.id), waiting);
      for (const [did, next] of [
        ["leg_cited", { live: { legs: [leg], grounds: [] } }],
        ["version_written", { versions: [...held.versions, versionOf("B", [leg])] }],
        ["version_written", { versions: held.versions.map((version) => ({ ...version, claim: "It was" })) }],
        ["leg_cited", { live: { legs: [hunch, hunch], grounds: [] } }],
        ["leg_cited", { live: { legs: [onQuestion(held)], grounds: [] } }],
        ["leg_cited", { words: "Was there a vote?" }],
      ] as readonly [HeldAct["did"], HeldNext][])
        assert.throws(() => write(w, ann, held, did, next));
      assert.deepEqual(w.read(ann, held.id), held);
    },

  // canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
  "a question that rests on one the team can't see is not opened to it, save through an account rejected": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bo = await w.as("bo");
    const beneath = asked(w, bo, { project: MINE });
    const plain = asked(w, bo, { words: "Who gained by it?", project: MINE });
    const version = versionOf("A", [onQuestion(beneath)]);
    const held = wrote(w, bo, plain, "version_written", { versions: [version] });
    const openIt = (question: HeldQuestion) => write(w, bo, question, "made_team_question", { limitedTo: null });
    assert.deepEqual(openIt(held), { ok: false, code: "rests_on_limited", items: [beneath.id] });
    const versions = held.versions.map((one) => ({ ...one, state: "rejected" as const }));
    const opened = value(openIt(wrote(w, bo, held, "version_moved", { versions })));
    assert.equal(opened.limitedTo, null);
    const back = opened.versions.map((one) => ({ ...one, state: "considering" as const }));
    assert.equal(code(write(w, bo, opened, "version_moved", { versions: back })), "rests_on_limited");
    // To conclude on it would accept it.
    assert.equal(code(write(w, bo, opened, "concluded", concludedOn(version))), "rests_on_limited");
  },

  // canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
  "a division that leaves a leg unplaced, or a part with none, or says otherwise than its parts rest, is not made":
    async (state, env) => {
      const w = await world(state, env);
      const ann = await w.as("ann");
      const legs = [on(content(await w.document(null))), on(content(await w.document(null)), { role: "cuts_against" })];
      const whole = asked(w, ann, { legs });
      const [first, second] = legs as [HeldLeg, HeldLeg];
      const into = (parts: readonly (readonly HeldLeg[])[], said = parts) =>
        w.act(ann, (tx) => {
          const dividedInto = parts.map((takes, n) => {
            const opening = { ...QUESTION, words: `Part ${n}?`, legs: takes, dividedFrom: whole };
            const { question } = value(openHeld(w.writing, tx, ann, opening));
            return { question: question.id, legs: (said[n] ?? []).map(({ leg }) => leg) };
          });
          return writeHeld(w.writing, tx, ann, whole, { dividedInto }, { did: "divided", said: {}, acknowledged: [] });
        });
      assert.throws(() => into([[first], [first]]));
      assert.throws(() => into([[first, second], []]));
      assert.throws(() => into([[first], [first]], [[first], [second]]));
      assert.equal(value(into([[first], [first, second]])).state, "divided");
    },

  // canon:5w4jtp — A legacy `focus` document's states
  "a question from an earlier Civicsmith is read, and every act on it is refused": async (state, env) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const { record } = w.start;
    const { fields } = value(readBundle(record, ann, asked(w, ann).id));
    const focus = { ...fields, object_type: "focus", schema: "focus@1", current_state: "surfaced" };
    const { bundle } = value(
      w.itself(ann, (tx) =>
        promote(record, tx, ann, {
          target: { create: "focus" as never, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [{ held: "inline", path: "bundle.md", text: writeDocument(focus as never, ""), sha256: null }],
          resolves: [],
        }),
      ),
    );
    const earlier = w.read(ann, bundle);
    assert.deepEqual([earlier.words, earlier.state], [QUESTION.words, "surfaced"]);
    assert.equal(code(write(w, ann, earlier, "taken_up")), "question_earlier");
    assert.equal(code(await expunged(w, ann, earlier, [], { ground: "unlawful_to_hold" })), "question_earlier");
    assert.deepEqual(w.read(ann, bundle), earlier);
  },

  "an act that would make the document longer than the record holds is refused, and leaves nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const document = await w.document(null);
    const plain = asked(w, ann);
    const legs = Array.from({ length: 1600 }, (_, n) =>
      on({ ...content(document), address: n.toString(16).padStart(64, "0") } as never, { note: "n".repeat(500) }),
    );
    const cite = (many: readonly HeldLeg[]) =>
      w.act(ann, (tx) => {
        const next = { live: { legs: many, grounds: [] } };
        const act = { did: "leg_cited", said: {}, acknowledged: [] } as const;
        const outcome = writeHeld(w.writing, tx, ann, plain, next, act);
        // The caller goes on without it, so what the refusal wrote would land.
        return { ok: true as const, value: outcome };
      });
    assert.deepEqual(value(cite(legs)), { ok: false, code: "question_over" });
    assert.deepEqual(w.read(ann, plain.id), plain);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what is expunged stands nowhere afterwards: not in an earlier state, a past act or another question": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const HIDE = "Zanzibar";
    const leg = on(content(await w.document(null)));
    const first = asked(w, ann, { words: `Did ${HIDE} pay?`, legs: [{ ...leg, note: HIDE }], surfaced: SURFACED });
    const said = { reason: HIDE };
    const second = wrote(w, ann, first, "taken_up", { words: "Did they pay?" }, { said });
    const live = { legs: [leg], grounds: [] };
    const third = wrote(w, ann, second, "leg_changed", { live }, { said: { ...said, on: null } });
    const [a, b] = [versionOf(HIDE, [leg]), versionOf("B", [leg], { derivedFrom: HIDE })];
    const fourth = wrote(w, ann, third, "version_written", { versions: [a] }, { said: { version: HIDE } });
    const fifth = wrote(w, ann, fourth, "version_written", { versions: [...fourth.versions, b] });
    const waiting = wrote(w, ann, fifth, "wait_set", { waits: [{ ...wait("w1"), what: HIDE }] });
    const aside = wrote(w, ann, waiting, "set_aside", { state: "deferred" }, { said });
    const cited = { version: HIDE, versionExpunged: false, strength: {} as never };
    const stood = { limited: null, startedBy: null, cited, through: [], compared: null };
    const above = asked(w, ann, { words: "Was it lawful?", legs: [onQuestion(first, { stood })] });
    wrote(
      w,
      ann,
      above,
      "leg_changed",
      {},
      {
        said: { on: { leg: "k" as never, target: { kind: "inquiry", inquiry: first.id }, stood } },
      },
    );

    const places = [
      { at: "version", version: HIDE },
      { at: "wait", wait: "w1" },
    ] as const;
    assert.deepEqual(
      await expunged(w, ann, aside, [{ at: "version", version: "C" }, ...places], { ground: "confidential" }),
      {
        ok: false,
        code: "nothing_there",
        facts: [{ name: "version", value: "C" }],
      },
    );
    const note = { at: "words", instead: "Removed" } as const;
    assert.equal(code(await expunged(w, ann, aside, [note], { ground: "confidential" })), "changed_first");
    w.law.hold = true;
    assert.equal(code(await expunged(w, ann, aside, places, { ground: "confidential" })), "hold_in_place");
    const order = { ground: "court_order", order: "" } as const;
    assert.equal(code(await expunged(w, ann, aside, places, order)), "ground_incomplete");
    const left = value(await expunged(w, ann, aside, places, { ground: "unlawful_to_hold" }));

    assert.deepEqual([left.waits, left.aside?.reason, left.aside?.by], [[], null, "ann"]);
    assert.deepEqual(
      left.versions.map(({ name, derivedFrom }) => [name, derivedFrom]),
      [["B", null]],
    );
    // Its name is held, and so not given again, while a version derived from it stands.
    assert.deepEqual(left.namesGone, [HIDE]);
    const last = value(await expunged(w, ann, left, [{ at: "version", version: "B" }], { ground: "unlawful_to_hold" }));
    assert.deepEqual([last.versions, last.namesGone], [[], []]);
    assert.deepEqual(w.read(ann, above.id).live.legs[0]?.stood?.cited, {
      version: null,
      versionExpunged: true,
      strength: {},
    });
    assert.deepEqual(holding(state, HIDE), []);
    // It is still said once the leg stands somewhere else.
    const now = w.read(ann, above.id);
    const moved = wrote(w, ann, now, "leg_withdrawn", {
      live: { legs: [], grounds: [] },
      withdrawn: now.live.legs.map((one) => ({ leg: one, by: "" as never, at: AT })),
    });
    assert.equal(moved.withdrawn[0]?.leg.stood?.cited?.versionExpunged, true);
    assert.equal(code(write(w, ann, last, "reopened")), "ok");
  },

  "of a divided question the words, a note and why it was surfaced go where they stand": async (state, env) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const HIDE = "Zanzibar";
    const leg = on(content(await w.document(null)));
    const surfaced = { instances: [], why: HIDE };
    const raised = asked(w, ann, { words: `Did ${HIDE} pay?`, legs: [leg], surfaced });
    const divided = value(divide(w, ann, raised));
    const noted = wrote(w, ann, asked(w, ann, { legs: [{ ...leg, note: HIDE }] }), "leg_changed");
    const places = [{ at: "words", instead: "Did they pay?" }, { at: "surfaced_why" }] as const;
    const left = value(await expunged(w, ann, divided, places, { ground: "confidential" }));
    assert.deepEqual(
      [left.words, left.state, left.origin.from === "machine" && left.origin.why],
      ["Did they pay?", "divided", null],
    );
    assert.deepEqual(await expunged(w, ann, left, [{ at: "surfaced_why" }], { ground: "confidential" }), {
      ok: false,
      code: "nothing_there",
      facts: [{ name: "part", code: "surfaced_why", owner: QUESTION_KEEPING_PACKAGE.name }],
    });
    const parted = value(divide(w, ann, noted));
    const note = [{ at: "note", leg: leg.leg }] as const;
    assert.equal(value(await expunged(w, ann, parted, note, { ground: "confidential" })).live.legs[0]?.note, null);
    // The parts are questions of their own, and keep what they were given.
    for (const { question } of parted.dividedInto) {
      const part = w.read(ann, question);
      wrote(w, ann, part, "leg_changed", { live: { legs: [leg], grounds: [] } });
      value(await expunged(w, ann, w.read(ann, question), [], { ground: "confidential" }));
    }
    assert.deepEqual(holding(state, HIDE), []);
  },
});
