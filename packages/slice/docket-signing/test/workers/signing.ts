// What the cases share: a published case, a filing on it, and an entry asked for and prepared.
import { type FilingStated, fileToDocket } from "@civicsmith/slice-docket";
import { TIPS, type World } from "@civicsmith/world";
import { type Paper, published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { type EntryAsked, type EntryPrepared, prepareEntry } from "../../contract.ts";

export async function aCase(w: World) {
  const paper: Paper = await bring(w, "The Board approved the lease.\n");
  const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document as never);
  const about = { project: TIPS, question, papers: [paper] };
  return { ...(await published(w, about)), about, paper };
}
export const response = (of: string, over: object = {}): FilingStated =>
  ({
    kind: "response",
    case: of,
    edition: 1,
    reason: "They answered us.",
    from: { who: "subject", name: "the Port Board" },
    received: "2026-12-22",
    origin: "A letter to the team",
    contests: false,
    namesPrivatePerson: false,
    where: { on: "public" },
    inPlaceOf: null,
    homeDetails: "none",
    ...over,
  }) as unknown as FilingStated;
/** Files as a member who joined nothing, and who can't tell which arrival a document that came twice is of. */
export async function files(
  w: World,
  states: FilingStated,
  document: string,
  came: "not_told" | null = null,
): Promise<string> {
  const rests = { document, came };
  return (await w.done("dee", fileToDocket, { states: states as never, rests })).filing;
}
export const prepares = (w: World, asked: EntryAsked, by = "ann"): Promise<EntryPrepared> =>
  w.done(by, prepareEntry, asked);
