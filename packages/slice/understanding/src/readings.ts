// What the exported rows name; what is done over the tables once a copy is put back; the two feeds; and what here rests
// on documents about to be limited.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { RestingReader } from "@civicsmith/kernel-passages";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, type ExpungeGround, type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { judgedOn, legsOf, standing } from "./bearings.ts";
import { PACKAGE_NAME, UNDERSTANDING_PAGE_MAX } from "./declare.ts";
import { Look, type Named, namedBy, willLook } from "./named.ts";
import { State } from "./state.ts";
import { ACT, CHANGED, HYPOTHESIS, LOOKED, NAMED, PROPOSAL, TABLES, UNDER_HOLD } from "./tables.ts";
import { accept, limitOf, textOrNull } from "./values.ts";

/** No row names a file, a text or a history of the record's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const UNDERSTANDING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** Nothing is derived. The feeds go on past the last position given, which travels, and the consumer has no position,
 *  so it reads from the start; only what it is to look at is told again, for everything that came. */
export const understandingRebuild: typeof C.understandingRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [LOOKED.name],
    rebuild: () => {
      state.transact(null, (tx) => {
        const held = sql`SELECT bundle FROM ${NAMED} UNION SELECT question FROM ${HYPOTHESIS} UNION SELECT question FROM ${PROPOSAL}`;
        for (const { bundle } of state.rows(held)) willLook(tx, textOrNull(bundle), state.instant());
        return accept(true);
      });
      return null;
    },
  };
};

// ---- the feeds ----

export const understandingChangedAfter: typeof C.understandingChangedAfter = (handle, after, limit) => {
  const changes = State.of(handle)
    .rows(
      sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, UNDERSTANDING_PAGE_MAX)}`,
    )
    .map(
      (row): C.UnderstandingChanged => ({
        position: Number(row.position) as C.UnderstandingPosition,
        did: String(row.did) as C.UnderstandingChanged["did"],
        by: textOrNull(row.by_actor) as Actor | null,
        at: String(row.at) as Instant,
        project: textOrNull(row.project) as Id<string> | null,
        question: textOrNull(row.question) as QuestionId | null,
        of: textOrNull(row.hypothesis) as C.HypothesisId | null,
      }),
    );
  return { changes, next: changes.at(-1)?.position ?? after };
};
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const understandingExpungedUnderHold: typeof C.understandingExpungedUnderHold = (handle, after, limit) => {
  const expunged = State.of(handle)
    .rows(
      sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, UNDERSTANDING_PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.UnderstandingPosition,
      over: textOrNull(row.over_project) as Id<string> | null,
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

// ---- for the packages below ----

/** One of a form that no other kind has is a hypothesis' too where it is malformed, so that none slips by. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export const isHypothesis: typeof C.isHypothesis = (id) => id.startsWith("HYP-");

/** A hypothesis is seen by who sees its question, all it names, and, where it is held for a hidden project, that; so
 *  what somebody outside sees of it is told by how each of these stands with them. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const restingReader =
  (handle: C.Understanding): RestingReader =>
  (documents, within, projects) => {
    const state = State.of(handle);
    const { hidden, record, stands, whole } = state.given;
    const outside = stands({ documents, within, projects });
    const asked = new Set<string>(documents);
    const inside = new Set<string>(within);
    const look = new Look(state, whole());
    let isUnknown = false;
    /** Whether somebody who sees none of the projects sees a thing; `null` where that can't be told. */
    const seenBy = ({ limited, record: id }: Named): boolean | null => {
      if (limited === "purged") return false;
      const isHeld = asked.has(id) || heldAndVisible(record, whole(), id as Id<string>).ok || id.startsWith("ENT-");
      if (!isHeld) return limited === null || limited.some((set) => !set.some((one) => inside.has(one)));
      const how = outside(id as Id<string>);
      return how === null ? null : how !== "hidden";
    };
    /** Whether they see all of these: one that they don't settles it, whatever can't be told of the others. */
    const seenOutside = (things: readonly Named[]): boolean | null => {
      const seen = things.map(seenBy);
      return seen.includes(false) ? false : seen.includes(null) ? null : true;
    };
    const rests: Id<string>[] = [];
    const naming = documents.flatMap((document) =>
      state.rows(
        sql`SELECT DISTINCT h.* FROM ${NAMED} n JOIN ${ACT} a ON a.act = n.owner JOIN ${HYPOTHESIS} h ON h.hypothesis = a.hypothesis WHERE n.record = ${document} AND n.role IN ('from', 'to', 'about', 'weighed', 'leg')`,
      ),
    );
    for (const [id, row] of new Map(naming.map((one) => [String(one.hypothesis) as C.HypothesisId, one]))) {
      const project = textOrNull(row.project);
      const hiding = project === null ? null : hidden(project as Id<string>);
      // One held in a project that is no more is seen by nobody.
      if (project !== null && (hiding === null || (hiding.hidden && inside.has(project)))) continue;
      const question = String(row.question) as QuestionId;
      const acts = state.rows(sql`SELECT act, did FROM ${ACT} WHERE hypothesis = ${id} AND did <> 'bearing'`);
      if (acts.some(({ did }) => did === "withdrawn")) continue;
      const named = acts.flatMap(({ act }) =>
        namedBy(state, NAMED, String(act)).filter(({ role }) => !role.startsWith("finding/")),
      );
      const itself = { held: "bundle", record: question, address: null, limited: null } as const;
      const seen = seenOutside([itself, ...named]);
      if (seen === false) continue;
      const isNamed = (things: readonly Named[]) => things.some((one) => asked.has(one.record));
      const weighs = () =>
        standing(judgedOn(state, legsOf(look, question), id))
          .filter((one) => isNamed(one.named))
          .map((one) => seenOutside(one.named));
      const names = isNamed(named) ? [true] : weighs();
      if (seen === true && names.includes(true)) rests.push(id);
      else isUnknown ||= names.some((one) => one !== false);
    }
    return isUnknown ? null : rests;
  };
