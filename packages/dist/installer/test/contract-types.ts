// What the contract's types must hold to. The compiler is the test.
import type { Finished, InstallerConfiguration, Plan, Told } from "../contract.ts";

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
