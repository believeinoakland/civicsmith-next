// Helpers shared by the cases run in workerd: the public docket started over the case's own object, with the one op of
// credentials it calls answered from a list; a stand-in for the published editions, which answers the slot from what a
// case says was published; owners' throwaway keys, whose signatures are made as `ssh-keygen` makes them; and the steps by
// which an entry is placed.
import assert from "node:assert/strict";
import { keepTime, type TestClock } from "@civicsmith/clock";
import { docketStatement, NS_DOCKET, normalizeKey, type SshPublicKey, sha256Hex } from "@civicsmith/found-signatures";
import { CREDENTIALS_PACKAGE, type KeyUnaccepted, keyStanding } from "@civicsmith/kernel-credentials";
import {
  type Id,
  type Instant,
  instantAt,
  type Outcome,
  type Sha256Hex,
  sha256,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  createOps,
  provideOp,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
} from "@civicsmith/kernel-ops";
import {
  type Actor,
  bindPackage,
  openStore,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  type Store,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { caseFilePath } from "@civicsmith/slice-case-judging";
import {
  appendDocketEntry,
  type CapturedAsSent,
  type CaseHeld,
  clearEntry,
  type DeletionGround,
  type DeletionPlaced,
  DOCKET_FORMAT,
  type DocketEntry,
  type EditionReached,
  type EditionRef,
  type EditionsAsked,
  type EntryBody,
  type EntryCapture,
  type EntryFacts,
  type EntryMove,
  type EntryRef,
  fileOfEntry,
  nextDocketEntry,
  type OrderEffect,
  type OrderedPart,
  type OrderRef,
  PUBLIC_DOCKET_PACKAGE,
  type PublicDocket,
  type PublicDocketStart,
  readyEntry,
  registerEditions,
  type StoredFileAsked,
  startPublicDocket,
  verifyDocketEntry,
  writeDocketEntry,
} from "../../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}

/** Asserts a refusal, with its whole detail. */
export function refused(outcome: Outcome<unknown, string, object>, code: string, detail: object = {}, label?: string) {
  assert.deepEqual(outcome.ok ? { ok: true } : { ...outcome }, { ok: false, code, ...detail }, label);
}

// ---- keys ----

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);
const joined = (...all: readonly Uint8Array[]): Uint8Array => new Uint8Array(all.flatMap((one) => [...one]));
const u32 = (n: number): Uint8Array => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const field = (given: string | Uint8Array): Uint8Array => {
  const its = typeof given === "string" ? bytes(given) : given;
  return joined(u32(its.length), its);
};
const base64 = (given: Uint8Array): string => btoa(String.fromCharCode(...given));

export type Key = { readonly key: SshPublicKey; readonly wire: Uint8Array; readonly priv: CryptoKey };

async function newKey(): Promise<Key> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const wire = joined(field("ssh-ed25519"), field(raw));
  const key = normalizeKey(base64(wire));
  assert.ok(key !== null);
  return { key, wire, priv: pair.privateKey };
}

/** An armored SSHSIG over a message, field by field as PROTOCOL.sshsig says. */
export async function sign(by: Key, namespace: string, message: Uint8Array): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-512", message));
  const over = joined(bytes("SSHSIG"), field(namespace), field(""), field("sha512"), field(hash));
  const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", by.priv, over));
  const blob = joined(
    bytes("SSHSIG"),
    u32(1),
    field(by.wire),
    field(namespace),
    field(""),
    field("sha512"),
    field(joined(field("ssh-ed25519"), field(signature))),
  );
  return `-----BEGIN SSH SIGNATURE-----\n${base64(blob).replace(/(.{70})/g, "$1\n")}\n-----END SSH SIGNATURE-----\n`;
}

// ---- the published editions, stood in for ----

export const id = <P extends string>(text: string) => text as Id<P>;
export const caseId = (n: number): Id<"CASE"> => id(`CASE-2026-${String(n).padStart(16, "0")}`);

/** A document as an edition states it: its fingerprint, the bytes it is of, the files it goes by, and what is said of
 *  it. */
export type Stated = {
  readonly document: Id<string>;
  readonly material: Sha256Hex;
  readonly files?: readonly Sha256Hex[];
  readonly says?: string;
};
/** What a case needs an edition to be. */
export type Edition = {
  readonly text: Sha256Hex;
  readonly publishedAt: Instant;
  readonly documents: readonly Stated[];
  /** Words that are the whole of a field, by its path. */
  readonly words: Readonly<Record<string, string>>;
  readonly whatChanged: readonly string[];
};

/** Answers for the published editions as `EditionsAsked` says, from what a case published. */
export class Editions implements EditionsAsked {
  readonly cases = new Map<Id<"CASE">, { readonly project: Id<string>; readonly editions: Edition[] }>();
  readonly deleted = new Set<string>();
  /** Each file that a document's deletion took, with the edition it took it from. */
  readonly taken = new Set<string>();
  /** Every file the store of published files has. */
  readonly stored = new Map<Sha256Hex, StoredFileAsked>();
  readonly going = new Set<Sha256Hex>();
  readonly moves: EntryMove[] = [];
  readonly deletions: DeletionPlaced[] = [];
  /** Whether telling of an entry fails, as a store that is full would. */
  isFailing = false;

  readonly #each = (): readonly { readonly at: EditionRef; readonly its: Edition }[] =>
    [...this.cases].flatMap(([of, { editions }]) =>
      editions.map((its, i) => ({ at: { case: of, edition: i + 1 }, its })),
    );
  readonly #standing = () => this.#each().filter(({ at }) => !this.deleted.has(`${at.case} ${at.edition}`));
  readonly #edition = (at: EditionRef) =>
    this.#standing().find((one) => one.at.case === at.case && one.at.edition === at.edition)?.its;

  readonly caseHeld = (of: Id<"CASE">): CaseHeld | null => {
    const held = this.cases.get(of);
    const [first, ...rest] = (held?.editions ?? []).map((one) => one.publishedAt);
    const newest = held?.editions.at(-1)?.text;
    return held === undefined || first === undefined || newest === undefined
      ? null
      : { project: held.project, newest, publishedAt: [first, ...rest] };
  };
  readonly whatChanged: EditionsAsked["whatChanged"] = (at) => {
    const says = this.#edition(at)?.whatChanged;
    return says === undefined ? null : { says, format: "civicsmith-case/1" };
  };
  readonly documentsStated: EditionsAsked["documentsStated"] = (by) =>
    this.#each().flatMap(({ at, its }) =>
      its.documents
        .filter(({ document, material }) => {
          if ("materials" in by) return by.materials.includes(material);
          if ("documents" in by) return by.documents.includes(document);
          const isIn = by.at.case === at.case && by.at.edition === at.edition;
          return isIn && by.path === caseFilePath({ is: "original", material });
        })
        .map(({ document, material }) => ({ document, material, at })),
    );
  readonly documentFiles: EditionsAsked["documentFiles"] = (at, material) =>
    this.cases
      .get(at.case)
      ?.editions[at.edition - 1]?.documents.filter((one) => one.material === material)
      .flatMap((one) => one.files ?? [one.material]) ?? [];
  readonly reached: EditionsAsked["reached"] = ({ case: of, concerned, part, documents, materials }) => {
    const reached: EditionReached[] = [];
    const files = new Set<Sha256Hex>();
    const words = new Set<string>();
    let matched = part.part === "entry";
    if (part.part === "edition")
      for (const edition of concerned) {
        matched = true;
        reached.push({ reached: "edition", in: { case: of, edition }, namesFinding: true });
      }
    for (const { at, its } of this.#standing()) {
      const isIn = at.case === of && "edition" in part && part.edition === at.edition && concerned.includes(at.edition);
      if (part.part === "file" && isIn)
        matched ||= its.documents.some(({ material }) => part.path === caseFilePath({ is: "original", material }));
      if (part.part === "field" && isIn && its.words[part.at] !== undefined) {
        matched = true;
        words.add(its.words[part.at] ?? "");
      }
      for (const [i, one] of its.documents.entries()) {
        if (!documents.includes(one.document) && !materials.includes(one.material)) continue;
        for (const file of one.files ?? [one.material]) files.add(file);
        if (part.part !== "material") continue;
        matched ||= at.case === of && one.material === part.material;
        reached.push({ reached: "field", in: at, at: `materials[${i}].title`, namesFinding: false });
        if (one.says !== undefined) words.add(one.says);
      }
    }
    for (const { at, its } of this.#standing())
      for (const [path, says] of Object.entries(its.words))
        if (words.has(says)) reached.push({ reached: "field", in: at, at: path, namesFinding: false });
    return { matched, reached, files: [...files], words: [...words] };
  };
  readonly carrying: EditionsAsked["carrying"] = (files) =>
    files.map((file) => ({
      file,
      at: this.#standing()
        .filter(({ at, its }) => {
          const isTaken = this.taken.has(`${at.case} ${at.edition} ${file}`);
          return !isTaken && its.documents.some((one) => (one.files ?? [one.material]).includes(file));
        })
        .map(({ at }) => at),
    }));
  readonly askFile: EditionsAsked["askFile"] = async (file) => {
    const held = this.stored.get(file);
    return held === undefined ? { ok: false, code: "file_not_carried" } : { ok: true, value: held };
  };
  readonly isGoing: EditionsAsked["isGoing"] = (file, since) =>
    this.going.has(file) || (since !== null && this.stored.get(file)?.removals !== since.removals);
  readonly written: EditionsAsked["written"] = (_tx, moves, deletion) => {
    if (this.isFailing) throw new Error("the moves could not be written");
    this.moves.push(...moves);
    if (deletion === null) return;
    this.deletions.push(deletion);
    if (deletion.deletes === "edition") this.deleted.add(`${deletion.at.case} ${deletion.at.edition}`);
    if (deletion.deletes === "document")
      for (const { at, material } of deletion.from)
        for (const file of [material, ...this.documentFiles(at, material)])
          this.taken.add(`${at.case} ${at.edition} ${file}`);
  };
}

// ---- the world ----

export const PROJECT = id<string>("PROJ-2026-4k7m2p9qa3xtn6bw");
export const actor = (name: string): Actor => value(parseActor(name));
/** Two owners of the project, and a member who owns nothing. */
export const ANA_M = actor("ana");
export const BO_M = actor("bo");
export const CY_M = actor("cy");

/** What each case may change of what the docket is given. */
export type World = {
  readonly state: DurableObjectState;
  readonly clock: TestClock;
  readonly store: Store;
  readonly given: PublicDocketStart;
  readonly docket: PublicDocket;
  readonly editions: Editions;
  readonly ctx: CallContext;
  readonly stranger: CallContext;
  readonly keys: Map<Actor, Key>;
  /** Runs what the published editions do with the docket in a commit of their own. */
  readonly publishing: (work: (tx: Transaction) => void) => void;
  /** What is true now, which a case may change: `bytes` is what the record says each document is of, and `archives`
   *  the documents it says some bytes were cut from. */
  readonly now: {
    team: TeamSlug | null;
    owners: Map<string, readonly Actor[]>;
    refusedKeys: Map<string, KeyUnaccepted>;
    bytes: Map<Id<string>, Sha256Hex>;
    archives: Map<Sha256Hex, readonly Id<string>[]>;
  };
};

export const MORNING = Date.UTC(2026, 11, 21, 9, 30);

/** The docket over the case's own object, answered by a stand-in for the published editions. */
export async function world(state: DurableObjectState, editions = new Editions(), from = MORNING): Promise<World> {
  const clock = keepTime(from);
  const now: World["now"] = {
    team: "harbor-watch" as TeamSlug,
    owners: new Map([[PROJECT, [ANA_M, BO_M]]]),
    refusedKeys: new Map(),
    bytes: new Map(),
    archives: new Map(),
  };
  const randomness = { fill: (into: Uint8Array) => void crypto.getRandomValues(into) };
  const store = value(openStore(state.storage, value(parseStoreName("team")), clock, randomness));
  const keys = new Map<Actor, Key>();
  for (const member of [ANA_M, BO_M, CY_M]) keys.set(member, await newKey());

  const ops = createOps<never, never>(clock);
  value(
    registerClassResolver(ops, async (presented) => ({
      ok: true as const,
      value:
        presented === undefined
          ? { caller: actor("stranger"), class: "stranger", actsFor: null, session: null }
          : { caller: ANA_M, class: "interface", actsFor: ANA_M, session: "s-1" as SessionId },
    })),
  );
  value(
    registerSightProducer(ops, () => ({
      ok: true as const,
      value: { projects: "all" as const, skeleton: [], administers: false },
    })),
  );
  value(
    provideOp(
      value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
      keyStanding,
      async (_, { member, key }) => {
        const mine = keys.get(member)?.key === (key as string);
        const why = mine ? (now.refusedKeys.get(key) ?? null) : ("key_absent" as const);
        return { ok: true, value: { accepted: why === null, why } };
      },
      null,
      null,
    ),
  );
  const given: PublicDocketStart = {
    store: value(bindPackage(store, PUBLIC_DOCKET_PACKAGE)) as PackageStore,
    ops: value(bindOpsPackage(ops, PUBLIC_DOCKET_PACKAGE)),
    clock,
    team: () => now.team,
    projects: (project) => {
      const owners = now.owners.get(project);
      return owners === undefined ? null : { owners };
    },
    captures: (documents) => documents.map((one) => now.bytes.get(one) ?? null),
    containers: (files) => files.map((one) => now.archives.get(one) ?? []),
  };
  const docket = startPublicDocket(given);
  value(registerEditions(docket, editions));
  const name = value(parsePackageName("@civicsmith/slice-publication"));
  const own = value(
    bindPackage(store, { name, scope: "published", tables: [], idKinds: [], dependsOn: [PUBLIC_DOCKET_PACKAGE.name] }),
  ) as PackageStore;
  const publishing: World["publishing"] = (work) => {
    const by = { producedBy: { component: name, version: "0.1.0" }, actor: actor(name) };
    value(transact(own, by, (tx): Outcome<true, never> => (work(tx), { ok: true, value: true })));
  };
  const ctx = value(await admitCaller(ops, "ana"));
  const stranger = value(await admitCaller(ops, undefined));
  return { state, clock, store, given, docket, editions, ctx, stranger, keys, publishing, now };
}

export const nowOf = (w: World): Instant => instantAt(w.clock.now(), "millisecond");
export const today = (w: World): string => nowOf(w).slice(0, 10);

/** Publishes the next edition of a case, as the published editions would have it. */
export function publish(w: World, of: Id<"CASE">, over: Partial<Edition> = {}): EditionRef {
  const held = w.editions.cases.get(of) ?? { project: PROJECT, editions: [] };
  w.editions.cases.set(of, held);
  const edition = held.editions.length + 1;
  held.editions.push({
    text: sha256(`${of} ${edition}`),
    publishedAt: nowOf(w),
    documents: [],
    words: {},
    whatChanged: [],
    ...over,
  });
  return { case: of, edition };
}

// ---- entries ----

export const file = (text: string): Sha256Hex => sha256(text);
/** The document whose captured copy an entry states, where a case names none. */
export const documentOf = (digest: Sha256Hex): Id<string> => id(`INFO-2026-0099-${digest.slice(0, 12)}`);

export const captured = (text: string, over: Partial<EntryCapture> = {}): CapturedAsSent =>
  ({
    sha256: file(text),
    sealed: false,
    copy: null,
    origin: "a letter to the team",
    grade: null,
    archived: null,
    carried: true,
    ...over,
  }) as CapturedAsSent;

export const REPLY = "We put it to a vote in committee.";
export const response = (text = REPLY): EntryBody => ({
  kind: "response",
  shelf: "listed",
  from: { who: "subject", name: "The Port of Oakland" },
  received: "2026-12-21",
  captured: captured(text),
});
export const disclosure = (says: string, copy: EntryCapture | null = null): EntryBody => ({
  kind: "disclosure",
  shelf: "listed",
  says,
  captured: copy,
});
export const withdrawal = (reason = "We no longer stand behind this"): EntryBody => ({
  kind: "withdrawal",
  shelf: "listed",
  reason,
});
export const order = (
  effect: OrderEffect,
  parts: readonly [OrderedPart, ...OrderedPart[]],
  over: Partial<EntryCapture> = {},
): EntryBody => ({
  kind: "court_order",
  shelf: "listed",
  captured: { ...captured(`an order to ${effect} ${JSON.stringify(parts)}`), carried: false, ...over },
  order: { effect, parts },
  says: "A judge ordered that part of this case be withheld.",
});
export const unseal = (earlier: number, parts: readonly [OrderedPart, ...OrderedPart[]] | null = null): EntryBody => ({
  kind: "court_order",
  shelf: "listed",
  captured: captured(`an order that ends ${earlier}`),
  order: { effect: "unseal", order: earlier, parts },
  says: "The judge ended the earlier order.",
});
export const UNLAWFUL: DeletionGround = { is: "unlawful_to_hold" };
export const deletion = (order: OrderRef): EntryBody => ({
  kind: "deletion",
  shelf: "listed",
  ground: { is: "court_order", order },
  reason: "A judge ordered that this edition be deleted.",
});
/** Has an edition of a case ordered deleted, whole, and deletes it; returns the entry that did. */
export async function deleteEdition(w: World, of: Id<"CASE">, over: Over = {}): Promise<EntryRef> {
  const ordered = await place(w, of, order("delete", [{ part: "edition" }]), over);
  return { case: of, entry: await place(w, of, deletion({ case: of, entry: ordered }), over) };
}
export const documentDeletion = (material: Sha256Hex, ground: DeletionGround = UNLAWFUL): EntryBody => ({
  kind: "document_deletion",
  shelf: "listed",
  material,
  ground,
  reason: "It showed something nobody may hold.",
});
export const copyDeletion = (entry: number, ground: DeletionGround = UNLAWFUL): EntryBody => ({
  kind: "copy_deletion",
  shelf: "listed",
  entry,
  ground,
  reason: "Nobody may hold it.",
});

type Over = Partial<Omit<DocketEntry, "body">>;

/** The next entry of a case's docket. */
export function entryOf(w: World, of: Id<"CASE">, body: EntryBody, over: Over = {}): DocketEntry {
  const { entry, previous } = value(nextDocketEntry(w.docket, of));
  return {
    format: DOCKET_FORMAT,
    team: "harbor-watch" as TeamSlug,
    case: of,
    entry,
    previous,
    date: today(w),
    edition: 1,
    body,
    ...over,
  } as DocketEntry;
}

export const keyOf = (w: World, member: Actor): Key => {
  const key = w.keys.get(member);
  assert.ok(key !== undefined);
  return key;
};

export async function signedEntry(w: World, entry: DocketEntry, by: Actor = ANA_M) {
  const text = writeDocketEntry(entry);
  const digest = sha256Hex(sha256(text));
  assert.ok(digest !== null);
  const statement = docketStatement(entry.case, entry.entry, digest);
  assert.ok(statement.ok);
  return { text, signature: await sign(keyOf(w, by), NS_DOCKET, statement.bytes) };
}

/** What the caller says of an entry where a case says nothing: a document of its own for the copy it states. */
export const factsOf = ({ body }: DocketEntry): EntryFacts => ({
  brings: "captured" in body && body.captured !== null ? documentOf(body.captured.sha256) : null,
});

/** Verifies an entry and answers what clearing it does. */
export async function clearing(w: World, entry: DocketEntry, facts: EntryFacts = factsOf(entry), by: Actor = ANA_M) {
  const verified = value(await verifyDocketEntry(w.docket, w.ctx, await signedEntry(w, entry, by), by));
  return clearEntry(w.docket, verified, "by_signer", facts);
}

/** Takes an entry through every step, and returns its number. */
export async function place(
  w: World,
  of: Id<"CASE">,
  body: EntryBody,
  over: Over = {},
  brings: Id<string> | null = null,
): Promise<number> {
  const entry = entryOf(w, of, body, over);
  const cleared = value(await clearing(w, entry, brings === null ? factsOf(entry) : { brings }));
  const carried = fileOfEntry(cleared);
  if (carried !== null) w.editions.stored.set(carried, { bytes: 9, removals: 0 });
  return value(appendDocketEntry(w.docket, value(await readyEntry(w.docket, w.ctx, cleared)))).entry;
}

/** Every row of every table the published scope has, as one text, to be searched for what must not be there. */
export const everyRow = (w: World): string => {
  const { sql } = w.state.storage;
  // The store's own tables of the scope are among them, such as the record of each commit.
  const tables = sql
    .exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND (name LIKE 'published%' OR name LIKE 'store%published%')",
    )
    .toArray()
    .map((row) => String(row["name"]));
  assert.ok(tables.length > 10);
  return JSON.stringify(tables.map((table) => sql.exec(`SELECT * FROM "${table}"`).toArray()));
};
