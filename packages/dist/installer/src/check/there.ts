// What an account holds, as "Check my account" asks for it: everything at once, and none of it kept.
import type { OpenRelease, ProgramName, ProgramSettings, ReleasedImage } from "@civicsmith/dist-bundler";
import type { InstallerReach, Known, Plan } from "../../contract.ts";
import { begunWith, bindingsOf, type Worker, workersIn } from "../account.ts";
import { at, type Failed, type Permission, type Said, UNREAD } from "../cloudflare/call.ts";
import { CODES } from "../cloudflare/codes.ts";
import { type Marks, nameOf } from "../cloudflare/names.ts";
import { type LockIs, lockOn } from "../lock.ts";
import { type Fields, isFields, textIn } from "../read.ts";

/** What of a release the installer's work rests on. */
export type Release = Pick<OpenRelease, "version" | "statement" | "programs" | "read" | "readAll">;

/** The programs that are put up, the main program first: a member that this release's main program doesn't call isn't. */
export const putUp = ({ programs }: Release): readonly ProgramSettings[] =>
  Object.values(programs)
    .map(({ settings }) => settings)
    .filter(({ program, calledAs }) => program === "main" || calledAs !== null);

/** The secrets by which a copy is asked and handed over, each kind with the name that a release's main program reads it
 *  by; `null` for a release that lacks one, by which no copy could be confirmed or claimed. */
// canon:5msw7y — The installer says "done" only when it has read back that each part is serving the release
export type HandedBy = Readonly<Record<"work" | "probe" | "one_time_password", string>>;
export function handedBy({ programs }: Pick<Release, "programs">): HandedBy | null {
  const nameOf = (kind: keyof HandedBy): string | null =>
    programs.main.settings.bindings.find((one) => one.is === "secret" && one.secret === kind)?.name ?? null;
  const [work, probe, password] = [nameOf("work"), nameOf("probe"), nameOf("one_time_password")];
  return work === null || probe === null || password === null ? null : { work, probe, one_time_password: password };
}

/** Every image that a release has. */
export const imagesOf = ({ programs }: Release): readonly ReleasedImage[] =>
  Object.values(programs).flatMap(({ settings }) => settings.images);

/** A class of objects that a Worker has in the account, and the containers of one, with the objects they are for. */
export type Space = { readonly id: string; readonly worker: string; readonly class: string };
export type Application = { readonly id: string; readonly name: string; readonly space: string | null };

/** What stands in the account of the copy that a plan names: its Workers' marks; by which plan its work was begun, `null`
 *  where none goes on; the names of what that work set out to make (`State.made`); and what each of its programs is
 *  bound to. */
export type CopyThere = {
  readonly marks: readonly Marks[];
  readonly begun: Known<Plan> | null;
  readonly made: ReadonlySet<string>;
  readonly bindings: ReadonlyMap<ProgramName, Said<readonly Fields[]>>;
};

/** `gateways` is `null` where leave for them was declined. `address` is the account's name in addresses, `null` where it
 *  has none. */
export type There = {
  readonly workers: Said<readonly Worker[]>;
  readonly spaces: Said<readonly Space[]>;
  readonly applications: Said<readonly Application[]>;
  readonly stores: Said<readonly string[]>;
  readonly gateways: Said<readonly string[]> | null;
  readonly address: Said<string | null>;
  readonly lock: Said<LockIs>;
  readonly copy: CopyThere;
};

/** By whose leave an account is asked, and which. */
export type Asks = { readonly permission: Permission; readonly reach: InstallerReach; readonly account: string };

/** A list whose every member can be read, or that nothing is known. */
function all<T>(said: Said<readonly unknown[]>, one: (item: unknown) => T | null): Said<readonly T[]> {
  if (!said.ok) return said;
  const read = said.value.map(one).filter((item) => item !== null);
  return read.length === said.value.length ? { ok: true, value: read } : UNREAD;
}

const spaceIn = (item: unknown): Space | null => {
  const { id, script, class: of } = isFields(item) ? item : {};
  // One whose Worker is gone has none.
  if (typeof id !== "string") return null;
  return { id, worker: textIn(script) ?? "", class: textIn(of) ?? "" };
};
const applicationIn = (item: unknown): Application | null => {
  const { id, name, durable_objects: objects } = isFields(item) ? item : {};
  if (typeof id !== "string" || typeof name !== "string") return null;
  return { id, name, space: isFields(objects) ? textIn(objects["namespace_id"]) : null };
};

/** The classes of objects of an account. */
export async function spacesIn({ permission, reach, account }: Asks): Promise<Said<readonly Space[]>> {
  return all(await permission.list(reach, at`/accounts/${account}/workers/durable_objects/namespaces`), spaceIn);
}

/** The containers of an account. */
export async function applicationsIn({ permission, reach, account }: Asks): Promise<Said<readonly Application[]>> {
  const said = await permission.ask(reach, at`/accounts/${account}/containers/applications`);
  if (!said.ok) return said;
  return Array.isArray(said.value) ? all({ ok: true, value: said.value }, applicationIn) : UNREAD;
}

/** The most file stores that Cloudflare names in one answer. */
const STORES_MOST = 1_000;

/** The file stores whose names have the short name in them. */
export async function storesNamed(
  { permission, reach, account }: Asks,
  name: string,
): Promise<Said<readonly string[]>> {
  const said = await permission.ask(
    reach,
    at`/accounts/${account}/r2/buckets?name_contains=${name}&per_page=${String(STORES_MOST)}`,
  );
  if (!said.ok) return said;
  const stores = isFields(said.value) ? said.value["buckets"] : undefined;
  // A list as long as it can be may have been cut.
  if (!Array.isArray(stores) || stores.length >= STORES_MOST) return UNREAD;
  return all({ ok: true, value: stores }, (store) => (isFields(store) ? textIn(store["name"]) : null));
}

async function gatewaysIn({ permission, reach, account }: Asks): Promise<Said<readonly string[]>> {
  const said = await permission.list(reach, at`/accounts/${account}/ai-gateway/gateways`);
  return all(said, (gateway) => (isFields(gateway) ? textIn(gateway["id"]) : null));
}

/** The name an account has in the addresses of its Workers, or `null`. */
export async function addressNameOf({ permission, reach, account }: Asks): Promise<Said<string | null>> {
  const said = await permission.ask(reach, at`/accounts/${account}/workers/subdomain`);
  if (!said.ok) return said.status === 404 ? { ok: true, value: null } : said;
  const name = isFields(said.value) ? said.value["subdomain"] : undefined;
  if (name === null || name === "") return { ok: true, value: null };
  return typeof name === "string" ? { ok: true, value: name } : UNREAD;
}

async function copyIn(asks: Asks, name: string, workers: readonly Worker[]): Promise<CopyThere | Failed> {
  const { permission, reach, account } = asks;
  const marks = workers.flatMap(({ marks }) => (marks?.copy === name ? [marks] : []));
  const isAtWork = marks.some(({ part }) => part === "installing");
  const [work, bindings] = await Promise.all([
    isAtWork ? begunWith(permission, reach, account, name) : null,
    Promise.all(
      marks.flatMap(({ part }) =>
        part === "installing"
          ? []
          : [bindingsOf(permission, reach, account, nameOf(name, part)).then((said) => [part, said] as const)],
      ),
    ),
  ]);
  if (work !== null && "ok" in work) return work;
  return { marks, begun: work?.plan ?? null, made: new Set(work?.state.made), bindings: new Map(bindings) };
}

/** Whether an account that isn't on the paid plan answered so, as it does for its containers. The same code anywhere else
 *  says that the permission has ended. */
export const saysFreePlan = (applications: There["applications"]): boolean =>
  !applications.ok && applications.status === 401 && applications.code === CODES.free_plan;

/** Whether the account has not turned on the storage of files, and so has none. */
export const storesOff = (stores: There["stores"]): boolean => !stores.ok && stores.code === CODES.files_off;

const hasEnded = (said: Said<unknown> | null): said is Failed => said !== null && !said.ok && said.why === "permission";

/** Reads what the account holds, or answers that the permission has ended. */
export async function readThere(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  name: string,
  holder: string | null,
): Promise<There | Failed> {
  const asks = { permission, reach, account };
  const workers = await workersIn(permission, reach, account);
  if (hasEnded(workers)) return workers;
  const [copy, spaces, applications, stores, gateways, address, lock] = await Promise.all([
    copyIn(asks, name, workers.ok ? workers.value : []),
    spacesIn(asks),
    applicationsIn(asks),
    storesNamed(asks, name),
    permission.granted.includes("gateways") ? gatewaysIn(asks) : null,
    addressNameOf(asks),
    lockOn(permission, reach, account, holder),
  ]);
  if ("ok" in copy) return copy;
  const others = [spaces, stores, gateways, address, lock, ...copy.bindings.values()];
  const ended = [saysFreePlan(applications) ? null : applications, ...others].find(hasEnded);
  if (ended !== undefined && ended !== null) return ended;
  return { workers, spaces, applications, stores, gateways, address, lock, copy };
}
