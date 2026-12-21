// The Worker side of the Workers test runtime: the object a package's test cases run in. A case is given the object's
// state, whose `storage.sql` is the Durable Object's own SQLite, and asserts with `node:assert`.

import { DurableObject } from "cloudflare:workers";

/** One test case: it runs inside the object and throws, or rejects, to fail. */
export type Case = (state: DurableObjectState) => void | Promise<void>;

/** Takes the cases by name and returns the object class a cases module exports as `Cases`. */
export function casesObject(
  cases: Readonly<Record<string, Case>>,
): new (
  state: DurableObjectState,
  env: unknown,
) => DurableObject<unknown> {
  return class Cases extends DurableObject<unknown> {
    /** Returns the names of the cases, in the order given. */
    names(): string[] {
      return Object.keys(cases);
    }

    /** Runs one case by name in this object. */
    async run(name: string): Promise<void> {
      const found = Object.hasOwn(cases, name) ? cases[name] : undefined;
      if (found === undefined) throw new Error(`no case named ${name}`);
      await found(this.ctx);
    }
  };
}
