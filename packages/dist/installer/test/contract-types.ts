// What the contract's types must hold to. The compiler is the test.
import type { Checked, Copy, Finished, InstallerConfiguration, Plan, StopCode, Told, Without } from "../contract.ts";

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

// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
/** What the page may call a success: `Finished` alone does not say it. */
export const isSuccess = ({ whole }: Finished): boolean => whole;
// @ts-expect-error: a file that is not as it was signed stops the work, and is no member left out.
export const ALTERED: Without["why"] = "files";
/** The stops that keep a copy from an older release, and from a plan it was not begun with. */
export const HELD: readonly StopCode[] = ["version_older", "plan_other", "file_altered"];
/** Whoever comes back is told the plan, and before anything is agreed to, what it costs. */
export const told = ({ begun }: Copy, { costs }: Checked): boolean => begun?.known === true && costs.length > 0;
