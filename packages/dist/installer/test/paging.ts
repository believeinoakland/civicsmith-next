// The founder's side of the installer, as its tests have it: tabs of one browser, before the program itself and Cloudflare
// as these tests keep it.
import { asksBy } from "../src/page/asks.ts";
import { Flow } from "../src/page/flow.ts";
import type { UpdateNamed } from "../src/page/kept.ts";
import { program } from "../src/program.ts";
import { founder, MORE, makes } from "./putting.ts";
import { released } from "./release.ts";
import { BUILD, browser, there } from "./world.ts";

const images = {
  names: async () => ({ ok: true, value: [] }) as const,
  takeAway: async () => ({ ok: true, value: null }) as const,
  clear: async () => ({ ok: true, value: true }) as const,
};

/** A browser with a page of the installer's open, before an account that is ready: of an installer that holds the release
 *  given, 1.3.0 unless another. */
export function opened(version = "1.3.0") {
  const { cloud, account, ends } = founder();
  const release = released(version, undefined, MORE);
  const parts = { release: async () => release, pages: async () => null, makeImage: makes, images };
  const { fetch: answers } = program(BUILD, cloud.reach, parts);
  const mine = browser();
  const kept = new Map<string, string>();
  const store = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, text: string) => void kept.set(key, text),
    removeItem: (key: string) => void kept.delete(key),
  };
  let isHeld = false;
  /** The lock as a browser has it, for whoever asks only where it is free. */
  const locks = {
    request: async (_: string, __: object, does: (lock: object | null) => Promise<unknown>) => {
      if (isHeld) return does(null);
      isHeld = true;
      return does({}).finally(() => {
        isHeld = false;
      });
    },
  } as unknown as ConstructorParameters<typeof Flow>[0]["locks"];
  const asks = asksBy(async (path, how) => {
    const headers = new Headers(how?.headers);
    headers.set("origin", BUILD.address);
    headers.set("cookie", mine.asks(BUILD.address).headers.get("cookie") ?? "");
    const said = { method: "POST", headers, body: String(how?.body) };
    const response = await answers(new Request(`${BUILD.address}${String(path)}`, said));
    mine.takes(response.headers.getSetCookie());
    return response;
  });
  const left: string[] = [];
  const tab = (does: "install" | "update" = "install", named: UpdateNamed | null = null) =>
    new Flow({
      ...{ does, named },
      ...{ asks, store, locks, toHead: () => {} },
      wait: async (ms) => cloud.passes(ms),
      leaves: (address) => void left.push(address),
    });
  /** The founder allows all of it at Cloudflare, and the page is opened anew as they come back. */
  const allows = async (does: "install" | "update" = "install"): Promise<Flow> => {
    const back = await answers(mine.asks(cloud.allows(there(left.at(-1))), "elsewhere"));
    mine.takes(back.headers.getSetCookie());
    const flow = tab(does);
    await flow.begin(() => {}, null);
    return flow;
  };
  return { cloud, account, mine, kept, left, tab, allows, ends };
}
