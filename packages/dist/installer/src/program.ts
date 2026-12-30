// The program: which address answers what, and that nothing is done for a request that isn't the installer's own page's.
import type { InstallerBuild, InstallerReach, Offered, Plan, RequestCode, Told } from "../contract.ts";
import { look } from "./account.ts";
import { check, nameAddress } from "./check/check.ts";
import { handedBy, imagesOf, type Release } from "./check/there.ts";
import type { Permission } from "./cloudflare/call.ts";
import { brought, cleared, kept } from "./cookies.ts";
import { readAddressName, readBegun, readPlan, readRemoval, readRemovalAgreed } from "./form.ts";
import { holderOf } from "./lock.ts";
import { offersOf } from "./offers.ts";
import { INSTALLER_PATHS } from "./paths.ts";
import { begin, end, held, returned } from "./permission.ts";
import { jsonIn } from "./read.ts";
import { type ImagesKept, removalOf, remove } from "./remove.ts";
import { carryOn } from "./work/carry.ts";
import type { ImageMaker } from "./work/work.ts";

/** What the program is put together from beside its build: the release it holds, `null` for one that it won't install;
 *  its pages, `null` for an address that has none; and the images it makes in an account. */
export type Parts = {
  readonly release: () => Promise<Release | null>;
  readonly pages: (request: Request) => Promise<Response | null>;
  readonly makeImage: ImageMaker;
  readonly images: ImagesKept;
};

type Answer = { readonly told: Told<unknown>; readonly cookies?: readonly (string | null)[] };
/** One request of the page's: what it sent, and by whose leave. */
type Asked = {
  readonly request: Request;
  readonly sent: unknown;
  readonly permission: Permission;
  readonly release: Release;
};

/** The most characters of a request: a plan names no more than the profiles and the AI providers' programs there are. */
const SENT_MOST = 20_000;

const refused = (code: RequestCode): Answer => ({ told: { ok: false, code } });
const MALFORMED = refused("request_malformed");

const STATUS: Readonly<Record<RequestCode, number>> = {
  request_malformed: 400,
  permission_needed: 401,
  origin_refused: 403,
  release_refused: 503,
};
const isRequestCode = (code: string): code is RequestCode => Object.hasOwn(STATUS, code);

/** No answer is kept anywhere, and none tells another site which address it was asked from. */
const HEADERS = {
  "cache-control": "no-store",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
};

function answered({ told, cookies = [] }: Answer): Response {
  // Some codes are the work's too, and then the answer is of the work.
  const status = told.ok || "step" in told || !isRequestCode(told.code) ? 200 : STATUS[told.code];
  return withCookies(Response.json(told, { status, headers: HEADERS }), cookies);
}
function withCookies(response: Response, cookies: readonly (string | null)[]): Response {
  for (const cookie of cookies) if (cookie !== null) response.headers.append("set-cookie", cookie);
  return response;
}

/** Where Cloudflare says that a request came from. */
const fromOf = (request: Request): unknown => ("cf" in request ? request.cf : null);

/** What a request sent, or `undefined` where that is no JSON, or too much. */
async function sentBy(request: Request): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/json") return undefined;
  if (Number(request.headers.get("content-length") ?? 0) > SENT_MOST) return undefined;
  const text = await request.text().catch(() => "");
  return text.length > SENT_MOST ? undefined : jsonIn(text);
}

/** Takes what the build fixes, what the program reaches and what it is put together from. */
// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
// canon:c08514 — No credential travels in a URL
export function program(
  build: Pick<InstallerBuild, "client" | "address">,
  reach: InstallerReach,
  parts: Parts,
): { readonly fetch: (request: Request) => Promise<Response> } {
  const { makeImage, images } = parts;

  const offered = (request: Request, release: Release): Answer => {
    const value: Offered = { release: release.version, offers: offersOf(imagesOf(release), fromOf(request)) };
    return { told: { ok: true, value } };
  };

  const looks = async ({ request, permission, release }: Asked): Promise<Answer> => {
    const held = { version: release.version, images: imagesOf(release) };
    return { told: await look(permission, reach, held, fromOf(request)) };
  };

  const checks = async ({ request, sent, permission, release }: Asked): Promise<Answer> => {
    const plan = readPlan(sent);
    if (plan === null) return MALFORMED;
    const credential = brought(request, "work");
    const holder = credential === null ? null : await holderOf(credential);
    return { told: await check(permission, reach, release, plan, holder) };
  };

  const names = async ({ sent, permission }: Asked): Promise<Answer> => {
    const name = readAddressName(sent);
    return name === null ? MALFORMED : { told: await nameAddress(permission, reach, name) };
  };

  const carries = async ({ request, sent, permission, release }: Asked): Promise<Answer> => {
    const plan: Plan | null = readPlan(sent);
    if (plan === null) return MALFORMED;
    const by = { permission, reach, release, makeImage };
    const { told, drawn } = await carryOn(by, plan, brought(request, "work"));
    if (!told.ok || !("finished" in told.value))
      return { told, cookies: [drawn === null ? null : kept("work", drawn)] };
    // The work is over. What it was given is given back, and where Cloudflare doesn't take it, it ends by itself.
    await permission.giveBack(reach, build.client, true);
    return { told, cookies: [cleared("permission"), cleared("work")] };
  };

  const removals = async ({ sent, permission, release }: Asked): Promise<Answer> => {
    const of = readRemoval(sent);
    return of === null ? MALFORMED : { told: await removalOf({ permission, reach, release, images }, of) };
  };

  const removes = async ({ request, sent, permission, release }: Asked): Promise<Answer> => {
    const agreed = readRemovalAgreed(sent);
    if (agreed === null) return MALFORMED;
    const by = { permission, reach, release, images };
    const { told, drawn } = await remove(by, agreed, brought(request, "work"));
    return { told, cookies: [drawn === null ? null : kept("work", drawn)] };
  };

  /** What is done by the permission, each at its address. */
  const byPermission: Readonly<Record<string, (asked: Asked) => Promise<Answer>>> = {
    [INSTALLER_PATHS.look]: looks,
    [INSTALLER_PATHS.check]: checks,
    [INSTALLER_PATHS.nameAddress]: names,
    [INSTALLER_PATHS.carryOn]: carries,
    [INSTALLER_PATHS.removal]: removals,
    [INSTALLER_PATHS.remove]: removes,
  };

  /** Answers a request of the page's own. */
  async function asked(path: string, request: Request): Promise<Answer> {
    if (path === INSTALLER_PATHS.end) {
      const { value, cookies } = await end(build, reach, request);
      return { told: { ok: true, value }, cookies };
    }
    // A release that names no credential to ask a copy by could never be confirmed, so it isn't one to begin with.
    const release = await parts.release();
    if (release === null || handedBy(release) === null) return refused("release_refused");
    if (path === INSTALLER_PATHS.offers) return offered(request, release);
    const sent = await sentBy(request);
    if (path === INSTALLER_PATHS.begin) {
      const what = readBegun(sent);
      if (what === null) return MALFORMED;
      const { address, cookies } = await begin(build, reach, request, what);
      return { told: { ok: true, value: address }, cookies };
    }
    const permission = held(request);
    if (permission === null) return refused("permission_needed");
    return (await byPermission[path]?.({ request, sent, permission, release })) ?? MALFORMED;
  }

  const isAsked = (path: string): boolean =>
    [INSTALLER_PATHS.offers, INSTALLER_PATHS.begin, INSTALLER_PATHS.end].some((one) => one === path) ||
    Object.hasOwn(byPermission, path);

  return {
    fetch: async (request) => {
      const { pathname: path } = new URL(request.url);
      if (isAsked(path)) {
        if (request.method !== "POST")
          return new Response(null, { status: 405, headers: { ...HEADERS, allow: "POST" } });
        // A browser says itself which site a request comes from, and no page can have it say another. So neither another
        // site nor a page of the team's own can have anything done here in the founder's name.
        if (request.headers.get("origin") !== build.address) return answered(refused("origin_refused"));
        return answered(await asked(path, request));
      }
      const isCallback = path === INSTALLER_PATHS.callback;
      if (request.method !== "GET" && (request.method !== "HEAD" || isCallback))
        return new Response(null, { status: 405, headers: { ...HEADERS, allow: isCallback ? "GET" : "GET, HEAD" } });
      if (isCallback) {
        const { to, cookies } = await returned(build, reach, request);
        const headers = { ...HEADERS, location: `${build.address}${to}` };
        return withCookies(new Response(null, { status: 303, headers }), cookies);
      }
      return (await parts.pages(request)) ?? new Response(null, { status: 404, headers: HEADERS });
    },
  };
}
