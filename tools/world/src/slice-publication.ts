import { startPublishedFamily } from "@civicsmith/world-published";
import { credentialsOf } from "./kernel-credentials.ts";
import { starter, type World } from "./world.ts";

/** The published record and its public docket. */
export const publishedFamilyOf = starter("slice-publication", (w) => {
  // It asks credentials whether a signature's key is the member's.
  credentialsOf(w);
  return startPublishedFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    files: w.files("published"),
    clock: w.clock,
    team: w.team,
    displayName: () => "Oakland Team",
    projects: w.authority.owners,
  });
});
/** The editions, their files and the feed of what moved. */
export const publicationOf = (w: World) => publishedFamilyOf(w).publication;
/** What happened to a published case. */
export const publicDocketOf = (w: World) => publishedFamilyOf(w).docket;
