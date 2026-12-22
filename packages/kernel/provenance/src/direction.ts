// What directed a fetch, and who may see it: the readers the packages that keep directing acts register, and a held
// fetch answered as a caller may see it.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type {
  ActReader,
  ActReaderRegistered,
  DirectingActKind,
  Fetch,
  FetchSeen,
  Provenance,
  UnderStandingIntent,
} from "../contract.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";

// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function registerActReader(
  provenance: Provenance,
  kind: DirectingActKind,
  reader: ActReader,
): Outcome<true, ActReaderRegistered> {
  const { actReaders } = Kernel.of(provenance);
  if (actReaders.has(kind)) return refuse("act_reader_registered");
  if (typeof reader !== "function") throw new TypeError("provenance: an act reader is a function");
  actReaders.set(kind, reader);
  return accept(true);
}

const WITHHELD: UnderStandingIntent = Object.freeze({ directed: "standing_intent" });

// Whether a kind's reader says that the call may see the act. A reader that fails has not said so: its error would
// carry what it read to the caller and take every other receipt of the answer with it, so it stops here.
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function readerShows(kernel: Kernel, ctx: CallContext, kind: DirectingActKind, act: Id<string>): boolean {
  try {
    return kernel.actReaders.get(kind)?.(ctx, act) === true;
  } catch {
    return false;
  }
}

/** Answers held fetches as the caller may see them: the directing act only when the reader of its kind says that the
 *  call may see it, and with no reader never. Made per call; each act is asked about once. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function fetchSeenBy(kernel: Kernel, ctx: CallContext): (fetch: Fetch) => FetchSeen {
  const answers = new Map<string, boolean>();
  const maySee = (kind: DirectingActKind, act: Id<string>): boolean => {
    const key = `${kind} ${act}`;
    let answer = answers.get(key);
    if (answer === undefined) {
      answer = readerShows(kernel, ctx, kind, act);
      answers.set(key, answer);
    }
    return answer;
  };
  return (fetch) => {
    const { directedBy } = fetch;
    if (directedBy.directed === "none" || maySee(directedBy.kind, directedBy.act)) return fetch;
    return Object.freeze({ ...fetch, directedBy: WITHHELD });
  };
}
