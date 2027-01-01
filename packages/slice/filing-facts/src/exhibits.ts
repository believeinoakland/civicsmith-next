// The exhibits: which pieces a text rests on, and how each stands to what the venue asks.
import type { View } from "@civicsmith/found-jurisdictions";
import { gradeOf } from "@civicsmith/intake-capture";
import type { Grade, GradeLetter } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { purgedBundle } from "@civicsmith/kernel-record";
import { earnedBy, materialHeld, type PieceNamed } from "@civicsmith/slice-content";
import { findingStands } from "@civicsmith/slice-determinations";
import { questionOf } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type EvidenceStated, type GradeStated, kindIn } from "./profile.ts";
import { accountOf, actionWhole, determinationFor, restsOf, versionPublished } from "./rests.ts";
import { Eyes } from "./sight.ts";
import { State } from "./state.ts";
import { asJson } from "./values.ts";
import { standardOf } from "./venue.ts";

export const pieceKey = ({ document, address }: PieceNamed): string => canonicalJson(asJson([document, address]));

/** What a piece is graded, and whether another party's copy bears it out. A member's own account is testimony, which no
 *  copy bears out. */
export function gradedPiece(eyes: Eyes, piece: PieceNamed): Pick<C.Exhibit, "grade" | "borneOut"> {
  const { capturing, contents } = eyes.state.given;
  if (materialHeld(contents, piece.document)?.is === "observation") {
    const author = earnedBy(contents, eyes.ctx, [piece])[0]?.author ?? null;
    const grade: Grade | null = author === null ? null : { scale: "testimony", letter: "D", author };
    return { grade, borneOut: false };
  }
  const note = gradeOf(capturing, eyes.ctx, piece.document);
  if (!note.ok) return { grade: null, borneOut: "undetermined" };
  return { grade: { scale: "capture", letter: note.value.letter }, borneOut: note.value.coAttested };
}

const states = (stated: readonly GradeStated[], letter: GradeLetter, borneOut: boolean): boolean =>
  stated.some((one) => one.grade === letter && (one.coattested === undefined || one.coattested === borneOut));
/** How a piece stands to what a venue asks. One that the profile calls contestable is that, though it is accepted too. */
// canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
// canon:q23br9 — The venue sets the standard of evidence, and no action is refused for its evidence grade
function atVenue(asks: EvidenceStated | null, { grade, borneOut }: ReturnType<typeof gradedPiece>) {
  const letter = grade?.letter ?? null;
  if (asks === null || letter === null || borneOut === "undetermined") return "undetermined";
  if (states(asks.contestable ?? [], letter, borneOut)) return "contestable";
  return states(asks.accepts, letter, borneOut) ? "accepted" : "short";
}
const asksOf = (view: View, kind: string | null): EvidenceStated | null =>
  kind === null ? null : (kindIn(view, kind)?.evidence ?? null);

/** Each piece once, in the order given, as the eyes see it, beside what the venue of a kind asks (`standardOf`); one the call may not see is left out, and is withheld. */
export function exhibitsSeen(sight: C.Sight, kind: string | null, pieces: readonly PieceNamed[]) {
  const eyes = Eyes.of(sight);
  const asks = asksOf(eyes.state.given.profiles().view, kind);
  const once = new Map(pieces.map((piece) => [pieceKey(piece), piece] as const));
  const exhibits = [...once.values()].flatMap((piece): readonly C.Exhibit[] => {
    if (!eyes.sees(piece.document)) return [];
    const graded = gradedPiece(eyes, piece);
    return [{ piece, ...graded, atVenue: atVenue(asks, graded) }];
  });
  const standard: C.VenueStandard | null =
    asks === null ? null : { says: asks.standard, accepts: [...new Set(asks.accepts.map((one) => one.grade))] };
  return { exhibits, standard };
}
export const exhibitsFor: typeof C.exhibitsFor = (handle, ctx, action, pieces) => {
  const eyes = Eyes.onNone(State.anew(handle), ctx);
  const spoken = action === null ? null : Eyes.on(eyes.state, ctx, action);
  const seen = exhibitsSeen(eyes, spoken === null ? null : standardOf(spoken), pieces);
  // An id that nobody can say anything of is of something purged, or never named anything.
  const unknown = pieces.some(
    ({ document }) => eyes.went(document) === "untold" && !purgedBundle(eyes.state.given.record, document),
  );
  return { ...seen, withheld: eyes.withheld || (action !== null && spoken?.withheld !== false) || unknown };
};

/** The pieces an account of one of the team's questions rests on. A hunch is no evidence, so what one names is none. */
function piecesIn(state: State, question: Id<string>, version: string | null): readonly PieceNamed[] {
  const account = version === null ? null : accountOf(state, question, version);
  return (account?.legs ?? []).flatMap(({ target, hunch }) =>
    target.kind === "content" && !hunch ? [{ document: target.document, address: target.address }] : [],
  );
}
function piecesOfDetermination(eyes: Eyes, id: string): readonly PieceNamed[] {
  const held = determinationFor(eyes, id);
  if (held === null) return [];
  const rows = held.norms.flatMap((norm) => norm.rows);
  return [
    ...held.act.shownBy,
    ...rows.flatMap(({ requires, did }) => (did !== null && "piece" in did ? [requires, did.piece] : [requires])),
    ...(held.cause?.shownBy ?? []).flatMap((one) => ("piece" in one ? [one.piece] : [])),
  ];
}
/** The pieces that the action of the eyes rests on and that its sentences cite, named by the determinations and the
 *  findings themselves. Of another team's finding there are none. Something among them that the call may not see gives
 *  none, and is withheld. At once, so that the file is made of what stands in its own transaction. */
export function piecesUnder(sight: C.Sight, cites: readonly C.CiteHeld[]): readonly PieceNamed[] {
  const eyes = Eyes.of(sight);
  const { state } = eyes;
  const { determinations, inquiries, whole } = state.given;
  const determination = (id: Id<string>) => (eyes.sees(id) ? piecesOfDetermination(eyes, id) : []);
  const own = eyes.action === null ? [] : restsOf(actionWhole(state, eyes.action.action));
  return [
    ...own.flatMap((on) => {
      if ("determination" in on) return determination(on.determination);
      if (!("question" in on) || !eyes.sees(on.question)) return [];
      const question = questionOf(inquiries, whole(), on.question);
      return question.ok ? piecesIn(state, on.question, question.value.conclusion?.version ?? null) : [];
    }),
    ...cites.flatMap((one) => {
      if ("determination" in one) return determination(one.determination);
      if (!("finding" in one)) return [];
      const { rests } = findingStands(determinations, one.finding);
      if (rests.from === "accepted") return [];
      if (rests.from === "published") return piecesIn(state, rests.finding, versionPublished(state, rests));
      return eyes.sees(rests.finding) ? piecesIn(state, rests.finding, rests.version) : [];
    }),
  ];
}
