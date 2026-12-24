// The material other packages bring: what waits in the inbox and is pulled, imported cases, parts of public registers,
// and a document that gives way to a redacted copy.
import { type PlanRefusal, planJson, readPlan } from "@civicsmith/found-html-capture";
import type { MemberGone } from "@civicsmith/intake-fetch";
import { type Id, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ImportedEdition, PartOfRegister } from "@civicsmith/kernel-provenance";
import { type Actor, askHold, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { expungeIn, mayExpunge } from "./expunge.ts";
import { type FileRefused, type Filing, leaveUntold, limitRefused, told } from "./filing.ts";
import { gradeNote, importedLetter } from "./grade.ts";
import { intended, isHeld, keepStream, letGo, outOfPieces, putWhole } from "./keep.ts";
import { LARGEST_FILE, overLimit, sizedKindOf } from "./kinds.ts";
import { type PageRead, type PageUnread, unreadable } from "./pages.ts";
import type { PartNamed } from "./plan.ts";
import { fileCopy } from "./redact.ts";
import { insert, remove, rowOf } from "./rows.ts";
import { isActive, mayContribute, ownSession, purposeRefused, seenDoc } from "./sight.ts";
import { armAll, type Named, State } from "./state.ts";
import { WAITING, WAITING_PAGE, type WaitingRow } from "./tables.ts";
import { fileRead, orGivenUp, readKept } from "./taken.ts";
import { isLetter, isNamed } from "./uploads.ts";
import { accept, must, refuse, wordsOf } from "./values.ts";

// ---- what waits in the inbox ----

function waitingRow(state: State, digest: Sha256Hex): WaitingRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${WAITING} WHERE digest = ${digest}`);
  return row === undefined ? null : rowOf(WAITING, row);
}
/** The most of a page's text one row holds, in characters of up to three bytes: the store holds two megabytes in one. */
const PIECE = 600_000;
/** What a page is read for, as it is kept while it waits. */
type PageKept = {
  readonly shell: boolean;
  readonly begun: PlanRefusal | PageUnread | { readonly plan: unknown; readonly named: readonly PartNamed[] };
};
function keepPage(tx: Transaction, digest: Sha256Hex, { begun, shell }: PageRead): void {
  const read = begun.ok ? { plan: planJson(begun.plan), named: begun.named } : begun;
  const text = JSON.stringify({ shell, begun: read } as PageKept);
  for (let idx = 0; idx * PIECE < text.length; idx += 1)
    insert(tx, WAITING_PAGE, { digest, idx, page: text.slice(idx * PIECE, (idx + 1) * PIECE) });
}
/** `null` for a file that is no page. */
function pageHeld(state: State, { digest, bytes }: WaitingRow): Pick<PageRead, "shell" | "begun"> | null {
  const rows = state.rows(sql`SELECT page FROM ${WAITING_PAGE} WHERE digest = ${digest} ORDER BY idx`);
  if (rows.length === 0) return null;
  const { shell, begun } = JSON.parse(rows.map((row) => row.page).join("")) as PageKept;
  if (!("plan" in begun)) return { shell, begun };
  const read = readPlan(begun.plan);
  // One that an earlier version kept and this one can't read is said to be read for no parts: never to lack none.
  if (!read.ok) return { shell, begun: unreadable(bytes) };
  return { shell, begun: { ...read, named: begun.named } };
}

// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
// canon:kdt899 — What arrives at the doorbell is material, never an act
export const waitingFiles: typeof C.waitingFiles = (capturing) => {
  const state = State.of(capturing);
  return {
    async put(digest, bytes) {
      if (sha256(bytes) !== digest) return refuse("digest_mismatch");
      // The pieces of a member's own upload of the same bytes go with a purge, which leaves what waits.
      // canon:xvmk0h — A source's records are exempt from purge and never leak
      if (!(await outOfPieces(state, digest))) return refuse("files_unavailable");
      const kept = await putWhole(state, bytes);
      if (!kept.ok) return kept;
      const answer = await orGivenUp(state, kept.value, async () => {
        // What it is held to is judged as it is pulled, by the name and the type it then has.
        const read = await readKept(state, kept.value, { name: null, mediaType: null, address: null, anySize: true });
        if (!read.ok) return refuse("files_unavailable");
        const { kind, page } = read.value;
        return state.transact(null, (tx): Outcome<true, C.FilesUnavailable> => {
          if (!isHeld(state, digest)) return refuse("files_unavailable");
          if (waitingRow(state, digest) === null) {
            insert(tx, WAITING, { digest, bytes: bytes.length, kind, at: state.instant() });
            if (page !== null) keepPage(tx, digest, page);
          }
          intended(tx, [digest]);
          return accept(true);
        });
      });
      await armAll(state);
      return answer;
    },
    async drop(digest) {
      state.transact(null, (tx) => {
        remove(tx, WAITING, { digest });
        remove(tx, WAITING_PAGE, { digest });
        return accept(letGo(tx, state, [digest]));
      });
      await armAll(state);
      return accept(true);
    },
  };
};

// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
// canon:p832q6 — No transaction spans two scopes
export const admitPulled: typeof C.admitPulled = (capturing, theirs, ctx, pulled) => {
  const state = State.of(capturing);
  const tx = state.join(theirs);
  const barred = mayContribute(state, ctx);
  if (barred !== null) return refuse(barred);
  const { capture, name, mediaType, letter, purpose, limitedTo } = pulled;
  const waiting = waitingRow(state, capture);
  if (waiting === null || waiting.bytes !== pulled.bytes) return refuse("file_not_waiting");
  const note = pulled.note === null ? null : wordsOf(pulled.note);
  if (!isNamed(name) || !isNamed(mediaType) || (note === null && pulled.note !== null))
    return refuse("words_malformed");
  if (wordsOf(pulled.receipt) === null) return refuse("observation_malformed");
  if (!isLetter(letter)) return refuse("letter_malformed");
  const unknown = purposeRefused(state, ctx, purpose);
  if (unknown !== null) return refuse(unknown);
  const sized = sizedKindOf(waiting.kind.format, mediaType, { unread: waiting.kind.unread, name });
  const over = overLimit(sized, waiting.bytes);
  if (over !== null) return refuse(over);
  const unlimited = limitRefused(state, ctx, limitedTo);
  if (unlimited !== null) return refuse(unlimited);

  const by = ctx.caller;
  const at = state.instant();
  // Nobody wrote a custody note, and its route says where it came in: words of ours would read as a member's.
  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  const locator = { locator: "in_hand", custody: "" } as const;
  const filing = {
    kept: { digest: capture, bytes: waiting.bytes, spool: null },
    kind: { ...waiting.kind, sized },
    name,
    mediaType,
    note,
    by,
    receivedBy: by,
    limitedTo,
    observed: { route: "doorbell", locator, source: { source: "unnamed_sender", receipt: pulled.receipt } },
    evidence: pulled.evidence,
    letter: { letter, by },
    fetched: null,
    weighing: { weighing: pulled.weighing, by },
    askedFor: [{ ...purpose, asker: by, at }],
    asked: at,
    ownAct: true,
    archiveSave: "team_setting",
    place: null,
  } as const;
  const filed = fileRead(state, tx, ctx, filing, pageHeld(state, waiting));
  if (filed.ok) return accept(told(state, ctx, filed.value));
  // This alone is refused before anything is written; after that, the caller must not go on to commit a half.
  if (filed.code === "held_openly") return refuse("held_openly", { items: filed.items ?? [] });
  return must<never>(filed, "a pulled file that was judged");
};

// ---- what comes as a stream ----

/** Ends a stream nothing is read of at its source. */
const leave = async (file: AsyncIterable<Uint8Array>): Promise<void> =>
  void (await file[Symbol.asyncIterator]().return?.());

/** Takes a file in as it arrives, for whoever brings it by a call of another package's. `barred` says why it may not be
 *  taken, `null` where it may, and throws where the call is a defect: it is asked before anything is read, and again
 *  as the file is filed. */
async function admitStream<B extends string>(
  state: State,
  ctx: CallContext,
  file: AsyncIterable<Uint8Array>,
  given: Omit<Filing, "shell" | "kept" | "kind" | "asked"> & {
    readonly owner: string;
    readonly address: string | null;
    readonly barred: () => B | null;
  },
): Promise<Outcome<C.Captured | C.AlreadyHeld, B | FileRefused | C.OverLimit, Named & { readonly bytes?: number }>> {
  const { owner, address, barred, ...filing } = given;
  let read = false;
  try {
    const refused = barred();
    if (refused !== null) return refuse(refused);
    read = true;
  } finally {
    if (!read) await leave(file);
  }
  const kept = await keepStream(state, owner, file, LARGEST_FILE);
  if (!kept.ok) {
    await armAll(state);
    if (kept.code !== "too_large") return refuse(kept.code);
    return refuse("over_limit_archive", kept.bytes === undefined ? {} : { bytes: kept.bytes });
  }
  const { name, mediaType } = filing;
  const filed = await orGivenUp(state, kept.value, async () => {
    const seen = await readKept(state, kept.value, { name, mediaType, address });
    if (!seen.ok) return seen.code === "files_unavailable" ? seen : refuse(seen.code, { bytes: kept.value.bytes });
    const { kind, page } = seen.value;
    return state.transact(ctx, (tx) => {
      const now = barred();
      if (now !== null) return refuse(now);
      const done = fileRead(state, tx, ctx, { ...filing, kept: kept.value, kind, asked: state.instant() }, page);
      // Said here, since the document may be gone from the member's sight by the time the alarm is set.
      return done.ok ? accept(told(state, ctx, done.value)) : done;
    });
  });
  await armAll(state);
  return filed;
}
/** Whether a member has left, whose bringing in the alarm finishes. While that can't be told nothing is done: it throws,
 *  and is asked again when the caller's own work is. */
function goneFor(state: State, member: Actor): MemberGone | null {
  const active = isActive(state, member);
  if (active === null) throw new Error("capture: whether a member is active could not be read");
  return active ? null : "member_gone";
}
/** Whether the fetch the caller made of it, if any, came over a connection anyone on the way could have changed. */
const fetchedUnprotected = ({ fetch }: ImportedEdition | PartOfRegister): boolean =>
  fetch !== null && /^http:/i.test(fetch.retrievedFrom);

// canon:rwrmga — Every submission carries its classification and its criticality
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export const admitImported: typeof C.admitImported = async (
  capturing,
  ctx,
  observed,
  file,
  name,
  mediaType,
  letter,
  member,
) => {
  const state = State.of(capturing);
  const by = member ?? ctx.caller;
  const barred = () => {
    switch (ctx.class) {
      case "interface":
        if (by !== ctx.caller) throw new TypeError("capture: a member's own call imports for that member");
        return mayContribute(state, ctx);
      case "scheduler":
        if (member === undefined) throw new TypeError("capture: an import finished later names whose it is");
        return goneFor(state, member);
      case "assistant":
        return "assistant_capture" as const;
      default:
        return "not_a_session" as const;
    }
  };
  const answer = await admitStream(state, ctx, file, {
    owner: "import",
    barred,
    address: observed.locator.address,
    name,
    mediaType,
    by,
    receivedBy: by,
    limitedTo: null,
    observed,
    evidence: null,
    letter: { letter: importedLetter(letter), by: null },
    fetched: { unprotected: fetchedUnprotected(observed) },
    weighing: { weighing: { classification: "analysis", criticality: "supporting" }, by: null },
    askedFor: [],
    ownAct: ctx.class === "interface",
    // Bringing a case in asks its publisher's host and no other, and no screen says there that the public is told.
    // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
    archiveSave: "declined",
    place: null,
  });
  if (answer.ok) return answer;
  const { code, bytes } = answer;
  switch (code) {
    // It is limited to nobody, names no giver, and lies in no archive.
    case "held_openly":
    case "public_not_limited":
    case "restriction_malformed":
    case "restriction_unseen":
    case "restriction_not_project":
    case "projects_unreadable":
    case "capturer_as_source":
    case "container_too_deep":
      return must<never>(answer, "an imported file");
    default:
      return refuse(code, bytes === undefined ? {} : { bytes });
  }
};

/** What the part kept of a register's file is given as: delimited text in UTF-8, by whichever sign its cells are parted. */
const DELIMITED = "text/csv; charset=utf-8";
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const admitRegisterPart: typeof C.admitRegisterPart = async (capturing, ctx, observed, file, name, member) => {
  const state = State.of(capturing);
  const barred = () => {
    if (ctx.class !== "scheduler" && !ownSession(ctx))
      throw new TypeError("capture: a register's part is brought in by a member's own call, or finished by the alarm");
    const from = observed.fromDocument;
    return goneFor(state, member) ?? (from !== null && seenDoc(state, ctx, from) === null ? "document_unknown" : null);
  };
  const answer = await admitStream(state, ctx, file, {
    owner: "register",
    barred,
    address: null,
    name,
    mediaType: DELIMITED,
    by: member,
    receivedBy: member,
    limitedTo: null,
    observed,
    evidence: null,
    letter: null,
    fetched: { unprotected: fetchedUnprotected(observed) },
    weighing: null,
    askedFor: [],
    ownAct: false,
    archiveSave: "team_setting",
    place: null,
  });
  if (answer.ok) return answer;
  const { code, bytes, items } = answer;
  switch (code) {
    // Taken from a document that is limited, where the team holds the same part openly: that one is the document, as it
    // is for a file cut from an archive, and nothing is recorded there that would tell of the limited one.
    case "held_openly": {
      const [open] = items ?? [];
      const row = open === undefined ? null : seenDoc(state, ctx, open);
      if (row === null || row.capture === null) return must<never>(answer, "a register's part");
      const { document, capture } = row;
      const { fromDocument } = observed;
      if (fromDocument !== null)
        state.transact(ctx, (tx) => accept(leaveUntold(tx, state, document, fromDocument as C.InformationId)));
      const grade = gradeNote(state, ctx, document);
      return accept({ outcome: "already_held", document, arrival: null, capture, confirmed: "same_bytes", grade });
    }
    case "public_not_limited":
    case "restriction_malformed":
    case "restriction_unseen":
    case "restriction_not_project":
    case "projects_unreadable":
    case "capturer_as_source":
    case "container_too_deep":
      return must<never>(answer, "a register's part");
    default:
      return refuse(code, bytes === undefined ? {} : { bytes });
  }
};

// ---- a document that gives way to a copy of itself ----

const names = (words: string): boolean => wordsOf(words) !== null;
/** Whether a ground names what it must. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
const isComplete = (ground: ExpungeGround): boolean =>
  ground.ground === "court_order"
    ? names(ground.order)
    : ground.ground !== "lawful_demand" || (names(ground.demandKind) && names(ground.demand));

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:tnxf4b — The removal of cited material is never silent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export const giveWayToCopy: typeof C.giveWayToCopy = async (capturing, ctx, given, file, also) => {
  const state = State.of(capturing);
  const { ground, removed } = given;
  const reason = wordsOf(given.reason);
  /** The original as the caller sees it now, or why nothing is done; what the caller was to have judged throws. */
  const judged = () => {
    if (!ownSession(ctx)) throw new TypeError("capture: a document gives way in a member's own call");
    mayExpunge(state);
    const row = seenDoc(state, ctx, given.document);
    if (row === null) return refuse("document_unknown");
    if (row.capture === null) throw new TypeError("capture: a source that was cited and not captured has no copy");
    if (!isComplete(ground)) return refuse("ground_incomplete");
    if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind))
      throw new TypeError("capture: a demand of a kind no profile lists");
    if (reason === null || !names(removed.reason)) throw new TypeError("capture: a removal has its reason");
    return accept({ row, reason });
  };
  let begun = false;
  try {
    const first = judged();
    if (!first.ok) return first;
    begun = true;
  } finally {
    if (!begun) await leave(file);
  }
  const kept = await keepStream(state, "copy", file, LARGEST_FILE);
  if (!kept.ok) {
    await armAll(state);
    return kept.code === "too_large" ? must<never>(kept, "a redacted copy") : refuse(kept.code);
  }
  const done = await orGivenUp(state, kept.value, async () => {
    const now = judged();
    if (!now.ok) return now;
    const { row } = now.value;
    if (row.capture === kept.value.digest) throw new TypeError("capture: a redacted copy is its original's own bytes");
    const { name, media_type: mediaType } = row;
    const read = await readKept(state, kept.value, { name, mediaType, address: null });
    if (!read.ok) return read.code === "files_unavailable" ? refuse(read.code) : must<never>(read, "a redacted copy");
    const over = { form: "bundle", bundle: row.document as Id<string> } as const;
    return askHold(state.given.store, over, (hold) =>
      state.transact(ctx, (tx) => {
        const last = judged();
        if (!last.ok) return last;
        const original = last.value.row.document;
        const filed = fileCopy(state, tx, ctx, {
          original,
          kept: kept.value,
          ...read.value,
          mediaType,
          made: "here",
          madeBy: ctx.caller,
          madeAt: state.instant(),
          withheld: [removed],
          leftOut: [],
          to: "as_original",
        });
        let copy: C.InformationId | undefined;
        if (filed.ok) copy = filed.value.document;
        // The team holds the copy's bytes openly, so the copy is that document, whose readers are told nothing of this
        // one.
        else if (filed.code === "held_openly") {
          copy = filed.items?.[0];
          if (copy !== undefined) leaveUntold(tx, state, copy, original);
        } else if (filed.code === "files_unavailable") return refuse(filed.code);
        if (copy === undefined || copy === original) return must<never>(refuse("copy_unfiled"), "a redacted copy");
        also(tx, copy);
        const gone = expungeIn(state, tx, ctx, { document: original, ground, reason: last.value.reason, hold });
        return gone.ok ? accept({ copy, underHold: hold.stands !== false }) : gone;
      }),
    );
  });
  await armAll(state);
  return done;
};
