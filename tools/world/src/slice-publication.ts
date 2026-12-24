import { PUBLICATION_PACKAGE, startPublication } from "@civicsmith/slice-publication";
import { credentialsOf } from "./kernel-credentials.ts";
import { starter, value } from "./world.ts";

export const publicationOf = starter("slice-publication", (w) => {
  const own = w.holds(PUBLICATION_PACKAGE);
  // It asks credentials whether a signature's key is the member's.
  credentialsOf(w);
  return value(
    startPublication({
      store: own.store,
      record: own.record(),
      ops: own.ops,
      scheduler: own.scheduler,
      files: w.files("published"),
      clock: w.clock,
      team: w.team,
      displayName: () => "Oakland Team",
      projects: w.authority.owners,
    }),
  );
});
