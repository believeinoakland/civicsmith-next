// What export declares: its package, and its ops with the parsers their arguments enter by from outside. A parser
// checks only each argument's type; what each holds is judged by the op itself.
import type { Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import {
  type FilesUnavailable,
  type HeadScope,
  type PackageDeclaration,
  parsePackageName,
  type RowsWithheld,
  type Scope,
  type TableUnknown,
} from "@civicsmith/kernel-store";
import type {
  ArgumentsMalformed,
  ChangedSince,
  ExportEnded,
  ExportedFiles,
  ExportId,
  ExportIncomplete,
  ExportLogEntry,
  ExportManifest,
  ExportUnknown,
  FileRange,
  FileUnnamed,
  FormatUnknown,
  LeftOutNotice,
  ManifestOther,
  ManifestUnmade,
  MarkersEntry,
  NotAnAdministrator,
  PageEntry,
  PageOutOfOrder,
  PartProgress,
  PartUnknown,
  PositionUnknown,
  RangeOutOfOrder,
  ReadingsUnready,
  ReasonMalformed,
  RenderingFormat,
  RenderingPart,
  TableStated,
  Taken,
  TeamCopyKind,
} from "../contract.ts";
import { EXPORT_ID } from "./constants.ts";
import { must, refuse } from "./outcome.ts";
import { isScope } from "./shapes.ts";
import { PACKAGE_NAME, TABLES } from "./tables.ts";
import { isObject } from "./values.ts";

const named = (name: string) => must(parsePackageName(`@civicsmith/${name}`), `the package name ${name}`);

export const EXPORT_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: TABLES,
  idKinds: Object.freeze([EXPORT_ID]),
  dependsOn: Object.freeze([
    named("kernel-grammar"),
    named("kernel-ops"),
    named("kernel-store"),
    named("substrate-entities"),
    named("substrate-money"),
    named("substrate-organisations"),
    named("substrate-time"),
  ]),
}) as PackageDeclaration<HeadScope>;

// ---- parsers ----

type Judge = (value: unknown) => boolean;
const text: Judge = (value) => typeof value === "string";
const textOrNull: Judge = (value) => value === null || typeof value === "string";
const whole: Judge = (value) => Number.isSafeInteger(value) && (value as number) >= 0;

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
const parser =
  <A>(fields: Readonly<Record<string, Judge>>) =>
  (input: unknown): Outcome<A, ArgumentsMalformed> => {
    const isWhole =
      isObject(input) &&
      Object.keys(input).every((name) => Object.hasOwn(fields, name)) &&
      Object.entries(fields).every(([name, judge]) => Object.hasOwn(input, name) && judge(input[name]));
    return isWhole ? { ok: true, value: { ...input } as A } : refuse("arguments_malformed");
  };

// ---- ops ----

/** Each op's parser, which its handler runs too, so that a package's call is held to the checks of one from outside. */
const PARSERS = new Map<unknown, unknown>();

/** The parser an op's arguments enter by. */
export const parserOf = <A, T extends JsonValue, C extends string, N extends AuthoredNature | LookNature>(
  op: Op<A, T, C, N>,
): ((input: unknown) => Outcome<A, C>) => PARSERS.get(op) as (input: unknown) => Outcome<A, C>;

const parsedBy = <O>(op: O, parse: unknown): O => {
  PARSERS.set(op, parse);
  return op;
};

// canon:cvdzrd — A full export of the working record needs the root of trust
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
const OPERATOR: readonly CallerClass[] = ["operator"];
// canon:pg8wrt — Every full export is recorded and every administrator is told
const SESSION: readonly CallerClass[] = ["interface"];

// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const BEGINS: Weight = { rung: "reasoned", neverUndone: false, effectOutside: true };
// What is handed over was decided when the export was begun, so handing it is no decision of its own.
const HANDS_OVER: Weight = { rung: null, ground: "machinery", neverUndone: false, effectOutside: false };

const authoredOp = <A, T extends JsonValue, C extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, C>,
  weight: Weight = HANDS_OVER,
): Op<A, T, C, AuthoredNature> =>
  parsedBy(
    must(
      declareOp<A, "one", T, C, AuthoredNature>({
        owner: PACKAGE_NAME,
        name,
        classes: OPERATOR,
        nature: "authored",
        weight,
        applies: "one",
        target: null,
        dryRun: false,
        parse,
      }),
      `the op ${name}`,
    ),
    parse,
  );

const lookOp = <A, T extends JsonValue, C extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, C>,
  classes: readonly CallerClass[] = OPERATOR,
): Op<A, T, C, LookNature> =>
  parsedBy(
    must(
      declareOp<A, "one", T, C, LookNature>({
        owner: PACKAGE_NAME,
        name,
        classes,
        nature: "look",
        applies: "one",
        target: null,
        dryRun: false,
        parse,
      }),
      `the op ${name}`,
    ),
    parse,
  );

type Given = ArgumentsMalformed | ExportUnknown | ExportEnded;

export const beginExport: Op<
  { readonly reason: string },
  {
    readonly export: ExportId;
    readonly kind: TeamCopyKind;
    readonly ends: Instant;
    readonly tables: readonly TableStated[];
  },
  ArgumentsMalformed | ReasonMalformed | ReadingsUnready,
  "authored"
> = authoredOp("begin_export", parser<{ readonly reason: string }>({ reason: text }), BEGINS);

type PageArgs = {
  readonly export: string;
  readonly scope: string;
  readonly owner: string;
  readonly table: string;
  readonly index: number;
};
export const takePage: Op<
  PageArgs,
  Taken<PageEntry>,
  Given | TableUnknown | RowsWithheld | ReadingsUnready | PageOutOfOrder | ChangedSince,
  "authored"
> = authoredOp(
  "take_export_page",
  parser<PageArgs>({ export: text, scope: text, owner: text, table: text, index: whole }),
);

type MarkersArgs = { readonly export: string; readonly scope: string; readonly index: number };
export const takeMarkers: Op<
  MarkersArgs,
  Taken<MarkersEntry>,
  Given | PageOutOfOrder | ChangedSince,
  "authored"
> = authoredOp("take_export_markers", parser<MarkersArgs>({ export: text, scope: isScope, index: whole }));

type FileArgs = {
  readonly export: string;
  readonly files: string;
  readonly sha256: string;
  readonly offset: number;
};
export const takeFile: Op<
  FileArgs,
  FileRange,
  Given | FileUnnamed | RangeOutOfOrder | FilesUnavailable | ChangedSince,
  "authored"
> = authoredOp("take_export_file", parser<FileArgs>({ export: text, files: text, sha256: text, offset: whole }));

type ListArgs = { readonly export: string; readonly after: string | null };
export const exportFiles: Op<
  ListArgs,
  {
    readonly files: readonly {
      readonly files: ExportedFiles;
      readonly sha256: Sha256Hex;
      readonly next: number | null;
      readonly removed: boolean;
    }[];
    readonly after: string | null;
  },
  Given | PositionUnknown,
  "look"
> = lookOp("export_files", parser<ListArgs>({ export: text, after: textOrNull }));

type TablePlace = Pick<TableStated, "scope" | "owner" | "table">;
type ExportArgs = { readonly export: string };
const parseExport = parser<ExportArgs>({ export: text });

export const exportProgress: Op<
  ExportArgs,
  {
    readonly kind: TeamCopyKind;
    readonly began: Instant;
    readonly ends: Instant;
    readonly completed: Instant | null;
    readonly tables: readonly (PartProgress & TablePlace & { readonly removed: boolean; readonly moved: boolean })[];
    readonly uncarried: readonly TablePlace[];
    readonly markers: readonly (PartProgress & { readonly scope: Scope; readonly stale: boolean })[];
    readonly files: { readonly named: number; readonly taken: number; readonly removed: number };
    readonly renderings: readonly { readonly format: RenderingFormat; readonly removed: boolean }[];
  },
  Given,
  "look"
> = lookOp("export_progress", parseExport);

export const makeManifest: Op<
  ExportArgs,
  { readonly manifest: ExportManifest; readonly fingerprint: Sha256Hex },
  Given | ReadingsUnready | ExportIncomplete,
  "authored"
> = authoredOp("make_export_manifest", parseExport);

type CompleteArgs = { readonly export: string; readonly fingerprint: string };
export const completeExport: Op<
  CompleteArgs,
  { readonly completed: Instant; readonly fingerprint: Sha256Hex },
  Given | ReadingsUnready | ExportIncomplete | ManifestUnmade | ManifestOther,
  "authored"
> = authoredOp("complete_export", parser<CompleteArgs>({ export: text, fingerprint: text }));

type PartArgs = { readonly export: string; readonly part: number };
export const manifestPart: Op<
  PartArgs,
  { readonly part: number; readonly body: string },
  Given | ManifestUnmade | PartUnknown,
  "look"
> = lookOp("export_manifest_part", parser<PartArgs>({ export: text, part: whole }));

type LogArgs = { readonly after: string | null };
export const exportLog: Op<
  LogArgs,
  { readonly entries: readonly ExportLogEntry[]; readonly after: string | null },
  ArgumentsMalformed | NotAnAdministrator | PositionUnknown,
  "look"
> = lookOp("export_log", parser<LogArgs>({ after: textOrNull }), SESSION);

type Nothing = Record<never, never>;
export const exportNotices: Op<
  Nothing,
  { readonly notices: readonly ExportLogEntry[]; readonly bound: 200; readonly more: boolean },
  NotAnAdministrator,
  "look"
> = lookOp("export_notices", (): Outcome<Nothing, never> => ({ ok: true, value: {} }), SESSION);

export const leftOutNotices: Op<
  Nothing,
  { readonly notices: readonly LeftOutNotice[]; readonly bound: 200; readonly more: boolean },
  never,
  "look"
> = lookOp("export_left_out", (): Outcome<Nothing, never> => ({ ok: true, value: {} }), SESSION);

type RenderingArgs = { readonly export: string; readonly format: string; readonly after: string | null };
export const takeRendering: Op<RenderingArgs, RenderingPart, Given | FormatUnknown | PositionUnknown, "authored"> =
  authoredOp("take_export_rendering", parser<RenderingArgs>({ export: text, format: text, after: textOrNull }));
