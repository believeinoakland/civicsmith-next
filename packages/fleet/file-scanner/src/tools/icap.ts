// Any ICAP server (RFC 3507): the file is sent as the body of an HTTP response to be checked, over a plain or a TLS
// socket, and the server's status and headers are its answer.

import type { Wire } from "../deps.ts";
import { type EngineAnswer, named, type ScanAdapter, undecided } from "./adapter.ts";
import { type FileToSend, type Net, NoAnswer, noAnswer } from "./net.ts";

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
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value.length === 0) continue;
    await writer.write(encoder.encode(`${value.length.toString(16)}\r\n`));
    await writer.write(value);
    await writer.write(encoder.encode("\r\n"));
  }
  await writer.write(encoder.encode(`0${BLANK}`));
}

/** The answer's own headers, and those of the response inside it when it carries one. */
async function receive(wire: Wire, net: Net): Promise<{ readonly icap: string; readonly http: string | null }> {
  const reader = wire.readable.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const [icap = "", http, ...rest] = text.split(BLANK);
    const carries = /^Encapsulated:.*\bres-hdr=/im.test(icap);
    if (http !== undefined && (!carries || rest.length > 0)) return { icap, http: carries ? http : null };
    if (net.left() <= 0) throw noAnswer("time-limit");
    const { done, value } = await reader.read();
    if (done) return { icap, http: carries ? (http ?? null) : null };
    text += decoder.decode(value, { stream: true });
  }
}

function answerOf(icap: string, http: string | null): EngineAnswer {
  const status = /^ICAP\/1\.\d (\d{3})/.exec(icap)?.[1];
  const header = (name: string): string | null =>
    new RegExp(`^${name}:[ \\t]*(.+?)[ \\t]*$`, "im").exec(icap)?.[1] ?? null;
  if (status === "204") return { result: "clean" };
  if (status !== "200") return undecided(`ICAP ${status ?? "unreadable"}`);
  const infection = header("X-Infection-Found");
  const names = [infection && (/Threat=([^;]+)/i.exec(infection)?.[1]?.trim() ?? infection), header("X-Virus-ID")];
  const found = [...new Set(names.filter((n): n is string => n !== null))];
  if (found.length > 0) return named("found", found, "infected");
  // A server that names nothing may still have put a page of its own in the file's place.
  const inside = /^HTTP\/\d(?:\.\d)? (\d{3})/.exec(http ?? "")?.[1];
  return inside === undefined || inside === "200" ? { result: "clean" } : undecided(`ICAP 200, HTTP ${inside}`);
}

export const icap: ScanAdapter = {
  async scan({ tool, net }, file) {
    const tls = /^(yes|true|on|1)$/i.test(tool.setting("tls"));
    const port = tool.server.port ?? (tls ? 11_344 : 1344);
    const wire = await net.tcp(port, tls);
    try {
      const host = `${tool.server.hostname}:${port}`;
      // The server may answer, and stop reading, before the file is sent whole: its answer then stands.
      const [sent, answer] = await Promise.allSettled([
        send(wire, host, encodeURI(tool.setting("service")), file),
        within(receive(wire, net), net),
      ]);
      if (answer.status === "rejected") {
        throw answer.reason instanceof NoAnswer ? answer.reason : noAnswer("service-unreachable");
      }
      if (answer.value.icap === "") throw noAnswer("service-unreachable");
      const said = answerOf(answer.value.icap, answer.value.http);
      if (sent.status === "rejected" && said.result === "clean") throw noAnswer("service-unreachable");
      return [said];
    } finally {
      await wire.close().catch(() => {});
    }
  },
};

/** The work's answer, or a refusal once the call's time has passed. */
async function within<T>(work: Promise<T>, net: Net): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(noAnswer("time-limit")), Math.max(0, net.left()));
  });
  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}
