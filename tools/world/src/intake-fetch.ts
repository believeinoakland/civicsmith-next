import assert from "node:assert/strict";
import {
  FETCH_PACKAGE,
  registerMandateReader,
  registerUnattendedGate,
  requestArchiveSave,
  startFetch,
} from "@civicsmith/intake-fetch";
import { sha256 } from "@civicsmith/kernel-grammar";
import { registerActReader } from "@civicsmith/kernel-provenance";
import { provenanceOf } from "./kernel-provenance.ts";
import { at, starter, value, type Who, type World } from "./world.ts";

/** What an address answers; `copy` is where a public archive says that the copy it was asked for stands. */
export type Page = { readonly type: string; readonly body: Uint8Array; readonly copy?: string };
const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;

const started = starter("intake-fetch", (w) => {
  const own = w.holds(FETCH_PACKAGE);
  const provenance = provenanceOf(w);
  const pages = new Map<string, Page>();
  const browser = {
    send: async ({ address }: { readonly address: string }) => {
      const page = pages.get(address);
      if (page === undefined) return { ok: false, code: "unreachable" };
      const headers = [{ name: "content-type", value: page.type }];
      if (page.copy !== undefined) headers.push({ name: "content-location", value: page.copy });
      return { ok: true, status: 200, headers, body: new Response(page.body).body, at: at(w.clock.now()) };
    },
  };
  const fetching = value(
    startFetch({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      provenance,
      contribute: w.authority.contribute,
      activeMember: w.authority.activeMember,
      memberContributes: w.authority.memberContributes,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser: new Proxy(browser, { get: (target, name) => Reflect.get(target, name) ?? unreachable }) as never,
      signingKey: undefined,
      settings: { appetitePerMinute: 60 },
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  for (const kind of ["sweep", "follow", "run"] as const) {
    value(registerMandateReader(fetching, kind, () => null));
    value(registerActReader(provenance, kind, () => true));
  }
  value(registerUnattendedGate(fetching, () => true));
  return { fetching, pages };
});
export const fetchingOf = (w: World) => started(w).fetching;
/** What each address answers the team's browser now; one that isn't here can't be reached. Nothing reaches a network. */
export const pagesOf = (w: World): Map<string, Page> => started(w).pages;

const ARCHIVE = "https://web.archive.org";
/** Has a member ask the public archive for a copy of a page captured from that address, and answers where it stands. */
export async function archived(w: World, address: string, bytes: Uint8Array, who: Who = "ann"): Promise<string> {
  const made = at(w.clock.now()).replace(/\D/g, "").slice(0, 14);
  const page = { type: "text/html", body: new Uint8Array(), copy: `/web/${made}/${address}` };
  pagesOf(w).set(`${ARCHIVE}/save/${address}`, page);
  const asked = await w.done(who, requestArchiveSave, { capture: sha256(bytes) });
  return asked.outcome === "held" ? asked.copy : assert.fail(`no copy is held: ${JSON.stringify(asked)}`);
}
