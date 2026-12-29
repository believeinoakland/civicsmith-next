import {
  FETCH_PACKAGE,
  type MandateReader,
  registerMandateReader,
  registerUnattendedGate,
  startFetch,
} from "@civicsmith/intake-fetch";
import { registerActReader } from "@civicsmith/kernel-provenance";
import { provenanceOf } from "./kernel-provenance.ts";
import { at, packageName, starter, value, type World } from "./world.ts";

export type Page = { readonly type: string; readonly body: Uint8Array };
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
      return { ok: true, status: 200, headers, body: new Response(page.body).body, at: at(w.clock.now()) };
    },
  };
  const ownBrowser = new Proxy(browser, {
    get: (target, name) => Reflect.get(target, name) ?? unreachable,
  }) as never;
  const fetching = value(
    startFetch({
      store: own.store,
      ops: own.ops,
      contribute: w.authority.contribute,
      activeMember: w.authority.activeMember,
      memberContributes: w.authority.memberContributes,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser: ownBrowser,
      settings: { appetitePerMinute: 60 },
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  const mandates = new Map<string, MandateReader>();
  // Each kind that a package of its own answers for, where the test starts that one.
  const answering = { sweep: "slice-sweeps", follow: "slice-follow-readings", run: null } as const;
  for (const kind of ["sweep", "follow", "run"] as const) {
    const its = answering[kind];
    if (its !== null && w.forgetters.includes(packageName(its))) continue;
    value(registerMandateReader(fetching, kind, (ctx, act) => mandates.get(kind)?.(ctx, act) ?? null));
    value(registerActReader(provenance, kind, () => true));
  }
  if (!w.standsBehind) value(registerUnattendedGate(fetching, () => true));
  return { fetching, pages, ownBrowser, mandates };
});
export const fetchingOf = (w: World) => started(w).fetching;
/** The team's own browser, which fetch asks through. */
export const browserOf = (w: World) => started(w).ownBrowser;
/** What each address answers the team's browser now; one that isn't here can't be reached. Nothing reaches a network. */
export const pagesOf = (w: World): Map<string, Page> => started(w).pages;
/** What the acts of each kind direct (`sweep`, `follow`, `run`), as the package that keeps them would answer: nothing,
 *  until a test sets a reader here. */
export const mandatesOf = (w: World): Map<string, MandateReader> => started(w).mandates;
