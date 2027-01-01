// Whether something may be published now, for the package that places entries: the one judge of it. What can only be
// waited for is worked out first (`weigh`), which is all of its document; the rest is judged in the turn in which it is
// asked (`mayPublish`): the document by `mayGo` of `slice/docket-documents`, and what the filing has itself by what bars
// it (`bars.ts`).
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld } from "@civicsmith/kernel-record";
import {
  contactsIn,
  type DocumentAsked,
  type DocumentWeighed,
  knownNow,
  mayGo,
  weighDocument,
  wholeStandardIn,
} from "@civicsmith/slice-docket-documents";
import type * as C from "../contract.ts";
import { askedOf, barsOf, filingBars, receiptFor, saidOf } from "./bars.ts";
import { filingSeen, type Held, holdsDocument, publicSaid, statedTo } from "./held.ts";
import { unknownFiling } from "./judge.ts";
import { mustBeListed } from "./stands.ts";
import { State } from "./state.ts";
import { accept, placeRefused, refuse, textRefused } from "./values.ts";
import { withdrawalOf, withdrawnOnce } from "./withdrawal.ts";

// ---- weighing ----

/** What was weighed, and all of it that only waiting could tell: what a filing stated and rested on, and the day its
 *  sender withdrew it; and what was weighed of the document it is judged by, `null` for none. */
type OfWeighed = {
  readonly what: C.ToPublish;
  readonly filing: { readonly stated: string; readonly day: string | null } | null;
  readonly document: DocumentWeighed | null;
};
class Weighed {
  readonly of: OfWeighed;
  constructor(of: OfWeighed) {
    this.of = of;
  }
}

/** What a filing states and rests on, as it changes with every restating. */
const statedNow = ({ stated: { act, document } }: Held): string => `${act}/${document}`;

/** An owner's own, which is a disclosure. */
const ownersOf = (
  what: Extract<C.ToPublish, { readonly document: string }>,
  document: InformationId,
): DocumentAsked => ({
  document,
  as: "disclosure",
  case: what.case as Id<"CASE">,
  sender: null,
});

/** The filing to be published, `null` for an owner's own document; the document that what is published is judged by,
 *  `null` where none is; and whether it states that, which a receipt doesn't. */
type Going = { readonly held: Held | null; readonly asked: DocumentAsked | null; readonly states: boolean };
function going(state: State, ctx: CallContext, what: C.ToPublish): Going | null {
  if ("document" in what) {
    const { document } = what;
    return holdsDocument(state, ctx, document) ? { held: null, asked: ownersOf(what, document), states: true } : null;
  }
  const held = filingSeen(state, ctx, what.filing);
  if (held === null) return null;
  return { held, asked: what.as === "withdrawn" ? null : askedOf(state, ctx, held), states: what.as === "whole" };
}

export const weigh: typeof C.weigh = async (docket, ctx, what) => {
  const state = State.of(docket);
  const weighed = new Map<string, DocumentWeighed>();
  // A filing may rest on another document once that was waited for.
  for (;;) {
    const its = going(state, ctx, what);
    if (its === null)
      return "document" in what
        ? refuse("document_unknown", { items: [what.document as Id<string>] })
        : unknownFiling(what.filing);
    const { held, asked, states } = its;
    if (asked !== null && !weighed.has(asked.document)) {
      weighed.set(asked.document, await weighDocument(state.given.documents, ctx, asked, states));
      continue;
    }
    const filing = held === null ? null : { stated: statedNow(held), day: withdrawalOf(state, ctx, held)?.day ?? null };
    const document = asked === null ? null : (weighed.get(asked.document) ?? null);
    return accept(new Weighed({ what, filing, document }) as unknown as C.WeighedToPublish);
  }
};

// ---- judging ----

type May = Extract<C.MayPublish, { readonly may: true }>;
type Goes = Pick<May, "brings" | "captured" | "file">;
const NOTHING_GOES: Goes = { brings: null, captured: null, file: null };
const AGAIN: C.PublishBar = { weighAgain: true };
const barred = (bars: readonly C.PlacingBar[]): readonly C.PublishBar[] => bars.map((bar) => ({ bar }));

/** What a receipt, which shows nothing of a document, is held back by. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
const RECEIPT_BARS: ReadonlySet<C.PlacingBar> = new Set([
  "document_limited",
  "document_gone",
  "source_protected",
  "sender_withdrew",
  "expunged",
]);

/** The answer: everything that stands in the way, each once, or what goes. */
function answer(why: readonly C.PublishBar[], goes: Goes, more: Partial<May> = {}): C.MayPublish {
  const each = new Map(why.map((one) => [JSON.stringify(one), one]));
  const [first, ...rest] = each.values();
  if (first !== undefined) return { may: false, why: [first, ...rest] };
  return { may: true, senderUntold: false, withdrawnOnce: false, withdrawn: null, unread: null, ...goes, ...more };
}

/** What no machine could look through of a document that goes; what can't be looked through just now holds it instead. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
const unreadOf = (looked: ReturnType<typeof contactsIn>): Partial<May> => {
  const unread = looked?.unread ?? null;
  return { unread: unread === "not_now" ? null : unread };
};

// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
function mayTellWithdrawn(state: State, ctx: CallContext, { filing }: OfWeighed, held: Held | null): C.MayPublish {
  const its = held !== null && mustBeListed(held.kind, held.stated.who) ? withdrawalOf(state, ctx, held) : null;
  const day = its?.owes === "response_withdrawn" ? its.day : null;
  if (day === null) return answer([{ bar: "not_withdrawn" }], NOTHING_GOES);
  return answer(day === filing?.day ? [] : [AGAIN], NOTHING_GOES, { withdrawn: day });
}

/** What was weighed, as `weigh` made it. */
function weighedOf(given: C.WeighedToPublish): OfWeighed {
  if (!(given instanceof Weighed)) throw new TypeError("docket: what may be published is judged of what was weighed");
  return given.of;
}

export const receiptFits: typeof C.receiptFits = (docket, ctx, given) => {
  const state = State.of(docket);
  const weighed = weighedOf(given);
  const held = "filing" in weighed.what ? filingSeen(state, ctx, weighed.what.filing) : null;
  const says = held === null ? null : statedTo(state, ctx, held);
  if (held === null || says === null) return false;
  const asked = askedOf(state, ctx, held);
  if (asked === null || !bundleHeld(state.given.record, asked.document)) return receiptFor(says, false);
  if (weighed.document === null) return receiptFor(says, null);
  return receiptFor(says, wholeStandardIn(asked, knownNow(state.given.documents, weighed.document, asked)));
};

export const mayPublish: typeof C.mayPublish = (docket, ctx, given) => {
  const state = State.of(docket);
  const { documents } = state.given;
  const weighed = weighedOf(given);
  const { what } = weighed;
  if ("document" in what) {
    const { document, printed: prints } = what;
    if (!holdsDocument(state, ctx, document) || weighed.document === null)
      return answer([{ bar: "document_gone" }], NOTHING_GOES);
    const origin = what.origin === null || textRefused("origin", what.origin) !== null ? null : what.origin;
    const said = { origin, printed: placeRefused(prints) === null ? prints : null };
    const asked = ownersOf(what, document);
    const contactsSeen = contactsIn(asked, said, knownNow(documents, weighed.document, asked));
    const found = contactsSeen?.found ?? [];
    const why = new Map((what.looked ?? []).map((one) => [one.words, one.why]));
    const looked = found.flatMap(({ key, words }) => {
      const its = why.get(words);
      return its === undefined || textRefused("why", its) !== null ? [] : [{ key, why: its }];
    });
    const its = mayGo(documents, ctx, weighed.document, asked, { ...said, looked }, what.by);
    if (its.may) return answer([], its, unreadOf(contactsSeen));
    const saidOfIt = new Set(looked.map(({ key }) => key));
    const contacts = [...new Set(found.flatMap(({ key, words }) => (saidOfIt.has(key) ? [] : [words])))];
    return { ...answer(its.why, NOTHING_GOES), ...(contacts.length > 0 && { contacts }) };
  }

  const held = filingSeen(state, ctx, what.filing);
  if (what.as === "withdrawn") return mayTellWithdrawn(state, ctx, weighed, held);
  // One that the call sees no more is as one that isn't held.
  if (held === null) return answer([{ bar: "document_gone" }], NOTHING_GOES);
  const again = statedNow(held) === weighed.filing?.stated ? [] : [AGAIN];
  const told = {
    senderUntold: withdrawalOf(state, ctx, held)?.untold ?? false,
    withdrawnOnce: withdrawnOnce(state, ctx, held),
  };
  const asked = askedOf(state, ctx, held);
  const own = barred(filingBars(state, ctx, held));
  // It rests on a document where it rested on none, and is weighed again.
  if (asked === null || weighed.document === null)
    return answer([...own, ...(asked === null ? again : [AGAIN])], NOTHING_GOES);
  if (what.as === "receipt") {
    const bars = barsOf(state, ctx, held, knownNow(documents, weighed.document, asked));
    return answer([...barred(bars.filter((bar) => RECEIPT_BARS.has(bar))), ...again], NOTHING_GOES, told);
  }
  const says = statedTo(state, ctx, held);
  const publicBy = says === null ? null : publicSaid(state, held, says);
  const its = mayGo(documents, ctx, weighed.document, asked, saidOf(held, says), publicBy);
  if (its.may) {
    const looked = contactsIn(asked, saidOf(held, says), knownNow(documents, weighed.document, asked));
    return answer([...own, ...again], its, { ...told, ...unreadOf(looked) });
  }
  return answer([...its.why, ...own, ...again], NOTHING_GOES);
};
