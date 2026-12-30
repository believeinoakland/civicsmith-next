// What the contract's types must hold to. The compiler is the test.
import type {
  Checked,
  Copy,
  Finished,
  InstallerConfiguration,
  PermissionReason,
  Plan,
  Removal,
  StopCode,
  Told,
  Unbound,
  Without,
} from "../contract.ts";

// canon:6y1stn — The installer holds nothing of any team's; its configuration has an empty list of bindings, and a test asserts it
export const NOTHING_BOUND: InstallerConfiguration["bindings"] = [];
// @ts-expect-error: nothing may be bound to the installer.
export const BOUND: InstallerConfiguration["bindings"] = ["FILES"];

declare const plan: Plan;
// canon:zadfe4 — The installer never asks the founder for a token or an account id
// @ts-expect-error: a plan holds no credential.
export const NO_TOKEN: string = plan.token;
// An update changes neither where the record is nor the jurisdictions chosen.
declare const update: Extract<Plan, { do: "update" }>;
// @ts-expect-error: an update has no place to choose.
export const NO_PLACE = update.place;
// @ts-expect-error: an update has no profiles to choose.
export const NO_PROFILES = update.profiles;

/** A refusal of the work always says whether anything was made. */
export const isMade = (told: Told<Finished>): boolean | null => (!told.ok && "made" in told ? told.made : null);

// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
// @ts-expect-error: no leave is asked for what no step uses.
export const NO_NETWORK: PermissionReason = "network";
/** What is not bound for want of it is named all the same, before the work and after it. */
export const unboundOf = (told: Checked | Finished): readonly Unbound[] => told.unbound;

// canon:5xt21x — The installer presents no credential to a copy it did not make, and draws what that copy will not tell it as not known
export const UNTOLD: Copy["claimed"] = { known: false, why: "untold" };

// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
/** A removal says what goes besides programs and stores, and what it leaves: the account's own, and what isn't known to
 *  be the copy's. */
export const listed = ({ gateways, images, stays, strange }: Removal): readonly (readonly string[])[] => [
  [...gateways, ...images],
  [...stays.providers, ...stays.gateways, ...strange],
];

// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
/** What the page may call a success: `Finished` alone does not say it. */
export const isSuccess = ({ whole }: Finished): boolean => whole;
// @ts-expect-error: a file that is not as it was signed stops the work, and is no member left out.
export const ALTERED: Without["why"] = "files";
/** The stops that keep a copy from an older release, and from a plan it was not begun with. */
export const HELD: readonly StopCode[] = ["version_older", "plan_other", "file_altered"];
/** Whoever comes back is told the plan, and before anything is agreed to, what it costs. */
export const told = ({ begun }: Copy, { costs }: Checked): boolean => begun?.known === true && costs.length > 0;
