// The lock on an account: a Worker of a fixed name that says who works there, and since when. Nothing has to run for it
// to end, and whoever is stopped at any instant leaves it to grow old.
import type { InstallerReach } from "../contract.ts";
import { bindingsOf, plainIn } from "./account.ts";
import type { Permission, Said } from "./cloudflare/call.ts";
import { CODES } from "./cloudflare/codes.ts";
import { LOCK, LOCK_SECONDS } from "./cloudflare/names.ts";
import { putSmall, takeAway } from "./cloudflare/small.ts";
import { digestOf } from "./read.ts";

/** How long whoever takes the lock waits, in milliseconds, before it looks whether somebody else took it at the same
 *  moment. */
const SETTLED_AFTER = 3_000;

/** Takes the credential of the work's own, and answers what the lock says of who holds it. It is no way back to it. */
export const holderOf = (credential: string): Promise<string> => digestOf(`the lock on an account: ${credential}`);

/** How the lock stands for one who asks: `free`, their own (`ours`), or another's, for so many seconds more, after which
 *  it is held to be left, as their own then is too. `foreign`: a Worker of the lock's name is there that is no lock.
 *  `checked` is what was found ready since their own was taken (`noteChecked`), `null` for nothing yet. */
export type LockIs =
  | { readonly is: "free" | "foreign" }
  | { readonly is: "ours"; readonly checked: string | null }
  | { readonly is: "held"; readonly seconds: number };

/** Looks who holds the lock, `holder` being whoever asks, `null` for one who holds none. */
export async function lockOn(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  holder: string | null,
): Promise<Said<LockIs>> {
  const said = await bindingsOf(permission, reach, account, LOCK);
  if (!said.ok) return said.code === CODES.no_such_worker ? { ok: true, value: { is: "free" } } : said;
  const told = plainIn(said.value);
  const [whose, since] = [told.get("HOLDER"), told.get("SINCE") ?? ""];
  if (whose === undefined || !/^\d+$/.test(since)) return { ok: true, value: { is: "foreign" } };
  const left = LOCK_SECONDS - Math.floor(Math.max(0, reach.now() - Number(since)) / 1_000);
  if (left <= 0) return { ok: true, value: { is: "free" } };
  return {
    ok: true,
    value: whose === holder ? { is: "ours", checked: told.get("CHECKED") ?? null } : { is: "held", seconds: left },
  };
}

const write = (
  permission: Permission,
  reach: InstallerReach,
  account: string,
  holder: string,
  checked: string | null,
): Promise<Said<unknown>> => {
  const told = { HOLDER: holder, SINCE: String(reach.now()), ...(checked === null ? {} : { CHECKED: checked }) };
  return putSmall(permission, reach, account, { name: LOCK, told, tags: [] });
};

/** Takes the lock for `holder`, or renews it, and answers how it then stands: `ours`, or whoever's it is. No way is known
 *  to have Cloudflare write only where nothing is, so whoever takes it waits a moment and looks again: of two who took it
 *  at once, the one whose writing was the last has it, and the other finds so then, or at its next request. */
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
export async function takeLock(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  holder: string,
): Promise<Said<LockIs>> {
  const before = await lockOn(permission, reach, account, holder);
  if (!before.ok || before.value.is === "held" || before.value.is === "foreign") return before;
  const checked = before.value.is === "ours" ? before.value.checked : null;
  const written = await write(permission, reach, account, holder, checked);
  if (!written.ok) return written;
  if (before.value.is === "ours") return before;
  await reach.wait(SETTLED_AFTER);
  return lockOn(permission, reach, account, holder);
}

/** Notes on the lock of `holder` what every line of the check was ready for, so that work begun under it goes on without
 *  asking them all again. It is lost with the lock. */
export const noteChecked = write;

/** Gives the lock up, where it is `holder`'s. Another's is left. */
export async function giveUpLock(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  holder: string,
): Promise<Said<null>> {
  const is = await lockOn(permission, reach, account, holder);
  if (!is.ok) return is;
  return is.value.is === "ours" ? takeAway(permission, reach, account, LOCK) : { ok: true, value: null };
}
