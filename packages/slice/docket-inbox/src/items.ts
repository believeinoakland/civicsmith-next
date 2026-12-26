// What members are told: that something sent to a docket waits. An item is derived from the inbox at each reading, so it
// leaves with whatever act has the inbox mark what was sent.
import { discardItems, type InboxItem, inbox } from "@civicsmith/intake-inbox";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import type { PositionMalformed } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import { fileSubmission, PACKAGE_NAME, setClaimAside } from "./declare.ts";
import { mayMove, readAbout, type SentKind, standsAs } from "./sent.ts";
import { isSession, limitOf, owns, projectOf, type State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

const WAITS = must(
  declareItemKind<C.SubmissionWaitsCode>({
    owner: PACKAGE_NAME,
    name: "docket_submission_waits",
    // Never given to another kind: what members did with items is kept under it.
    id: "docket-inbox-1",
    aboutBody: false,
    machineWork: false,
    says: ["claimed_response_waits", "submission_waits"],
    class: "to_do",
    resolves: [fileSubmission, setClaimAside, discardItems],
  }),
  "the kind of item for what waits",
);
export const DOCKET_ITEMS: typeof C.DOCKET_ITEMS = Object.freeze([WAITS] as const);

const SAYS: Readonly<Record<SentKind, C.SubmissionWaitsCode>> = {
  docket_response: "claimed_response_waits",
  docket_submission: "submission_waits",
};
/** The two kinds are read one after the other, and a position is the kind it is in and the inbox's own. */
const KINDS: readonly SentKind[] = ["docket_response", "docket_submission"];
const placeOf = (kind: SentKind, after: string | null): string => `${kind} ${after ?? ""}`;
const readPlace = (position: string | null) => {
  const [asked = "", after = ""] = (position ?? placeOf("docket_response", null)).split(" ", 2);
  const kind = KINDS.find((one) => one === asked);
  return kind === undefined ? null : { kind, after: after === "" ? null : after };
};
const MALFORMED = "position_malformed" satisfies PositionMalformed as string as ForeignCode;

/** The acts by which what was sent is dealt with. A file that stayed behind can't be filed. */
const doorOf = (kind: SentKind, { fileStayed }: InboxItem, on: ItemRef): Item["door"] => {
  const ending: ItemAct<AnyOp> = { op: kind === "docket_response" ? setClaimAside : discardItems, on };
  return fileStayed ? [ending] : [{ op: fileSubmission, on }, ending];
};

const itemOf = (state: State, ctx: CallContext, kind: SentKind, sent: InboxItem): readonly Item[] => {
  const about = readAbout(sent.about);
  const project = projectOf(state, about.case);
  if (project === null || !owns(state, ctx, project)) return [];
  // One filed or set aside by an act that was stopped before the inbox marked it waits no more.
  if (!mayMove(standsAs(state, ctx, sent), "file_submission")) return [];
  const subject: ItemRef = { kind: "inbox_item", id: sent.item };
  const says = { code: SAYS[kind], values: {} };
  return [
    {
      kind: WAITS,
      key: sent.item,
      subject: { ...subject, title: null },
      instances: [],
      case: { kind: "project", id: project },
      summary: says,
      detail: says,
      basis: { rests: [subject, { kind: "case", id: about.case }], derivation: null },
      door: doorOf(kind, sent, subject),
      options: [],
      raised: { at: sent.received },
      deadline: null,
      addressed: [{ to: "owners", project }],
    },
  ];
};

// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const producer = (state: State): ItemProducerSpec => ({
  name: "docket_inbox",
  raises: DOCKET_ITEMS,
  async read(ctx, after, limit) {
    // The inbox is looked at in a member's own session alone; to any other call nothing is told of it.
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const place = readPlace(after);
    if (place === null) return refuse(MALFORMED);
    const { kind } = place;
    const asked = { kind, status: "new", order: "received", descending: false } as const;
    const page = await call(state.given.ops, ctx, inbox, { ...asked, after: place.after, limit: limitOf(limit) });
    if (!page.ok) {
      if (page.code === "position_malformed") return refuse(MALFORMED);
      throw new TypeError(`docket-inbox: the inbox refused a member's look (${page.code})`);
    }
    const { items, next } = page.value;
    const following = KINDS[KINDS.indexOf(kind) + 1];
    return accept({
      items: items.flatMap((sent) => itemOf(state, ctx, kind, sent)),
      next: next !== null ? placeOf(kind, next) : following === undefined ? null : placeOf(following, null),
    });
  },
});
