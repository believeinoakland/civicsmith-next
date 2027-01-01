// What stands in for the team's browser, whose engine needs a container: a Worker that speaks the browser's own line. It
// sends a plain request, and gives a page "as a visitor sees it" as its site served it, since the made-up sites run no
// code. Whatever it fetches leaves by the copy's own way out, which the made-up web answers. It signs in nowhere.
import { browserLimitsImpl } from "../../../fleet/browser/src/limits.ts";
import { type Line, type SocketLike, socketLine } from "../../../fleet/browser/src/line.ts";
import { PATHS } from "../../../fleet/browser/src/wire.ts";

declare const WebSocketPair: new () => { 0: object; 1: SocketLike & { accept(): void } };
type Header = { readonly name: string; readonly value: string };
type Asked = { readonly address: string; readonly method?: string; readonly headers?: readonly Header[] };

const ENGINE = "made up here";
const headersOf = (answer: Response): Header[] => [...answer.headers].map(([name, value]) => ({ name, value }));

async function sent(line: Line): Promise<void> {
  const asked = (await line.next())?.head as { readonly request: Asked; readonly body: boolean } | undefined;
  if (asked === undefined) return;
  let body: Uint8Array | null = asked.body ? new Uint8Array() : null;
  while (body !== null) {
    const frame = await line.next();
    if (frame?.head.t !== "part" || frame.bytes === null) break;
    body = new Uint8Array([...body, ...frame.bytes]);
  }
  const { address, method = "GET", headers = [] } = asked.request;
  const at = new Date().toISOString();
  const given = headers.map(({ name, value }): [string, string] => [name, value]);
  const answer = await fetch(address, { method, headers: given, body: body as never, redirect: "manual" });
  const bytes = new Uint8Array(await answer.arrayBuffer());
  const said = { ok: true, status: answer.status, headers: headersOf(answer), body: true, at } as const;
  await line.send({ t: "answer", answer: said });
  await line.send({ t: "part" }, bytes);
  await line.send({ t: "end" });
}

type Visited = Asked & { readonly what: "document" | "part" | "rendered"; readonly locale?: string | null };

async function visited(line: Line): Promise<void> {
  const visit = (await line.next())?.head.visit as Visited | undefined;
  if (visit === undefined) return;
  const { address, what, locale = null } = visit;
  const at = new Date().toISOString();
  const redirects: { from: string; to: string; status: number }[] = [];
  let from = address;
  let answer: Response;
  // Each request is ruled on by the main program before it leaves, as the browser has it: those the site leads on to too.
  for (;;) {
    const leaving = {
      address: from,
      given: "whole",
      for: what === "part" ? "part" : "document",
      by: redirects.length > 0 ? "redirect" : "asked",
      kind: "Document",
    };
    await line.send({ t: "rule", n: redirects.length, leaving } as never);
    let ruled = await line.next();
    while (ruled !== null && ruled.head.t !== "ruling") ruled = await line.next();
    const ruling = ruled?.head.ruling as { readonly go: boolean; readonly to?: string | null } | undefined;
    if (ruling?.go !== true) return line.send({ t: "answer", answer: { ok: false, code: "stopped" } });
    answer = await fetch(ruling.to ?? from, { redirect: "manual" });
    const { status } = answer;
    await line.send({
      t: "answered",
      host: new URL(from).host,
      status,
      retryAfter: answer.headers.get("retry-after"),
    });
    const to = answer.headers.get("location");
    if (status < 300 || status > 399 || to === null || redirects.length > 9) break;
    redirects.push({ from, to: new URL(to, from).href, status });
    from = new URL(to, from).href;
  }
  const bytes = new Uint8Array(await answer.arrayBuffer());
  const observed = {
    ...{ sent: [], redirects, servedFrom: from, status: answer.status, headers: headersOf(answer), at },
  };
  const isPage = answer.ok && what === "rendered";
  const seen = {
    ...{ ok: true, observed, document: isPage, ended: "settled", asksPassword: false, engine: ENGINE },
    ...{
      window: { width: 1280, height: 900 },
      locale,
      timeZone: "America/Halifax",
      origins: [new URL(from).origin],
    },
  };
  const said = what === "rendered" ? { ...seen, what } : { ok: true, what, observed, body: true };
  await line.send({ t: "answer", answer: said as never });
  if (what === "rendered" && !isPage) return;
  await line.send({ t: "part" }, bytes);
  await line.send({ t: "end" });
}

export default {
  fetch(request: Request, env: { readonly VERSION?: string }, ctx: { waitUntil(work: Promise<unknown>): void }) {
    const { pathname } = new URL(request.url);
    const build = env.VERSION ?? null;
    if (pathname === PATHS.version)
      return Response.json({ ok: true, build, engine: ENGINE, limits: browserLimitsImpl });
    const work = pathname === PATHS.send ? sent : pathname === PATHS.visit ? visited : null;
    if (work === null || request.headers.get("upgrade") !== "websocket")
      return Response.json({ ok: false, code: "browser-unreachable", status: null }, { status: 503 });
    const pair = new WebSocketPair();
    pair[1].accept();
    const line = socketLine(pair[1]);
    // The asker closes once it has read what it wanted.
    ctx.waitUntil(work(line).catch(() => line.close()));
    return new Response(null, { status: 101, webSocket: pair[0] } as ResponseInit);
  },
};
