// Removing for good words held here that no other act takes away: why somebody is credited as they are and the name kept
// with it, why a document is relied on, how a source knows, why an address was left visible, and why a hold was ended.
// Each leaves a tombstone; and the text of a prepared case that quoted it goes in the same act.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { draftFor } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { ofDocument } from "./acks.ts";
import { gather } from "./carried.ts";
import { type Contribution, Credits, contributionsOf, keyOfCredit } from "./credit-rows.ts";
import { mineOf, writeCredit } from "./credits.ts";
import { editionKey, isOut } from "./editions.ts";
import { accept, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import { entered, isSession, reasonOf } from "./sight.ts";
import { preparedOf, settle, standsNow } from "./standing.ts";
import { type PreparingState, runIn, type Shelf } from "./state.ts";
import { ACKNOWLEDGED, CREDIT, EXPUNGING, KNOWS, LEFT_VISIBLE, PREPARATION, WORDS } from "./tables.ts";
import { keyOf } from "./values.ts";

/** One thing to go: the rows of words it has, and what then stands in its place. */
type Going = { readonly owners: readonly string[]; readonly mark: (tx: Transaction) => void };
const nothingMore = (): void => undefined;

const ids = (shelf: Shelf, statement: Parameters<Shelf["rows"]>[0]): readonly string[] =>
  shelf.rows(statement).map(({ id }) => String(id));

/** The words of a credit chosen for an edition, or kept for it from the one before, by whichever members chose it; none
 *  is in force until they choose again. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
function creditGoing(shelf: Shelf, key: string, of: string, members: readonly Actor[] | null): Going {
  const { project } = shelf;
  const own = shelf.rows(
    sql`SELECT credit, member FROM ${CREDIT} WHERE project = ${project} AND edition = ${key} AND contribution = ${of} ORDER BY n`,
  );
  const mine = own.filter(({ member }) => members === null || members.includes(String(member) as Actor));
  const credits = new Credits(shelf, key);
  const kept = (members ?? []).flatMap((member) => {
    const inForce = credits.of({ key: of, member });
    return inForce === null || inForce.kept === null ? [] : [inForce.credit];
  });
  const going = [...new Set([...mine.map(({ credit }) => String(credit)), ...kept])];
  return {
    owners: going.flatMap((credit) => [credit, `${credit}:name`]),
    mark: (tx) => {
      for (const credit of going)
        runIn(tx, sql`UPDATE ${CREDIT} SET level = ${null} WHERE project = ${project} AND credit = ${credit}`);
    },
  };
}

/** What a place holds that the caller may see, or `null` for nothing. */
async function goingAt(shelf: Shelf, ctx: CallContext, place: C.ExpungedPlace): Promise<Going | null> {
  const { project, state } = shelf;
  if (place.at === "hold_ended") {
    const owners = ids(
      shelf,
      sql`SELECT owner AS id FROM ${WORDS} WHERE project = ${project} AND owner = ${`ended:${place.preparation}`}`,
    );
    return owners.length === 0 ? null : { owners, mark: nothingMore };
  }
  const read = draftFor(state.given.caseDrafts, ctx, project, place.draft);
  if (!read.ok) return null;
  const { draft } = read.value;
  switch (place.at) {
    case "credit": {
      const key = editionKey(shelf, draft.draft, draft.stands);
      const of = keyOfCredit(place.for as never);
      if (of === "publishing" || of === "everything_else") return creditGoing(shelf, key, of, null);
      const { documents } = await gather(shelf, ctx, draft);
      const members = contributionsOf(state, ctx, documents.values()).filter((one) => one.key === of);
      // That nobody chose for one the caller may see is not told: it is answered as one removed.
      return members.length === 0
        ? null
        : creditGoing(
            shelf,
            key,
            of,
            members.map(({ member }) => member),
          );
    }
    case "acknowledgment": {
      const owners = ids(
        shelf,
        sql`SELECT a.ack AS id FROM ${ACKNOWLEDGED} AS a JOIN ${WORDS} AS w ON w.project = a.project AND w.owner = a.ack WHERE a.project = ${project} AND a.draft = ${draft.draft} AND a.thing = ${ofDocument(place.document)}`,
      );
      return owners.length === 0 ? null : { owners, mark: nothingMore };
    }
    case "how_they_know": {
      const owners = ids(
        shelf,
        sql`SELECT k.said AS id FROM ${KNOWS} AS k JOIN ${WORDS} AS w ON w.project = k.project AND w.owner = k.said WHERE k.project = ${project} AND k.draft = ${draft.draft} AND k.material = ${place.material}`,
      );
      return owners.length === 0 ? null : { owners, mark: nothingMore };
    }
    case "left_visible": {
      const owners = ids(
        shelf,
        sql`SELECT l.left_id AS id FROM ${LEFT_VISIBLE} AS l JOIN ${WORDS} AS w ON w.project = l.project AND w.owner = l.left_id WHERE l.project = ${project} AND l.draft = ${draft.draft} AND l.document = ${place.document}`,
      );
      return owners.length === 0 ? null : { owners, mark: nothingMore };
    }
  }
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function groundRefused(
  state: PreparingState,
  ground: ExpungeGround,
): "ground_incomplete" | C.DemandKindUnlisted | null {
  if (ground.ground === "court_order" && ground.order.trim() === "") return "ground_incomplete";
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKinds().includes(ground.demandKind) ? null : "demand_kind_unlisted";
}

type Refused = "ground_incomplete" | "hold_in_place" | "hold_unknown";
type Why = { readonly ground: ExpungeGround; readonly reason: string; readonly by: Actor; readonly hold: HoldAnswer };

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function expungeIn(
  tx: Transaction,
  shelf: Shelf,
  going: readonly Going[],
  kinds: readonly string[],
  { ground, reason, by, hold }: Why,
): Outcome<true, Refused> {
  const { project, state } = shelf;
  for (const { owners, mark } of going) {
    for (const owner of owners) {
      const gone = expunge(tx, WORDS, { project, owner }, ground, by, hold);
      if (!gone.ok) {
        if (gone.code === "ground_incomplete" || gone.code === "hold_in_place" || gone.code === "hold_unknown")
          return refuse(gone.code);
        // A credit at a level that names nobody keeps no name.
        if (runIn(tx, sql`SELECT owner FROM ${WORDS} WHERE project = ${project} AND owner = ${owner}`).length > 0)
          throw new TypeError(`case-preparation: an expunging was refused (${gone.code})`);
      }
    }
    mark(tx);
  }
  // A case whose text may hold what is gone is void by it, and its text goes with it.
  for (const row of runIn(tx, sql`SELECT * FROM ${PREPARATION} WHERE project = ${project} AND stands = 'held'`)) {
    const one = preparedOf(row);
    const now = standsNow(shelf, one);
    if (now.is === "void") settle(tx, shelf, one, now);
  }
  const [last] = runIn(tx, sql`SELECT max(position) AS position FROM ${EXPUNGING} WHERE project = ${project}`);
  const position = Math.max(Number(last?.position ?? 0) + 1, state.now());
  const found = hold.stands === false ? "none" : hold.stands === null ? "unknown" : "in_place";
  runIn(
    tx,
    sql`INSERT INTO ${EXPUNGING} (project, position, places, ground, reason, by_actor, at, hold) VALUES (${project}, ${position}, ${keyOf(kinds)}, ${keyOf(ground)}, ${reason}, ${by}, ${state.instant()}, ${found})`,
  );
  return accept(true);
}

// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const expungeRun: RunOf<typeof C.expungeFromPreparation> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const place = entered(state, ctx, args.project);
  if (place === null) return refuse("project_unknown");
  if (!place.isOwner) return refuse("not_an_owner");
  const places = args.places as readonly C.ExpungedPlace[];
  if (places.length === 0) return refuse("arguments_malformed");
  const ground = args.ground as ExpungeGround;
  const wrong = groundRefused(state, ground);
  if (wrong !== null) return refuse(wrong);
  const reason = reasonOf(state, args.reason);
  if (reason === null) return refuse("text_malformed");
  const { shelf } = place;
  const going: Going[] = [];
  for (const one of new Map(places.map((named) => [keyOf(named), named])).values()) {
    const found = await goingAt(shelf, ctx, one);
    if (found === null) return refuse("nothing_there");
    going.push(found);
  }
  const done = await askHold(shelf.store, { form: "bundle", bundle: shelf.project }, (hold) =>
    shelf.transact(ctx.caller, (tx) =>
      expungeIn(
        tx,
        shelf,
        going,
        places.map(({ at }) => at),
        { ground, reason, by: ctx.caller, hold },
      ),
    ),
  );
  return done.ok ? accept({ expunged: going.length }) : done;
};

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expungeMineRun: RunOf<typeof C.expungeMyCredit> = async (state, ctx, args) => {
  const found = await mineOf(state, ctx, args.on);
  if (!found.ok)
    return found.code === "not_in_the_case" || found.code === "not_an_owner"
      ? refuse("nothing_there")
      : refuse(found.code);
  const { shelf, key, one } = found.value;
  const ground = args.ground as ExpungeGround;
  const wrong = groundRefused(state, ground);
  if (wrong !== null) return refuse(wrong);
  const reason = reasonOf(state, args.reason);
  if (reason === null) return refuse("text_malformed");
  const going = creditGoing(shelf, key, one.key, [ctx.caller]);
  if (going.owners.length === 0) return refuse("nothing_there");
  const done = await askHold(shelf.store, { form: "bundle", bundle: shelf.project }, (hold) =>
    shelf.transact(ctx.caller, (tx) => {
      const gone = expungeIn(tx, shelf, [going, noneInForce(shelf, key, one)], ["my_credit"], {
        ground,
        reason,
        by: ctx.caller,
        hold,
      });
      return gone;
    }),
  );
  return done.ok ? accept({ expunged: true as const }) : done;
};
/** Puts no level in force for an edition still to be published, so that none is kept from the one before either. */
const noneInForce = (shelf: Shelf, key: string, one: Contribution): Going => ({
  owners: [],
  mark: (tx) => {
    if (!isOut(shelf, key)) writeCredit(tx, shelf, key, one, { level: null, name: null, reason: null });
  },
});
