// Opening the addresses that a copy is reached at.
import type { ProgramName } from "@civicsmith/dist-bundler";
import { at, type Said } from "../cloudflare/call.ts";
import { nameOf } from "../cloudflare/names.ts";
import { isFields } from "../read.ts";
import { differs, type Ended, FINISHED } from "../work/ends.ts";
import type { Work } from "../work/work.ts";
import { addressesOf, isOfPlatform } from "./values.ts";

/** Opens Cloudflare's own address for the main program and the keyholder, where the copy has no host of its own there. */
export async function openAddresses(work: Work): Promise<Ended> {
  const { permission, reach, plan } = work;
  const addresses = await addressesOf(work);
  if (!("main" in addresses)) return addresses;
  let isAlready = true;
  for (const program of ["main", "keyholder"] as const) {
    if (!isOfPlatform(addresses[program]) || (program !== "main" && !work.members().has(program))) continue;
    const path = at`/accounts/${plan.account}/workers/scripts/${nameOf(plan.name, program satisfies ProgramName)}/subdomain`;
    const isOpen = async (): Promise<Said<boolean>> => {
      const said = await permission.ask(reach, path);
      return said.ok ? { ok: true, value: isFields(said.value) && said.value["enabled"] === true } : said;
    };
    const before = await isOpen();
    if (!before.ok) return before;
    if (before.value) continue;
    const put = await permission.ask(reach, path, {
      ...{ method: "POST", body: { enabled: true, previews_enabled: false }, again: true },
    });
    if (!put.ok) return put;
    work.changed();
    isAlready = false;
    const after = await isOpen();
    if (!after.ok) return after;
    if (!after.value) return differs(nameOf(plan.name, program));
  }
  return isAlready ? { is: "already" } : FINISHED;
}
