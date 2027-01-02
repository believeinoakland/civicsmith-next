// How the record fills a blank by itself (the contract's head, "how a blank is filled").
// Each value is put together from parts, and a blank of which one part can't be given has none, with why: a shorter list
// would read as all there is.
import { type DateTime, localDay, validAt } from "@civicsmith/found-civil-time";
import { templateBlanks } from "@civicsmith/found-jurisdictions";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { readBefore } from "@civicsmith/kernel-passages";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { ActionHeld, Written as ActionWords } from "@civicsmith/slice-action";
import { type ClockHeld, courseOf } from "@civicsmith/slice-action-dates";
import { contentNamed, materialHeld, type PieceNamed } from "@civicsmith/slice-content";
import type { DeterminationHeld } from "@civicsmith/slice-determinations";
import type { BlankName } from "@civicsmith/slice-filing-templates";
import { displayNameOf } from "@civicsmith/slice-public-read";
import { entityOf } from "@civicsmith/substrate-entities";
import { normOf } from "@civicsmith/substrate-norms";
import { lineSeenBy, linesConcerning } from "@civicsmith/substrate-organisations";
import { EVENT_ID, eventDocuments, eventLost, eventOf, eventWithdrawn, knownBy } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { actDayTold } from "./act-day.ts";
import { FILLED_MAX } from "./declare.ts";
import { kindIn } from "./profile.ts";
import {
  actionWhole,
  actToReader,
  claimOf,
  claimsImported,
  determinationFor,
  determinationRead,
  determinationsUnder,
  determinationWhole,
  idsWithin,
  importedKey,
  importedUnder,
  isActWithdrawn,
} from "./rests.ts";
import { Eyes, openToReaders } from "./sight.ts";
import { State } from "./state.ts";
import { carriedBy, isCarriedTold, normsNamed, statedTo } from "./statement.ts";
import { must, wordsOf } from "./values.ts";
import { venueOf, venueToldBy } from "./venue.ts";
import { zoneIn } from "./view.ts";

/** The things a blank was read from, or that what a member changed was. */
export const thingsOf = ({ from }: Pick<C.BlankValue, "from">): readonly Id<string>[] =>
  typeof from === "string" ? [] : "changed" in from ? from.changed : from;

type Why = Exclude<Extract<C.BlankFilled, { readonly value: null }>["why"], "passage_removed">;
/** Which reason is told where several parts have none: what the call may not know first, what is only missing last. */
const WHYS: readonly Why[] = [
  ...(["withheld", "not_for_all", "expunged", "cure_withdrawn"] as const),
  ...(["undetermined", "yours_to_fill", "not_recorded"] as const),
];
type Part = Why | Pick<C.BlankValue, "value" | "from" | "acts" | "through" | "passages" | "states">;
const isWhy = (part: Part): part is Why => typeof part === "string";
const from = (value: string, ...things: readonly Id<string>[]): Part => ({
  value,
  from: things,
  acts: [],
  through: [],
});
/** A value with the documents by which what it was read from is known, which it names to nobody. */
const through = (part: Part, documents: readonly Id<string>[]): Part =>
  isWhy(part) ? part : { ...part, through: [...new Set([...part.through, ...documents])] };

/** Whether what a call could see of an event was withdrawn as recorded by mistake, and it sees nothing else of it. Nothing is
 *  withheld from it then, and the day isn't known: it is told the same whether or not a paper that it may not see holds the
 *  event still. Where something kept at an instant names it, so is one into which another was joined since, whose id names
 *  that other to the call. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isWithdrawn = ({ state, ctx }: Eyes, event: string, at: Instant | null = null): boolean =>
  eventWithdrawn(state.given.time, ctx, event).length > 0 ||
  (at !== null && eventLost(state.given.time, ctx, event as Id<string>, at) === "withdrawn");

/** One value of several parts, each once. */
function joined(parts: readonly Part[], by = "; "): Part {
  const whys = parts.filter(isWhy);
  if (parts.length === 0) return "not_recorded";
  if (whys.length > 0) return WHYS.find((why) => whys.includes(why)) ?? "undetermined";
  const given = parts.flatMap((part) => (isWhy(part) ? [] : [part]));
  const things = given.flatMap(thingsOf);
  // The same words given twice stand once, as words of each document that has them.
  const each = [...new Set(given.map((one) => one.value))].flatMap((value) => {
    const same = given.filter((one) => one.value === value).flatMap((one) => (one.passages ? [one.passages] : []));
    if (same.length < 2) return same.flat();
    return [{ of: [...new Set(same.flat().flatMap((one) => one.of))], words: value }];
  });
  return {
    value: [...new Set(given.map((one) => one.value))].join(by),
    ...(each.length === 0 ? {} : { passages: each }),
    from: [...new Set(things)],
    acts: [...new Set(given.flatMap((one) => one.acts))],
    through: [...new Set(given.flatMap((one) => one.through))],
  };
}

/** What fills the blanks of one action: as it is, judged by what the call sees and, where a text is to keep the value,
 *  by what each of its readers does. */
class Filling {
  private readonly eyes: Eyes;
  private readonly state: State;
  private readonly action: ActionHeld;
  private readonly claims: C.ClaimsRead;
  /** Whether everybody who sees the action is to read the value. A briefing is read anew by each call. */
  private readonly forAll: boolean;
  private readonly whose: C.WhoseWords;
  constructor(eyes: Eyes, action: ActionHeld, claims: C.ClaimsRead, whose: C.WhoseWords, forAll: boolean) {
    this.eyes = eyes;
    this.state = eyes.state;
    this.action = action;
    this.claims = claims;
    this.whose = whose;
    this.forAll = forAll;
  }

  /** Why a thing fills nothing, or `null` where it may. */
  private kept(thing: Id<string>): Why | null {
    if (this.eyes.sees(thing)) return this.open(thing) ? null : "not_for_all";
    const went = this.eyes.went(thing);
    return went === null ? "withheld" : went === "gone" ? "expunged" : "undetermined";
  }
  private open(thing: Id<string>): boolean {
    return !this.forAll || openToReaders(this.state, this.action.project, thing);
  }
  /** The same of an event, which is seen by the documents that state it; where something kept at an instant names it, by
   *  whoever knew it by then, or before it was joined to another. */
  private keptEvent(event: Id<string>, at: Instant | null = null): Why | null {
    const { time, whole } = this.state.given;
    if (isWithdrawn(this.eyes, event, at)) return "undetermined";
    const isKnown = at === null || knownBy(time, this.eyes.ctx, event, at).length > 0;
    if (!isKnown || !eventOf(time, this.eyes.ctx, event).ok) {
      this.eyes.withheld = true;
      return "withheld";
    }
    const documents = eventDocuments(time, whole(), event);
    return documents.ok && documents.value.every((one) => this.open(one)) ? null : "not_for_all";
  }
  /** The documents that state events, of which every one is held, as `keptEvent` found. */
  private stating(...events: readonly Id<string>[]): readonly Id<string>[] {
    const { time, whole } = this.state.given;
    return events.flatMap((one) => must(eventDocuments(time, whole(), one), "the documents of an event"));
  }
  /** Words of the action itself, which everybody who reads its texts reads. */
  private said(words: ActionWords, with_: (words: string) => string = (one) => one): Part {
    if (this.eyes.tells(words.act)) return "withheld";
    if (words.words === null) return "expunged";
    return { value: with_(words.words), from: [this.action.action], acts: [words.act], through: [] };
  }
  private named(entity: Id<string>): Part {
    const held = entityOf(this.state.given.entities, this.state.given.whole(), entity);
    return held.ok ? from(held.value.label, entity) : "undetermined";
  }

  role(): Part {
    const { to } = this.action;
    if (to.is === "office") return this.named(to.office);
    if (to.is === "undetermined") return "undetermined";
    return to.is === "audience" ? "not_recorded" : this.said(to.role);
  }
  body(): Part {
    const { to } = this.action;
    if (to.is === "press") return this.named(to.outlet);
    if (to.is === "organization" || to.is === "civic_team") return this.named(to.of);
    if (to.is === "undetermined") return "undetermined";
    return to.is === "office" ? this.bodyOf(to.office) : "not_recorded";
  }
  /** The body an office is a post in: the one that the lines standing today lead to, and none where they lead to two. */
  private bodyOf(office: Id<string>): Part {
    const { organisations, whole } = this.state.given;
    const { lines } = must(
      linesConcerning(organisations, whole(), office, ["post_in"], "from", null, 1000),
      "the lines of an office",
    );
    const day = today(this.state);
    const isOut = ({ valid }: (typeof lines)[number]) => day !== null && validAt(valid as never, day) === "out";
    // One bounded by an event that was withdrawn for the call isn't known to have ended, by whatever paper holds that still.
    const isUntold = ({ id }: (typeof lines)[number]) => {
      const seen = lineSeenBy(organisations, id);
      return (seen?.events ?? []).some((event) => isWithdrawn(this.eyes, event, seen?.at));
    };
    const standing = lines.filter((line) => !isOut(line) || isUntold(line));
    const bodies = new Set(standing.map((line) => line.to.entity));
    if (bodies.size > 1) return "undetermined";
    return joined(
      standing.map((line): Part => {
        const seen = lineSeenBy(organisations, line.id);
        const kept = [
          ...(seen?.documents ?? []).map((one) => this.kept(one)),
          ...(seen?.events ?? []).map((one) => this.keptEvent(one, seen?.at)),
        ];
        const whys = kept.flatMap((why) => why ?? []);
        if (whys.length > 0) return joined(whys);
        const documents = [...(seen?.documents ?? []), ...this.stating(...(seen?.events ?? []))];
        return through(this.named(line.to.entity), documents);
      }),
    );
  }
  described(): Part {
    const { to } = this.action;
    if (to.is === "undetermined") return "undetermined";
    return to.is === "audience" ? this.said(to.described) : "not_recorded";
  }

  /** What every determination the action rests on gives, one by one. */
  private judged(read: (held: DeterminationHeld) => Part, by?: string): Part {
    return joined(
      determinationsUnder(this.action).map((id) => {
        const why = this.kept(id);
        if (why !== null) return why;
        const held = determinationWhole(this.state, id);
        return held === null ? "undetermined" : read(held);
      }),
      by,
    );
  }
  /** What was done, by the passages that show it, one after another, each as its document has it. */
  // canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
  act(): Part {
    return this.judged(
      ({ act, at }) =>
        joined(
          act.shownBy.map((piece) => this.passage(piece, at)),
          " ",
        ),
      " ",
    );
  }
  /** The passages that fill what was done, each with its document; none where it isn't filled. */
  passages(): readonly C.PassageGiven[] {
    if (isWhy(this.act())) return [];
    const shown = determinationsUnder(this.action).flatMap((id) => {
      const held = determinationWhole(this.state, id);
      return held === null ? [] : held.act.shownBy.map((piece) => ({ piece, at: held.at }));
    });
    return shown.flatMap(({ piece, at }) => {
      const part = this.passage(piece, at);
      return isWhy(part) ? [] : [{ document: piece.document, words: part.value, passages: part.passages ?? [] }];
    });
  }
  /** A passage of a document in the document's own words. What a machine read there is never given as the publisher's,
   *  and a member's own account is theirs to say. */
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  private passage(piece: PieceNamed, at: Instant): Part {
    const { contents, record, whole } = this.state.given;
    const why = this.kept(piece.document);
    if (why !== null) return why;
    // What was cited stood in a file that gave way since, as a letter's that a passage was taken out of.
    if (readBefore(record, piece.document, at)) return "expunged";
    if (materialHeld(contents, piece.document)?.is === "observation") return "yours_to_fill";
    const text = contentNamed(contents, whole(), [piece])[0]?.text;
    if (text === undefined || text.words === null || !text.whole) return "undetermined";
    if (text.stretches.some((one) => one.says !== "document" || one.machineRead || one.hidden)) return "yours_to_fill";
    const carried = wordsOf(text.words, "fills", { most: FILLED_MAX, in: "bytes" });
    if (!carried.ok) return "undetermined";
    const words = carried.value.trim();
    const passages = this.whose(piece.document, words);
    if (typeof passages === "string") return passages;
    if (!passages.every(({ of }) => of.every((one) => heldAndVisible(record, whole(), one).ok))) return "expunged";
    return { value: words, from: [piece.document], acts: [], through: [], passages };
  }
  actDay(): Part {
    const { time, whole } = this.state.given;
    return this.judged((held) => {
      const { act } = held;
      // Who never knew that act is told that it is withheld, also once nothing attests it; and who knew it by papers that are
      // gone, that no day is recorded, whether or not a paper that they can't see gives one.
      // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
      const became = actToReader(this.eyes, held.determination);
      if (became === "unknown") {
        this.eyes.withheld = true;
        return "withheld";
      }
      if (act.event === null || became === "gone") return "not_recorded";
      // The call may not be told which event that is, though it knows the event, as of a determination made since that one
      // was withdrawn for it: then this is withheld, as from who never saw the event.
      const told = determinationRead(this.state, this.eyes.ctx, held.determination)?.act;
      if (told?.event === null && told.withdrawn !== true) {
        this.eyes.withheld = true;
        return "withheld";
      }
      // One that was withdrawn for the call is so still once it was joined to another that the call sees, whose day isn't this
      // act's to it.
      if (typeof became === "object") return "undetermined";
      const why = this.keptEvent(act.event);
      if (why !== null) return why;
      const event = eventOf(time, whole(), act.event);
      const given = event.ok ? actDayTold(this.state, held, event.value) : null;
      const day = dayOf(given?.when ?? null);
      if (given === null || day === null) return "undetermined";
      // A day that a statement goes by is known by what gives it there too, which each reader is to see.
      const whys = given.by.flatMap((one) => this.kept(one) ?? []);
      return whys.length > 0 ? joined(whys) : through(from(day, act.event), [...this.stating(act.event), ...given.by]);
    });
  }
  /** The norms a text names (rule: the norms a text names), by their citations. */
  norms(): Part {
    const { norms, whole } = this.state.given;
    const judged = determinationsUnder(this.action).map((id): Why | null => {
      const why = this.kept(id);
      if (why !== null) return why;
      // Which rules are named turns on how they read, which isn't told once the act was withdrawn for the call.
      if (isActWithdrawn(this.eyes, id)) return "undetermined";
      return determinationFor(this.eyes, id)?.standing.is === "live" ? null : "undetermined";
    });
    const whys = judged.flatMap((why) => why ?? []);
    if (whys.length > 0) return joined(whys);
    // Which norms are named tells what the statements carried gave.
    if (!carriedBy(this.state, this.action.action).every((one) => isCarriedTold(this.eyes, one))) {
      this.eyes.withheld = true;
      return "withheld";
    }
    return joined(
      normsNamed(this.state, this.action.action).map(({ norm, portion }) => {
        const why = this.kept(norm);
        if (why !== null) return why;
        const read = normOf(norms, whole(), norm);
        if (!read.ok) return "undetermined";
        return from(portion === null ? read.value.citation : `${read.value.citation}, ${portion}`, norm);
      }),
    );
  }
  /** Each statement that the action carries, whole, a paragraph of its own; no words where it carries none. One that reads
   *  otherwise than the action carries it is given by none of its outcomes, and a call that isn't told what it gave is told
   *  the same however it stands. */
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  statement(): Part {
    const given: C.StatedNow[] = [];
    const whys: Why[] = [];
    for (const one of carriedBy(this.state, this.action.action)) {
      const why = this.kept(one.determination) ?? (isCarriedTold(this.eyes, one) ? null : "withheld");
      const now = why === null && one.stands === "stands" ? statedTo(this.state, this.eyes.ctx, one) : null;
      if (now !== null && "says" in now) {
        given.push(now);
        whys.push(...now.documents.flatMap((document) => this.kept(document) ?? []));
      } else {
        const none = now?.none ?? null;
        whys.push(why ?? (none === "withheld" || none === "cure_withdrawn" ? none : "undetermined"));
      }
    }
    if (whys.includes("withheld")) this.eyes.withheld = true;
    if (whys.length > 0) return joined(whys);
    return {
      value: given.map(({ says }) => says).join("\n\n"),
      from: [...new Set(given.map(({ determination }) => determination))],
      acts: [],
      through: [...new Set(given.flatMap(({ documents }) => documents))],
      passages: given.map(({ says, gives }) => ({ of: gives, words: says })),
      states: given.map(({ determination, norm, portion, documents, pieces }) => ({
        ...{ determination, norm, portion, documents, pieces },
      })),
    };
  }
  /** What published findings claim, and other teams' that were accepted. A member's words that aren't published stay
   *  where they are: they could be removed there for good, and not here. */
  // canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
  findings(): Part {
    return this.judged((held) => {
      // One whose finding was removed since its claim was read stands no more, so no words of that are written.
      if (held.standing.is !== "live") return "undetermined";
      return joined(
        held.rests.map((one): Part => {
          if (one.from === "held") return "yours_to_fill";
          if (one.from === "accepted") {
            const claim = this.claims.get(importedKey(one.finding));
            return claim === undefined ? "undetermined" : from(claim, one.finding.imported);
          }
          const claim = claimOf(this.state, one);
          return claim === null ? "undetermined" : from(claim, one.at.case);
        }),
      );
    });
  }
  laws(): Part {
    return joined(this.action.laws.map((one) => this.said(one.citation)));
  }
  /** Each date still to come or passed unmet, with what is due. */
  dates(): Part {
    const { dates, whole } = this.state.given;
    const course = (ctx: Eyes["ctx"]) => courseOf(dates, ctx, this.action.action);
    const mine = course(this.eyes.ctx);
    const seen = new Map((mine.ok ? mine.value.dates : []).map((one) => [one.clock, one] as const));
    const isUntold = ({ stands, basis, at }: ClockHeld) =>
      BY_ITS_DAY.has(stands) && idsWithin(basis, EVENT_ID).some((event) => isWithdrawn(this.eyes, event, at));
    const open = must(course(whole()), "the dates of an action").dates.filter(
      (one) => RUNNING.has(one.stands) || isUntold(one),
    );
    return joined(
      open.map((one) => {
        if (seen.get(one.clock)?.due == null && one.due !== null) {
          this.eyes.withheld = true;
          return "withheld";
        }
        const events = idsWithin(one.basis, EVENT_ID);
        const whys = events.flatMap((event) => this.keptEvent(event) ?? []);
        if (whys.length > 0) return joined(whys);
        // A letter would give it to whom it is sent as a day that stands.
        if (one.isDueUnfound === true) return "undetermined";
        const day = dayOf(dueOf(one));
        if (day === null) return "undetermined";
        return through(
          this.said(one.says, (words) => `${words}: ${day}`),
          this.stating(...events),
        );
      }),
    );
  }

  /** The venue of whom the action speaks to, by its name; `undetermined` where the profile can't know it or it can't be
   *  told to be the one, which is never printed as if it were. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  venue(): Part {
    const whys = venueToldBy(this.state, this.action).flatMap((one) => this.kept(one) ?? []);
    if (whys.length > 0) return joined(whys);
    const venue = venueOf(this.state, this.state.given.whole(), this.action) ?? null;
    if (venue === null) return "not_recorded";
    return "name" in venue ? { value: venue.name, from: "profile", acts: [], through: [] } : "undetermined";
  }
  /** How the venue takes filings, in the profile's words. Its own word for the manner is a code, which no letter
   *  prints. */
  venueHow(): Part {
    const venue = this.venue();
    if (isWhy(venue)) return venue;
    const facts = kindIn(this.state.given.profiles().view, this.action.kind)?.venue?.facts ?? [];
    const value = facts.map((one) => one.value).join("; ");
    return value === "" ? "not_recorded" : { value, from: "profile", acts: [], through: [] };
  }
}
const RUNNING: ReadonlySet<ClockHeld["stands"]> = new Set(["pending", "possibly_overdue", "overdue", "undetermined"]);
/** How a date stands by its day alone that asks for nothing any more: with no day known it would be undetermined. */
const BY_ITS_DAY: ReadonlySet<ClockHeld["stands"]> = new Set(["nothing_owed", "source_ended"]);

/** The words of a piece, whole, or `null` where they aren't held. */
export function wordsOfPiece(state: State, piece: PieceNamed, ctx: Eyes["ctx"]): string | null {
  const [held] = contentNamed(state.given.contents, ctx, [piece]);
  const text = held?.text;
  return text === undefined || text.words === null || !text.whole ? null : text.words.trim();
}
/** A day as it is written wherever the language of a text isn't known: the year, the month and the day, in figures. */
export function dayOf(when: { readonly value: string } | null): string | null {
  const [, day] = /^(\d{4}(?:-\d\d(?:-\d\d)?)?)(?:T[\d:.]+)?$/.exec(when?.value ?? "") ?? [];
  return day ?? null;
}
/** The one day a date falls due, `null` where it can't be told. */
export function dueOf({ due }: Pick<ClockHeld, "due">): DateTime | null {
  if (due === null || !("due" in due)) return null;
  return "value" in due.due ? (due.due as DateTime) : null;
}
/** Today, in the zone in which the team's days are read. */
function today(state: State): DateTime | null {
  const zone = zoneIn(state.given.jurisdiction().view);
  if (zone === null) return null;
  const day = localDay(instantAt(state.given.clock.now(), "second"), zone);
  return typeof day === "string" ? { value: day, precision: "day", zone } : null;
}

/** The blanks that a member fills, whatever the record holds. */
const YOURS: ReadonlySet<BlankName> = new Set([
  ...(["records", "period", "form", "cost_limit", "reference", "account", "remedy", "interest"] as const),
  ...(["signer", "contact"] as const),
]);
const READ: Partial<Record<BlankName, (one: Filling) => Part>> = {
  addressee_role: (one) => one.role(),
  addressee_body: (one) => one.body(),
  addressee_described: (one) => one.described(),
  act: (one) => one.act(),
  act_day: (one) => one.actDay(),
  norms: (one) => one.norms(),
  findings: (one) => one.findings(),
  statement: (one) => one.statement(),
  laws: (one) => one.laws(),
  dates: (one) => one.dates(),
  venue: (one) => one.venue(),
  venue_how: (one) => one.venueHow(),
};
/** What fills a blank that no action is asked about. */
function ofTeam(state: State, name: BlankName): Part | null {
  const team = (value: string | null, why: Why): Part =>
    value === null ? why : { value, from: "team", acts: [], through: [] };
  if (YOURS.has(name)) return "yours_to_fill";
  if (name === "team") return team(displayNameOf(state.given.publicRead), "not_recorded");
  return name === "today" ? team(today(state)?.value ?? null, "undetermined") : null;
}
/** Every blank there is; `other` is what an action's read where none is asked about. */
function filledBy(state: State, filling: Filling | null, other: Why): readonly C.BlankGiven[] {
  return templateBlanks.map((name): C.BlankGiven => {
    const part = ofTeam(state, name) ?? (filling === null ? other : (READ[name]?.(filling) ?? "not_recorded"));
    return isWhy(part) ? { name, value: null, why: part } : { name, ...part };
  });
}

/** What other teams' findings under an action claim, which has to be waited for, so that the blanks need not be. */
export async function claimsRead(sight: C.Sight): Promise<C.ClaimsRead> {
  const eyes = Eyes.of(sight);
  const { state, action } = eyes;
  return action === null ? new Map() : claimsImported(eyes, importedUnder(state, actionWhole(state, action.action)));
}
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
export const blanksGiven: typeof C.blanksGiven = (sight, claims, whose) => {
  const eyes = Eyes.of(sight);
  const { state, action } = eyes;
  const filling = action === null ? null : new Filling(eyes, actionWhole(state, action.action), claims, whose, true);
  return filledBy(state, filling, "not_recorded");
};

// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
export const blanksBriefed: typeof C.blanksBriefed = (facts, on, claims, whose) => {
  const state = State.of(facts);
  if (typeof on === "string") return filledBy(state, null, on);
  const eyes = Eyes.of(on);
  if (eyes.action === null) return filledBy(state, null, "not_recorded");
  const filling = new Filling(eyes, actionWhole(state, eyes.action.action), claims, whose, false);
  return filledBy(state, filling, "not_recorded");
};

/** The passages of documents that the record gives a text now, for `act`: no other blank is filled from one. */
export function passagesGiven(sight: C.Sight, whose: C.WhoseWords): readonly C.PassageGiven[] {
  const eyes = Eyes.of(sight);
  if (eyes.action === null) return [];
  const before = eyes.withheld;
  const given = new Filling(eyes, actionWhole(eyes.state, eyes.action.action), new Map(), whose, true).passages();
  // Whoever shows the blank tells what is withheld of it.
  eyes.withheld = before;
  return given;
}
/** Whom the action of the eyes speaks to and where it goes, as far as the call may see: what any sentence may name. */
export function addressed(eyes: Eyes): readonly string[] {
  if (eyes.action === null) return [];
  const before = eyes.withheld;
  // None of these holds a passage.
  const filling = new Filling(
    eyes,
    actionWhole(eyes.state, eyes.action.action),
    new Map(),
    () => "undetermined",
    false,
  );
  const parts = [filling.role(), filling.body(), filling.venue()];
  // A name not told withholds nothing of the sentence.
  eyes.withheld = before;
  return parts.flatMap((part) => (isWhy(part) ? [] : [part.value]));
}

/** A blank as it is told, without what is kept beside it. */
export const blankTold = (one: C.BlankGiven): C.BlankFilled =>
  one.value === null ? one : { name: one.name, value: one.value, from: one.from };
