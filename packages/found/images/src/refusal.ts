// Inside a decoder or a cleaner a refusal is thrown, so a check deep in a walk ends the walk at once; the contract
// item catches it and answers it as a value. Anything else thrown is a defect and passes through.

import type { BoundRef } from "@civicsmith/found-runtime-limits";
import { statement } from "@civicsmith/found-runtime-limits";
import type { Facts, Refusal } from "../contract.ts";

/** Any refusal this package answers. */
export type AnyRefusal = Refusal<string, string>;

/** A refusal on its way out of a walk. */
export class Refused extends Error {
  readonly refusal: AnyRefusal;
  constructor(refusal: AnyRefusal) {
    super(refusal.code);
    this.refusal = refusal;
  }
}

/** The extras a refusal may carry. */
export type RefusalMore = Omit<AnyRefusal, "ok" | "code">;

/** A refusal of `code`, to throw. */
export const refused = (code: string, more: RefusalMore = {}): Refused => new Refused({ ok: false, code, ...more });

/** A refusal with a diagnostic code and facts. */
export const refusedAt = (code: string, detail: string, facts?: Facts): Refused =>
  refused(code, facts === undefined ? { detail } : { detail, facts });

/** `image-too-large`, stating `size` against the named ceiling. */
export function tooLarge(ref: BoundRef, size: number, detail: string, facts?: Facts): Refused {
  const s = statement(...ref, size);
  return refused("image-too-large", {
    detail,
    key: s.key,
    size: s.size,
    bound: s.bound,
    ...(facts === undefined ? {} : { facts }),
  });
}

/** Runs `fn`, answering a thrown refusal as its value. */
export function catching<T, R>(fn: () => T): T | R {
  try {
    return fn();
  } catch (e) {
    if (e instanceof Refused) return e.refusal as R;
    throw e;
  }
}

/** As `catching`, for asynchronous work. */
export async function catchingAsync<T, R>(fn: () => Promise<T>): Promise<T | R> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Refused) return e.refusal as R;
    throw e;
  }
}
