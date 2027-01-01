// What members are told: that a text they approved was not recorded as sent. What owners are told is `owners-told.ts`'. An item is derived at each reading, for
// the member who approved the text alone, and only while they see it.

import { declareItemKind, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { actionOver } from "@civicsmith/slice-filing-facts";
import type * as C from "../contract.ts";
import { basisMoved } from "./basis.ts";
import { PACKAGE_NAME, recordTextSent, TYPE, takeBackApproval } from "./declare.ts";
import { type Eyes, textSeen } from "./eyes.ts";
import { type ApprovalHeld, approvalsHeld, fileHeld, textsApprovedBy } from "./held.ts";
import type { VersionOf } from "./lines.ts";
import { latestOf, listsGone, upon } from "./outgoing.ts";
import { OTHERWISE } from "./owners-told.ts";
import { statementsMoved } from "./placed.ts";
import { sentNow } from "./standing.ts";
import { orderAfter, positionAt, type State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

const UNSENT = must(
  declareItemKind<C.UnsentCode>({
    owner: PACKAGE_NAME,
    name: "approved_unsent",
    // Never given to another kind: what members did with items is kept under it.
    id: "filings-1",
    aboutBody: false,
    machineWork: false,
    says: ["approved_unsent", "approved_basis_moved"],
    class: "to_do",
    resolves: [recordTextSent, takeBackApproval],
  }),
  "the kind of item for an approved text",
);
export const FILINGS_ITEMS: typeof C.FILINGS_ITEMS = Object.freeze([UNSENT, OTHERWISE] as const);

/** The approval that a member is reminded of: theirs that stands, of the latest version of a text that is not sent,
 *  while its action goes on. */
function reminded(state: State, eyes: Eyes, of: VersionOf): ApprovalHeld | null {
  const { text, version } = of;
  if (eyes.action === null || actionOver(eyes.action) || sentNow(state, text.text) !== null) return null;
  const mine = approvalsHeld(state, text.text).find(
    (one) => one.by === eyes.ctx.caller && one.version === version.version && one.state === "standing",
  );
  return mine ?? null;
}
function itemOf(eyes: Eyes, of: VersionOf, held: ApprovalHeld) {
  const { approval, at, by, basis } = held;
  const { text, project, action } = of.text;
  // Of a file emptied since, what filled it is gone, and it can be sent no more as it was approved.
  const emptied = (fileHeld(eyes.state, { approval }, of.version)?.text ?? null) === null;
  const moved =
    basisMoved(eyes, upon(eyes, of), basis) || statementsMoved(eyes, of) || emptied || listsGone(eyes, of, held);
  const code = moved ? "approved_basis_moved" : "approved_unsent";
  const says = { code, values: {} } as const;
  return {
    ...{ kind: UNSENT, key: approval, subject: { kind: TYPE.name, id: text, title: null }, instances: [] },
    case: project === null ? null : { kind: "project" as const, id: project },
    ...{ summary: says, detail: says, basis: { rests: [{ kind: "action", id: action }], derivation: null } },
    ...{ door: null, options: [], raised: { at }, deadline: null, addressed: [{ to: "member", member: by }] as const },
  };
}

const LIST = "items";
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const producer = (state: State): ItemProducerSpec => ({
  name: "filings",
  raises: [UNSENT],
  async read(ctx, after, limit) {
    state.moved();
    const from = orderAfter(state, LIST, after, 0);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    const found = [];
    for (const { text: id, order } of textsApprovedBy(state, ctx.caller, from.value)) {
      if (found.length > limit) break;
      const seen = textSeen(state, ctx, id);
      if (seen === null) continue;
      const of = latestOf(state, seen.text);
      const mine = reminded(state, seen.eyes, of);
      if (mine !== null) found.push({ order, item: itemOf(seen.eyes, of, mine) });
    }
    const page = found.slice(0, limit);
    const last = page.at(-1);
    const next = found.length > limit && last !== undefined ? positionAt(state, LIST, last.order) : null;
    return accept({ items: page.map(({ item }) => item), next });
  },
});
