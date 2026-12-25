// What members are told: that a passage a question rests on isn't there any more as it was cited, in a newer copy of its
// document or in a new reading of it. An item is derived from its pairing at each reading, under the caller's own sight.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Addressed, declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type Survival, survivesIn } from "@civicsmith/slice-content";
import { type HeldQuestion, heldQuestion, versionRole } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { type ArgsOf, adoptNewerCopy, keepCited, PACKAGE_NAME } from "./declare.ts";
import { noticed, openPairs, type Paired, pairedOf } from "./pairings.ts";
import { passageOf } from "./passages.ts";
import { named, orderAfter, positionAt, type State, seenIn } from "./state.ts";
import { PAIRED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";
import { versionNamed } from "./versions.ts";

const MOVED = must(
  declareItemKind<C.CitationMovedCode>({
    owner: PACKAGE_NAME,
    name: "cited_passage_moved",
    // Never given to another kind: what members did with items is kept under it. The two beside it are `slice/inquiry`'s.
    id: "inquiry-2",
    aboutBody: true,
    // The two texts are compared by a rule, and by no model.
    machineWork: false,
    says: ["changed", "not_found", "undetermined", "newer_copy", "read_again", "text_cleared", "by_comparison"],
    class: "noticed",
    // Adopting or keeping ends it, and a member who wants neither mutes it.
    setAside: false,
  }),
  "the kind of item for a cited passage that moved",
);
export const CITING_ITEMS: typeof C.CITING_ITEMS = Object.freeze([MOVED] as const);

/** Whom a notice is told to: who cited the leg, or took it up; where they have left, the question's asker; and where
 *  that one has too, or nobody asked it, every member who sees the question. */
function addressed(state: State, question: HeldQuestion, by: Actor | null): Addressed {
  const member = [by, question.askedBy].find((one) => one !== null && state.given.activeMember(one));
  return member == null ? "all_who_see" : [{ to: "member", member }];
}

/** The item of a pairing, or `null` where it has none for the call: the question, what the leg names and the copy are
 *  seen by it, and a basis that has notices holds the leg. */
function itemOf(state: State, ctx: CallContext, one: Paired): Item<C.CitationMovedCode> | null {
  const question = heldQuestion(state.given.held, ctx, one.question);
  if (!question.ok || one.said === null) return null;
  const holds = noticed(state, question.value, one.leg);
  if (holds === null || seenIn(state, ctx, [holds.leg]).length === 0) return null;
  const passage = passageOf(holds.leg);
  if (!passage.ok || !openPairs(state, ctx, one.question, holds.leg).some(({ n }) => n === one.n)) return null;
  const { id, words } = question.value;
  const on = { kind: "question", id };
  const own = passage.value.document;
  const isCleared = one.said === "text_cleared";
  // Nothing can be adopted while the document has no text, nor in a question that is closed for good.
  const isAdoptable = !isCleared && question.value.state !== "divided";
  const keeping = { op: keepCited, on };
  const say = <K extends C.CitationMovedCode>(code: K) => ({ code, values: {} });
  return {
    kind: MOVED,
    key: `${one.question} ${one.leg} ${one.document}`,
    subject: { ...on, title: words },
    instances: [],
    case: { kind: "question", id },
    summary: say(isCleared ? "undetermined" : one.said),
    detail: say(isCleared ? "text_cleared" : one.document === own ? "read_again" : "newer_copy"),
    basis: {
      rests: [...new Set([own, one.document])].map((document) => ({ kind: "document", id: document })),
      // canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
      derivation: isCleared ? { shown: false, why: "text_cleared" } : { shown: true, how: say("by_comparison") },
    },
    door: isAdoptable ? [{ op: adoptNewerCopy, on }, keeping] : [keeping],
    options: [],
    raised: { at: one.at },
    deadline: null,
    addressed: addressed(state, question.value, holds.by()),
  };
}

const LIST = "items";
const BATCH = 100;
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
export const producer = (state: State): ItemProducerSpec => ({
  name: "cited_passages",
  raises: CITING_ITEMS,
  async read(ctx, after, limit) {
    const from = orderAfter(state, LIST, after, 0n);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    const found: { readonly n: number; readonly item: Item<C.CitationMovedCode> }[] = [];
    // The page is filled past what the call may not see, so that its length tells nothing of that.
    for (let n = Number(from.value), isMore = true; isMore && found.length <= limit; ) {
      const rows = state
        .rows(
          sql`SELECT * FROM ${PAIRED} WHERE state IN ('told', 'undetermined') AND n > ${n} ORDER BY n LIMIT ${BATCH}`,
        )
        .map(pairedOf);
      for (const one of rows) {
        const item = itemOf(state, ctx, one);
        if (item !== null) found.push({ n: one.n, item });
      }
      n = rows.at(-1)?.n ?? n;
      isMore = rows.length === BATCH;
    }
    const page = found.slice(0, limit);
    const last = page.at(-1);
    return accept({
      items: page.map(({ item }) => item),
      next: found.length > limit && last !== undefined ? positionAt(state, LIST, BigInt(last.n)) : null,
    });
  },
});

// canon:6qe22n — The answer is asked for on demand by a member at the citation, never when a page is drawn
export async function noticedRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.newerCopiesNoticed>) {
  const question = heldQuestion(state.given.held, ctx, args.question);
  if (!question.ok) return question;
  const found = args.version === null ? null : versionNamed(state, ctx, question.value, args.version);
  if (args.version !== null && found === null) return refuse("version_unknown");
  const { legs } = found === null ? question.value.live : "held" in found ? found.held : found.suggested;
  const leg = named(state, ctx, legs, args.leg);
  if (!leg.ok) return leg;
  const passage = passageOf(leg.value);
  if (!passage.ok) return passage;
  // An account suggested is no part of the question, so that nobody is told of its legs.
  const hasNotices = found === null || ("held" in found && versionRole(found.held).notices);
  const open = hasNotices ? openPairs(state, ctx, question.value.id, leg.value) : [];
  const answers: { readonly document: Id<string>; readonly survives: Survival | null }[] = [];
  for (const { document } of open) {
    const survives = await survivesIn(state.given.contents, ctx, passage.value, document as Id<string>);
    answers.push({ document: document as Id<string>, survives: survives.ok ? survives.value : null });
  }
  return accept(answers);
}
