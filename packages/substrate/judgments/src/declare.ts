// What judgments declares: its package with its tables (the proceeding's facet, and how documents expunged are
// followed), its constants, and its ops with
// the parsers their arguments enter by from outside. A parser checks only each argument's type; what each holds is
// judged by the op itself.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import {
  declareTable,
  type MeaningScope,
  type Migration,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
  sql,
} from "@civicsmith/kernel-store";
import type { ArgumentsMalformed, NormKind } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-judgments");

/** The component and version every write of judgments names. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

/** Every facet a proceeding has held, one row per version, never changed: the proceeding's entity, the version (1 when
 *  registered, one more at each correction), its forum, number, kind and description (the number and the description
 *  empty once the document of that version's caption was expunged, or its file gave way, and `restated` then naming, as
 *  JSON, those of the two in which it said what the version before says), its caption (a passage as JSON,
 *  or `null`) and whether that passage's place could not be told (0 for one
 *  recorded before step 2, when it was not asked), the reason it was corrected (`null` when registered),
 *  who recorded it and when. The highest version is the facet; the first version's place is the order proceedings were
 *  registered in: its write order, which a version added again without its caption keeps as `place`. */
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export const FACET = must(
  declareTable({
    name: "proceeding_facet",
    mode: "append-only",
    key: ["proceeding", "version"],
    purge: "clear",
    exportClass: "exported",
    bundleColumn: null,
    migrations: created((t) => [
      sql`CREATE TABLE ${t} (proceeding TEXT NOT NULL, version INTEGER NOT NULL, forum TEXT NOT NULL, number TEXT NOT NULL, kind TEXT NOT NULL, description TEXT NOT NULL, caption TEXT, reason TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, PRIMARY KEY (proceeding, version))`,
      sql`CREATE INDEX ${t}_by_forum ON ${t} (forum)`,
    ]).concat(
      {
        step: 2,
        statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN caption_undetermined TEXT`],
      },
      { step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN place INTEGER`] },
      { step: 4, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN restated TEXT`] },
    ),
  }),
  "the table proceeding_facet",
);

/** Each time a proceeding entered twice was withdrawn: the proceeding, the version of its facet that this holds for, the
 *  proceeding that stands for it, why, who and when. A later version of the facet stands again, so a correction takes it
 *  back. It is never kept as a version itself, which would be a later reading of what a file that went said. */
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export const WITHDRAWAL = must(
  declareTable({
    name: "proceeding_withdrawal",
    mode: "append-only",
    key: ["proceeding", "version"],
    purge: "clear",
    exportClass: "exported",
    bundleColumn: null,
    migrations: created((t) => [
      sql`CREATE TABLE ${t} (proceeding TEXT NOT NULL, version INTEGER NOT NULL, stands TEXT NOT NULL, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, PRIMARY KEY (proceeding, version))`,
      sql`CREATE INDEX ${t}_by_stands ON ${t} (stands)`,
    ]),
  }),
  "the table proceeding_withdrawal",
);

/** How judgments follows the documents that are expunged, and those whose file gives way. */
export const EXPUNGED = declareExpungedTables();

export const JUDGMENTS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: Object.freeze([FACET, WITHDRAWAL, EXPUNGED.read, EXPUNGED.gone, EXPUNGED.gaveWay, EXPUNGED.notes]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-norms"),
    named("@civicsmith/substrate-organisations"),
    named("@civicsmith/substrate-time"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- constants ----

export const JUDGMENT_KINDS: readonly NormKind[] = Object.freeze(["court", "agency"] as const);
export const JUDGMENT_FORMS: readonly C.JudgmentForm[] = Object.freeze(["decision", "order", "ruling"] as const);
export const REPORTERS_MAX = 20 as const;
export const NUMBER_MAX = 100 as const;
export const DESCRIPTION_MAX = 300 as const;
export const KIND_NOT_LISTED = "kind_not_listed" as const;
export const CITED_TEXT_MAX = 100_000 as const;
export const LINK_KINDS: readonly C.LinkKind[] = Object.freeze([
  "interprets",
  "applies",
  "holds_invalid",
  "requires",
] as const);
export const TREATMENTS: readonly C.Treatment[] = Object.freeze([
  "reversed",
  "vacated",
  "depublished",
  "overruled",
  "affirmed",
  "rehearing_granted",
  "modified",
  "stayed",
  "annulled",
  "set_aside",
] as const);
export const ENDING_TREATMENTS: readonly C.Treatment[] = Object.freeze([
  "reversed",
  "vacated",
  "depublished",
  "overruled",
  "annulled",
  "set_aside",
] as const);

/** The set judgments' links are held in, and the set its treatments are. */
export const LINK_SET = "court_link";
export const TREATMENT_SET = "court_treatment";

/** The name of one of judgments' own relationship kinds, as judgments registers it with the core, which registers it
 *  with `kernel/dimension` unchanged. */
export const kindName = (word: C.LinkKind | C.Treatment): RelationshipKindName =>
  `court_${word}` as RelationshipKindName;

/** The longest reason for a correction, in characters. */
export const REASON_MAX = 2000;
/** The most items one page holds. */
export const PAGE_MAX = 200;

// ---- parsers ----

/** How one argument is typed: text, text or `null`, a whole number, or anything (an absent `any` argument reads
 *  `null`). */
type FieldType = "text" | "text?" | "whole" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "whole":
      return Number.isSafeInteger(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const given = input[key] === undefined && type === "any" ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored" | "propose"> ? A : never;

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to a member's own session only. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight = REASONED,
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
      parse,
    }),
    `the op ${name}`,
  );
}

/** Declares a look, which members in their session reach, and the assistant too unless the classes say otherwise. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  classes: readonly CallerClass[] = ["interface", "assistant"],
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes,
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      model: modelUses[name],
    }),
    `the op ${name}`,
  );
}

const FACET_FIELDS = {
  proceeding: "text",
  forum: "text",
  number: "text",
  kind: "text",
  description: "text",
  caption: "any",
} as const;

export const parseRegisterProceeding = parser<Args<typeof C.registerProceeding>>({ ...FACET_FIELDS, reason: "text" });
export const registerProceeding: typeof C.registerProceeding = authoredOp(
  "register_proceeding",
  parseRegisterProceeding,
);

export const parseCorrectProceeding = parser<Args<typeof C.correctProceeding>>({ ...FACET_FIELDS, reason: "text" });
export const correctProceeding: typeof C.correctProceeding = authoredOp("correct_proceeding", parseCorrectProceeding);

export const parseWithdrawProceeding = parser<Args<typeof C.withdrawProceeding>>({
  proceeding: "text",
  stands: "text",
  reason: "text",
});
export const withdrawProceeding: typeof C.withdrawProceeding = authoredOp(
  "withdraw_proceeding",
  parseWithdrawProceeding,
);

export const parseProceedingPutRight = parser<Args<typeof C.proceedingPutRight>>({ proceeding: "text" });
export const proceedingPutRight: typeof C.proceedingPutRight = lookOp("proceeding_put_right", parseProceedingPutRight, [
  "interface",
]);

export const parseReadProceeding = parser<Args<typeof C.readProceeding>>({ proceeding: "text", at: "text?" });
export const readProceeding: typeof C.readProceeding = lookOp("read_proceeding", parseReadProceeding);

export const parseProceedings = parser<Args<typeof C.proceedings>>({
  forum: "text?",
  kind: "text?",
  after: "text?",
  limit: "whole",
});
export const proceedings: typeof C.proceedings = lookOp("proceedings_held", parseProceedings);

export const parseLinkJudgment = parser<Args<typeof C.linkJudgment>>({
  link: "text",
  from: "any",
  to: "any",
  cites: "any",
  reason: "text",
});
export const linkJudgment: typeof C.linkJudgment = authoredOp("link_judgment", parseLinkJudgment);

export const parseRecordTreatment = parser<Args<typeof C.recordTreatment>>({
  treatment: "text",
  decision: "any",
  by: "text",
  cites: "any",
  until: "any",
  reason: "text",
});
export const recordTreatment: typeof C.recordTreatment = authoredOp("record_treatment", parseRecordTreatment);

export const parseStillStanding = parser<Args<typeof C.stillStanding>>({
  decision: "text",
  path: "text?",
  date: "text",
});
export const stillStanding: typeof C.stillStanding = lookOp("still_standing", parseStillStanding);

export const parseCheckCitations = parser<Args<typeof C.checkCitations>>({ text: "text" });
export const checkCitations: typeof C.checkCitations = lookOp("check_citations", parseCheckCitations);

export const parseReadJudgment = parser<Args<typeof C.readJudgment>>({ norm: "text" });
export const readJudgment: typeof C.readJudgment = lookOp("read_judgment", parseReadJudgment);

export const parseJudgmentsIn = parser<Args<typeof C.judgmentsIn>>({
  kind: "text?",
  proceeding: "text?",
  issuer: "text?",
  after: "text?",
  limit: "whole",
});
export const judgmentsIn: typeof C.judgmentsIn = lookOp("judgments_in", parseJudgmentsIn);
