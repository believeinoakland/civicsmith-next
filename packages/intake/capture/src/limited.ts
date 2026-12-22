// What is limited to named projects: who holds it, and may open it to the team, hand it on or be asked for it; and what
// may still be limited though the team could see it.
import type { ConfidentialReader } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ItemOutcome } from "@civicsmith/kernel-ops";
import {
  heldAndVisible,
  type ReleaseJudge,
  type RestrictionJudge,
  releaseRestriction,
  restrictBundles,
} from "@civicsmith/kernel-record";
import type { Actor, PackageName, Row, Transaction } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type {
  BroughtByAnother,
  CannotHold,
  CapturePage,
  Capturing,
  DocumentUnknown,
  HeldOpenly,
  InformationId,
  LimitedAlready,
  LimitedDocument,
  LimitRefused,
  MayOpen,
  NotLimited,
  NotTheReceiver,
  OpeningTells,
  PositionMalformed,
  PublicNotLimited,
  RestingReader,
  RestingReaderRegistered,
  RestingReaderUnexpected,
  RestsElsewhere,
} from "../contract.ts";
import { viewOf } from "./bundle.ts";
import { holding } from "./expunge.ts";
import { noteWith } from "./held.ts";
import { accept, must, refuse } from "./outcome.ts";
import { documentRow, holderOf, limitedTo, sees } from "./sight.ts";
import { add, CaptureState, idOf, nextTurn, runIn } from "./state.ts";
import {
  ACCOUNT,
  ARRIVAL,
  ASIDE,
  CANDIDATE,
  CONFIDED,
  DOCUMENT,
  ENTRY,
  LINK_SAID,
  MATCHED,
  ORIGIN,
  REDACTION,
  WEIGHING,
} from "./tables.ts";
import { oneSentence, pageOf } from "./values.ts";

type Items = { readonly items?: readonly Id<string>[] };

// ---- who holds it ----

/** Whether a member may open a limited document: who holds it, and nobody else, once they have left too. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const releaseJudge =
  (state: CaptureState): ReleaseJudge =>
  (ctx, bundle) =>
    holds(state, ctx, bundle);

/** Whether a member may have a document limited that is open: they hold it, or something it was cut or copied from. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restrictionJudge =
  (state: CaptureState): RestrictionJudge =>
  (ctx, bundle) => {
    let row = documentRow(state, bundle);
    while (row !== null && holderOf(row) !== ctx.caller)
      row = row.made === "redacted" || row.made === "container" ? documentRow(state, String(row.parent)) : null;
    return row !== null;
  };

function holds(state: CaptureState, ctx: CallContext, document: string): boolean {
  const row = documentRow(state, document);
  return row !== null && holderOf(row) === ctx.caller;
}

/** Whether the call may open a document. */
const mayOpen = (state: CaptureState, ctx: CallContext, document: string): boolean =>
  limitedTo(state, document) !== null && holds(state, ctx, document);

/** The limited documents that the files of an archive are held as, at any depth. */
function insideOf(state: CaptureState, document: string, found: Set<string> = new Set()): ReadonlySet<string> {
  for (const row of state.rows(sql`SELECT filed FROM ${ENTRY} WHERE document = ${document} AND filed IS NOT NULL`)) {
    const filed = String(row.filed);
    if (found.has(filed) || filed === document) continue;
    if (limitedTo(state, filed) !== null) found.add(filed);
    insideOf(state, filed, found);
  }
  return found;
}

/** Keeps a member's act on a document that is limited, or was. */
function confide(
  state: CaptureState,
  tx: Transaction,
  document: string,
  act: "limited" | "opened" | "handed",
  by: Actor,
  reason: string,
  to: Actor | null = null,
): void {
  const turn = nextTurn(tx, CONFIDED, document);
  add(tx, CONFIDED, { document, turn, act, by_member: by, to_member: to, at: state.instant(), reason });
}

// ---- opening it ----

export function openEach(
  state: CaptureState,
  ctx: CallContext,
  documents: readonly string[],
  reason: string,
): readonly ItemOutcome<
  { readonly opened: readonly InformationId[] },
  DocumentUnknown | NotLimited | NotTheReceiver
>[] {
  return documents.map((document) => {
    const item = idOf(document);
    if (!sees(state, ctx, document)) return { item, outcome: refuse("document_unknown") };
    if (limitedTo(state, document) === null) return { item, outcome: refuse("not_limited") };
    if (!mayOpen(state, ctx, document)) return { item, outcome: refuse("not_the_receiver") };
    const each = [document, ...insideOf(state, document)].filter((one) => mayOpen(state, ctx, one));
    const opened = state.write(ctx.caller, (tx) => each.map((one) => openOne(state, tx, ctx, one, reason)));
    return { item, outcome: accept({ opened }) };
  });
}

/** Opens one limited document to the team, in the caller's transaction. */
function openOne(
  state: CaptureState,
  tx: Transaction,
  ctx: CallContext,
  document: string,
  reason: string,
): InformationId {
  must(
    releaseRestriction(state.given.record, tx, ctx, { bundle: document as Id<string>, reason: oneSentence(reason) }),
    "the opening of a limited document",
  );
  confide(state, tx, document, "opened", ctx.caller, reason);
  // What it may be compared with, and linked to, is judged anew.
  runIn(tx, sql`UPDATE ${DOCUMENT} SET limited = 0, derive_due = ${state.now()} WHERE document = ${document}`);
  return idOf<"INFO">(document);
}

// ---- handing it on ----

/** What stands with a limited document in one member's hands: itself, the files cut from it, and the limited redacted
 *  copies made from any of them, each held by whoever holds it. */
function standingWith(state: CaptureState, document: string): readonly string[] {
  const holder = holderOf(documentRow(state, document) as Row);
  const found = [document, ...insideOf(state, document)];
  for (const one of found) {
    const copies = state.rows(sql`SELECT document FROM ${DOCUMENT} WHERE parent = ${one} AND made = 'redacted'`);
    for (const { document: copy } of copies)
      for (const each of [String(copy), ...insideOf(state, String(copy))]) if (!found.includes(each)) found.push(each);
  }
  return found.filter((one) => {
    const row = documentRow(state, one);
    return row !== null && holderOf(row) === holder && limitedTo(state, one) !== null;
  });
}

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export function handEach(
  state: CaptureState,
  ctx: CallContext,
  documents: readonly string[],
  to: Actor,
  reason: string,
): readonly ItemOutcome<
  { readonly handed: readonly InformationId[] },
  DocumentUnknown | NotLimited | NotTheReceiver | CannotHold
>[] {
  const { activeMember, joined } = state.given;
  return documents.map((document) => {
    const item = idOf(document);
    const view = sees(state, ctx, document) ? viewOf(state, ctx, document) : null;
    if (view === null) return { item, outcome: refuse("document_unknown") };
    if (view.restrictedTo === null) return { item, outcome: refuse("not_limited") };
    if (!holds(state, ctx, document)) return { item, outcome: refuse("not_the_receiver") };
    // Only of a project the caller sees is it said who takes part in it.
    const reads = view.restrictedTo.some((project) => joined(project, to));
    if (to === ctx.caller || activeMember(to) !== true || !reads) return { item, outcome: refuse("cannot_hold") };
    const each = standingWith(state, document);
    state.write(ctx.caller, (tx) => {
      for (const one of each) {
        confide(state, tx, one, "handed", ctx.caller, reason, to);
        runIn(tx, sql`UPDATE ${DOCUMENT} SET held_by = ${to} WHERE document = ${one}`);
      }
    });
    return { item, outcome: accept({ handed: each.map((one) => idOf<"INFO">(one)) }) };
  });
}

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export function heldInConfidence(capturing: Capturing): ConfidentialReader {
  const state = CaptureState.of(capturing);
  return async (member) => {
    const isHeld = (row: Row | null): boolean => row !== null && Number(row.limited) === 1 && holderOf(row) === member;
    // A file still in its archive's hands is part of that one piece.
    return state
      .rows(sql`SELECT * FROM ${DOCUMENT} WHERE limited = 1 AND coalesce(held_by, brought_by) = ${member}`)
      .filter((row) => !(row.made === "container" && isHeld(documentRow(state, String(row.parent))))).length;
  };
}

// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export function whoMayOpen(
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
): Outcome<MayOpen | null, DocumentUnknown> {
  const state = CaptureState.of(capturing);
  const row = sees(state, ctx, document) ? documentRow(state, document) : null;
  if (row === null) return refuse("document_unknown");
  if (limitedTo(state, document) === null) return accept(null);
  const holder = holderOf(row);
  const active = state.given.activeMember(holder);
  return accept({
    caller: ctx.class === "interface" && ctx.session !== null && active === true && holder === ctx.caller,
    ask: active === false ? "nobody" : holder,
  });
}

// ---- limiting what the team could see ----

export function registerRestingReader(
  capturing: Capturing,
  owner: PackageName,
  reader: RestingReader,
): Outcome<true, RestingReaderRegistered | RestingReaderUnexpected> {
  const state = CaptureState.of(capturing);
  if (!state.given.resting.includes(owner)) return refuse("resting_reader_unexpected");
  if (state.resting.has(owner)) return refuse("resting_reader_registered");
  state.resting.set(owner, reader);
  return accept(true);
}

/** One document to be limited, and the member who brought in what it is or was made from. */
type Made = { readonly row: Row; readonly giver: string };

/** Everything open that is limited with a document: itself, every file cut from it, and every redacted copy made from
 *  any of them, with what was cut from that. A copy, and what was cut from it, is the giving of whoever approved it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function madeFrom(state: CaptureState, document: string): ReadonlyMap<string, Made> {
  const found = new Map<string, Made>();
  const waiting: { readonly document: string; readonly giver: string | null }[] = [{ document, giver: null }];
  for (let one = waiting.pop(); one !== undefined; one = waiting.pop()) {
    const known = found.has(one.document) || limitedTo(state, one.document) !== null;
    const row = known ? null : documentRow(state, one.document);
    if (row === null) continue;
    const giver = one.giver ?? String(row.brought_by);
    found.set(one.document, { row, giver });
    const copies = state.rows(
      sql`SELECT document FROM ${DOCUMENT} WHERE parent = ${one.document} AND made = 'redacted'`,
    );
    const files = state.rows(
      sql`SELECT document FROM ${DOCUMENT} WHERE parent = ${one.document} AND made = 'container' UNION SELECT filed FROM ${ENTRY} WHERE document = ${one.document} AND filed IS NOT NULL`,
    );
    for (const copy of copies) waiting.push({ document: String(copy.document), giver: null });
    for (const file of files) waiting.push({ document: String(file.document), giver });
  }
  return found;
}

/** The ways a document comes in that say that it was not published: handed over, made in person, and cut or made from
 *  what was. */
const NOT_PUBLIC: readonly string[] = ["given", "pulled", "in_person", "unpacked", "redacted"];

type WhyOpen = PublicNotLimited | BroughtByAnother | HeldOpenly;

/** Why one of the documents to be limited stays open, or `null`: it was published, another member brought it in too, or
 *  the team holds its bytes in a document that is none of them. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function staysOpen(
  state: CaptureState,
  ctx: CallContext,
  tx: Transaction,
  { row, giver }: Made,
  among: ReadonlySet<string>,
): { readonly why: WhyOpen; readonly items: readonly Id<string>[] } | null {
  const document = String(row.document);
  const own: readonly string[] = [giver, ctx.caller];
  const arrivals = runIn(tx, sql`SELECT came, address, by_member FROM ${ARRIVAL} WHERE document = ${document}`);
  const itself = [idOf<string>(document)];
  if (arrivals.some((one) => one.address !== null || !NOT_PUBLIC.includes(String(one.came))))
    return { why: "public_not_limited", items: itself };
  if (arrivals.some((one) => one.came !== "redacted" && !own.includes(String(one.by_member))))
    return { why: "brought_by_another", items: itself };
  const open = holding(state, tx, String(row.capture)).filter(
    (one) => !among.has(one) && limitedTo(state, one) === null,
  );
  return open.length === 0 ? null : { why: "held_openly", items: open.map((one) => idOf(one)) };
}

/** What of the packages above rests on one of the documents outside the projects named, or `null` where one of those
 *  packages cannot tell. */
function restingAbove(
  state: CaptureState,
  documents: readonly Id<string>[],
  within: readonly Id<string>[],
): readonly Id<string>[] | null {
  const found: Id<string>[] = [];
  for (const owner of state.given.resting) {
    let answer: readonly Id<string>[] | null = null;
    try {
      answer = state.resting.get(owner)?.(documents, within) ?? null;
    } catch {
      // A reader that throws cannot tell, and its error goes no further.
    }
    if (answer === null) return null;
    found.push(...answer);
  }
  return found;
}

/** That something outside those projects may rest on one of the documents. It is the one place where that is said: in
 *  one code, whether something the member sees rests on it, something they don't, or it can't be told, with only what
 *  they see named. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:m3nb22 — A count is a disclosure
const restsElsewhere = (state: CaptureState, ctx: CallContext, by: readonly Id<string>[]) =>
  refuse("rests_elsewhere", {
    items: [...new Set(by)].filter((one) => heldAndVisible(state.given.record, ctx, one).ok),
  });

type LimitCode =
  DocumentUnknown | LimitedAlready | NotTheReceiver | LimitRefused | BroughtByAnother | HeldOpenly | RestsElsewhere;

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function limitAll(
  state: CaptureState,
  ctx: CallContext,
  documents: readonly string[],
  projects: readonly string[],
  reason: string,
): Outcome<{ readonly limited: readonly InformationId[]; readonly othersMayHaveRead: true }, LimitCode, Items> {
  const each = [...new Set(documents)];
  for (const document of each) {
    const items = [idOf<string>(document)];
    if (!sees(state, ctx, document)) return refuse("document_unknown", { items });
    if (limitedTo(state, document) !== null) return refuse("limited_already", { items });
    if (!holds(state, ctx, document)) return refuse("not_the_receiver", { items });
  }
  type Limited = { readonly limited: readonly InformationId[]; readonly othersMayHaveRead: true };
  return state.commit(ctx.caller, (tx): Outcome<Limited, LimitCode, Items> => {
    const made = new Map(each.flatMap((document) => [...madeFrom(state, document)]));
    const among = new Set(made.keys());
    for (const one of made.values()) {
      const open = staysOpen(state, ctx, tx, one, among);
      if (open !== null) return refuse(open.why, { items: open.items });
    }
    const bundles = [...among].map((one) => idOf<"INFO">(one));
    const restrictedTo = projects as readonly Id<string>[];
    const above = restingAbove(state, bundles, restrictedTo);
    if (above === null || above.length > 0) return restsElsewhere(state, ctx, above ?? []);
    const done = restrictBundles(state.given.record, tx, ctx, {
      bundles,
      restrictedTo,
      projects: state.given.everyProject(),
      reason: oneSentence(reason),
    });
    if (!done.ok) {
      switch (done.code) {
        case "restriction_cited":
          return restsElsewhere(state, ctx, done.citedBy ?? []);
        case "restriction_malformed":
        case "restriction_unseen":
        case "restriction_not_project":
        case "projects_unreadable":
          return refuse(done.code);
        default:
          throw new TypeError(`capture: the limiting of a document was refused (${done.code})`);
      }
    }
    for (const document of bundles) {
      confide(state, tx, document, "limited", ctx.caller, reason);
      // A copy another member made is then held by whoever holds what it was made from.
      runIn(
        tx,
        sql`UPDATE ${DOCUMENT} SET limited = 1, held_by = ${ctx.caller}, derive_due = ${state.now()} WHERE document = ${document}`,
      );
    }
    return accept({ limited: bundles, othersMayHaveRead: true as const });
  });
}

// ---- what is limited, as it is told ----

/** What opening a document tells the team besides its bytes. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function tellsOf(state: CaptureState, row: Row): readonly OpeningTells[] {
  const document = String(row.document);
  const has = (statement: Parameters<CaptureState["row"]>[0]): boolean => state.row(statement) !== null;
  const came = state
    .rows(sql`SELECT DISTINCT came FROM ${ARRIVAL} WHERE document = ${document}`)
    .map((one) => String(one.came));
  const some = (...ways: readonly string[]): boolean => came.some((one) => ways.includes(one));
  const reasoned = [ASIDE, ORIGIN, MATCHED, LINK_SAID, CANDIDATE, REDACTION].some((table) =>
    has(sql`SELECT document FROM ${table} WHERE document = ${document} LIMIT 1`),
  );
  const cut = row.made === "container";
  const told: readonly (readonly [OpeningTells, boolean])[] = [
    ["giver", cut || some("given", "pulled")],
    ["receiver", true],
    ["custody", cut || some("given", "in_person")],
    ["note", noteWith(state, document) !== null],
    ["name", row.name !== null],
    ["setting", cut || some("in_person")],
    ["accounts", has(sql`SELECT document FROM ${ACCOUNT} WHERE document = ${document} LIMIT 1`)],
    [
      "reasons",
      reasoned ||
        has(sql`SELECT document FROM ${WEIGHING} WHERE document = ${document} AND reason IS NOT NULL LIMIT 1`),
    ],
    ["releases", true],
    ["container", cut],
    ["files", insideOf(state, document).size > 0],
  ];
  return told.filter(([, holds]) => holds).map(([what]) => what);
}

// canon:wtjztg — The evidence stays shared, with named exceptions
export function limitedDocuments(
  state: CaptureState,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<CapturePage<LimitedDocument>, PositionMalformed> {
  let from = Number.MAX_SAFE_INTEGER;
  if (after !== null) {
    const last = sees(state, ctx, after) ? documentRow(state, after) : null;
    if (last === null) return refuse("position_malformed");
    from = Number(last.seq);
  }
  const rows = state.rows(sql`SELECT * FROM ${DOCUMENT} WHERE limited = 1 AND seq < ${from} ORDER BY seq DESC`);
  return accept(
    pageOf(
      rows,
      limit,
      (row): LimitedDocument | null => {
        const document = String(row.document);
        const view = sees(state, ctx, document) ? viewOf(state, ctx, document) : null;
        if (view === null || view.restrictedTo === null) return null;
        return {
          document: idOf<"INFO">(document),
          limitedTo: view.restrictedTo,
          receivedBy: String(row.brought_by) as Actor,
          at: String(row.entered) as Instant,
          holder: state.given.activeMember(holderOf(row)) === false ? null : holderOf(row),
          mayOpen: mayOpen(state, ctx, document),
          tells: tellsOf(state, row),
        };
      },
      (row) => String(row.document),
    ),
  );
}
