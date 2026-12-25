import assert from "node:assert/strict";
import { askHold } from "@civicsmith/kernel-store";
import { compositionDigest, type LegTarget } from "@civicsmith/slice-basis";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  expungeHeld,
  type HeldAct,
  type HeldLeg,
  type HeldNext,
  type HeldOpening,
  type HeldQuestion,
  type HeldVersion,
  legKeyOf,
  limitWhenMade,
  openHeld,
  writeHeld,
} from "../../contract.ts";
import { DUES, MINE, TIPS, value, world } from "./world.ts";

type World = Awaited<ReturnType<typeof world>>;
type Ctx = Awaited<ReturnType<World["as"]>>;

const AT = "2026-12-01T00:00:00.000Z" as never;
const QUESTION: HeldOpening = {
  words: "Was the harbor lease put to a vote?",
  drafted: null,
  about: [],
  requirement: null,
  acknowledged: [],
  project: null,
  legs: [],
  surfaced: null,
  opened: null,
  dividedFrom: null,
};
const on = (target: LegTarget, more: Partial<HeldLeg> = {}): HeldLeg => {
  const role = more.role ?? "supports";
  return {
    target,
    role,
    ground: null,
    stated: {},
    hunch: false,
    note: null,
    by: { by: "member", member: "ann" },
    at: AT,
    leg: legKeyOf(target, role),
    drafted: null,
    applied: [],
    stood: { limited: null, startedBy: null, cited: null, through: [], compared: null },
    ...more,
  };
};
const content = (document: string) => ({ kind: "content", document, address: "a".repeat(64) }) as unknown as LegTarget;
const onQuestion = (question: HeldQuestion, more: Partial<HeldLeg> = {}) =>
  on({ kind: "inquiry", inquiry: question.id }, more);
const versionOf = (name: string, legs: readonly HeldLeg[], more: Partial<HeldVersion> = {}): HeldVersion => {
  const plain = {
    name,
    description: `The account ${name}`,
    claim: "It was not",
    derivedFrom: null,
    by: { by: "member", member: "ann" } as const,
    at: AT,
    regrouped: null,
    ...more,
  };
  const {
    state: _,
    moved: __,
    hidden: ___,
    drafted: ____,
    legLeftBehind: _____,
    suggested: ______,
    ...said
  } = {
    ...plain,
  } as HeldVersion;
  const bare = legs.map(({ leg: _, drafted: __, stood: ___, applied, ...leg }) => ({
    ...leg,
    applied: applied.map(({ statement, effect }) => ({ statement: `${statement.set}/${statement.statement}`, effect })),
  }));
  return {
    legs,
    grounds: [],
    digest: compositionDigest({ ...said, legs: bare, grounds: [] }),
    state: "considering",
    moved: null,
    hidden: false,
    drafted: null,
    legLeftBehind: false,
    suggested: null,
    ...plain,
  };
};

const open = (w: World, ctx: Ctx, more: Partial<HeldOpening> = {}) =>
  w.act(ctx, (tx) => openHeld(w.writing, tx, ctx, { ...QUESTION, ...more }));
const asked = (w: World, ctx: Ctx, more: Partial<HeldOpening> = {}): HeldQuestion => value(open(w, ctx, more)).question;
const write = (
  w: World,
  ctx: Ctx,
  question: HeldQuestion,
  did: HeldAct["did"],
  next: HeldNext = {},
  more: Partial<HeldAct> = {},
) => w.act(ctx, (tx) => writeHeld(w.writing, tx, ctx, question, next, { did, said: {}, acknowledged: [], ...more }));
const wrote = (...given: Parameters<typeof write>): HeldQuestion => value(write(...given));

const CONCLUSION = {
  claim: "It was not",
  falsifier: { stated: "Minutes that record a vote" },
  drafted: null,
  applied: [],
  lens: { project: null, lens: { inForce: false } },
  by: "" as never,
  at: AT,
  adopted: true,
} as const;
const concludedOn = ({ name, digest }: HeldVersion): HeldNext => ({
  conclusion: { ...CONCLUSION, version: name, digest },
});
const statement = (project: string | null) => ({
  statement: { set: "BIAS-2026-aaaaaaaaaaaaaaaa", statement: "s1" } as never,
  effect: { did: "excluded" } as const,
  project: project as never,
  fingerprint: "f" as never,
  by: "bo" as never,
  at: AT,
});
const wait = (name: string): HeldQuestion["waits"][number] => ({
  wait: name as never,
  what: "The clerk's answer",
  from: "The clerk",
  by: "2027-01-10",
  setBy: "" as never,
  setIn: null,
  looked: null,
  ended: null,
});
const code = (outcome: { readonly ok: boolean; readonly code?: string }) => (outcome.ok ? "ok" : outcome.code);
const SURFACED = { instances: [] as string[], why: "Two dates differ" };

/** Divides a question of one leg into two that each take it. */
const divide = (w: World, ctx: Ctx, whole: HeldQuestion) =>
  w.act(ctx, (tx) => {
    const { legs } = whole.live;
    const dividedInto = ["Was it on the agenda?", "Was it voted on?"].map((words) => {
      const { question } = value(openHeld(w.writing, tx, ctx, { ...QUESTION, words, legs, dividedFrom: whole }));
      return { question: question.id, legs: legs.map(({ leg }) => leg) };
    });
    return writeHeld(w.writing, tx, ctx, whole, { dividedInto }, { did: "divided", said: {}, acknowledged: [] });
  });
type Expunging = Parameters<typeof expungeHeld>[4];
const expunged = (
  w: World,
  ctx: Ctx,
  question: HeldQuestion,
  places: Expunging["places"],
  ground: Expunging["ground"],
  over: Expunging["over"] = null,
) =>
  askHold(w.start.store, { form: "bundle", bundle: question.id }, (hold) =>
    w.act(ctx, (tx) =>
      expungeHeld(w.writing, tx, ctx, question, { places, ground, reason: "Not ours to hold", hold, over }),
    ),
  );
/** The tables, of any package, that hold a word anywhere. */
const holding = (state: DurableObjectState, word: string): readonly string[] =>
  state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => !name.startsWith("_cf_"))
    .filter((name) => JSON.stringify(state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(word));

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
      assert.deepEqual(codes, ["in_published_case", "in_published_case", "in_published_case", "published_finding"]);
      assert.equal(code(write(w, ann, locked, "leg_withdrawn", { live: { legs: [leg], grounds: [ground] } })), "ok");
      const reopened = wrote(w, ann, w.read(ann, grouped.id), "reopened");
      assert.deepEqual([reopened.state, reopened.published], ["open", "reopened"]);
      assert.equal(code(write(w, ann, reopened, "reopened")), "nothing_to_reopen");
      assert.equal(code(write(w, ann, reopened, "set_aside", { state: "deferred" })), "published_finding");
      assert.equal(code(write(w, ann, reopened, "reworded", { words: "Was there a vote?" })), "ok");
      await w.publish(grouped.id, of);
      assert.equal(w.read(ann, grouped.id).published, "locked");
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
      const concluded = wrote(w, ann, accepted, "concluded", concludedOn(a));
      assert.deepEqual([concluded.state, concluded.conclusion?.adopted], ["concluded", true]);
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
      facts: [{ name: "place", code: "surfaced_why" }],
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
