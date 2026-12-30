// A Worker of the installer's own: it has no address, answers nothing, and is there for what it is told in plain text.
import type { InstallerReach } from "../../contract.ts";
import { at, type Permission, type Said } from "./call.ts";
import { CODES } from "./codes.ts";

const MODULE = "worker.js";
const SCRIPT = "export default { fetch: () => new Response(null, { status: 404 }) };\n";

export type Small = {
  readonly name: string;
  readonly told: Readonly<Record<string, string>>;
  readonly tags: readonly string[];
  /** A ceiling on its processor time, which only an account on the paid plan may state. */
  readonly cpuMilliseconds?: number;
};

/** Puts it there, in place of the one of that name. */
export function putSmall(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  { name, told, tags, cpuMilliseconds }: Small,
): Promise<Said<unknown>> {
  const metadata = {
    main_module: MODULE,
    compatibility_date: "2026-12-01",
    bindings: Object.entries(told).map(([name, text]) => ({ type: "plain_text", name, text })),
    tags,
    observability: { enabled: false },
    ...(cpuMilliseconds === undefined ? {} : { limits: { cpu_ms: cpuMilliseconds } }),
  };
  const body = new FormData();
  body.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
  body.append(MODULE, new Blob([SCRIPT], { type: "application/javascript+module" }), MODULE);
  return permission.ask(reach, at`/accounts/${account}/workers/scripts/${name}`, { method: "PUT", body });
}

/** Takes a Worker away, with all that is in it. One that is gone already is as well as one that goes now. */
export async function takeAway(
  permission: Permission,
  reach: InstallerReach,
  account: string,
  name: string,
): Promise<Said<null>> {
  const said = await permission.ask(reach, at`/accounts/${account}/workers/scripts/${name}?force=true`, {
    method: "DELETE",
  });
  return said.ok || said.code === CODES.no_such_worker ? { ok: true, value: null } : said;
}
