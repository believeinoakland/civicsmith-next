// What the main program and a member's page do with the browser, as far as a test needs it: an oversight that lets all
// go and notes what it was asked, and a page of the member's that shows a sign-in and works it.

import {
  type Browser,
  browserNotices,
  type Leaving,
  type MemberSecret,
  memberSecret,
  type Opening,
  type Oversight,
  type OwnerName,
  type Place,
  type Presenting,
  type Refused,
  type Ruling,
  type SignInAct,
  type SignInResult,
  type SignInShown,
  type SignInTicket,
  type SiteField,
  type SiteName,
  type StillOpen,
  signInView,
  type ViewSocket,
  type Visit,
} from "../contract.ts";
import { idly, sleep, socketPair } from "./rig.ts";

export const OWNER = "member-1" as OwnerName;
export const SITE = "city.records.test" as SiteName;
export const PLACE: Place = { site: SITE, whose: "own" };
export const PRESENTING: Presenting = {
  identification: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15",
  hints: [],
};

const secrets = new Map<string, Promise<MemberSecret>>();
/** A member's secret of a password. It is slow to make, so each is made once. */
export function secretOf(password: string, owner = OWNER): Promise<MemberSecret> {
  const known = secrets.get(`${owner} ${password}`);
  const made = known ?? memberSecret({ password, owner, making: "pbkdf2-sha256-600000" });
  secrets.set(`${owner} ${password}`, made);
  return made;
}

export type Watched = Oversight & {
  readonly asked: Leaving[];
  readonly heard: (readonly [string, number, string | null])[];
};

/** An oversight that lets all go but what `rules` says otherwise of. */
export function overseen(rules: (leaving: Leaving) => Ruling | Promise<Ruling> | undefined = () => undefined): Watched {
  const [asked, heard] = [[] as Leaving[], [] as (readonly [string, number, string | null])[]];
  return {
    asked,
    heard,
    rule: async (leaving) => {
      asked.push(leaving);
      return (await rules(leaving)) ?? { go: true, to: null };
    },
    answered: (...told) => void heard.push(told),
  };
}

const COMMON = {
  as: null,
  presenting: PRESENTING,
  headers: [],
  mostBytes: 10_000_000,
  answerWithinMs: 10_000,
} as const;
export const documentAt = (address: string, more: Partial<Visit> = {}): Visit =>
  ({ ...COMMON, what: "document", address, ...more }) as Visit;
export const pageAt = (address: string, more: Partial<Extract<Visit, { what: "rendered" }>> = {}) => ({
  ...COMMON,
  what: "rendered" as const,
  address,
  locale: null,
  window: null,
  loads: { count: 100, eachBytes: 1_000_000, allBytes: 10_000_000 },
  take: async () => {},
  ...more,
});

export const textIn = async (body: ReadableStream<Uint8Array> | null): Promise<string> =>
  body === null ? "" : new Response(body).text();

/** The text of a page rendered or a document fetched; its code where it was refused. */
export async function visited(browser: Browser, visit: Visit, oversight: Oversight = overseen()): Promise<string> {
  const got = await browser.visit(visit, oversight);
  if (!got.ok) return got.code;
  return got.what === "rendered" ? new TextDecoder().decode(got.document ?? new Uint8Array()) : textIn(got.body);
}

export type PageShown = Extract<SignInShown, { readonly shows: "page" }>;

/** A page of the member's, joined to a sign-in through the main program. */
export class MemberPage {
  readonly shown: SignInShown[] = [];
  /** How each joining ended, as the main program was told. */
  readonly ended: (SignInResult | Refused<StillOpen>)[] = [];
  readonly act: (act: SignInAct) => void;
  /** What the main program saw pass. */
  readonly passed: Uint8Array[] = [];
  /** Whether the way to the main program is there. */
  reachable = true;
  #seen = 0;
  #drop: () => void = () => {};

  constructor(browser: Browser, ticket: SignInTicket, oversight: Oversight) {
    const connect = (): ViewSocket => {
      const [page, door] = socketPair();
      page.accept();
      const join = async (): Promise<void> => {
        const request = new Request("https://team.example/sign-in", { headers: { upgrade: "websocket" } });
        const joined = this.reachable ? await browser.joinSignIn(request, ticket, oversight) : null;
        if (joined === null || !joined.ok) {
          door.accept();
          return door.close();
        }
        void joined.ended.then((end) => this.ended.push(end));
        const { webSocket } = joined.response as unknown as { readonly webSocket: ReturnType<typeof socketPair>[0] };
        for (const [from, to] of [
          [webSocket, door],
          [door, webSocket],
        ] as const) {
          from.addEventListener("message", ({ data }) => {
            const bytes = new Uint8Array(data as ArrayBuffer);
            this.passed.push(bytes);
            try {
              to.send(bytes);
            } catch {}
          });
          from.addEventListener("close", () => to.close());
          from.accept();
        }
        this.#drop = () => door.close();
        page.tell("open");
      };
      void join();
      return page;
    };
    const view = signInView({
      connect,
      wait: idly,
      randomness: { fill: (bytes) => void crypto.getRandomValues(bytes as Uint8Array<ArrayBuffer>) },
    });
    this.act = view.act;
    void (async () => {
      for await (const shown of view.shown) this.shown.push(shown);
    })();
  }

  /** Ends the connection, as a network does. */
  drop(): void {
    this.#drop();
  }

  /** Waits for something to be shown after all that was waited for before. */
  async see<S extends SignInShown>(is: (shown: SignInShown) => shown is S): Promise<S>;
  async see(is: (shown: SignInShown) => boolean): Promise<SignInShown>;
  async see(is: (shown: SignInShown) => boolean): Promise<SignInShown> {
    for (;;) {
      for (; this.#seen < this.shown.length; this.#seen++) {
        const shown = this.shown[this.#seen];
        if (shown === undefined || !is(shown)) continue;
        this.#seen++;
        return shown;
      }
      await sleep(10);
    }
  }

  page(is: (page: PageShown) => boolean = () => true): Promise<PageShown> {
    return this.see((shown): shown is PageShown => shown.shows === "page" && is(shown));
  }

  async over(): Promise<SignInResult> {
    const { result } = await this.see((s): s is Extract<SignInShown, { shows: "over" }> => s.shows === "over");
    return result;
  }
}

export const fieldOf = (page: PageShown, kind: SiteField["kind"], label?: string): string => {
  const found = page.fields.find((field) => field.kind === kind && (label === undefined || field.label === label));
  if (found === undefined) throw new Error(`the page shows no ${kind} ${label ?? ""}`);
  return found.field;
};

/** Begins a sign-in and joins a page to it. */
export async function begun(
  browser: Browser,
  more: {
    readonly page?: string | null;
    readonly place?: Place;
    readonly owner?: OwnerName;
    readonly password?: string;
    readonly presenting?: Presenting;
    readonly oversight?: Oversight;
  } = {},
): Promise<{ readonly member: MemberPage; readonly ticket: SignInTicket }> {
  const owner = more.owner ?? OWNER;
  const began = await browser.beginSignIn({
    ...(more.place ?? PLACE),
    owner,
    secret: await secretOf(more.password ?? "old password", owner),
    page: more.page === undefined ? `https://${SITE}/login` : more.page,
    presenting: more.presenting ?? PRESENTING,
    window: { width: 390, height: 700 },
    told: browserNotices,
  });
  if (!began.ok) throw new Error(`no sign-in was begun: ${began.code}`);
  return { member: new MemberPage(browser, began.ticket, more.oversight ?? overseen()), ticket: began.ticket };
}

/** Signs a member in on the form that `cityForm` serves, and says so. */
export async function signedIn(
  browser: Browser,
  more: Parameters<typeof begun>[1] & { readonly save?: boolean } = {},
): Promise<SignInResult> {
  const { member } = await begun(browser, more);
  const form = await member.page(({ title }) => title === "Sign in");
  member.act({ act: "fill", field: fieldOf(form, "name"), text: "ann@example.org" });
  member.act({ act: "fill", field: fieldOf(form, "password"), text: "correct horse" });
  member.act({ act: "press", field: fieldOf(form, "button", "Continue") });
  await member.page(({ title }) => title === "Home");
  member.act({ act: "done", savePassword: more.save === true });
  return member.over();
}

export async function openingOf(browser: Browser, password = "old password", place = PLACE): Promise<Opening> {
  const opened = await browser.open({ ...place, owner: OWNER, secret: await secretOf(password) });
  if (!opened.ok) throw new Error(`nothing was opened: ${opened.code}`);
  return opened.opening;
}
