// What the cases of placing share: a published case, a filing on it, and an entry asked for, signed and sent.
import { NS_DOCKET } from "@civicsmith/found-signatures";
import { type PublishedEntry, docketOf as publicDocket } from "@civicsmith/slice-publication";
import { bytesOf, TIPS, value, type World } from "@civicsmith/world";
import { type Paper, published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { keyOf, sign } from "@civicsmith/world/keys";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import {
  DOCKET_PACKAGE,
  type EntryAsked,
  type EntryPrepared,
  type FilingStated,
  fileToDocket,
  type ListingAsked,
  type Placed,
  placeEntry,
  prepareEntry,
  readFiling,
  registerLateDisclosures,
  type WithdrawalAsked,
} from "../../contract.ts";
import { State } from "../../src/state.ts";
import { docketOf } from "./world.ts";

export async function aCase(w: World) {
  const paper: Paper = await bring(w, "The Board approved the lease.\n");
  const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document as never);
  const about = { project: TIPS, question, papers: [paper] };
  const one = await published(w, about);
  return { ...one, about, paper, state: State.of(docketOf(w)) };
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
/** Files as a member who joined nothing. */
export async function files(w: World, states: FilingStated, document: string | null): Promise<string> {
  const rests = document === null ? null : { document };
  return (await w.done("dee", fileToDocket, { states: states as never, rests })).filing;
}
export const stands = async (w: World, filing: string) => (await w.done("ann", readFiling, { filing })).stands;

/** What an owner signs, over the statement they were given. */
export async function signs<A extends EntryAsked>(w: World, asked: A, by = "ann") {
  const prepared: EntryPrepared = await w.done(by, prepareEntry, asked);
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
/** The items of one kind that the docket puts before a member. */
export const itemsOf = async (w: World, who: string, kind: string) =>
  (await w.items(who, DOCKET_PACKAGE)).filter((one) => one.kind.id === kind);
/** Has something say that nothing else came up since a case was signed, so that all is looked for. */
export const nothingLate = (w: World) => value(registerLateDisclosures(docketOf(w), async () => []));
export const withdrawal = (of: string): WithdrawalAsked => ({
  place: "withdrawal",
  case: of,
  editions: 1,
  reason: "We misread the minutes.",
});

/** The public docket, as anyone reads it. */
export const inPublic = (w: World, of: string): readonly PublishedEntry[] =>
  value(publicDocket(publicationOf(w), of as never, null, 200)).items;
export const kindsOf = (w: World, of: string) => inPublic(w, of).map(({ kind }) => kind);
