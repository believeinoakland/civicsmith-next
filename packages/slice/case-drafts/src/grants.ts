// Letting a named person outside the team read a draft: making a grant with its one secret, ending one, and the roster.
import { bounds, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import { type Instant, instantAt, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, allocateId, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  type Draft,
  endGrant,
  endOf,
  entered,
  isSession,
  liveGrants,
  nextIn,
  reach,
  readDraft,
  saidBy,
} from "./drafts.ts";
import { GRANT_ID } from "./ids.ts";
import { nameOf } from "./judge.ts";
import { DRAFT_LIMITS, DRAFTS_PAGE_MAX } from "./limits.ts";
import { accept, must, refuse } from "./outcome.ts";
import { afterIn, positionIn } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { type DraftsState, runIn, type Shelf } from "./state.ts";
import { GRANT, SAID, SECRET } from "./tables.ts";
import { isObject, json, keyOf, limitOf, textOrNull } from "./values.ts";

// ---- days, in the team's zone ----

// canon:sqnf2v — No jurisdiction in the product's code
function zoneOf(state: DraftsState): string {
  const zone: unknown = state.given.jurisdiction().view.time_zone;
  return isObject(zone) && typeof zone.value === "string" ? zone.value : "UTC";
}
/** The instant a last day passes, in milliseconds, or `null` for a text that is no day or for one already past. */
function endOfDay(state: DraftsState, day: string): number | null {
  if (!isCalendarDate(day)) return null;
  const zone = zoneOf(state);
  const today = localDay(instantAt(state.now(), "second"), zone);
  if (typeof today !== "string" || day < today) return null;
  const covered = bounds({ value: day, precision: "day", zone });
  const end = "latest" in covered && covered.latest !== null ? Date.parse(covered.latest) : Number.NaN;
  return Number.isNaN(end) ? null : end;
}

// ---- the secret ----

/** What is kept of a secret: a digest that holds it to its grant and its project. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export const digestOf = ({ project, grant, secret }: C.LinkPresented): Sha256Hex =>
  sha256(keyOf(["civicsmith-review-secret/1", project, grant, secret]));

const drawSecret = (state: DraftsState): C.ReviewSecret => state.draw(32) as C.ReviewSecret;

// ---- the acts ----

export function grantShown(shelf: Shelf, row: Row, stands: C.DraftStands): C.GrantShown {
  const id = String(row.grant_id) as C.GrantId;
  return {
    grant: id,
    recipient: saidBy(shelf, id),
    removed: row.removed === null ? null : json(row.removed),
    by: String(row.made_by) as Actor,
    at: String(row.made_at) as Instant,
    lastDay: textOrNull(row.last_day),
    ended: endOf(shelf, row, stands),
  };
}

// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
// canon:v97yv2 — At the export and the grant, the member is told what leaves cannot be revoked, and the grant can
export const grantRun: RunOf<typeof C.grantReview> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, GRANTS);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const recipient = nameOf(state, args.recipient);
  if (recipient === null) return refuse("text_malformed");
  const ends = args.lastDay === null ? null : endOfDay(state, args.lastDay);
  if (args.lastDay !== null && ends === null) return refuse("day_malformed");
  if (liveGrants(shelf, draft).length >= DRAFT_LIMITS.liveGrants) return refuse("too_many");
  const secret = drawSecret(state);
  const of = draft.stands.as === "new_case" ? null : draft.stands;
  const id = shelf.write(ctx.caller, (tx) => {
    const { project } = shelf;
    const grant = must(allocateId(tx, GRANT_ID, new Date(state.now()).getUTCFullYear(), null), "a grant's id");
    runIn(
      tx,
      sql`INSERT INTO ${GRANT} (project, grant_id, draft, n, made_by, made_at, last_day, ends_ms, case_id, edition) VALUES (${project}, ${grant}, ${draft.id}, ${nextIn(tx, shelf, "grant")}, ${ctx.caller}, ${state.instant()}, ${args.lastDay}, ${ends}, ${of?.case ?? null}, ${of?.edition ?? 1})`,
    );
    runIn(tx, sql`INSERT INTO ${SAID} (project, said, words) VALUES (${project}, ${grant}, ${recipient})`);
    const digest = digestOf({ project, grant, secret });
    runIn(tx, sql`INSERT INTO ${SECRET} (project, grant_id, digest) VALUES (${project}, ${grant}, ${digest})`);
    return grant;
  });
  const row = grantRow(shelf, id);
  if (row === null) throw new TypeError("case-drafts: a grant made is not held");
  return accept({
    grant: grantShown(shelf, row, draft.stands),
    secret,
    told: "what_leaves_cannot_be_revoked" as const,
  });
};
export const GRANTS = ["session", "owner", "shared", "unpublished", "afoot"] as const;

export const grantRow = (shelf: Shelf, id: string): Row | null =>
  shelf.row(sql`SELECT * FROM ${GRANT} WHERE project = ${shelf.project} AND grant_id = ${id}`);

/** The draft a grant is of. */
export function draftGranted(shelf: Shelf, row: Row): Draft {
  const draft = readDraft(shelf, String(row.draft));
  if (draft === null) throw new TypeError("case-drafts: a grant stands with no draft");
  return draft;
}

export const revokeRun: RunOf<typeof C.revokeReview> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const place = entered(state, ctx, args.project);
  const row = place === null ? null : grantRow(place.shelf, args.grant);
  if (place === null || row === null) return refuse("grant_unknown");
  if (!place.isOwner) return refuse("not_an_owner");
  const { shelf } = place;
  const { stands } = draftGranted(shelf, row);
  const ended = shelf.write(ctx.caller, (tx) =>
    endGrant(tx, shelf, row, stands, { how: "revoked", by: ctx.caller, at: state.instant() }),
  );
  return accept({ ...grantShown(shelf, row, stands), ended });
};

// canon:y3k3tk — The record says who was granted a read and when each grant was withdrawn, not that a file left
export const grantsRun: RunOf<typeof C.grants> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ["session"]);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const list = ["grants", shelf.project, draft.id];
  const after = afterIn(list, args.after);
  if (!after.ok) return after;
  const most = limitOf(args.limit, DRAFTS_PAGE_MAX);
  const rows = shelf.rows(
    sql`SELECT * FROM ${GRANT} WHERE project = ${shelf.project} AND draft = ${draft.id} AND (${after.value} IS NULL OR n < ${after.value}) ORDER BY n DESC LIMIT ${most + 1}`,
  );
  const page = rows.slice(0, most);
  const last = rows.length > most ? page.at(-1) : undefined;
  return accept({
    items: page.map((row) => grantShown(shelf, row, draft.stands)),
    next: last === undefined ? null : positionIn(list, Number(last.n)),
  });
};
