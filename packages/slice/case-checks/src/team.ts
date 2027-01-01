// The parts of a case that say who publishes it and how they stand to it: the team and its address, its stakes, the
// project's bar, the declared bias in force, the persons named, and the edition before.
import { heldDocument } from "@civicsmith/intake-review";
import { canonicalJson, type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { type LensStatement as InForce, lensFor } from "@civicsmith/slice-bias";
import { type BiasManifest, type CaseDocument, lensFingerprint, type Stakes } from "@civicsmith/slice-case-document";
import type { DraftPerson } from "@civicsmith/slice-case-drafts";
import { barOf } from "@civicsmith/slice-project-stances";
import { teamIdentityOf } from "@civicsmith/slice-public-read";
import { nextEdition, whereStands } from "@civicsmith/slice-publication";
import { isCalledOpenly, privateSite } from "@civicsmith/slice-renditions";
import { entityOf } from "@civicsmith/substrate-entities";
import { addressOf } from "./legs.ts";
import type { Making } from "./making.ts";
import { addressFree } from "./person-facts.ts";
import type { State } from "./state.ts";
import { personTold } from "./told-as.ts";
import { asJson } from "./values.ts";

/** The team's slug and its public page, the case's point of contact; wanted while the copy's own address isn't known. */
// canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
export function teamStated(making: Making): CaseDocument["team"] | null {
  const slug = making.state.given.team();
  const address = addressOf(making, { at: "team" });
  if (address === null) {
    making.want({ want: "team_address" });
    making.undrawn.add("team");
    return null;
  }
  return slug === null ? making.unread("team") : { slug, address };
}

/** The team's own stake, and its stake in this matter beyond that. */
export function stakesStated(making: Making): Stakes | null {
  const declared = making.state.given.stake(making.project);
  if (declared === null) return null;
  const { stake: team } = teamIdentityOf(making.state.given.publicRead);
  return {
    team: team === null ? null : { says: team.says, since: making.moment(team.since) },
    matter:
      declared.stake === null || declared.since === null
        ? null
        : { says: declared.stake, since: making.moment(declared.since) },
  };
}

/** How the stakes stand as their owners hold them, by which a held case is known to state them still; `null` where they
 *  can't be read. */
export function stakesMark({ given }: State, project: Id<string>): Sha256Hex | null {
  const declared = given.stake(project);
  if (declared === null) return null;
  return sha256(canonicalJson(asJson([teamIdentityOf(given.publicRead).stake, declared])));
}

// canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
export function barStated(making: Making): { readonly bar: CaseDocument["bar"] } | null {
  const read = barOf(making.state.given.stances, making.ctx, making.project);
  if (!read.ok) return null;
  if (read.value === null) return { bar: null };
  const { bar, at, why } = read.value;
  // Words that were expunged are none, and are not said to have been.
  return { bar: { ...bar, declaredAt: making.moment(at), reason: why.words ?? "" } };
}

/** The edition before this one, as it was published; `null` for a first edition. */
export function previousStated(making: Making): { readonly previous: CaseDocument["previous"] } {
  const { stands } = making.asked.draft;
  const { as } = making.asked;
  const previous =
    stands.as === "new_case" || as === null ? null : nextEdition(making.state.given.publication, stands.case).previous;
  if (previous !== null && stands.as !== "new_case")
    making.rests.editions.push({ case: stands.case, edition: previous.edition });
  return { previous };
}

/** The bias manifest: what is in force, each statement whole with its subject by name, and how many of its citations
 *  the public may not be shown. `null` where it can't be told what is in force. */
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
export async function lensStated(making: Making): Promise<BiasManifest | null> {
  const { given } = making.state;
  const lens = lensFor(given.bias, making.ctx, making.project);
  if (lens.inForce === null) return null;
  const inForce = lens.inForce ? lens.sets : [];
  for (const { set } of [...inForce, ...lens.pinsNotInForce]) making.rests.sets.push(set);
  const pinsNotAdopted: BiasManifest["pinsNotAdopted"] = lens.pinsNotInForce.map((pin) => {
    const { set, revision, level, standsAt } = pin;
    return { set, revision, scope: level, state: standsAt as BiasManifest["pinsNotAdopted"][number]["state"] };
  });
  if (!lens.inForce) return { sets: [], statements: [], fingerprint: lensFingerprint([]), pinsNotAdopted };
  const statements: BiasManifest["statements"][number][] = [];
  for (const one of lens.statements) {
    const subject = entityOf(given.entities, making.ctx, one.subject);
    if (!subject.ok) return null;
    const shown = await citationsShown(making, one);
    making.began("lens", one.drafted.text, one.drafted.justification);
    making.places.set(JSON.stringify(["lens", { set: one.set, statement: one.id }]), { to: "lens", statement: one.id });
    statements.push({
      id: one.id,
      kind: one.kind,
      subject: making.calls(subject.value),
      text: one.text,
      justification: one.justification,
      citations: shown,
      withheld: one.citations.length - shown.length,
    });
  }
  return {
    sets: lens.sets.map(({ set, revision, level }) => ({ set, revision, scope: level })),
    statements,
    fingerprint: lensFingerprint(statements),
    pinsNotAdopted,
  };
}
/** Of what a statement cites, what a reader may be shown, each document once for each citation: by its fingerprint one
 *  that this case states, or that an edition of ours carries; by its address one that its own site serves to anyone. Of
 *  the rest it is said how many, and never which. */
// canon:6n229v — The printed evidence cites only public material and counts what is withheld
async function citationsShown(making: Making, one: InForce): Promise<readonly string[]> {
  const shown: string[] = [];
  for (const { document } of one.citations) {
    const as = await publicly(making, document);
    if (as !== null) shown.push(as);
  }
  return shown;
}
async function publicly(making: Making, document: Id<string>): Promise<string | null> {
  const { given } = making.state;
  const stated = making.stated(document);
  if (stated !== null) return stated.stated;
  const carried = whereStands(given.publication, document, null, 200).items.find(
    (place) => "at" in place && place.file !== null,
  );
  if (carried !== undefined) return carried.material;
  const read = await call(given.ops, making.ctx, heldDocument, { document });
  if (!read.ok || read.value.capture === null || read.value.limitedTo !== null || read.value.addressCut) return null;
  // One that anybody gave, whatever else brought it, is not shown to be public.
  const receipts = receiptsOf(given.provenance, making.ctx, read.value.capture).filter(
    (receipt) => receipt.document === document,
  );
  const isServed = receipts.some(({ fetched }) => fetched) && receipts.every(({ source }) => source === null);
  // A private link opens it to whoever is given the link alone, and the case doesn't show it.
  const { address } = read.value;
  if (!isServed || address === null || privateSite(address) !== null) return null;
  // Nor is one in which a street address or the like stands, where it wasn't public there, as with a page that somebody signed in to.
  const isOpen = isCalledOpenly(given.renditions, document, address) || addressFree(making, address) === address;
  return isOpen ? address : null;
}

/** How a person that a draft names stands there, with how they are told of, their basis and cites, by which a change of either is known. */
export const personStood = ({
  name,
  told,
  basis,
  beside,
  cites,
}: Pick<DraftPerson, "name" | "told" | "basis" | "beside" | "cites">): Sha256Hex => {
  const chosen = { ...(told.is === "by_name" ? {} : { told }), ...(beside === null ? {} : { beside }) };
  return sha256(canonicalJson(asJson({ name, basis, cites, ...chosen })));
};

/** The persons the draft names, each with its recorded basis and what bears it out. One that cites nothing in the case
 *  is judged by the check, which finds it without a basis. */
// canon:da63c0 — Publication names a person outside any official, professional or public role only where their documented act, tie or interest bears on a finding
export function peopleStated(making: Making): CaseDocument["people"] {
  return (making.asked.draft.parts.people.words ?? []).map((person) => {
    const { key, basis, beside, cites } = person;
    making.rests.people.push({ key, stood: personStood(person) });
    return {
      ...personTold(person),
      basis,
      ...(beside === null ? {} : { beside }),
      cites: cites.flatMap((cite) => ("to" in cite ? (making.cite(cite) ?? []) : [])),
    };
  });
}
