// What Review copy reads and remembers.

import { type Address, type Ask, each, look, refreshed, type ScreenView } from "@civicsmith/ui-shell";
import type { Beside } from "./case-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { type Done, isIn, pageAt, type Turned } from "./parts.ts";
import type { Ground } from "./removing.ts";

type Copy = Answer<"readReviewCopy">;
export type ReviewCopy = Copy["copy"];
type Item = Answer<"inboxItem">;

export type Reads = {
  readonly standing: Answer<"projectStanding">;
  readonly court: Answer<"courtNotice">;
  readonly drafts: Answer<"drafts">;
  /** The links of the project's other drafts that somebody outside can read. */
  readonly others: Beside<Answer<"drafts">, Answer<"grants">>;
  /** Of one draft: its copy as a member reads it; the draft, for which comments its case is to carry; its links; what
   *  was said of it; and what its readers sent that waits in the inbox. */
  readonly copy?: Answer<"readReviewCopy">;
  readonly draft?: Answer<"readDraft">;
  readonly grants?: Answer<"grants">;
  readonly comments?: Answer<"commentsOnDraft">;
  readonly waiting?: Beside<Answer<"readFeed">, Item>;
};
/** A link just made: whose it is, until when it works, and the whole of it, which no read answers again. */
type LinkMade = { readonly address: string; readonly recipient: string | null; readonly lastDay: string | null };
export type Memory = {
  readonly draftsOn: Turned;
  readonly grantsOn: Turned;
  readonly commentsOn: Turned;
  readonly link: LinkMade | null;
  readonly file: { readonly name: string; readonly text: string } | null;
  /** The items of the inbox that hold the same words as something just removed here. */
  readonly stillInInbox: readonly string[];
  /** That an acknowledgment just taken in is of words that have changed since, so it doesn't count. */
  readonly uncounted: boolean;
  readonly removing: string | null;
  readonly ground: Ground | null;
  readonly done: Done;
};
export const NOTHING: Memory = {
  draftsOn: [],
  grantsOn: [],
  commentsOn: [],
  link: null,
  file: null,
  stillInInbox: [],
  uncounted: false,
  removing: null,
  ground: null,
  done: {},
};
export type ReviewView = ScreenView<Reads, Memory>;

/** The most one read of a list gives; and of how many drafts, those that changed last, the links are read. */
export const MOST = 200;
export const DRAFTS = 20;

/** The items of the inbox that a page of the feed says a reader sent on this draft. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export const waitingIn = ({ items }: Answer<"readFeed">, draft: string) =>
  items.flatMap(({ kind, subject, basis, summary }) => {
    const item = basis.rests.find((one) => one.kind === "inbox_item")?.id;
    return kind === "review_reading_waits" && subject.id === draft && item !== undefined
      ? [{ item, code: summary.code, recipient: summary.values.recipient ?? null }]
      : [];
  });

export function asks({ subject, within }: Address, memory: Memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } {
  const project = subject ?? "";
  const all = look(OPS.drafts, { project, after: pageAt(memory.draftsOn), limit: MOST });
  return {
    standing: refreshed(look(OPS.projectStanding, { project })),
    court: look(OPS.courtNotice, {}),
    drafts: refreshed(all),
    others: each(look(OPS.drafts, { project, after: null, limit: MOST }), ({ items }) =>
      items
        .filter(({ draft, readers }) => draft !== within && readers > 0)
        .slice(0, DRAFTS)
        .map(({ draft }) => look(OPS.grants, { project, draft, after: null, limit: MOST })),
    ),
    ...(within !== null && {
      copy: refreshed(look(OPS.readReviewCopy, { project, draft: within })),
      draft: refreshed(look(OPS.readDraft, { project, draft: within })),
      grants: refreshed(look(OPS.grants, { project, draft: within, after: pageAt(memory.grantsOn), limit: MOST })),
      comments: refreshed(
        look(OPS.commentsOnDraft, { project, draft: within, after: pageAt(memory.commentsOn), limit: MOST }),
      ),
      waiting: each(look(OPS.readFeed, { order: "raised", class: "to_do", after: null, limit: MOST }), (page) =>
        waitingIn(page, within).map(({ item }) => look(OPS.inboxItem, { item })),
      ),
    }),
  };
}

type Stands = Pick<Answer<"readDraft">, "aside" | "stands">;
/** Whether the reader takes part and the draft is still being written, so that it is shared and commented on. */
export const isOpen = (view: ReviewView, { aside, stands }: Stands): boolean =>
  isIn(view) && !aside && stands.as !== "published";
/** What an op on the draft names it by. */
export const which = ({ address }: Pick<ReviewView, "address">) => ({
  project: address.subject ?? "",
  draft: address.within ?? "",
});
