// What confirms a document's capture in one case: which of what the team holds the case may show, what it lacks, and
// where asking again for it stands (the table in `standing.ts`).
import { type Attestations, attestationsOf } from "@civicsmith/intake-attestations";
import { captureAccounts } from "@civicsmith/intake-review";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type CaseDay, dayOf } from "@civicsmith/slice-case-facts";
import type * as C from "../contract.ts";
import { heldCredit, remember, wordId } from "./credit.ts";
import { leftOutRows } from "./said.ts";
import { confirmStands, type Stamp, stampShown, statedOn } from "./standing.ts";
import type { State } from "./state.ts";
import { ASKED_AGAIN, TOKEN } from "./tables.ts";

export type Account = { readonly by: Actor; readonly at: Instant; readonly words: string };
/** The signed accounts of a document's capture whose words are here. In a team's copy put back those of one are not
 *  until a part that holds them is opened, and a case shows none without them. */
export async function accountsOf(state: State, ctx: CallContext, document: string): Promise<readonly Account[]> {
  const read = await call(state.given.ops, ctx, captureAccounts, { document });
  return read.ok ? read.value.flatMap(({ by, at, words }) => (words === null ? [] : [{ by, at, words }])) : [];
}

/** The last time what confirms a document was asked for again for a draft. */
export function askedAgainOf(state: State, { project, draft }: C.DraftHere, document: string) {
  const [row] = state.rows(
    project,
    sql`SELECT act, form, due, at FROM ${ASKED_AGAIN} WHERE project = ${project} AND draft = ${draft} AND document = ${document} ORDER BY act DESC LIMIT 1`,
  );
  return row === undefined
    ? null
    : {
        act: Number(row.act),
        form: String(row.form) as "own" | "sealed",
        due: row.due === null ? null : (String(row.due) as Instant),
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
  return (held?.attempts ?? []).flatMap((attempt) =>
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
}

/** What is known of a document as what confirms it is worked out. */
export type Told = {
  readonly material: Id<string>;
  readonly own: Sha256Hex;
  readonly stated: Sha256Hex;
  readonly sealed: boolean;
  readonly source: Pick<C.SourceHere, "withheld" | "timestamps">;
  /** Whether it came from an address, so that an archive's copy is asked for beside a timestamp. */
  readonly fromAddress: boolean;
};
type Shown = C.ConfirmedHere & {
  /** What an owner's leaving out keeps from the case, and what is told of it, for the act that leaves it out. */
  readonly stamp: Stamp | null;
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
  const copy = one.source.withheld
    ? undefined
    : held?.attempts.find((attempt) => attempt.kind === "archive_save" && attempt.outcome === "held");
  const archive = copy !== undefined && "copy" in copy ? copy : null;
  const showsArchive = archive !== null && !isOut("archived_copy");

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
    ...(showsArchive ? [{ by: "archive", locator: archive.copy, at: statedOn(days, archive.at, dayOf) }] : []),
  ] as C.ConfirmedHere["shown"];

  // One signed over the document's own fingerprint would let what a copy leaves out be found by trying.
  const whoseWords = accounts.map(({ by }) => ({
    id: wordId(state, project, one.material, by),
    document: one.material,
    member: by,
  }));
  remember(state, project, whoseWords);
  const isShown = (account: Account) =>
    !one.sealed &&
    !isOut("signed_accounts") &&
    heldCredit(state, draft, { attested: wordId(state, project, one.material, account.by) }).credit?.level === "name";

  const lacking: C.Lacking[] = [];
  if (isDocument && shownStamp === null) lacking.push("timestamp");
  if (isDocument && one.fromAddress && !one.source.withheld && !showsArchive) lacking.push("archive_save");

  // Once a document comes to travel as a copy, or its timestamp is left out, what was asked for its timestamp before
  // counts no more.
  const last = askedAgainOf(state, draft, one.material);
  const outSince = isOut("timestamp") ? (out.get("timestamp")?.act ?? 0) : 0;
  const counts =
    last !== null &&
    (!lacking.includes("timestamp") || (last.form === (one.sealed ? "sealed" : "own") && last.act > outSince));
  const due = lacking.includes("timestamp") && counts ? last.due : null;
  const stands = confirmStands({
    asked: counts,
    lacks: lacking.length > 0,
    owed: due !== null && due > state.instant(),
  });
  return {
    shown,
    accounts: accounts.map((account) => ({
      account: wordId(state, project, one.material, account.by),
      ...account,
      inTheCase: isShown(account),
    })),
    lacking,
    waits: stands === "waits",
    due: stands === "waits" ? due : null,
    askedAgain: stands === "not_asked" ? null : (last?.at ?? null),
    stamp,
    archive,
  };
}
