// What the cases share: a published case, a filing on it, and an entry asked for, prepared, signed and sent.
import { NS_DOCKET } from "@civicsmith/found-signatures";
import { type FilingStated, fileToDocket, readFiling } from "@civicsmith/slice-docket";
import { type PublishedEntry, docketOf as publicDocket } from "@civicsmith/slice-publication";
import { bytesOf, TIPS, value, type World } from "@civicsmith/world";
import { type Paper, published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { keyOf, sign } from "@civicsmith/world/keys";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import {
  DOCKET_SIGNING_PACKAGE,
  type EntryAsked,
  type EntryPrepared,
  type ListingAsked,
  type Placed,
  placeEntry,
  prepareEntry,
  type WithdrawalAsked,
} from "../../contract.ts";
import { State } from "../../src/state.ts";
import { signingOf } from "./world.ts";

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
/** Files as a member who joined nothing; `not_told` where the document came more than once, or more than one filing rests
 *  on it, and they can't tell which arrival this one came by. */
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
export const stands = async (w: World, filing: string) => (await w.done("ann", readFiling, { filing })).stands;

/** What an owner signs, over the statement they were given. */
export async function signs<A extends EntryAsked>(w: World, asked: A, by = "ann") {
  const prepared = await prepares(w, asked, by);
  const signature = await sign(await keyOf(w, by), NS_DOCKET, bytesOf(prepared.statement));
  return { asked, text: prepared.text, signature, prepared };
}
export const sent = <A>({ asked, text, signature }: { asked: A; text: string; signature: string }) => ({
  asked,
  text,
  signature,
});
export const places = async (w: World, asked: ListingAsked, by = "ann"): Promise<Placed> =>
  w.done(by, placeEntry, sent(await signs(w, asked, by)));
export const withdrawal = (of: string): WithdrawalAsked => ({
  place: "withdrawal",
  case: of,
  editions: 1,
  reason: "We misread the minutes.",
});
/** The items of one kind that this package puts before a member. */
export const itemsOf = async (w: World, who: string, kind: string) =>
  (await w.items(who, DOCKET_SIGNING_PACKAGE)).filter((one) => one.kind.id === kind);
/** The package's own state, for a case that cuts a write off. */
export const stateOf = (w: World): State => State.of(signingOf(w));

/** The public docket, as anyone reads it. */
export const inPublic = (w: World, of: string): readonly PublishedEntry[] =>
  value(publicDocket(publicationOf(w), of as never, null, 200)).items;
export const kindsOf = (w: World, of: string) => inPublic(w, of).map(({ kind }) => kind);
