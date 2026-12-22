// Any ICAP server (RFC 3507): the file is sent as the body of an HTTP response to be checked, over a plain or a TLS
// socket, and the server's status and headers are its answer.

import type { Wire } from "../deps.ts";
import { type EngineAnswer, named, type ScanAdapter, undecided } from "./adapter.ts";
import { type FileToSend, NoAnswer, noAnswer } from "./net.ts";

const BLANK = "\r\n\r\n";

async function send(wire: Wire, host: string, service: string, file: FileToSend): Promise<void> {
  const encoder = new TextEncoder();
  const writer = wire.writable.getWriter();
  const response = `HTTP/1.1 200 OK\r\nContent-Type: application/octet-stream\r\nContent-Length: ${file.bytes}${BLANK}`;
  const head = [
    `RESPMOD icap://${host}/${service} ICAP/1.0`,
    `Host: ${host}`,
    "Allow: 204",
    `Encapsulated: res-hdr=0, res-body=${response.length}`,
  ];
  await writer.write(encoder.encode(`${head.join("\r\n")}${BLANK}${response}`));
  const reader = file.stream().getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.length === 0) continue;
      await writer.write(encoder.encode(`${value.length.toString(16)}\r\n`));
      await writer.write(value);
      await writer.write(encoder.encode("\r\n"));
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  await writer.write(encoder.encode(`0${BLANK}`));
}

/** What came back: the answer's own headers, and those of the response inside it, null when it carries none and `cut`
 *  when it says it carries one that did not arrive. */
interface Received {
  readonly icap: string;
  readonly http: string | null | "cut";
}

async function receive(wire: Wire): Promise<Received> {
  const reader = wire.readable.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const [icap = "", http, ...rest] = text.split(BLANK);
    const carries = /^Encapsulated:.*\bres-hdr=/im.test(icap);
    if (http !== undefined && (!carries || rest.length > 0)) return { icap, http: carries ? http : null };
    const { done, value } = await reader.read();
    if (done) {
      // Headers with no end are no answer: what they had yet to say is not known.
      if (http === undefined) throw noAnswer("service-unreachable");
      return { icap, http: "cut" };
    }
    text += decoder.decode(value, { stream: true });
  }
}

// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
function answerOf({ icap, http }: Received): EngineAnswer {
  const status = /^ICAP\/1\.\d (\d{3})/.exec(icap)?.[1];
  const header = (name: string): string | null =>
    new RegExp(`^${name}:[ \\t]*(.+?)[ \\t]*$`, "im").exec(icap)?.[1] ?? null;
  if (status === "204") return { result: "clean" };
  if (status !== "200") return undecided(`ICAP ${status ?? "unreadable"}`);
  const infection = header("X-Infection-Found");
  const names = [infection && (/Threat=([^;]+)/i.exec(infection)?.[1]?.trim() ?? infection), header("X-Virus-ID")];
  const found = [...new Set(names.filter((n): n is string => n !== null))];
  if (found.length > 0) return named("found", found, "infected");
  if (http === "cut") throw noAnswer("service-unreachable");
  // The call allows 204 for a file left as it is, so a response sent in its place may be the server's own page, whatever
  // status that page has.
  return http === null
    ? { result: "clean" }
    : undecided(`ICAP 200, HTTP ${/^HTTP\/\d(?:\.\d)? (\d{3})/.exec(http)?.[1] ?? "unreadable"}`);
}

export const icap: ScanAdapter = {
  async scan({ deps, tool, net }, file) {
    const tls = /^(yes|true|on|1)$/i.test(tool.setting("tls"));
    const port = tool.server.port ?? (tls ? 11_344 : 1344);
    const wire = await net.tcp(port, tls);
    try {
      const host = `${tool.server.hostname}:${port}`;
      const sent = send(wire, host, encodeURI(tool.setting("service")), file).then(
        () => true,
        () => false,
      );
      // It ends when the socket is closed, if not before.
      deps.later(sent);
      let said: EngineAnswer;
      try {
        said = answerOf(await net.within(receive(wire)));
      } catch (e) {
        throw e instanceof NoAnswer ? e : noAnswer("service-unreachable");
      }
      // The server may answer, and stop reading, before the file is sent whole. A finding then stands; a clean word
      // does not.
      if (said.result === "clean" && !(await net.within(sent))) throw noAnswer("service-unreachable");
      return [said];
    } finally {
      deps.later(wire.close().catch(() => {}));
    }
  },
};
