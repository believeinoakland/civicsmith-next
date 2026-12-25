// What a hold on this package's sealed secrets is bound with, where it is given one. Nothing is sealed under it.
import { declareSecretPurpose, type SecretPurpose } from "@civicsmith/kernel-credentials";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";

export const TOOL_KEY: SecretPurpose = must(
  declareSecretPurpose(PACKAGE_NAME, "file_safety_tool", ["interface", "scheduler"]),
  "the purpose of a tool's key",
);
