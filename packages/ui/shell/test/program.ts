// A program of these tests' own, that answers at the addresses and in the form the main program does, and serves the
// interface's files.

import { readFileSync } from "node:fs";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";
import { ASSETS, assetFile } from "@civicsmith/ui-assets";
import { build } from "esbuild";
import { pageHtml } from "../contract.ts";

export type Told = { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly code: string };
export const yes = (value: unknown): Told => ({ ok: true, value });
export const no = (code: string, more: object = {}): Told => ({ ok: false, code, ...more });

type Weight = {
  readonly rung: string | null;
  readonly ground?: string;
  readonly neverUndone: boolean;
  readonly effectOutside: boolean;
};
/** An op as its owner's description has it. */
export const described = (
  name: string,
  nature: "look" | "propose" | "authored",
  weight: Partial<Weight> | null = null,
  more: object = {},
): object => ({
  name,
  owner: "@civicsmith/kernel-authority",
  classes: ["interface"],
  nature,
  weight: weight === null ? null : { rung: "reversible", neverUndone: false, effectOutside: false, ...weight },
  applies: "one",
  target: null,
  dryRun: false,
  model: null,
  asksPassword: "never",
  ...more,
});

export type Asked = {
  readonly op?: string;
  readonly args?: Readonly<Record<string, unknown>>;
  readonly dryRun?: boolean;
  readonly password?: string;
  readonly tellsSource?: string;
  readonly target?: { readonly kind: string; readonly id: string };
  readonly bytesAt?: readonly string[];
  readonly bytes?: string;
};

export type Program = {
  readonly address: string;
  /** Whether the file with the rest of the words is gone, as a replaced release's is. */
  isRestGone: boolean;
  /** How big the interface's own program is, as the browser is sent it. */
  readonly size: number;
  /** What each op answers. One not here is unknown. */
  readonly answers: Map<string, (asked: Asked) => Told | Promise<Told> | "nothing">;
  offered: object[];
  needs: (target: { readonly kind: string; readonly id: string }) => Told | Promise<Told>;
  /** What each public address answers as data. */
  readonly pages: Map<string, Told>;
  /** Every request that was asked, in order. */
  readonly asked: Asked[];
  /** What was sent to `/keys`, the address of another program that takes keys, and the query it sends the browser back with. */
  readonly keys: { readonly got: string[]; back: string };
  readonly close: () => void;
};

export async function program(): Promise<Program> {
  const built = await build({
    entryPoints: [fileURLToPath(new URL("./page/interface.ts", import.meta.url))],
    bundle: true,
    write: false,
    splitting: true,
    outdir: "/",
    chunkNames: "[name]-[hash]",
    format: "esm",
    platform: "browser",
    target: "es2022",
    minify: true,
    legalComments: "none",
  });
  const scripts = new Map(built.outputFiles.map(({ path, contents }) => [path, contents]));
  const files = new Map(
    ASSETS.map(({ name, address, type }) => [address, { type, bytes: readFileSync(assetFile(name)) }]),
  );
  const page = pageHtml("/interface.js");
  const bodyOf = async (request: IncomingMessage): Promise<Asked> => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk as Buffer);
    const body = Buffer.concat(chunks);
    if (request.headers["content-type"] === "application/json") return JSON.parse(body.toString());
    const end = body.indexOf("\n");
    return { ...JSON.parse(body.subarray(0, end).toString()), bytes: body.subarray(end + 1).toString() };
  };
  const given: Program = {
    address: "",
    isRestGone: false,
    size: built.outputFiles.reduce((all, { contents }) => all + contents.length, 0),
    answers: new Map(),
    offered: [],
    needs: () => yes([]),
    pages: new Map(),
    asked: [],
    keys: { got: [], back: "" },
    close: () => server.closeAllConnections(),
  };
  const server = createServer(async (request, response) => {
    const { pathname: path, searchParams } = new URL(request.url ?? "/", "http://here");
    const file = files.get(path);
    if (file !== undefined) return void response.writeHead(200, { "content-type": file.type }).end(file.bytes);
    const script = scripts.get(path);
    if (script !== undefined) {
      if (given.isRestGone && path.startsWith("/whole-")) return void response.writeHead(404).end();
      return void response.writeHead(200, { "content-type": "text/javascript" }).end(Buffer.from(script));
    }
    if (path === "/keys" && request.method === "POST") {
      let sent = "";
      for await (const chunk of request) sent += chunk;
      given.keys.got.push(sent);
      return void response.writeHead(303, { location: `/?${given.keys.back}` }).end();
    }
    if (searchParams.get("as") === "data")
      return void response
        .writeHead(200, { "content-type": "application/json" })
        .end(JSON.stringify(given.pages.get(path) ?? no("path_unknown")));
    if (!path.startsWith("/api/")) {
      // As strict as a page that brings no script or style of its own allows.
      const only =
        "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'";
      response.writeHead(200, { "content-type": "text/html; charset=utf-8", "content-security-policy": only });
      return void response.end(page);
    }
    const asked = await bodyOf(request);
    given.asked.push(asked);
    const told =
      path === "/api/offered"
        ? yes(given.offered)
        : asked.target !== undefined
          ? await given.needs(asked.target)
          : await (given.answers.get(asked.op ?? "")?.(asked) ?? no("op_unknown"));
    if (told === "nothing") return void request.socket.destroy();
    response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(told));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const close = (): void => {
    server.closeAllConnections();
    server.close();
  };
  return Object.assign(given, { address: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, close });
}
