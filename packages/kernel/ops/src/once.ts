// What a call has worked out, found again in that call until something is written.
import type { CallContext, PackageOps } from "../contract.ts";
import { freeze } from "./kept.ts";
import { Hold } from "./kernel.ts";

// canon:jc5qp7 — What a call has worked out is kept for that call, and worked out anew only after a write
export function onceInCall<T>(pkg: PackageOps, within: CallContext | null, key: string, work: () => T): T {
  const { kernel, name } = Hold.of(pkg);
  // Nothing is kept under the scheduler's class, so it isn't asked whether this kernel made the context: a package that reads
  // the record by what all of a project see gives a copy of the scheduler's own with that sight.
  const call = within === null || within.class === "scheduler" ? null : kernel.callOf(within);
  const count = kernel.writeCount;
  const at = count === null ? null : count();
  // A package's name holds no space, so no two packages' keys meet.
  const own = `${name} ${key}`;
  const keeping = call === null || at === null || call.isOver ? null : call;
  if (keeping !== null && at !== null) {
    keeping.asOf(at);
    if (keeping.has(own)) return keeping.get(own) as T;
  }
  const answer = work();
  if (count !== null && count() !== at) throw new TypeError("ops: what is worked out once in a call writes nothing");
  if (keeping === null) freeze(answer);
  else keeping.keep(own, answer);
  return answer;
}
