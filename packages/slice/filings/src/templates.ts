// The ops on templates: writing a version, putting it in use or out, retiring, reviewing, and reading the library.
// Templates are the team's, so an act asks contribute alone. Nothing here waits for anything, so each act judges once,
// in the transaction that writes, by what stands in it.
import { templateBlanks } from "@civicsmith/found-jurisdictions";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { ACTION_TEXT_MAX, kindNow, type Wording } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { type ArgsOf, FILINGS_MAX, FILINGS_PAGE_MAX, TEMPLATE_ID } from "./declare.ts";
import {
  actHeld,
  approvalsHeld,
  type ReviewHeld,
  reviewsHeld,
  said,
  type TemplateNamed,
  versionsHeld,
} from "./held.ts";
import { comesAfter, Library, placeOf, type Template, type Version } from "./library.ts";
import { Eyes, textSeen } from "./sight.ts";
import { VERSION_MOVES, versionState } from "./stands.ts";
import { goesToCourt, type ReviewStated } from "./starters.ts";
import { placeAfter, positionOf, type State, templateActRefused } from "./state.ts";
import { accept, blanksIn, limitOf, refuse, wordsOf } from "./values.ts";
import { keepInUse, keepRetired, keepReview, keepTemplateVersion, type TemplateVersionKept } from "./write.ts";

// ---- as they are read ----

export function listed(library: Library, eyes: Eyes, of: Template): C.TemplateListed {
  const { template, title, kind, use, purpose, profiles, held } = of;
  const latest = of.versions.findLast((one) => one.offered) ?? null;
  const ended = held?.retired == null ? null : actHeld(library.state, held.retired);
  const why = ended === null ? null : eyes.written(ended.act, "why");
  return {
    ...{ template, origin: held === null ? "starter" : "team", title, kind, use, purpose, profiles },
    retired: ended === null || why === null ? null : { by: ended.by, at: ended.at, why },
    latest: latest?.named.version ?? null,
    needsReview: latest !== null && library.labeled(of, latest),
  };
}

type Hand = Actor | { readonly named: string };
const sameHand = (one: Hand, other: Hand): boolean =>
  typeof one === "string" || typeof other === "string" ? one === other : one.named === other.named;
/** Everybody but its writer who had a hand in a version: who wrote an earlier version of its template, and who had one
 *  in what any of these was made from, at whatever remove. Of a text the call may not see nobody is named. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
function contributorsOf(library: Library, eyes: Eyes, of: Template, version: Version): readonly Hand[] {
  const { state } = library;
  const visited = new Set<string>();
  const hands: Hand[] = [];
  const give = (hand: Hand) => void (hands.some((one) => sameHand(one, hand)) || hands.push(hand));
  const follow = (named: TemplateNamed | null) => {
    const found = named === null ? null : library.named(named);
    if (found !== null) visit(found.of, found.version);
  };
  const visit = (template: Template, one: Version): void => {
    const name = JSON.stringify(one.named);
    if (visited.has(name)) return;
    visited.add(name);
    if (template.starter !== null) {
      for (const named of [template.starter.by, ...template.starter.contributors]) give({ named });
      return;
    }
    if (one.held === null) return;
    give(one.held.by);
    for (const earlier of template.versions) if (earlier.named.version < one.named.version) visit(template, earlier);
    const { from } = one.held;
    if (from === null || !("text" in from)) follow(from);
    else if (textIn(state, eyes.ctx, from.text) !== null)
      for (const written of versionsHeld(state, from.text).filter((each) => each.version <= from.version)) {
        give(written.by);
        follow(written.template);
      }
  };
  visit(of, version);
  const by: Hand = version.held?.by ?? { named: of.starter?.by ?? "" };
  return hands.filter((hand) => !sameHand(hand, by));
}
/** A text a template was made from, where the call may see it and that tells of no source a case withholds. */
function textIn(state: State, ctx: CallContext, text: string): C.TextId | null {
  const seen = textSeen(state, ctx, text);
  return seen === null || seen.eyes.tells(seen.text.text) ? null : seen.text.text;
}

const FOUND: Readonly<Record<ReviewStated["outcome"], C.TemplateReview["found"]>> = {
  ...{ no_concerns: "no_concerns", concerns: "concerns", changes_requested: "changes_asked" },
};
const stated = (one: ReviewStated): C.TemplateReview => ({
  ...{ act: null, by: { named: one.reviewer, of: one.organisation ?? null, credential: one.credential ?? null } },
  ...{ asLawyer: one.kind === "lawyer", found: FOUND[one.outcome], looked: one.scope, whole: one.whole, says: null },
  ...{ recordedBy: null, at: one.at },
});
function recorded(eyes: Eyes, one: ReviewHeld): C.TemplateReview {
  const { act, own, by, asLawyer, found, whole, at } = one;
  const of = (slot: string) => eyes.written(act, slot);
  return {
    ...{ act, asLawyer, found, whole, recordedBy: by, at },
    by: own
      ? by
      : {
          ...{ named: of("named")?.words ?? null, of: of("of")?.words ?? null },
          credential: of("credential")?.words ?? null,
        },
    looked: of("looked") ?? { act, words: null, gone: "expunged", drafted: null },
    says: of("says"),
  };
}

/** One version whole, as the call may see it. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
function versionShown(library: Library, eyes: Eyes, of: Template, version: Version): C.TemplateVersion {
  const { state } = library;
  const { starter } = of;
  const common = {
    ...{ template: of.template, version: version.named.version, inUse: version.offered },
    contributors: contributorsOf(library, eyes, of, version),
    needsReview: library.labeled(of, version),
  };
  const reviews = library.reviewsOf(version).map((one) => recorded(eyes, one));
  if (starter !== null)
    return {
      ...{ ...common, words: { profile: starter.words }, by: { named: starter.by }, from: null },
      notes: starter.notes.trim() === "" ? null : { profile: starter.notes },
      reviews: [...starter.reviews.filter((one) => one.version === starter.version).map(stated), ...reviews],
      // A profile says when a version was approved, and never when it was written.
      ...{ at: null, sources: starter.sources, approvedBy: starter.approvedBy },
    };
  const { held } = version;
  const words = held === null ? null : eyes.written(held.act, "words");
  if (held === null || words === null) throw new TypeError("filings: a version of a template that no act wrote");
  const { act, by, at, from } = held;
  const text = from !== null && "text" in from ? textIn(state, eyes.ctx, from.text) : null;
  return {
    ...{ ...common, words, notes: eyes.written(act, "notes"), by, reviews, at, sources: [], approvedBy: null },
    from:
      from === null
        ? null
        : "template" in from
          ? { template: from.template, version: from.version }
          : text === null
            ? { withheld: true }
            : { text },
  };
}

// ---- reading ----

// canon:qjcerb — A template is offered only after a member has chosen the act
export async function templatesRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.templates>) {
  const [library, eyes] = [new Library(state), Eyes.onTemplates(state, ctx)];
  const from = placeAfter(state, args.after);
  if (!from.ok) return from;
  // Whatever came or went since, a page goes on after where the last one ended.
  const asked = library
    .all()
    .filter((one) => from.value === null || comesAfter(placeOf(one), from.value))
    .filter((one) => (args.kind === null || one.kind === args.kind) && (args.retired || !isRetired(one)));
  const page = asked.slice(0, limitOf(args.limit, FILINGS_PAGE_MAX));
  const last = page.at(-1);
  const next = last === undefined || page.length === asked.length ? null : positionOf(state, placeOf(last));
  return accept({ items: page.map((one) => listed(library, eyes, one)), next });
}
const isRetired = ({ held }: Template): boolean => held?.state === "retired";

export async function readTemplateRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.readTemplate>) {
  const [library, eyes] = [new Library(state), Eyes.onTemplates(state, ctx)];
  const of = library.one(args.template);
  if (of === null) return refuse("template_unknown");
  const versions = of.versions.map((one) => versionShown(library, eyes, of, one)).reverse();
  return accept({ template: listed(library, eyes, of), versions });
}

// ---- acts ----

export const LONG = () => ({ most: ACTION_TEXT_MAX.long, in: "characters" }) as const;
const NAME = () => ({ most: ACTION_TEXT_MAX.name, in: "characters" }) as const;
/** A member's wording as it is kept, or why it is refused. */
export function wordingOf(value: Wording, field: string, bound: Parameters<typeof wordsOf>[2]) {
  const words = wordsOf(value.words, field, bound);
  return words.ok ? accept({ words: words.value, drafted: value.drafted }) : words;
}
const wordingOrNull = (value: Wording | null, field: string, bound: Parameters<typeof wordsOf>[2]) =>
  value === null ? accept(null) : wordingOf(value, field, bound);

/** A template a refusal is about: a team's by its id, and a starter one by the name its profile gives it. */
export function templateNamed(template: string): OffendingItems {
  const id = parseId(TEMPLATE_ID, template);
  return id.ok ? { items: [id.value] } : { facts: [{ name: "template", value: template }] };
}
/** A team's template that an act may still move, or why it may not. */
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
function movable(library: Library, template: string) {
  const of = library.one(template);
  if (of === null) return refuse("template_unknown", templateNamed(template));
  if (of.held === null) return refuse("template_starter");
  return of.held.state === "retired" ? refuse("template_retired") : accept({ of, held: of.held });
}

/** The blanks in words that are none a template or a text may hold, each named as the words have it. */
export function blanksRefused(
  words: string,
): Outcome<true, C.BlankUnknown, { readonly facts: readonly RefusalFact[] }> {
  const known: ReadonlySet<string> = new Set(templateBlanks);
  const facts = blanksIn(words).filter((name) => !known.has(name));
  return facts.length === 0
    ? accept(true)
    : refuse("blank_unknown", { facts: facts.map((value) => ({ name: "blank", value })) });
}

type Asked = ArgsOf<typeof C.writeTemplate>;
type Made = {
  readonly from: TemplateVersionKept["from"];
  /** The purpose of the texts that is for, `null` where it is a briefing. */
  readonly purpose: C.TextPurpose["for"] | null;
};
/** What a version is made from, as it is kept, or why it can't be. What was expunged is made into nothing again: of a
 *  template that version is not held, and of a text it is approved no more. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function madeFrom(library: Library, ctx: CallContext, from: Asked["from"]) {
  if (from === null) return accept({ from: null, purpose: null } satisfies Made);
  const { state } = library;
  if ("template" in from) {
    const found = library.version(from.template, from.version);
    if (found === null || found.version.words === null) return refuse("template_unknown", templateNamed(from.template));
    return accept({ from: found.version.named, purpose: found.of.purpose } satisfies Made);
  }
  const seen = textSeen(state, ctx, from.text);
  if (seen === null) return refuse("text_unknown", { items: [from.text as Id<string>] });
  const { text, purpose } = seen.text;
  const approvals = approvalsHeld(state, text);
  const approved = versionsHeld(state, text).findLast(
    ({ act, version }) =>
      approvals.some((one) => one.version === version && one.state === "standing") &&
      (said(state, act, "words")?.words ?? null) !== null,
  );
  if (approved === undefined) return refuse("not_approved", { items: [text] });
  return accept({ from: { text, version: approved.version }, purpose: purpose.for } satisfies Made);
}
/** Why words to send are not kept for a kind. A kind that no profile gives any more says neither. */
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
// canon:20c81h — Certification of an output by a licensed professional, and court-petition templates, are not yet offered
function sendRefused(state: State, kind: string): C.CounselOnly | C.CourtPetition | null {
  if (kindNow(state.given.actions, kind)?.tier === "not_without_counsel") return "counsel_only";
  return goesToCourt(state.given.profiles().view, kind) ? "court_petition" : null;
}
/** The template a version is for: the one held, or a new one, as they are kept. */
function templateFor(library: Library, asked: Asked["of"], made: Made) {
  if ("template" in asked) {
    const moved = movable(library, asked.template);
    if (!moved.ok) return moved;
    const { template, kind, use } = moved.value.held;
    return accept({ kind, use, keeps: { template } });
  }
  const kind = kindNow(library.state.given.actions, asked.kind)?.kind;
  if (kind === undefined) return refuse("kind_unknown");
  const title = wordsOf(asked.title, "title", NAME());
  if (!title.ok) return title;
  const { use, profiles } = asked;
  // canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
  const purpose = use === "brief" ? null : (asked.purpose ?? made.purpose ?? "action");
  return accept({ kind, use, keeps: { title: title.value, kind, use, purpose, profiles } });
}
export async function writeTemplateRun(state: State, ctx: CallContext, args: Asked) {
  return state.transact(ctx, (tx) => {
    const refused = templateActRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const library = new Library(state);
    const made = madeFrom(library, ctx, args.from);
    const of = templateFor(library, args.of, made.ok ? made.value : { from: null, purpose: null });
    if (!of.ok) return of;
    if (!made.ok) return made;
    const words = wordingOf(args.words, "words", { most: FILINGS_MAX.words, in: "bytes" });
    if (!words.ok) return words;
    const notes = wordingOrNull(args.notes, "notes", LONG());
    if (!notes.ok) return notes;
    const blanks = blanksRefused(words.value.words);
    if (!blanks.ok) return blanks;
    const { kind, use, keeps } = of.value;
    const stopped = use === "send" ? sendRefused(state, kind) : null;
    if (stopped !== null) return refuse(stopped);
    const taken = "title" in keeps ? library.titled(kind, keeps.title) : null;
    if (taken !== null) return refuse("title_taken", templateNamed(taken.template));
    const { from } = made.value;
    const earlier = "template" in keeps ? (library.one(keeps.template)?.versions ?? []) : [];
    const starterBorn = library.starterBorn(from) || earlier.some((one) => one.held?.starterBorn === true);
    const kept = { words: words.value, notes: notes.value, from, starterBorn, inUse: args.inUse };
    return accept(keepTemplateVersion(state, tx, ctx, keeps, kept));
  });
}

/** Answers how a template reads once an act has moved it. */
const nowListed = (state: State, ctx: CallContext, template: string) => {
  const library = new Library(state);
  const of = library.one(template);
  return of === null
    ? refuse("template_unknown")
    : accept({ template: listed(library, Eyes.onTemplates(state, ctx), of) });
};
export async function useTemplateRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.useTemplate>) {
  const { version, inUse } = args;
  return state.transact(ctx, (tx) => {
    const refused = templateActRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const moved = movable(new Library(state), args.template);
    if (!moved.ok) return moved;
    const { template } = moved.value.held;
    const found = moved.value.of.versions.find((one) => one.named.version === version);
    if (found?.held == null) return refuse("template_unknown");
    const stands = versionState({ inUse: found.held.inUse, held: found.words !== null });
    // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
    if (stands === "expunged") return refuse("words_removed");
    // One that stands so already is answered as it is, and no act is kept that did nothing.
    if (VERSION_MOVES[stands][inUse ? "put_in_use" : "taken_out"] !== undefined)
      keepInUse(state, tx, ctx, { template, version, inUse });
    return nowListed(state, ctx, template);
  });
}

export async function retireTemplateRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.retireTemplate>) {
  return state.transact(ctx, (tx) => {
    const refused = templateActRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const moved = movable(new Library(state), args.template);
    if (!moved.ok) return moved;
    const why = wordingOf(args.reason, "reason", LONG());
    if (!why.ok) return why;
    const { template } = moved.value.held;
    keepRetired(state, tx, ctx, { template, why: why.value });
    return nowListed(state, ctx, template);
  });
}

/** What a professional is known by, as a member gives it. */
function professionalOf(by: Exclude<ArgsOf<typeof C.reviewTemplate>["by"], "me">) {
  const named = wordsOf(by.named, "named", NAME());
  if (!named.ok) return named;
  const of = by.of === null ? accept(null) : wordsOf(by.of, "of", NAME());
  if (!of.ok) return of;
  const credential = by.credential === null ? accept(null) : wordsOf(by.credential, "credential", NAME());
  return credential.ok ? accept({ named: named.value, of: of.value, credential: credential.value }) : credential;
}
export async function reviewTemplateRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.reviewTemplate>) {
  return state.transact(ctx, (tx) => {
    const refused = templateActRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const found = new Library(state).version(args.template, args.version);
    if (found === null) return refuse("template_unknown");
    const professional = args.by === "me" ? accept(null) : professionalOf(args.by);
    if (!professional.ok) return professional;
    const looked = wordingOf(args.looked, "looked", LONG());
    if (!looked.ok) return looked;
    const says = wordingOrNull(args.says, "says", LONG());
    if (!says.ok) return says;
    const act = keepReview(state, tx, ctx, {
      ...{ ...found.version.named, professional: professional.value, looked: looked.value, says: says.value },
      ...{ asLawyer: args.asLawyer, found: args.found, whole: args.whole },
    });
    const kept = reviewsHeld(state, args.template).find((one) => one.act === act);
    if (kept === undefined) throw new TypeError("filings: a review just recorded is not held");
    return accept({ review: recorded(Eyes.onTemplates(state, ctx), kept) });
  });
}
