// Fetch's own name and version, as every write and declaration names them, and the purpose its logins are kept under.
import { declareSecretPurpose, type SecretPurpose } from "@civicsmith/kernel-credentials";
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

export const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/intake-fetch");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** The purpose a source's login is kept under. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const SOURCE_LOGIN: SecretPurpose = must(
  declareSecretPurpose(PACKAGE_NAME, "source_login", ["interface", "assistant"]),
  "the purpose of a source's login",
);
