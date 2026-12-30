// The conflicts that went since a side was purged or expunged: what is kept of each, which names nothing, so that
// whoever published a case can tell what a disclosure of it may have been of.
import { canonicalJson, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  actsOn,
  type Candidate,
  candidateHeld,
  candidateRead,
  candidatesIn,
  isNoConflict,
  seesWhole,
  standingOf,
} from "./candidate.ts";
import { namesOf as passageNames } from "./given-way.ts";
import { isPlural, isTeams } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { ContradictionState, runIn } from "./state.ts";
import { CANDIDATE, CHANGED, LOST, LOST_SIDE, SIDE } from "./tables.ts";
import { bit, idOf, json, plain, textOrNull } from "./values.ts";
import { WAYS } from "./ways.ts";

type Kept = Pick<C.ConflictGone, "changes" | "wasOwed">;
export const nameText = (name: C.SideNamed): string => canonicalJson(plain(name));
/** What is kept of a name: nobody who tries what a passage may have said can tell by it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const digestOf = (secret: string, name: string): string => sha256(canonicalJson([secret, name]));

/** What a side is known by. The documents are those it was in as it was raised, and all that its table was declared
 *  from, held or not. */
function namesOf(state: ContradictionState, id: string, name: C.SideName, side: C.Side): readonly C.SideNamed[] {
  const row = state.row(sql`SELECT document, data_table FROM ${SIDE} WHERE candidate = ${id} AND side = ${name}`);
  const [document, table] = [textOrNull(row?.document), textOrNull(row?.data_table)];
  const declared =
    table === null ? [] : state.given.tables(null, table as never).map(({ passage }) => passage.document);
  const documents = [...new Set([...(document === null ? [] : [document]), ...declared])].map(idOf);
  if ("conclusion" in side) {
    const { question, project, version } = side.conclusion;
    return [{ conclusion: { question, project, version } }];
  }
  if ("claim" in side) return [side];
  const what = "passage" in side ? "passage" : "amount" in side ? "amount" : "rule";
  const within = "rule" in side ? [idOf(side.rule.norm), ...documents] : documents;
  return [side, ...within.map((one) => ({ in: one, what }) as const)];
}

/** What is kept of a conflict that goes; `null` for one that no case had to disclose. Its rows may lack what was done
 *  through a question that was purged, which shows in more changes than what is held of it accounts for. */
// canon:8ghvb1 — Undetermined is a first-class answer
function keptOf(whole: Eyes, one: Candidate): Kept | null {
  const { state } = whole;
  const changes = state
    .rows(sql`SELECT position, at FROM ${CHANGED} WHERE candidate = ${one.id} ORDER BY position`)
    .map((row) => ({ position: Number(row.position) as C.ContradictionPosition, at: String(row.at) as Instant }));
  const acts = actsOn(state, one.id);
  const isAllHeld = changes.length > 0 && changes.length <= 1 + acts.length;
  const isDuty = isTeams(one.a) && isTeams(one.b) && one.label !== "undetermined" && !isPlural(one.a, one.b);
  const wasEver = isDuty || acts.some(({ did, said }) => WAYS[did].makesDuty || said.turnedOut === "irreconcilable");
  if (isAllHeld && !wasEver) return null;
  const { weight, decided } = standingOf(whole, one);
  // Where it stood is what was told last: a side that is gone may have changed what it would be now.
  const { state: stood } = one.told;
  if (stood === "dismissed") return { changes, wasOwed: false };
  if (stood !== "resolved") return { changes, wasOwed: weight === "duty" };
  return { changes, wasOwed: isAllHeld && decided !== null ? decided.said.turnedOut === "irreconcilable" : null };
}

/** Whether everybody could have been told of a conflict. */
const isAnybodys = (one: Candidate): boolean => !one.hides && !isNoConflict(one);
/** Keeps that a conflict went, once: as this package hears of it, though its removal waits, or as its rows are removed,
 *  from when on nothing here names it. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export function noteLost(state: ContradictionState, tx: Transaction, id: string, as: "waits" | "removed"): void {
  const one = candidateHeld(state, id);
  const isNoted = state.row(sql`SELECT 1 AS held FROM ${LOST} WHERE candidate = ${id}`) !== null;
  const kept = one === null || isNoted || !isAnybodys(one) ? null : keptOf(Eyes.whole(state), one);
  if (one !== null && kept !== null) {
    const { changes, wasOwed } = kept;
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${LOST} (candidate, changes, owed, raised, went) VALUES (${id}, ${JSON.stringify(changes)}, ${wasOwed === null ? null : Number(wasOwed)}, ${one.at}, ${state.instant()}) RETURNING n`,
    );
    const secret = state.secretIn(tx);
    for (const side of ["a", "b"] as const)
      for (const name of namesOf(state, id, side, one[side]))
        runIn(
          tx,
          sql`INSERT OR IGNORE INTO ${LOST_SIDE} (named, lost, side) VALUES (${digestOf(secret, nameText(name))}, ${Number(row?.n)}, ${side})`,
        );
  }
  if (as === "removed") runIn(tx, sql`UPDATE ${LOST} SET candidate = NULL WHERE candidate = ${id}`);
}

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export function conflictsGone(
  contradictions: C.Contradictions,
  named: readonly C.SideNamed[],
): readonly C.ConflictGone[] {
  const state = ContradictionState.of(contradictions);
  // A passage that went with a letter's file before the letter did is kept by the name that stood for it.
  const byText = new Map(
    named.flatMap((name) => {
      const all = "passage" in name ? passageNames(state, name.passage).map((passage) => ({ passage })) : [name];
      return all.map((one) => [nameText(one), name] as const);
    }),
  );
  const secret = state.secretHeld();
  // With no secret nothing was ever kept of a conflict that went.
  const byDigest = new Map(secret === null ? [] : [...byText].map(([text, name]) => [digestOf(secret, text), name]));
  const noted = state
    .rows(
      sql`SELECT * FROM ${LOST} WHERE n IN (SELECT lost FROM ${LOST_SIDE} WHERE named IN (SELECT value FROM json_each(${JSON.stringify([...byDigest.keys()])}))) ORDER BY n`,
    )
    .map((row): C.ConflictGone => {
      const sides = state.rows(sql`SELECT named, side FROM ${LOST_SIDE} WHERE lost = ${Number(row.n)} ORDER BY named`);
      const of = (name: C.SideName) =>
        sides.filter(({ side }) => side === name).flatMap((one) => byDigest.get(String(one.named)) ?? []);
      return {
        a: of("a"),
        b: of("b"),
        changes: json(row.changes),
        wasOwed: row.owed === null ? null : bit(row.owed),
        raised: String(row.raised) as Instant,
        went: String(row.went) as Instant,
      };
    });
  // One whose side is gone is answered to nobody from then on, before this package hears of it.
  const whole = Eyes.whole(state);
  const unheard = candidatesNamed(state, named).flatMap((one): readonly C.ConflictGone[] => {
    if (!isAnybodys(one) || seesWhole(whole, one)) return [];
    const of = (name: C.SideName) =>
      namesOf(state, one.id, name, one[name]).flatMap((each) => byText.get(nameText(each)) ?? []);
    const [a, b] = [of("a"), of("b")];
    const kept = a.length + b.length === 0 ? null : keptOf(whole, one);
    return kept === null ? [] : [{ a, b, ...kept, raised: one.at, went: null }];
  });
  return [...noted, ...unheard];
}
/** The candidates that a side of may be known by one of some names, but those already noted as gone. */
function candidatesNamed(state: ContradictionState, named: readonly C.SideNamed[]): readonly Candidate[] {
  const of = (read: (name: C.SideNamed) => string | null) => JSON.stringify([...new Set(named.map(read))]);
  const questions = of((name) =>
    "claim" in name ? name.claim.question : "conclusion" in name ? name.conclusion.question : null,
  );
  const norms = of((name) => ("rule" in name ? name.rule.norm : "in" in name ? name.in : null));
  const facts = of((name) => ("amount" in name ? name.amount : null));
  const documents = named.flatMap((name) =>
    "passage" in name ? [name.passage.document as string] : "in" in name ? [name.in] : [],
  );
  const within = JSON.stringify(candidatesIn(state, [...new Set(documents)]));
  return state
    .rows(
      sql`SELECT * FROM ${CANDIDATE} WHERE gave_way = 0 AND candidate NOT IN (SELECT candidate FROM ${LOST} WHERE candidate IS NOT NULL) AND candidate IN (SELECT candidate FROM ${SIDE} WHERE question IN (SELECT value FROM json_each(${questions})) UNION SELECT candidate FROM ${SIDE} WHERE norm IN (SELECT value FROM json_each(${norms})) UNION SELECT candidate FROM ${SIDE} WHERE fact IN (SELECT value FROM json_each(${facts})) UNION SELECT value FROM json_each(${within})) ORDER BY n`,
    )
    .map((row) => candidateRead(state, row));
}
