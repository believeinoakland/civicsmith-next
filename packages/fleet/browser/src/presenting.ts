// What a member's own browser presents: whether two readings of it are one browser at two versions.

import type { Presenting } from "../contract.ts";

/** A version: the digits after a `/`, or digits joined by dots or underscores, with every part it has. */
const VERSION = /(?<=\/)\d+(?:[._]\d+)*|(?<![\d._])\d+(?:[._]\d+)+/g;

/** The text of an identification with each version replaced by one mark, and the versions in order. */
const apart = (
  identification: string,
): { readonly rest: string; readonly versions: readonly (readonly bigint[])[] } => {
  const versions: bigint[][] = [];
  const rest = identification.replace(VERSION, (version) => {
    versions.push(version.split(/[._]/).map((part) => BigInt(part)));
    return "\0";
  });
  return { rest, versions };
};

/** Below 0 where the first is the lower version, above 0 where it is the higher. */
function compare(a: readonly bigint[], b: readonly bigint[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const [x, y] = [a[i] ?? 0n, b[i] ?? 0n];
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

export function laterVersionImpl(before: Presenting, now: Presenting): boolean {
  if (before.identification === null || now.identification === null) return false;
  const [old, late] = [apart(before.identification), apart(now.identification)];
  if (old.rest !== late.rest) return false;
  const order = old.versions.map((version, i) => compare(version, late.versions[i] ?? []));
  return order.every((o) => o <= 0) && order.some((o) => o < 0);
}

/** The hints a request may carry of a browser. */
export const HINTS: readonly string[] = ["sec-ch-ua", "sec-ch-ua-mobile", "sec-ch-ua-platform"];
