// Check my account: every line the install will need, asked at once, and nothing made that stays.
import type {
  AddressName,
  AddressNamed,
  Checked,
  CheckLine,
  InstallerReach,
  Plan,
  StepName,
  StopCode,
  Stopped,
  Told,
} from "../../contract.ts";
import { at, type Permission, type Said } from "../cloudflare/call.ts";
import { CODES, pagesOf, refusalOf } from "../cloudflare/codes.ts";
import { LOCK, TRIAL, TRIAL_TAG } from "../cloudflare/names.ts";
import { putSmall, takeAway } from "../cloudflare/small.ts";
import { offersOf } from "../offers.ts";
import { PERMISSIONS } from "../permission.ts";
import { costsOf, unboundIn, withoutFrom } from "./costs.ts";
import { namesIn, stopOf } from "./name.ts";
import { partsOf } from "./parts.ts";
import { roomIn } from "./room.ts";
import { addressNameOf, imagesOf, type Release, readThere, saysFreePlan, storesOff, type There } from "./there.ts";

/** Whether all that a plan names is offered. An AI provider's program that isn't could never be made. */
// canon:mynezt — The install offers AI providers' programs by name, none preselected, and an update offers them again
function isOffered(release: Release, plan: Plan): boolean {
  const offers = offersOf(imagesOf(release), null);
  if (!plan.aiPrograms.every((name) => offers.aiPrograms.includes(name))) return false;
  if (plan.do === "update") return true;
  const { level, place, profiles } = plan;
  return (
    offers.levels.some((one) => one.level === level && one.available) &&
    (place === null || "near" in place || offers.keptIn.includes(place.kept_in)) &&
    profiles.every((id) => offers.profiles.some((one) => one.id === id))
  );
}

// ---- the lines ----

type Line = (is: CheckLine["is"], what?: string | null, at?: string | null) => CheckLine;
const lineOf =
  (check: CheckLine["check"]): Line =>
  (is, what = null, page = null) => ({ check, is, what, at: page });

/** One line for each permission that no install can do without and that wasn't given. */
function signedIn({ granted }: Permission): readonly CheckLine[] {
  const line = lineOf("sign_in");
  const lacking = PERMISSIONS.filter(({ why, required }) => required && !granted.includes(why));
  return lacking.length === 0 ? [line("ready")] : lacking.map(({ why }) => line("not_ready", why));
}

type Tried = { readonly line: CheckLine; readonly left: readonly string[]; readonly hasEnded: boolean };

/** Whether the account is on the paid plan. One that isn't says so of its containers. Else a Worker is put there for a
 *  moment with the ceiling on its time that the main program has, which no other account may state. */
// canon:3wfedb — An instance runs on the provider's paid plan, and the installer refuses a free account
// canon:qzd3j9 — Check my account: every check the install will make, run at once, creating nothing that stays
async function planOf(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  { workers, applications }: There,
  release: Release,
): Promise<Tried> {
  const line = lineOf("plan");
  const without = (told: CheckLine): Tried => ({ line: told, left: [], hasEnded: false });
  const notPaid = line("not_ready", null, pagesOf(account).plans);
  if (saysFreePlan(applications)) return without(notPaid);
  if (!workers.ok) return without(line("undetermined"));
  const there = workers.value.find(({ name }) => name === TRIAL);
  // Whatever the team itself called so is not written over.
  if (there !== undefined && !there.tags.includes(TRIAL_TAG)) return without(line("undetermined", TRIAL));
  const cpuMilliseconds = release.programs.main.settings.cpuMilliseconds ?? 30_000;
  const trial = { name: TRIAL, told: {}, tags: [TRIAL_TAG], cpuMilliseconds };
  const put = await putSmall(permission, reach, account, trial);
  // Where it was refused there is nothing to take away, but for one that an earlier trial left.
  const isThere = put.ok || put.why === "away" || there !== undefined;
  const gone: Said<null> = isThere ? await takeAway(permission, reach, account, TRIAL) : { ok: true, value: null };
  const hasEnded = [put, gone].some((said) => !said.ok && said.why === "permission");
  const isFree = !put.ok && put.code === CODES.cpu_limit;
  return {
    line: put.ok ? line("ready") : isFree ? notPaid : line("undetermined"),
    left: gone.ok ? [] : [TRIAL],
    hasEnded,
  };
}

/** Whether the account's storage of files is on, which it is only with a payment method. */
function paymentOf(account: string, { stores }: There): CheckLine {
  const line = lineOf("payment");
  if (stores.ok) return line("ready");
  return storesOff(stores) ? line("not_ready", null, pagesOf(account).files) : line("undetermined");
}

function containersIn(account: string, { applications }: There): CheckLine {
  const line = lineOf("containers");
  if (applications.ok) return line("ready");
  return saysFreePlan(applications) ? line("not_ready", null, pagesOf(account).plans) : line("undetermined");
}

function addressIn({ address }: There): CheckLine {
  const line = lineOf("address");
  return address.ok ? line(address.value === null ? "not_ready" : "ready") : line("undetermined");
}

/** Whether what the copy's main program holds can be read, its place and its release above all. */
// canon:dcadhk — Every later upload of the main program restates the store's place and generation the held program carries, and never invents one
function heldIn({ copy }: There, plan: Plan): readonly CheckLine[] {
  if (plan.do === "install") return [];
  const release = copy.marks.find(({ part }) => part === "main")?.release ?? null;
  return [lineOf("held")(release !== null && copy.bindings.get("main")?.ok === true ? "ready" : "undetermined")];
}

/** Whether nobody else installs there. `what` names a Worker of the lock's name that is none. */
function aloneIn({ lock }: There): CheckLine {
  const line = lineOf("alone");
  if (!lock.ok) return line("undetermined");
  if (lock.value.is === "foreign") return line("not_ready", LOCK);
  return line(lock.value.is === "held" ? "not_ready" : "ready");
}

// ---- the check ----

const stopped = (code: StopCode, step: StepName | null, detail: string | null = null): Stopped => ({
  ...{ ok: false, code, step, made: false, detail },
});

/** Takes the permission, the release that the installer holds, a plan and whoever asks (`holderOf`, `null` where they
 *  hold no lock), and answers every line. `step` is where it is asked, `null` before any work. */
// canon:qzd3j9 — Check my account: every check the install will make, run at once, creating nothing that stays
// canon:r67dz0 — The installer handles every unready condition in its own interface
export async function check(
  permission: Permission,
  reach: InstallerReach,
  release: Release,
  plan: Plan,
  holder: string | null,
  step: StepName | null = null,
): Promise<Told<Checked>> {
  if (!isOffered(release, plan)) return { ok: false, code: "request_malformed" };
  if (plan.do === "update" && plan.version !== release.version) return stopped("version_other", step);
  const { account, name } = plan;
  const there = await readThere(permission, reach, account, name, holder);
  if ("ok" in there) return refusalOf(there, step, false);
  const stop = await stopOf(there, release, plan);
  if (stop !== null) return stopped(stop, step);

  const [paid, room, parts, names] = await Promise.all([
    planOf(permission, reach, account, there, release),
    roomIn(permission, reach, account, name, there, release),
    partsOf(reach, release),
    namesIn(there, release, plan),
  ]);
  if (paid.hasEnded || room === null) return { ok: false, code: "permission_needed" };
  const lines = [
    ...signedIn(permission),
    paid.line,
    paymentOf(account, there),
    containersIn(account, there),
    ...room,
    ...names.lines,
    addressIn(there),
    ...parts,
    ...heldIn(there, plan),
    aloneIn(there),
  ];
  return {
    ok: true,
    value: {
      lines,
      // canon:tm90ze — Where a read-back cannot tell, the answer is "undetermined", never a match
      ready: lines.every(({ is }) => is === "ready"),
      without: withoutFrom(release),
      unbound: unboundIn(release, there.copy.bindings, permission),
      costs: costsOf(plan),
      left: paid.left,
      strange: names.strange,
    },
  };
}

// ---- the account's name in addresses ----

/** Gives the account the name in addresses that the founder chose. One it has already is answered and never changed. */
// canon:7n78m9 — Create your Civicsmith team
// canon:h2rg0v — An unready account is put right by walking the founder through the steps, or by provisioning it on their behalf with their permission
export async function nameAddress(
  permission: Permission,
  reach: InstallerReach,
  { account, name }: AddressName,
): Promise<Told<AddressNamed>> {
  const asks = { permission, reach, account };
  const before = await addressNameOf(asks);
  if (!before.ok) return refusalOf(before, null, false);
  if (before.value !== null) return { ok: true, value: { name: before.value } };
  // A step of a host's name, or Cloudflare has no such name to give.
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(name)) return stopped("address_name_refused", null);
  const given = await permission.ask(reach, at`/accounts/${account}/workers/subdomain`, {
    ...{ method: "PUT", body: { subdomain: name } },
  });
  if (!given.ok && (given.code === CODES.address_name_taken || given.status === 409))
    return stopped("address_name_refused", null, given.said);
  // Whatever was answered, the account now says which name it has.
  const after = await addressNameOf(asks);
  if (after.ok && after.value !== null) return { ok: true, value: { name: after.value } };
  if (!after.ok) return refusalOf(after, null, given.ok);
  return given.ok ? { ...stopped("read_back_differs", null), made: true } : refusalOf(given, null, false);
}
