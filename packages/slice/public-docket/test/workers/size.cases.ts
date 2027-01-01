// The size that an entry states is held to the published file, before the entry can be placed.
import { casesObject } from "@civicsmith/workers-test/cases";
import { readyEntry } from "../../contract.ts";
import {
  captured,
  caseId,
  clearing,
  entryOf,
  file,
  publish,
  REPLY,
  refused,
  response,
  value,
  world,
} from "./support.ts";

export const Cases = casesObject({
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  "an entry that states another size than its file has isn't placed, and one that states none is": async (state) => {
    const w = await world(state);
    const of = caseId(1);
    publish(w, of);
    w.editions.stored.set(file(REPLY), { bytes: REPLY.length, removals: 0 });
    const ready = async (bytes: number | null) => {
      const body = { ...response(), captured: captured(REPLY, bytes === null ? {} : { bytes }) } as ReturnType<
        typeof response
      >;
      return readyEntry(w.docket, w.ctx, value(await clearing(w, entryOf(w, of, body))));
    };
    refused(await ready(REPLY.length + 1), "file_not_carried", { file: file(REPLY) });
    value(await ready(REPLY.length));
    value(await ready(null));
  },
});
