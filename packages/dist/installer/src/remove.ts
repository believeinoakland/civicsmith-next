// Removing a copy: what goes for good, and then, once its name was typed, all of it, and nothing of anybody else's.
import type { ProgramName } from "@civicsmith/dist-bundler";
import type { InstallerReach, Removal, RemovalAgreed, Removed, StopCode, Stopped, Told } from "../contract.ts";
import { bindingsOf, copyOf, plainIn } from "./account.ts";
import { kindsOf, strangeIn } from "./check/name.ts";
import {
  type Application,
  type Asks,
  type Release,
  readThere,
  saysFreePlan,
  storesOff,
  type There,
} from "./check/there.ts";
import { at, type Failed, type Permission, type Said, UNREAD } from "./cloudflare/call.ts";
import { refusalOf } from "./cloudflare/codes.ts";
import { finishedAs, imageOf, MAKER, nameOf, tagsOf } from "./cloudflare/names.ts";
import { putSmall, takeAway } from "./cloudflare/small.ts";
import { giveUpLock, holderOf, noteChecked, takeLock } from "./lock.ts";
import { setAnew } from "./put/settings.ts";
import { base64url, isFields, textIn } from "./read.ts";
import { PLAN } from "./work/state.ts";

/** The images in the account's own registry, each by its name there (`imageOf`). */
export type ImagesKept = {
  readonly names: (asks: Asks) => Promise<Said<readonly string[]>>;
  /** Takes one away. One that is gone already is as well as one that goes now. */
  readonly takeAway: (asks: Asks, name: string) => Promise<Said<null>>;
  /** Takes away what makes images, should work that was broken off have left it there, and answers whether it is gone. */
  readonly clear: (asks: Asks) => Promise<Said<boolean>>;
};

export type ByLeave = {
  readonly permission: Permission;
  readonly reach: InstallerReach;
  readonly release: Release;
  readonly images: ImagesKept;
};
type Of = { readonly account: string; readonly name: string };

const CREDENTIAL_BYTES = 32;

const stopped = (code: StopCode, made: boolean, detail: string | null = null): Stopped => ({
  ...{ ok: false, code, step: null, made, detail },
});

// ---- what is the copy's ----

/** Everything of a copy's, and what only has its name. `gateways` is what it has though leave for them was declined too,
 *  as its programs are told of them: they can't be taken away then. `isUnseen` is as `Removal` has it. */
type Own = {
  readonly there: There;
  readonly workers: readonly string[];
  readonly containers: readonly Application[];
  readonly images: readonly string[];
  readonly stores: readonly string[];
  readonly gateways: readonly string[];
  readonly strange: readonly string[];
  readonly isUnseen: boolean;
};

const PLAN_UNREAD: Failed = Object.freeze({ ok: false, why: "away", status: null, code: null, said: null });

/** Reads what is a copy's (rule: what is a copy's), or answers what of it couldn't be read: nothing is removed by a list
 *  that isn't whole. */
// canon:hcz2z9 — No install overwrites another instance's fleet
async function ownOf({ permission, reach, release, images }: ByLeave, { account, name }: Of): Promise<Said<Own>> {
  const there = await readThere(permission, reach, account, name, null);
  if ("ok" in there) return there;
  const { workers, spaces, applications, stores, gateways, copy } = there;
  // What the copy's work set out to make is known by its plan's Worker alone, and is nobody's where that can't be read.
  if (copy.begun?.known === false && copy.begun.why === "silent") return PLAN_UNREAD;
  const unread = [
    ...[workers, spaces, ...copy.bindings.values()],
    ...(saysFreePlan(applications) ? [] : [applications]),
    ...(storesOff(stores) ? [] : [stores]),
    ...(gateways === null ? [] : [gateways]),
  ].find((said): said is Failed => !said.ok);
  if (unread !== undefined) return unread;
  // An account that isn't on the paid plan any more has no containers to ask about, nor a registry.
  const hasNoRegistry = copy.marks.length === 0 || saysFreePlan(applications);
  const kept = hasNoRegistry ? null : await images.names({ permission, reach, account });
  if (kept?.ok === false) return kept;

  const kinds = kindsOf(there, release, name);
  const ownIn = (of: (typeof kinds)[number]["of"]): readonly string[] =>
    kinds.flatMap((kind) => (kind.of === of ? (kind.there ?? []) : [])).flatMap((one) => (one.isOwn ? [one.name] : []));
  const containers = new Set(ownIn("containers"));
  const parts = new Set<string>(copy.marks.map(({ part }) => part));
  const made = Object.values(release.programs).flatMap(({ settings: { program, images: all } }) =>
    parts.has(program)
      ? all.filter(({ from }) => from === "made_in_account").map((image) => imageOf(name, program, image.name))
      : [],
  );
  const kindOfImages: (typeof kinds)[number] = {
    ...{ of: "images", needed: [] },
    there: (kept?.value ?? []).map((image) => ({ name: image, isOwn: made.includes(image) })),
  };
  const ends = [nameOf(name, "ai"), nameOf(name, "search")];
  const told = new Set(
    [...copy.bindings.values()].flatMap((said) => (said.ok ? [...plainIn(said.value).values()] : [])),
  );
  return {
    ok: true,
    value: {
      there,
      workers: ownIn("workers"),
      containers: applications.ok ? applications.value.filter((one) => containers.has(one.name)) : [],
      images: (kept?.value ?? []).filter((image) => made.includes(image)),
      stores: ownIn("stores"),
      gateways: gateways === null ? ends.filter((end) => told.has(end) || copy.made.has(end)) : ownIn("gateways"),
      strange: strangeIn([...kinds, kindOfImages], there, name),
      isUnseen: saysFreePlan(applications),
    },
  };
}

// ---- what removing it would delete ----

const filesOf = (account: string, store: string): string => at`/accounts/${account}/r2/buckets/${store}/objects`;
/** How many pages of a store's files are counted, each of a thousand. */
const COUNTED = 20;

type Files = Removal["fileStores"][number]["files"];
async function countedIn({ permission, reach }: ByLeave, account: string, store: string): Promise<Files | Failed> {
  let [number, after] = [0, null as string | null];
  for (let page = 0; page < COUNTED; page += 1) {
    const said = await permission.page(reach, filesOf(account, store), after);
    if (!said.ok) return said.why === "permission" ? said : { known: false, why: "silent" };
    number += said.value.all.length;
    after = said.value.next;
    if (after === null) return { known: true, value: { number, isAll: true } };
  }
  return { known: true, value: { number, isAll: false } };
}

/** The AI providers that the account's gateways were told of, among those that this release has them told of. */
async function providersTold(
  { permission, reach, release }: ByLeave,
  account: string,
): Promise<Said<readonly string[]>> {
  if (!permission.granted.includes("gateways")) return { ok: true, value: [] };
  const said = await permission.list(reach, at`/accounts/${account}/ai-gateway/custom-providers`);
  if (!said.ok) return said;
  const there = new Set(said.value.map((one) => (isFields(one) ? one["slug"] : null)));
  const listed = Object.values(release.programs).flatMap(({ settings }) =>
    settings.gateways.flatMap((one) => one.providers),
  );
  return { ok: true, value: listed.filter(({ slug }) => there.has(slug)).map(({ name }) => name) };
}

/** Says what removing a copy deletes for good, having removed nothing. */
// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
export async function removalOf(by: ByLeave, of: Of): Promise<Told<Removal>> {
  const { permission, reach } = by;
  const own = await ownOf(by, of);
  if (!own.ok) return refusalOf(own, null, false);
  const { there, workers, containers, images, stores, gateways, strange, isUnseen } = own.value;
  if (there.copy.marks.length === 0) return stopped("no_such_copy", false);
  const copy = await copyOf(permission, reach, of.account, of.name, there.copy.marks);
  if ("ok" in copy) return refusalOf(copy, null, false);
  const fileStores: Removal["fileStores"][number][] = [];
  for (const name of stores) {
    const files = await countedIn(by, of.account, name);
    if ("ok" in files) return refusalOf(files, null, false);
    fileStores.push({ name, files });
  }
  const providers = await providersTold(by, of.account);
  if (!providers.ok) return refusalOf(providers, null, false);
  const mayGo = there.gateways !== null;
  return {
    ok: true,
    value: {
      copy,
      // The installer's own Worker goes too, and is nothing of the copy's.
      programs: workers.filter((name) => name !== nameOf(of.name, "installing")),
      containers: containers.map(({ name }) => name),
      ...{ fileStores, images, strange },
      gateways: mayGo ? gateways : [],
      stays: { providers: providers.value, gateways: mayGo ? [] : gateways, containersUnseen: isUnseen },
    },
  };
}

// ---- removing it ----

/** How many files one request takes away, and how many at once. */
const [FILES_MOST, AT_ONCE] = [300, 6];

/** What Cloudflare would not take away, and why. */
type Kept = { readonly name: string; readonly failed: Failed };

/** Takes a thing away; one that is gone already is as well as one that goes now. */
async function without({ permission, reach }: ByLeave, path: string): Promise<Said<null>> {
  const said = await permission.ask(reach, path, { method: "DELETE" });
  return said.ok || said.status === 404 ? { ok: true, value: null } : said;
}

/** Takes the files of a store away, no more than `most`, and answers how many went, and whether it is empty now. */
async function emptied(
  by: ByLeave,
  account: string,
  store: string,
  most: number,
): Promise<Said<{ readonly gone: number; readonly isEmpty: boolean }>> {
  let gone = 0;
  for (;;) {
    // Each time from the first page: what stood on it is gone.
    const said = await by.permission.page(by.reach, filesOf(account, store), null);
    if (!said.ok) return said;
    const { all: files } = said.value;
    const keys = files.map((file) => (isFields(file) ? textIn(file["key"]) : null)).filter((key) => key !== null);
    if (keys.length < files.length) return UNREAD;
    if (keys.length === 0) return { ok: true, value: { gone, isEmpty: true } };
    const now = keys.slice(0, most - gone);
    if (now.length === 0) return { ok: true, value: { gone, isEmpty: false } };
    for (let from = 0; from < now.length; from += AT_ONCE) {
      const asked = now.slice(from, from + AT_ONCE);
      const all = await Promise.all(asked.map((key) => without(by, `${filesOf(account, store)}${at`/${key}`}`)));
      const failed = all.find((one): one is Failed => !one.ok);
      if (failed !== undefined) return failed;
    }
    gone += now.length;
  }
}

/** Shuts a copy before anything of it goes: nobody reaches it any more, nothing of it runs by itself, and it is marked as
 *  one that can only be removed, so that neither an update nor the plan it was begun by goes on with what is left. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function shut(by: ByLeave, { account, name }: Of, { marks, begun }: There["copy"]): Promise<Kept | null> {
  const { permission, reach } = by;
  const main = marks.find(({ part }) => part === "main");
  const isBegun = begun?.known === true;
  // Each request closes it anew: a copy that nothing says was closed may be one whose plan can't be read, or was lost.
  const scripts = (program: ProgramName): string => at`/accounts/${account}/workers/scripts/${nameOf(name, program)}`;
  for (const { part } of marks) {
    if (part !== "main" && part !== "keyholder") continue;
    const said = await permission.ask(reach, `${scripts(part)}/subdomain`, {
      ...{ method: "POST", body: { enabled: false, previews_enabled: false }, again: true },
    });
    if (!said.ok) return { name: nameOf(name, part), failed: said };
  }
  if (main !== undefined) {
    const said = await permission.ask(reach, `${scripts("main")}/schedules`, { method: "PUT", body: [] });
    if (!said.ok) return { name, failed: said };
  }
  if (isBegun) {
    const installing = nameOf(name, "installing");
    const said = await bindingsOf(permission, reach, account, installing);
    if (!said.ok) return { name: installing, failed: said };
    // How far the work is stays: by it alone some of what was made is known to be the copy's.
    const told = Object.fromEntries([...plainIn(said.value)].filter(([setting]) => setting !== PLAN));
    const release = marks.find(({ part }) => part === "installing")?.release ?? null;
    const tags = tagsOf({ copy: name, part: "installing", release, finished: null });
    const put = await putSmall(permission, reach, account, { name: installing, told, tags });
    if (!put.ok) return { name: installing, failed: put };
  }
  if (main === undefined || main.finished === null) return null;
  const marked = await setAnew(permission, reach, account, name, {
    ...{ secrets: {}, without: [], tags: (tags) => finishedAs(tags, null) },
  });
  if (!marked.ok) return { name, failed: marked };
  // Where it isn't so, nothing goes.
  return marked.value === null ? null : { name, failed: UNREAD };
}

/** Takes away what carries no mark of its own: gateways, containers, images and files, the last no more than one request
 *  may. What proves that they are the copy's is its Workers, which stay until all of these are gone. */
async function unmarkedGo(by: ByLeave, account: string, own: Own): Promise<Kept | null> {
  const { permission, reach } = by;
  const root = at`/accounts/${account}`;
  for (const name of own.there.gateways === null ? [] : own.gateways) {
    const said = await without(by, `${root}${at`/ai-gateway/gateways/${name}`}`);
    if (!said.ok) return { name, failed: said };
  }
  for (const { id, name } of own.containers) {
    const said = await without(by, `${root}${at`/containers/applications/${id}`}`);
    if (!said.ok) return { name, failed: said };
  }
  for (const name of own.images) {
    const said = await by.images.takeAway({ permission, reach, account }, name);
    if (!said.ok) return { name, failed: said };
  }
  let most = FILES_MOST;
  for (const name of own.stores) {
    const files = await emptied(by, account, name, most);
    if (!files.ok) return { name, failed: files };
    most -= files.value.gone;
    if (!files.value.isEmpty) return null;
    const said = await without(by, `${root}${at`/r2/buckets/${name}`}`);
    if (!said.ok) return { name, failed: said };
  }
  return null;
}

/** Takes the copy's Workers away, the main program last, so that a removal broken off is found and gone on with. */
async function workersGo({ permission, reach }: ByLeave, { account, name }: Of, own: Own): Promise<Kept | null> {
  for (const worker of [...own.workers.filter((one) => one !== name), ...own.workers.filter((one) => one === name)]) {
    const said = await takeAway(permission, reach, account, worker);
    if (!said.ok) return { name: worker, failed: said };
  }
  return null;
}

const namesIn = (own: Own): readonly string[] => [
  ...(own.there.gateways === null ? [] : own.gateways),
  ...own.containers.map(({ name }) => name),
  ...[...own.images, ...own.stores, ...own.workers],
];

/** Removes what one request may of a copy whose name was typed, and answers what went and what is still there. Asked of
 *  a name that has nothing any more, it says so. `brought` is the credential by which the lock knows this browser. */
// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
// canon:hcz2z9 — No install overwrites another instance's fleet
export async function remove(
  by: ByLeave,
  { account, name, typed }: RemovalAgreed,
  brought: string | null,
): Promise<{ readonly told: Told<Removed>; readonly drawn: string | null }> {
  const { permission, reach } = by;
  if (typed !== name) return { told: stopped("name_not_typed", false), drawn: null };
  const drawn = brought === null ? base64url(reach.random(CREDENTIAL_BYTES)) : null;
  const holder = await holderOf(brought ?? drawn ?? "");
  const answer = (told: Told<Removed>) => ({ told, drawn });
  const lock = await takeLock(permission, reach, account, holder);
  if (!lock.ok) return answer(refusalOf(lock, null, false));
  if (lock.value.is === "held") return answer(stopped("other_install_runs", false, String(lock.value.seconds)));
  if (lock.value.is !== "ours") return answer(stopped("account_unready", false));

  // An install or an update that was checked under this lock doesn't go on by it once a removal has begun.
  const noted = lock.value.checked === null ? null : await noteChecked(permission, reach, account, holder, null);
  if (noted?.ok === false) return answer(refusalOf(noted, null, false));
  const cleared = await by.images.clear({ permission, reach, account });
  if (!cleared.ok) return answer(refusalOf(cleared, null, false));
  if (!cleared.value) return answer(stopped("still_there", false, MAKER));

  const of = { account, name };
  const own = await ownOf(by, of);
  if (!own.ok) return answer(refusalOf(own, null, false));
  const before = namesIn(own.value);
  if (before.length === 0) {
    await giveUpLock(permission, reach, account, holder);
    return answer({ ok: true, value: { gone: [], left: [], stays: [] } });
  }
  const hasMarkedAlone = before.length === own.value.workers.length;
  const kept =
    (await shut(by, of, own.value.there.copy)) ??
    (hasMarkedAlone ? await workersGo(by, of, own.value) : await unmarkedGo(by, account, own.value));
  // What is still there is read, whatever Cloudflare answered.
  const now = kept?.failed.why === "permission" ? null : await ownOf(by, of);
  const left = now?.ok === true ? namesIn(now.value) : null;
  const gone = before.filter((one) => left?.includes(one) === false);
  if (kept !== null)
    return answer(
      kept.failed.why === "refused" ? stopped("still_there", true, kept.name) : refusalOf(kept.failed, null, true),
    );
  if (now?.ok === false) return answer(refusalOf(now, null, true));
  if (left?.length === 0) await giveUpLock(permission, reach, account, holder);
  const stays = own.value.there.gateways === null ? own.value.gateways : [];
  return answer({ ok: true, value: { gone, left: left ?? [], stays } });
}
