// The key of one test of an AI, in an object of its own: awaited, held sealed while the test runs, and destroyed with it.
// It is bound, before it is given, to the one address the test's calls go to.

import type { Refused, TestCredential, TestName } from "../contract.ts";
import type { TestKeyObject } from "./deps.ts";
import { LAPSE_MS, TEST_LONGEST_MS, TEST_SILENT_MS } from "./limits.ts";
import { digestOf, type Sealer } from "./seal.ts";
import { isToken } from "./sign-in.ts";

type Bound = { readonly address: string; readonly credential: TestCredential };
type Awaited = Bound & { readonly ticket: string; readonly lapsesAt: number };
/** `heard` is when the tester last called or said that the test goes on; `over` when the key goes whatever it says. */
type Held = Bound & { readonly sealed: string; readonly heard: number; readonly over: number };
type Kept = { readonly awaited: Awaited } | { readonly held: Held };

const KEPT = "test-key";
/** How old the tester's last word is before a newer one is written down. */
const HEARD_EVERY_MS = 60_000;

/** The ends of names that a network keeps for itself (RFC 6762, 6761, 8375, and the one ICANN set aside in 2024). */
const PRIVATE = /(^|\.)(localhost|local|internal|home\.arpa)$/;

/** Takes an address and returns it as it is called, or `null` where a key may not be bound to it. A name that leads to a
 *  private address is not told here, since where it leads may change between a look and the call: the platform refuses
 *  the connection itself, at each request.
 *  https://developers.cloudflare.com/workers/runtime-apis/fetch/#outbound-fetch-ip-protections */
export function publicAddress(given: string): string | null {
  const url = URL.parse(given);
  if (url === null) return null;
  const { protocol, hostname, username, password, hash } = url;
  // An address by number, however written, has come out of the parser with digits at its end.
  const isName = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*$/.test(hostname) && hostname.length <= 253;
  const isOpen = isName && !PRIVATE.test(hostname);
  return protocol === "https:" && isOpen && username === "" && password === "" && hash === "" ? url.href : null;
}

const refused = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });
const dueAt = (kept: Kept): number =>
  "awaited" in kept ? kept.awaited.lapsesAt : Math.min(kept.held.heard + TEST_SILENT_MS, kept.held.over);

/** Takes the object's own storage, and returns the key kept there, with what its alarm does. */
export function testKeyOver(
  storage: DurableObjectStorage,
  { sealer, now }: { readonly sealer: Sealer; readonly now: () => number },
): TestKeyObject & { alarm(): Promise<void> } {
  const end = async (): Promise<void> => {
    await Promise.all([storage.deleteAll(), storage.deleteAlarm()]);
  };
  const keep = async (kept: Kept): Promise<void> => {
    await Promise.all([storage.put<Kept>(KEPT, kept), storage.setAlarm(dueAt(kept))]);
  };
  /** What is kept, but where its time is up, which the alarm may be late to see. */
  const standing = async (): Promise<Kept | null> => {
    const kept = await storage.get<Kept>(KEPT);
    if (kept === undefined) return null;
    if (dueAt(kept) > now()) return kept;
    await end();
    return null;
  };
  const heard = async (held: Held): Promise<void> => {
    if (now() - held.heard >= HEARD_EVERY_MS) await keep({ held: { ...held, heard: now() } });
  };

  return {
    async begin(test, address, credential) {
      const ticket = await sealer.slip("test", { test });
      const digest = await digestOf(ticket);
      const kept = await standing();
      if (kept !== null && "held" in kept) return refused("test-taken");
      const lapsesAt = now() + LAPSE_MS;
      await keep({ awaited: { address, credential, ticket: digest, lapsesAt } });
      return { ok: true, ticket, lapsesAt: new Date(lapsesAt).toISOString() };
    },

    async give(test: TestName, ticket, key) {
      const digest = await digestOf(ticket);
      const isKey = isToken(key);
      const sealed = isKey ? await sealer.seal(test, "test-key", key) : "";
      // From this read to what is kept nothing but storage is waited for, so no second use of the ticket comes between.
      const kept = await storage.get<Kept>(KEPT);
      if (kept === undefined || !("awaited" in kept) || kept.awaited.ticket !== digest)
        return refused("ticket-unknown");
      const { address, credential, lapsesAt } = kept.awaited;
      if (lapsesAt <= now()) return refused("ticket-lapsed");
      if (!isKey) return refused("token-malformed");
      await keep({ held: { address, credential, sealed, heard: now(), over: now() + TEST_LONGEST_MS } });
      return { ok: true };
    },

    async lend(method, address) {
      const kept = await standing();
      if (kept === null) return refused("key-absent");
      const bound = "held" in kept ? kept.held : kept.awaited;
      if (method !== "POST" || address !== bound.address) return refused("address-refused");
      if (!("held" in kept)) return refused("key-awaited");
      await heard(kept.held);
      return { ok: true, sealed: kept.held.sealed, credential: kept.held.credential };
    },

    async goesOn() {
      const kept = await standing();
      if (kept === null) return refused("key-absent");
      if (!("held" in kept)) return { ok: true, key: "awaited" };
      await heard(kept.held);
      return { ok: true, key: "held" };
    },

    end,

    // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
    async alarm() {
      const kept = await standing();
      if (kept !== null) await storage.setAlarm(dueAt(kept));
    },
  };
}
