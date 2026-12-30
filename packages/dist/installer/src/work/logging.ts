// Whether a logging job of the account's records who opens which file.
import type { Finished } from "../../contract.ts";
import { at } from "../cloudflare/call.ts";
import { nameOf } from "../cloudflare/names.ts";
import { addressesOf, isOfPlatform } from "../put/values.ts";
import { type Fields, isFields, jsonIn, listIn } from "../read.ts";
import { type Ended, FINISHED } from "./ends.ts";
import type { Work } from "./work.ts";

/** What Cloudflare calls the lines it keeps of each request to a Worker: the address asked for is in them, which names the
 *  file, and who asked. */
const EACH_REQUEST = "workers_trace_events";

/** Whether a job's filter leaves out every one of the Workers named. One that can't be read leaves out none. */
function leavesOut(filter: unknown, workers: readonly string[]): boolean {
  const read = typeof filter === "string" ? jsonIn(filter) : filter;
  const where = isFields(read) ? read["where"] : null;
  if (!isFields(where)) return false;
  const all = typeof where["key"] === "string" ? [where] : listIn(where["and"]).filter(isFields);
  return all.some(({ key, operator, value }) => {
    if (key !== "ScriptName") return false;
    const names = Array.isArray(value) ? value : [value];
    if (operator === "!in" || operator === "!eq") return workers.every((worker) => names.includes(worker));
    return (operator === "in" || operator === "eq") && !workers.some((worker) => names.includes(worker));
  });
}

const records = ({ dataset, filter }: Fields, workers: readonly string[]): boolean =>
  dataset === EACH_REQUEST && !leavesOut(filter, workers);

/** Looks at the account's logging jobs. One that is paused counts too, since it would go on. Those of a host of the
 *  team's own are not the account's, and no permission here shows them. */
// canon:memrfj — The installer checks that no logging job in the account records who opens which file
export async function lookAtLogging(work: Work): Promise<Ended> {
  const { permission, reach, plan } = work;
  const addresses = await addressesOf(work);
  if (!("main" in addresses)) return addresses;
  const answer = async (logging: Finished["logging"]): Promise<Ended> => {
    const noted = await work.note({ logging });
    return noted.ok ? FINISHED : noted;
  };
  if (!permission.granted.includes("logs")) return answer("undetermined");
  const said = await permission.ask(reach, at`/accounts/${plan.account}/logpush/jobs`);
  if (!said.ok) return said.why === "refused" ? answer("undetermined") : said;
  if (!Array.isArray(said.value)) return answer("undetermined");
  const workers = work.programs.map(({ program }) => nameOf(plan.name, program));
  if (said.value.filter(isFields).some((job) => records(job, workers))) return answer("records_readers");
  return answer(isOfPlatform(addresses.main) && isOfPlatform(addresses.keyholder) ? "none" : "undetermined");
}
