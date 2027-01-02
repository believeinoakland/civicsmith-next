// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`), the actions, the
// drafts of cases and the cases prepared, litigation holds over them, whose judge says what is locked; and itself over all.
import { partLocks } from "@civicsmith/found-part-locks";
import { inboxLocked } from "@civicsmith/intake-inbox";
import { sourcesLocked } from "@civicsmith/intake-sources";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  askHoldOf,
  declareTable,
  fileSize,
  type HoldAsking,
  nameLockedReader,
  type PackageDeclaration,
  type RemovalSaid,
  readFile,
  registerLocks,
  registerRemovalSaid,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { ACTION_ITEMS, ACTION_PACKAGE, startActions } from "@civicsmith/slice-action";
import { ACTION_KEEPING_PACKAGE, ACTION_TYPES, startActionKeeping } from "@civicsmith/slice-action-keeping";
import { CASE_DRAFTS_PACKAGE, DRAFTING_WORK, registerCopyKeeper, startCaseDrafts } from "@civicsmith/slice-case-drafts";
import {
  CASE_PREPARATION_ITEMS,
  CASE_PREPARATION_PACKAGE,
  startCasePreparation,
} from "@civicsmith/slice-case-preparation";
import {
  LITIGATION_HOLDS_ITEMS,
  LITIGATION_HOLDS_PACKAGE,
  litigationHoldOf,
  lockJudge,
  placeHold,
  releaseLitigationHold,
  startLitigationHolds,
} from "@civicsmith/slice-litigation-holds";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, member, packageName, starter, value, type Who, type World } from "@civicsmith/world";
import { inboxOf, sourcesOf } from "@civicsmith/world/intake-sources";
import { biasOf } from "@civicsmith/world/slice-bias";
import { contentsOf } from "@civicsmith/world/slice-content";
import { citingOf, inquiriesOf, openerOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { determinationsOf, docketOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";
import {
  HELD_COPIES_ITEMS,
  HELD_COPIES_PACKAGE,
  HELD_COPIES_READS,
  type HeldEntry,
  lawyersFile,
  myLawyersFile,
  startHeldCopies,
  type TakingId,
} from "../../contract.ts";

// ---- what it rests on ----

const alikeOf = (w: World) => ({
  determinations: determinationsOf(w),
  stances: stancesOf(w),
  contribute: w.authority.contribute,
  owners: w.authority.owners,
  joined: w.authority.joined,
  activeMember: w.authority.activeMember,
  counselMatter: w.authority.counselMatter,
  custody: () => ({
    administrators: [...w.here.members].flatMap(([name, one]) =>
      one.administers && one.active ? (name as Actor) : [],
    ),
    founder: null,
  }),
  profiles: w.jurisdiction,
  jurisdiction: () => w.jurisdiction(),
  demandKinds: w.demandKinds,
  whole: w.whole,
  clock: w.clock,
  randomness: w.randomness,
});
const ownOf = (w: World, declaration: Parameters<World["holds"]>[0]) => {
  const { store, ops } = w.holds(declaration);
  return { store, ops } as never as { readonly store: never; readonly ops: typeof ops };
};
const actionsOf = starter("slice-action", (w) => {
  const alike = alikeOf(w);
  const beneath = {
    ...{ successes: successesOf(w), steps: stepsOf(w) },
    ...{ entities: entitiesOf(w), organisations: organisationsOf(w) },
  };
  const { held, writing } = value(
    startActionKeeping({
      ...ownOf(w, ACTION_KEEPING_PACKAGE),
      ...alike,
      ...beneath,
      record: w.holds(ACTION_KEEPING_PACKAGE).record(ACTION_TYPES),
      obligations: obligationsOf(w),
      sources: sourcesOf(w),
      passagesRemoved: () => null,
    }),
  );
  const own = w.holds(ACTION_PACKAGE);
  return value(
    startActions({
      ...ownOf(w, ACTION_PACKAGE),
      ...alike,
      ...beneath,
      ...{ held, writing, record: own.record([]), scheduler: own.scheduler, items: own.items(ACTION_ITEMS) },
      ...{ opener: openerOf(w, ACTION_PACKAGE.name), citing: citingOf(w), inquiries: inquiriesOf(w) },
      ...{ norms: normsOf(w), calendar: calendarOf(w), lastDeparture: () => null },
    }),
  );
});
/** The drafts, with a keeper of copies that holds none. */
const draftsOf = starter("slice-case-drafts", (w) => {
  const own = w.holds(CASE_DRAFTS_PACKAGE);
  const drafts = value(
    startCaseDrafts({
      ...ownOf(w, CASE_DRAFTS_PACKAGE),
      ...{ scheduler: own.scheduler, work: own.work([DRAFTING_WORK]), inquiries: inquiriesOf(w), bias: biasOf(w) },
      ...{ publication: publicationOf(w), contribute: w.authority.contribute, position: w.authority.position },
      ...{ projects: w.authority.everyProject, jurisdiction: w.jurisdiction },
      ...{ clock: w.clock, randomness: w.randomness },
    }),
  );
  value(
    registerCopyKeeper(drafts, {
      takeAway: () => undefined,
      evidence: async () => false,
      links: () => ({ live: 0, named: null }),
      endLinks: () => 0,
      comments: (_of, asked) => asked.map(() => false),
      sees: (_ctx, _project, cites) => cites.map(() => true),
    }),
  );
  return drafts;
});
const preparingOf = starter("slice-case-preparation", (w) => {
  const own = w.holds(CASE_PREPARATION_PACKAGE);
  return value(
    startCasePreparation({
      ...ownOf(w, CASE_PREPARATION_PACKAGE),
      ...{ scheduler: own.scheduler, items: own.items(CASE_PREPARATION_ITEMS) },
      ...{ evidencing: {} as never, checking: {} as never, copies: {} as never },
      ...{ caseDrafts: draftsOf(w), publication: publicationOf(w) },
      ...{ citing: citingOf(w), away: ((name: string) => ({ away: name })) as never },
      ...{ contribute: w.authority.contribute, position: w.authority.position },
      ...{ activeMember: w.authority.activeMember, everyProject: w.authority.everyProject },
      ...{ owners: w.authority.owners, demandKinds: w.demandKinds, clock: w.clock, randomness: w.randomness },
    }),
  );
});
/** What is answered of each removal: that it can't tell who a source is, but where a case says otherwise; `null` is in no
 *  member's call. */
const NO: RemovalSaid = { mayTell: false };
const ANSWERS = new WeakMap<World, RemovalSaid | null>();
export const answers = (w: World, said: RemovalSaid | null): void => void ANSWERS.set(w, said);
const holdsOf = starter("slice-litigation-holds", (w) => {
  const own = w.holds(LITIGATION_HOLDS_PACKAGE);
  const holds = value(
    startLitigationHolds({
      ...ownOf(w, LITIGATION_HOLDS_PACKAGE),
      ...alikeOf(w),
      ...{ record: own.record(), scheduler: own.scheduler, items: own.items(LITIGATION_HOLDS_ITEMS) },
      ...{ opener: openerOf(w, LITIGATION_HOLDS_PACKAGE.name), actions: actionsOf(w), docket: docketOf(w) },
      ...{ caseDrafts: draftsOf(w), preparing: preparingOf(w), cases: () => null, aloneIn: () => null },
    }),
  );
  value(registerLocks(w.store, lockJudge(holds)));
  registerRemovalSaid(w.store, () => ANSWERS.get(w) ?? (ANSWERS.has(w) ? null : NO));
  return holds;
});

// ---- this package ----

/** Sizes that files are said to have, by digest, in place of their own. */
const SAID = new WeakMap<World, Map<string, number>>();
export const saysSize = (w: World, digest: string, size: number): void =>
  void SAID.set(w, (SAID.get(w) ?? new Map<string, number>()).set(digest, size));

/** Since when members are ones and administer, where it isn't for long. */
const BEGAN = new WeakMap<World, Map<string, number>>();
export const began = (w: World, name: string, at: number): void =>
  void BEGAN.set(w, (BEGAN.get(w) ?? new Map<string, number>()).set(name, at));
const sinceOf = (w: World, name: string): Instant =>
  new Date(BEGAN.get(w)?.get(name) ?? Date.UTC(2000, 0, 1)).toISOString() as Instant;

export const heldCopiesOf = starter("slice-held-copies", (w) => {
  const own = w.holds(HELD_COPIES_PACKAGE);
  const holds = holdsOf(w);
  const captured = w.files("captured");
  return value(
    startHeldCopies({
      ...{ store: own.store, ops: own.ops, record: own.record(), items: own.items(HELD_COPIES_ITEMS) },
      ...{ holds, actions: actionsOf(w), stances: stancesOf(w) },
      copies: value(nameLockedReader(w.store, HELD_COPIES_PACKAGE.name, HELD_COPIES_READS)),
      givers: [inboxLocked(inboxOf(w)), sourcesLocked(sourcesOf(w))],
      linked: [],
      files: {
        sizeOf: async (digest) => {
          const said = SAID.get(w)?.get(digest);
          if (said !== undefined) return said;
          const size = await fileSize(captured, digest as Sha256Hex);
          return size.ok ? size.value : null;
        },
        read: async (digest, offset, length) => {
          const read = await readFile(captured, digest as Sha256Hex, { offset, length });
          return read.ok ? read.value.bytes : null;
        },
      },
      holdFor: async (name, hold) => {
        const read = litigationHoldOf(holds, await w.as({ away: name }), hold);
        return read.ok ? read.value : null;
      },
      asMember: (name) => w.as({ away: name }),
      custody: alikeOf(w).custody,
      activeMember: w.authority.activeMember,
      activeMembers: () => [...w.here.members].flatMap(([name, { active }]) => (active ? [name as Actor] : [])).sort(),
      memberSince: (name) => (w.here.members.has(name) ? sinceOf(w, name) : null),
      memberThen: (name, at) => w.here.members.has(name) && Date.parse(sinceOf(w, name)) < Date.parse(at),
      administratorSince: (name) => (w.here.members.get(name)?.administers ? sinceOf(w, name) : null),
      demandKinds: w.demandKinds,
      zone: () => "America/Halifax",
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

/** What stands in for any other package whose rows are locked: words that it removes, and a table that never leaves. */
const things = value(
  declareTable({
    ...{ name: "things", mode: "mutable", key: ["id"], purge: "clear", exportClass: "exported", bundleColumn: null },
    migrations: [{ step: 1, statements: (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, words)`] }],
  }),
);
const secrets = value(
  declareTable({
    ...{ name: "secrets", mode: "mutable", key: ["id"], purge: "clear", exportClass: "never", bundleColumn: null },
    migrations: [{ step: 1, statements: (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, words TEXT)`] }],
  }),
);
const ELSEWHERE: PackageDeclaration<"meaning"> = {
  name: packageName("slice-elsewhere"),
  scope: "meaning",
  tables: [things, secrets],
  idKinds: [],
  dependsOn: [],
};
/** Has that package write these things, and a secret beside them, and remove them all as given in confidence; as a letter
 *  goes that quoted a document, where they follow the removal of one. */
export async function removed(
  w: World,
  words: Readonly<Record<string, string | Uint8Array>>,
  follows?: string,
): Promise<void> {
  const { store } = w.holds(ELSEWHERE);
  const by = { producedBy: { component: ELSEWHERE.name, version: "0.1.0" }, actor: "ann" as Actor };
  const done = { ok: true, value: true } as const;
  transact(store, by, (tx) => {
    for (const [id, one] of Object.entries(words)) value(run(tx, sql`INSERT INTO ${things} VALUES (${id}, ${one})`));
    value(run(tx, sql`INSERT INTO ${secrets} VALUES ('s', 'hush')`));
    return done;
  });
  const whole: HoldAsking = { over: { form: "whole" }, ground: "confidential" };
  const asking = follows === undefined ? whole : { ...whole, follows: follows as Id<string> };
  await askHoldOf(store, asking, () =>
    transact(store, by, (tx) => {
      value(run(tx, sql`DELETE FROM ${things}`));
      value(run(tx, sql`DELETE FROM ${secrets}`));
      return done;
    }),
  );
}

/** Ann and eve administer; bo joined `TIPS`, cy `DUES`, dee nothing; `MINE` is hidden, and ann's alone. */
export function world(state: DurableObjectState, env: CasesEnv): World {
  const members = {
    ...{ ann: member({ administers: true }), bo: member(), cy: member(), dee: member() },
    eve: member({ administers: true }),
  };
  const w = begin(state, env, { jurisdiction: "test-port-ellery", members });
  // A document's removal ends once each of these has given it up.
  contentsOf(w);
  heldCopiesOf(w);
  w.holds(ELSEWHERE).store;
  return w;
}

// ---- what a test does again and again ----

const words = (text: string) => ({ words: text, drafted: null });
export const placed = async (w: World, project: Id<string>, who: Who = "ann", tell: readonly string[] = []) => {
  const dispute = words("The lease of the pier.");
  const on = { project };
  return (await w.done(who, placeHold, { on, why: words("They threaten to sue."), from: null, dispute, tell })).hold
    .hold;
};
export const release = (w: World, hold: string, who: Who = "ann") =>
  w.done(who, releaseLitigationHold, { hold, why: words("It was settled.") });
/** A lock that nobody has the passphrase of. */
export const lockOf = (w: World) => partLocks(w.randomness).drawn();

/** A part of the file, asked for by a member. */
export const partFor = async (w: World, who: Who, taking: TakingId | string, part = 1) =>
  lawyersFile(heldCopiesOf(w), await w.as(who), { taking, part });
/** A part of a member's own file. */
export const ownPartFor = async (w: World, who: Who, file: string, part = 1) =>
  myLawyersFile(heldCopiesOf(w), await w.as(who), { file, part });
/** All that a part holds, with each file's bytes as a text. */
export async function read(entries: AsyncIterable<HeldEntry>) {
  const copies: Extract<HeldEntry, { is: "copy" }>[] = [];
  const files = new Map<string, string>();
  const left: Extract<HeldEntry, { is: "left" }>[] = [];
  for await (const one of entries) {
    if (one.is === "copy") copies.push(one);
    else if (one.is === "left") left.push(one);
    else {
      let text = "";
      for await (const piece of one.bytes) text += String.fromCharCode(...piece);
      files.set(one.digest, text);
    }
  }
  const all = JSON.stringify([copies, [...files]], (_, one: unknown) => (typeof one === "bigint" ? String(one) : one));
  return { copies, files, left, all };
}
