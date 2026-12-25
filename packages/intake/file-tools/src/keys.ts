// What the keys of outside tools are sealed for.
import { declareSecretPurpose, type SecretPurpose } from "@civicsmith/kernel-credentials";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";

// canon:mnm1vy — AI providers and file safety tools have two catalogs, sharing only the sealed keeping of a secret
export const TOOL_KEY: SecretPurpose = must(
  declareSecretPurpose(PACKAGE_NAME, "file_safety_tool", ["interface", "scheduler"]),
  "the purpose of a tool's key",
);
