// What is told on the side of a conflict that stands, once a document that the other side was in is expunged whole. The
// conflict goes with that document from everybody (`expunge.ts`), and the mark it made with it, so whoever saw the two is
// told that something went from here, and the day: by the conflict's rows until they are removed and by a row of `STOOD`
// after, which `leftBy` makes alike. It is never which conflict, nor what the other side said.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { bundlesGaveWay, expungedAt, heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  type Candidate,
  candidateHeld,
  candidatesIn,
  isNoConflict,
  isUnpurged,
  seesWhole,
  standingOf,
  tableDocuments,
} from "./candidate.ts";
import { isGone, isOfParty, namesOf, standsFor, togetherOf } from "./given-way.ts";
import { nameText } from "./gone.ts";
import { markOf } from "./marking.ts";
import { kindOf, otherName, thingOf } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { type ContradictionState, runIn } from "./state.ts";
import { EXPUNGED, RUN, SIDE, STOOD, TAKEN } from "./tables.ts";
import { bit, idOf, json, textOrNull } from "./values.ts";

type Told = "marks" | "walks";
/** What a call had of the conflict there: one that sees `question`, which it was taken up as, and no later one; or, by
 *  `null`, one that sees none. */
type Seen = { readonly question: string | null } & Readonly<Record<Told, boolean>>;
/** What one conflict leaves on one side. */
type Stood = {
  readonly node: string;
  readonly goesWith: string;
  /** The side, a conclusion without its digest, which may not outlast it. */
  readonly side: C.Side;
  readonly readIn: Id<string>;
  readonly seenBy: readonly Id<string>[];
  readonly projects: readonly string[];
  readonly at: Instant;
  readonly isOfParty: boolean;
  readonly views: readonly Seen[];
  /** Of an amount in a table, which may stand by another document of it: a digest of the other side's name. */
  readonly other: string | null;
};

const named = (side: C.Side): C.Side => {
  if (!("conclusion" in side)) return side;
  const { question, project, version } = side.conclusion;
  return { conclusion: { question, project, version } } as C.Side;
};
const nameOf = (side: C.Side): string => nameText(named(side) as C.SideNamed);

/** What a call had of a conflict on one of its sides, by which of its questions it sees, the last first. */
// canon:m3nb22 — A count is a disclosure
function viewsOf(state: ContradictionState, one: Candidate, name: C.SideName): readonly Seen[] {
  const whole = Eyes.whole(state);
  // One that is neither open nor concluded decides nothing for who sees it (`takenUpAs`).
  const taken = state
    .rows(sql`SELECT question FROM ${TAKEN} WHERE candidate = ${one.id} ORDER BY n DESC`)
    .filter((row) => ["open", "concluded"].includes(String(whole.question(String(row.question))?.state)));
  const joins = thingOf(one.a) !== thingOf(one.b);
  const later = new Set<string>();
  return [...taken.map((row) => String(row.question)), null].map((question) => {
    const eyes = Eyes.whole(state, new Set(later));
    if (question !== null) later.add(question);
    const walks = joins && standingOf(eyes, one).state !== "dismissed";
    return { question, marks: markOf(eyes, { one, name }) !== null, walks };
  });
}

/** Whether a document that the table of an amount was declared from stands. */
const isStated = (state: ContradictionState, { data_table: table }: Row): boolean =>
  table != null &&
  state.given
    .tables(null, String(table) as never)
    .some(({ passage }) => heldAndVisible(state.given.record, state.given.whole(), idOf(passage.document)).ok);
/** What a conflict leaves on each side of it that stands, a document that it was in being gone; nothing where none is,
 *  or something that it stood on was purged. Of several gone it went with the first. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function leftBy(state: ContradictionState, one: Candidate): readonly Stood[] {
  if (isNoConflict(one) || !isUnpurged(state, one)) return [];
  const { record } = state.given;
  const rows = state.rows(sql`SELECT * FROM ${SIDE} WHERE candidate = ${one.id} ORDER BY side`);
  const own = rows.flatMap((row) => textOrNull(row.document) ?? []);
  const [went] = [...new Set([...own, ...tableDocuments(state, one)])]
    .map((document) => ({ document: idOf(document), at: expungedAt(record, idOf(document)) }))
    .filter(({ at }) => at !== null)
    .sort((x, y) => Date.parse(String(x.at)) - Date.parse(String(y.at)) || (x.document < y.document ? -1 : 1));
  if (went === undefined) return [];
  const run = one.hides ? state.row(sql`SELECT project FROM ${RUN} WHERE thing = ${one.id}`) : null;
  // One that only a hidden project saw, which isn't held here, was nobody's.
  if (one.hides && run?.project == null) return [];
  const projects = [...rows.map((row) => row.project), run?.project].flatMap((each) => textOrNull(each) ?? []);
  const things = rows.flatMap(({ question, document, norm }) => [question, document, norm]);
  const seenBy = [...new Set(things.flatMap((each) => textOrNull(each) ?? []))].filter((id) => id !== went.document);
  const isTabled = rows.some((row) => row.data_table !== null);
  return rows.flatMap((row): readonly Stood[] => {
    const own = textOrNull(row.document);
    const isOwnGone = own !== null && expungedAt(record, idOf(own)) !== null;
    // An amount stands by another document of its table, and then goes with none.
    if (isOwnGone && !isStated(state, row)) return [];
    const document = isOwnGone ? null : own;
    const name = row.side === "b" ? "b" : "a";
    const views = viewsOf(state, one, name);
    if (!views.some(({ marks, walks }) => marks || walks)) return [];
    const node = thingOf(one[name]);
    return [
      {
        ...{ node, goesWith: document ?? node, side: named(one[name]), readIn: went.document },
        ...{ seenBy: seenBy.map(idOf), projects: [...new Set(projects)], at: one.at },
        ...{ isOfParty: isOfParty(state, one.id), views },
        other: isTabled ? standsFor(state, nameOf(one[otherName(name)])) : null,
      },
    ];
  });
}

/** Keeps what a conflict leaves, in the transaction that removes its rows. */
export function keepStood(state: ContradictionState, tx: Transaction, candidate: string): void {
  const one = candidateHeld(state, candidate);
  if (one === null) return;
  // A digest of a name is under this secret, which none has drawn where no passage was ever a side.
  state.drawPassageKey(tx);
  for (const each of leftBy(state, one)) {
    const isOld = "passage" in each.side && isGone(state, each.side.passage.document, each.at);
    const side = JSON.stringify(isOld ? { ...each.side, went: true } : each.side);
    runIn(
      tx,
      sql`INSERT INTO ${STOOD} (node, goes_with, kind, side, read_in, seen_by, projects, at, party, views, other) VALUES (${each.node}, ${each.goesWith}, ${kindOf(each.side)}, ${side}, ${each.readIn}, ${JSON.stringify(each.seenBy)}, ${JSON.stringify(each.projects)}, ${each.at}, ${each.isOfParty ? 1 : 0}, ${JSON.stringify(each.views)}, ${each.other})`,
    );
  }
}
/** A side as a row keeps it: `went` where its address is one that stands for the old one. */
type SideKept = C.Side & { readonly went?: true };
const sideRead = ({ went: _went, ...side }: SideKept): C.Side => side as C.Side;
const stoodRead = (row: Row): Stood => ({
  node: String(row.node),
  goesWith: String(row.goes_with),
  side: sideRead(json(row.side)),
  readIn: idOf(row.read_in),
  seenBy: json(row.seen_by),
  projects: json(row.projects),
  at: String(row.at) as Instant,
  isOfParty: bit(row.party),
  views: json(row.views),
  other: textOrNull(row.other),
});

type Went = { readonly document: Id<string>; readonly until: string };
/** The rows of passages of a letter that went with a file of it, and are named by their old address still. */
export const stoodIn = (state: ContradictionState, { document, until }: Went): readonly Row[] =>
  state
    .rows(sql`SELECT n, side, at FROM ${STOOD} WHERE goes_with = ${document} AND kind = 'passage' ORDER BY n`)
    .filter(({ side, at }) => json<SideKept>(side).went !== true && Date.parse(String(at)) <= Date.parse(until));
/** Puts what stands for the address of each in its place, as `takeOut` does for a side. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function renameStood(state: ContradictionState, tx: Transaction, went: Went): void {
  for (const row of stoodIn(state, went)) {
    const { passage } = json<{ readonly passage: { readonly document: string; readonly address: string } }>(row.side);
    const side = { passage: { ...passage, address: standsFor(state, passage.address) }, went: true };
    runIn(tx, sql`UPDATE ${STOOD} SET side = ${JSON.stringify(side)} WHERE n = ${Number(row.n)}`);
  }
}

// ---- what is told ----

/** What is left by the conflicts whose rows wait to be removed. A caller that a text may be kept from is told of none,
 *  here or below, since nothing tells any more whether the document that went held one. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function stoodHere(eyes: Eyes): readonly Stood[] {
  const { state } = eyes;
  if (!isAsked(eyes)) return [];
  return candidatesIn(state, [...bundlesGaveWay(state.given.record, eyes.ctx)]).flatMap((id) => {
    const one = candidateHeld(state, id);
    return one === null ? [] : leftBy(state, one);
  });
}

/** Whether a conflict between the same two is there for the call, raised again since one of them is an amount that
 *  another document of its table still states. */
function standsAgain(eyes: Eyes, { side, other }: Stood): boolean {
  const { state } = eyes;
  if (other === null) return false;
  const its = nameOf(side);
  return state
    .rows(
      sql`SELECT * FROM ${SIDE} WHERE kind = 'amount' AND candidate IN (SELECT candidate FROM ${SIDE} WHERE question = ${thingOf(side)} OR document = ${thingOf(side)} OR norm = ${thingOf(side)} OR fact = ${thingOf(side)}) ORDER BY candidate`,
    )
    .some((row) => {
      const one = candidateHeld(state, String(row.candidate));
      if (one === null || isNoConflict(one) || !seesWhole(eyes, one)) return false;
      return (["a", "b"] as const).some(
        (name) => nameOf(one[name]) === its && standsFor(state, nameOf(one[otherName(name)])) === other,
      );
    });
}

/** Whether the call sees the side; or, of an amount or a rule that its owner answers no more, the letter that it went
 *  with a file of, which nothing but this row tells now. */
const seesSide = (eyes: Eyes, { side, goesWith, at }: Stood): boolean =>
  eyes.sees(side) || (!eyes.whole.sees(side) && isGone(eyes.state, goesWith, at) && eyes.thing(goesWith));

/** What the call is told of one: what it could see as it went, had there and may see now. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
function toldOf(eyes: Eyes, stood: Stood, as: Told): readonly RemovedNote[] {
  const { store, record } = eyes.state.given;
  if (!eyes.isToldAll || !seesSide(eyes, stood)) return [];
  const had = stood.views.find(({ question }) => question === null || eyes.thing(question));
  if (had?.[as] !== true || !stood.projects.every((project) => eyes.reads(project))) return [];
  if (standsAgain(eyes, stood)) return [];
  return removedNotes(
    { store, record, tables: EXPUNGED },
    eyes.ctx,
    { of: idOf(stood.node), field: "conflicts" },
    {
      holds: "several",
      rests: [{ readIn: [stood.readIn], seenBy: stood.seenBy, at: stood.at }],
      about: stood.isOfParty ? "party" : "other",
    },
  );
}

/** Whether what is beside a side is beside what is asked of, as `sidedBy`, `amountsOn` and `lostOn` tell it. */
function isBeside(eyes: Eyes, { side, goesWith, at }: Stood, asked: C.SideRestedOn, amounts: boolean): boolean {
  if ("rule" in asked && asked.rule.portion === null) return "rule" in side && side.rule.norm === asked.rule.norm;
  const one = asked as C.Side;
  if (nameOf(one) === nameOf(side)) return true;
  if ("conclusion" in one && "claim" in side)
    return side.claim.question === one.conclusion.question && side.claim.version === one.conclusion.version;
  if (!("passage" in one) || !("passage" in side || (amounts && "amount" in side))) return false;
  const { state, whole } = eyes;
  const { document } = one.passage;
  if ("passage" in side) {
    if (side.passage.document !== document) return false;
    const names = new Set(namesOf(state, side.passage).map(({ address }) => address));
    if (namesOf(state, one.passage).some(({ address }) => names.has(address))) return true;
  }
  if ("amount" in side ? eyes.restsOn(one, side) : eyes.isWithin(side, one)) return true;
  // Two that went with one file of a letter may have overlapped.
  const isLetters = isGone(state, document, at) && whole.placeOf(one) === null;
  return isLetters && goesWith === document && !whole.isHeld(side);
}

/** What the call is told went from beside a side with a document that is gone, `here` being what still waits. With
 *  `amounts`, of a passage what went from the amounts read from it too. */
export function stoodBeside(
  eyes: Eyes,
  here: readonly Stood[],
  asked: C.SideRestedOn,
  amounts: boolean,
): readonly RemovedNote[] {
  if (!isAsked(eyes)) return [];
  const node = "rule" in asked ? asked.rule.norm : thingOf(asked as C.Side);
  const ofAmounts = amounts && "passage" in asked ? "amount" : "";
  const kept = eyes.state
    .rows(sql`SELECT * FROM ${STOOD} WHERE node = ${node} OR kind = ${ofAmounts} ORDER BY n`)
    .map(stoodRead);
  return togetherOf(
    [...here, ...kept].filter((one) => isBeside(eyes, one, asked, amounts)).map((one) => toldOf(eyes, one, "marks")),
  );
}
/** The same, of the conflicts by which a thing was joined to another. */
export function stoodAt(eyes: Eyes, node: string): readonly RemovedNote[] {
  if (!isAsked(eyes)) return [];
  const kept = eyes.state.rows(sql`SELECT * FROM ${STOOD} WHERE node = ${node} ORDER BY n`).map(stoodRead);
  const here = stoodHere(eyes).filter((one) => one.node === node);
  return togetherOf([...here, ...kept].map((one) => toldOf(eyes, one, "walks")));
}
const isAsked = (eyes: Eyes): boolean => eyes.isToldAll && bundlesGaveWay(eyes.state.given.record, eyes.ctx).size > 0;
