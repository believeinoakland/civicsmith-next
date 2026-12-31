// What confirms a document's capture in one case: which of what the team holds the case may show, what it lacks, and
// where asking again for it stands (the table in `standing.ts`).
import { type Attestations, attestationsOf } from "@civicsmith/intake-attestations";
import { documentFacts } from "@civicsmith/intake-capture";
import { captureAccounts } from "@civicsmith/intake-review";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type CaseDay, dayOf } from "@civicsmith/slice-case-facts";
import type * as C from "../contract.ts";
import { type Named, standingOf } from "./credit.ts";
import { behindOf, capturedBy, vouching } from "./reach.ts";
import { leftOutRows } from "./said.ts";
import { confirmStands, type Stamp, stampOfArchive, stampShown, statedOn } from "./standing.ts";
import type { State } from "./state.ts";
import { ASKED_AGAIN, TOKEN } from "./tables.ts";

export type Account = { readonly by: Actor; readonly at: Instant; readonly words: string };
/** The signed accounts of a document's capture whose words are here. In a team's copy put back those of one are not
 *  until a part that holds them is opened, and a case shows none without them. */
export async function accountsOf(state: State, ctx: CallContext, document: string): Promise<readonly Account[]> {
  const read = await call(state.given.ops, ctx, captureAccounts, { document });
  return read.ok ? read.value.flatMap(({ by, at, words }) => (words === null ? [] : [{ by, at, words }])) : [];
}

/** An account's own id, since one member may sign several of one document: made under the project's secret, so that it
 *  tells neither who nor which. */
const accountId = (state: State, project: string, document: string, one: Account): Id<string> =>
  `ACCOUNT-${state.sealed(project, "account", [document, one.by, one.at, one.words]).slice(0, 32)}` as Id<string>;
/** The last time what confirms a document was asked for again for a draft. */
export function askedAgainOf(state: State, { project, draft }: C.DraftHere, document: string) {
  const [row] = state.rows(
    project,
    sql`SELECT act, form, due, put_off, at FROM ${ASKED_AGAIN} WHERE project = ${project} AND draft = ${draft} AND document = ${document} ORDER BY act DESC LIMIT 1`,
  );
  return row === undefined
    ? null
    : {
        act: Number(row.act),
        form: String(row.form) as "own" | "sealed",
        due: row.due === null ? null : (String(row.due) as Instant),
        putOff: Number(row.put_off) === 1,
        at: String(row.at) as Instant,
      };
}
/** Every timestamp held over the fingerprint a case states of a document: the record's own over its file, or, of one
 *  sealed, those kept here (`TOKEN`). Which arrival one was asked for is told by its record alone. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export function stampsOf(state: State, project: string, one: Told, held: Attestations | null): readonly Stamp[] {
  if (one.sealed)
    return state
      .rows(
        project,
        sql`SELECT * FROM ${TOKEN} WHERE project = ${project} AND document = ${one.material} AND fingerprint = ${one.stated}`,
      )
      .map((row) => ({
        token: String(row.token),
        authority: String(row.authority),
        at: String(row.states ?? row.asked),
        asked: String(row.asked),
        as: "later",
        dayEnded: Number(row.day_ended) === 1,
        forGiven: false,
      }));
  return stampsAmong(held?.attempts ?? []);
}
/** The timestamps among what was asked over one file, each with what its record tells of how it was asked for. */
const stampsAmong = (attempts: Attestations["attempts"]): readonly Stamp[] =>
  attempts.flatMap((attempt) =>
    attempt.kind === "timestamp" && attempt.outcome === "held"
      ? [
          {
            token: attempt.token,
            authority: attempt.service,
            at: attempt.states ?? attempt.at,
            asked: attempt.at,
            as: attempt.asked,
            dayEnded: attempt.asked === "day_end",
            forGiven: attempt.arrival === "given" || (attempt.arrival === null && attempt.asked === "at_capture"),
          },
        ]
      : [],
  );

/** What is known of a document as what confirms it is worked out. */
export type Told = {
  readonly material: Id<string>;
  readonly own: Sha256Hex;
  readonly stated: Sha256Hex;
  readonly sealed: boolean;
  readonly source: Pick<C.SourceHere, "withheld" | "timestamps">;
  /** Whether it came from an address, so that an archive's copy is asked for beside a timestamp. */
  readonly fromAddress: boolean;
  /** Whether, having none itself, it was cut from an archive that came from one, whose copy is asked for instead. */
  readonly cutFromServed: boolean;
  /** The archive file that would travel with it, by its digest; `null` for none. */
  readonly container: Sha256Hex | null;
};
/** The archives a document was cut from, however far, that came from an address. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
export const servedAround = (state: State, id: Id<string>): readonly Id<string>[] =>
  behindOf(state, id, "unpacked").filter((one) => documentFacts(state.given.capturing, [one])[0]?.address != null);

type Shown = C.ConfirmedHere & {
  /** What an owner's leaving out keeps from the case, and what is told of it, for the act that leaves it out. */
  readonly stamps: readonly Stamp[];
  readonly archive: { readonly at: Instant } | null;
};

// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export function confirmedHere(
  state: State,
  ctx: CallContext,
  draft: C.DraftHere,
  one: Told,
  days: readonly CaseDay[],
  accounts: readonly Account[],
): Shown {
  const { project } = draft;
  const isDocument = !one.material.startsWith("OBS");
  const read = isDocument ? attestationsOf(state.given.attesting, ctx, one.own) : null;
  const held = read?.ok === true ? read.value : null;
  const out = leftOutRows(state, draft, one.material);
  const isOut = (what: C.LeavesOut) => out.get(what)?.out === true;
  const tellsHour = (at: string) => days.includes(dayOf(at as Instant));

  const stamps = stampsOf(state, project, one, held);
  const may = one.source.timestamps;
  const stamp = stampShown(stamps, may);
  const shownStamp = isOut("timestamp")
    ? stampShown(
        stamps.filter(({ at }) => !tellsHour(at)),
        may,
      )
    : stamp;
  // Of all the archives it was cut from, one that doesn't travel is told of nowhere: nobody could hold a timestamp to it.
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  const itsArchive = one.container === null ? undefined : held?.carried.find((its) => its.container === one.container);
  const overIt = isDocument && !one.source.withheld ? stampsAmong(itsArchive?.attempts ?? []) : [];
  const archiveStamp = stampOfArchive(overIt, may, stamp);
  const shownOver = isOut("timestamp")
    ? stampOfArchive(
        overIt.filter(({ at }) => !tellsHour(at)),
        may,
        shownStamp,
      )
    : archiveStamp;
  // Where the address of the first copy is left out, one that the archive made on another day tells no hour.
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  const around = one.cutFromServed ? (held?.carried ?? []) : [];
  const copies = one.source.withheld
    ? []
    : [...(held?.attempts ?? []), ...around.flatMap(({ attempts }) => attempts)].filter(
        (attempt) => attempt.kind === "archive_save" && attempt.outcome === "held",
      );
  const archive = copies[0] ?? null;
  const shownArchive = isOut("archived_copy") ? (copies.find(({ at }) => !tellsHour(at)) ?? null) : archive;

  const day = <T extends object>(at: Instant, rest: T) =>
    one.source.withheld ? { ...rest, day: dayOf(at) } : { ...rest, at: statedOn(days, at, dayOf) };
  const shown = [
    ...(shownStamp === null
      ? []
      : [
          day(shownStamp.at as Instant, {
            by: "timestamp",
            authority: shownStamp.authority,
            token: shownStamp.token as Sha256Hex,
          }),
        ]),
    ...(shownArchive === null
      ? []
      : [{ by: "archive", locator: shownArchive.copy, at: statedOn(days, shownArchive.at, dayOf) }]),
  ] as C.ConfirmedHere["shown"];

  // One signed over the document's own fingerprint would let what a copy leaves out be found by trying. A member who gave
  // their word for the document is named with it; whoever captured it is credited for that under everything else.
  const words = isDocument ? (vouching(state, ctx, one.material) ?? []) : [];
  const captured = capturedBy(state, one.material);
  const isByName = (member: Actor): boolean => {
    const named: Named | null = words.includes(member)
      ? { kind: "attested", thing: one.material, member }
      : captured.includes(member)
        ? { kind: "everything_else", thing: "", member }
        : null;
    return named !== null && standingOf(state, draft, named).level === "name";
  };
  const isShown = (account: Account) => !one.sealed && !isOut("signed_accounts") && isByName(account.by);

  const lacking: C.Lacking[] = [];
  if (isDocument && shownStamp === null) lacking.push("timestamp");
  const isServed = one.fromAddress || one.cutFromServed;
  if (isDocument && isServed && !one.source.withheld && shownArchive === null) lacking.push("archive_save");
  // Of a file cut from an archive none is ever asked for itself: whether one was is told of each archive it came in.
  const isUnasked = (capture: Sha256Hex): boolean => {
    const its = attestationsOf(state.given.attesting, ctx, capture);
    return !its.ok || its.value.noArchiveSave !== null;
  };
  const isNoneAsked = (): boolean =>
    one.cutFromServed ? around.every(({ container }) => isUnasked(container)) : held?.noArchiveSave !== null;

  // Any the team holds counts, one over the original of a sealed fingerprint too.
  const heldAt = [
    ...stamps.map(({ at }) => at),
    ...(held?.attempts ?? []).flatMap((one) =>
      one.kind === "timestamp" && one.outcome === "held" ? [one.states ?? one.at] : [],
    ),
  ];
  const isEarlier = heldAt.some((at) => shownStamp === null || at < shownStamp.at);
  const earlier = one.source.withheld ? (isEarlier ? "left_out" : "none") : null;

  // Once a document comes to travel as a copy, or its timestamp is left out, what was asked for its timestamp before
  // counts no more.
  const last = askedAgainOf(state, draft, one.material);
  const outSince = isOut("timestamp") ? (out.get("timestamp")?.act ?? 0) : 0;
  const isLast =
    last !== null &&
    (!lacking.includes("timestamp") || (last.form === (one.sealed ? "sealed" : "own") && last.act > outSince));
  const due = lacking.includes("timestamp") && isLast ? last.due : null;
  const isOwed = due !== null && due > state.instant();
  const counts = isLast && (!last.putOff || isOwed);
  const stands = confirmStands({
    asked: counts,
    lacks: lacking.length > 0,
    owed: isOwed,
  });
  return {
    shown,
    accounts: accounts.map((account) => ({
      account: accountId(state, project, one.material, account),
      ...account,
      inTheCase: isShown(account),
    })),
    lacking,
    earlier,
    waits: stands === "waits",
    due: stands === "waits" ? due : null,
    archiveUnasked: lacking.includes("archive_save") && held !== null && isNoneAsked(),
    askedAgain: stands === "not_asked" ? null : (last?.at ?? null),
    cutFromServed: one.cutFromServed,
    overArchive:
      shownOver === null
        ? null
        : {
            by: "timestamp",
            over: "container",
            authority: shownOver.authority,
            at: statedOn(days, shownOver.at as Instant, dayOf),
            token: shownOver.token as Sha256Hex,
          },
    stamps: [stamp, archiveStamp].filter((its) => its !== null),
    archive,
  };
}
