// Judging a producer's page against the contract. A producer is typed code, but its rows come from storage and a cast
// can defeat the types, so each part is read as unknown and copied as it is judged: what the feed is given is never the
// producer's own object. Any part that breaks its promise throws, and the page is withheld whole.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { type Id, type Instant, parseInstant } from "@civicsmith/kernel-grammar";
import { type CallContext, describeOp, type OpDescription } from "@civicsmith/kernel-ops";
import type {
  Addressed,
  Addressee,
  AnyOp,
  GeneralResolve,
  ItemAct,
  ItemBasis,
  ItemCase,
  ItemDeadline,
  ItemId,
  ItemKindDescription,
  ItemRaised,
  ItemRef,
  ItemSubject,
  ItemWords,
  ReadItem,
} from "../contract.ts";
import { DeclaredKind, memberAloneAuthors } from "./kinds.ts";
import { isText, isWords } from "./text.ts";

type Loose = { readonly [key: string]: unknown };

const KEY_MAX = 300;
const CONTROL = /\p{Cc}/u;

function must(holds: boolean): asserts holds {
  if (!holds) throw new TypeError("notice: a producer's answer broke the contract");
}

function object(value: unknown): Loose {
  must(typeof value === "object" && value !== null && !Array.isArray(value));
  return value as Loose;
}

function list(value: unknown): readonly unknown[] {
  must(Array.isArray(value));
  // A hole is read as `undefined`, so it is judged and refused; `map` would pass over it.
  return Array.from(value);
}

function text(value: unknown): string {
  must(isText(value));
  return value;
}

function instant(value: unknown): Instant {
  const parsed = parseInstant(value);
  must(parsed.ok);
  return parsed.value;
}

// The one part of the caller's sight the call carries, so the one the reader can hold a producer to. A project of which
// the caller sees only a part, by an invitation or as an administrator, may be named only by an item about that project.
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
// canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
function projectInSight(project: string, ctx: CallContext, about: ItemRef): Id<string> {
  const id = project as Id<string>;
  const { projects, skeleton, administers } = ctx.sight;
  must(
    projects === "all" ||
      projects.includes(id) ||
      ((administers || skeleton.includes(id)) && about.kind === "project" && about.id === id),
  );
  return id;
}

function bareRef(value: unknown): ItemRef {
  const { kind, id } = object(value);
  must(isWords(kind));
  return Object.freeze({ kind, id: text(id) });
}

function ref(value: unknown, ctx: CallContext, about: ItemRef): ItemRef {
  const named = bareRef(value);
  if (named.kind === "project") projectInSight(named.id, ctx, about);
  return named;
}

// A title left out is refused, never read as `null`: the producer states that the thing has none.
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
function subject(value: unknown, ctx: CallContext, about: ItemRef): ItemSubject {
  const { title } = object(value);
  return Object.freeze({ ...ref(value, ctx, about), title: title === null ? null : text(title) });
}

function code(value: unknown, kind: ItemKindDescription): string {
  must(typeof value === "string" && kind.says.includes(value));
  return value;
}

function words(value: unknown, kind: ItemKindDescription): ItemWords<string> {
  const said = object(value);
  const given = object(said.values);
  // Only a plain object's entries are its own fields: a `Map` would read as no values.
  must([Object.prototype, null].includes(Object.getPrototypeOf(given)));
  const values = Object.entries(given);
  for (const [, each] of values)
    must(each === null || ["string", "boolean"].includes(typeof each) || Number.isFinite(each));
  return Object.freeze({
    code: code(said.code, kind),
    values: Object.freeze(Object.fromEntries(values) as ItemWords<string>["values"]),
  });
}

// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
function basis(value: unknown, kind: ItemKindDescription, ctx: CallContext, about: ItemRef): ItemBasis<string> {
  const given = object(value);
  const rests = Object.freeze(list(given.rests).map((each) => ref(each, ctx, about)));
  must(rests.length > 0);
  if (given.derivation === null) {
    must(!kind.aboutBody);
    return Object.freeze({ rests, derivation: null });
  }
  const { shown, how, why } = object(given.derivation);
  must(typeof shown === "boolean");
  const derivation = shown ? { shown, how: words(how, kind) } : { shown, why: code(why, kind) };
  return Object.freeze({ rests, derivation: Object.freeze(derivation) });
}

// canon:8ghvb1 — Undetermined is a first-class answer
function raised(value: unknown, kind: ItemKindDescription): ItemRaised<string> {
  const { at, why } = object(value);
  return Object.freeze(at === null ? { at, why: code(why, kind) } : { at: instant(at) });
}

function deadline(value: unknown): ItemDeadline | null {
  if (value === null) return null;
  const { day, at } = object(value);
  must((day === undefined) !== (at === undefined));
  if (day === undefined) return Object.freeze({ at: instant(at) });
  must(typeof day === "string" && isCalendarDate(day));
  return Object.freeze({ day });
}

function caseOf(value: unknown, ctx: CallContext, about: ItemRef): ItemCase {
  if (value === null || value === "installation") return value;
  const { kind, id } = object(value);
  must(kind === "question" || kind === "project");
  return Object.freeze({
    kind,
    id: kind === "project" ? projectInSight(text(id), ctx, about) : (text(id) as Id<string>),
  });
}

function addressee(value: unknown, ctx: CallContext, about: ItemRef): Addressee {
  const given = object(value);
  switch (given.to) {
    case "member":
      return Object.freeze({ to: "member", member: text(given.member) as CallContext["caller"] });
    case "owners":
      return Object.freeze({ to: "owners", project: projectInSight(text(given.project), ctx, about) });
    case "administrators":
      return Object.freeze({ to: "administrators" });
    case "expertise":
      return Object.freeze({ to: "expertise", label: text(given.label) });
    default:
      throw new TypeError("notice: an item is addressed to someone the contract names");
  }
}

// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
function addressed(value: unknown, kind: ItemKindDescription, ctx: CallContext, about: ItemRef): Addressed {
  if (value === "nobody_yet" || value === "all_who_see") {
    must((value === "nobody_yet") === (kind.class === "to_do"));
    return value;
  }
  const [first, ...others] = list(value).map((each) => addressee(each, ctx, about));
  must(first !== undefined);
  return Object.freeze([first, ...others] as const);
}

// An op that declares no kind of object may still be given the thing its item means it for.
function actOn(op: OpDescription, on: ItemRef | null): ItemAct<OpDescription> {
  must(op.target === null || on?.kind === op.target);
  return Object.freeze({ op, on });
}

function act(value: unknown, ctx: CallContext, about: ItemRef): ItemAct<OpDescription> {
  const { op, on } = object(value);
  const described = describeOp(op as AnyOp);
  must(described.classes.includes("interface"));
  return actOn(described, on === null ? null : ref(on, ctx, about));
}

// canon:z23afj — An item's door belongs to its producer
// canon:aaf77f — A surface never infers a To-do's resolving act from its class
function doorOf(
  value: unknown,
  kind: ItemKindDescription,
  ctx: CallContext,
  about: ItemRef,
): readonly ItemAct<OpDescription>[] | GeneralResolve | null {
  if (value !== null) {
    const door = list(value).map((each) => act(each, ctx, about));
    must(door.length > 0);
    must(kind.class !== "to_do" || door.every(({ op }) => memberAloneAuthors(op)));
    return Object.freeze(door);
  }
  if (kind.resolves === null || kind.resolves === "general_resolve") return kind.resolves;
  return Object.freeze(kind.resolves.map((op) => actOn(op, about)));
}

/** Takes an item as a producer answered it, the kinds that producer raises and the call's context, and returns it as
 *  the feed reads it, or throws where it breaks the contract. */
// canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
export function judgeItem(value: unknown, kinds: ReadonlySet<DeclaredKind>, ctx: CallContext): ReadItem {
  const item = object(value);
  const declared = DeclaredKind.of(item.kind);
  must(kinds.has(declared));
  const kind = declared.description;
  const key = text(item.key);
  must([...key].length <= KEY_MAX && !CONTROL.test(key));
  const about = bareRef(item.subject);
  const door = doorOf(item.door, kind, ctx, about);
  const options = Object.freeze(list(item.options).map((each) => act(each, ctx, about)));
  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  must(kind.class !== "status" || door !== null || options.length > 0);
  return Object.freeze({
    id: `${kind.id}:${key}` as ItemId,
    kind,
    subject: subject(item.subject, ctx, about),
    instances: Object.freeze(list(item.instances).map((each) => subject(each, ctx, about))),
    case: caseOf(item.case, ctx, about),
    summary: words(item.summary, kind),
    detail: words(item.detail, kind),
    basis: basis(item.basis, kind, ctx, about),
    door,
    options,
    raised: raised(item.raised, kind),
    deadline: deadline(item.deadline),
    addressed: addressed(item.addressed, kind, ctx, about),
  });
}

/** Takes a producer's page, what it was asked and the kinds it raises, and returns it judged, or throws where it breaks
 *  the contract. */
export function judgePage(
  value: unknown,
  kinds: ReadonlySet<DeclaredKind>,
  ctx: CallContext,
  after: string | null,
  limit: number,
): { readonly items: readonly ReadItem[]; readonly next: string | null } {
  const page = object(value);
  const given = list(page.items);
  must(given.length <= limit);
  const items = Object.freeze(given.map((item) => judgeItem(item, kinds, ctx)));
  must(new Set(items.map((item) => item.id)).size === items.length);
  // A next that is the position just read would have a reader ask for the same page for ever.
  must(page.next === null || (isText(page.next) && page.next !== after));
  return { items, next: page.next as string | null };
}
