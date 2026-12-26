// What owners say of the numbers of a case, or of a finding, in a team's copy put back. Each statement is kept first, where
// members read it, and only then is the package told whose numbers they are (`SAID_MOVES`).
import type { ArgumentsMalformed, NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import { type Id, type Instant, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { DOCKET_PAGE_MAX, DOCKET_TEXT_MAX, type TextMalformed } from "@civicsmith/slice-docket";
import { INQUIRY_ID } from "@civicsmith/slice-inquiry";
import {
  type NumbersStand,
  type NumbersUnsure,
  type PublishedPosition,
  type SignerNotOwner,
  settleNumbers,
} from "@civicsmith/slice-public-docket";
import {
  CASE_KIND,
  editionsOf,
  editionsOfFinding,
  publishedEdition,
  settleFinding,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { given } from "./prepare.ts";
import { giveReason, isSession, moved, owns, runIn, SAID_MOVES, type State, sees, takeReason } from "./state.ts";
import { NUMBERS, REASONS } from "./tables.ts";
import { lastNamed } from "./unsure.ts";
import { accept, digestOf, fact, must, refuse, refuseWith, type Told } from "./values.ts";

type Said = C.NumbersSaid["said"];
type Refused = Told<ArgumentsMalformed | NotASession | NotAnOwner | NumbersUnsure | TextMalformed>;
type Result<T> = { readonly ok: true; readonly value: T } | Refused;
/** What was said, as `numbers` holds it. */
type Stated = {
  readonly case_id: string | null;
  readonly finding: string | null;
  readonly edition: number | null;
  readonly edition_sha256: string | null;
  readonly entry: number | null;
  readonly entry_sha256: string | null;
  readonly later: string | null;
};
const NONE: Stated = {
  case_id: null,
  finding: null,
  edition: null,
  edition_sha256: null,
  entry: null,
  entry_sha256: null,
  later: null,
};
const FIELDS = Object.keys(NONE) as readonly (keyof Stated)[];

/** The latest statement about the same numbers, where a stopped call left it and it is this very one. */
function leftOf(state: State, ctx: CallContext, stated: Stated, project: string, why: string): Said | null {
  const { case_id, finding } = stated;
  const [row] = state.rows(
    sql`SELECT n.*, r.words FROM ${NUMBERS} n LEFT JOIN ${REASONS} r ON r.kind = 'numbers' AND r.which = n.said WHERE n.case_id IS ${case_id} AND n.finding IS ${finding} ORDER BY n.n DESC LIMIT 1`,
  );
  const isSame =
    row?.state === "said" &&
    row.by_actor === ctx.caller &&
    row.project === project &&
    row.words === why &&
    FIELDS.every((field) => row[field] === stated[field]);
  return isSame ? (String(row.said) as Said) : null;
}
/** A name for a statement that tells nothing of how many there are. */
function newName(state: State): Said {
  const bytes = new Uint8Array(16);
  state.given.randomness.fill(bytes);
  return [...bytes].map((one) => one.toString(16).padStart(2, "0")).join("") as Said;
}
function keepIn(state: State, tx: Transaction, ctx: CallContext, said: Said, one: Stated, project: string): void {
  const [most] = runIn(tx, sql`SELECT max(n) AS n FROM ${NUMBERS}`);
  runIn(
    tx,
    sql`INSERT INTO ${NUMBERS} (n, said, case_id, finding, project, edition, edition_sha256, entry, entry_sha256, later, by_actor, at, state) VALUES (${Number(most?.n ?? 0) + 1}, ${said}, ${one.case_id}, ${one.finding}, ${project}, ${one.edition}, ${one.edition_sha256}, ${one.entry}, ${one.entry_sha256}, ${one.later}, ${ctx.caller}, ${state.instant()}, ${moved(SAID_MOVES, "none", "kept")})`,
  );
}

/** Keeps what an owner says, tells the package below, and keeps that it has it; or takes back what was kept where that
 *  refuses. */
// canon:xx89t3 — Every authored act is attributed
function settle<T>(
  state: State,
  ctx: CallContext,
  { project, why, stated }: { readonly project: string; readonly why: string; readonly stated: Stated },
  below: () =>
    | { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly code: SignerNotOwner | NumbersUnsure },
): Result<{ readonly said: Said; readonly value: T }> {
  const left = leftOf(state, ctx, stated, project, why);
  const said = left ?? newName(state);
  if (left === null)
    state.transact(ctx, (tx) => {
      keepIn(state, tx, ctx, said, stated, project);
      return accept(giveReason(tx, { kind: "numbers", which: said, project }, why));
    });
  const settled = below();
  if (!settled.ok) {
    moved(SAID_MOVES, "said", "refused");
    state.transact(ctx, (tx) => {
      runIn(tx, sql`DELETE FROM ${NUMBERS} WHERE said = ${said}`);
      return accept(takeReason(tx, "numbers", said));
    });
    if (settled.code === "signer_not_owner") return refuse("not_an_owner", { items: [project as Id<string>] });
    const { edition, entry, finding } = stated;
    return refuseWith(
      settled.code,
      [...(edition === null ? [] : [fact("edition", edition)]), ...(entry === null ? [] : [fact("entry", entry)])],
      finding === null ? [] : [finding as Id<string>],
    );
  }
  moved(SAID_MOVES, "said", "has_it");
  state.transact(ctx, (tx) =>
    accept(void runIn(tx, sql`UPDATE ${NUMBERS} SET state = 'settled' WHERE said = ${said} AND state = 'said'`)),
  );
  return accept({ said, value: settled.value });
}

/** Who may say it, and why they say so. */
function judged(state: State, ctx: CallContext, project: string, why: string): Result<string> {
  if (!owns(state, ctx.caller, project)) return refuse("not_an_owner", { items: [project as Id<string>] });
  return given("why", why, DOCKET_TEXT_MAX.reason) as Result<string>;
}

/** Whose numbers they are: of what is published here a project that published it, whatever the caller gave, and of anything
 *  else the caller's word. A reason is held under it, and a litigation hold asked of it. Of a finding that several
 *  published it is the one given where that is of these, or else one that the caller owns. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function projectOf(state: State, ctx: CallContext, given: string, published: readonly Id<string>[]): Id<string> {
  const [first] = published;
  if (first === undefined || published.some((one) => one === given)) return given as Id<string>;
  return published.find((one) => owns(state, ctx.caller, one)) ?? first;
}
function projectOfCase(state: State, of: Id<"CASE">): readonly Id<string>[] {
  const { publication } = state.given;
  const newest = editionsOf(publication, of).at(-1);
  if (newest === undefined) return [];
  return [must(publishedEdition(publication, { case: of, edition: newest.edition }), "an edition listed").project];
}
function projectsOfFinding(state: State, finding: Id<"INQ">): readonly Id<string>[] {
  const projects = new Set<Id<string>>();
  let after: PublishedPosition | null = null;
  do {
    const page: ReturnType<typeof editionsOfFinding> = editionsOfFinding(
      state.given.publication,
      finding,
      null,
      after,
      DOCKET_PAGE_MAX,
    );
    for (const one of page.items) projects.add(one.project);
    after = page.next;
  } while (after !== null);
  return [...projects];
}

type Numbered = { readonly number: number; readonly sha256: string } | null;
type CaseSaid = {
  readonly case: string;
  readonly project: string;
  readonly edition: Numbered;
  readonly entry: Numbered;
  readonly why: string;
};
type Known = { readonly number: number; readonly sha256: Sha256Hex } | null;
/** A number with its text's digest, `undefined` where that is no digest. */
function known(one: Numbered): Known | undefined {
  if (one === null) return null;
  const digest = digestOf(one.sha256);
  return digest === null ? undefined : { number: one.number, sha256: digest };
}

// canon:krb8v7 — A published case is revised only as a new edition
export async function settleCaseRun(state: State, ctx: CallContext, asked: CaseSaid) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const of = parseId(CASE_KIND, asked.case);
  const [edition, entry] = [known(asked.edition), known(asked.entry)];
  if (!of.ok || edition === undefined || entry === undefined) return refuse("arguments_malformed");
  const project = projectOf(state, ctx, asked.project, projectOfCase(state, of.value));
  const why = judged(state, ctx, project, asked.why);
  if (!why.ok) return why;
  // Said to be less than it is, its number would be given again, to an entry that other rows are of.
  const named = await lastNamed(state, ctx, of.value);
  if (named > (entry?.number ?? 0)) return refuseWith("numbers_unsure", [fact("entry", named)]);
  const stated = {
    ...NONE,
    case_id: of.value,
    edition: edition?.number ?? null,
    edition_sha256: edition?.sha256 ?? null,
    entry: entry?.number ?? null,
    entry_sha256: entry?.sha256 ?? null,
  };
  const settled = settle<NumbersStand>(state, ctx, { project, why: why.value, stated }, () =>
    settleNumbers(state.given.publicDocket, { case: of.value, project }, { edition, entry }, ctx.caller),
  );
  return settled.ok ? accept({ said: settled.value.said, stand: settled.value.value }) : settled;
}

type FindingSaid = {
  readonly finding: string;
  readonly project: string;
  readonly later: readonly { readonly edition: number; readonly sha256: string }[];
  readonly why: string;
};
// canon:6cn64k — A finding serves many cases, and a project may span several
export async function settleFindingRun(state: State, ctx: CallContext, asked: FindingSaid) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const finding = parseId(INQUIRY_ID, asked.finding);
  const later: { edition: number; sha256: Sha256Hex }[] = [];
  for (const { edition, sha256 } of asked.later) {
    const digest = digestOf(sha256);
    if (digest === null) return refuse("arguments_malformed");
    later.push({ edition, sha256: digest });
  }
  if (!finding.ok) return refuse("arguments_malformed");
  const project = projectOf(state, ctx, asked.project, projectsOfFinding(state, finding.value));
  const why = judged(state, ctx, project, asked.why);
  if (!why.ok) return why;
  const stated = { ...NONE, finding: finding.value, later: JSON.stringify(later) };
  const settled = settle(state, ctx, { project, why: why.value, stated }, () =>
    settleFinding(state.given.publication, { finding: finding.value, project }, later, ctx.caller),
  );
  return settled.ok ? accept({ said: settled.value.said }) : settled;
}

// ---- what was said ----

/** Whether a call is told of a statement: everybody of what is published here, and of anything else who sees the project
 *  given with it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function isTold(state: State, ctx: CallContext, row: Row): boolean {
  const { publication } = state.given;
  const isPublished =
    row.case_id !== null
      ? editionsOf(publication, String(row.case_id) as Id<"CASE">).length > 0
      : editionsOfFinding(publication, String(row.finding) as Id<"INQ">, null, null, 1).items.length > 0;
  return isPublished || sees(ctx, String(row.project) as Id<string>);
}
const numbered = (number: unknown, sha256: unknown): Known =>
  number === null ? null : { number: Number(number), sha256: String(sha256) as Sha256Hex };
const shown = (row: Row): C.NumbersSaid => ({
  said: String(row.said) as Said,
  of:
    row.case_id !== null
      ? {
          case: String(row.case_id) as Id<"CASE">,
          edition: numbered(row.edition, row.edition_sha256),
          entry: numbered(row.entry, row.entry_sha256),
        }
      : { finding: String(row.finding) as Id<"INQ">, later: JSON.parse(String(row.later)) },
  why: row.words === null ? null : String(row.words),
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
});

/** How many statements are read at a time until a page is full. */
const BATCH = 50;
export async function numbersSaidRun(
  state: State,
  ctx: CallContext,
  { after, limit }: { readonly after: string | null; readonly limit: number },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  let before = Number.MAX_SAFE_INTEGER;
  if (after !== null) {
    const [row] = state.rows(sql`SELECT * FROM ${NUMBERS} WHERE said = ${after}`);
    if (row === undefined || !isTold(state, ctx, row)) return refuse("position_malformed");
    before = Number(row.n);
  }
  const most = Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), DOCKET_PAGE_MAX) : 1;
  const items: C.NumbersSaid[] = [];
  while (items.length <= most) {
    const rows = state.rows(
      sql`SELECT n.*, r.words FROM ${NUMBERS} n LEFT JOIN ${REASONS} r ON r.kind = 'numbers' AND r.which = n.said WHERE n.n < ${before} ORDER BY n.n DESC LIMIT ${BATCH}`,
    );
    items.push(...rows.filter((row) => isTold(state, ctx, row)).map(shown));
    if (rows.length < BATCH) break;
    before = Number(rows.at(-1)?.n);
  }
  const page = items.slice(0, most);
  return accept({ items: page, next: items.length > most ? String(page.at(-1)?.said) : null });
}
