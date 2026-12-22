// Adoption and the lens: who puts a set in force and what is pinned, how the effective lens is formed, its one
// fingerprint, what it says of itself aloud, and what a caller who may not see something is told.
import assert from "node:assert/strict";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { askHold, expunge, transact } from "@civicsmith/kernel-store";
import type { EntityId, Page } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptBiasSet,
  BIAS_PACKAGE,
  bearingOn,
  biasSetHistory,
  createBiasSet,
  type Lens,
  type LensInForce,
  lensFor,
  moveBiasSet,
  readBiasSet,
  readLens,
  readStatementStanding,
  reviseBiasSet,
  type SetEntry,
  type StatementRef,
  stampLens,
  statementInForce,
  withdrawBiasAdoption,
} from "../../contract.ts";
import {
  act,
  actor,
  adopt,
  adoptedSet,
  BUDGET,
  content,
  entity,
  inForce,
  nth,
  OVERSIGHT,
  refusedWith,
  related,
  statement,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const NONE: Lens = { inForce: false, pinsNotInForce: [] };

function lens(w: World, project: typeof OVERSIGHT | null = null, ctx = w.ctx.ann): LensInForce {
  const read = lensFor(w.bias, ctx, project);
  if (read.inForce !== true) assert.fail("a lens is in force");
  return read;
}
/** The statements in force, each as its set's place in the list given and its id. */
const ids = (w: World, sets: readonly { readonly set: string }[], project: typeof OVERSIGHT | null = null) =>
  lens(w, project)
    .statements.map((one) => `${sets.findIndex((held) => held.set === one.set)}:${one.id}`)
    .sort();
const ref = (set: { readonly set: string }, n = 1) => ({ set: set.set, statement: nth(n) }) as StatementRef;
const over = (set: { readonly set: string }, n = 1) => ({ overrides: ref(set, n) });
const adoption = (w: World, args: Record<string, unknown>, ctx = w.ctx.ada) =>
  act(w, adoptBiasSet, { revision: 1, project: null, reason: "It is how we work.", ...args }, ctx);
const inference = (effect: string, more: Record<string, unknown> = {}) =>
  statement({ kind: "inference", effect, text: "Silence does not mean consent.", ...more });

/** Expunges a revision's words, as the package that owns them could. */
async function expungeWords(w: World, set: string): Promise<void> {
  const { store } = w.start;
  const table = BIAS_PACKAGE.tables.find((one) => String(one.name) === "revision");
  if (table === undefined) assert.fail("the words are held in a table of their own");
  const attribution = { producedBy: { component: BIAS_PACKAGE.name, version: "0.1.0" }, actor: actor("ada") };
  await askHold(store, { form: "bundle", bundle: set as never }, (hold) =>
    value(
      transact(store, attribution, (tx) =>
        expunge(tx, table, { set_id: set, revision: 1 }, { ground: "confidential" }, actor("ada"), hold),
      ),
    ),
  );
}

export const Cases = casesObject({
  // canon:q84dy1 — With nothing adopted, "no manifest was in force", never an empty lens
  // canon:yez18h — Only a member's authored adoption of an adopted revision puts a lens in force
  "nothing is in force until a set at adopted is adopted at a level": async (state) => {
    const w = await world(state);
    assert.deepEqual(lensFor(w.bias, w.ctx.ann, null), NONE);
    const made = await adoptedSet(w, [statement()]);
    assert.deepEqual(lensFor(w.bias, w.ctx.ann, null), NONE);
    const written = await adopt(w, made.set);
    assert.deepEqual(
      [written.pins, written.revision, written.by, written.project, written.source],
      ["in_force", 1, "ada", null, null],
    );
    const { sets, statements, disclosures, pinsNotInForce } = lens(w);
    assert.deepEqual(
      sets.map(({ set, revision, level, by, reason, doesNotEnforce }) => ({
        set,
        revision,
        level,
        by,
        reason,
        doesNotEnforce,
      })),
      [
        {
          set: made.set,
          revision: 1,
          level: "team",
          by: "ada",
          reason: "It is how we work.",
          doesNotEnforce: "It checks no headline.",
        },
      ],
    );
    assert.deepEqual(
      statements.map((one) => [one.set, one.id, one.level]),
      [[made.set, nth(1), "team"]],
    );
    assert.deepEqual([disclosures.overrides, disclosures.interactions, pinsNotInForce], [[], [], []]);
  },

  // canon:8fjfcz — An adoption carries the adopter's own reason, in their words
  // canon:m97ce0 — An adoption's reason is at most 2,000 characters
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "an adoption is refused by name: who may not, what is not offered, and a reason missing or over": async (state) => {
    const w = await world(state);
    const team = await adoptedSet(w, [statement()]);
    const own = await adoptedSet(w, [statement()], { project: OVERSIGHT });
    const draft = await wrote(w, createBiasSet, { project: null, content: content(), standsAt: "draft" });
    refusedWith(await adoption(w, { set: team.set }, w.ctx.sessionless), "not_a_member");
    refusedWith(await adoption(w, { set: team.set }, w.ctx.assistant), "assistant_fenced");
    refusedWith(await adoption(w, { set: team.set }, w.ctx.ann), "not_an_administrator");
    refusedWith(await adoption(w, { set: team.set, project: OVERSIGHT }, w.ctx.ann), "not_an_owner");
    refusedWith(await adoption(w, { set: team.set, project: OVERSIGHT }, w.ctx.eve), "not_a_participant");
    refusedWith(await adoption(w, { set: team.set, project: OVERSIGHT }, w.ctx.ivy), "not_joined");
    // A project out of sight is refused before anything is said of the set, and as one that is none.
    for (const project of [BUDGET, "PROJ-2026-0999"])
      refusedWith(await adoption(w, { set: "BIAS-2026-abcdefgh12345678", project, reason: "" }), "project_absent");
    refusedWith(await adoption(w, { set: own.set }, w.ctx.bo), "set_unknown");
    refusedWith(await adoption(w, { set: own.set }), "set_made_for_project");
    refusedWith(await adoption(w, { set: team.set, revision: 2 }), "revision_unknown");
    refusedWith(await adoption(w, { set: draft.set }), "revision_not_offered");
    refusedWith(await adoption(w, { set: team.set, reason: " \n" }), "reason_missing");
    refusedWith(await adoption(w, { set: team.set, reason: "x".repeat(2001) }), "reason_over");
    refusedWith(await adoption(w, { set: team.set, revision: 1.5 }), "arguments_malformed");
    assert.deepEqual(lensFor(w.bias, w.ctx.ann, null), NONE);
    value(await adoption(w, { set: team.set, reason: "x".repeat(2000) }));
    // On a re-adoption too.
    refusedWith(await adoption(w, { set: team.set, reason: "" }), "reason_missing");
    const revised = { set: team.set, from: 1, content: content(), standsAt: "adopted", reason: "Clearer." };
    value(await act(w, reviseBiasSet, revised, w.ctx.ada));
    refusedWith(await adoption(w, { set: team.set, revision: 1 }), "revision_stale");
  },

  // canon:hqe124 — Promoting a set to adopted re-pins every adoption of it in the same act
  // canon:a4esjz — Re-pinning on promotion keeps the adopter and the time of adoption
  "every adoption of the words in force follows new ones, its adopter and time kept and its source read anew": async (
    state,
  ) => {
    const w = await world(state);
    const made = await inForce(w, [statement()]);
    await adopt(w, made.set, BUDGET);
    const [before] = lens(w).sets;
    w.clock.advance(60_000);
    const source = { name: "The Press Council", address: null, retrieved: "2026-12-01", sha256: "a".repeat(64) };
    const next = content([statement({ id: nth(1), text: "Read them against the audit." })], { source });
    const args = { set: made.set, from: 1, content: next, standsAt: "adopted", reason: "Clearer." };
    // The answer says nothing of who had adopted it.
    assert.deepEqual(await wrote(w, reviseBiasSet, args, w.ctx.ada), {
      set: made.set,
      revision: 2,
      standsAt: "adopted",
    });
    for (const [project, ctx] of [
      [null, w.ctx.ann],
      [BUDGET, w.ctx.bo],
    ] as const) {
      const read = lens(w, project, ctx);
      assert.deepEqual([read.sets[0]?.revision, read.sets[0]?.source], [2, source]);
      assert.equal(read.statements[0]?.text, "Read them against the audit.");
    }
    const [after] = lens(w).sets;
    assert.deepEqual([after?.by, after?.at, after?.reason], [before?.by, before?.at, before?.reason]);
  },

  // canon:mdb39q — Adopting a proposed revision is a replacement, never a pre-authorization
  // canon:vm8mwb — An adoption that pins a proposed revision says so wherever the lens is read
  "an adoption that pins a proposal stays on it, puts nothing in force, and comes in only with that revision": async (
    state,
  ) => {
    const w = await world(state);
    const made = await inForce(w, [statement()]);
    const offer = async (from: number, title: string) =>
      wrote(w, reviseBiasSet, {
        set: made.set,
        from,
        content: content([statement({ id: nth(1), text: `${title}.` })], { title }),
        standsAt: "proposed",
        reason: "Better.",
      });
    await offer(1, "Second");
    assert.equal((await adopt(w, made.set, null, 2)).pins, "proposed");
    const pin = { set: made.set, revision: 2, level: "team", by: "ada" };
    const pins = () => lensFor(w.bias, w.ctx.ann, null).pinsNotInForce.map(({ at: _, ...one }) => one);
    assert.equal(lensFor(w.bias, w.ctx.ann, null).inForce, false);
    assert.deepEqual(pins(), [{ ...pin, standsAt: "proposed" }]);
    // Replaced by another, which is adopted: the adopter stays on the words they read.
    await offer(2, "Third");
    await wrote(w, moveBiasSet, { set: made.set, revision: 3, to: "adopted", reason: "Yes." }, w.ctx.ada);
    assert.equal(lensFor(w.bias, w.ctx.ann, null).inForce, false);
    assert.deepEqual(pins(), [{ ...pin, standsAt: "superseded" }]);

    await offer(3, "Fourth");
    await adopt(w, made.set, null, 4);
    await wrote(w, moveBiasSet, { set: made.set, revision: 4, to: "adopted", reason: "Yes." }, w.ctx.ada);
    assert.equal(lens(w).statements[0]?.text, "Fourth.");
    assert.deepEqual(pins(), []);
  },

  // canon:bczhmt — Whoever may adopt a set for the team or a project changes its adopted words, retires it, or takes its adoption back, with a reason
  "an adoption is taken back by whoever may adopt there, and both acts stay in the set's history": async (state) => {
    const w = await world(state);
    const made = await inForce(w, [statement()]);
    const withdraw = (args: Record<string, unknown>, ctx = w.ctx.ada) =>
      act(w, withdrawBiasAdoption, { set: made.set, project: null, reason: "It no longer fits.", ...args }, ctx);
    refusedWith(await withdraw({}, w.ctx.ann), "not_an_administrator");
    refusedWith(await withdraw({}, w.ctx.sessionless), "not_a_member");
    refusedWith(await withdraw({ project: OVERSIGHT }), "adoption_absent");
    refusedWith(await withdraw({ project: OVERSIGHT }, w.ctx.ann), "not_an_owner");
    refusedWith(await withdraw({ set: "BIAS-2026-abcdefgh12345678" }), "set_unknown");
    refusedWith(await withdraw({ reason: "" }), "reason_missing");
    refusedWith(await withdraw({ reason: "x".repeat(2001) }), "reason_over");
    assert.equal(lens(w).sets.length, 1);
    value(await withdraw({}));
    assert.deepEqual(lensFor(w.bias, w.ctx.ann, null), NONE);
    const history = value(await act(w, biasSetHistory, { set: made.set, after: null, limit: 2 }));
    assert.deepEqual(
      history.items.map((one) => one.entry),
      ["adoption_withdrawn", "adopted"],
    );
  },

  // canon:67za9c — A project the viewer may not see answers as a project with no lens
  "a set's history leaves out, uncounted, the adoption of a project the caller does not see": async (state) => {
    const w = await world(state);
    const made = await inForce(w, [statement()]);
    await adopt(w, made.set, BUDGET);
    await adopt(w, made.set, OVERSIGHT);
    const read = async (ctx = w.ctx.ann) => {
      const seen: string[] = [];
      let after: string | null = null;
      do {
        const page: Page<SetEntry> = value(await act(w, biasSetHistory, { set: made.set, after, limit: 1 }, ctx));
        for (const one of page.items) seen.push("project" in one ? `${one.entry}:${one.project ?? "team"}` : one.entry);
        after = page.next;
      } while (after !== null);
      return seen;
    };
    assert.deepEqual(await read(), [`adopted:${OVERSIGHT}`, "adopted:team", "moved", "revised"]);
    assert.deepEqual(await read(w.ctx.bo), [`adopted:${BUDGET}`, "adopted:team", "moved", "revised"]);
    for (const after of ["1", "abc-0123456789abcdef"])
      refusedWith(await act(w, biasSetHistory, { set: made.set, after, limit: 1 }), "position_malformed");
  },

  // canon:wggwty — How the effective lens is formed
  // canon:98n310 — A project override of a locked team statement is a conformance error
  "the lens is the team's statements, less those a project nullifies or replaces unlocked, with the project's own":
    async (state) => {
      const w = await world(state);
      const team = await inForce(w, [
        statement(),
        statement({ text: "Ask for the sign-in sheet." }),
        statement({ text: "Read the annexes.", locked: true }),
      ]);
      const idle = await adoptedSet(w, [statement()]);
      const own = await inForce(
        w,
        [
          statement({ text: null, ...over(team), justification: "It does not fit us." }),
          statement({ text: "Ask who signed.", ...over(team, 2) }),
          statement({ text: "Skip the annexes.", ...over(team, 3) }),
          statement({ text: "Ask who was told.", ...over(idle) }),
          statement({ text: null, ...over(idle) }),
          statement({ text: "Look at the envelope." }),
        ],
        OVERSIGHT,
      );
      const sets = [team, own];
      assert.deepEqual(ids(w, sets), ["0:s0001", "0:s0002", "0:s0003"]);
      assert.deepEqual(ids(w, sets, OVERSIGHT), ["0:s0003", "1:s0002", "1:s0004", "1:s0006"]);
      const { overrides } = lens(w, OVERSIGHT).disclosures;
      assert.deepEqual(
        overrides.map((one) => [one.by.statement, one.does, one.outcome, one.teamJustification !== null]),
        [
          [nth(1), "nullifies", "applied", true],
          [nth(2), "replaces", "applied", true],
          [nth(3), "replaces", "violation", true],
          [nth(4), "replaces", "idle", false],
          [nth(5), "nullifies", "idle", false],
        ],
      );
      assert.equal(overrides[0]?.justification, "It does not fit us.");
      // The statements stand in the order of their sets, then of their ids.
      const order = lens(w, OVERSIGHT).statements.map((one) => `${one.set}:${one.id}`);
      assert.deepEqual(order, [...order].sort());
    },

  // canon:tjpk6c — A lock is set by the team's adoption of the statement that carries it, so administrators set locks
  "a lock binds only while the team has adopted the set": async (state) => {
    const w = await world(state);
    const team = await adoptedSet(w, [statement({ locked: true })]);
    await adopt(w, team.set, OVERSIGHT);
    const own = await inForce(
      w,
      [statement({ text: null, ...over(team) }), statement({ text: "Ask first." })],
      OVERSIGHT,
    );
    assert.deepEqual(ids(w, [team, own], OVERSIGHT), ["1:s0002"]);
    await adopt(w, team.set);
    assert.deepEqual(ids(w, [team, own], OVERSIGHT), ["0:s0001", "1:s0002"]);
    const read = lens(w, OVERSIGHT);
    assert.equal(read.disclosures.overrides[0]?.outcome, "violation");
    // A set both levels adopted is the team's.
    assert.deepEqual(
      read.sets.map((one) => [one.set, one.level]).sort(),
      [
        [team.set, "team"],
        [own.set, "project"],
      ].sort(),
    );
  },

  // canon:b8x4gp — A project statement on a team statement's subject is listed as an interaction
  // canon:53hnbc — Override is defined by effect, not by form
  // canon:w9cfn5 — Mechanical equivalence between subjects goes exactly as far as the registry declares
  "a project's statement is listed beside each of the team's on its subject that it does not name": async (state) => {
    const w = await world(state);
    const [clerk, office, city] = [
      await entity(w, "City Clerk"),
      await entity(w, "Clerk's Office"),
      await entity(w, "City"),
    ];
    const through = await related(w, clerk, office);
    await related(w, office, city);
    const team = await inForce(w, [
      inference("blocks", { subject: clerk }),
      inference("blocks", { subject: office, locked: true }),
      statement({ subject: city }),
    ]);
    const own = await inForce(
      w,
      [
        inference("licenses", { subject: clerk, justification: "The clerk told us so.", ...over(team) }),
        inference("licenses", { subject: clerk }),
      ],
      OVERSIGHT,
    );
    const { interactions } = lens(w, OVERSIGHT).disclosures;
    // The one named is out of the lens; the relation joins one step, and never reaches the city.
    assert.deepEqual(
      interactions.map(({ project, team: of, ...rest }) => [
        project.statement,
        of.statement,
        rest.through,
        rest.loosens,
        rest.locked,
      ]),
      [
        [nth(1), nth(2), through, true, true],
        [nth(2), nth(2), through, true, true],
      ],
    );
    assert.equal(interactions[0]?.justification, "The clerk told us so.");
    assert.equal(own.set, interactions[0]?.project.set);
    assert.deepEqual(lens(w).disclosures.interactions, []);
  },

  // canon:8cnb7e — Introducing a new subject is a loud, disclosed act
  "a statement in force on a subject the registry does not hold is listed": async (state) => {
    const w = await world(state);
    const clerk = await entity(w, "City Clerk");
    const made = await inForce(w, [statement({ subject: clerk }), statement()]);
    assert.deepEqual(lens(w).disclosures.newSubjects, [{ statement: ref(made, 2), subject: "ENT-2026-0900" }]);
  },

  // canon:t1rtdf — A lens has one fingerprint over its whole effective set
  // canon:sxfc7j — What the fingerprint covers, computed before any paging
  "one lens has one fingerprint, whatever page is asked, that whoever holds it can compute again": async (state) => {
    const w = await world(state);
    const many = Array.from({ length: 5 }, (_, n) => statement({ text: `Look at page ${n}.` }));
    const made = await inForce(w, [...many, inference("blocks")]);
    const whole = lens(w);
    const covered = whole.statements.map((one) => [
      one.set,
      one.id,
      one.kind,
      one.effect,
      one.subject,
      one.text,
      one.justification,
      one.locked,
    ]);
    assert.equal(whole.fingerprint, sha256(canonicalJson(covered as unknown as JsonValue)));
    const seen: string[] = [];
    let after: string | null = null;
    do {
      const page: { readonly lens: Lens; readonly total: number; readonly next: string | null } = value(
        await act(w, readLens, { project: null, after, limit: 4 }),
      );
      assert.ok(page.lens.inForce === true && page.lens.fingerprint === whole.fingerprint && page.total === 6);
      seen.push(...page.lens.statements.map((one) => one.id));
      after = page.next;
    } while (after !== null);
    assert.deepEqual(
      seen,
      whole.statements.map((one) => one.id),
    );
    refusedWith(await act(w, readLens, { project: null, after: "nowhere", limit: 4 }), "position_malformed");
    refusedWith(await act(w, readLens, { project: null, after: null, limit: 501 }), "arguments_malformed");

    // What it covers moves it: the direction of an inference among it. What it does not cover leaves it.
    const revise = async (from: number, change: Record<string, unknown>, more: Record<string, unknown> = {}) => {
      const held = value(await act(w, readBiasSet, { set: made.set, revision: null })).content;
      const statements = held.statements.map((one) => (one.id === nth(6) ? { ...one, ...change } : one));
      const next = { ...held, statements, ...more };
      await wrote(
        w,
        reviseBiasSet,
        { set: made.set, from, content: next, standsAt: "adopted", reason: "Clearer." },
        w.ctx.ada,
      );
      return lens(w).fingerprint;
    };
    assert.equal(await revise(1, {}, { title: "Renamed", doesNotEnforce: "Nothing of note." }), whole.fingerprint);
    assert.notEqual(await revise(2, { effect: "licenses" }), whole.fingerprint);
    assert.equal(await revise(3, { effect: "blocks" }), whole.fingerprint);
    assert.notEqual(await revise(4, { locked: true }), whole.fingerprint);
  },

  // canon:jbv9ws — A pin whose text cannot be produced is undetermined, never "not in force"
  "a lens whose words are no longer held is undetermined in every read": async (state) => {
    const w = await world(state);
    const made = await inForce(w, [statement()]);
    await expungeWords(w, made.set);
    const read = lensFor(w.bias, w.ctx.ann, null);
    assert.deepEqual(read, {
      inForce: null,
      unreadable: [{ set: made.set, revision: 1, level: "team" }],
      pinsNotInForce: [],
    });
    assert.deepEqual(statementInForce(w.bias, w.ctx.ann, null, ref(made)), { inForce: null });
    assert.deepEqual(stampLens(w.bias, w.ctx.ann, null).lens, { inForce: null });
    refusedWith(bearingOn(w.bias, w.ctx.ann, null, []), "lens_unreadable");
  },

  // canon:6k525y — Whether one statement is in force can be asked, and asking writes nothing
  "one statement is in force, is not, with the lens it was looked for in, or no lens is": async (state) => {
    const w = await world(state);
    const made = await adoptedSet(w, [statement()]);
    const asked = (one: StatementRef, project: typeof OVERSIGHT | null = null, ctx = w.ctx.ann) =>
      statementInForce(w.bias, ctx, project, one);
    assert.deepEqual(asked(ref(made)), { inForce: false, fingerprint: null });
    await adopt(w, made.set);
    const own = await inForce(w, [statement({ text: null, ...over(made) }), statement()], OVERSIGHT);
    const { fingerprint } = lens(w);
    const [first] = lens(w).statements;
    assert.deepEqual(asked(ref(made)), { inForce: true, statement: first, fingerprint });
    assert.deepEqual(asked(ref(made, 2)), { inForce: false, fingerprint });
    // Nullified, it is out of the project's lens, and the nullification is in force as nothing.
    for (const one of [ref(made), ref(own)]) assert.equal(asked(one, OVERSIGHT).inForce, false);
    assert.equal(asked(ref(own, 2), OVERSIGHT).inForce, true);
    // To who does not see the project, its statements are not in force and the team's are.
    assert.deepEqual(asked(ref(own, 2), OVERSIGHT, w.ctx.bo), { inForce: false, fingerprint });
    const op = await act(w, readStatementStanding, { project: OVERSIGHT, ...ref(own, 2) }, w.ctx.assistant);
    assert.deepEqual(value(op), asked(ref(own, 2), OVERSIGHT));
  },

  // canon:67za9c — A project the viewer may not see answers as a project with no lens
  "a project out of sight, and an id that names none, answer the team's own lens": async (state) => {
    const w = await world(state);
    await inForce(w, [statement()]);
    await inForce(w, [statement()], OVERSIGHT);
    const team = lensFor(w.bias, w.ctx.bo, null);
    for (const project of [OVERSIGHT, "PROJ-2026-0999" as typeof OVERSIGHT]) {
      assert.deepEqual(lensFor(w.bias, w.ctx.bo, project), team);
      // A stamp is evidence, so it states no lens the work was not made under.
      assert.deepEqual(stampLens(w.bias, w.ctx.bo, project), { project, lens: { inForce: null } });
    }
    assert.deepEqual(stampLens(w.bias, w.ctx.scheduler, "PROJ-2026-0999" as typeof OVERSIGHT).lens, { inForce: null });
    assert.notDeepEqual(lensFor(w.bias, w.ctx.ann, OVERSIGHT), team);
  },

  // canon:9b0gb8 — Every work product cites the manifest in force when it was made
  "a stamp names each set with its revision and level, or that no lens was in force": async (state) => {
    const w = await world(state);
    assert.deepEqual(stampLens(w.bias, w.ctx.ann, null), { project: null, lens: { inForce: false } });
    const team = await inForce(w, [statement()]);
    const own = await inForce(w, [statement()], OVERSIGHT);
    const { lens: stamped } = stampLens(w.bias, w.ctx.ann, OVERSIGHT);
    if (stamped.inForce !== true) assert.fail("a lens is in force");
    assert.equal(stamped.fingerprint, lens(w, OVERSIGHT).fingerprint);
    const sets = [
      { set: team.set, revision: 1, level: "team" },
      { set: own.set, revision: 1, level: "project" },
    ];
    assert.deepEqual(
      [...stamped.sets].sort((a, b) => (a.level < b.level ? 1 : -1)),
      sets,
    );
  },

  // canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
  "a licence yields to a block on its subject that it does not name, and scrutiny always applies": async (state) => {
    const w = await world(state);
    const [clerk, office] = [await entity(w, "City Clerk"), await entity(w, "Clerk's Office")];
    const through = await related(w, clerk, office);
    const subjects = [clerk, "ENT-2026-0900"] as readonly string[] as readonly EntityId[];
    assert.deepEqual(value(bearingOn(w.bias, w.ctx.ann, null, subjects)), null);
    const team = await inForce(w, [inference("blocks", { subject: office }), statement({ subject: clerk })]);
    const own = await inForce(w, [inference("licenses", { subject: clerk }), statement()], OVERSIGHT);
    const read = value(bearingOn(w.bias, w.ctx.ann, OVERSIGHT, subjects));
    assert.equal(read?.fingerprint, lens(w, OVERSIGHT).fingerprint);
    const told = read?.bearing.map((one) => ({
      on: one.subject,
      by: { set: one.statement.set, statement: one.statement.id },
      ...one,
    }));
    const find = (by: StatementRef) =>
      told?.filter((one) => one.by.set === by.set && one.by.statement === by.statement);
    assert.equal(told?.length, 4);
    assert.deepEqual(
      find(ref(own))?.map((one) => [one.on, one.through, one.yieldsTo]),
      [[clerk, null, [ref(team)]]],
    );
    assert.deepEqual(
      find(ref(team))?.map((one) => [one.on, one.through, one.yieldsTo]),
      [[clerk, through, []]],
    );
    assert.deepEqual(
      find(ref(own, 2))?.map((one) => one.on),
      ["ENT-2026-0900"],
    );
    refusedWith(bearingOn(w.bias, w.ctx.ann, null, new Array(501).fill(clerk)), "subjects_over");
  },

  "retiring a set takes it out of every lens, its adoptions with it": async (state) => {
    const w = await world(state);
    const made = await inForce(w, [statement()]);
    await wrote(w, moveBiasSet, { set: made.set, revision: 1, to: "retired", reason: "Done." }, w.ctx.ada);
    assert.deepEqual(lensFor(w.bias, w.ctx.ann, null), NONE);
    refusedWith(await adoption(w, { set: made.set }), "revision_not_offered");
  },
});
