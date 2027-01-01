// What of a private person a case may tell in its own words: a home, telephone or e-mail address, found by its form;
// and their race, ethnicity, sex, age or the like, which no program reads in a sentence. So it is found where a
// calculation goes by such a fact, and where somebody is named in a case that gives one, and an owner says of the rest.

import { contactsInName, type View } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PersonFactFound } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument, Cite } from "@civicsmith/slice-case-document";
import type { DraftFact } from "@civicsmith/slice-case-drafts";
import { addressKept, isCalledOpenly } from "@civicsmith/slice-renditions";
import { contactsOutside } from "@civicsmith/slice-review-copies";
import { isOccurrenceKey } from "@civicsmith/substrate-obligation-forms";
import type { Found } from "./checks.ts";
import { type Making, type Stated, thingKey } from "./making.ts";
import { accountsOf, type Observed } from "./observed.ts";
import { calculationIn } from "./once.ts";
import { saidBy } from "./own-matter.ts";
import { factReader, headingsBeneath } from "./people-list.ts";
import { itsWords } from "./persons.ts";
import { addressGiven, withoutLink } from "./quoted.ts";
import { standingOf } from "./standing.ts";
import type { State } from "./state.ts";
import { textsOf } from "./texts.ts";
import { calledIn } from "./told-as.ts";
import { asJson } from "./values.ts";

/** Which facts about people the draft calls material, as the case states them, each with the findings and the
 *  calculations it names there: one that the case doesn't have is left out. */
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
export const personFactsStated = (making: Making): NonNullable<CaseDocument["personFacts"]> =>
  (making.asked.draft.parts.person_facts.words ?? []).map((one) => {
    making.rests.people.push(factStood(one));
    const { fact, why, cites } = one;
    return { fact, why, cites: cites.flatMap((cite) => ("to" in cite ? (making.cite(cite) ?? []) : [])) };
  });
/** How a fact stands in the draft, kept after the persons it names: one that a member takes back, or says otherwise,
 *  bears out no case that states it. */
export const factStood = ({ key, fact, why, cites }: DraftFact) => ({
  key: `fact ${key}`,
  stood: sha256(canonicalJson(asJson({ fact, why, cites }))),
});

/** Where a member words a calculation, or a column of it is named. */
const WORDED: ReadonlySet<string> = new Set(["question", "terms", "methodNote", "disclosed"]);
/** What no reader takes for words, though its digits may run as those of a telephone number do: a digest, an id, a
 *  finding's key (`findingKey`) or a duty's as it fell due anywhere, and a calculation's figure. One with a plus before it
 *  is written as a number with its country's code. */
const isCode = (text: string, path: readonly string[]): boolean =>
  /^(?:[\da-f]{64}|[A-Z]{2,}-\d{4}-[a-z\d]{16}|[a-z]{2,}-\d{4}-[a-z\d]{16}|q-[\da-f]{24})$/.test(text) ||
  isOccurrenceKey(text) ||
  (path[0] === "calculations" &&
    !WORDED.has(path[1] ?? "") &&
    path.at(-1) !== "name" &&
    /^-?\d+(?:\.\d+)?$/.test(text));

/** Every telephone number, street address and e-mail address that stands in the case's own words, but those that a member said are an
 *  office's or a place's. A document's words, quoted or as its title, are its own. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function contactsTold(view: View, document: CaseDocument, offices: readonly string[]): readonly Found[] {
  const contactsIn = contactsOutside(view, offices);
  return textsOf(document)
    .filter(({ text, path }) => itsWords(path) && !isCode(text, path))
    .flatMap(({ text, at }) => contactsIn(text).map((name) => ({ ...at, name })));
}
/** The name of a document that wasn't itself public, or `null` where such a number or address stands in it, as it may in that
 *  of a file in an archive: no look covers anything in a name. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function nameFree(view: View, name: string, offices: readonly string[]): string | null {
  return contactsInName(view, name, contactsOutside(view, offices, "name")).length > 0 ? null : name;
}
const freeIn = ({ state, asked }: Making, name: string): string | null =>
  nameFree(state.given.jurisdiction().view, name, asked.draft.parts.offices.words ?? []);
const isOpenly = ({ state }: Making, { material }: Stated, called: string): boolean =>
  isCalledOpenly(state.given.renditions, material as Id<string>, called);
/** What the case may call a document, by the name of its file as the arrival told of has it, `null` for none. That the
 *  document was public says nothing of a name that somebody gave its file. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function nameTold(making: Making, one: Stated): string | null {
  const { name } = one.source.called;
  return name === null || isOpenly(making, one, name) ? name : freeIn(making, name);
}
/** The name of a file within an archive that wasn't public, or what stands in its place. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const insideTold = (making: Making, name: string): string =>
  freeIn(making, name) ??
  "a file whose name isn't given here, since a street address, a telephone number or an email address stands in it";
/** An address as the case may give it, of which nothing says that it is open to anybody: without what such a number or
 *  address stands in. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function addressFree(making: Making, address: string): string {
  const given = withoutLink(address);
  return given !== address ? given : contactCut(making, address);
}
const contactCut = (making: Making, address: string): string =>
  freeIn(making, address) !== null ? address : addressKept(address, (text) => freeIn(making, text) === null);
/** Whether a document was public at an address, or a member says that anybody can get it there. */
function isOpenAt(making: Making, one: Stated, address: string): boolean {
  const { publicBy } = one.covers;
  const isSaid =
    publicBy !== null && "where" in publicBy && "address" in publicBy.where && publicBy.where.address === address;
  return isSaid || isOpenly(making, one, address);
}
/** The same of the address of a document: whole where it was public there, or a member says that anybody can get it there. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function originTold(making: Making, one: Stated, address: string): string {
  const given = addressGiven(one, address);
  // `addressGiven` has judged a private link, which stays where the case shows the document whole.
  return given !== address || isOpenAt(making, one, address) ? given : contactCut(making, address);
}
/** The same of its copy in a public archive, whose address holds the one it was taken of: whole where the document's own
 *  may be; of one cut from an archive file, which has none, where the record shows that it was public. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function archiveTold(making: Making, one: Stated, copy: string): string {
  const { publicBy } = one.covers;
  const { address } = one.source.called;
  const isOpen = address === null ? publicBy !== null && !("where" in publicBy) : isOpenAt(making, one, address);
  return isOpen ? copy : contactCut(making, copy);
}
/** Those that stand in what members observed, which the case carries whole and in their words: no look covers anything in it. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function contactsObserved(
  state: State,
  ctx: CallContext,
  observed: readonly Observed[],
  offices: readonly string[],
): readonly Found[] {
  const contactsIn = contactsOutside(state.given.jurisdiction().view, offices);
  return accountsOf(state, ctx, observed).flatMap(({ stated, words }): readonly Found[] =>
    words === null
      ? [{ material: stated, isUnmade: true }]
      : contactsIn(words).map((name) => ({ material: stated, name })),
  );
}

/** The columns by which a calculation goes, or one that it takes in, whose headings read as a fact about a person. Of a
 *  workbook nobody can tell by which it goes, so any of its tables' count. */
function factsIn(making: Making, one: CaseDocument["calculations"][number]): readonly string[] {
  const held = calculationIn(making.state, { of: making.ctx }, one.calculation);
  const isFact = factReader(making);
  if (isFact === null || !held.ok) return [];
  const headings = held.value.inputs.flatMap((one) => ("table" in one ? one.table.fields : []));
  const goesBy = new Set(one.recipe === null ? [] : textsIn(one.recipe));
  const names = headings.map(({ name }) => String(name)).filter((name) => one.recipe === null || goesBy.has(name));
  return [...new Set([...names, ...headingsBeneath(making, one.calculation)])].filter(isFact);
}
const textsIn = (value: unknown): readonly string[] =>
  typeof value === "string"
    ? [value]
    : typeof value === "object" && value !== null
      ? Object.values(value).flatMap(textsIn)
      : [];

/** What of a case may give such a fact, as far as a program finds it. */
function foundIn(making: Making, { calculations, people, personFacts = [] }: CaseDocument): readonly PersonFactFound[] {
  const isSaid = (id: Id<"CALC">): boolean =>
    personFacts.some(({ cites }) => cites.some((one: Cite) => one.to === "calculation" && one.calculation === id));
  return [
    ...calculations.flatMap((one): PersonFactFound[] => {
      const headings = isSaid(one.calculation) ? [] : factsIn(making, one);
      return headings.length === 0 ? [] : [{ calculation: one.calculation, headings }];
    }),
    ...(personFacts.length === 0 ? [] : people).flatMap((one): PersonFactFound[] =>
      one.basis === "position" || one.beside !== undefined ? [] : [{ name: calledIn(one) }],
    ),
  ];
}

/** Wants an owner's word on what was found, until one gives it of that and of the case's own words as they stand. Where
 *  nothing is found nobody is asked. */
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
// canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
export function personFactsSaid(making: Making, document: CaseDocument): void {
  const { state, project, asked } = making;
  const found = foundIn(making, document);
  if (found.length === 0) return;
  // In an order of their own: a case read again has its fields in another.
  const words = textsOf(saidBy(document) as CaseDocument).filter(({ path }) => itsWords(path));
  const how = state.how(project, "person_facts", { found, words: words.map(({ text }) => text).sort() });
  const of = { kind: "person_facts", thing: "", finding: "" } as const;
  making.acknowledgeable.set(thingKey(of), { ...how, asked: true });
  const standing = standingOf(state, project, asked.draft.draft, of, how);
  if (standing.is === "stands") making.rests.acknowledged.push(standing.of.act);
  else making.want({ want: "person_facts_said", found, shown: how.shown });
}
