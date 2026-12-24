// The package's name, and the version every write names as its producer.
import { parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/slice-case-preparation"), "the package's name");

// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
