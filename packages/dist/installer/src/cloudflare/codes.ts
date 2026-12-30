// Cloudflare's own codes, and what a refusal of its becomes here. A code is matched and its words never are.

import type { Refused } from "@civicsmith/kernel-grammar";
import type { PermissionNeeded, StepName, Stopped } from "../../contract.ts";
import type { Failed } from "./call.ts";

/** Each as it was measured on a rehearsal account in October 2026, the last as `wrangler` 4.177.0 has it.
 *
 *  - `free_plan`: with status 401, what the list of containers answers an account that isn't on Workers Paid. Everywhere
 *    else a 401 says that the permission has ended.
 *  - `cpu_limit`: a Worker with a ceiling of its own on processor time, put up in an account that isn't on that plan.
 *  - `files_off`: the account has not turned on the storage of files.
 *  - `store_there`: a file store of that name is there already.
 *  - `address_name_taken`: with status 403, a name in addresses that is somebody else's.
 *  - `no_such_worker`: the account has no Worker of that name. */
export const CODES = Object.freeze({
  free_plan: 1000,
  cpu_limit: 100328,
  files_off: 10042,
  store_there: 10073,
  address_name_taken: 10031,
  no_such_worker: 10007,
});

/** The pages of Cloudflare's where an account is put right, by the addresses that its own answers give. */
export const pagesOf = (account: string) => {
  const home = `https://dash.cloudflare.com/${account}`;
  return {
    plans: `${home}/workers/plans`,
    workers: `${home}/workers/workers-and-pages`,
    files: `${home}/r2/overview`,
    gateways: `${home}/ai/ai-gateway`,
  } as const;
};

/** Takes what Cloudflare didn't do, the step it was asked in and whether anything was made by then, and answers what the
 *  page is told. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const refusalOf = (
  { why, said }: Failed,
  step: StepName | null,
  made: boolean,
): Refused<PermissionNeeded> | Stopped =>
  why === "permission"
    ? { ok: false, code: "permission_needed" }
    : { ok: false, code: why === "away" ? "cloudflare_away" : "cloudflare_refused", step, made, detail: said };
