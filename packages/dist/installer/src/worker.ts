// The installer as it runs on Cloudflare: what it carries, and the platform's own network, clock and chance. Its build
// writes the module that calls this (`build/built.ts`).
import type { InstallerBuild, InstallerReach } from "../contract.ts";
import { type Packed, unpacked } from "./carried.ts";
import { installer } from "./installer.ts";

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
const REACH: InstallerReach = {
  fetch: (request) => fetch(request),
  now: () => Date.now(),
  random: (bytes) => crypto.getRandomValues(new Uint8Array(bytes)),
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};

/** Takes what a build carries and fixes, and answers the Worker. It is given nothing else: what the platform would tell
 *  it of its bindings isn't passed on, and there are none. */
// canon:6y1stn — The installer holds nothing of any team's; its configuration has an empty list of bindings, and a test asserts it
export function installerWorker(
  release: Packed,
  page: Packed,
  maker: Packed,
  fixed: Pick<InstallerBuild, "client" | "address" | "keys">,
): { readonly fetch: (request: Request) => Promise<Response> } {
  const { fetch } = installer(
    { ...fixed, release: unpacked(release), page: unpacked(page), maker: unpacked(maker) },
    REACH,
  );
  return { fetch: (request) => fetch(request) };
}
