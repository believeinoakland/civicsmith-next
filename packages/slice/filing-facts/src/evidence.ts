// What each thing that a sentence cites holds, as a call may see it, and the one check of sentences against it. The
// check is `slice/case-judging`'s, by which a case's account is held to its evidence, and there is no second one.
import { passageParts } from "@civicsmith/intake-text";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import { type EntryShown, entryOf } from "@civicsmith/slice-action";
import { type CaseDocument, caseEvidence, type Evidence } from "@civicsmith/slice-case-document";
import { checkSentences, countsSaid } from "@civicsmith/slice-case-judging";
import { type DeterminationHeld, everNamed, findingStands, type RestsOnHeld } from "@civicsmith/slice-determinations";
import { INQUIRY_ID, questionOf } from "@civicsmith/slice-inquiry";
import { teamIdentityOf } from "@civicsmith/slice-public-read";
import { evidenceOn } from "@civicsmith/slice-question-reading";
import { CALCULATION_ID } from "@civicsmith/substrate-analysis";
import { entityOf } from "@civicsmith/substrate-entities";
import { normOf } from "@civicsmith/substrate-norms";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { actDayTold } from "./act-day.ts";
import { addressed, dayOf, wordsOfPiece } from "./blanks.ts";
import { accountOfDetermination, harmsOf } from "./points.ts";
import {
  accountOf,
  citeSeen,
  claimsImported,
  determinationFor,
  determinationWhole,
  documentImported,
  documentPublished,
  idsWithin,
  isActWithdrawn,
} from "./rests.ts";
import { Eyes } from "./sight.ts";
import { tellsOfFew } from "./small-counts.ts";
import type { State } from "./state.ts";
import { calculationTexts, measuredBy, occurrenceTexts } from "./worked-out.ts";

/** The part of a language's tag by which its lists are found. */
export const primaryOf = (language: string): string => language.split("-")[0]?.toLowerCase() ?? "";

type Said = readonly (string | null | undefined)[];
const saidOf = (texts: Said): readonly string[] => texts.filter((one) => typeof one === "string");
const evidence = (texts: Said, more: Partial<Evidence> = {}): Evidence => ({
  ...{ texts: saidOf(texts), claim: null, role: null },
  ...more,
});
/** The same with what a member wrote there, which shows nothing that happened, and with what is only asked there, which
 *  shows no more than that it was asked. */
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
const besideTheirs = (texts: Said, theirs: Said, asks: Said, more: Partial<Evidence> = {}): Evidence => {
  const asked = saidOf(asks);
  const membersWords = [...asked, ...saidOf(theirs)];
  return evidence(texts, {
    ...more,
    ...(membersWords.length === 0 ? {} : { membersWords }),
    ...(asked.length === 0 ? {} : { asked }),
  });
};
/** A claim that is adopted, so that a sentence that denies it says other than the record holds. The question is what a
 *  member asked, whatever it says. */
const claiming = (question: string | null, claim: string | null): Evidence =>
  besideTheirs([claim], [], [question], { claim: claim === null ? null : { text: claim, adopted: true } });
/** What a sentence is held to of something it cites. One that isn't stated as fact may say what a member wrote there, and
 *  an opinion or a question what was only asked there too. */
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
function heldTo(as: C.StatedAs, part: Evidence): Evidence {
  const { membersWords, asked = [], ...its } = part;
  if (as === "fact" || membersWords === undefined) return part;
  if (as !== "own_doing" || asked.length === 0) return { ...its, texts: [...its.texts, ...membersWords] };
  const told = membersWords.filter((one) => !asked.includes(one));
  return { ...its, texts: [...its.texts, ...told], membersWords: asked, asked };
}

/** What a finding of a case document holds, with each of its legs, as that document states them. */
function inDocument(document: CaseDocument | null, finding: string): readonly Evidence[] {
  const held = document?.chain.find((one) => String(one.inquiry) === finding);
  if (document === null || held === undefined) return [];
  const { of } = caseEvidence(document);
  const { key, legs } = held;
  return [of({ to: "finding", finding: key }), ...legs.map((_, leg) => of({ to: "leg", finding: key, leg }))].flatMap(
    (one) => one ?? [],
  );
}

type Held = Extract<RestsOnHeld, { from: "held" }>;
type Target = NonNullable<ReturnType<typeof accountOf>>["legs"][number]["target"];
/** Where a leg stood, or how its account does, of which no page tells a call that something of it is withheld: what was
 *  taken out again, and what is in no account that was accepted. Any other state is told of. */
const UNTOLD: ReadonlySet<string | null> = new Set(["withdrawn", "held_without", "considering", "rejected"]);

/** What a cite holds: nothing where it stands no more. */
class Reading {
  private readonly eyes: Eyes;
  private readonly state: State;
  /** Whether the text of a document asked for is not read, or not all of it. */
  unread = false;
  /** Whether a calculation that the call sees stands, or ever stood, beneath what was asked for, and isn't known to tell
   *  nothing of a few people by race or the like (`tellsOfFew`): then no number from one to nine goes out on it. */
  few = false;
  /** Whether something stands there that the call doesn't see, or that is held no more, beneath which such a one may
   *  stand: then whether such a number may go out can't be told. */
  kept = false;
  constructor(eyes: Eyes) {
    this.eyes = eyes;
    this.state = eyes.state;
  }
  /** What a read gives the call, and that it is withheld where the call alone is given none. */
  private given<T>(read: (ctx: Eyes["ctx"]) => { readonly ok: true; readonly value: T } | { readonly ok: false }) {
    const mine = read(this.eyes.ctx);
    if (mine.ok) return mine.value;
    if (read(this.state.given.whole()).ok) this.eyes.withheld = true;
    return null;
  }
  private entity(id: Id<string>) {
    return this.given((ctx) => entityOf(this.state.given.entities, ctx, id));
  }
  private labelOf(entity: Id<string> | null): string | null {
    return entity === null ? null : (this.entity(entity)?.label ?? null);
  }

  /** Notes what one calculation beneath may tell. Of one that the call doesn't see it is said only where it may be told
   *  that something is withheld there (`isTold`). */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  private calculation(calculation: Id<"CALC">, isTold: boolean): void {
    const tells = tellsOfFew(this.eyes, calculation);
    this.few ||= tells === "may";
    this.kept ||= tells === "unseen" && isTold;
  }
  /** The same of a question of the team's, by all that was ever connected to it, whatever a member made of that since: a
   *  sentence may say a number of it whatever the legs are worth, and neither a leg nor a cite says which account it was
   *  drawn from. */
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  async beneath(question: Id<string>, isTold = true, seen: Set<string> = new Set()): Promise<void> {
    const once = `${question} ${isTold}`;
    if (seen.has(once)) return;
    seen.add(once);
    const { inquiries, reading, whole } = this.state.given;
    const legs = questionOf(inquiries, this.eyes.ctx, question).ok ? evidenceOn(reading, whole(), question) : null;
    if (legs === null || !legs.ok) {
      this.kept ||= isTold;
      return;
    }
    for (const { target, from, state } of legs.value)
      await this.beneathLeg(target, isTold && !UNTOLD.has(from) && !UNTOLD.has(state), seen);
  }
  /** The same of one leg. One of a kind that isn't named here may hold anything. */
  private async beneathLeg(target: Target, isTold: boolean, seen: Set<string>): Promise<void> {
    switch (target.kind) {
      case "calculation":
        return this.calculation(target.calculation, isTold);
      case "inquiry":
        return this.beneath(target.inquiry, isTold, seen);
      case "occurrence": {
        const measured = await measuredBy(this.eyes, target);
        this.kept ||= measured === null && isTold;
        for (const one of measured ?? []) this.calculation(one, false);
        return;
      }
      // Words, a citation, two names and a day hold no calculation; and what was published is out already.
      case "content":
      case "standard":
      case "derived_connection":
      case "published_case":
      case "imported_finding":
        return;
      default:
        target satisfies never;
        this.kept ||= isTold;
    }
  }
  /** The same of a finding of a prepared case, and of the account that its check pinned, which may be gone. */
  async beneathFinding({ finding, version }: Held): Promise<void> {
    if (accountOf(this.state, finding, version) === null) this.kept = true;
    await this.beneath(finding);
  }
  /** The same of a determination, by each id of a calculation or a question that it or a harm of it holds anywhere, or
   *  that it, or one whose place it took, ever named, or a harm of that one. Of what it names no more nothing is said to
   *  be withheld; nor, where its act's event was withdrawn for the call, or its papers went, or the call never knew it, of what else the whole record has, which would
   *  tell who has it still. */
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  private async beneathDetermination(id: string, harms: readonly unknown[]): Promise<void> {
    const whole = determinationWhole(this.state, id);
    const judged = determinationFor(this.eyes, id);
    if (whole === null || judged === null) {
      this.kept = true;
      return;
    }
    const { norms, cause, rests } = judged;
    const idsIn = (one: unknown) => [...idsWithin(one, CALCULATION_ID), ...idsWithin(one, INQUIRY_ID)];
    const named = idsIn([norms, cause, harms]);
    // What the whole record names beyond what the call is judged by may go by a paper out of its sight, so that it is withheld is
    // told by nothing.
    const before = [...everNamed(this.state.given.determinations, id), ...idsIn([whole.norms, whole.cause])];
    for (let at = whole.supersedes?.determination; at !== undefined; ) {
      const earlier = determinationWhole(this.state, at);
      if (earlier === null) break;
      before.push(...idsIn((await harmsOf(this.eyes, at)).whole));
      at = earlier.supersedes?.determination;
    }
    const held = rests.filter((one) => one.from === "held");
    for (const one of held) await this.beneathFinding(one);
    const told = new Set<string>(isActWithdrawn(this.eyes, id) ? [] : named);
    const done = new Set<string>(held.map(({ finding }) => finding));
    for (const one of new Set([...named, ...before].filter((each) => !done.has(each)))) {
      const calculation = parseId(CALCULATION_ID, one);
      if (calculation.ok) this.calculation(calculation.value, told.has(one));
      else await this.beneath(one, told.has(one));
    }
  }

  async finding(rests: RestsOnHeld): Promise<readonly Evidence[]> {
    // What a published or an accepted case states was judged before it went out.
    if (rests.from === "published") return inDocument(documentPublished(this.state, rests.at), rests.finding);
    if (rests.from === "accepted")
      return inDocument(await documentImported(this.eyes, rests.finding), String(rests.finding.finding));
    return this.heldFinding(rests);
  }
  /** A finding of a prepared case, at the version its check pinned. */
  private async heldFinding({ finding, version }: Held) {
    const account = accountOf(this.state, finding, version);
    if (account === null || !this.eyes.sees(finding)) return [];
    const legs: Evidence[] = [];
    // A hunch is no evidence.
    for (const { target, role } of account.legs.filter((one) => !one.hunch)) {
      const held = await this.leg(target);
      if (held !== null) legs.push({ ...held, role });
    }
    return [claiming(this.question(finding)?.words ?? null, account.claim), ...legs];
  }
  private question(id: Id<string>) {
    return this.given((ctx) => questionOf(this.state.given.inquiries, ctx, id));
  }
  /** What a leg of such a finding holds. */
  private async leg(target: Target) {
    const { eyes, state } = this;
    if (target.kind === "content") {
      if (!eyes.sees(target.document)) return null;
      return evidence([wordsOfPiece(state, target, eyes.ctx)]);
    }
    if (target.kind === "inquiry") {
      if (!eyes.sees(target.inquiry)) return null;
      const held = this.question(target.inquiry);
      return held === null ? null : claiming(held.words, held.conclusion?.claim ?? null);
    }
    if (target.kind === "published_case") {
      const at = { case: target.case, edition: target.edition } as Parameters<typeof documentPublished>[1];
      return inDocument(documentPublished(state, at), target.finding)[0] ?? null;
    }
    if (target.kind === "imported_finding") {
      if (!eyes.sees(target.imported)) return null;
      return inDocument(await documentImported(eyes, target as never), target.finding)[0] ?? null;
    }
    if (target.kind === "standard") {
      if (!eyes.sees(target.norm)) return null;
      const held = this.given((ctx) => normOf(state.given.norms, ctx, target.norm));
      return held === null ? null : evidence([held.citation, target.portion]);
    }
    if (target.kind === "derived_connection")
      return evidence([this.labelOf(target.from), this.labelOf(target.to), target.asOf]);
    if (target.kind === "calculation") {
      const held = calculationTexts(eyes, target.calculation);
      return held === null ? null : besideTheirs(held.texts, held.membersWords, held.asked);
    }
    const texts = await occurrenceTexts(eyes, target, (entity) => this.labelOf(entity));
    return texts === null ? null : evidence(texts);
  }

  /** The documents' own words that were laid before a norm's questions and stand, as far as the call sees each; neither what a
   *  question asks nor what the norm limits. Of one that it doesn't see the answers say already that something is withheld. */
  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  private laid({ answers }: DeterminationHeld["norms"][number]): readonly string[] {
    const pieces = answers.flatMap(({ laid }) => laid.flatMap((one) => (one.is === "stands" ? one.pieces : [])));
    return pieces.flatMap((piece) => wordsOfPiece(this.state, piece, this.eyes.ctx) ?? []);
  }

  /** What a determination says of its act: its points, as an account gives them, who took part and when, and what it
   *  found by each norm. What is still uncertain of it, the questions that it waits on among that, shows nothing. Of one that
   *  doesn't stand, `null`, and only what stands beneath it is noted. */
  async determination(id: string, stands: boolean): Promise<readonly Evidence[] | null> {
    const { eyes, state } = this;
    const whole = determinationFor(eyes, id);
    const beneath = (whole?.rests ?? []).flatMap((one) => (one.from === "accepted" ? [one.finding] : []));
    const account = await accountOfDetermination(eyes, id, await claimsImported(eyes, beneath));
    // A harm is left out untold where it is withheld how a rule reads, as it is of each where the call doesn't see the act's
    // event, whoever else does: so this tells of nobody's paper.
    const mine = account?.held;
    if (!stands && mine !== undefined && !isActWithdrawn(eyes, id))
      this.kept ||= mine.norms.some((one) => one.withheld) || mine.norms.length < (whole?.norms.length ?? 0);
    // What else is kept of one that stands no more keeps nothing from the check, since it bears out nothing.
    if (!stands) eyes.withheld = false;
    await this.beneathDetermination(id, account?.harms ?? []);
    if (!stands) return null;
    if (account === null) return [];
    const { act, norms, cause } = account.held;
    // What put the breach right was linked by a member, and is of another act or another paper, which a sentence cites itself.
    const cured = account.cured.toSorted((one, other) => other.length - one.length);
    const ofAct = ({ point, says }: (typeof account.points)[number]): string => {
      const end = point === "statement" ? cured.find((one) => says.endsWith(one)) : undefined;
      return end === undefined ? says : says.slice(0, -end.length);
    };
    const isOpen = ({ point }: (typeof account.points)[number]): boolean => point === "uncertain";
    const event = act.event === null ? null : this.given((ctx) => eventOf(state.given.time, ctx, act.event));
    const office = this.entity(act.office);
    return [
      besideTheirs(
        [
          ...account.points.filter((one) => !isOpen(one)).map(ofAct),
          ...account.reached,
          ...norms.flatMap((one) => this.laid(one)),
          whole === null || event === null ? null : dayOf(actDayTold(state, whole, event)?.when ?? null),
          ...(office === null ? [] : [office.label, ...office.aliases]),
          ...act.actors.map(({ entity }) => this.labelOf(String(entity) as Id<string>)),
          cause?.says.words,
        ],
        cured,
        account.points.filter(isOpen).map((one) => one.says),
        // One that reads undetermined found neither, so a sentence that says either departs from it.
        { determined: norms.map(({ outcome }) => (outcome === "undetermined" ? "unclear" : outcome)) },
      ),
    ];
  }

  /** An entry of the team's correspondence that stands: when it was, what was noted of it, and the words of the document
   *  it is. What was removed of it for good is in nothing; what is kept from the call is withheld from the check too. */
  entry(id: string): readonly Evidence[] | null {
    const { actions, whole } = this.state.given;
    const mine = entryOf(actions, this.eyes.ctx, id);
    if (!mine.ok || !mine.value.stands) return null;
    const all = entryOf(actions, whole(), id);
    const kept = all.ok ? noted(all.value) : [];
    const says = noted(mine.value);
    const speaker = all.ok ? saidByOf(all.value) : [];
    if (says.some((one, at) => one === null && (kept[at] ?? null) !== null)) this.eyes.withheld = true;
    if (saidByOf(mine.value).some((one, at) => one === null && (speaker[at] ?? null) !== null))
      this.eyes.withheld = true;
    const { held, receipt } = mine.value;
    return [
      evidence([
        ...says,
        ...saidByOf(mine.value).map((one) => this.labelOf(one)),
        ...this.holding(held, all.ok ? all.value.held : null),
        ...this.holding(receipt?.held ?? null, all.ok ? (all.value.receipt?.held ?? null) : null),
      ]),
    ];
  }
  private holding(held: EntryShown["held"], whole: EntryShown["held"]): readonly string[] {
    if (held === null || "account" in held) return [];
    const document = whole !== null && "document" in whole ? whole.document : null;
    if (document !== null && this.eyes.went(document) !== null) return [];
    if (held.document === null || !this.eyes.sees(held.document)) {
      this.eyes.withheld = true;
      return [];
    }
    const { texts } = this.state.given;
    const read = passageParts(texts, this.eyes.ctx, held.document, { kind: "document", ref: "document" });
    if (!read.ok || read.value.read !== "whole") this.unread = true;
    return read.ok ? [...read.value].map((one) => one.text) : [];
  }
}
const saidByOf = ({ saidBy }: EntryShown): readonly (Id<string> | null)[] =>
  saidBy !== null && typeof saidBy === "object" && "other" in saidBy ? [saidBy.other] : [];
/** All that an entry says itself, each part in its place, so that what one call is shown can be laid beside the whole:
 *  its days, its words, its fee and the accounts that hold it. */
function noted(entry: EntryShown): readonly (string | null)[] {
  const { at, by, note, receipt, decided, fee, held } = entry;
  const day = (when: EntryShown["at"] | null) => dayOf(typeof when === "string" ? { value: when } : when);
  const account = (one: EntryShown["held"]) => (one !== null && "account" in one ? one.account.words : null);
  return [
    ...[day(at), by, note?.words, day(receipt?.at ?? null), receipt?.means, receipt?.on],
    ...[decided?.officeSays, decided?.exemptions, fee && `${fee.amount} ${fee.currency}`, fee?.basis],
    ...[account(held), account(receipt?.held ?? null)],
  ].map((one) => one ?? null);
}

/** Where a paragraph ends or an item of a list or a heading begins. A line that only goes on in the next one parts nothing,
 *  or "within 5" would count something where "days" stands beneath it, and the end of a quotation be the author's own. */
const PARTED = /\n[^\S\n]*(?=\n)|\n(?=[ \t]*(?:[-*•–—]|\p{N}+[.)]|#{1,6})[ \t])/u;
/** What an item or a heading has before its words: its number counts nothing. */
const LEAD = /^\s*(?:[-*•–—]|\p{N}+[.)]|#{1,6})[ \t]+/u;
/** The first number from one to nine by which a text may count something, as it says it. */
const smallSaid = (words: string): string | null =>
  words
    .split(PARTED)
    .flatMap((part) => countsSaid(part.replace(LEAD, "")))
    .find(({ count }) => count >= 1 && count <= 9)?.said ?? null;
/** Eyes of their own for what stands beneath one cite, since what is withheld there says nothing of another. */
const apart = ({ state, ctx, action }: Eyes): Eyes | null =>
  action === null ? Eyes.onNone(state, ctx) : Eyes.on(state, ctx, action.action);
/** What one cite holds for a call; `null` for one that stands no more, which bears out nothing. `whole` is whether the
 *  call may see all of what it holds, and `unread` whether some of its document's text isn't read. */
type Holds = {
  readonly parts: readonly Evidence[] | null;
  readonly whole: boolean;
  readonly unread: boolean;
  /** As in `Reading`. */
  readonly few: boolean;
  readonly kept: boolean;
};
async function holdsOf(eyes: Eyes, { on: cite, thing }: C.Cited): Promise<Holds> {
  const { state } = eyes;
  const own = apart(eyes);
  if (own === null || !citeSeen(own, { on: cite, thing }))
    return { parts: [], whole: false, unread: false, few: false, kept: true };
  const reading = new Reading(own);
  const read = async (): Promise<readonly Evidence[] | null> => {
    if ("finding" in cite) {
      const { rests, because } = findingStands(state.given.determinations, cite.finding);
      // No reason that its approver gives lets a small number stand, and its falling doesn't either.
      if (rests.from === "held") await reading.beneathFinding(rests);
      return because.length === 0 ? reading.finding(rests) : null;
    }
    if ("determination" in cite) {
      const stands = determinationFor(own, cite.determination)?.standing.is === "live";
      return reading.determination(cite.determination, stands);
    }
    return reading.entry(cite.entry);
  };
  const parts = await read();
  return { parts, whole: !own.withheld, unread: reading.unread, few: reading.few, kept: reading.kept };
}

// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const smallCounts: typeof C.smallCounts = async (sight, texts, { cites, questions }) => {
  const said = texts.map(smallSaid);
  const none = texts.map(() => null);
  if (said.every((one) => one === null)) return none;
  const eyes = Eyes.of(sight);
  const isFew = async (beneath: (reading: Reading, own: Eyes) => Promise<unknown>): Promise<boolean> => {
    const own = apart(eyes);
    if (own === null) return false;
    const reading = new Reading(own);
    await beneath(reading, own);
    return reading.few;
  };
  const found = await Promise.all([
    ...cites.map((cite) =>
      isFew(async (reading, own) => {
        // Only what stands beneath is asked, so each is read as one that bears nothing out.
        if ("determination" in cite && own.sees(cite.determination))
          await reading.determination(cite.determination, false);
        if (!("finding" in cite)) return;
        const { rests } = findingStands(eyes.state.given.determinations, cite.finding);
        if (rests.from === "held") await reading.beneathFinding(rests);
      }),
    ),
    ...questions.map((question) => isFew((reading) => reading.beneath(question))),
  ]);
  return found.includes(true) ? said : none;
};

/** The names any sentence may use, whatever it cites: the team's, those of whom the action speaks to, its partners' and
 *  the official's, as far as the call may see them. */
function namesFor(eyes: Eyes): readonly string[] {
  const { state, ctx, action } = eyes;
  const { entities, publicRead } = state.given;
  const { team } = teamIdentityOf(publicRead);
  const named = typeof team === "string" ? [] : [team.slug, ...(team.displayName === null ? [] : [team.displayName])];
  if (action === null) return named;
  const { to, partners } = action;
  const press = to.is === "press" ? (to.name?.words ?? null) : null;
  const official = to.is === "office" && to.heldBy !== null ? [to.heldBy] : [];
  const others = [...partners.map((one) => one.of), ...official].flatMap((one) => {
    const held = entityOf(entities, ctx, one);
    return held.ok ? [held.value.label, ...held.value.aliases] : [];
  });
  return [...named, ...addressed(eyes), ...(press === null ? [] : [press]), ...others];
}

const keyOf = ({ on }: C.Cited): string => JSON.stringify(on);
/** What stands in for a determination that stands no more where a sentence says that an act complied, or did not: the
 *  record then holds neither. */
const NEITHER = evidence([], { determined: ["unclear"] });

/** The one check of sentences against what they cite: a text's and a member's own words go through it alike. It waits, so
 *  whoever writes on it asks `citesStand` in the transaction. `unreadIn` says of which sentences in a language it doesn't
 *  read that is told: of statements of fact, or of every one. */
// canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
export async function checked(
  sight: C.Sight,
  sentences: readonly C.SentenceAsked[],
  language: string,
  { unreadIn }: { readonly unreadIn: "facts" | "all" } = { unreadIn: "facts" },
): Promise<readonly C.SentenceChecked[]> {
  const eyes = Eyes.of(sight);
  const cites = new Map(sentences.flatMap((one) => one.cites.map((cite) => [keyOf(cite), cite] as const)));
  const holds = new Map(
    await Promise.all([...cites].map(async ([key, cite]) => [key, await holdsOf(eyes, cite)] as const)),
  );
  // Every part of a thing cited is cited by a place of its own, by which the check asks for it.
  const parts: (Evidence | null)[] = [];
  const placed = (part: Evidence | null) => ({ to: "action", item: parts.push(part) - 1 }) as const;
  const stated = (one: C.SentenceAsked, fallen: (cite: C.Cited) => Evidence | null) => ({
    text: one.words,
    as: one.as === "own_doing" ? ("own_reason" as const) : one.as,
    cites: one.cites.flatMap((cite) => {
      const held = holds.get(keyOf(cite))?.parts ?? null;
      return held === null || held.length === 0
        ? [placed(fallen(cite))]
        : held.map((part) => placed(heldTo(one.as, part)));
    }),
  });
  const asked = sentences.map((one) => stated(one, () => null));
  const again = sentences.map((one) => stated(one, (cite) => ("determination" in cite.on ? NEITHER : null)));
  // For what nobody has shown, a sentence is also held to nothing in the place of each cite that there isn't, and beside
  // what it cites to what whoever asks takes as shown.
  const nothing = sentences.map((one) => {
    const mine = stated(one, () => evidence([]));
    return { ...mine, cites: [...mine.cites, placed(evidence(one.shown ?? []))] };
  });
  const against = {
    of: (cite: { readonly to: string }) => ("item" in cite ? (parts[Number(cite.item)] ?? null) : null),
    names: namesFor(eyes),
  };
  const faults = checkSentences(asked, against);
  const lacks = new Map(
    checkSentences(nothing, against).flatMap(({ code, sentence, said }) =>
      code === "sentence_fact_not_cited" ? [[sentence, said] as const] : [],
    ),
  );
  const departs = checkSentences(again, against).filter((one) => one.code === "sentence_contradicted");
  return sentences.map((one, at) => {
    const mine = [...faults, ...departs]
      .filter(({ sentence }) => sentence === at)
      .map(({ code, said }) => ({
        code,
        said: code === "sentence_unsupported" && one.as === "fact" ? (lacks.get(at) ?? said) : said,
      }));
    const found: C.FaultShown[] = [...new Map(mine.map((each) => [JSON.stringify(each), each] as const)).values()];
    const asked = unreadIn === "all" || one.as === "fact";
    if (found.length === 0 && asked && primaryOf(language) !== "en")
      found.push({ code: "language_unread", said: null });
    // What is borne out by what was read stays so: what wasn't may only hold what is missing.
    else if (found.length > 0 && one.cites.some((cite) => holds.get(keyOf(cite))?.unread === true))
      found.push({ code: "document_unread", said: null });
    const few = smallSaid(one.words);
    const held = one.cites.map((cite) => holds.get(keyOf(cite)));
    return {
      faults: found,
      lacks: one.as === "fact" || one.asks === true ? (lacks.get(at) ?? null) : null,
      smallCount: held.some((each) => each?.few !== false) ? few : null,
      whole: held.every((each) => each?.whole === true && (few === null || !each.kept)),
    };
  });
}
