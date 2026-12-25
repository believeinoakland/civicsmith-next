// The team's browser as the cases know it: it answers the contract of `fleet/browser` over the cases' own internet,
// asking about each request as the real one does, and keeps what each member is remembered by in memory.

import type { TestClock } from "@civicsmith/clock";
import {
  type Browser,
  browserNotices,
  type Leaving,
  type Load,
  type MemberSecret,
  type NotVisited,
  type Opening,
  type Oversight,
  type OwnerName,
  type Remembered,
  type SignInResult,
  type SignInTicket,
  type SiteName,
  type Unanswered,
  type Visit,
} from "@civicsmith/fleet-browser";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { Header } from "../../contract.ts";
import { headerIn, type Internet, type Page } from "./internet.ts";

/** One thing a page loads as it renders. */
export type Part = { readonly url: string; readonly kind?: string; readonly open?: true };

/** How an address shows itself, where that is more than what it serves. */
export type Shown = {
  /** Its document after rendering; `null` for a file in place of a page. */
  readonly html?: string | null;
  readonly parts?: readonly Part[];
  /** Its parts are asked for at one time, and not each once the one before came. */
  readonly together?: true;
  /** Where it takes itself once its parts came. */
  readonly movesTo?: string;
  readonly ended?: "settled" | "settled-with-open-requests" | "timed-out";
  readonly asksPassword?: true;
  /** The browser cannot say what ran its code. */
  readonly blind?: true;
};

type Way = Remembered["way"];
type Kept = {
  readonly way: Way;
  readonly since: string;
  used: string;
  asksAgain: boolean;
  saved: boolean;
  readonly presents: Remembered["presents"];
};
type Member = { secret: string; readonly places: Map<string, Kept> };

/** The names and keys a member is known by in these cases, which nothing of fetch's may ever hold. */
export const KNOWN_BY = { page: "session=k-page-secret", box: "Basic a-box-secret", key: "a-key-secret" } as const;

const LAID_OUT = ["script", "stylesheet", "font"];
const withoutQuery = (address: string) => address.replace(/[?#].*$/s, "");
const hostname = (address: string) => new URL(address).hostname;

export type TeamBrowser = {
  readonly browser: Browser;
  /** What it answers in place of anything else, while set. */
  down: Unanswered | null;
  /** Hosts whose names lead to a private network. */
  readonly privately: Set<string>;
  readonly shown: Map<string, Shown>;
  readonly visits: Visit[];
  /** Every request it asked about, in order. */
  readonly leaving: Leaving[];
  readonly closed: (Opening | null)[];
  /** While set, no request a visit makes is ruled on in time, so each is stopped. */
  unruled: boolean;
  /** Runs once, as the next place is being destroyed. */
  whileForgetting: (() => Promise<void>) | null;
  readonly members: Map<string, Member>;
  readonly joined: { readonly ticket: string; readonly oversight: Oversight }[];
  /** The member signs in, by the way given, and says that they are done. */
  signedIn(ticket: SignInTicket, way?: Way, saved?: boolean): void;
  /** The source forgets a place, so that it asks for a sign-in again. */
  forgottenBySource(owner: OwnerName, place: string): void;
};

export function teamBrowser(net: Internet, clock: TestClock): TeamBrowser {
  const openings = new Map<string, { readonly owner: string; readonly place: string; readonly until: number }>();
  const tickets = new Map<
    string,
    {
      readonly begin: Parameters<Browser["beginSignIn"]>[0];
      ended: ((result: SignInResult) => void) | null;
      over: SignInResult | null;
    }
  >();
  /** Ends what is under way in a member's places that `which` names: their openings, and the sign-ins still open. The
   *  ticket of one that another took the place of stands for nothing any more. */
  const endIn = (owner: string, which: (place: string) => boolean, replaced = false) => {
    if (!replaced) for (const [held, of] of openings) if (of.owner === owner && which(of.place)) openings.delete(held);
    for (const [ticket, one] of tickets) {
      if (one.begin.owner !== owner || one.over !== null || !which(placeOf(one.begin))) continue;
      one.over = { ok: false, code: replaced ? "left" : "opening-over" };
      one.ended?.(one.over);
      if (replaced) tickets.delete(ticket);
    }
  };
  let drawn = 0;
  const now = () => new Date(clock.now()).toISOString();
  const placeOf = ({ site, whose }: { readonly site: string; readonly whose: string }) => `${whose} ${site}`;
  const malformed = (secret: string): Unanswered | null =>
    secret.startsWith("secret-") ? null : { ok: false, code: "request-unknown", field: "secret", build: null };

  const team: TeamBrowser = {
    down: null,
    privately: new Set(),
    shown: new Map(),
    visits: [],
    leaving: [],
    closed: [],
    unruled: false,
    whileForgetting: null,
    members: new Map(),
    joined: [],
    signedIn(ticket, way = "page", saved = false) {
      const found = tickets.get(ticket);
      if (found === undefined || found.over !== null) throw new Error("no such sign-in");
      const { owner, secret, site, whose, presenting } = found.begin;
      const member = team.members.get(owner) ?? { secret, places: new Map() };
      team.members.set(owner, member);
      const kept: Kept = { way, since: now(), used: now(), asksAgain: false, saved, presents: presenting };
      member.places.set(placeOf({ site, whose }), kept);
      const result: SignInResult = { ok: true, remembered: { site, whose, ...kept } };
      found.over = result;
      found.ended?.(result);
    },
    forgottenBySource(owner, place) {
      const kept = team.members.get(owner)?.places.get(place);
      if (kept !== undefined) kept.asksAgain = true;
    },
    browser: {
      version: async () => {
        throw new Error("fetch asks no browser which it is");
      },
      async send({ answerWithinMs, ...request }) {
        if (team.down !== null) return team.down;
        for (const { name } of request.headers) if (name !== name.toLowerCase()) throw new Error("a name in capitals");
        if (team.privately.has(hostname(request.address))) return { ok: false, code: "private-address" };
        const got = await net.ask({ ...request, address: request.address as never }, answerWithinMs, "send");
        if (typeof got === "string") return { ok: false, code: got === "no_answer" ? "no-answer" : "unreachable" };
        return { ok: true, status: got.status, headers: lowered(got.headers), body: streamOf(got.body), at: now() };
      },
      async visit(visit, oversight) {
        team.visits.push(visit);
        if (team.down !== null) return team.down;
        return visiting(visit, oversight);
      },
      async open({ owner, secret, ...place }) {
        const wrong = team.down ?? malformed(secret);
        if (wrong !== null) return wrong;
        const member = team.members.get(owner);
        if (!member?.places.has(placeOf(place))) return { ok: false, code: "not-remembered" };
        if (member.secret !== secret) return { ok: false, code: "secret-other" };
        const opening = `${owner}.opening-${++drawn}` as Opening;
        const until = clock.now() + 15 * 60_000;
        openings.set(opening, { owner, place: placeOf(place), until });
        return { ok: true, opening, until: new Date(until).toISOString() };
      },
      async close({ owner, opening }) {
        if (team.down !== null) return team.down;
        team.closed.push(opening);
        if (opening === null) endIn(owner, () => true);
        else if (openings.get(opening)?.owner === owner) openings.delete(opening);
        return { ok: true };
      },
      async beginSignIn(begin) {
        const wrong = team.down ?? malformed(begin.secret);
        if (wrong !== null) return wrong;
        if (!browserNotices.every((notice) => begin.told.includes(notice)))
          return { ok: false, code: "notices-untold" };
        if (begin.page !== null && !begin.page.startsWith("https:")) return { ok: false, code: "not-https" };
        const member = team.members.get(begin.owner);
        if (member !== undefined && member.secret !== begin.secret) return { ok: false, code: "secret-other" };
        endIn(begin.owner, (place) => place === placeOf(begin), true);
        const ticket = `${begin.owner}.ticket-${++drawn}` as SignInTicket;
        tickets.set(ticket, { begin, ended: null, over: null });
        return { ok: true, ticket, until: new Date(clock.now() + 5 * 60_000).toISOString() };
      },
      async joinSignIn(_request, ticket, oversight) {
        if (team.down !== null) return team.down;
        const found = tickets.get(ticket);
        if (found === undefined) return { ok: false, code: "ticket-over" };
        team.joined.push({ ticket, oversight });
        const ended = new Promise<SignInResult>((resolve) => {
          found.ended = resolve;
          if (found.over !== null) resolve(found.over);
        });
        return { ok: true, response: new Response("joined"), ended };
      },
      async remembered(owner) {
        if (team.down !== null) return team.down;
        const places = [...(team.members.get(owner)?.places ?? [])].map(([name, kept]): Remembered => {
          const [whose = "", site = ""] = name.split(" ");
          return { site: site as SiteName, whose: whose as "own", ...kept };
        });
        return { ok: true, places };
      },
      async changeSecret({ owner, from, to }) {
        const wrong = team.down ?? malformed(from) ?? malformed(to);
        if (wrong !== null) return wrong;
        const member = team.members.get(owner);
        if (member === undefined) return { ok: true };
        if (member.secret !== from && member.secret !== to) return { ok: false, code: "secret-other" };
        member.secret = to;
        return { ok: true };
      },
      async forgetSaved({ owner, ...place }) {
        if (team.down !== null) return team.down;
        const kept = team.members.get(owner)?.places.get(placeOf(place));
        if (kept === undefined) return { ok: true, places: 0 };
        if (kept.way !== "page") return team.browser.forgetPlace({ owner, ...place });
        kept.saved = false;
        return { ok: true, places: 0 };
      },
      async forgetPlace({ owner, ...place }) {
        if (team.down !== null) return team.down;
        const places = team.members.get(owner)?.places.delete(placeOf(place)) === true ? 1 : 0;
        endIn(owner, (one) => one === placeOf(place));
        const meanwhile = team.whileForgetting;
        team.whileForgetting = null;
        await meanwhile?.();
        return { ok: true, places };
      },
      async forgetMember(owner) {
        if (team.down !== null) return team.down;
        const places = team.members.get(owner)?.places.size ?? 0;
        team.members.delete(owner);
        endIn(owner, () => true);
        return { ok: true, places };
      },
    },
  };

  /** What a place sends a host: what a page set to the site and its other hosts, a box's answer and a key to the one. */
  function known(place: string, way: Way, host: string): readonly Header[] {
    const site = place.split(" ")[1] ?? "";
    if (way === "page")
      return host === site || host.endsWith(`.${site}`) || site.endsWith(`.${host}`)
        ? [{ name: "cookie", value: KNOWN_BY.page }]
        : [];
    if (host !== site) return [];
    return [{ name: way === "box" ? "authorization" : "x-api-key", value: KNOWN_BY[way] }];
  }

  type Gone = { readonly page: Awaited<ReturnType<Internet["ask"]>>; readonly address: string };

  async function visiting(visit: Visit, oversight: Oversight): ReturnType<Browser["visit"]> {
    const refuse = (code: Exclude<NotVisited["code"], Unanswered["code"] | "too-large">) =>
      ({ ok: false, code }) as const;
    const opened = visit.as === null ? null : openings.get(visit.as);
    if (opened === undefined || (opened !== null && opened.until <= clock.now())) return refuse("opening-over");
    const kept = opened === null ? null : team.members.get(opened.owner)?.places.get(opened.place);
    if (kept === undefined) return refuse("not-remembered");
    if (kept !== null) kept.used = now();
    const presenting = kept?.presents ?? visit.presenting;
    const at = now();
    const redirects: { from: string; to: string; status: number }[] = [];

    /** Asks about one request and, where it is let go, sends it. */
    const go = async (
      address: string,
      what: "document" | "part",
      by: Leaving["by"],
      kind: string,
      lead: readonly Header[] = [],
    ): Promise<Gone | "stopped" | "not-https" | "private-address"> => {
      if (!address.startsWith("https:") && (kept !== null || !address.startsWith("http:"))) return "not-https";
      const given = kept === null || address === visit.address ? "whole" : what === "document" ? "no-query" : "origin";
      const told = { whole: address, "no-query": withoutQuery(address), origin: `${new URL(address).origin}/` }[given];
      const leaving: Leaving = { address: told, given, for: what, by, kind };
      team.leaving.push(leaving);
      if (team.unruled) return "stopped";
      const ruling = await oversight.rule(leaving);
      if (!ruling.go) return "stopped";
      const to = ruling.to ?? address;
      if (team.privately.has(hostname(to))) return "private-address";
      const headers: Header[] = [
        ...(presenting.identification === null ? [] : [{ name: "user-agent", value: presenting.identification }]),
        ...presenting.hints,
        { name: "accept", value: "text/html" },
        ...lead,
        ...(opened === null || kept === null ? [] : known(opened.place, kept.way, hostname(to))),
      ];
      const page = await net.ask(
        { address: to as never, method: "GET", headers, body: null },
        visit.answerWithinMs,
        "visit",
      );
      if (typeof page !== "string")
        oversight.answered(hostname(to), page.status, headerIn(page.headers, "retry-after") ?? null);
      return { page, address };
    };

    /** Follows a request to where it ends. */
    const follow = async (address: string, what: "document" | "part", by: Leaving["by"], kind: string) => {
      const own = what === "document" || visit.what === "part";
      let [next, how] = [address, by];
      let lead = own ? visit.headers : [];
      for (;;) {
        const gone = await go(next, what, how, kind, lead);
        if (typeof gone === "string" || typeof gone.page === "string") return gone;
        const location = headerIn(gone.page.headers, "location");
        if (![301, 302, 303, 307, 308].includes(gone.page.status) || location === undefined) return gone;
        const to = new URL(location, next).href;
        if (own) redirects.push({ from: next, to, status: gone.page.status });
        [next, how, lead] = [to, "redirect", []];
      }
    };
    const shownAt = (address: string) => (kept === null || address === visit.address ? address : withoutQuery(address));
    const observed = (page: Exclude<Gone["page"], string>, address: string) => ({
      sent: [{ name: "accept", value: "text/html" }, ...visit.headers],
      redirects: redirects.map(({ from, to, status }) => ({ from: shownAt(from), to: shownAt(to), status })),
      servedFrom: shownAt(address),
      status: page.status,
      headers: lowered(page.headers).filter(({ name }) => !/^(?:set-cookie|www-authenticate)$/.test(name)),
      at,
    });
    const failed = (page: string) => refuse(page === "no_answer" ? "no-answer" : "unreachable");
    const asks = (page: Exclude<Gone["page"], string>) =>
      kept !== null && (page.status === 401 || kept.asksAgain || (page.asksPassword === true && redirects.length > 0));

    const first = await follow(visit.address, visit.what === "part" ? "part" : "document", "asked", "document");
    if (typeof first === "string") return refuse(first);
    if (typeof first.page === "string") return failed(first.page);
    if (asks(first.page)) {
      if (kept !== null) kept.asksAgain = true;
      return refuse("sign-in-asked");
    }
    if (visit.what !== "rendered") {
      const stated = headerIn(first.page.headers, "content-length");
      if (stated !== undefined && Number(stated) > visit.mostBytes)
        return { ok: false, code: "too-large", statedBytes: Number(stated) };
      return {
        ok: true,
        what: visit.what,
        observed: observed(first.page, first.address),
        body: streamOf(first.page.body),
      };
    }

    let here = { page: first.page, address: first.address };
    const origins = new Set<string>();
    let look: Shown = {};
    for (let moves = 0; ; moves++) {
      look = team.shown.get(here.address) ?? {};
      const parts = look.parts ?? [];
      const asked = ({ url, kind = "fetch" }: Part) => follow(url, "part", "page", kind);
      const beside = look.together === true ? await Promise.all(parts.map(asked)) : null;
      for (const [n, part] of parts.entries()) {
        const { url, kind = "fetch", open } = part;
        const got = beside?.[n] ?? (await asked(part));
        const page = typeof got === "string" ? null : typeof got.page === "string" ? null : got.page;
        const outcome =
          got === "stopped" || got === "not-https"
            ? "blocked"
            : page === null
              ? "failed"
              : open
                ? "still-open"
                : "completed";
        if (outcome === "completed" && !["stylesheet", "font"].includes(kind))
          origins.add(new URL(typeof got === "string" ? url : got.address).origin);
        const load: Load = {
          address: kept === null ? url : withoutQuery(url),
          addressSha256: kept === null ? null : sha256(url),
          kind,
          outcome,
          status: page?.status ?? null,
          mementoDatetime: page === null ? null : (headerIn(page.headers, "memento-datetime") ?? null),
          bytes: outcome === "completed" && page !== null ? await whole(page.body) : null,
        };
        await visit.take(load);
      }
      if (look.movesTo === undefined) break;
      const moved = await follow(look.movesTo, "document", "page", "document");
      if (typeof moved === "string") return refuse(moved);
      if (typeof moved.page === "string") return failed(moved.page);
      here = { page: moved.page, address: moved.address };
      if (moves > 50) throw new Error("the page is never at rest");
    }
    if (here.page.status < 400) origins.add(new URL(here.address).origin);
    const html = look.html === undefined ? new TextDecoder().decode(await whole(here.page.body)) : look.html;
    const document = here.page.status >= 400 || html === null ? null : new TextEncoder().encode(html);
    if (document !== null && document.length > visit.mostBytes)
      return { ok: false, code: "too-large", statedBytes: document.length };
    return {
      ok: true,
      what: "rendered",
      observed: observed(here.page, here.address),
      document,
      ended: look.ended ?? "settled",
      asksPassword: look.asksPassword === true,
      engine: "Chromium/159.0.1",
      window: visit.window,
      locale: visit.locale,
      timeZone: "UTC",
      origins: look.blind === true ? null : [...origins].sort(),
    };
  }
  return team;
}

const lowered = (headers: readonly Header[]): readonly Header[] =>
  headers.map(({ name, value }) => ({ name: name.toLowerCase(), value }));

type Body = Exclude<Awaited<ReturnType<Internet["ask"]>>, string>["body"];

/** A body as the client gives it: read a piece at a time, and dropped where it is let go of before its end. */
function streamOf(body: Body): ReadableStream<Uint8Array> | null {
  if (body === null) return null;
  const pieces = body[Symbol.asyncIterator]();
  return new ReadableStream<Uint8Array>(
    {
      async pull(to) {
        const { done, value } = await pieces.next();
        if (done === true) to.close();
        else to.enqueue(value);
      },
      async cancel() {
        await pieces.return?.();
      },
    },
    { highWaterMark: 0 },
  );
}

async function whole(body: Body): Promise<Uint8Array> {
  const pieces: number[] = [];
  if (body !== null) for await (const piece of body) pieces.push(...piece);
  return new Uint8Array(pieces);
}

export type { MemberSecret, Page };
