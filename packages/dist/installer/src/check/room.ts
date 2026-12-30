// Whether what a copy adds fits the account's limits. Whatever of the copy's own is there already counts as still to be
// made, on both sides, so that work taken up again is judged as it was at its beginning.
import type { CheckLine, InstallerReach, LimitName } from "../../contract.ts";
import type { Worker } from "../account.ts";
import { at, type Permission, type Said, UNREAD } from "../cloudflare/call.ts";
import { pagesOf } from "../cloudflare/codes.ts";
import { LOCK, nameOf } from "../cloudflare/names.ts";
import { isFields } from "../read.ts";
import { putUp, type Release, type There } from "./there.ts";

/** What an account on the paid plan may have, by Cloudflare's own pages of limits as they were read in October 2026, the
 *  gateways' as they are remembered and not measured. It has no limit that a copy could come near for file stores, and
 *  states none for the number of containers' applications. */
const MOST: Readonly<Record<LimitName, number>> = { workers: 500, classes: 500, schedules: 250, gateways: 20 };

/** How many Workers are asked at once: a Worker may wait for six answers at a time. */
const AT_ONCE = 6;

/** At how many set times the Workers given run. Cloudflare tells it of each alone. */
async function schedulesOf(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  workers: readonly Worker[],
): Promise<Said<number>> {
  const asked = workers.filter(({ isScheduled }) => isScheduled !== false);
  let times = 0;
  for (let from = 0; from < asked.length; from += AT_ONCE) {
    const told = await Promise.all(
      asked
        .slice(from, from + AT_ONCE)
        .map(({ name }) => permission.ask(reach, at`/accounts/${account}/workers/scripts/${name}/schedules`)),
    );
    for (const said of told) {
      if (!said.ok) return said;
      const schedules = isFields(said.value) ? said.value["schedules"] : said.value;
      if (!Array.isArray(schedules)) return UNREAD;
      times += schedules.length;
    }
  }
  return { ok: true, value: times };
}

/** Takes what is there, and answers the lines on room, or `null` where the permission has ended meanwhile. */
export async function roomIn(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  name: string,
  { workers, spaces, gateways, copy }: There,
  release: Release,
): Promise<readonly CheckLine[] | null> {
  const programs = putUp(release);
  const own = new Set([LOCK, nameOf(name, "installing"), ...copy.marks.map(({ part }) => nameOf(name, part))]);
  const others = workers.ok ? workers.value.filter((worker) => !own.has(worker.name)) : null;
  const schedules = others === null ? UNREAD : await schedulesOf(permission, reach, account, others);
  if (!schedules.ok && schedules.why === "permission") return null;
  const ends = [nameOf(name, "ai"), nameOf(name, "search")];
  const has: Readonly<Record<LimitName, number | null>> = {
    workers: others === null ? null : others.length,
    classes: spaces.ok ? spaces.value.filter(({ worker }) => !own.has(worker)).length : null,
    schedules: schedules.ok ? schedules.value : null,
    gateways: gateways === null ? 0 : gateways.ok ? gateways.value.filter((one) => !ends.includes(one)).length : null,
  };
  const adds: Readonly<Record<LimitName, number>> = {
    // The two of the installer's own stand beside them while it works.
    workers: programs.length + 2,
    classes: programs.flatMap(({ bindings }) => bindings.filter((one) => one.is === "object")).length,
    schedules: programs.flatMap(({ schedules }) => schedules).length,
    gateways: gateways === null ? 0 : ends.length,
  };
  const pages = pagesOf(account);
  const limits: readonly LimitName[] = ["workers", "classes", "schedules", "gateways"];
  const lines = limits.flatMap((what): CheckLine[] => {
    const there = has[what];
    if (there === null) return [{ check: "room", is: "undetermined", what, at: null }];
    if (there + adds[what] <= MOST[what]) return [];
    return [{ check: "room", is: "not_ready", what, at: what === "gateways" ? pages.gateways : pages.workers }];
  });
  return lines.length > 0 ? lines : [{ check: "room", is: "ready", what: null, at: null }];
}
