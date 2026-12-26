// The parts of a case that say who publishes it and how they stand to it: the team and its address, its stakes, the
// project's bar, the declared bias in force, the persons named, and the edition before.
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import { type LensStatement as InForce, lensFor } from "@civicsmith/slice-bias";
import { type BiasManifest, type CaseDocument, lensFingerprint, type Stakes } from "@civicsmith/slice-case-document";
import { barOf } from "@civicsmith/slice-project-stances";
import { teamIdentityOf } from "@civicsmith/slice-public-read";
import { nextEdition } from "@civicsmith/slice-publication";
import { entityOf } from "@civicsmith/substrate-entities";
import { addressOf } from "./legs.ts";
import type { Making } from "./making.ts";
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
  const { stake } = making.state.given;
  const declared = stake(making.project);
  const says = teamIdentityOf(making.state.given.publicRead).stake;
  // The team's stake is given with no day (the unit's page, "Owed by others"): one declared can't be stated whole.
  if (says !== null || declared === null) return null;
  return {
    team: null,
    matter:
      declared.stake === null || declared.since === null
        ? null
        : { says: declared.stake, since: making.moment(declared.since) },
  };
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
export function lensStated(making: Making): BiasManifest | null {
  const { given } = making.state;
  const lens = lensFor(given.bias, making.ctx, making.project);
  if (lens.inForce === null) return null;
  const pinsNotAdopted: BiasManifest["pinsNotAdopted"] = lens.pinsNotInForce.map((pin) => {
    const { set, revision, level, standsAt } = pin;
    return { set, revision, scope: level, state: standsAt as BiasManifest["pinsNotAdopted"][number]["state"] };
  });
  if (!lens.inForce) return { sets: [], statements: [], fingerprint: lensFingerprint([]), pinsNotAdopted };
  const statements: BiasManifest["statements"][number][] = [];
  for (const one of lens.statements) {
    const subject = entityOf(given.entities, making.ctx, one.subject);
    if (!subject.ok) return null;
    const shown = citationsShown(making, one);
    making.places.set(JSON.stringify(["lens", { set: one.set, statement: one.id }]), { to: "lens", statement: one.id });
    statements.push({
      id: one.id,
      kind: one.kind,
      subject: subject.value.label,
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
/** Of what a statement cites, what a reader may be shown: the fingerprint of each document the case itself states. Of
 *  the rest it is said how many, and never which. */
const citationsShown = (making: Making, one: InForce): readonly string[] =>
  one.citations.flatMap(({ document }: { readonly document: string }) => making.stated(document)?.stated ?? []);

/** The persons the draft names, each with its recorded basis and what bears it out. One that cites nothing in the case
 *  is judged by the check, which finds it without a basis. */
// canon:da63c0 — Publication names a person outside any official, professional or public role only where their documented act, tie or interest bears on a finding
export function peopleStated(making: Making): CaseDocument["people"] {
  return (making.asked.draft.parts.people.words ?? []).map((person) => {
    const { key, name, basis, cites } = person;
    making.rests.people.push({ key, stood: sha256(canonicalJson(asJson({ name, basis, cites }))) });
    return { name, basis, cites: cites.flatMap((cite) => ("to" in cite ? (making.cite(cite) ?? []) : [])) };
  });
}
