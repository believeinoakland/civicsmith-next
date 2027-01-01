import { until as soon } from "../test/copy.ts";

/** Asks again until what is waited for is there, for five minutes: a whole seed's papers are read one after another, and
 *  other copies may be at work beside it. */
export async function until<T>(what: string, ask: () => Promise<T | null>): Promise<T> {
  const by = Date.now() + 5 * 60_000;
  for (;;)
    try {
      return await soon(what, ask);
    } catch (late) {
      if (Date.now() > by || !(late instanceof Error) || !late.message.startsWith(what)) throw late;
    }
}
