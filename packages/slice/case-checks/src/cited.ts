// What a leg says of a thing that is no document, in words a reader meets: a standard, an occurrence of an obligation,
// and a derived connection; each with the documents of the case it is held in. What can't be read answers `null`.

import { localDay } from "@civicsmith/found-civil-time";
import { contentAddress, type Extent } from "@civicsmith/found-passages";
import { heldDocument } from "@civicsmith/intake-review";
import { passageText } from "@civicsmith/intake-text";
import { canonicalJson, type Id, instantAt, parseId, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { LegTarget } from "@civicsmith/slice-basis";
import { amountsBehind, type ConnectionBehind, connectionBehind, dutyBehind } from "@civicsmith/slice-case-evidence";
import type {
  CitedConnection,
  CitedOccurrence,
  CitedPassage,
  CitedStandard,
  LegRests,
  StandardBinding,
} from "@civicsmith/slice-case-facts";
import { questionOf } from "@civicsmith/slice-inquiry";
import { daysGiven } from "@civicsmith/slice-norm-answers";
import { entityOf } from "@civicsmith/substrate-entities";
import { type BindingBasis, binds } from "@civicsmith/substrate-norm-binding";
import { NORM_ID, type Norm, type NormId, normDocuments, normOf, portionOf } from "@civicsmith/substrate-norms";
import {
  dutyEnded,
  type Obligation,
  type ObligationId,
  type OccurrenceKey,
  type OccurrenceRead,
  obligationOf,
  obligationRests,
  stateKnownOn,
} from "@civicsmith/substrate-obligations";
import {
  datedFactOf,
  dateGiven,
  type Event,
  eventDocuments,
  eventListed,
  isDayUnfound,
} from "@civicsmith/substrate-time";
import { boundOver, type Span, turnsOn } from "./bound.ts";
import { dueTo, dutyApart, endedStated, endKey, endOwn, excusedStated, setRunning } from "./ended.ts";
import { eventApartKept } from "./event-apart.ts";
import type { At } from "./legs.ts";
import type { Making, Stated } from "./making.ts";
import { measuredPin } from "./measured.ts";
import { nameTold, originTold } from "./person-facts.ts";
import type { Pins } from "./pins.ts";
import { asCarried, standsCarried } from "./quoted.ts";
import {
  ASKED_ON,
  BINDING_NOW,
  BODIES_SEVERAL,
  BODY_UNTOLD,
  DUTY_OF,
  EVENT_STANDS,
  EVENTS,
  MATCHED,
  MATCHED_UNHELD,
  MEMBER_UNNAMED,
  NAMING,
  PAIRED_BY,
  PUT_OFF,
  SETS_OFF,
  UNDATED,
  UNDOCUMENTED,
  UNTOLD_HERE,
  WITHDRAWN,
} from "./said.ts";
import { ownSightOfRules, seesMaterial } from "./seen.ts";
import type { State } from "./state.ts";
import { accessOf, passagesOnly } from "./unfree.ts";
import { asJson } from "./values.ts";

type Of<K extends LegTarget["kind"]> = Extract<LegTarget, { readonly kind: K }>;

/** The zone of the team's own calendar, `null` where its place states none. */
function zoneOf({ state: { given } }: Making): string | null {
  const zone = given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
  return typeof zone?.value === "string" ? zone.value : null;
}
/** The day a case is prepared on, by the team's own calendar. */
function dayOf(making: Making): string {
  const { at } = making.asked;
  const zone = zoneOf(making);
  const day = zone === null ? null : localDay(at, zone);
  return typeof day === "string" ? day : at.slice(0, 10);
}
/** Documents by the fingerprints the case states, each once, or `null` where one isn't stated. */
function statedAll(making: Making, documents: readonly string[]): readonly Sha256Hex[] | null {
  const stated = new Set<Sha256Hex>();
  for (const document of documents) {
    const one = making.stated(document);
    if (one === null) return null;
    stated.add(one.stated);
  }
  return [...stated];
}
/** What the registry calls a body, a person or a thing, and an office that was corrected by the one it really is; `null`
 *  for one the call may not see. */
export const labelOf = (making: Making, id: string): string | null => {
  const read = entityOf(making.state.given.entities, making.ctx, making.readAs(id));
  return read.ok ? making.calls(read.value) : null;
};

/** Keeps for the owner what went of what a leg states (`Making.restsOnLeft`). */
const legLeft = (making: Making, { question, leg }: At, notes: readonly RemovedNote[] = []): void =>
  making.restsOnLeft({ finding: question, leg }, notes);

// ---- a standard ----

/** A standard, a law or a policy as the case holds it, whether a leg names it (`isNamed`) or a duty that one names rests
 *  on it. A document that holds one not known to be free to publish goes along as the passages relied on, and no more,
 *  and is cited as the one that a leg names, whose access the leg states too. What holds one that nothing here names is
 *  found where it is said how each document travels (`unfree.ts`). */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
async function normBehind(making: Making, id: NormId, at: At, isNamed = false) {
  const { given } = making.state;
  const read = normOf(given.norms, making.ctx, id);
  const documents = normDocuments(given.norms, making.ctx, id);
  if (!read.ok || !documents.ok) return null;
  const norm = read.value;
  legLeft(making, at, norm.removed);
  // canon:8b69f1 — A case published from that project carries whole every policy document a relied-on finding rests on, the source withheld
  const notPublic = norm.notPublic !== null && !norm.notPublic.releaseBy.includes(making.project);
  const had = await accessOf(making, { id, notPublic });
  if (had === null) return null;
  const { access, detail } = had;
  if (access !== "free")
    for (const document of documents.value)
      if (isNamed || !making.standards.has(document))
        making.standards.set(document, passagesOnly(norm.citation, access));
  making.rests.norms.push(id);
  return { norm, detail, documents: documents.value, access };
}
/** A standard, a law or a policy that a leg is measured by, but for whether it binds (`bindingStated`), which is asked
 *  once it is known whose acts are judged on the case's findings. */
// canon:b0cqe7 — Edition, citation, adoption and access are held whatever is held of the text
export async function standardStated(
  making: Making,
  { norm: id, portion }: Of<"standard">,
  at: At,
): Promise<Omit<CitedStandard, "binding"> | null> {
  const behind = await normBehind(making, id, at, true);
  if (behind === null) return null;
  const { norm, detail, documents, access } = behind;
  const { issuer, citation } = norm;
  const madeBy = "name" in issuer ? issuer.name : labelOf(making, issuer.entity);
  const heldIn = statedAll(making, documents);
  const text = portionWords(making, norm, portion, at);
  if (madeBy === null || heldIn === null || text === undefined) return null;
  return {
    title: detail === null ? citation : `${detail.designation}, ${detail.edition}`,
    madeBy,
    citedAs: portion === null ? citation : `${citation}, ${portion}`,
    access,
    text,
    heldIn,
  };
}

/** The words of the portion relied on, `null` for a leg on the whole or a text that isn't held, and `undefined` where
 *  they can't be read, or stand under what the copy covers. */
function portionWords(
  making: Making,
  norm: Norm,
  portion: Of<"standard">["portion"],
  at: At,
): string | null | undefined {
  if (portion === null || norm.held.state !== "text") return null;
  const { given } = making.state;
  const held = portionOf(given.norms, making.ctx, norm.id, portion);
  if (!held.ok) return undefined;
  const { document, extent } = held.value.passage;
  const one = making.stated(document);
  const read = passageText(given.text, making.ctx, document as Id<string>, extent as Extent);
  if (one === null || !read.ok) return undefined;
  const quoted = read.value.parts.flatMap(({ says, text }) => (says === "document" ? [text] : [])).join("\n\n");
  if (quoted === "") return null;
  making.quote({ document: document as Id<string>, extent: extent as Extent });
  return asCarried(making, one, passageOf(one, extent as Extent, quoted), at)?.quoted;
}
const passageOf = ({ stated }: Stated, extent: Extent, quoted: string): CitedPassage => ({
  capture: stated,
  extent,
  chain: null,
  quoted,
  address: contentAddress(stated, extent, null, sha256),
});

/** The acts that a case's determinations on a finding are of: the offices, each as it is read, and when each act was,
 *  `null` where that isn't known of every one. */
export type Acts = {
  readonly offices: readonly string[];
  readonly acted: readonly (Span & { readonly shownBy: readonly Id<string>[] })[] | null;
};
/** When the one office acted, where all that shows it may go: each paper is asked of, also after one was refused. */
const spansOf = (making: Making, { offices, acted }: Acts): readonly Span[] | null => {
  if (offices.length !== 1 || acted === null || acted.length === 0) return null;
  return acted.flatMap(({ shownBy }) => shownBy).filter((one) => !making.mayGo(one)).length > 0 ? null : acted;
};
/** Whether a standard, or the portion of it that the leg is on, binds the body measured against it: a part of it may be all
 *  that was taken in. The body is the office whose act the case's determinations on
 *  this finding are of, where they name one alone; the one of them that the question is about, where they name several; and
 *  where there is none, the one the question is about, if that is one alone. Nothing else in the record says which one a
 *  leg measures. It is asked on the days of those acts where they are of this one office and what may go gives them, and
 *  told of them alone: where it isn't the same on each it is undetermined, whatever holds today. Else it is asked on the day
 *  the case is prepared. It is told by what counts in the project and may go alone, so that a leg tells nothing that a rule
 *  doesn't (rule: the rules of a case). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:8ghvb1 — Undetermined is a first-class answer
export function bindingStated(
  making: Making,
  { norm, portion }: Pick<Of<"standard">, "norm" | "portion">,
  at: At,
  acts: Acts,
): StandardBinding | null {
  const { offices } = acts;
  const { given } = making.state;
  const asked = questionOf(given.inquiries, making.ctx, at.question);
  if (!asked.ok) return null;
  const about = asked.value.about.flatMap((subject) => ("entity" in subject ? [subject.entity as string] : []));
  const isSeveral = offices.length > 1;
  const isMeant = (one: string) => !isSeveral || offices.includes(one);
  const measured = new Set(offices.length === 1 ? offices : about.map((one) => making.readAs(one)).filter(isMeant));
  const bodies = [...measured].flatMap((one) => {
    const read = entityOf(given.entities, making.ctx, one);
    return read.ok && BODIES.has(read.value.kind) ? [read.value] : [];
  });
  const [body] = bodies;
  if (body === undefined || bodies.length > 1)
    return { answer: "undetermined", ...(isSeveral ? BODIES_SEVERAL : BODY_UNTOLD) };
  const day = dayOf(making);
  const ask = { norm, path: portion, body: body.id };
  const bound = binds(given.bindings, making.ctx, { ...ask, date: day });
  const leads = turnsOn(making.state, ask);
  if (!bound.ok || leads === null) return null;
  const pin = measuredPin(making.state, making.project, norm, body.id);
  // It is kept, so that whatever makes the norm bind otherwise is found.
  if (!making.rests.measured.some((one) => one.norm === pin.norm && one.body === pin.body))
    making.rests.measured.push(pin);
  // What went is told to the owner as their own sight has it, and is no part of the case.
  legLeft(making, at, bound.value.removed);
  const spans = spansOf(making, acts);
  const on = spans === null ? { day } : { acts: spans };
  making.measuredLegs.push({ ...at, ...ask, on });
  const told = boundOver(making, ask, leads, on);
  if (told === null) return null;
  const when = spans === null ? ASKED_ON.today(day) : ASKED_ON.acts;
  if (told.answer === "undetermined")
    return { answer: "undetermined", body: body.label, because: `${when}${UNTOLD_HERE}` };
  for (const basis of told.by) if ("incorporatedBy" in basis) making.rests.norms.push(basis.incorporatedBy.norm);
  const because = [...new Set(told.by.flatMap((basis) => basisWords(making, basis)))].join("; ");
  return { answer: told.answer, body: body.label, because: `${when}${because}` };
}
/** The kinds of what may hold an office's duties. */
export const BODIES: ReadonlySet<string> = new Set(["institution", "office", "body"]);
/** A ground in words; none for what is no ground. */
function basisWords(making: Making, basis: BindingBasis): readonly string[] {
  if ("incorporatedBy" in basis) {
    const { norms, whole } = making.state.given;
    const by = normOf(norms, whole(), basis.incorporatedBy.norm);
    return [`${BINDING_NOW.incorporatedBy}${by.ok ? ` (${by.value.citation})` : ""}`];
  }
  const [is] = Object.keys(basis);
  return is !== undefined && is in BINDING_NOW ? [BINDING_NOW[is as keyof typeof BINDING_NOW]] : [];
}

// ---- a duty or a power ----

/** The duty or the power behind a leg as it stands on the day the case is prepared, once each standard it rests on is
 *  held to what may be published of it. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
async function dutyHeld(making: Making, id: string, at: At): Promise<Obligation | null> {
  const { obligations } = making.state.given;
  const [held, rests] = [
    obligationOf(obligations, making.ctx, id, dayOf(making)),
    obligationRests(obligations, making.ctx, id),
  ];
  if (!held.ok || !rests.ok) return null;
  const { inForce, obligorBinding, passagesRemoved } = held.value;
  legLeft(making, at, [...passagesRemoved, ...(obligorBinding?.removed ?? []), ...forceLeft(inForce)]);
  for (const on of rests.value.on)
    if (parseId(NORM_ID, on).ok && (await normBehind(making, on as NormId, at)) === null) return null;
  return held.value;
}
/** What went of whether what a duty comes from is in force. */
const forceLeft = (read: Obligation["inForce"]): readonly RemovedNote[] =>
  "answer" in read ? (read.answer.removed ?? []) : [];

// ---- an occurrence ----

/** One occurrence of an obligation, read as of the instant the case is prepared. One whose law or order ended first, by
 *  what is open to all the project, never fell due: no day is given of it, as of one whose event was canceled, and that it
 *  ended is said with what shows it. One that was excused keeps the day it was due, beside that it was. One that only something not open to all the project takes away, or gives another day, is stated as the project's own papers
 *  have it (`dutyBehind` of `slice/case-evidence`), beside that conflict (`endOwn`). */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
export async function occurrenceStated(
  making: Making,
  target: Of<"occurrence">,
  at: At,
): Promise<CitedOccurrence | null> {
  const { evidencing } = making.state.given;
  const { obligation, occurrence } = target;
  const held = await dutyHeld(making, obligation, at);
  const asOf = instantAt(Date.parse(making.asked.at), "second");
  const asked = { obligation, occurrence, asOf };
  const { read } = await dutyBehind(evidencing, making.ctx, making.project, asked);
  // Of a duty the call sees whole, one that it doesn't give is given to nobody.
  if (!read.ok && read.code === "occurrence_unknown") citedAgain(making, at);
  if (held === null || !read.ok || read.value.unread.length > 0) return null;
  const { modality, obligor, obligee, performance, due: basis } = held.fields;
  const { source, trigger } = read.value;
  const { due, isDueUnfound, trigger: by, match, triggerRemoved, matchRemoved, derivation } = read.value.occurrence;
  const amounts = amountsBehind(evidencing, making.ctx, read.value);
  if (amounts === null) return null;
  legLeft(making, at, [...triggerRemoved, ...matchRemoved, ...forceLeft(derivation.sourceInForce)]);
  const heldIn = statedAll(
    making,
    // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
    [...[...source.passages, ...(trigger?.passages ?? [])].map(({ document }) => document), ...amounts],
  );
  const [owedBy, owedTo] = [labelOf(making, obligor), obligee === null ? null : labelOf(making, obligee)];
  if (heldIn === null || owedBy === null || (owedTo === null && obligee !== null)) return null;
  // What an office may not do is never due, so no day is given of it, and the case says what it is.
  const isForbidden = modality === "prohibition";
  const duty = held.withdrawn === null ? performance.act : `${performance.act} (${WITHDRAWN})`;
  const { end: own, excuse } = await endOwn(making, target, at, asOf, { source: held.fields.source, duty });
  // An uncertain day, between several, is no one day; and one that the passage cited for it was found not to give is no
  // law's or order's, so a published case never tells it as the day on which something was due. The event it is counted
  // from is asked of the project's own papers, where they have it, as the duty is.
  // canon:8ghvb1 — Undetermined is a first-class answer
  const isCounted = by.kind === "event" && !("date" in basis && basis.date !== null);
  const eventTo = (sight: CallContext) => eventListed(making.state.given.time, sight, by.ref as Id<string>);
  const setOff = isCounted ? (eventTo(ownSightOfRules(making.state, making.project)) ?? eventTo(making.ctx)) : null;
  const isUnfound = isDueUnfound === true || (setOff !== null && isDayUnshown(making, setOff));
  const stated =
    own === null && !isForbidden && !isUnfound && "due" in due && !("candidates" in due.due) ? due.due : null;
  derivedPinned(making, target, at, { ended: own !== null, by: setRunning(read.value), due: stated });
  if (by.kind === "event") making.eventsBehind.add(by.ref);
  if (match?.event != null) making.eventsBehind.add(match.event);
  const ended = own === null ? {} : endedStated(making, at, own, held.fields.source);
  const forbidden = isForbidden ? { setOff: setOffSaid(making, target, at, by) } : null;
  return {
    duty,
    owedBy,
    owedTo,
    due: stated,
    heldIn,
    ...ended,
    ...(forbidden !== null && { forbidden }),
    ...excusedStated(making, excuse, held),
  };
}

/** What sets off what an office may not do: the day that its own words or a recurrence give, or the event, by its kind, its
 *  day and the bodies it concerns, and that it was canceled or put off, where it was. An event that the project's own papers
 *  tell is stated by these, beside the conflict with a record not shown where another paper tells it otherwise, unless the
 *  end of its law or its day is in such a conflict already (`endOwn`). Of one that they don't tell the case says no more
 *  than that, whoever asks: else it would turn on which papers they see, and no mark of it would tell that it moved. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
function setOffSaid(
  making: Making,
  target: Of<"occurrence">,
  at: At,
  by: OccurrenceRead["occurrence"]["trigger"],
): string {
  if (by.kind !== "event") return (by.when === null ? null : daySaid(making, by.when)) ?? SETS_OFF.untold;
  const { state, project, endsApart } = making;
  const { time } = state.given;
  const own = ownSightOfRules(state, project);
  const event = eventListed(time, own, by.ref as Id<string>) === null ? null : eventSaid(making, by.ref, at, true);
  if (event === null) return SETS_OFF.untoldEvent;
  const papers = eventDocuments(time, own, by.ref);
  const isCarried = papers.ok && papers.value.some((one) => making.stated(one) !== null);
  const standing = isCarried ? event.words : SETS_OFF.undocumented(event.words);
  const words = event.isUnheld ? SETS_OFF.unheld(event.words) : standing;
  const isSaid = endsApart.some(({ key, question }) => key === endKey(target) && question === at.question);
  if (!isSaid) eventApartKept(making, at, { obligation: target.obligation, event: by.ref }, words);
  return words;
}

// ---- a derived connection ----

type OnConnection = Extract<LegRests, { readonly connection: unknown }>;
/** A connection the record derives: that two documents name one thing, or that an event met a duty or used a power. One
 *  it derives no more is to be cited otherwise. An event that the project's own papers tell is stated by these, whoever
 *  asks, beside the conflict with a record not shown where another paper tells it otherwise (`eventApartKept`). */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export async function connectionStated(
  making: Making,
  target: Of<"derived_connection">,
  at: At,
): Promise<OnConnection | null> {
  const read = connectionBehind(making.state.given.evidencing, making.ctx, making.project, target);
  if (!read.ok) {
    if (read.code === "connection_underived") citedAgain(making, at);
    return null;
  }
  const behind = read.value;
  if (behind.is === "named_alike") legLeft(making, at, behind.removed);
  const heldIn = statedAll(making, behind.documents);
  const said = behind.is === "named_alike" ? await namingSaid(making, behind) : await dutySaid(making, behind, at);
  if (heldIn === null || said === null || behind.withheld) return null;
  derivedPinned(making, target, at);
  if (behind.is !== "named_alike") {
    making.eventsBehind.add(behind.event);
    if (behind.ofProject) eventApartKept(making, at, behind, said.to);
  }
  return { target: behind.target, connection: { ...said, heldIn } };
}
type Behind<Is extends ConnectionBehind["is"]> = Extract<ConnectionBehind, { readonly is: Is }>;
type Said = Omit<CitedConnection, "heldIn">;
async function namingSaid(making: Making, { target, through, rule }: Behind<"named_alike">): Promise<Said | null> {
  const thing = labelOf(making, through);
  const [from, to] = [await titleOf(making, target.from), await titleOf(making, target.to)];
  if (thing === null || from === null || to === null) return null;
  return {
    from,
    to,
    relationship: NAMING.relationship(thing),
    asserted: { by: PAIRED_BY(rule), says: NAMING.says(thing) },
  };
}
/** What a case says of an event that met a duty, or used a power: the member who said so stands there as they chose to be
 *  named, and their reason stays inside. That the duty was withdrawn, or the event canceled or put off, is said. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
async function dutySaid(
  making: Making,
  { is, obligation, event, by, undocumented, ofProject }: Behind<"duty_met" | "power_used">,
  at: At,
): Promise<Said | null> {
  const held = await dutyHeld(making, obligation, at);
  const happened = eventSaid(making, event, at, ofProject);
  if (held === null || happened === null) return null;
  const { modality, obligor, performance } = held.fields;
  const whose = labelOf(making, obligor);
  if (whose === null) return null;
  const { relationship, says } = (happened.isUnheld ? MATCHED_UNHELD : MATCHED)[is];
  const credit = making.creditOf(by);
  return {
    from: `${DUTY_OF[modality](whose, performance.act)}${held.withdrawn === null ? "" : `, ${WITHDRAWN}`}`,
    to: happened.words,
    relationship,
    asserted: {
      by: "name" in credit ? credit.name : MEMBER_UNNAMED,
      says: [says, ...undocumented.map((one) => UNDOCUMENTED[one])].join(" "),
    },
  };
}
type When = NonNullable<ReturnType<typeof dateGiven>>;
export const isTime = ({ precision, value }: When): boolean => precision !== "edtf" && value.includes("T");
/** The day of an event as it is given, however exact that is, and a time by its day in the team's zone: an hour of the
 *  evening is held as one of the next day elsewhere. `null` where that day can't be told. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export function daySaid(making: Making, when: When): string | null {
  return isTime(when) ? (daysGiven(when, zoneOf(making) ?? when.zone)?.first ?? null) : when.value;
}
/** Whether the passage cited for an event's day was found not to give it, and nothing that the case carries may: that a
 *  paper outside it does is told by no case. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
function isDayUnshown(making: Making, { when, attestations }: Event): boolean {
  const { time } = making.state.given;
  const carried = attestations.filter(({ by, governs }) => {
    if (governs || !("datedFact" in by)) return governs;
    const passage = datedFactOf(time, making.ctx, by.datedFact)?.passage;
    const one = passage === undefined ? null : making.stated(passage.document);
    return passage !== undefined && one !== null && standsCarried(making, one, passage.extent as Extent);
  });
  return isDayUnfound(time, making.ctx, { when, attestations: carried });
}
/** An event by its kind, its day and the bodies it concerns, and never by a person, as the timeline tells one, and
 *  whether it was canceled or put off; `null` for one whose standing isn't known. As the project's own papers have it
 *  where they tell what the leg rests on (`ofProject`). A day that nothing in the case gives (`isDayUnshown`) isn't known. */
// canon:8ghvb1 — Undetermined is a first-class answer
function eventSaid(
  making: Making,
  id: string,
  at: At,
  ofProject: boolean,
): { readonly words: string; readonly isUnheld: boolean } | null {
  const { state, project, ctx } = making;
  const [mine, own] = [ctx, ownSightOfRules(state, project)].map((sight) =>
    eventListed(state.given.time, sight, id as Id<string>),
  );
  // What went is told to the owner as their own sight has it, and is no part of the case.
  legLeft(making, at, mine?.removed);
  const event = (ofProject ? own : mine) ?? null;
  if (event === null || event.status === null) return null;
  const when = isDayUnshown(making, event) ? null : dateGiven(event);
  const on = when === null ? null : daySaid(making, when);
  const day = on === null ? UNDATED : ` of ${on}`;
  const bodies = event.concerns.flatMap((one) => {
    const read = entityOf(making.state.given.entities, making.ctx, making.readAs(one));
    return read.ok && BODIES.has(read.value.kind) ? [read.value.label] : [];
  });
  const concerning = bodies.length === 0 ? "" : `, concerning ${bodies.join(", ")}`;
  const kind = EVENTS[event.kind];
  const stands = event.putOff ? PUT_OFF : EVENT_STANDS[event.status];
  return {
    words: `${kind.charAt(0).toLowerCase()}${kind.slice(1)}${day}${concerning}${stands}`,
    isUnheld: event.putOff || event.status === "canceled" || event.status === "postponed",
  };
}

// ---- what is derived, and may be so no more ----

export const citedAgain = (making: Making, { question, leg }: At): void =>
  making.want({ want: "cited_again", finding: question as never, leg });
/** What a case states of a cited duty: whether its law or order had ended, what set it running, and the day it was due. */
type DutyStated = { readonly ended: boolean } & Pick<Parameters<typeof dutyApart>[2], "by" | "due">;
/** No change is recorded after it. */
const LAST_DAY = "9999-12-31";
/** Keeps how a thing that the record derives stood, by which it is known later to stand so. */
function derivedPinned(
  making: Making,
  target: Of<"derived_connection" | "occurrence">,
  { question, leg }: At,
  { ended, by, due }: DutyStated = { ended: false, by: null, due: null },
): void {
  const { state, project, rests } = making;
  const mark = derivedMark(state, project, { target, ended, by });
  const apart = target.kind === "occurrence" ? dutyApart(state, project, { ...target, by, due }, dayOf(making)) : null;
  const isBeyond = target.kind !== "occurrence" && connectionOf(state, project, target).of !== "project";
  rests.derived.push({ question, leg, target, ended, mark, by, apart, ...(isBeyond && { beyond: true }) });
}
/** A mark over all that a case states of a connection or an occurrence that can be told at once: another once it is
 *  derived no more, rests on other documents, or its duty or its event reads otherwise, all by what is open to all the
 *  project where that has them, or, by that, the day of the event that set a duty running (`by`), the day it was due, as by a
 *  line between offices that tells by whose closed days it is counted, or, of one said to have ended (`ended`), its last;
 *  `null` where that can't be told. It is made under the
 *  project's secret: days are few, and could be tried against a plain digest. What went of it with a letter's old file is
 *  no part of it: that is one call's. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function derivedMark(
  state: State,
  project: Id<string>,
  { target, ended, by }: Pick<Pins["derived"][number], "target" | "ended" | "by">,
): Sha256Hex | null {
  const { given } = state;
  const [whole, own] = [given.whole(), ownSightOfRules(state, project)];
  const today = instantAt(given.clock.now(), "second").slice(0, 10);
  const marked = (value: unknown) => state.under(project, `derived ${canonicalJson(asJson(value))}`);
  const dutyStands = (id: string) => {
    const read = obligationOf(given.obligations, whole, id, today);
    return read.ok ? [read.value.version, read.value.withdrawn] : null;
  };
  // Only where it is so, so that no other mark made before differs.
  const dayUnfound = (event: Event) => (isDayUnfound(given.time, whole, event) ? ["day not found"] : []);
  if (target.kind === "occurrence") {
    const { obligation } = target;
    const over = ended ? dutyEnded(given.obligations, own, obligation, today) : null;
    const set = by?.event == null ? null : eventListed(given.time, own, by.event as Id<string>);
    const held = obligationOf(given.obligations, own, obligation, today);
    const due = by === null || ended || !held.ok ? null : dueTo(state, own, held.value.fields, by);
    // The form before says nothing of an event nor of a day it was due.
    const its = by === null ? [] : [set && [set.status, set.putOff, set.when, ...dayUnfound(set)], due];
    // Of what an office may not do the case says whom that event concerns, too.
    const isForbidden = held.ok && held.value.fields.modality === "prohibition";
    const concerned = set !== null && isForbidden ? [set.concerns] : [];
    // Only where it is so, as above. What is discharged for its law or its event says so itself, and no change names an
    // exception. By the last change that is known at all, so that no day that passes makes it another.
    const known = stateKnownOn(
      given.obligations,
      own,
      obligation as ObligationId,
      target.occurrence as OccurrenceKey,
      LAST_DAY,
    );
    const spared = known.ok && known.value?.state === "discharged" ? known.value.derivation : null;
    const force = spared !== null && "answer" in spared.sourceInForce ? spared.sourceInForce.answer.answer : null;
    const isOfSource = spared?.sourceEnded !== undefined || force === "not_in_force" || force === "overridden";
    const isOfEvent = spared?.heldAgainst?.lies === "outside" || set?.status === "canceled";
    const isExcused = spared !== null && !isOfSource && !isOfEvent;
    return marked([dutyStands(obligation), over, ...its, ...concerned, ...(isExcused ? ["excused"] : [])]);
  }
  const { read } = connectionOf(state, project, target);
  if (!read.ok) return read.code === "connection_underived" ? marked(null) : null;
  if (read.value.is === "named_alike") {
    const { removed: _, ...stands } = read.value;
    return marked(stands);
  }
  const event = eventListed(given.time, read.value.ofProject ? own : whole, read.value.event);
  const { kind, status, putOff, when, concerns } = event ?? {};
  const unfound = event === null ? [] : dayUnfound(event);
  return marked([read.value, dutyStands(read.value.obligation), [kind, status, putOff, when, concerns, ...unfound]]);
}
/** A connection as the project's own papers have it, or else as the whole record does: then it rests on a paper of the
 *  case that not all the project may see. */
function connectionOf(state: State, project: Id<string>, target: Of<"derived_connection">) {
  const { evidencing, whole } = state.given;
  const mine = connectionBehind(evidencing, ownSightOfRules(state, project), project, target);
  if (mine.ok) return { of: "project", read: mine } as const;
  return { of: "record", read: connectionBehind(evidencing, whole(), project, target) } as const;
}
/** Whether all who read a case may be told that a derived thing of it moved. What the project's own papers don't have is
 *  marked by the whole record, so that a further paper may have moved it which neither the case carries nor all the
 *  project may see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function derivedMoveTold(
  state: State,
  { pins, draft: { project } }: { readonly pins: Pins; readonly draft: { readonly project: Id<string> } },
  { target, beyond }: Pick<Pins["derived"][number], "target" | "beyond">,
): boolean {
  if (target.kind === "occurrence") return true;
  const { of, read } = connectionOf(state, project, target);
  if (of === "project") return true;
  // Of one that is none any more, nobody knows by what, where the project never had it by itself.
  if (!read.ok) return beyond !== true;
  const own = ownSightOfRules(state, project);
  const carried = new Set<string>(pins.materials.map(({ material }) => material));
  return read.value.documents.every((one) => carried.has(one) || seesMaterial(state, own, one));
}
/** What a case calls a document in a sentence: its title, where the case may say that; else the address its site served it from; else, as of one
 *  that somebody gave, the fingerprint it is stated by. */
export async function titleOf(making: Making, document: Id<string>): Promise<string | null> {
  const one = making.stated(document);
  const read = await call(making.state.given.ops, making.ctx, heldDocument, { document });
  if (one === null || !read.ok) return null;
  const { address } = one.source.called;
  const at = address !== null ? originTold(making, one, address) : null;
  return nameTold(making, one) ?? at ?? one.stated;
}
