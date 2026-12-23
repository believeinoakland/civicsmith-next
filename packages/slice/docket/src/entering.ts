// Filing to the team's record: by a member, from a document or from what somebody sent; and by a package above, in the
// commit that records what it files.
import { arrivalsOf } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import { type FileItemCode, fileItem, itemRecorded } from "@civicsmith/intake-sources";
import type { CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  columnsOf,
  type Filing,
  filingHeld,
  filingRead,
  hasStanding,
  type ItemStated,
  keepAct,
  type Stated,
  standsOf,
  tellMoved,
} from "./filing.ts";
import { FILING_ID } from "./ids.ts";
import { type Sent, sentItem } from "./inbox.ts";
import { alreadyFiled, filedBefore, judgeStated } from "./judge.ts";
import { type Answer, accept, type Judged, must, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import { actRefused, DocketState, owns, runIn } from "./state.ts";
import { CLAIM_ASIDE, FILING, STATED } from "./tables.ts";
import { keyOf } from "./values.ts";

export const filedAs = (state: DocketState, one: Filing): C.Filed => ({ filing: one.id, stands: standsOf(state, one) });
export function filedNow(state: DocketState, id: string): C.Filed {
  const one = filingHeld(state, id);
  if (one === null) throw new TypeError("docket: a filing just written is not held");
  return filedAs(state, one);
}

export type Entering = {
  readonly states: Stated;
  readonly document: string | null;
  readonly item: string | null;
  readonly found: C.FoundBy;
};
/** Files what is stated, in an open transaction of a member's own act. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:3f6drk — A docket entry never makes anything evidence
export function enter(
  state: DocketState,
  tx: Transaction,
  ctx: CallContext,
  { states: given, document, item, found }: Entering,
): Judged<C.FilingId, C.StatedRefused | C.FiledAlready> {
  const judged = judgeStated(state, ctx, given, document);
  if (!judged.ok) return judged;
  const { one, states } = judged.value;
  const before = filedBefore(state, states, document);
  if (before !== null) return alreadyFiled(before);
  const at = state.instant();
  const id: C.FilingId = must(allocateId(tx, FILING_ID, Number(at.slice(0, 4)), null), "a filing's id");
  const { goes, owes, contests, private: names } = columnsOf(states);
  runIn(
    tx,
    sql`INSERT INTO ${FILING} (filing, case_id, edition, project, kind, document, item, found, by_actor, at, goes, owes, contests, private, acts) VALUES (${id}, ${one.id}, ${states.edition}, ${one.project}, ${states.kind}, ${document}, ${item}, ${found}, ${ctx.caller}, ${at}, ${goes}, ${owes}, ${contests}, ${names}, 0)`,
  );
  const act = keepAct(state, tx, ctx, id, { did: "filed", reason: states.reason });
  runIn(tx, sql`INSERT INTO ${STATED} (act, filing, states) VALUES (${act}, ${id}, ${keyOf(states)})`);
  if (contests === 1)
    tellMoved(state, tx, { filing: id, edition: states.edition }, { happened: "contests", stands: true });
  return accept(id);
}

/** How a document came to the team's notice, as its arrival tells it. */
// canon:3r4djs — How responses are found and placed after publication
function foundOf(state: DocketState, document: string | null): C.FoundBy {
  if (document === null) return "member";
  const [first] = arrivalsOf(state.given.capturing, document as Id<string>);
  // Nobody stood behind what a watch or a sweep fetched.
  return first !== undefined && first.came === "fetched" && first.by === null ? "watch" : "member";
}

// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export function fileFor(
  docket: C.Docket,
  open: Transaction,
  ctx: CallContext,
  given: AsData<C.FilingStated>,
  document: Id<string> | null,
): Judged<C.Filed, NotASession | CapabilityMissing | C.StatedRefused | C.FiledAlready> {
  const state = DocketState.of(docket);
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const states = given as unknown as Stated;
  const filed = enter(state, state.join(open), ctx, { states, document, item: null, found: foundOf(state, document) });
  return filed.ok ? accept(filedNow(state, filed.value)) : filed;
}

/** The filing an inbox item was filed as and that nobody has taken back, `null` for none. */
export function filedFrom(state: DocketState, item: string): Filing | null {
  const row = state.row(
    sql`SELECT * FROM ${FILING} WHERE item = ${item} AND (ended IS NULL OR ended <> 'taken_back') ORDER BY n DESC LIMIT 1`,
  );
  return row === null ? null : filingRead(state, row);
}

type ItemRefused =
  | C.SubmissionUnknown
  | C.SubmissionStanding
  | C.SubmissionOther
  | C.OwnerDecides
  | "arguments_malformed"
  | "files_unavailable"
  | NotASession
  | CapabilityMissing;
/** A refusal of the inbox's to file an item, as this package says it. */
function itemRefusal(code: FileItemCode): ItemRefused {
  switch (code) {
    case "not_a_session":
    case "capability_missing":
      return code;
    case "item_unknown":
      return "submission_unknown";
    // The bytes were held openly before, or wait no longer: the item stands as nothing can be filed from.
    case "item_standing":
    case "file_not_waiting":
    case "held_openly":
      return "submission_standing";
    default:
      return "arguments_malformed";
  }
}

/** Files an item somebody sent: as a document first, in the corpus' own commit, then here, and then the inbox is told.
 *  Stopped between any two, the same call finds what was done and goes on. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:rmtktn — The consequences of a change are written before the record of the change
async function fileSent(
  state: DocketState,
  ctx: CallContext,
  states: Stated,
  item: string,
  weighed: ItemStated,
): Answer<C.Filed, ItemRefused | C.StatedRefused | C.FiledAlready> {
  const found = await sentItem(state, ctx, item);
  if (found === null) return refuse("submission_unknown");
  const { sent, hold, inboxItem } = found;
  const before = filedFrom(state, inboxItem.item);
  if (before !== null) {
    itemRecorded(hold, ctx, inboxItem.item);
    return accept(filedAs(state, before));
  }
  const isAside = state.row(sql`SELECT 1 AS held FROM ${CLAIM_ASIDE} WHERE item = ${inboxItem.item}`) !== null;
  if (isAside || inboxItem.status === "expunged") return refuse("submission_standing");
  if (states.case !== sent.case || states.edition !== sent.edition) return refuse("submission_other");
  const judged = judgeStated(state, ctx, states, "to_come");
  if (!judged.ok) return judged;
  if (!isClaimKept(sent, states) && !owns(state, ctx.caller, judged.value.one.project)) return refuse("owner_decides");
  const filed = await fileItem(hold, ctx, inboxItem.item, {
    ...weighed,
    purpose: { question: null, project: null },
    limitedTo: null,
  });
  if (!filed.ok) return refuse(itemRefusal(filed.code));
  const { document } = filed.value;
  const done = state.transact(ctx.caller, (tx) => {
    // Another call may have filed it while the document was made.
    const meanwhile = filedFrom(state, inboxItem.item);
    if (meanwhile !== null) return accept(meanwhile.id);
    return enter(state, tx, ctx, { states, document, item: inboxItem.item, found: "sent" });
  });
  if (!done.ok) return done;
  itemRecorded(hold, ctx, inboxItem.item);
  await arm(state.given.scheduler);
  return accept(filedNow(state, done.value));
}
/** Whether what is stated of an item takes its sender for whom they say they are, or they claimed no standing. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
const isClaimKept = ({ as }: Sent, states: Stated): boolean =>
  as === "other" || (states.kind === "response" && hasStanding(states.from));

export const fileRun: RunOf<typeof C.fileToDocket> = async (state, ctx, { states: given, rests }) => {
  const states = given as unknown as Stated;
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  if (rests !== null && "item" in rests) return fileSent(state, ctx, states, rests.item, rests.stated);
  const document = rests === null ? null : rests.document;
  const done = state.transact(ctx.caller, (tx) =>
    enter(state, tx, ctx, { states, document, item: null, found: foundOf(state, document) }),
  );
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept(filedNow(state, done.value));
};
