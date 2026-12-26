// What members are told: that an owner asked them how they would be named. An item is derived at each reading, for its
// own member alone.

import type { Id } from "@civicsmith/kernel-grammar";
import { declareItemKind, type ItemProducerSpec, type ItemRef } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { draftHeld } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { allPutTo, isAnswered, isOut, isToSay, type Put } from "./credits.ts";
import { chooseCredit, PACKAGE_NAME } from "./declare.ts";
import { askedOf } from "./door.ts";
import { reachIn, seesMaterial } from "./reach.ts";
import type { State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

const CREDIT_ASKED = must(
  declareItemKind<C.CreditAskedCode>({
    owner: PACKAGE_NAME,
    name: "credit_asked",
    // Never given to another kind: what members did with items is kept under it.
    id: "case-evidence-1",
    aboutBody: false,
    machineWork: false,
    says: ["observation_in_a_case", "word_for_a_document_in_a_case"],
    class: "to_do",
    resolves: [chooseCredit],
  }),
  "the kind of item for a member asked how they would be named",
);
export const CASE_EVIDENCE_ITEMS: typeof C.CASE_EVIDENCE_ITEMS = Object.freeze([CREDIT_ASKED] as const);

/** What each draft's case carries of the caller's, read once in one reading of the list. */
const carrying = (state: State, ctx: CallContext) => {
  const read = new Map<string, Promise<ReadonlySet<string>>>();
  return ({ here }: Put): Promise<ReadonlySet<string>> => {
    const key = `${here.project} ${here.draft}`;
    const found =
      read.get(key) ??
      (async () => {
        const held = draftHeld(state.given.caseDrafts, here.project, here.draft);
        if (held === null) return new Set<string>();
        const reach = await reachIn(state, ctx, askedOf({ ...here, here, held, owner: false }));
        return new Set(reach.materials.filter(({ seen }) => seen).map(({ material }) => String(material)));
      })();
    read.set(key, found);
    return found;
  };
};

// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:9xr2xx — Choose how I am named for my observation in a case
export const producer = (state: State): ItemProducerSpec => ({
  name: "case_evidence",
  raises: CASE_EVIDENCE_ITEMS,
  async read(ctx, after, limit) {
    if (after !== null && !/^ASK-[0-9a-f]{32}$/.test(after)) return refuse("position_malformed" as ForeignCode);
    const listed = allPutTo(state, ctx)
      .filter((one) => !isOut(one) && (!isAnswered(state, one) || isToSay(state, ctx, one)))
      .filter(({ ask }) => after === null || ask > after)
      .sort((a, b) => (a.ask < b.ask ? -1 : 1));
    const carries = carrying(state, ctx);
    const found: Put[] = [];
    for (const one of listed) {
      if (found.length > limit) break;
      // That a case carries what they wrote no more is told, by the item's leaving, to one who has joined alone.
      if (one.joined && !(await carries(one)).has(one.named.thing)) continue;
      found.push(one);
    }
    const page = found.slice(0, limit);
    return accept({
      items: page.map((one) => itemOf(state, ctx, one)),
      next: found.length > limit ? (page.at(-1)?.ask ?? null) : null,
    });
  },
});
// canon:yw3b6b — A hidden project answers as an id that names nothing
function itemOf(state: State, ctx: CallContext, one: Put) {
  const { ask, at, named } = one;
  const isObservation = named.kind === "observation";
  const code = {
    code: isObservation ? "observation_in_a_case" : "word_for_a_document_in_a_case",
    values: { chosen: isAnswered(state, one), sayKnows: isToSay(state, ctx, one) },
  } as const;
  const subject: ItemRef = { kind: "credit_ask", id: ask };
  // A document may have gone from its member's sight since; the request alone is named then.
  const thing: ItemRef = seesMaterial(state, ctx, named.thing as Id<string>)
    ? { kind: isObservation ? "observation" : "document", id: named.thing }
    : subject;
  return {
    kind: CREDIT_ASKED,
    key: ask,
    subject: { ...subject, title: null },
    instances: [],
    // Which project asks is told to nobody by an item, since a request tells it to nobody.
    case: null,
    summary: code,
    detail: code,
    basis: { rests: [thing] as const, derivation: null },
    door: null,
    options: [],
    raised: { at: at as never },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }] as const,
  };
}
