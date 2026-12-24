// What sources answer, for the cases that ask them: a plain answer, an act of another package's that directs a fetch, and
// a member's sign-in at a source.
import type { PlainAnswer, PlainRequest } from "@civicsmith/fleet-browser";
import { browserNotices } from "@civicsmith/fleet-browser";
import { beginSourceSignIn, browserOwner, joinSourceSignIn, type Mandate } from "@civicsmith/intake-fetch";
import { registerAuthority } from "@civicsmith/slice-looks";
import { actor, at, id, MINUTE, TIPS, value, type World } from "@civicsmith/world";
import { looksOf } from "@civicsmith/world/slice-looks";
import type { StandingOrder } from "../../contract.ts";
import { outsideOf } from "./world.ts";

const ann = actor("ann");
/** A member's secret by its shape: the way it was made, and 32 bytes. */
export const SECRET = `pbkdf2-sha256-600000.Zm9yIGEgdGVzdCBhbG9uZSwgb2YgMzIgYnl0ZXMuLi4` as never;

export type Said = {
  readonly status?: number;
  readonly type?: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly body?: string | Uint8Array | ReadableStream<Uint8Array>;
};
export const answerOf = (
  w: World,
  { status = 200, type = "text/plain", headers = {}, body = "" }: Said,
): PlainAnswer => ({
  ok: true,
  status,
  headers: Object.entries({ "content-type": type, ...headers }).map(([name, given]) => ({ name, value: given })),
  body: body instanceof ReadableStream ? body : new Response(body).body,
  at: at(w.clock.now()),
});
/** Has an address answer so from now on, each time anew. */
export const serves = (w: World, address: string, said: Said | ((request: PlainRequest) => Said)) =>
  outsideOf(w).sources.set(address, (request) => answerOf(w, typeof said === "function" ? said(request) : said));

/** An act of a sweep's that stands until it is told not to. */
export function sweep(w: World, over: Partial<StandingOrder> = {}) {
  const act = id("SWP-2026-1");
  const stands: { mandate: Mandate | null } = {
    mandate: { member: ann, covers: () => true, finishes: false, directsLogin: () => false },
  };
  outsideOf(w).mandates.set("sweep", (_ctx, asked) => (asked === act ? stands.mandate : null));
  value(registerAuthority(looksOf(w), "sweep", () => true));
  const order = (address: string): StandingOrder => ({
    address,
    directedBy: { directed: "act", kind: "sweep", act },
    look: { kind: "sweep", act },
    page: "as_served",
    weighing: null,
    purpose: { question: null, project: TIPS },
    archiveSave: "team_setting",
    formats: null,
    archives: "not_yet",
    ...over,
  });
  return { act, stands, order };
}

/** Signs Ann in at a source, as its page and hers do it together. */
export async function signsIn(w: World) {
  const place = { site: "records.example.gov", whose: "own" } as const;
  const { visits, fetching } = outsideOf(w);
  const later = at(w.clock.now() + 15 * MINUTE);
  const now = at(w.clock.now());
  const presents = { identification: "a browser", hints: [] };
  const remembered = { ...place, way: "page", since: now, used: now, asksAgain: false, saved: false, presents };
  Object.assign(visits, {
    beginSignIn: async () => ({ ok: true, ticket: "a-ticket", until: later }),
    joinSignIn: async () => ({ ok: true, response: new Response(), ended: Promise.resolve({ ok: true, remembered }) }),
    open: async () => ({ ok: true, opening: "an-opening", until: at(w.clock.now() + 15 * MINUTE) }),
    close: async () => ({ ok: true }),
    remembered: async () => ({ ok: true, places: [remembered] }),
  });
  value(browserOwner(fetching, await w.as("ann")));
  const { ticket } = await w.done("ann", beginSourceSignIn, {
    ...place,
    page: "https://records.example.gov/signin",
    window: { width: 1000, height: 800 },
    told: browserNotices,
    charge: null,
    secret: SECRET,
  });
  const page = new Request("https://team.example.org/join");
  const { ended } = value(await joinSourceSignIn(fetching, await w.as("ann"), page, ticket));
  await ended;
  return place;
}
