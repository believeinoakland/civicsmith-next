// What is limited to named projects: who holds it, opening it, handing it on, and limiting what was open. The record
// keeps the restriction and is asked for it each time; who brought a document in and who holds it are kept here.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, ItemOutcome } from "@civicsmith/kernel-ops";
import {
  heldAndVisible,
  type ReleaseJudge,
  type RestrictionJudge,
  readBundle,
  releaseRestriction,
  restrictBundles,
} from "@civicsmith/kernel-record";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { filesCut } from "./archives.ts";
import { markDue } from "./derive.ts";
import { holdersOfBytes } from "./held.ts";
import { documentId } from "./ids.ts";
import { dropEdgesTo, dropEdgesUnseen } from "./links.ts";
import { rowOf, sqlOf, update } from "./rows.ts";
import { arrivalRows, docRow, hasLeft, isActive, limitsOf, limitsShown, ownSession, seenDoc } from "./sight.ts";
import {
  armAll,
  changed,
  inBatches,
  latestAct,
  type Named,
  page,
  type Run,
  type Standing,
  State,
  writeAct,
} from "./state.ts";
import {
  ACCOUNT,
  ACT,
  ARRIVAL,
  type ArrivalRow,
  CANDIDATE,
  COPY_TOLD,
  DOCUMENT,
  type DocRow,
  REDACTION,
  type SweepWhat,
} from "./tables.ts";
import { accept, must, REASON_MAX, refuse, wordsOf } from "./values.ts";

export { registerRestingReader } from "./slots.ts";

type Doc = C.InformationId;

// ---- what was made from what ----

/** One step from each of some documents to others, those that are held alone. */
type Step = (state: State, from: readonly string[]) => readonly Doc[];
const found = (rows: readonly { readonly [name: string]: unknown }[]): readonly Doc[] =>
  rows.map((row) => String(row.document) as Doc);
const step =
  (statement: (batch: readonly string[]) => ReturnType<typeof sqlOf>): Step =>
  (state, from) =>
    inBatches(from, (batch) => found(state.rows(statement(batch))));

const sources: Step = step(
  (batch) => sqlOf`SELECT d.document AS document FROM ${DOCUMENT} AS d JOIN ${ARRIVAL} AS a
    ON a.from_document = d.document WHERE a.document IN ${batch}`,
);
const originals: Step = step(
  (batch) => sqlOf`SELECT d.document AS document FROM ${DOCUMENT} AS d JOIN ${REDACTION} AS r
    ON r.document = d.document WHERE r.approved_as IN ${batch}`,
);
const products: Step = step(
  (batch) => sqlOf`SELECT d.document AS document FROM ${DOCUMENT} AS d JOIN ${ARRIVAL} AS a
    ON a.document = d.document WHERE a.came <> 'register_part' AND a.from_document IN ${batch}`,
);
const registerParts: Step = step(
  (batch) => sqlOf`SELECT d.document AS document FROM ${DOCUMENT} AS d JOIN ${ARRIVAL} AS a
    ON a.document = d.document WHERE a.came = 'register_part' AND a.from_document IN ${batch}`,
);
const approved: Step = step(
  (batch) => sqlOf`SELECT d.document AS document FROM ${DOCUMENT} AS d JOIN ${REDACTION} AS r
    ON r.approved_as = d.document WHERE r.document IN ${batch}`,
);
const containers: Step = step(
  (batch) => sqlOf`SELECT d.document AS document FROM ${DOCUMENT} AS d JOIN ${ARRIVAL} AS a
    ON a.from_document = d.document WHERE a.came = 'unpacked' AND a.document IN ${batch}`,
);
const copied: Step = step(
  (batch) => sqlOf`SELECT d.document AS document FROM ${DOCUMENT} AS d JOIN ${ARRIVAL} AS a
    ON a.document = d.document WHERE a.came = 'redacted' AND a.from_document IN ${batch}`,
);

/** Every document reached from some by any of the steps, at every remove, each once and none of those it starts from. */
function reached(state: State, from: readonly Doc[], ...steps: readonly Step[]): readonly Doc[] {
  const seen = new Set<Doc>(from);
  let edge: readonly Doc[] = from;
  while (edge.length > 0) {
    const next = new Set(steps.flatMap((one) => one(state, edge)).filter((document) => !seen.has(document)));
    for (const document of next) seen.add(document);
    edge = [...next];
  }
  return [...seen].slice(new Set(from).size);
}
/** The held documents cut or made from one, by every arrival and approval, at every remove, with no sight applied. The
 *  part kept of a public register's file is not among them: it is a document that rests on this one. */
const madeInto = (state: State, document: Doc): readonly Doc[] => reached(state, [document], products, approved);

// ---- who holds it, and who may open it ----

const holds = (state: State, ctx: CallContext, document: Id<string>): boolean =>
  ownSession(ctx) && docRow(state, document)?.holder === ctx.caller;
const sees = (state: State, ctx: CallContext, document: Id<string>): boolean =>
  heldAndVisible(state.given.record, ctx, document).ok;

/** Who may open a limited document, and who may limit an open one, as the record asks before it does either: the member
 *  who holds it, in their own session. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const releaseJudge =
  (state: State): ReleaseJudge =>
  (ctx, document) =>
    holds(state, ctx, document);
export const restrictionJudge =
  (state: State): RestrictionJudge =>
  (ctx, document) =>
    holds(state, ctx, document);

/** The limited documents whose bytes would open with a document: itself, and what the files of an archive are held as. */
const opening = (state: State, document: Doc): readonly Doc[] => [
  document,
  ...filesCut(state, document, true).filter((file) => limitsOf(state, file) !== null),
];
/** Whether the caller could open a document they see to the team now, an archive with all its files; `true` for one that
 *  is open. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const mayOpen = (state: State, ctx: CallContext, document: Doc): boolean =>
  limitsOf(state, document) === null ||
  (holds(state, ctx, document) &&
    opening(state, document).every((one) => holds(state, ctx, one) && sees(state, ctx, one)));

/** The member who holds it, until they are known to have left the team: nobody stands in for them then. */
const holderNow = (state: State, { holder }: DocRow): Actor | null =>
  holder === null || hasLeft(state, holder) ? null : holder;

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export const whoMayOpen: typeof C.whoMayOpen = (capturing, ctx, document) => {
  const state = State.of(capturing);
  const row = seenDoc(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  if (limitsOf(state, row.document) === null) return accept(null);
  return accept({ caller: mayOpen(state, ctx, row.document), ask: whomToAsk(state, ctx, row) ?? "nobody" });
};
function whomToAsk(state: State, ctx: CallContext, row: DocRow): Actor | null {
  const holder = holderNow(state, row);
  if (holder === null || holder !== ctx.caller) return holder;
  // Whoever holds an archive is told who holds back a file of it, unless one of them can't be asked: then nobody can.
  const others = opening(state, row.document)
    .map((one) => (sees(state, ctx, one) ? docRow(state, one) : null))
    .filter((one) => one === null || one.holder !== holder)
    .map((one) => (one === null ? null : holderNow(state, one)));
  return others.includes(null) ? null : (others[0] ?? holder);
}

/** Who is told that a document still holds bytes removed elsewhere, with no sight applied: the member, until they are
 *  known to have left the team, or have left every project it is limited to and so see neither it nor what is told. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function holderTold(state: State, document: Doc): C.HolderTold {
  const row = docRow(state, document);
  const limits = limitsOf(state, document);
  const member = row === null ? null : limits === null ? row.received_by : row.holder;
  const sees = limits === null || (member !== null && limits.some((project) => state.given.joined(project, member)));
  if (member !== null && sees && !hasLeft(state, member)) return { member };
  return limits === null ? "administrators" : { ownersOf: limits };
}

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const heldInConfidence: typeof C.heldInConfidence = (capturing) => {
  const state = State.of(capturing);
  return async (member) => {
    try {
      const held = new Set(
        found(state.rows(sql`SELECT document FROM ${DOCUMENT} WHERE holder = ${member} AND limited = 1`)).filter(
          (document) => limitsOf(state, document) !== null,
        ),
      );
      const pieces = [...held].filter(
        (document) => !reached(state, [document], containers).some((archive) => held.has(archive)),
      );
      return pieces.length;
    } catch {
      return null;
    }
  };
};

// ---- the list ----

/** What opening a document would tell the team besides its bytes. An archive's giver, its hops and its note are told to
 *  whoever sees a file cut from it, so they are told of the file too. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
function tellsOf(state: State, ctx: CallContext, row: DocRow): readonly C.OpeningTells[] {
  const { document } = row;
  const own = arrivalRows(state, document);
  const all: readonly ArrivalRow[] = [
    ...own,
    ...reached(state, [document], containers).flatMap((archive) => arrivalRows(state, archive)),
  ];
  const came = (...ways: readonly C.Arrived["came"][]): boolean => all.some((one) => ways.includes(one.came));
  const any = (statement: ReturnType<typeof sql>): boolean => state.rows(statement).length > 0;
  const view = readBundle(state.given.record, ctx, document);
  const tells: Record<C.OpeningTells, boolean> = {
    giver: came("given", "pulled"),
    receiver: true,
    custody: came("given", "in_person", "pulled") || latestAct(state, document, "handed_over") !== null,
    note: all.some((one) => one.note !== null),
    name: row.name !== null,
    setting: came("in_person"),
    accounts: any(sql`SELECT 1 AS found FROM ${ACCOUNT} WHERE document = ${document} LIMIT 1`),
    // The reason for a release, a retiring or a limiting stands in the record's history of the document.
    reasons:
      (view.ok && view.value.state !== "collected") ||
      any(
        sql`SELECT 1 AS found FROM ${ACT} WHERE document = ${document} AND (reason IS NOT NULL OR act = 'limited') LIMIT 1`,
      ) ||
      any(sql`SELECT 1 AS found FROM ${CANDIDATE} WHERE document = ${document} LIMIT 1`) ||
      any(sql`SELECT 1 AS found FROM ${REDACTION} WHERE document = ${document} LIMIT 1`) ||
      any(sql`SELECT 1 AS found FROM ${COPY_TOLD} WHERE document = ${document} LIMIT 1`),
    releases: true,
    container: own.some((one) => one.came === "unpacked"),
    files: opening(state, document).some((one) => one !== document && sees(state, ctx, one)),
  };
  return (Object.keys(tells) as C.OpeningTells[]).filter((one) => tells[one]);
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:wtjztg — The evidence stays shared, with named exceptions
export const limitedDocumentsRun: Run<typeof C.limitedDocuments> = async (state, ctx, { after, limit }) => {
  if (!ownSession(ctx)) return refuse("not_a_session");
  return page(
    state,
    "limitedDocuments",
    after,
    limit,
    (last, most) =>
      state
        .rows(
          sql`SELECT * FROM ${DOCUMENT} WHERE limited = 1 AND n < ${last ?? Number.MAX_SAFE_INTEGER}
              ORDER BY n DESC LIMIT ${most}`,
        )
        .map((row) => rowOf(DOCUMENT, row)),
    (row): C.LimitedDocument | null => {
      const { document, received_by: receivedBy, entered } = row;
      const limitedTo = limitsShown(state, ctx, document);
      if (limitedTo === null) return null;
      if (receivedBy === null) throw new TypeError("capture: a limited document names nobody who brought it in");
      return {
        document,
        limitedTo,
        receivedBy,
        at: entered,
        holder: holderNow(state, row),
        mayOpen: mayOpen(state, ctx, document),
        tells: tellsOf(state, ctx, row),
      };
    },
    (row) => row.n,
  );
};

// ---- what the three acts share ----

/** The documents named, as ids. One that is no document's id at all tells nothing of the record, and is a fault of the
 *  arguments. */
function idsOf(named: readonly string[]): readonly Doc[] | null {
  const ids = named.map(documentId).filter((id) => id !== null);
  return ids.length === named.length ? ids : null;
}
/** Has what depends on who may see a document made again. */
const seenAnew: readonly SweepWhat[] = ["edges", "verdicts"];

type HeldRefused = C.DocumentUnknown | C.NotLimited | C.NotTheReceiver;
/** Why the caller has no limited document of this id to open or hand on, or `null`. */
function heldRefused(state: State, ctx: CallContext, asked: string): HeldRefused | null {
  const row = seenDoc(state, ctx, asked);
  if (row === null) return "document_unknown";
  if (limitsOf(state, row.document) === null) return "not_limited";
  return holds(state, ctx, row.document) ? null : "not_the_receiver";
}

// ---- opening ----

const openRefused = (state: State, ctx: CallContext, asked: string): HeldRefused | null =>
  heldRefused(state, ctx, asked) ?? (mayOpen(state, ctx, asked as Doc) ? null : "not_the_receiver");

/** What is refused of one document is its own item's answer, and no refusal of the act. */
export const openToTeamStanding: Standing<typeof C.openToTeam> = (_state, ctx) =>
  ownSession(ctx) ? [] : [{ code: "not_a_session" }];
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const openToTeamRun: Run<typeof C.openToTeam> = async (state, ctx, args) => {
  const documents = idsOf(args.documents);
  if (documents === null) return refuse("arguments_malformed");
  if (!ownSession(ctx)) return refuse("not_a_session");
  const reason = wordsOf(args.reason, REASON_MAX);
  if (reason === null) return refuse("words_malformed");

  type Opened = ItemOutcome<{ readonly opened: readonly Doc[] }, HeldRefused>;
  const answers: Opened[] = [];
  const done = new Set<Doc>();
  for (const item of documents) {
    // One named beside the archive that it was just opened with is open, as was asked.
    if (done.has(item)) {
      answers.push({ item, outcome: accept({ opened: [item] }) });
      continue;
    }
    const outcome = state.transact(ctx, (tx) => {
      const refused = openRefused(state, ctx, item);
      return refused === null ? open(state, tx, ctx, item, reason) : refuse(refused);
    });
    if (outcome.ok) {
      for (const one of outcome.value.opened) done.add(one);
      answers.push({ item, outcome });
      continue;
    }
    // The record takes one sentence, on one line. It is the same for each, so nothing was opened before this.
    if (outcome.code === "words_malformed") return refuse("words_malformed");
    answers.push({ item, outcome: refuse(outcome.code) });
  }
  if (done.size > 0) await armAll(state);
  return accept(answers);
};
function open(state: State, tx: Transaction, ctx: CallContext, document: Doc, reason: string) {
  const opened = opening(state, document);
  for (const bundle of opened) {
    const released = releaseRestriction(state.given.record, tx, ctx, { bundle, reason });
    if (!released.ok && released.code === "reason_missing") return refuse("words_malformed");
    must(released, "the opening of a document");
    update(tx, DOCUMENT, { document: bundle }, { limited: false });
    // The record keeps the reason, for good.
    writeAct(tx, state, { document: bundle, act: "opened", by: ctx.caller, reason: null, detail: null });
    changed(tx, state, bundle);
    markDue(tx, state, bundle, seenAnew);
  }
  for (const bundle of opened) if (docRow(state, bundle)?.page) dropEdgesUnseen(tx, state, ctx, bundle, opened);
  return accept({ opened });
}

// ---- handing on ----

export const handOverStanding: Standing<typeof C.handOver> = (_state, ctx) =>
  ownSession(ctx) ? [] : [{ code: "not_a_session" }];
/** What goes with a document that is handed on: the limited files cut from it, and the limited redacted copies of any of
 *  these, that the caller holds and sees. What another holds stays with them, and is not spoken of. */
function goingWith(state: State, ctx: CallContext, document: Doc): readonly Doc[] {
  const own = (one: Doc): boolean => limitsOf(state, one) !== null && holds(state, ctx, one) && sees(state, ctx, one);
  const files = [document, ...filesCut(state, document, true).filter(own)];
  return [...files, ...reached(state, files, (at, from) => [...copied(at, from), ...approved(at, from)].filter(own))];
}
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export const handOverRun: Run<typeof C.handOver> = async (state, ctx, args) => {
  const documents = idsOf(args.documents);
  if (documents === null) return refuse("arguments_malformed");
  if (!ownSession(ctx)) return refuse("not_a_session");
  const reason = wordsOf(args.reason);
  if (reason === null) return refuse("words_malformed");
  const { to } = args;
  const { caller } = ctx;

  const done = new Set<Doc>();
  const answers = documents.map((item) => {
    if (done.has(item)) return { item, outcome: accept({ handed: [item] }) };
    const outcome = state.transact(ctx, (tx) => {
      const refused = heldRefused(state, ctx, item);
      if (refused !== null) return refuse(refused);
      const handed = goingWith(state, ctx, item);
      // Judged by the projects the caller sees: accepting a member of another would tell that there is another.
      const joins = (one: Doc): boolean =>
        (limitsShown(state, ctx, one) ?? []).some((project) => state.given.joined(project, to));
      if (to === caller || isActive(state, to) !== true || !handed.every(joins)) return refuse("cannot_hold");
      for (const document of handed) {
        update(tx, DOCUMENT, { document }, { holder: to });
        writeAct(tx, state, { document, act: "handed_over", by: caller, reason, detail: { from: caller, to } });
      }
      return accept({ handed });
    });
    if (outcome.ok) for (const one of outcome.value.handed) done.add(one);
    return { item, outcome };
  });
  return accept(answers);
};

// ---- limiting ----

type LimitingRefused =
  C.DocumentUnknown | C.LimitedAlready | C.NotTheReceiver | C.PublicNotLimited | C.BroughtByAnother | C.HeldOpenly;
/** The documents that limiting some would limit, or why they can't be, whatever the projects: the items name only what
 *  the whole team sees. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function toLimit(state: State, ctx: CallContext, named: readonly Doc[]) {
  const no = (code: LimitingRefused, items: readonly Doc[]) => refuse(code, { items } satisfies Named);
  const unknown = named.filter((one) => seenDoc(state, ctx, one) === null);
  if (unknown.length > 0) return no("document_unknown", unknown);
  const limited = named.filter((one) => limitsOf(state, one) !== null);
  if (limited.length > 0) return no("limited_already", limited);

  // Every file and every copy, reached through one that is limited already too, which itself stays as it is.
  const withIt = new Map(
    named.map((one) => [one, [one, ...madeInto(state, one).filter((made) => limitsOf(state, made) === null)]] as const),
  );
  const all = [...new Set([...withIt.values()].flat())];

  // A copy that another member made is taken in; what was handed on to another is theirs.
  const others = all.filter(
    (one) =>
      docRow(state, one)?.holder !== ctx.caller &&
      (named.includes(one) || latestAct(state, one, "handed_over") !== null),
  );
  if (others.length > 0) return no("not_the_receiver", others);

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  const isPublished = (some: readonly Doc[]): boolean => arrivalsBehind(state, some).some((one) => one.published);
  const published = isPublished(all) ? all.filter((one) => isPublished([one])) : [];
  if (published.length > 0) return no("public_not_limited", published);

  const brought = new Set([...withIt].flatMap(([one, family]) => broughtByOthers(state, one, family)));
  if (brought.size > 0) return no("brought_by_another", [...brought]);

  const open = all
    .flatMap((one) => {
      const capture = docRow(state, one)?.capture ?? null;
      return capture === null ? [] : holdersOfBytes(state, capture).map(({ document }) => document);
    })
    .filter((holder) => !all.includes(holder) && limitsOf(state, holder) === null);
  if (open.length > 0) return no("held_openly", [...new Set(open)]);
  return accept(all);
}
/** Every arrival of some documents, and of all they were cut or made from. */
const arrivalsBehind = (state: State, some: readonly Doc[]): readonly ArrivalRow[] =>
  inBatches([...some, ...reached(state, some, sources, originals)], (batch) =>
    state.rows(sqlOf`SELECT * FROM ${ARRIVAL} WHERE document IN ${batch}`).map((row) => rowOf(ARRIVAL, row)),
  );
/** Those of a document and what would be limited with it that a member other than its own bringer brought in, or that
 *  were made from something such a member did. Opening an archive or making a copy brings nothing in. */
function broughtByOthers(state: State, document: Doc, family: readonly Doc[]): readonly Doc[] {
  const bringers = (some: readonly Doc[]): ReadonlySet<Actor> =>
    new Set(
      arrivalsBehind(state, some)
        .filter((arrival) => arrival.came !== "unpacked" && arrival.came !== "redacted")
        .flatMap((arrival) => arrival.by_actor ?? []),
    );
  if (bringers(family).size < 2) return [];
  const own = bringers([document]);
  if (own.size > 1) return [document];
  return family.filter((one) => [...bringers([one])].some((member) => !own.has(member)));
}

/** What rests on any of the documents outside the projects, as the packages above answer, and each part kept of one as of a
 *  public register's file that is not limited to those projects itself: those the caller sees, and
 *  whether there may be any. One that can't tell is as one that found something. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function restingElsewhere(
  state: State,
  documents: readonly Doc[],
  within: readonly Id<string>[],
  projects: readonly Id<string>[],
): { readonly may: boolean; readonly ids: readonly Id<string>[] } {
  const answers = state.given.resting.map((owner) => {
    try {
      const answer: unknown = state.slots.resting.get(owner)?.(documents, within, projects);
      return Array.isArray(answer) ? (answer as readonly Id<string>[]) : null;
    } catch {
      return null;
    }
  });
  const parts = reached(state, documents, registerParts).filter(
    (part) => limitsOf(state, part)?.every((project) => within.includes(project)) !== true,
  );
  const ids = [...parts, ...answers.flatMap((answer) => answer ?? [])];
  return { may: ids.length > 0 || answers.includes(null), ids };
}

export const limitToProjectsStanding: Standing<typeof C.limitToProjects> = (state, ctx, target) => {
  if (!ownSession(ctx)) return [{ code: "not_a_session" }];
  const all = toLimit(state, ctx, [target as Doc]);
  return all.ok ? [] : [{ code: all.code, items: all.items }];
};
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const limitToProjectsRun: Run<typeof C.limitToProjects> = async (state, ctx, args) => {
  const documents = idsOf(args.documents);
  if (documents === null) return refuse("arguments_malformed");
  if (!ownSession(ctx)) return refuse("not_a_session");
  const reason = wordsOf(args.reason, REASON_MAX);
  if (reason === null) return refuse("words_malformed");
  const restrictedTo = args.projects as readonly Id<string>[];
  const { record, everyProject } = state.given;

  const done = state.transact(ctx, (tx) => {
    const judged = toLimit(state, ctx, documents);
    if (!judged.ok) return judged;
    const limited = judged.value;
    const projects = everyProject();
    const resting = restingElsewhere(state, limited, restrictedTo, projects);

    for (const document of limited) {
      dropEdgesTo(tx, state, ctx, document);
      // Written first, since the record then asks of each whether the caller holds it.
      update(tx, DOCUMENT, { document }, { holder: ctx.caller, limited: true });
    }
    const restricted = restrictBundles(record, tx, ctx, { bundles: limited, restrictedTo, projects, reason });
    if (!restricted.ok && restricted.code !== "restriction_cited") {
      switch (restricted.code) {
        case "restriction_malformed":
        case "restriction_unseen":
        case "restriction_not_project":
        case "projects_unreadable":
          return refuse(restricted.code);
        case "reason_missing":
          return refuse("words_malformed");
        default:
          throw new TypeError(`capture: the limiting of a document was refused (${restricted.code})`);
      }
    }
    if (!restricted.ok || resting.may) {
      const cited = restricted.ok ? [] : (restricted.citedBy ?? []);
      const seen = new Set([...cited, ...resting.ids.filter((id) => sees(state, ctx, id))]);
      // It is said alike whether there is one they don't see or it can't be told.
      return seen.size === 0 ? refuse("rests_elsewhere") : refuse("rests_elsewhere", { items: [...seen] });
    }
    for (const document of limited) {
      // The record keeps the reason, for good.
      writeAct(tx, state, { document, act: "limited", by: ctx.caller, reason: null, detail: null });
      changed(tx, state, document);
      markDue(tx, state, document, seenAnew);
    }
    return accept({ limited, othersMayHaveRead: true } as const);
  });
  if (done.ok) await armAll(state);
  return done;
};
