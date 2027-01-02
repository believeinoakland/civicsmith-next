// What a member answered of a removal for good, whether it tells who a source is, held for the length of their request: the
// act that removes isn't told it, and `kernel/store` asks for it here as it locks a copy.
import { AsyncLocalStorage } from "node:async_hooks";
import type { RemovalSaid } from "@civicsmith/kernel-store";

// Each request has its own, whatever else goes on while it waits. An alarm runs in none.
const SAID = new AsyncLocalStorage<RemovalSaid>();

/** Does the work of one request with what it says. Only a plain "no" says that what goes doesn't tell who a source is. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const withAnswer = <T>(tellsSource: unknown, work: () => T): T =>
  SAID.run(Object.freeze({ mayTell: tellsSource !== "no" }), work);

/** What the request under way says, one object for each; `null` in none. */
export const removalSaid = (): RemovalSaid | null => SAID.getStore() ?? null;
