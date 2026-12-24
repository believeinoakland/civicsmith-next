// What members are told: that something sent to a docket waits. An item is derived at each reading, under the caller's
// own sight, and what a filing waits for is `slice/docket-signing`'s to raise.
import { discardItems } from "@civicsmith/intake-sources";
import { declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { fileToDocket, PACKAGE_NAME, setClaimAside } from "./declare.ts";
import { submissionsWaiting } from "./door.ts";
import { caseOf, titleOf } from "./record.ts";
import { isSession, orderAfter, owns, positionAt, type State } from "./state.ts";
import { accept, digestOf, must, refuse } from "./values.ts";

const SUBMISSION_WAITS = must(
  declareItemKind<C.SubmissionWaitsCode>({
    owner: PACKAGE_NAME,
    name: "docket_submission_waits",
    // An id is never given to another kind: what members did with items is kept under it.
    id: "docket-1",
    says: ["claimed_response_waits", "submission_waits"],
    class: "to_do",
    resolves: [fileToDocket, setClaimAside, discardItems],
    aboutBody: false,
    machineWork: false,
  }),
  "the kind of item for what was sent",
);
export const DOCKET_ITEMS: typeof C.DOCKET_ITEMS = Object.freeze([SUBMISSION_WAITS] as const);

/** The place of a thing in an order that tells nothing of it. */
const placeOf = (item: string): number => Number.parseInt(digestOf(item).slice(0, 12), 16);

// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
export const producer = (state: State): ItemProducerSpec => ({
  name: "docket",
  raises: DOCKET_ITEMS,
  async read(ctx, after, limit) {
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const from = orderAfter(state, "items", after, -1);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    const waiting = (await submissionsWaiting(state, ctx)).flatMap((one) => {
      const of = caseOf(state, one.case);
      const n = placeOf(one.item);
      return of === null || n <= from.value || !owns(state, ctx.caller, of.project) ? [] : [{ ...one, of, n }];
    });
    const page = waiting.sort((a, b) => a.n - b.n).slice(0, limit);
    const last = page.at(-1);
    const items = page.map(({ of, item, as, name, edition, received }): Item => {
      const on = { kind: "inbox_item", id: item };
      const isClaimed = as !== "other";
      const says = {
        code: isClaimed ? "claimed_response_waits" : "submission_waits",
        values: { from: name, as, case: titleOf(state, of), edition },
      } as const;
      return {
        kind: SUBMISSION_WAITS,
        key: item,
        subject: { ...on, title: null },
        case: { kind: "project", id: of.project },
        addressed: [{ to: "owners", project: of.project }],
        summary: says,
        detail: says,
        basis: { rests: [on, { kind: "case", id: of.case }], derivation: null },
        instances: [],
        options: [],
        // Nobody discards a claimed response: an owner files it as another's, or sets the claim aside.
        door: [
          { op: fileToDocket, on },
          { op: isClaimed ? setClaimAside : discardItems, on },
        ],
        deadline: null,
        raised: { at: received },
      };
    });
    const isMore = last !== undefined && waiting.length > page.length;
    return accept({ items, next: isMore ? positionAt(state, "items", last.n) : null });
  },
});
