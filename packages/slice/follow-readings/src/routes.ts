// The other public addresses by which a publisher serves the same record.
import { type PublicAddress, readPublicAddress } from "@civicsmith/intake-fetch";
import type * as C from "../contract.ts";

/** A publisher's system as the profiles tell of it: the hosts it is served from, and which addresses there are its own,
 *  by a pattern of their path and query, or all of them. */
type System = {
  readonly hosts: readonly string[];
  readonly path?: { readonly re: string; readonly flags?: string };
};

// canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
export const publisherRoutes: typeof C.publisherRoutes = (view) => (address) => {
  const [, scheme, host, place] = /^(https?:\/\/)([^/?#]+)(.*)$/i.exec(address) ?? [];
  if (scheme === undefined || host === undefined || place === undefined) return [];
  const at = host.toLowerCase();
  const systems = (view().systems ?? []) as unknown as readonly System[];
  const others = systems
    .filter(
      ({ hosts, path }) => hosts.includes(at) && (path === undefined || new RegExp(path.re, path.flags).test(place)),
    )
    .flatMap(({ hosts }) => hosts.filter((other) => other !== at));
  return [...new Set(others)].flatMap((other): readonly PublicAddress[] => {
    const read = readPublicAddress(`${scheme}${other}${place}`);
    return read.ok ? [read.value] : [];
  });
};
