// The Worker side of the Workers test runtime: the object a package's test cases run in. A case is given the object's
// state, whose `storage.sql` is the Durable Object's own SQLite, and the Worker's bindings, and asserts with
// `node:assert`.

import { DurableObject } from "cloudflare:workers";

/** The bindings a case is given: `CASES`, the namespace of the objects cases run in, so a case can obtain another
 *  object and call it; and `FILES`, a bucket in memory, one for every case of a file, empty when the file's first case
 *  runs. */
export type CasesEnv = { readonly CASES: DurableObjectNamespace; readonly FILES: R2Bucket };

/** One test case: it runs inside the object and throws, or rejects, to fail. */
export type Case = (state: DurableObjectState, env: CasesEnv) => void | Promise<void>;

/** Takes the cases by name, and what the object does when its alarm fires (nothing, when not given), and returns the
 *  object class a cases module exports as `Cases`. The runtime lets an object set an alarm only when its class has an
 *  alarm handler, so the class always has one. */
export function casesObject(
  cases: Readonly<Record<string, Case>>,
  onAlarm?: Case,
): new (
  state: DurableObjectState,
  env: CasesEnv,
) => DurableObject<CasesEnv> {
  return class Cases extends DurableObject<CasesEnv> {
    /** Returns the names of the cases, in the order given. */
    names(): string[] {
      return Object.keys(cases);
    }

    /** Runs one case by name in this object. */
    async run(name: string): Promise<void> {
      const found = Object.hasOwn(cases, name) ? cases[name] : undefined;
      if (found === undefined) throw new Error(`no case named ${name}`);
      try {
        await found(this.ctx, this.env);
      } catch (error) {
        // An error crosses to Node without its stack, but with what else it holds.
        if (error instanceof Error && Object.isExtensible(error)) Object.assign(error, { thrownAt: error.stack });
        throw error;
      }
    }

    /** Runs when the object's alarm fires. */
    override async alarm(): Promise<void> {
      await onAlarm?.(this.ctx, this.env);
    }
  };
}
