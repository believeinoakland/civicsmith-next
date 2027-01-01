// What people declares: its package and id kinds, its closed lists, and its ops with the parsers their arguments enter by
// from outside. A parser checks only each argument's type; what each holds is judged by the op.
import {
  declareIdKind,
  type IdKind,
  type JsonValue,
  type Outcome,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Weight } from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { MODEL_USES } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-people");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// A claim and a person fact are seen through their documents, so their ids are opaque too: a counter would tell how
// many rest on documents a caller may not see.
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const IDENTITY_CLAIM_ID: IdKind<"IDC"> = must(
  declareIdKind("IDC", "opaque", null, false),
  "the identity claim id kind",
);
export const PERSON_FACT_ID: IdKind<"PFA"> = must(
  declareIdKind("PFA", "opaque", null, false),
  "the person fact id kind",
);

/** The kind of the ids by which people's own rows are told apart where nothing they say may be: what is kept of
 *  something removed, and a source's link to a person. */
export const ROW_ID: IdKind<"PRK"> = must(declareIdKind("PRK", "opaque", null, false), "the row id kind");

/** The record types people answers to a search as. */
export const IDENTITY_CLAIM_TYPE = must(parseObjectTypeName("identity_claim"), "the claim's record type");
export const PERSON_FACT_TYPE = must(parseObjectTypeName("person_fact"), "the person fact's record type");

// canon:3yeakw — The registry of people is team-wide
export const PEOPLE_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([IDENTITY_CLAIM_ID, PERSON_FACT_ID, ROW_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-notice"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-contracts"),
    named("@civicsmith/substrate-organisations"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- closed lists ----

// canon:dk21v7 — Identity claims link records and never merge them
export const CLAIM_KINDS: readonly C.ClaimKind[] = Object.freeze(["same_as", "not_same_as", "unsure"]);

// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
export const PERSON_FACT_KINDS: readonly C.PersonFactKind[] = Object.freeze([
  "name",
  "birth",
  "death",
  "locality",
  "contact",
]);

// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
// canon:gmza1f — Each fact about a person travels to another team with its citation
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const PEOPLE_EXPORT_CLASSES: typeof C.PEOPLE_EXPORT_CLASSES = Object.freeze({
  identity_claim: "exported",
  person_fact: "exported",
  contact: "never",
  source_link: "leaves_locked",
  source_link_removed: "leaves_locked",
  source_link_read: "leaves_locked",
  person_removed: "administrators_only",
  contact_removed: "never",
});

/** Whether a value is one of a closed list. */
export const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

// ---- parsers ----

/** How one argument is typed: text, a list of texts, text or `null`, a number, or anything (an absent nullable or `any`
 *  argument reads `null`). */
type FieldType = "text" | "texts" | "text?" | "number" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "texts":
      return Array.isArray(value) && value.every((item) => typeof item === "string");
    case "text?":
      return value === null || typeof value === "string";
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, "arguments_malformed"> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const optional = type.endsWith("?") || type === "any";
      const given = input[key] === undefined && optional ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act that another act of this package takes back. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act that only notes what was read. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };
/** Declares an authored op, admitted in a member's own session. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight = REASONED,
  asksPassword?: boolean,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "authored",
      weight,
      asksPassword,
      parse,
    }),
    `the op ${name}`,
  );
}

/** Declares a look, which members in their session and the assistant reach, or only members where nothing is told a model
 *  of it. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  isMembersAlone = false,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: isMembersAlone ? ["interface"] : ["interface", "assistant"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      ...(!isMembersAlone && { model: MODEL_USES[name] }),
    }),
    `the op ${name}`,
  );
}

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored"> ? A : never;

// ---- identity ----

export const parseClaimIdentity = parser<Args<typeof C.claimIdentity>>({
  a: "text",
  b: "text",
  kind: "text",
  basis: "any",
  grade: "text",
  note: "text",
});
export const claimIdentity: typeof C.claimIdentity = authoredOp("claim_identity", parseClaimIdentity);

export const parseWithdrawClaim = parser<Args<typeof C.withdrawIdentityClaim>>({ claim: "text", reason: "text" });
export const withdrawIdentityClaim: typeof C.withdrawIdentityClaim = authoredOp(
  "withdraw_identity_claim",
  parseWithdrawClaim,
);

export const parsePersonArgs = parser<Args<typeof C.identityOf>>({ person: "text" });
export const identityOf: typeof C.identityOf = lookOp("identity_of", parsePersonArgs);

export const claimsOfPerson: typeof C.claimsOfPerson = lookOp("claims_of_person", parsePersonArgs, true);

export const parseCandidates = parser<Args<typeof C.samePersonCandidates>>({ person: "text", limit: "number" });
export const samePersonCandidates: typeof C.samePersonCandidates = lookOp("same_person_candidates", parseCandidates);

// ---- person facts ----

export const parsePersonFact = parser<Args<typeof C.recordPersonFact>>({
  person: "text",
  kind: "text",
  value: "text",
  valid: "any",
  cites: "any",
});
export const recordPersonFact: typeof C.recordPersonFact = authoredOp(
  "record_person_fact",
  parsePersonFact,
  REVERSIBLE,
);

export const parseWithdrawFact = parser<Args<typeof C.withdrawPersonFact>>({ fact: "text", reason: "text" });
export const withdrawPersonFact: typeof C.withdrawPersonFact = authoredOp("withdraw_person_fact", parseWithdrawFact);

export const personFactsOf: typeof C.personFactsOf = lookOp("person_facts_of", parsePersonArgs);

export const personFactsRemoved: typeof C.personFactsRemoved = lookOp("person_facts_removed", parsePersonArgs);

export const parsePersonAt = parser<Args<typeof C.personAt>>({ person: "text", at: "any" });
export const personAt: typeof C.personAt = lookOp("person_at", parsePersonAt);

// ---- the source link ----

export const parseLinkSource = parser<Args<typeof C.linkSourceToPerson>>({
  source: "text",
  person: "text",
  evidence: "text",
  sight: "texts",
});
export const linkSourceToPerson: typeof C.linkSourceToPerson = authoredOp("link_source_to_person", parseLinkSource);

export const parseSourceLinksOf = parser<Args<typeof C.sourceLinksOf>>({ source: "text?", person: "text?" });
export const sourceLinksOf: typeof C.sourceLinksOf = lookOp("source_links_of", parseSourceLinksOf);

/** It adds a line to the log of the link's readings, and changes nothing else. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export const parseReadSourceLink = parser<Args<typeof C.readSourceLink>>({ link: "text" });
export const readSourceLink: typeof C.readSourceLink = authoredOp("read_source_link", parseReadSourceLink, OBSERVATION);

// ---- expunging ----

export const parseExpunge = parser<Args<typeof C.expungeOfPerson>>({ item: "any", ground: "any" });
/** What is expunged never comes back, so it publishes that. */
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const expungeOfPerson: typeof C.expungeOfPerson = authoredOp(
  "expunge_people_item",
  parseExpunge,
  { rung: "terminal", neverUndone: true, effectOutside: false },
  true,
);

export const parseRemovedOfPerson = parser<Args<typeof C.removedOfPerson>>({
  person: "text",
  after: "text?",
  limit: "number",
});
export const removedOfPerson: typeof C.removedOfPerson = lookOp("removed_of_person", parseRemovedOfPerson);
