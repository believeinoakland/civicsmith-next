// This package's name, by which the kernel knows its ops, its items and its writes.
import { parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/slice-contradiction-acts"), "its own name");
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
