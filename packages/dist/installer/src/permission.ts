// The permission: what is asked for.
import type { PermissionAsked } from "../contract.ts";

/** By Cloudflare's own names for them, as its program `wrangler` 4.177.0 lists them. */
// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
export const PERMISSIONS: readonly PermissionAsked[] = Object.freeze([
  { permission: "account-settings.read", why: "account", required: true },
  { permission: "workers-scripts.write", why: "programs", required: true },
  { permission: "workers-r2.write", why: "files", required: true },
  { permission: "containers.write", why: "containers", required: true },
  { permission: "aig.write", why: "gateways", required: false },
  { permission: "account-logs.read", why: "logs", required: false },
]);
