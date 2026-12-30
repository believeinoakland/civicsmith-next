// The copy's two file stores.
import type { LocationHint } from "@civicsmith/kernel-store";
import { storesNamed } from "../check/there.ts";
import { at } from "../cloudflare/call.ts";
import { nameOf } from "../cloudflare/names.ts";
import { differs, type Ended, FINISHED, taken } from "../work/ends.ts";
import type { Work } from "../work/work.ts";

/** Where the storage of files can be asked to be, which is in fewer places than a record. Where it has none for the place
 *  that was chosen, Cloudflare takes the one nearest to who asks. */
const HINTS: Readonly<Record<LocationHint, string | null>> = {
  ...{ wnam: "wnam", enam: "enam", weur: "weur", eeur: "eeur", apac: "apac", "apac-ne": "apac", "apac-se": "apac" },
  ...{ oc: "oc", sam: null, afr: null, me: null },
};

/** Makes those of the two that aren't there. */
// canon:ye16js — No instance shares another's file stores
export async function putStores(work: Work): Promise<Ended> {
  const { permission, reach, plan } = work;
  const wanted = [nameOf(plan.name, "captured"), nameOf(plan.name, "published")];
  const before = await storesNamed({ permission, reach, account: plan.account }, plan.name);
  if (!before.ok) return before;
  const bound = await work.boundNames();
  if (!bound.ok) return bound;
  const foreign = wanted.find(
    (one) => before.value.includes(one) && !bound.value.has(one) && !work.state.made.includes(one),
  );
  if (foreign !== undefined) return taken(foreign);
  if (wanted.some((one) => before.value.includes(one) && work.state.made.includes(one))) work.changed();
  const lacking = wanted.filter((one) => !before.value.includes(one));
  const noted = await work.willMake(lacking);
  if (!noted.ok) return noted;
  if (lacking.length === 0) return { is: "already" };

  const place = plan.do === "install" ? plan.place : null;
  const hint = place !== null && "near" in place ? HINTS[place.near] : null;
  for (const name of lacking) {
    const body = { name, ...(hint === null ? {} : { locationHint: hint }) };
    const put = await permission.ask(reach, at`/accounts/${plan.account}/r2/buckets`, { method: "POST", body });
    if (!put.ok) {
      // What answered in its place, if anything has the name by now, isn't known to be this copy's.
      if (put.why === "refused") await work.didNotMake(name);
      return put;
    }
    work.changed();
  }
  const after = await storesNamed({ permission, reach, account: plan.account }, plan.name);
  if (!after.ok) return after;
  const wrong = wanted.find((one) => !after.value.includes(one));
  return wrong === undefined ? FINISHED : differs(wrong);
}
