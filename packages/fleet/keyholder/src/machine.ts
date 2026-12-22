// The container of a sign-in's object, cut down to what running a provider's program takes. This is the one place that
// reads the platform's container, which `build/release.mts` holds every release to.

import type { Machine } from "@civicsmith/fleet-provider-programs";

/** Takes an object's state and returns its container without what would let its owner reach a file there: running a
 *  command in it, copying its disk, starting it from a copy or by another command; `undefined` where the object has none.
 *  What is not named here cannot be reached through what is returned. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export function machineOf({ container: its }: { readonly container?: Container }): Machine | undefined {
  if (its === undefined) return undefined;
  return {
    get running() {
      return its.running;
    },
    get images() {
      return its.images;
    },
    start: ({ image, env, instance }) => its.start({ image, enableInternet: false, env: { ...env }, instance }),
    monitor: () => its.monitor(),
    destroy: () => its.destroy(),
    getTcpPort(port) {
      const at = its.getTcpPort(port);
      return { fetch: (url, init) => at.fetch(url, init) };
    },
    interceptOutboundHttp: (host, door) => its.interceptOutboundHttp(host, door as Fetcher),
    interceptOutboundHttps: (host, door) => its.interceptOutboundHttps(host, door as Fetcher),
    setInactivityTimeout: (ms) => its.setInactivityTimeout(ms),
  };
}
