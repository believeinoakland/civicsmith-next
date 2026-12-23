// What stands around each side: a clock that a test moves, a page that answers as the three functions do, a team's
// window, the device's storage; and the two sides joined as two windows are.
import { readPublicAddress } from "@civicsmith/intake-fetch";
import type { Instant } from "@civicsmith/kernel-grammar";
import {
  type ClosedToTools,
  lookAtPage,
  type Offered,
  type PageGone,
  type PageSays,
  type PageSeen,
  PIECE_BYTES,
  pieceOfPage,
  type Receiving,
  type ReceivingHost,
  type ReceivingView,
  receiveCopy,
  startTool,
  type TeamKept,
  type TeamOrigin,
  type Tool,
  type ToolHost,
  type ToolSays,
  type ToolVersion,
  type ToolView,
  takePage,
} from "../contract.ts";

export const TOOL = "chrome-extension://abcdefghijklmnop";
export const TEAM = "https://team.example" as TeamOrigin;
export const SOURCE = "https://records.example.org/reports/2026?q=1";
const NOW = Date.parse("2026-12-23T10:00:00.000Z");
export const AT = "2026-12-23T10:00:00.000Z" as Instant;

export const OFFERED: Offered = {
  address: SOURCE,
  title: "A report",
  name: "A report.html",
  mediaType: "text/html",
  copy: "as_shown",
  bytes: 10,
  takenAt: AT,
  left: [{ what: "hidden", count: 2 }],
  browser: "chrome",
  tool: "1.0" as ToolVersion,
};

/** Lets everything that waits on nothing but promises come to its end. */
export const settle = async (): Promise<void> => {
  for (let turn = 0; turn < 3; turn++) await new Promise((resolve) => setImmediate(resolve));
};

/** A clock that stands still until a test moves it. */
export class Hours {
  now = NOW;
  readonly #waits = new Set<{ readonly at: number; readonly then: () => void }>();
  readonly after = (milliseconds: number, then: () => void): (() => void) => {
    const one = { at: this.now + milliseconds, then };
    this.#waits.add(one);
    return () => void this.#waits.delete(one);
  };
  get waiting(): number {
    return this.#waits.size;
  }
  async pass(milliseconds: number): Promise<void> {
    const until = this.now + milliseconds;
    for (;;) {
      const [next] = [...this.#waits].filter(({ at }) => at <= until).sort((a, b) => a.at - b.at);
      if (next === undefined) break;
      this.now = next.at;
      this.#waits.delete(next);
      next.then();
      await settle();
    }
    this.now = until;
  }
}

/** The page the tool is pressed on. */
export class Page {
  seen: PageSeen = { address: SOURCE, title: "A report", mediaType: "text/html", file: false, teamName: null };
  bytes: Uint8Array = Uint8Array.from({ length: 10 }, (_, at) => at);
  left: Offered["left"] = OFFERED.left;
  /** What making the copy answers in place of one, and what it waits for. */
  taking: unknown = undefined;
  ready: Promise<unknown> = Promise.resolve();
  /** What the browser says in place of running anything. */
  closed: ClosedToTools | PageGone | null = null;
  /** It answers nothing at all, as a page that stands still. */
  still = false;
  held = false;
  readonly orders: Parameters<typeof takePage>[0][] = [];

  readonly run: ToolHost["inPage"] = async (run, given) => {
    if (this.still) return new Promise(() => {});
    if (this.closed !== null) return { ok: false, code: this.closed };
    const what = run as unknown;
    const [first, second] = given as readonly unknown[];
    let value: unknown;
    if (what === lookAtPage) value = this.seen;
    else if (what === takePage) {
      this.orders.push(first as Parameters<typeof takePage>[0]);
      this.held = true;
      await this.ready;
      const copy = this.seen.file ? "as_sent" : "as_shown";
      value = this.taking ?? { ok: true, value: { copy, bytes: this.bytes.length, left: this.left } };
    } else if (what === pieceOfPage) {
      const index = second as number;
      if (index === -1) this.held = false;
      const piece = this.bytes.subarray(index * PIECE_BYTES, (index + 1) * PIECE_BYTES);
      value = !this.held || index < 0 || piece.length === 0 ? null : Buffer.from(piece).toString("base64");
    }
    return { ok: true, value } as never;
  };
}

/** One press of the tool. */
export class Press {
  readonly hours: Hours;
  readonly page = new Page();
  readonly views: ToolView[] = [];
  readonly said: ToolSays[] = [];
  readonly opened: string[] = [];
  readonly saved: { name: string; mediaType: string; bytes: Uint8Array }[] = [];
  stored: unknown = null;
  writes = true;
  saves = true;
  opens = true;
  windowClosed = false;
  /** What is told of each message, beside keeping it. */
  hears: (says: ToolSays) => void = () => {};
  hear: (said: unknown, origin: string) => void = () => {};
  closing: () => void = () => {};
  readonly tool: Tool;

  constructor(more: Partial<Pick<ToolHost, "privateWindow" | "version">> = {}, hours = new Hours()) {
    this.hours = hours;
    this.tool = startTool({
      browser: "chrome",
      version: "1.0" as ToolVersion,
      privateWindow: false,
      ...more,
      inPage: this.page.run,
      readAddress: readPublicAddress,
      open: (address) => {
        this.opened.push(address);
        return this.opens
          ? {
              say: (says, to) => {
                if (to !== TEAM) throw new Error(`said to ${to}`);
                this.said.push(says);
                this.hears(says);
              },
              closed: () => this.windowClosed,
            }
          : null;
      },
      onSaid: (listener) => {
        this.hear = listener;
      },
      onClosing: (listener) => {
        this.closing = listener;
      },
      kept: async () => this.stored,
      keep: async (teams) => {
        if (this.writes) this.stored = structuredClone(teams);
        return this.writes;
      },
      save: async (name, mediaType, pieces) => {
        if (this.saves) this.saved.push({ name, mediaType, bytes: Buffer.concat(pieces) });
        return this.saves;
      },
      after: hours.after,
      show: (view) => void this.views.push(view),
      clock: { now: () => hours.now },
      randomness: { fill: (bytes) => void bytes.fill(7) },
    });
  }

  get view(): ToolView {
    const last = this.views.at(-1);
    if (last === undefined) throw new Error("nothing was shown");
    return last;
  }

  /** What the team's page says. */
  async fromTeam(says: PageSays | object, origin: string = TEAM): Promise<void> {
    this.hear(structuredClone(says), origin);
    await settle();
  }

  /** Looks, with teams kept, and gives to the first. */
  async give(...teams: readonly TeamKept[]): Promise<void> {
    this.stored = teams.length > 0 ? teams : [KEPT];
    await this.tool.look();
    this.tool.give(teams[0]?.origin ?? TEAM);
    await settle();
  }
}

export const KEPT: TeamKept = { origin: TEAM, name: "The team", kept: AT };

/** One loading of the team's page. */
export class Loading {
  readonly views: ReceivingView[] = [];
  readonly said: { readonly says: PageSays; readonly to: string }[] = [];
  readonly asked: string[] = [];
  signedIn = true;
  takes: ReceivingHost["takesAddress"] = async (address) => {
    const read = readPublicAddress(address);
    return read.ok ? { ok: true, value: { address: read.value, unprotected: address.startsWith("http:") } } : read;
  };
  hears: (says: PageSays) => void = () => {};
  hear: (said: unknown, origin: string) => void = () => {};
  readonly receiving: Receiving;
  readonly hours: Hours;

  constructor(more: { readonly signedIn?: boolean; readonly opened?: boolean } = {}, hours = new Hours()) {
    this.hours = hours;
    this.signedIn = more.signedIn ?? true;
    this.receiving = receiveCopy({
      opener:
        more.opened === false
          ? null
          : {
              say: (says, to) => {
                this.said.push({ says, to });
                queueMicrotask(() => this.hears(says));
              },
            },
      onSaid: (listener) => {
        this.hear = listener;
      },
      signedIn: () => this.signedIn,
      takesAddress: (address) => {
        this.asked.push(address);
        return this.takes(address);
      },
      after: hours.after,
      show: (view) => void this.views.push(view),
    });
  }

  get view(): ReceivingView {
    const last = this.views.at(-1);
    if (last === undefined) throw new Error("nothing was shown");
    return last;
  }

  async tool(says: ToolSays | object, origin: string = TOOL): Promise<void> {
    this.hear(structuredClone(says), origin);
    await settle();
  }
}

/** Joins a press and a loading of the team's page, as the browser joins the two windows. */
export function joined(press: Press, loading: Loading): void {
  loading.hears = (says) => press.hear(structuredClone(says), TEAM);
  press.hears = (says) => queueMicrotask(() => loading.hear(structuredClone(says), TOOL));
}
