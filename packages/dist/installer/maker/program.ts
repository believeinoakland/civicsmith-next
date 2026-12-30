// The program in the maker's container: one image made, and sent once it is given leave. It is asked by the maker's Worker
// alone, and answers at once, whatever it is at.
import { mkdir, rm } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { makingOf } from "./dockerfile.ts";
import { Unusable } from "./layers.ts";
import { Failure, fetched, type Reach, sent, type ToSend } from "./registry.ts";
import { Absent, CommandFailed, madeOf } from "./steps.ts";
import type { Asked, Job, Leave, MakingFailed, Told } from "./wire.ts";

const codeOf = (failure: unknown): MakingFailed => {
  if (failure instanceof Failure && (failure.code === "base_unread" || failure.code === "base_altered"))
    return failure.code;
  if (failure instanceof Unusable) return "base_unusable";
  if (failure instanceof Absent) return "file_absent";
  return failure instanceof CommandFailed ? "command_failed" : "defect";
};

/** One image's making, in a folder of its own. */
export class Maker {
  readonly #folder: string;
  readonly #reach: Reach;
  #told: Told = { is: "idle" };
  #made: { readonly job: Job; readonly image: ToSend } | null = null;

  constructor(folder: string, reach: Reach) {
    this.#folder = folder;
    this.#reach = reach;
  }

  asked(asked: Exclude<Asked, { do: "make" }> | { readonly do: "make"; readonly job: Job }): Told {
    if (asked.do === "make" && this.#told.is === "idle") void this.#make(asked.job);
    if (asked.do === "send" && this.#told.is === "made") void this.#send(asked.leave);
    return this.#told;
  }

  async #make(job: Job): Promise<void> {
    this.#told = { is: "making" };
    try {
      const files = new Map(Object.entries(job.files).map(([place, text]) => [place, Buffer.from(text, "base64")]));
      const dockerfile = files.get(job.dockerfile);
      const making =
        dockerfile === undefined ? null : makingOf(dockerfile.toString(), job.target, job.arguments, [...files.keys()]);
      if (making === null) throw new Absent(job.dockerfile);
      if (!making.ok) {
        this.#told = { is: "failed", code: making.code };
        return;
      }
      await rm(this.#folder, { recursive: true, force: true });
      await mkdir(this.#folder, { recursive: true });
      const fetches = (from: { image: string; digest: string }, folder: string) => fetched(this.#reach, from, folder);
      const image = await madeOf({
        ...{ making: making.value, files, fetches, folder: this.#folder, now: () => new Date() },
      });
      this.#made = { job, image };
      this.#told = { is: "made" };
    } catch (failure) {
      this.#told = { is: "failed", code: codeOf(failure) };
    }
  }

  // canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
  async #send(leave: Leave): Promise<void> {
    if (this.#made === null) return;
    const { job, image } = this.#made;
    this.#told = { is: "sending" };
    // Whatever kept it from being sent, it is made, and whoever asks may give leave again.
    this.#told = await sent(this.#reach, leave, job, image).then(
      (digest): Told => ({ is: "sent", digest }),
      (): Told => ({ is: "made" }),
    );
  }
}

const maker = new Maker("/making", (address, how) => fetch(address, how));

/** Answers the maker's Worker. It is called by the few lines the container starts with (`BOOT` of `worker.ts`). */
export function handler(request: IncomingMessage, response: ServerResponse): void {
  const pieces: Buffer[] = [];
  request.on("data", (piece: Buffer) => pieces.push(piece));
  request.on("end", () => {
    try {
      const told = maker.asked(JSON.parse(Buffer.concat(pieces).toString()) as Parameters<Maker["asked"]>[0]);
      response.setHeader("content-type", "application/json");
      response.end(JSON.stringify(told));
    } catch {
      // Such as the program itself, brought again because the answer to its first coming was lost.
      response.statusCode = 400;
      response.end();
    }
  });
}
