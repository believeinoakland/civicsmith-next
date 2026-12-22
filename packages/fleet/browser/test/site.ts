// The internet these tests browse: one local server that answers for every name, over https with a certificate of its
// own, and the names that lead to it. Nothing here reaches past this machine.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createServer as createPlainServer } from "node:http";
import { createServer } from "node:https";
import { type AddressInfo, connect } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Network } from "../container/reach.mts";

export type Got = {
  readonly host: string;
  readonly path: string;
  readonly method: string;
  readonly headers: readonly (readonly [string, string])[];
  readonly body: string;
};
export type Answers = (request: IncomingMessage, response: ServerResponse, got: Got) => void;

export type Internet = {
  readonly network: Network;
  /** What makes an engine, or a plain request, trust this internet's one certificate. */
  readonly spki: string;
  readonly ca: string;
  /** What each host answers; a host with nothing of its own answers an empty page. */
  readonly sites: Map<string, Answers>;
  /** Every request received, in order. */
  readonly got: Got[];
  /** The names that lead elsewhere than to a public address. */
  readonly names: Map<string, readonly string[]>;
  readonly port: number;
  readonly close: () => void;
};

/** A public address, as far as the judging knows; it is dialed here as this machine's own. */
const PUBLIC = "93.184.216.34";

export const page = (
  response: ServerResponse,
  html: string,
  headers: Readonly<Record<string, string | string[]>> = {},
) => {
  response.writeHead(200, { "content-type": "text/html; charset=utf-8", ...headers });
  response.end(html);
};
export const headerIn = ({ headers }: Got, name: string): string | undefined =>
  headers.find(([given]) => given.toLowerCase() === name)?.[1];

export async function internet(): Promise<Internet> {
  const folder = mkdtempSync(join(tmpdir(), "browser-site-"));
  const [key, cert] = [join(folder, "key.pem"), join(folder, "cert.pem")];
  const openssl = (args: readonly string[], input?: Buffer): Buffer =>
    execFileSync("openssl", args, { stdio: ["pipe", "pipe", "ignore"], ...(input === undefined ? {} : { input }) });
  openssl([
    "req",
    "-x509",
    "-newkey",
    "ec",
    "-pkeyopt",
    "ec_paramgen_curve:prime256v1",
    "-nodes",
    "-keyout",
    key,
    "-out",
    cert,
    "-days",
    "30",
    "-subj",
    "/CN=test",
    "-addext",
    "subjectAltName=DNS:*.records.test",
  ]);
  const der = openssl(["pkey", "-pubin", "-outform", "der"], openssl(["x509", "-in", cert, "-pubkey", "-noout"]));
  const spki = openssl(["dgst", "-sha256", "-binary"], der).toString("base64");
  const [keyText, ca] = [readFileSync(key), readFileSync(cert, "utf8")];
  rmSync(folder, { recursive: true, force: true });
  const sites = new Map<string, Answers>();
  const got: Got[] = [];
  const names = new Map<string, readonly string[]>();
  const answer = (request: IncomingMessage, response: ServerResponse): void => {
    const body: Buffer[] = [];
    request.on("data", (piece: Buffer) => body.push(piece));
    request.on("end", () => {
      const raw = request.rawHeaders;
      const one: Got = {
        host: (request.headers.host ?? "").replace(/:\d+$/, ""),
        path: request.url ?? "",
        method: request.method ?? "",
        headers: raw.flatMap((name, i) => (i % 2 === 0 ? [[name, raw[i + 1] ?? ""] as const] : [])),
        body: Buffer.concat(body).toString(),
      };
      got.push(one);
      const answers = sites.get(one.host);
      if (answers === undefined) page(response, "<!DOCTYPE html><title>nothing</title>");
      else answers(request, response, one);
    });
  };
  const server = createServer({ key: keyText, cert: ca }, answer);
  const plain = createPlainServer(answer);
  for (const one of [server, plain]) await new Promise<void>((resolve) => one.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  const { port: plainPort } = plain.address() as AddressInfo;
  return {
    network: {
      resolve: async (host) => names.get(host) ?? (host.endsWith(".missing") ? [] : [PUBLIC]),
      // An address the judging let by: only the public one leads anywhere.
      dial: (address, to) =>
        connect({ host: "127.0.0.1", port: address === PUBLIC ? (to === 443 ? port : to === 80 ? plainPort : 1) : 1 }),
    },
    spki,
    ca,
    sites,
    got,
    names,
    port,
    close() {
      for (const one of [server, plain]) {
        one.closeAllConnections();
        one.close();
      }
    },
  };
}
