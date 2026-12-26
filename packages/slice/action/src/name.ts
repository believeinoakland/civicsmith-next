// The package's own name, by which the store and ops know it and a refusal says whose a code is.
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";

const named = parsePackageName("@civicsmith/slice-action");
if (!named.ok) throw new TypeError("action: the package's own name isn't one");
export const PACKAGE_NAME: PackageName = named.value;
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
