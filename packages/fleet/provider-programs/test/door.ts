// Stands for the keyholder's door as a program's container finds it: it keeps files by who asks for them, in memory and
// open, so that a test may look at them. What the keyholder itself promises is tested with it.

import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { programDoor } from "@civicsmith/fleet-keyholder";
import type { Door } from "../container/keeping.mts";
import type { HostRef } from "../src/wire.ts";

export interface StandInDoor {
  readonly door: Door;
  /** The files kept for a sign-in, by their places, each as text. */
  filesOf(ref: HostRef): Readonly<Record<string, string>>;
  /** How often files were kept. */
  readonly times: number;
  /** Begins to keep a sign-in: one that was not begun is answered 404. */
  begin(ref: HostRef): void;
  /** Erases it. */
  end(ref: HostRef): void;
  give(ref: HostRef, code: string): void;
  /** Answers the next requests to keep files as a keyholder that is down does. */
  down(times: number): void;
  close(): Promise<void>;
}

const nameOf = (ref: HostRef): string => JSON.stringify([ref.signIn, ref.member, ref.holder]);

/** The keyholder's own limits, which its contract leaves unsaid. */
const FILES_MAX = 64;
const FILES_MAX_BYTES = 512 * 1024;

/** Files a database has beside its own while it is open: they come, go, and lie empty. */
const BESIDE = /-(?:wal|shm|journal)$/;

const isPlace = (path: string): boolean =>
  /^[\x20-\x7e]{1,512}$/.test(path) &&
  path.split("/").every((part) => part !== "" && part !== "." && part !== "..") &&
  !/["\\]/.test(path);

/** Whether a file is written to its end, as far as it tells: JSON may have lines of comment above it. */
const isWhole = (place: string, text: string): boolean => {
  if (BESIDE.test(place)) return true;
  if (text.trim() === "") return false;
  if (!place.endsWith(".json")) return true;
  try {
    JSON.parse(text.replace(/^\s*\/\/.*$/gm, ""));
    return true;
  } catch {
    return false;
  }
};

/** Whether the keyholder takes these files in place of those before. */
const areTaken = (now: ReadonlyMap<string, Buffer>, before: ReadonlyMap<string, Buffer>): boolean =>
  now.size > 0 &&
  now.size <= FILES_MAX &&
  [...now.values()].reduce((sum, bytes) => sum + bytes.length, 0) <= FILES_MAX_BYTES &&
  [...now].every(([place, bytes]) => isPlace(place) && isWhole(place, bytes.toString())) &&
  [...before.keys()].every((place) => BESIDE.test(place) || now.has(place));

export async function standInDoor(): Promise<StandInDoor> {
  const kept = new Map<string, Map<string, Buffer>>();
  const codes = new Map<string, string>();
  let times = 0;
  let down = 0;
  const { files, file, code, headers } = programDoor;
  const server = createServer((from, to) => {
    void (async () => {
      const chunks: Buffer[] = [];
      for await (const chunk of from) chunks.push(chunk as Buffer);
      const [signIn, member, holder] = [headers.signIn, headers.member, headers.holder].map((h) =>
        String(from.headers[h]),
      );
      const name = JSON.stringify([signIn, member, holder]);
      const its = kept.get(name);
      const url = new URL(from.url ?? "", "http://door");
      const asked = `${from.method} ${url.pathname}`;
      if (asked === `POST ${code}`) {
        const given = codes.get(name);
        codes.delete(name);
        return given === undefined ? to.writeHead(404).end() : to.end(`${given}\r`);
      }
      if (asked === `POST ${files}` && down-- > 0) return to.writeHead(503).end();
      if (its === undefined) return to.writeHead(404).end();
      if (asked === `POST ${files}`) {
        const type = String(from.headers["content-type"]);
        const form = await new Response(Buffer.concat(chunks), { headers: { "content-type": type } }).formData();
        const now = new Map<string, Buffer>();
        for (const given of form.values())
          if (typeof given !== "string") now.set(given.name, Buffer.from(await given.arrayBuffer()));
        const whole = areTaken(now, its);
        if (whole) {
          kept.set(name, now);
          times++;
        }
        return to.end(JSON.stringify(whole ? { ok: true } : { ok: false, code: "files-not-whole" }));
      }
      if (asked === `GET ${files}`) return to.end([...its.keys()].map((place) => `${place}\n`).join(""));
      const bytes = asked === `GET ${file}` ? its.get(url.searchParams.get("path") ?? "") : undefined;
      return bytes === undefined ? to.writeHead(404).end() : to.end(bytes);
    })().catch(() => to.destroy());
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    door: { ...programDoor, host: `127.0.0.1:${(server.address() as AddressInfo).port}` },
    filesOf: (ref) =>
      Object.fromEntries([...(kept.get(nameOf(ref)) ?? [])].map(([place, bytes]) => [place, bytes.toString()])),
    get times() {
      return times;
    },
    begin: (ref) => void kept.set(nameOf(ref), new Map()),
    end: (ref) => void kept.delete(nameOf(ref)),
    give: (ref, given) => void codes.set(nameOf(ref), given),
    down: (n) => {
      down = n;
    },
    async close() {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}
