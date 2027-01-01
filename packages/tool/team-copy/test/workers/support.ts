// Helpers shared by the cases: a Civicsmith over the case's own object, reached as the program's entry would reach it;
// a folder kept in memory; and a run of the program, whose words are their own keys.
import assert from "node:assert/strict";
import { type PartLock, partLocks } from "@civicsmith/found-part-locks";
import { copyStatement, NS_COPY, normalizeKey } from "@civicsmith/found-signatures";
import {
  registerLockedOwner,
  SOURCE_PARTS_ITEMS,
  SOURCE_PARTS_PACKAGE,
  SOURCE_PARTS_READINGS,
  startSourceParts,
} from "@civicsmith/intake-source-parts";
import {
  CREDENTIALS_PACKAGE,
  type FirstEntry,
  type FirstEntryChoices,
  keyStanding,
  type ResetSecret,
} from "@civicsmith/kernel-credentials";
import { type Instant, type JsonValue, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog } from "@civicsmith/kernel-notice";
import {
  bindOpsPackage,
  createOps,
  describeOp,
  provideOp,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  serve,
} from "@civicsmith/kernel-ops";
import { bindSchedulerPackage, createScheduler, fire, SCHEDULER_PACKAGE, start } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  bindPackage,
  declareTable,
  type ExportClass,
  exportTables,
  type Migration,
  nameExporter,
  nameRestorer,
  type OwnerReadings,
  openFiles,
  openStore,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  putFile,
  type Row,
  type RowNames,
  read,
  registerHoldCheck,
  run,
  type Scope,
  type Statement,
  sql,
  type TableDeclaration,
  type TableReading,
  transact,
} from "@civicsmith/kernel-store";
import {
  askForCompleteCopy,
  carriedAs,
  completeCopyAsked,
  EXPORT_ITEMS,
  EXPORT_PACKAGE,
  EXPORT_READINGS,
  registerLeftOut,
  registerOwnerReadings,
  startExport,
  type TableExpected,
} from "@civicsmith/slice-export";
import {
  RESTORE_ITEMS,
  RESTORE_PACKAGE,
  RESTORE_READINGS,
  registerRestoredReadings,
  startRestore,
} from "@civicsmith/slice-restore";
import {
  type Civicsmith,
  type CopyFolder,
  type OwnCivicsmith,
  runProgram,
  type TeamCopyWordKey,
  type TeamCopyWords,
} from "../../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

export const PROBE = value(parsePackageName("@civicsmith/slice-probe"));

// ---- a Civicsmith ----

/** The credential of an administrator's session, and their handle. */
export const ADMINISTRATOR = "admin";
const TEAM = "harbor-team";
/** What the scheduler presents. */
const SCHEDULER = "scheduler";

const table = (name: string, exportClass: ExportClass, key: readonly string[], ...steps: Migration["statements"][]) =>
  value(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass,
      bundleColumn: null,
      migrations: steps.map((statements, i) => ({ step: i + 1, statements })),
    }),
  );

/** Each version of an item, with the file it names and the text it names, by their digests. */
export const VERSION = table("version", "exported", ["item", "n"], (t) => [
  sql`CREATE TABLE ${t} (item TEXT, n INTEGER, file TEXT, body TEXT, PRIMARY KEY (item, n))`,
]);
export const BODY = table("body", "exported", ["sha256"], (t) => [
  sql`CREATE TABLE ${t} (sha256 TEXT PRIMARY KEY, body TEXT)`,
]);
export const SECRET = table("secret", "never", ["id"], (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY)`]);
/** Who gave what, which leaves only locked, and which every member may see. */
export const GIVEN_BY = table("given_by", "leaves_locked", ["id"], (t) => [
  sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, giver TEXT)`,
]);
export const TABLES = [BODY, VERSION, SECRET];

const NOTHING: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };
const reading = (says: TableReading["says"], names: (row: Row) => Partial<RowNames>): TableReading => ({
  says,
  read: (row) => ({ ...NOTHING, ...names(row) }),
});
const PROBE_READINGS: OwnerReadings = {
  owner: PROBE,
  tables: {
    version: reading(["names", "history"], ({ item, n, file, body }) => ({
      names: [
        ...(file === null
          ? []
          : [{ held: "file" as const, files: "captured" as const, sha256: file as Sha256Hex, size: null }]),
        ...(body === null ? [] : [{ held: "text" as const, sha256: body as Sha256Hex, size: null }]),
      ],
      history: [
        { item: String(item), entry: String(n), place: Number(n), base: n === 1 ? null : String(Number(n) - 1) },
      ],
    })),
    body: reading(["texts"], (row) => ({ texts: [{ sha256: row.sha256 as Sha256Hex, text: String(row.body) }] })),
  },
  accounts: ({ key }) => ({ items: typeof key.item === "string" ? [key.item] : [], texts: [] }),
};
const READINGS = [SOURCE_PARTS_READINGS, EXPORT_READINGS, RESTORE_READINGS, PROBE_READINGS];
const SCOPES: readonly Scope[] = ["head", "corpus", "meaning", "project", "published"];
const WRITER = { producedBy: { component: PROBE, version: "1.0.0" }, actor: value(parseActor("ann")) };

/** A team that Fay, its founder, and Ann administer, and where nobody has got in. */
const FAY_AND_ANN: FirstEntryChoices = { founder: "fay" as Actor, others: ["ann" as Actor] };

/** What lets in one of those who may be named, and nobody else. */
const entryOf = (choices: FirstEntryChoices): FirstEntry => ({
  choices: () => choices,
  letIn: (_tx, _ctx, member) =>
    member === choices.founder || choices.others.includes(member)
      ? { ok: true, value: { link: "csr_0f" as ResetSecret, lapses: "2026-12-29T09:30:00Z" as Instant } }
      : { ok: false, code: "administrator_absent" },
  entered: () => [],
});

export type World = {
  readonly probe: PackageStore;
  readonly own: OwnCivicsmith;
  /** Calls an op at the door, with the hosting account's credential or another. */
  readonly at: (credential: string) => Civicsmith;
  readonly store: (text: string) => Promise<Sha256Hex>;
  /** Lets time pass, in milliseconds. */
  readonly pass: (milliseconds: number) => void;
  /** Has the scheduler do what is due, as its alarm would. */
  readonly fire: () => Promise<unknown>;
  /** Expunges every row of who gave what. */
  readonly forgetGivers: () => void;
};

/** A Civicsmith as its composition root starts it, over the case's object as it stands. */
export async function world(
  state: DurableObjectState,
  env: { readonly FILES: R2Bucket },
  name: string,
  tables: readonly TableDeclaration[] = TABLES,
  choices: FirstEntryChoices = FAY_AND_ANN,
): Promise<World> {
  let now = Date.UTC(2026, 11, 22, 9, 30);
  const clock = { now: () => now };
  const randomness = drawnFrom(name);
  const named = value(parseStoreName(name));
  const database = value(openStore(state.storage, named, clock, randomness));
  value(registerHoldCheck(database, async () => false));
  const declared = { name: PROBE, scope: "corpus" as const, tables, idKinds: [], dependsOn: [] };
  const probe = value(bindPackage(database, declared));
  const ops = createOps<"credential_unknown", never>(clock);
  value(registerSourceKey(ops, "a key of thirty-two characters or more"));
  value(
    registerClassResolver(ops, async (presented) => {
      if (typeof presented === "object" && presented !== null && "away" in presented) {
        const away = value(parseActor(String(presented.away)));
        const looked = { caller: away, class: "interface" as const, actsFor: away, session: null, away: true };
        return { ok: true as const, value: looked };
      }
      const actor = value(parseActor(String(presented)));
      if (presented === ADMINISTRATOR) {
        const session = "s-admin" as SessionId;
        return { ok: true as const, value: { caller: actor, class: "interface" as const, actsFor: actor, session } };
      }
      const own = presented === "operator" || presented === SCHEDULER ? presented : ("stranger" as const);
      return { ok: true as const, value: { caller: actor, class: own, actsFor: null, session: null } };
    }),
  );
  value(
    registerSightProducer(ops, ({ caller }) => ({
      ok: true as const,
      value: { projects: "all" as const, skeleton: [], administers: String(caller) === ADMINISTRATOR },
    })),
  );
  const files = {
    captured: value(openFiles(env.FILES, named, "captured")),
    published: value(openFiles(env.FILES, named, "published")),
    imported: value(openFiles(env.FILES, named, "imported")),
  };
  const unread = {} as never;
  const catalog = createItemCatalog();
  const exporter = value(nameExporter(database, EXPORT_PACKAGE.name));
  // Credentials accept whatever key a member signs with.
  value(
    provideOp(
      value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
      keyStanding,
      async () => ({ ok: true, value: { accepted: true, why: null } }),
      null,
      null,
    ),
  );
  let alarm: number | null = null;
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      SCHEDULER,
      clock,
      {
        get: async () => alarm,
        set: async (at) => {
          alarm = at;
        },
        remove: async () => {
          alarm = null;
        },
      },
      value(bindPackage(database, SCHEDULER_PACKAGE)),
      10_000,
    ),
  );
  const parts = value(
    startSourceParts({
      store: value(bindPackage(database, SOURCE_PARTS_PACKAGE)),
      ops: value(bindOpsPackage(ops, SOURCE_PARTS_PACKAGE)),
      scheduler: value(bindSchedulerPackage(scheduler, SOURCE_PARTS_PACKAGE)),
      items: value(bindItemPackage(catalog, SOURCE_PARTS_PACKAGE.name, SOURCE_PARTS_ITEMS)),
      away: (member) => ({ away: member }) as never,
      activeMember: () => true,
      activeMembers: () => [ADMINISTRATOR as Actor],
      locks: partLocks(randomness),
      clock,
      randomness,
    }),
  );
  const exporting = value(
    startExport({
      store: value(bindPackage(database, EXPORT_PACKAGE)),
      ops: value(bindOpsPackage(ops, EXPORT_PACKAGE)),
      exporter,
      items: value(bindItemPackage(catalog, EXPORT_PACKAGE.name, EXPORT_ITEMS)),
      ...files,
      team: () => TEAM as never,
      entities: unread,
      time: unread,
      money: unread,
      organisations: unread,
      people: unread,
      clock,
      sourceParts: parts,
      custody: () => ({ administrators: [ADMINISTRATOR as Actor], founder: null }),
      keys: { revoked: () => false },
      zone: () => "UTC",
    }),
  );
  const restoring = value(
    startRestore({
      store: value(bindPackage(database, RESTORE_PACKAGE)),
      ops: value(bindOpsPackage(ops, RESTORE_PACKAGE)),
      restorer: value(nameRestorer(database, RESTORE_PACKAGE.name)),
      items: value(bindItemPackage(catalog, RESTORE_PACKAGE.name, RESTORE_ITEMS)),
      ...files,
      firstEntry: entryOf(choices),
      sourceParts: parts,
      clock,
    }),
  );
  for (const readings of READINGS) {
    value(registerOwnerReadings(exporting, readings));
    value(registerRestoredReadings(restoring, readings));
  }
  value(
    registerLeftOut(exporting, {
      owner: PROBE,
      what: "private_leads",
      table: BODY.name,
      of: (_member, at) => at.map(() => 0),
    }),
  );
  let expungings = 0;
  if (tables.includes(GIVEN_BY))
    value(
      registerLockedOwner(parts, {
        owner: PROBE,
        seen: () =>
          value(read(probe, sql`SELECT * FROM ${GIVEN_BY}`)).map((row) => ({
            table: GIVEN_BY.name,
            key: String(row.id),
            row,
          })),
        expungings: () => expungings,
        putBack: (rows) => {
          writeTo(probe, ...rows.map(({ row }) => givenBy(String(row.giver))));
          return 0;
        },
      }),
    );
  await start(scheduler);
  const expected = SCOPES.flatMap((scope) =>
    exportTables(exporter, scope).map(
      (declared): TableExpected => ({ scope, owner: declared.owner, table: declared.table, ...carriedAs(declared) }),
    ),
  );
  const at =
    (credential: string): Civicsmith =>
    (op, args) =>
      serve(ops, { op, args, credential, dryRun: undefined, target: undefined }) as Promise<Outcome<JsonValue, string>>;
  const store = async (text: string): Promise<Sha256Hex> => {
    const bytes = new TextEncoder().encode(text);
    value(await putFile(files.captured, sha256(bytes), bytes));
    return sha256(bytes);
  };
  return {
    probe,
    own: { readings: READINGS, tables: expected },
    at,
    store,
    pass: (milliseconds) => {
      now += milliseconds;
    },
    fire: () => fire(scheduler),
    forgetGivers: () => {
      expungings += 1;
      writeTo(probe, sql`DELETE FROM ${GIVEN_BY}`);
    },
  };
}

/** Bytes that go by a name, so that a case draws the same each time it runs. */
function drawnFrom(name: string) {
  let count = 0;
  return {
    fill: (bytes: Uint8Array) => {
      for (let at = 0; at < bytes.length; at += 32) {
        count += 1;
        const digest = sha256(`${name} ${count}`);
        for (let i = 0; i < 32 && at + i < bytes.length; i += 1)
          bytes[at + i] = Number.parseInt(digest.slice(2 * i, 2 * i + 2), 16);
      }
      return bytes;
    },
  };
}

export const write = (w: World, ...statements: readonly Statement[]): void => writeTo(w.probe, ...statements);
function writeTo(store: PackageStore, ...statements: readonly Statement[]): void {
  value(
    transact(store, WRITER, (tx) => {
      for (const statement of statements) value(run(tx, statement));
      return { ok: true, value: true };
    }),
  );
}
export const rowsOf = (w: World, of: TableDeclaration): readonly Row[] =>
  value(read(w.probe, sql`SELECT * FROM ${of}`));
export const AS_ANN = WRITER;

export const version = (item: string, n: number, file: string | null = null, body: string | null = null): Statement =>
  sql`INSERT INTO ${VERSION} (item, n, file, body) VALUES (${item}, ${n}, ${file}, ${body === null ? null : sha256(body)})`;
export const text = (body: string): Statement =>
  sql`INSERT INTO ${BODY} (sha256, body) VALUES (${sha256(body)}, ${body})`;

export const givenBy = (giver: string): Statement =>
  sql`INSERT INTO ${GIVEN_BY} (id, giver) VALUES ('DOC-1', ${giver})`;

/** A small record: two items, a file, a text and a secret. */
export async function fill(w: World): Promise<Sha256Hex> {
  const letter = await w.store("The letter, as captured.");
  write(
    w,
    text("Draft one."),
    version("ITEM-1", 1, letter, "Draft one."),
    version("ITEM-1", 2),
    version("ITEM-2", 1),
    sql`INSERT INTO ${SECRET} (id) VALUES ('the giver was Dana')`,
  );
  return letter;
}

// ---- a complete copy ----

const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
const joined = (...all: readonly Uint8Array[]): Uint8Array => new Uint8Array(all.flatMap((one) => [...one]));
const base64 = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));
/** A string of the SSH wire form: its length, then its bytes. */
const field = (given: string | Uint8Array): Uint8Array => {
  const its = typeof given === "string" ? bytesOf(given) : given;
  const length = new Uint8Array(4);
  new DataView(length.buffer).setUint32(0, its.length);
  return joined(length, its);
};

/** Signs a text for a complete copy with a new key: the key, and an SSH signature as PROTOCOL.sshsig says. */
async function signed(text: string): Promise<{ readonly key: string; readonly signature: string }> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const wire = joined(field("ssh-ed25519"), field(raw));
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-512", bytesOf(text)));
  const named = joined(field(NS_COPY), field(""), field("sha512"));
  const over = joined(bytesOf("SSHSIG"), named, field(hash));
  const made = new Uint8Array(await crypto.subtle.sign("Ed25519", pair.privateKey, over));
  const version = new Uint8Array([0, 0, 0, 1]);
  const its = field(joined(field("ssh-ed25519"), field(made)));
  const lines = base64(joined(bytesOf("SSHSIG"), version, field(wire), named, its)).replace(/(.{70})/g, "$1\n");
  const signature = `-----BEGIN SSH SIGNATURE-----\n${lines}\n-----END SSH SIGNATURE-----\n`;
  return { key: normalizeKey(base64(wire)) ?? assert.fail("the key made is none"), signature };
}

const nameOf = (op: Parameters<typeof describeOp>[0]): string => describeOp(op).name;

/** What an op of the administrator's own session answers, an act's as it was written. */
export async function asAdministrator(w: World, op: Parameters<typeof describeOp>[0], args: JsonValue) {
  const answered = await w.at(ADMINISTRATOR)(nameOf(op), args);
  if (!answered.ok) assert.fail(`refused with ${answered.code}`);
  const told = answered.value as { readonly written?: unknown };
  return (told.written ?? told) as { readonly [field: string]: unknown };
}

/** Has the administrator sign for a complete copy, and answers the public key they signed with. */
export async function signFor(w: World): Promise<string> {
  const { next, days } = await asAdministrator(w, completeCopyAsked, {});
  const { first: day } = days as { readonly first: string };
  const reason = "The team is moving.";
  const asking = next as number;
  const said = copyStatement({ team: TEAM, asking, signer: ADMINISTRATOR, day, reason });
  if (!said.ok) assert.fail(said.field);
  const { key, signature } = await signed(said.text);
  await asAdministrator(w, askForCompleteCopy, { asking, day, reason, signature });
  return key;
}

/** What opens the administrator's part, as their browser would make it of a passphrase; and the lock of it. */
export const OPENER = `part-opener-1.${"A".repeat(43)}`;
export const lockOfOpener = async (): Promise<PartLock> =>
  (await partLocks(drawnFrom("a lock")).matches(OPENER)) ?? assert.fail("the opener is none");

// ---- a folder ----

/** A folder in memory, its files by name; `fails` names what a call of it answers it could not do. */
export class MemoryFolder implements CopyFolder {
  readonly files = new Map<string, Uint8Array>();
  fails: "read" | "write" | null = null;

  async read(name: string, offset: number, length: number) {
    if (this.fails === "read") return { ok: false as const, code: "copy_unreadable" as const };
    const held = this.files.get(name);
    if (held === undefined) return { ok: false as const, code: "copy_lacks" as const };
    // Given a little at a time, as a disk may.
    return { ok: true as const, value: held.subarray(offset, offset + Math.min(length, 1_000_003)) };
  }
  async size(name: string) {
    return this.files.get(name)?.length ?? null;
  }
  async write(name: string, bytes: Uint8Array) {
    assert.match(name, /^(?:[A-Za-z0-9_-][A-Za-z0-9._-]*\/)*[A-Za-z0-9_-][A-Za-z0-9._-]*$/);
    if (this.fails === "write") return false;
    this.files.set(name, bytes.slice());
    return true;
  }
  async append(name: string, size: number, bytes: Uint8Array) {
    const held = this.files.get(name)?.subarray(0, size) ?? new Uint8Array();
    assert.equal(held.length, size, "bytes are added where the file ends");
    return this.write(name, new Uint8Array(await new Blob([held, bytes]).arrayBuffer()));
  }
  async remove(name: string) {
    for (const one of [...this.files.keys()]) if (one === name || one.startsWith(`${name}/`)) this.files.delete(one);
    return true;
  }

  names(under: string): readonly string[] {
    return [...this.files.keys()].filter((name) => name.startsWith(under)).sort();
  }
  text(name: string): string {
    return new TextDecoder().decode(this.files.get(name));
  }
  put(name: string, held: string): void {
    this.files.set(name, new TextEncoder().encode(held));
  }
}

// ---- a run ----

const KEYS: Readonly<Record<TeamCopyWordKey, true>> = {
  "verdict.verified": true,
  "verdict.verified_with_remarks": true,
  "verdict.not_verified": true,
  "found.manifest_malformed": true,
  "found.form_unknown": true,
  "found.kind_unread": true,
  "found.manifest_altered": true,
  "found.part_fault": true,
  "found.page_missing": true,
  "found.page_malformed": true,
  "found.page_altered": true,
  "found.page_misplaced": true,
  "found.withheld_carried": true,
  "found.table_unstated": true,
  "found.table_misstated": true,
  "found.table_unread": true,
  "found.counts_differ": true,
  "found.row_unreadable": true,
  "found.row_misplaced": true,
  "found.file_unlisted": true,
  "found.file_stray": true,
  "found.file_missing": true,
  "found.file_altered": true,
  "found.text_missing": true,
  "found.text_altered": true,
  "found.history_broken": true,
  "found.signature_fault": true,
  "found.sources_misstated": true,
  "found.source_page_missing": true,
  "found.source_page_altered": true,
  "remark.absent_at_source": true,
  "remark.size_misstated": true,
  "remark.table_unexpected": true,
  "remark.table_unsettled": true,
  "remark.table_apart": true,
  "unchecked.fingerprint_unknown": true,
  "unchecked.tables_unknown": true,
  "unchecked.signer_unknown": true,
  "unchecked.signature_unjudged": true,
  "unchecked.parts_sealed": true,
  "unchecked.moment_unstated": true,
  "refused.unreachable": true,
  "refused.class_refused": true,
  "refused.reason_malformed": true,
  "refused.readings_unready": true,
  "refused.sources_unready": true,
  "refused.asking_absent": true,
  "refused.signer_unaccepted": true,
  "refused.export_unknown": true,
  "refused.export_ended": true,
  "refused.files_unavailable": true,
  "refused.manifest_malformed": true,
  "refused.form_unknown": true,
  "refused.kind_unread": true,
  "refused.restore_unready": true,
  "refused.copy_not_empty": true,
  "refused.copy_disturbed": true,
  "refused.migration_failed": true,
  "refused.row_malformed": true,
  "refused.administrator_absent": true,
  "refused.other": true,
  "misfit.table_unknown": true,
  "misfit.table_newer": true,
  "misfit.table_not_rebuilt": true,
  "misfit.table_only_locked": true,
  "misfit.table_repeated": true,
  "empty.never_leaves": true,
  "empty.only_locked": true,
  "empty.kept_closed": true,
  "empty.in_part": true,
  "empty.unstated": true,
  "empty.withheld": true,
  "kind.complete": true,
  "kind.reduced": true,
  "lacks.sources": true,
  "lacks.sources_unlocked": true,
  "lacks.giver_words": true,
  "lacks.waiting_files": true,
  "lacks.earlier_parts": true,
  "lacks.held_copies": true,
  "lacks.cover_names": true,
  "lacks.own_ties": true,
  "lacks.people_contacts": true,
  "lacks.standing_questions": true,
  "lacks.reminders": true,
  "lacks.security_tools": true,
  "left_out.private_leads": true,
  "left_out.unstated": true,
  "program.usage": true,
  "program.folder_unopened": true,
  "program.folder_unwritten": true,
  "program.folder_other": true,
  "program.folder_kind": true,
  "program.copy_unreadable": true,
  "program.unconnected": true,
  "program.begun": true,
  "program.goes_on": true,
  "program.signed": true,
  "program.choosing": true,
  "program.parts_unmade": true,
  "program.took": true,
  "program.taking_again": true,
  "program.parts_other": true,
  "program.restless": true,
  "program.completed": true,
  "program.fingerprint": true,
  "program.destroyed": true,
  "program.outdated": true,
  "program.parts_unfollowed": true,
  "program.more": true,
  "program.other": true,
  "program.taken": true,
  "program.checking_there": true,
  "program.writing": true,
  "program.put_back": true,
  "program.enter_again": true,
  "program.unknown_secrets": true,
  "program.founder_first": true,
  "program.may_enter": true,
  "program.let_in": true,
};

/** Each word is its key, with every value it could be filled with, so that a case reads codes; a key of none has no
 *  word, as where the edge binds them. */
const WORDS = Object.fromEntries(
  Object.keys(KEYS).map((key) => [key, `${key} {what}|{count}|{code}|{fingerprint}|{ends}|{at}|{password}|{key}`]),
) as TeamCopyWords;

export type Ran = {
  readonly status: number;
  readonly lines: readonly string[];
  /** The keys printed, each once, in order. */
  readonly keys: readonly string[];
};

export async function program(
  args: readonly string[],
  folder: CopyFolder | null,
  civicsmith: Civicsmith | null,
  own: OwnCivicsmith,
  pause: () => Promise<unknown> = () => assert.fail("nothing is waited for"),
): Promise<Ran> {
  const lines: string[] = [];
  const host = {
    connect: async (address: string) => {
      assert.equal(address, "https://harbor.example");
      return civicsmith;
    },
    open: async () => folder,
    print: (line: string) => {
      lines.push(line);
    },
    pause: async () => void (await pause()),
  };
  const status = await runProgram(args, host, own, WORDS);
  return { status, lines, keys: [...new Set(lines.map((line) => line.slice(0, line.indexOf(" "))))] };
}

export const TAKE = ["take", "copy", "--from", "https://harbor.example", "--reason", "The team is moving."];
export const PUT_BACK = ["put-back", "copy", "--to", "https://harbor.example", "--reason", "The team has moved."];

export const emptied = (state: DurableObjectState): Promise<void> => state.storage.deleteAll();
