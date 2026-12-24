// The steps after an address was asked: what came is judged, a page is rendered where it is to be, the document is
// filed, and the parts of a page are taken up. Each writes what it came to before the next begins, so a call may be cut
// off between any two and another goes on from there.
import { openVisit, type RenderLoad, renderPage } from "@civicsmith/intake-fetch";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { Observation } from "@civicsmith/kernel-provenance";
import type * as C from "../contract.ts";
import { normOf } from "./address.ts";
import { askAddress, type Came, canStand, nameOf, type Step, tooLarge, validatorsOf } from "./come.ts";
import { type Filed, type FileRefused, type Filing, file, secondSighting, told, transportOf } from "./filing.ts";
import { giveUp, intended, isHeld, type Kept, kindOf, letGo, putWhole } from "./keep.ts";
import { type FileKind, overLimit } from "./kinds.ts";
import { spent } from "./life.ts";
import { orderOf } from "./order.ts";
import { BY_HAND, BY_LOGIN, cameUnprotected, heldThere, notCaptured, recordLook, triedOf } from "./outcomes.ts";
import { type PageRead, pageOf } from "./pages.ts";
import { beginParts, workParts } from "./parts.ts";
import { isOpen } from "./plan.ts";
import { browserHeld, failedOnce, orderRefused, storeDown, waits } from "./refusals.ts";
import { insert } from "./rows.ts";
import { change, happened, happens, heard, hears, type Job, letLoadsGo, still, type Turn } from "./settle.ts";
import { docRow, ownSession } from "./sight.ts";
import { LOAD, type RequestRow } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

// ---- which page it is ----

const cameTo = (row: RequestRow): Came | null =>
  row.served?.answer === "served" && row.served.digest !== null ? row.served : null;
const bare = (address: string): string => address.replace(/^https?:\/\//i, "").replace(/:(?:80|443)(?=[/?]|$)/g, "");
const hostOf = (address: string): string =>
  bare(address)
    .replace(/[/?#].*$/s, "")
    .toLowerCase();
/** Whether the address asked for is itself that of an archive's copy, so that the page is the one the copy is of. */
const asksArchive = (row: RequestRow, came: Came): boolean =>
  came.through.route === "archive" && hostOf(row.address) === hostOf(came.observed.servedFrom);
/** Whether what is still to be done for a request's document asks its source nothing: an archive served that in the
 *  source's place, and fetch renders such a page from that archive's copies alone (`renderPage`). */
export const leavesSourceAlone = (row: RequestRow): boolean =>
  row.step !== "fetch" &&
  row.served?.answer === "served" &&
  row.served.through.route === "archive" &&
  !asksArchive(row, row.served);
/** The address of the page the bytes are: where they were served, or, of an archive's copy, what it is a copy of. */
const pageAddress = ({ through, observed }: Came): string =>
  through.route === "archive" ? through.original : observed.servedFrom;
/** Whether what came is another page than the one asked for, which a redirect led to. The scheme makes no other page of
 *  one, nor does being in an archive. */
function ledAway(row: RequestRow, came: Came): boolean {
  const { through, observed } = came;
  const page = normOf(pageAddress(came));
  // A browser that is signed in tells by itself when it was led to a page that asks for a login.
  if (page === null || through.route === "drive" || came.made.signedInAs !== null) return false;
  if (asksArchive(row, came)) {
    const copied = bare(page).replace(/\/$/, "").toLowerCase();
    return !bare(row.address_norm)
      .replace(/:(?:80|443)(?=\/)/g, "")
      .toLowerCase()
      .includes(copied);
  }
  return page !== normOf(through.route === "other_route" ? through.address : observed.requested);
}
/** Ends the request because what was served in the document's place asks for a password: it is what the source refused
 *  with, and says where that page is. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
const loginInstead = (job: Job, came: Came, target: string, unprotected: boolean): Turn =>
  happens(job, "nothing_to_take", {
    answer: notCaptured("source_refused", {
      reason: "login",
      status: came.observed.status,
      target,
      unprotected,
      tried: triedOf(came, "source_refused"),
      next: BY_LOGIN,
    }),
  });
const headersOf = ({ observed }: Came): Readonly<Record<string, string>> =>
  Object.fromEntries(observed.headers.map(({ name, value }) => [name.toLowerCase(), value]));

// ---- judging what came ----

const keptOf = ({ digest, bytes }: Pick<Kept, "digest" | "bytes">): Kept => ({ digest, bytes, spool: null });

/** Judges what came by the whole of its bytes: its size by its kind, whether the act takes its format, and, of a page,
 *  whether it asks for a login in the document's place and whether it is only a shell. */
const judge: Step = async (job, row) => {
  const { state } = job;
  const came = cameTo(row);
  if (came === null || came.digest === null) return happens(job, "bytes_lost", {});
  const kept = keptOf({ digest: came.digest, bytes: came.bytes });
  const { mediaType, unprotected } = came.observed;
  const kind = await kindOf(state, kept, mediaType, nameOf(row));
  if (!kind.ok) return storeDown(job);
  const { format, page, sized } = kind.value;
  if (overLimit(sized, kept.bytes) !== null) return tooLarge(job, came, sized, kept.bytes);
  // canon:jzd4tr — A sweep names a scope, source constraints, a cadence and a breadth budget
  if (row.formats !== null && (format === null || !row.formats.includes(format)))
    return happens(job, "nothing_to_take", { answer: notCaptured("format_not_taken", { format }) });
  if (!page) return happens(job, "judged", { step: "file", served: came });
  const read = await pageOf(state, kept, { address: pageAddress(came), mediaType, headers: headersOf(came) });
  if (!read.ok) return storeDown(job);
  const { shell, asksPassword } = read.value;
  if (asksPassword && ledAway(row, came)) return loginInstead(job, came, pageAddress(came), unprotected);
  // canon:v4374t — A shell is recognized and not captured as evidence
  const step = shell || row.page_as === "as_seen" ? "render" : "file";
  return happens(job, "judged", { step, served: { ...came, shell } });
};

// ---- rendering ----

const RENDERED_TYPE = "text/html; charset=utf-8";
const RENDERED_KIND: FileKind = { format: "html", unread: null, packed: null, page: true, sized: "text" };
/** The most a page's part may be, and the most of what a page loads that is kept: more than a page is read for. */
const LOAD_MOST = 8_388_608;
const LOADS_MOST = 2000;

/** Keeps one thing a page loaded, named by its row before the next is taken. What can't be kept is told without its
 *  bytes, and is then asked for as any other part is. */
async function keepLoad(job: Job, seq: number, load: RenderLoad): Promise<void> {
  if (seq >= LOADS_MOST || still(job) === null) return;
  const { state } = job;
  const { bytes, address, addressSha256, kind, outcome, status } = load;
  const put = bytes === null || bytes.length > LOAD_MOST ? null : await putWhole(state, bytes);
  const kept = put?.ok ? put.value : null;
  const named = change(job, ({ tx }, row) => {
    const held = kept !== null && isHeld(state, kept.digest) ? kept : null;
    insert(tx, LOAD, {
      request: row.request,
      seq,
      address,
      address_sha256: addressSha256,
      kind,
      outcome,
      status,
      capture: held?.digest ?? null,
      bytes: held?.bytes ?? null,
      media_type: null,
    });
    if (kept !== null) intended(tx, [kept.digest]);
  });
  if (!named && kept !== null) giveUp(state, kept);
}

// canon:v4374t — A shell is recognized and not captured as evidence
const render: Step = async (job, row) => {
  const { state, ctx } = job;
  if (!job.patient) return happens(job, "leaves", {});
  const came = cameTo(row);
  if (came === null || row.visit === null) return happens(job, "bytes_lost", {});
  // What an earlier rendering loaded, which was cut off, is replaced.
  if (!change(job, ({ tx }, now) => letLoadsGo(tx, state, now.request))) return "rest";
  let seq = 0;
  const order = orderOf(row, job.signIn);
  const keeps = (load: RenderLoad) => keepLoad(job, seq++, load);
  const got = await heard(job, renderPage(state.given.fetching, ctx, order, row.visit, keeps));
  const now = still(job);
  if (now === null) return "rest";
  if (!got.ok) return notRendered(job, now, came, got);
  const { document, asksPassword, engine, viewport, locale, timeZone, ...facts } = got.value;
  const archived = came.through.route === "archive";
  const moved = !archived && bareNorm(facts.servedFrom) !== bareNorm(came.observed.servedFrom);
  if (asksPassword && (came.shell === true || moved)) {
    const target = archived ? pageAddress(came) : facts.servedFrom;
    return loginInstead(job, came, target, came.observed.unprotected || facts.unprotected);
  }
  const kept = await putWhole(state, document);
  if (!kept.ok) return storeDown(job);
  const { digest, bytes } = kept.value;
  const address = archived ? pageAddress(came) : facts.servedFrom;
  const read = await pageOf(state, kept.value, { address, mediaType: RENDERED_TYPE });
  const staged = read.ok && !read.value.shell;
  const rendered = { ...came, rendered: { ...facts, digest, bytes } };
  if (staged && happens(job, "rendered", { served: rendered }) === "on") return "on";
  giveUp(state, kept.value);
  if (!read.ok) return storeDown(job);
  return staged ? "rest" : unrendered(job, {});
};
/** A page's address without its query, which one signed in to is told without. */
const bareNorm = (address: string): string | null => normOf(address.replace(/\?.*$/s, ""));

/** What is told where the page can't be had as a browser shows it, and what came of it is only a shell: that is nothing
 *  at all. Any other page is captured as it was served. */
// canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
const shellAlone = (said: Partial<C.NotCaptured>, why: C.NotCaptured["why"] = "application_shell"): C.NotCaptured => ({
  ...notCaptured(why, said),
  next: BY_HAND,
});
const unrendered = (job: Job, said: Partial<C.NotCaptured>, why?: C.NotCaptured["why"]): Turn =>
  happens(job, "unrendered", { answer: shellAlone(said, why) });

type NotRendered = Exclude<Awaited<ReturnType<typeof renderPage>>, { readonly ok: true }>;
async function notRendered(job: Job, row: RequestRow, came: Came, refused: NotRendered): Promise<Turn> {
  switch (refused.code) {
    case "visit_over":
      return visitAgain(job, row, came);
    case "render_empty":
      return unrendered(job, { reason: "render_empty" });
    // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
    case "host_held":
      return waits(job, refused.until, {
        held: notCaptured("host_held", { reason: refused.why, until: refused.until }),
      });
    case "browser_down":
    case "browser_full":
      return browserHeld(job, refused, shellAlone({ reason: "browser_stopped" }));
    case "sign_in_asked":
      return loginInstead(job, came, pageAddress(came), came.observed.unprotected);
    case "source_failed": {
      const { reason, status } = refused;
      const said = { reason, status };
      return failedOnce(job, row, notCaptured("source_failed", said), shellAlone(said));
    }
    case "source_refused": {
      const { reason, status, until, unprotected } = refused;
      return unrendered(job, { reason, status, until, unprotected });
    }
    case "redirect_refused":
      return unrendered(job, { reason: refused.why, target: refused.target });
    case "private_address":
      return unrendered(job, { reason: refused.code });
    case "body_too_large": {
      const { statedBytes, limitBytes } = refused;
      return unrendered(job, { statedBytes, limitBytes }, "over_limit_text");
    }
    case "drive_not_a_document":
    case "drive_shell":
      return unrendered(job, {});
    default:
      return orderRefused(job, row, refused.code);
  }
}
/** Opens the page's visit anew, or, where fetch no longer knows the page, asks for the page itself again. Opening one
 *  asks the source nothing, whatever it is refused for. */
async function visitAgain(job: Job, row: RequestRow, came: Came): Promise<Turn> {
  if (row.visit === null || spent(row, "visit")) return unrendered(job, {});
  const { state, ctx } = job;
  const opened = await openVisit(state.given.fetching, ctx, orderOf(row, job.signIn), row.visit);
  if (opened.ok) return happens(job, "visit_opened", { visit: opened.value });
  if (opened.code === "visit_over") return happens(job, "visit_unknown", {});
  const now = still(job);
  return now === null ? "rest" : notRendered(job, now, came, opened);
}

// ---- filing ----

/** Who may write down that this was fetched. A run's is the system's to file, whoever asked the source; and what a
 *  member fetched signed in is that member's own call's alone. */
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
function filedBy({ ctx }: Job, row: RequestRow): "this_call" | "the_alarm" | "its_member" {
  if (ctx.class === "assistant" || (row.asked_by === "run" && ctx.class !== "scheduler")) return "the_alarm";
  const made = row.served?.made;
  if (row.asked_by !== "member" || made === undefined || made.signedInAs === null) return "this_call";
  return ownSession(ctx) && ctx.caller === made.onBehalfOf ? "this_call" : "its_member";
}

function observationOf(row: RequestRow, came: Came): Observation {
  const { through, observed, rendered } = came;
  const fetch = rendered?.made ?? came.made;
  if (through.route === "archive") {
    const address = asksArchive(row, came) ? through.original : row.address;
    const { archive, archivedAt } = through;
    return { route: "archive", locator: { locator: "address", address }, fetch, archive, archivedAt };
  }
  return {
    route: "direct",
    locator: { locator: "address", address: row.address },
    fetch,
    servedBy: observed.servedBy,
    // What the browser couldn't say is not said to be the host's alone.
    hostAlone: rendered === undefined || rendered.hostAlone === true,
    otherOrigins: rendered?.otherOrigins ?? [],
  };
}
/** Whose the arrival is, and what it was asked for. */
const askedOf = (row: RequestRow, by: Filing["by"]) => ({
  by,
  asked: row.asked,
  ownAct: row.asked_by === "member",
  askedFor:
    by === null
      ? []
      : [{ question: row.question, project: row.project, asker: row.first_member ?? row.member ?? by, at: row.asked }],
});
function filingOf(row: RequestRow, came: Came, kept: Kept, kind: FileKind): Filing {
  const { rendered, made, validators, observed, through } = came;
  const by = made.onBehalfOf;
  const setter = row.first_member ?? row.member ?? (row.asked_by === "act" ? by : null);
  return {
    kept,
    kind,
    name: nameOf(row),
    nameFromAddress: true,
    mediaType: rendered === undefined ? observed.mediaType : RENDERED_TYPE,
    ...askedOf(row, by),
    rendered: rendered?.ended ?? null,
    limitedTo: null,
    receivedBy: row.asked_by === "member" ? by : null,
    // Whoever the fetch presented as holds it, though they brought nothing in: asked to limit it, they are told that it
    // is public, and not that it is another's.
    holder: by,
    observed: observationOf(row, came),
    evidence: null,
    letter: null,
    fetched: { transport: transportOf({ observed }, through), validators, unprotected: cameUnprotected(came) === true },
    weighing: row.weighing === null ? null : { weighing: row.weighing, by: setter },
    archiveSave: row.archive_save,
    place: made.signedInAs === null ? null : row.sign_place,
  };
}

const fileIt: Step = async (job, row) => {
  const { state } = job;
  if (filedBy(job, row) !== "this_call") return happens(job, "leaves", {});
  if (row.served?.answer === "unchanged") return fileUnchanged(job);
  const came = cameTo(row);
  if (came === null || came.digest === null) return happens(job, "bytes_lost", {});
  const kept = keptOf(came.rendered ?? { digest: came.digest, bytes: came.bytes });
  const { mediaType } = came.observed;
  const kind = came.rendered === undefined ? await kindOf(state, kept, mediaType, nameOf(row)) : accept(RENDERED_KIND);
  if (!kind.ok) return storeDown(job);
  const address = came.rendered === undefined || came.through.route === "archive" ? null : came.rendered.servedFrom;
  const type = came.rendered === undefined ? { mediaType, headers: headersOf(came) } : { mediaType: RENDERED_TYPE };
  const read = kind.value.page ? await pageOf(state, kept, { address: address ?? pageAddress(came), ...type }) : null;
  if (read !== null && !read.ok) return storeDown(job);
  return landed(job, () => fileCame(job, came, kept, kind.value, read?.value ?? null));
};

type Landing = Outcome<Filed, FileRefused | "over" | "gone" | C.DocumentUnknown>;
/** Lands what came by one transaction, whose refusals leave nothing written. */
function landed(job: Job, work: () => Landing): Turn {
  const done = work();
  if (done.ok) {
    job.came = true;
    job.filed = done.value;
    job.told = told(job.state, job.ctx, done.value);
    return "on";
  }
  if (still(job) === null) return "rest";
  if (done.code === "over") return happens(job, "bytes_lost", {});
  if (done.code === "files_unavailable") return storeDown(job);
  if (done.code === "gone" || done.code === "document_unknown") return happens(job, "copy_gone", {});
  return must(done, "a fetched file");
}
/** Files the document, its look, and what is still to come of it, all in one transaction. */
// canon:he108p — No intake path writes the live record directly
// canon:kkz2bh — The path of a document
const fileCame = (job: Job, came: Came, kept: Kept, kind: FileKind, page: PageRead | null): Landing =>
  job.state.transact(job.ctx, (tx): Landing => {
    const { state, ctx } = job;
    const row = still(job);
    if (row === null) return refuse("over");
    const signedIn = came.made.signedInAs !== null;
    const before = heldThere(state, row, signedIn);
    const filed = file(state, tx, ctx, filingOf(row, came, kept, kind));
    if (!filed.ok) return filed;
    const { document, confirmed } = filed.value;
    const isNew = confirmed === null;
    const { digest, observed, rendered } = came;
    const within = { tx, state, ctx };
    happened(within, row, "came_in", { arrived: filed.value.at });
    if (rendered !== undefined && digest !== null) {
      // What the source sent is a part of the page it was rendered from; the page's own bytes are the document's.
      intended(tx, [digest]);
      if (!isNew) letGo(tx, state, [digest]);
    }
    if (isNew && page !== null) {
      const { status, mediaType, at: fetchedAt, unprotected } = observed;
      const of = { address: observed.servedFrom, mediaType, unprotected, signedIn, status, fetchedAt };
      const served = rendered === undefined || digest === null ? null : { digest, bytes: came.bytes, ...of };
      beginParts(state, tx, document, { begun: page.begun, request: row, served });
    }
    const looked = before.latest === null ? "first" : before.latest === document ? "unchanged" : "changed";
    recordLook(state, tx, ctx, row, { found: document, change: looked });
    happened(within, row, "filed", { document, public_only: !signedIn, parts: isOpen(state, document) });
    return filed;
  });
/** The source said that what is held is what it has: that is a second sighting, for as long as the copy is held. */
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
function fileUnchanged(job: Job): Turn {
  const { state, ctx } = job;
  const now = still(job);
  const format = now?.served?.answer === "unchanged" ? (docRow(state, now.served.document)?.format ?? null) : null;
  const takes = now?.formats ?? null;
  if (now?.served?.answer === "unchanged" && canStand(state, now.served.document) && takes !== null)
    if (format === null || !takes.includes(format))
      return happens(job, "nothing_to_take", { answer: notCaptured("format_not_taken", { format }) });
  return landed(job, () =>
    state.transact(ctx, (tx): Landing => {
      const row = still(job);
      if (row?.served?.answer !== "unchanged") return refuse("over");
      const { document, observed, made } = row.served;
      if (!canStand(state, document)) return refuse("gone");
      const through = { route: "publisher" } as const;
      const validators = validatorsOf(state, row)?.held.validators ?? { etag: null, lastModified: null };
      const { latest } = heldThere(state, row, false);
      const filed = secondSighting(state, tx, ctx, {
        ...askedOf(row, made.onBehalfOf),
        document,
        address: row.address,
        signedIn: false,
        fetched: {
          transport: transportOf({ observed }, through),
          validators,
          unprotected: cameUnprotected(row.served) === true,
        },
        place: null,
      });
      if (!filed.ok) return filed;
      recordLook(state, tx, ctx, row, { found: document, change: latest === document ? "unchanged" : "changed" });
      const within = { tx, state, ctx };
      happened(within, row, "came_in", { arrived: filed.value.at });
      happened(within, row, "filed", { document, public_only: true, parts: false });
      return filed;
    }),
  );
}

// ---- parts ----

/** How often one call goes back for more parts: past the most a page is read for. */
const ROUNDS = 20;
/** Takes up the parts of the page that is in. What is still to come waits as the page itself would have. */
const takeParts: Step = async (job, row) => {
  if (!job.patient) return happens(job, "leaves", {});
  const { state, ctx, until } = job;
  const order = orderOf(row, job.signIn);
  const rounds = job.signIn === null ? 1 : ROUNDS;
  for (let round = 1; ; round += 1) {
    const now = still(job);
    if (now === null) return "rest";
    const worked = await workParts(state, ctx, now, {
      order,
      until,
      still: () => still(job),
      hears: (said) => hears(job, said),
      came: () => {
        job.came = true;
      },
    });
    const after = still(job);
    if (after === null) return "rest";
    switch (worked.parts) {
      case "done":
        return happens(job, "parts_done", {});
      case "refused":
        return orderRefused(job, after, worked.code);
      case "needs_login":
        return happens(job, "login_needed", { met: null, word: null });
      case "later":
        if (worked.until !== null) return waits(job, worked.until, { browser: worked.browser });
        if (round >= rounds || state.now() >= until) return happens(job, "leaves", {});
    }
  }
};

export const STEPS: Readonly<Record<RequestRow["step"], Step>> = {
  fetch: askAddress,
  keep: judge,
  render,
  file: fileIt,
  parts: takeParts,
};
