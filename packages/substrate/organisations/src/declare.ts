// What organisations declares: its package and id kinds, its closed lists, its work kinds, and its ops with the parsers
// their arguments enter by from outside. A parser checks only each argument's type; what each holds is judged by the op.
import {
  declareIdKind,
  type IdKind,
  type JsonValue,
  type Outcome,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type ProposeNature,
  type Weight,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  type Proposed,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkKind,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-organisations");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// A line's id is opaque, so a counter tells nothing of the declared ties minted between two lines a caller sees.
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const LINE_ID: IdKind<"LIN"> = must(declareIdKind("LIN", "opaque", null, false), "the line id kind");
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
// Every check is answered to every caller (`interestChecks`), so a counter tells nothing hidden.
export const CHECK_ID: IdKind<"CHK"> = must(declareIdKind("CHK", "sequential", null, false), "the check id kind");

/** The record types organisations answers to a search as. */
export const LINE_TYPE = must(parseObjectTypeName("line"), "the line's record type");
export const IDENTITY_CLAIM_TYPE = must(parseObjectTypeName("identity_claim"), "the claim's record type");
export const PERSON_FACT_TYPE = must(parseObjectTypeName("person_fact"), "the person fact's record type");

// canon:3yeakw — The registry of people is team-wide
export const ORGANISATIONS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([LINE_ID, IDENTITY_CLAIM_ID, PERSON_FACT_ID, CHECK_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-work"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-money"),
    named("@civicsmith/substrate-contracts"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- closed lists ----

/** The structure family. */
export const STRUCTURE_KINDS: readonly C.LineKind[] = Object.freeze([
  "part_of",
  "post_in",
  "holds",
  "reports_to",
  "oversees",
  "appoints",
  "seat_on",
  "funds",
  "contracts_with",
  "acts_for",
  "responsible_for",
  "custodian_of",
  "successor_of",
]);
/** A person's family. */
export const PERSON_KINDS: readonly C.LineKind[] = Object.freeze([
  "belongs_to",
  "educated_at",
  "credentialed_by",
  "owns_interest_in",
  "related_to",
  "associate_of",
]);
/** The links between proceedings. */
export const PROCEEDING_LINKS: readonly C.LineKind[] = Object.freeze([
  "appeal_of",
  "consolidated_with",
  "remanded_to",
  "arises_from",
]);

// canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
// canon:yhtfd2 — New line families are added to the closed list rather than retrofitted
export const LINE_KINDS: readonly C.LineKind[] = Object.freeze([
  ...STRUCTURE_KINDS,
  ...PERSON_KINDS,
  "party_to",
  ...PROCEEDING_LINKS,
]);

/** The kinds a member declares a tie of: a person's family, `acts_for` (which the canon names in both families), and
 *  `holds` for an employer. */
// canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
export const TIE_KINDS: readonly C.LineKind[] = Object.freeze([...PERSON_KINDS, "acts_for", "holds"]);

// canon:myvnev — "Holds" carries a capacity from a closed list
export const CAPACITIES: readonly C.Capacity[] = Object.freeze([
  "employee",
  "elected",
  "appointed",
  "acting",
  "interim",
  "ex_officio",
  "board_member",
  "officer_or_director",
  "partner",
  "military_service",
  "volunteer",
  "contractor",
  "other",
]);

/** The roles a contracting party takes: the Open Contracting Data Standard's party-role codelist, so a source system's
 *  row in that standard is taken as written. */
const CONTRACTING_ROLES = Object.freeze([
  "buyer",
  "procuringEntity",
  "supplier",
  "tenderer",
  "funder",
  "enquirer",
  "payer",
  "payee",
  "reviewBody",
  "interestedParty",
]);

/** The roles a party takes in a proceeding, a `party_to` line's role. */
const PARTY_ROLES = Object.freeze([
  "plaintiff",
  "defendant",
  "petitioner",
  "respondent",
  "appellant",
  "appellee",
  "cross_complainant",
  "cross_defendant",
  "intervenor",
  "real_party_in_interest",
  "amicus",
  "applicant",
  "protestant",
  "complainant",
  "interested_party",
  "other",
]);

// canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
export const LINE_ROLES: Readonly<Partial<Record<C.LineKind, readonly string[]>>> = Object.freeze({
  reports_to: Object.freeze(["administrative", "functional", "budgetary"]),
  contracts_with: CONTRACTING_ROLES,
  acts_for: Object.freeze(["lobbyist", "agent", "counsel"]),
  party_to: PARTY_ROLES,
});

// canon:kk7x03 — Every organization carries a sector from a closed list
export const SECTORS: readonly C.Sector[] = Object.freeze([
  "government",
  "company",
  "nonprofit",
  "association",
  "political",
  "religious",
  "education",
  "other",
]);

// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
export const ATTRIBUTIONS: readonly C.Attribution[] = Object.freeze(["team", "project", "cover", "name"]);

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

/** The entity kinds that are organisations. */
// canon:prmc39 — Organization
export const ORGANISATION_KINDS: readonly string[] = Object.freeze(["institution", "body", "movement"]);

// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
// canon:gmza1f — Each fact about a person travels to another team with its citation
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const EXPORT_CLASSES: typeof C.EXPORT_CLASSES = Object.freeze({
  line: "exported",
  identity_claim: "exported",
  person_fact: "exported",
  contact: "never",
  member_tie: "never",
  tie_disclosure: "never",
  tie_noticed: "never",
  source_link: "never",
  interest_check: "administrators_only",
  check_result: "administrators_only",
});

/** Whether a value is one of a closed list. */
export const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

// ---- parsers ----

/** How one argument is typed: text, a list of texts, either of those or `null`, a number, a boolean, a list of
 *  anything, or anything (an absent nullable or `unknown` argument reads `null`). */
type FieldType = "text" | "texts" | "text?" | "texts?" | "number" | "boolean" | "list" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "texts":
      return Array.isArray(value) && value.every((item) => typeof item === "string");
    case "text?":
      return value === null || typeof value === "string";
    case "texts?":
      return value === null || (Array.isArray(value) && value.every((item) => typeof item === "string"));
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "boolean":
      return typeof value === "boolean";
    case "list":
      return Array.isArray(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
export function parser<A>(
  fields: Readonly<Record<string, FieldType>>,
): (input: unknown) => Outcome<A, C.ArgumentsMalformed> {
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

/** The keys an amount travels under, which no line holds. */
const AMOUNT_KEY = /amount|currency|total|^sum$/i;

/** Whether a value from outside carries an amount under any key, at any depth. */
export function carriesAmount(value: unknown, depth = 0): boolean {
  if (depth > 16) return false;
  if (Array.isArray(value)) return value.some((item) => carriesAmount(item, depth + 1));
  if (!isObject(value)) return false;
  return Object.entries(value).some(([key, item]) => AMOUNT_KEY.test(key) || carriesAmount(item, depth + 1));
}

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act that another act of this package, or the same one again, takes back. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act that records what was observed, and that no act takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };
/** An act by which a decided one lands, and no decision of its own. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const MACHINERY: Weight = { rung: null, ground: "machinery", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to the classes given (a member's own session unless said otherwise). */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight = REASONED,
  classes: readonly CallerClass[] = ["interface"],
  asksPassword?: boolean,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes,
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

const MODEL_USES = modelUses({
  lineKinds: LINE_KINDS,
  structureKinds: STRUCTURE_KINDS,
  capacities: CAPACITIES,
});

/** Declares a look, which members in their session and the assistant reach. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface", "assistant"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      model: MODEL_USES[name],
    }),
    `the op ${name}`,
  );
}

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored" | "propose"> ? A : never;

// ---- acts on lines ----

const parseLineFields = parser<Args<typeof C.recordLine>>({
  kind: "text",
  from: "text",
  to: "text",
  role: "text?",
  capacity: "text?",
  title: "text?",
  valid: "any",
  basis: "any",
});
/** A line's arguments; an amount under any key is refused before anything else, since a line holds none. */
// canon:8wq35e — A line holds no amount; money given is a money fact
export function parseRecordLine(
  input: unknown,
): Outcome<Args<typeof C.recordLine>, C.ArgumentsMalformed | C.AmountRefused> {
  if (carriesAmount(input)) return { ok: false, code: "amount_refused" };
  return parseLineFields(input);
}
export const recordLine: typeof C.recordLine = authoredOp("record_line", parseRecordLine, REVERSIBLE);

export const parseWithdrawLine = parser<Args<typeof C.withdrawLine>>({ line: "text", reason: "text" });
export const withdrawLine: typeof C.withdrawLine = authoredOp("withdraw_line", parseWithdrawLine);

export const parseImportRows = parser<Args<typeof C.importSourceLines>>({ rows: "list" });
// The scheduler's class is admitted as well: the slice that reads a source system pushes its rows down on its own run.
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
export const importSourceLines: typeof C.importSourceLines = authoredOp(
  "import_source_lines",
  parseImportRows,
  MACHINERY,
  ["interface", "scheduler"],
);

export const parseSetSector = parser<Args<typeof C.setSector>>({ entity: "text", sector: "text", basis: "any" });
export const setSector: typeof C.setSector = authoredOp("set_sector", parseSetSector, OBSERVATION);
export const parseSectorsOf = parser<Args<typeof C.sectorsOf>>({ entity: "text" });
export const sectorsOf: typeof C.sectorsOf = lookOp("sectors_of", parseSectorsOf);

/** Reads arguments that hold nothing: whatever is given, nothing is read from it. */
export const parseNothing = (_input: unknown): Outcome<Record<never, never>, never> => ({ ok: true, value: {} });
export const seedOffices: typeof C.seedOffices = authoredOp("seed_offices", parseNothing, MACHINERY);

// ---- reads of lines and structure ----

export const parseReadLine = parser<Args<typeof C.readLine>>({ line: "text" });
export const readLine: typeof C.readLine = lookOp("read_line", parseReadLine);

export const parseLinesOf = parser<Args<typeof C.linesOf>>({
  entity: "text",
  kinds: "texts?",
  direction: "text",
  withdrawn: "boolean",
  after: "text?",
  limit: "number",
});
export const linesOf: typeof C.linesOf = lookOp("lines_of_entity", parseLinesOf);

export const parseStructureAt = parser<Args<typeof C.structureAt>>({ entity: "text", at: "any", kinds: "texts?" });
export const structureAt: typeof C.structureAt = lookOp("structure_at", parseStructureAt);

export const parseHolderAt = parser<Args<typeof C.holderAt>>({ office: "text", at: "any" });
export const holderAt: typeof C.holderAt = lookOp("holder_at", parseHolderAt);

export const parsePartiesOf = parser<Args<typeof C.partiesOf>>({ proceeding: "text", at: "any" });
export const partiesOf: typeof C.partiesOf = lookOp("parties_of", parsePartiesOf);

export const parseProceedingLinks = parser<Args<typeof C.proceedingLinks>>({ proceeding: "text" });
export const proceedingLinks: typeof C.proceedingLinks = lookOp("proceeding_links", parseProceedingLinks);

export const parseCareerOf = parser<Args<typeof C.careerOf>>({ person: "text", after: "text?", limit: "number" });
export const careerOf: typeof C.careerOf = lookOp("career_of", parseCareerOf);

export const parseStaffingAt = parser<Args<typeof C.staffingAt>>({ organisation: "text", at: "any" });
export const staffingAt: typeof C.staffingAt = lookOp("staffing_at", parseStaffingAt);

// ---- members' declared ties ----

export const parseDeclareTie = parser<Args<typeof C.declareTie>>({
  entity: "text",
  kind: "text",
  capacity: "text?",
  note: "text",
  attribution: "text",
});
export const declareTie: typeof C.declareTie = authoredOp("declare_tie", parseDeclareTie);

export const parseMemberArgs = parser<Args<typeof C.tiesOf>>({ member: "text?" });
export const tiesOf: typeof C.tiesOf = lookOp("ties_of", parseMemberArgs);

export const parseAttestTies = parser<Args<typeof C.attestTies>>({ work: "text", entities: "texts" });
export const attestTies: typeof C.attestTies = authoredOp("attest_ties", parseAttestTies, OBSERVATION);

export const parseDiscloseTie = parser<Args<typeof C.discloseTie>>({
  tie: "text",
  project: "text",
  attribution: "text",
});
export const discloseTie: typeof C.discloseTie = authoredOp("disclose_tie", parseDiscloseTie, {
  rung: "terminal",
  neverUndone: false,
  effectOutside: false,
});

export const tieDisclosuresOf: typeof C.tieDisclosuresOf = lookOp("tie_disclosures_of", parseMemberArgs);

export const parseDisclosedTies = parser<Args<typeof C.disclosedTies>>({ project: "text" });
export const disclosedTies: typeof C.disclosedTies = lookOp("disclosed_ties", parseDisclosedTies);

export const parseTieMatches = parser<Args<typeof C.tieMatches>>({ member: "text?", after: "text?", limit: "number" });
export const tieMatches: typeof C.tieMatches = lookOp("tie_matches", parseTieMatches);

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

// ---- expunging ----

export const parseExpunge = parser<Args<typeof C.expunge>>({ item: "any", ground: "any" });
/** What is expunged never comes back, so it publishes that. */
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const expunge: typeof C.expunge = authoredOp(
  "expunge_organisations_item",
  parseExpunge,
  { rung: "terminal", neverUndone: true, effectOutside: false },
  ["interface"],
  true,
);

// ---- interest checks ----

export const parseDefineCheck = parser<Args<typeof C.defineCheck>>({
  check: "text?",
  name: "text",
  condition: "any",
  denominator: "text",
  reason: "text",
});
export const defineCheck: typeof C.defineCheck = authoredOp("define_check", parseDefineCheck);

export const parseSwitchCheck = parser<Args<typeof C.switchCheck>>({ check: "text", project: "text", on: "boolean" });
export const switchCheck: typeof C.switchCheck = authoredOp("switch_check", parseSwitchCheck, REVERSIBLE);

export const parseCheckGate = parser<Args<typeof C.recordCheckGate>>({
  check: "text",
  version: "number",
  goldSet: "text",
  falseAlarmRate: "number",
});
export const recordCheckGate: typeof C.recordCheckGate = authoredOp("record_check_gate", parseCheckGate, OBSERVATION);

export const interestChecks: typeof C.interestChecks = lookOp("interest_checks", parseNothing);

export const parseCheckResults = parser<Args<typeof C.checkResults>>({
  project: "text",
  after: "text?",
  limit: "number",
});
export const checkResults: typeof C.checkResults = lookOp("check_results", parseCheckResults);

// ---- what the assistant proposes ----

// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:m3dd1t — The assistant, where enabled, proposes people, roles and lines, labeled, only at a member's request
export const proposeToOrganisations: typeof C.proposeToOrganisations = must(
  declareOp<
    Proposed<C.OrganisationsProposal>,
    "one",
    { readonly proposal: WorkProposalId },
    C.ArgumentsMalformed | C.EntityRefused | C.PassageUnknown,
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_to_organisations",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: parseProposed,
    model: MODEL_USES.propose_to_organisations,
  }),
  "the op propose_to_organisations",
);

export const openOrganisationsProposals: typeof C.openOrganisationsProposals = lookOp(
  "open_organisations_proposals",
  parseOpenProposalsAsked,
);

export const acceptOrganisationsProposal: typeof C.acceptOrganisationsProposal = authoredOp(
  "accept_organisations_proposal",
  parseAcceptance<C.OrganisationsProposal>,
  OBSERVATION,
);

export const setAsideOrganisationsProposal: typeof C.setAsideOrganisationsProposal = authoredOp(
  "set_aside_organisations_proposal",
  parseSettingAside,
);

const workKind = (name: string) =>
  must(declareWorkKind<JsonValue, C.OrganisationsProposal>(name, proposeToOrganisations, false), "a work kind");

/** The three kinds of work organisations asks for, each received by `proposeToOrganisations`: a person, a line, and a
 *  possible identity match. Taking one up never has a member vouch for a legal or authored statement. */
// canon:m3dd1t — The assistant, where enabled, proposes people, roles and lines, labeled, only at a member's request
export const ORGANISATIONS_WORK_KINDS: typeof C.ORGANISATIONS_WORK_KINDS = Object.freeze([
  workKind("organisations_person_proposal"),
  workKind("organisations_line_proposal"),
  workKind("organisations_match_proposal"),
]) as unknown as typeof C.ORGANISATIONS_WORK_KINDS;

/** The work kind a proposal is of. */
export function kindOf(proposal: C.OrganisationsProposal): WorkKind<JsonValue, C.OrganisationsProposal> {
  const [person, line, match] = ORGANISATIONS_WORK_KINDS;
  return "person" in proposal ? person : "line" in proposal ? line : match;
}
