// The container's program: it serves the Worker's object that owns this machine, one line for each thing asked of it,
// and starts the engine when the first page needs it.

import { createServer, type Server } from "node:net";
import { Duplex } from "node:stream";
import { joined } from "../src/codec.ts";
import { type Frame, type Line, Room, sendParts, streamLine } from "../src/line.ts";
import type { Job } from "../src/wire.ts";
import { Engine, type EngineSettings } from "./engine.mts";
import type { Given } from "./given.mts";
import { Overseer } from "./overseer.mts";
import { asReported } from "./page.mts";
import { Places } from "./places.mts";
import type { Network } from "./reach.mts";
import { type Certified, sendPlain } from "./send.mts";
import { SignIn } from "./sign-in.mts";
import { visitIn } from "./visit.mts";

export type ServeSettings = {
  readonly engine: Omit<EngineSettings, "network" | "given">;
  readonly network: Network;
  readonly given: Given;
  readonly trust?: Certified;
};

export type Serving = {
  readonly server: Server;
  /** Seals what is in use and sends it to the Worker, then ends all; as when the platform is about to stop the machine. */
  readonly stop: () => Promise<void>;
};

export function serve({ engine: settings, network, given, trust }: ServeSettings): Serving {
  let starting: Promise<Engine> | null = null;
  let places = new Places();
  const signIns = new Map<string, SignIn>();
  /** The lines of the visits in a member's place, so that a place can be sealed at once. */
  const flushing = new Set<() => Promise<void>>();

  const engineOf = async (): Promise<Engine> => {
    const running = await starting?.catch(() => null);
    if (running && !running.ended) return running;
    places = new Places();
    starting = Engine.start({ ...settings, network, given });
    return starting;
  };

  const send = async (job: Extract<Job, { t: "send" }>, line: Line): Promise<void> => {
    const parts: Uint8Array[] = [];
    if (job.body)
      for (let frame = await line.next(); frame?.head.t === "part"; frame = await line.next())
        parts.push(frame.bytes ?? new Uint8Array());
    const sent = await sendPlain(network, job.request, job.body ? joined(parts) : null, given, trust);
    if (!("said" in sent)) return line.send({ t: "answer", answer: sent });
    const room = new Room();
    void (async () => {
      for (let frame = await line.next(); frame !== null && frame.head.t !== "stop"; frame = await line.next())
        if (frame.head.t === "ack") room.give(Number(frame.head.bytes));
      sent.body.destroy();
      room.give(Number.POSITIVE_INFINITY);
    })();
    await line.send({ t: "answer", answer: sent.said });
    if (!sent.said.body) return void sent.body.destroy();
    try {
      for await (const piece of sent.body) await sendParts(line, room, piece as Uint8Array);
      await line.send({ t: "end" });
    } catch {
      await line.send({ t: "broken" });
    }
  };

  const visit = async (job: Extract<Job, { t: "visit" }>, sealed: Uint8Array | null, line: Line): Promise<void> => {
    const engine = await engineOf().catch(() => null);
    if (engine === null) return line.send({ t: "answer", answer: { ok: false, code: "browser-not-started" } });
    const { address } = job.visit;
    const own = URL.canParse(address) ? asReported(address) : address;
    const overseer = new Overseer(line, job.place === null ? "no-place" : "place", given, own);
    const room = new Room();
    const stop = new AbortController();
    let took: () => void = () => {};
    void (async () => {
      for (let frame = await line.next(); frame !== null && frame.head.t !== "stop"; frame = await line.next()) {
        if (frame.head.t === "ruling") overseer.heard(frame.head);
        else if (frame.head.t === "ack") room.give(Number(frame.head.bytes));
        else if (frame.head.t === "taken") took();
      }
      stop.abort();
      overseer.handTo(null);
      took();
      room.give(Number.POSITIVE_INFINITY);
    })();
    const flush = async (): Promise<void> => {
      for (const place of await places.all()) {
        if (place.place.id !== job.place?.id) continue;
        await place.read();
        const kept = await place.sealed();
        if (kept !== null) await line.send({ t: "kept", turn: place.place.turn + 1 }, kept);
      }
    };
    if (job.place !== null) flushing.add(flush);
    try {
      await visitIn({
        engine,
        places,
        visit: job.visit,
        given: job.place,
        sealed,
        line,
        room,
        overseer,
        taken: () =>
          new Promise((resolve) => {
            if (stop.signal.aborted) return resolve();
            took = resolve;
          }),
        stop: stop.signal,
      });
    } catch {
      // The engine ended under the visit, or would not do what it was told: neither says anything of the source.
      // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
      await line.send({ t: "answer", answer: { ok: false, code: "browser-stopped" } });
    } finally {
      flushing.delete(flush);
    }
  };

  const signIn = async (job: Extract<Job, { t: "sign-in" }>, sealed: Uint8Array | null, line: Line): Promise<void> => {
    const one = new SignIn(job, given, () => signIns.delete(job.id));
    signIns.set(job.id, one);
    const steered = one.steeredBy(line);
    const engine = await engineOf().catch(() => null);
    if (engine === null) {
      await line.send({ t: "not-signed-in", why: "browser-stopped" });
      await one.close();
    } else
      await one.open(engine, sealed).catch(async () => {
        await line.send({ t: "not-signed-in", why: "browser-stopped" });
        await one.close();
      });
    await steered;
  };

  const serveOne = async (line: Line): Promise<void> => {
    const first: Frame | null = await line.next();
    if (first === null) return;
    const job = first.head as Job;
    switch (job.t) {
      case "health":
        return line.send({ t: "healthy" });
      case "send":
        return send(job, line);
      case "visit":
        return visit(job, first.bytes, line);
      case "sign-in":
        return signIn(job, first.bytes, line);
      case "resume": {
        const one = signIns.get(job.id);
        if (one === undefined || one.over) return line.send({ t: "not-signed-in", why: "browser-stopped" });
        return one.steeredBy(line);
      }
    }
  };

  const server = createServer((socket) => {
    socket.on("error", () => socket.destroy());
    socket.setNoDelay(true);
    const line = streamLine(Duplex.toWeb(socket) as unknown as Parameters<typeof streamLine>[0]);
    // Nothing of what failed is said or written out: it may hold an address.
    void serveOne(line)
      .catch(() => {})
      .finally(() => line.close());
  });
  return {
    server,
    async stop() {
      await Promise.all([...flushing].map((flush) => flush().catch(() => {})));
      (await starting?.catch(() => null))?.close();
      server.close();
    },
  };
}
