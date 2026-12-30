// The door in workerd, over a real store: an owner's handler writes through its own handle in its own scope, and
// nothing is written when admission, the dry run, the standing check or the handler itself refuses.
import assert from "node:assert/strict";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import {
  bindPackage,
  declareTable,
  openStore,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  read,
  run,
  sql,
  type TableDeclaration,
  transact,
  writesSoFar,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  admitCaller,
  bindOpsPackage,
  call,
  createOps,
  type DoorRequest,
  declareOp,
  onceInCall,
  provideOp,
  type ResolvedCaller,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  registerWriteCount,
  type SessionId,
  type StandingCheck,
  serve,
} from "../../contract.ts";

function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
const NOW = Date.UTC(2026, 11, 21, 9, 30);

type NoteArgs = { readonly id: string; readonly body: string };
type NoteCode = "args_malformed" | "note_locked" | "note_missing";

function parseNote(input: unknown): Outcome<NoteArgs, NoteCode> {
  if (typeof input !== "object" || input === null) return { ok: false, code: "args_malformed" };
  const { id, body } = input as { id?: unknown; body?: unknown };
  return typeof id === "string" && typeof body === "string"
    ? { ok: true, value: { id, body } }
    : { ok: false, code: "args_malformed" };
}

const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  "session-ann": {
    caller: value(parseActor("ann")),
    class: "interface",
    actsFor: value(parseActor("ann")),
    session: "s-1" as SessionId,
  },
};

const notesTable = (): TableDeclaration =>
  value(
    declareTable({
      name: "notes",
      mode: "mutable",
      key: ["id"],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [
        { step: 1, statements: (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, body TEXT, locked INTEGER)`] },
      ],
    }),
  );

const NOTE_EDIT = value(
  declareOp<NoteArgs, "one", { readonly id: string }, NoteCode, "authored">({
    owner: pkg("notes"),
    name: "note_edit",
    classes: ["interface"],
    nature: "authored",
    weight: { rung: "reasoned", neverUndone: false, effectOutside: false },
    applies: "one",
    target: "note",
    dryRun: true,
    parse: parseNote,
  }),
);

/** A kernel over the case's own storage object, with `notes` bound to the store and to ops and its op provided. */
function world(state: DurableObjectState, scope: "head" | "corpus" = "head") {
  const store = value(
    openStore(
      state.storage,
      value(parseStoreName("oakland-team")),
      { now: () => NOW },
      { fill: (bytes) => crypto.getRandomValues(bytes) },
    ),
  );
  const table = notesTable();
  const declaration = { name: pkg("notes"), scope, tables: [table], idKinds: [], dependsOn: [] };
  const own: PackageStore = value(bindPackage(store, declaration));
  const ops = createOps<"credential_unknown", never>({ now: () => NOW });
  value(
    registerClassResolver(ops, async (presented) =>
      typeof presented === "string" && Object.hasOwn(CALLERS, presented)
        ? { ok: true, value: CALLERS[presented] as ResolvedCaller }
        : presented === undefined
          ? {
              ok: true,
              value: { caller: value(parseActor("stranger")), class: "stranger", actsFor: null, session: null },
            }
          : { ok: false, code: "credential_unknown" },
    ),
  );
  value(registerSightProducer(ops, () => ({ ok: true, value: { projects: [], skeleton: [], administers: false } })));
  value(registerWriteCount(ops, () => writesSoFar(store)));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  const hold = value(bindOpsPackage(ops, declaration));
  const desk = value(bindOpsPackage(ops, { name: pkg("desk"), scope: "head", tables: [], idKinds: [], dependsOn: [] }));
  const reader = value(
    bindOpsPackage(ops, { name: pkg("reader"), scope: "head", tables: [], idKinds: [], dependsOn: [pkg("notes")] }),
  );
  const rows = () => value(read(own, sql`SELECT id, body, locked FROM ${table} ORDER BY id`));
  // The standing check reads the note as it stands; the handler and the dry run run it first.
  const standing: StandingCheck<NoteCode> = async (_ctx, target) => {
    const [row] = value(read(own, sql`SELECT locked FROM ${table} WHERE id = ${target}`));
    if (row === undefined) return [{ code: "note_missing" }];
    return row.locked === 1 ? [{ code: "note_locked", items: [target] }] : [];
  };
  value(
    provideOp(
      hold,
      NOTE_EDIT,
      async (ctx, args) => {
        const [refusal] = await standing(ctx, args.id as Id<string>);
        if (refusal !== undefined)
          return { ok: false, code: refusal.code, ...(refusal.items ? { items: refusal.items } : {}) };
        return transact(own, { producedBy: { component: pkg("notes"), version: "1.0.0" }, actor: ctx.caller }, (tx) => {
          const written = run(tx, sql`UPDATE ${table} SET body = ${args.body} WHERE id = ${args.id}`);
          return written.ok ? { ok: true, value: { id: args.id } } : { ok: false, code: "note_missing" };
        });
      },
      async (ctx, args) => standing(ctx, args.id as Id<string>),
      standing,
    ),
  );
  const seed = (id: string, locked: 0 | 1) =>
    value(
      transact(
        own,
        { producedBy: { component: pkg("notes"), version: "1.0.0" }, actor: value(parseActor("seed")) },
        (tx) => run(tx, sql`INSERT INTO ${table} (id, body, locked) VALUES (${id}, ${"first"}, ${locked})`),
      ),
    );
  return { ops, rows, seed, desk, reader, own, table, hold };
}

const request = (parts: Partial<DoorRequest>): DoorRequest => ({
  op: undefined,
  args: undefined,
  credential: undefined,
  dryRun: undefined,
  target: undefined,
  ...parts,
});

export const Cases = casesObject({
  "an authored op through the door writes through its owner's own handle, and answers its receipt": async (state) => {
    const { ops, rows, seed } = world(state);
    seed("N-1", 0);
    const answer = await serve(
      ops,
      request({ op: "note_edit", args: { id: "N-1", body: "second" }, credential: "session-ann" }),
    );
    assert.deepEqual(answer, {
      ok: true,
      value: { written: { id: "N-1" }, by: "ann", at: "2026-12-21T09:30:00.000Z" },
    });
    assert.deepEqual(rows(), [{ id: "N-1", body: "second", locked: 0 }]);
  },

  "a caller admission refuses writes nothing, and the handler never runs": async (state) => {
    const { ops, rows, seed } = world(state);
    seed("N-1", 0);
    assert.deepEqual(await serve(ops, request({ op: "note_edit", args: { id: "N-1", body: "x" } })), {
      ok: false,
      code: "class_refused",
      refusedClass: "stranger",
    });
    assert.deepEqual(rows(), [{ id: "N-1", body: "first", locked: 0 }]);
  },

  "a dry run and an object's needs read the record as it stands and write nothing": async (state) => {
    const { ops, rows, seed } = world(state);
    seed("N-1", 1);
    seed("N-2", 0);
    const ann = "session-ann";
    assert.deepEqual(
      await serve(ops, request({ op: "note_edit", args: { id: "N-1", body: "x" }, credential: ann, dryRun: true })),
      { ok: true, value: [{ code: "note_locked", items: ["N-1"] }] },
    );
    assert.deepEqual(
      await serve(ops, request({ op: "note_edit", args: { id: "N-2", body: "x" }, credential: ann, dryRun: true })),
      { ok: true, value: [] },
    );
    const needs = await serve(ops, request({ credential: ann, target: { kind: "note", id: "N-1" } }));
    assert.ok(needs.ok);
    assert.deepEqual(
      (needs.value as readonly { refusals: unknown }[]).map((act) => act.refusals),
      [[{ code: "note_locked", items: ["N-1"] }]],
    );
    assert.deepEqual(rows(), [
      { id: "N-1", body: "first", locked: 1 },
      { id: "N-2", body: "first", locked: 0 },
    ]);
  },

  "the handler's standing check refuses first, as the dry run foresaw, and nothing is written": async (state) => {
    const { ops, rows, seed } = world(state);
    seed("N-1", 1);
    assert.deepEqual(
      await serve(ops, request({ op: "note_edit", args: { id: "N-1", body: "x" }, credential: "session-ann" })),
      { ok: false, code: "note_locked", items: ["N-1"] },
    );
    assert.deepEqual(
      await serve(ops, request({ op: "note_edit", args: { id: "N-9", body: "x" }, credential: "session-ann" })),
      { ok: false, code: "note_missing" },
    );
    assert.deepEqual(rows(), [{ id: "N-1", body: "first", locked: 1 }]);
  },

  // canon:jc5qp7 — What a call has worked out is kept for that call, and worked out anew only after a write
  "an act that checks, and checks again as it writes, works it out once, and anew after its write and its undoing":
    async (state) => {
      const { ops, rows, seed, own, table, hold } = world(state);
      seed("N-1", 0);
      const ctx = value(await admitCaller(ops, "session-ann"));
      let done = 0;
      const body = () =>
        onceInCall(hold, ctx, "the note's words", () => {
          done++;
          return rows()[0]?.body;
        });
      const act = (lands: boolean) =>
        transact(
          own,
          { producedBy: { component: pkg("notes"), version: "1.0.0" }, actor: ctx.caller },
          (tx): Outcome<true, "note_locked"> => {
            const before = done;
            body();
            assert.equal(done, before, "nothing was written since the first check");
            value(run(tx, sql`UPDATE ${table} SET body = 'second'`));
            assert.equal(body(), "second");
            return lands ? { ok: true, value: true } : { ok: false, code: "note_locked" };
          },
        );
      assert.equal(body(), "first");
      assert.equal(act(false).ok, false);
      assert.equal(body(), "first", "what was written was undone");
      value(act(true));
      assert.equal(body(), "second");
      seed("N-0", 0);
      assert.equal(body(), "first", "another's write empties it too");
    },

  // canon:b5zd75 — The ops kernel routes a call to the head first, then to the owning scope
  // canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
  "an op whose owner is bound in another scope runs there, reached from the head by the door and a dependent's call":
    async (state) => {
      const { ops, rows, seed, reader, desk } = world(state, "corpus");
      seed("N-1", 0);
      const ann = "session-ann";
      assert.equal(
        (await serve(ops, request({ op: "note_edit", args: { id: "N-1", body: "second" }, credential: ann }))).ok,
        true,
      );
      const ctx = value(await admitCaller(ops, ann));
      assert.deepEqual(await call(reader, ctx, NOTE_EDIT, { id: "N-1", body: "third" }), {
        ok: true,
        value: { written: { id: "N-1" }, by: "ann", at: "2026-12-21T09:30:00.000Z" },
      });
      assert.deepEqual(await call(desk, ctx, NOTE_EDIT, { id: "N-1", body: "fourth" }), {
        ok: false,
        code: "not_a_dependency",
      });
      assert.deepEqual(rows(), [{ id: "N-1", body: "third", locked: 0 }]);
    },
});
