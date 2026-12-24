// Making a case's evidence ready: asking again for what would confirm each document's capture from outside, and for the
// parts of a page that an earlier capture's copy stood in for; leaving out what would tell an hour; and saying how a
// withheld source knows. Each is an act of a member's on one draft.
import { heldDocuments, type PagePart, partsOf } from "@civicsmith/intake-capture";
import {
  fetchAddress,
  oweDayEndTimestamp,
  readPublicAddress,
  retryAttestations,
  timestampMade,
} from "@civicsmith/intake-fetch";
import { readForUse } from "@civicsmith/intake-file-safety";
import { type Id, type Instant, instantAt, type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { dayOf, sealedOriginal } from "@civicsmith/slice-case-document";
import { originalSeal } from "@civicsmith/slice-content";
import { carryLook } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { partsAgainOf } from "./acks.ts";
import { leftOutOf, toBase64, vouchedFor } from "./attest.ts";
import { compose } from "./compose.ts";
import { CASE_PREPARATION_PACKAGE } from "./declare.ts";
import { PART_BYTES, PART_WITHIN_MS, PARTS_AT_ONCE, READY_AT_ONCE } from "./limits.ts";
import type { Stated } from "./materials.ts";
import { accept, refuse } from "./outcome.ts";
import { afterIn, positionIn } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { HANDS, OWNERS, reach, reasonOf } from "./sight.ts";
import { type PreparingState, putWords, runIn, type Shelf } from "./state.ts";
import { ASKED_AGAIN, KNOWS, LEFT_OUT, OWN_STAMP, PART_AGAIN, STAMP_OWED } from "./tables.ts";
import { keyOf, utf8 } from "./values.ts";

// ---- a timestamp of a document that travels as a copy, or of which the one held may not be shown ----

/** Asks for a timestamp over bytes the team holds, and keeps it; answers whether one came. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export async function stampOver(
  shelf: Shelf,
  document: Id<string>,
  bytes: Uint8Array,
  over: Sha256Hex,
  asked: "later" | "day_end",
): Promise<boolean> {
  const made = await timestampMade(shelf.state.given.fetching, bytes);
  if (!made.ok || made.value.states === null) return false;
  const { service, states, token } = made.value;
  const text = toBase64(token);
  const digest = startSha256().update(token).digest();
  shelf.write(null, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${OWN_STAMP} (project, document, token, over, service, states, bytes, asked) VALUES (${shelf.project}, ${document}, ${digest}, ${over}, ${service}, ${states}, ${text}, ${asked}) ON CONFLICT DO NOTHING`,
    );
    runIn(tx, sql`DELETE FROM ${STAMP_OWED} WHERE project = ${shelf.project} AND document = ${document}`);
  });
  return true;
}
/** The first 03:00 UTC after the day now running has ended. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
const dayEndAfter = (now: number): Instant => {
  const day = 24 * 60 * 60_000;
  return instantAt(Math.floor(now / day) * day + day + 3 * 60 * 60_000, "second");
};

/** Asks for a timestamp owed since a day has ended, once it is due; where none comes, it is asked for again an hour on. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function stampOwed(shelf: Shelf, ctx: CallContext, document: Id<string>): Promise<void> {
  const { given } = shelf.state;
  const forget = () =>
    shelf.write(null, (tx) =>
      runIn(tx, sql`DELETE FROM ${STAMP_OWED} WHERE project = ${shelf.project} AND document = ${document}`),
    );
  const [held] = heldDocuments(given.capturing, ctx, [document]);
  const owed = shelf.row(
    sql`SELECT over FROM ${STAMP_OWED} WHERE project = ${shelf.project} AND document = ${document}`,
  );
  if (held == null || held.capture === null || owed === null) return void forget();
  const later = instantAt(shelf.state.now() + 60 * 60_000, "second");
  // Put off before it is asked for, so that a run stopped here asks again and never at once.
  shelf.write(null, (tx) =>
    runIn(tx, sql`UPDATE ${STAMP_OWED} SET due = ${later} WHERE project = ${shelf.project} AND document = ${document}`),
  );
  if (owed.over === held.capture) {
    const file = await readForUse(given.safety, ctx, document, null, { offset: 0, length: PART_BYTES });
    if (file.ok && file.value.size > PART_BYTES) return void forget();
    if (file.ok) await stampOver(shelf, document, file.value.bytes, held.capture, "day_end");
    return;
  }
  const seal = originalSeal(given.contents, ctx, document);
  if (!seal.ok) return;
  const sealed = sealedOriginal(held.capture, seal.value.secret);
  await stampOver(shelf, document, utf8(sealed), sha256(sealed), "day_end");
}

/** Asks again for whatever a case could not show of one document's capture. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
async function askAgain(
  shelf: Shelf,
  ctx: CallContext,
  stated: Stated,
  draft: string,
  isTelling: boolean,
): Promise<void> {
  const { given } = shelf.state;
  const { document, capture, material, shown } = stated;
  const which = stated.attributed?.told.timestamps ?? "any";
  const isSealed = "sealed" in material && material.sealed;
  const over = material.sha256;
  if (shown.lacking.includes("archive_save")) await retryAttestations(given.fetching, ctx, capture);
  if (!shown.lacking.includes("timestamp") || leftOutOf(shelf, draft, document).has("timestamp")) return;
  if (isTelling) {
    if (!isSealed && which === "day_end") await oweDayEndTimestamp(given.fetching, ctx, capture);
    else
      shelf.write(ctx.caller, (tx) =>
        runIn(
          tx,
          sql`INSERT INTO ${STAMP_OWED} (project, document, over, due) VALUES (${shelf.project}, ${document}, ${over}, ${dayEndAfter(shelf.state.now())}) ON CONFLICT (project, document) DO UPDATE SET over = excluded.over`,
        ),
      );
    return;
  }
  if (isSealed) {
    const seal = originalSeal(given.contents, ctx, document);
    if (seal.ok) await stampOver(shelf, document, utf8(sealedOriginal(capture, seal.value.secret)), over, "later");
    return;
  }
  const again = await retryAttestations(given.fetching, ctx, capture);
  if (!again.ok || vouchedFor(shelf, ctx, { document, capture, sealed: null }, which).stamps.length > 0) return;
  // One is held that this case may not show, so no other is asked for by its own package: one is asked for here.
  const file = await readForUse(given.safety, ctx, document, null, { offset: 0, length: PART_BYTES });
  if (file.ok && file.value.size <= PART_BYTES) await stampOver(shelf, document, file.value.bytes, capture, "later");
}

// ---- a page's reused parts ----

type Came = {
  readonly came: "same" | "changed" | "not_had" | "not_tried";
  readonly why: string | null;
  readonly found: Sha256Hex | null;
};

/** Fetches one part from its own address, and answers what came of it. */
async function fetchedAgain(state: PreparingState, ctx: CallContext, address: string, held: Sha256Hex): Promise<Came> {
  const read = readPublicAddress(address);
  if (!read.ok) return { came: "not_tried", why: "no_address", found: null };
  const served = await fetchAddress(
    state.given.fetching,
    ctx,
    { address: read.value, directedBy: { directed: "none" }, signIn: null },
    { routes: "publisher", mostBytes: PART_BYTES, answerWithinMs: PART_WITHIN_MS, unlessChanged: null, from: null },
  );
  if (!served.ok)
    return served.code === "host_held"
      ? { came: "not_tried", why: "held_back", found: null }
      : { came: "not_had", why: served.code, found: null };
  if (served.value.answer !== "served") return { came: "not_had", why: "unread", found: null };
  const digest = startSha256();
  for (;;) {
    const piece = await served.value.body.next();
    if (!piece.ok) return { came: "not_had", why: piece.code, found: null };
    if (piece.value === null) break;
    digest.update(piece.value);
  }
  const found = digest.digest();
  return { came: found === held ? "same" : "changed", why: null, found };
}

/** Asks again for a page's reused parts not had yet for this draft, as far as the act's bound goes, and answers how many
 *  it asked for. What wasn't tried is recorded with why, and is no look. */
// canon:y120j7 — A re-fetch at ratification that was not attempted writes no row
// canon:arfq6z — What each level's looks record
async function partsAgain(
  shelf: Shelf,
  ctx: CallContext,
  draft: string,
  document: Id<string>,
  most: number,
): Promise<number> {
  const { state, project } = shelf;
  const reused: PagePart[] = [];
  for (let after: string | null = null; ; ) {
    const page: Awaited<ReturnType<typeof partsAt>> = await partsAt(state, ctx, document, after);
    if (!page.ok) return 0;
    reused.push(...page.value.items.filter((one) => one.reused && one.held !== null));
    after = page.value.next;
    if (after === null) break;
  }
  let asked = 0;
  for (const { address, held } of reused) {
    if (held === null) continue;
    const part = sha256(address);
    const had = shelf.row(
      sql`SELECT came FROM ${PART_AGAIN} WHERE project = ${project} AND draft = ${draft} AND document = ${document} AND part = ${part}`,
    );
    if (had?.came === "same" || had?.came === "changed") continue;
    const came: Came =
      asked >= most
        ? { came: "not_tried", why: "bound", found: null }
        : await fetchedAgain(state, ctx, address, held.capture);
    const at = state.instant();
    if (came.came !== "not_tried") {
      asked += 1;
      logLook(state, ctx, { draft, document, part, address, at, came });
    }
    shelf.write(ctx.caller, (tx) =>
      runIn(
        tx,
        sql`INSERT INTO ${PART_AGAIN} (project, draft, document, part, came, why, found, at) VALUES (${project}, ${draft}, ${document}, ${part}, ${came.came}, ${came.why}, ${came.found}, ${at}) ON CONFLICT (project, draft, document, part) DO UPDATE SET came = excluded.came, why = excluded.why, found = excluded.found, at = excluded.at`,
      ),
    );
  }
  return asked;
}
const partsAt = (state: PreparingState, ctx: CallContext, document: Id<string>, after: string | null) =>
  call(state.given.ops, ctx, partsOf, { document, after, limit: 200 });

function logLook(
  state: PreparingState,
  ctx: CallContext,
  look: {
    readonly draft: string;
    readonly document: string;
    readonly part: string;
    readonly address: string;
    readonly at: Instant;
    readonly came: Came;
  },
): void {
  const { draft, document, part, address, at, came } = look;
  const isHad = came.came !== "not_had";
  const carried = carryLook(
    state.given.looks,
    CASE_PREPARATION_PACKAGE,
    `ratification:${sha256(keyOf([draft, document, part, at]))}`,
    { by: ctx.caller, class: ctx.class, run: null },
    {
      at,
      level: "documents",
      authority: { kind: "ratification", act: draft as Id<string> },
      subject: { kind: "address", address },
      state: isHad ? "present" : "looked_indeterminate",
      governed: false,
      condition: isHad ? null : ((came.why ?? "not_had") as ForeignCode),
      bound: null,
      result: isHad ? { kind: "address", address } : null,
      change: isHad ? (came.came === "same" ? "unchanged" : "changed") : null,
      detail: null,
    },
  );
  if (!carried.ok) throw new TypeError(`case-preparation: a look at a page's part was refused (${carried.code})`);
}

// ---- the acts ----

// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
export const readyEvidenceRun: RunOf<typeof C.readyEvidence> = async (state, ctx, args) => {
  const reached = await reach(state, ctx, args, HANDS);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const list = ["ready", shelf.project, draft.draft];
  const after = afterIn(list, args.after);
  if (!after.ok) return after;
  const made = await compose({
    shelf,
    ctx,
    draft,
    opens: "closed",
    publisher: ctx.caller,
    preparedAt: state.instant(),
    named: null,
  });
  const unasked = new Set(made.wants.flatMap((one) => (one.want === "parts_asked_again" ? [one.document] : [])));
  const isMissing = (one: Stated): boolean => {
    const parts = partsAgainOf(shelf, draft.draft, one.document);
    const isPartial = parts !== null && parts.notHad + parts.notTried.bound + parts.notTried.held_back > 0;
    return one.shown.lacking.length > 0 || unasked.has(one.document) || isPartial;
  };
  const wanting = [...made.materials.stated.values()]
    .filter((one) => one.relied && one.attributed !== null && isMissing(one))
    .sort((a, b) => (a.document < b.document ? -1 : 1));
  const from = after.value ?? 0;
  const batch = wanting.slice(from, from + READY_AT_ONCE);
  const today = dayOf(state.instant());
  const results: C.MadeReady[] = [];
  let parts = 0;
  for (const one of batch) {
    const { document } = one;
    // While such material came in today, a new timestamp of anything in the case would tell that it was in by then.
    const isTelling = one.isWithheld || made.days.has(today);
    if (one.shown.lacking.length > 0) await askAgain(shelf, ctx, one, draft.draft, isTelling);
    parts += await partsAgain(shelf, ctx, draft.draft, document, PARTS_AT_ONCE - parts);
    const at = state.instant();
    shelf.write(ctx.caller, (tx) =>
      runIn(
        tx,
        sql`INSERT INTO ${ASKED_AGAIN} (project, draft, document, at) VALUES (${shelf.project}, ${draft.draft}, ${document}, ${at}) ON CONFLICT (project, draft, document) DO UPDATE SET at = excluded.at`,
      ),
    );
    results.push(madeReady(shelf, ctx, draft.draft, one));
  }
  return accept({
    made: results,
    next: from + READY_AT_ONCE < wanting.length ? positionIn(list, from + READY_AT_ONCE) : null,
    withheld: made.gathered.entries.some(({ stands }) => stands === "unseen") || made.materials.unstated.size > 0,
  });
};
/** What a document still lacks once it was asked for again. */
function madeReady(
  shelf: Shelf,
  ctx: CallContext,
  draft: string,
  { document, capture, material, attributed }: Stated,
): C.MadeReady {
  const sealed = "sealed" in material && material.sealed ? material.sha256 : null;
  const vouched = vouchedFor(shelf, ctx, { document, capture, sealed }, attributed?.told.timestamps ?? "any");
  const leftOut = leftOutOf(shelf, draft, document);
  const hasStamp = vouched.stamps.length > 0 && !leftOut.has("timestamp");
  const hasCopy = material.origin === null || (vouched.archives.length > 0 && !leftOut.has("archived_copy"));
  return {
    document,
    lacking: [...(hasStamp ? [] : ["timestamp" as const]), ...(hasCopy ? [] : ["archive_save" as const])],
    waits: !hasStamp && vouched.waits !== null,
    parts: partsAgainOf(shelf, draft, document),
  };
}

/** Whether what is named of a document would tell the hour an unnamed source's material came in: a signed account may
 *  always, which only a reader can judge. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
function tellsHour(stated: Stated, days: ReadonlySet<string>, what: C.LeavesOut): boolean {
  if (days.size === 0) return false;
  if (what === "signed_accounts") return stated.shown.accounts.length > 0;
  const by = what === "timestamp" ? "timestamp" : "archive";
  return stated.material.attestations.some((one) => {
    if (one.by !== by) return false;
    const day = "day" in one ? one.day : "at" in one ? one.at.slice(0, 10) : "";
    return (
      days.has(day) ||
      (what === "archived_copy" &&
        "locator" in one &&
        [...days].some((of) => String(one.locator).includes(of.replaceAll("-", ""))))
    );
  });
}

export const leaveOutRun: RunOf<typeof C.leaveOutOfCase> = async (state, ctx, args) => {
  const reached = await reach(state, ctx, args, OWNERS);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const document = args.document as Id<string>;
  const { what, leftOut } = args;
  const made = await compose({
    shelf,
    ctx,
    draft,
    opens: "closed",
    publisher: ctx.caller,
    preparedAt: state.instant(),
    named: null,
  });
  const stated = made.materials.stated.get(document);
  if (stated === undefined || stated.attributed === null) return refuse("not_in_the_case");
  const isOut = leftOutOf(shelf, draft.draft, document).has(what);
  if (leftOut && !isOut && !tellsHour(stated, made.days, what)) return refuse("tells_no_hour");
  if (leftOut !== isOut)
    shelf.write(ctx.caller, (tx) =>
      runIn(
        tx,
        leftOut
          ? sql`INSERT INTO ${LEFT_OUT} (project, draft, document, what, by_actor, at) VALUES (${shelf.project}, ${draft.draft}, ${document}, ${what}, ${ctx.caller}, ${state.instant()}) ON CONFLICT DO NOTHING`
          : sql`DELETE FROM ${LEFT_OUT} WHERE project = ${shelf.project} AND draft = ${draft.draft} AND document = ${document} AND what = ${what}`,
      ),
    );
  return accept({ document, what, leftOut });
};

// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export const sayHowRun: RunOf<typeof C.sayHowTheyKnow> = async (state, ctx, args) => {
  const reached = await reach(state, ctx, args, OWNERS);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const material = args.material as Id<string>;
  const made = await compose({
    shelf,
    ctx,
    draft,
    opens: "closed",
    publisher: ctx.caller,
    preparedAt: state.instant(),
    named: null,
  });
  const stated = made.materials.stated.get(material);
  if (stated === undefined) return refuse("not_in_the_case");
  if (!stated.isWithheld) return refuse("source_not_withheld");
  const words = "words" in args.knows ? reasonOf(state, args.knows.words) : null;
  if ("words" in args.knows && words === null) return refuse("text_malformed");
  const said = `knows:${state.draw(16)}`;
  shelf.write(ctx.caller, (tx) => {
    const [before] = runIn(
      tx,
      sql`SELECT said FROM ${KNOWS} WHERE project = ${shelf.project} AND draft = ${draft.draft} AND material = ${material}`,
    );
    if (before !== undefined) putWords(tx, shelf, String(before.said), null);
    runIn(
      tx,
      sql`INSERT INTO ${KNOWS} (project, draft, material, said, safe, by_actor, at) VALUES (${shelf.project}, ${draft.draft}, ${material}, ${said}, ${words === null ? 0 : 1}, ${ctx.caller}, ${state.instant()}) ON CONFLICT (project, draft, material) DO UPDATE SET said = excluded.said, safe = excluded.safe, by_actor = excluded.by_actor, at = excluded.at`,
    );
    putWords(tx, shelf, said, words);
  });
  return accept({ material, knows: words === null ? { notSafeToSay: true } : { words } });
};
