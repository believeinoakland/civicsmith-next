// A member's determination of a captured document's content authority: the op's declaration, its parser, and the
// handler and dry run provided at startup, which run the same checks.
import { canonicalJson, type Id, type Instant, type Outcome, parseSha256 } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallContext,
  type DryRun,
  declareOp,
  type Handler,
  type Op,
  type WouldRefuse,
} from "@civicsmith/kernel-ops";
import { append, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import type {
  CaptureUnknown,
  DetermineAuthorityArgs,
  DetermineMalformed,
  DocumentUnknown,
  Provenance,
  TaskAnothers,
  TaskJudge,
  TaskJudgeRegistered,
} from "../contract.ts";
import { documentProject, Kernel, must, rows, runIn, sightValues } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { DETERMINATIONS, PACKAGE_NAME, PRODUCED_BY, RECEIPTS } from "./tables.ts";

type Answer = { readonly status: "determined" | "undetermined"; readonly issuer: string | null; readonly at: Instant };
type Code = CaptureUnknown | DocumentUnknown | DetermineMalformed | TaskAnothers;

const isMap = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Takes the arguments from outside and returns them typed, or refuses them. An issuer is named in at least one
 *  character besides spaces and kept as given; the other origins are kept as given, each a string. */
export function parseDetermine(input: unknown): Outcome<DetermineAuthorityArgs, DetermineMalformed> {
  const malformed = refuse("determine_malformed");
  if (!isMap(input) || !isMap(input.outcome)) return malformed;
  const capture = parseSha256(input.capture);
  const { document, outcome } = input;
  if (!capture.ok || typeof document !== "string" || document === "") return malformed;
  if (outcome.status === "determined") {
    if (typeof outcome.issuer !== "string" || outcome.issuer.trim() === "") return malformed;
    return accept({
      capture: capture.value,
      document: document as Id<string>,
      outcome: { status: "determined", issuer: outcome.issuer },
    });
  }
  const origins = outcome.otherOrigins;
  if (outcome.status !== "undetermined" || !Array.isArray(origins) || !origins.every((o) => typeof o === "string")) {
    return malformed;
  }
  return accept({
    capture: capture.value,
    document: document as Id<string>,
    outcome: { status: "undetermined", otherOrigins: [...(origins as readonly string[])] },
  });
}

function declared(): Op<DetermineAuthorityArgs, Answer, Code, AuthoredNature> {
  const op = declareOp<DetermineAuthorityArgs, "one", Answer, Code, AuthoredNature>({
    owner: PACKAGE_NAME,
    name: "determine_authority",
    classes: ["interface"],
    applies: "one",
    target: null,
    dryRun: true,
    parse: parseDetermine,
    nature: "authored",
    // A later determination takes the place of this one.
    // canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
    // canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
    weight: { rung: "reversible", neverUndone: false, effectOutside: false },
  });
  if (!op.ok) throw new TypeError(`provenance: the op determine_authority breaks a fence (${op.code})`);
  return op.value;
}

// canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
// canon:svqks2 — Content authority is determined or undetermined, with a dated basis
export const determineAuthority: Op<DetermineAuthorityArgs, Answer, Code, AuthoredNature> = declared();

// canon:xpv23x — Who may forward, decide or resolve a task
export function registerTaskJudge(provenance: Provenance, judge: TaskJudge): Outcome<true, TaskJudgeRegistered> {
  const kernel = Kernel.of(provenance);
  if (kernel.taskJudge !== null) return refuse("task_judge_registered");
  kernel.taskJudge = judge;
  return accept(true);
}

// The checks a determination meets, in order: the document is one the caller sees, and a receipt the caller sees of
// that capture belongs to it, and the task that asks for it is not another's. Read in the transaction when one is given.
// canon:xpv23x — Who may forward, decide or resolve a task
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
function refusal(
  kernel: Kernel,
  ctx: CallContext,
  args: DetermineAuthorityArgs,
  tx: Transaction | null,
): WouldRefuse<CaptureUnknown | DocumentUnknown | TaskAnothers> | null {
  if (documentProject(kernel, ctx, args.document) === null) return { code: "document_unknown" };
  const { all, seen } = sightValues(ctx.sight);
  const statement = sql`SELECT 1 FROM ${RECEIPTS} WHERE capture = ${args.capture} AND document = ${args.document} AND (project IS NULL OR ${all} = 1 OR project IN (SELECT value FROM json_each(${seen}))) LIMIT 1`;
  const found = tx === null ? rows(kernel, statement) : runIn(tx, statement);
  if (found.length === 0) return { code: "capture_unknown" };
  const holder = kernel.taskJudge?.(ctx, args.document) ?? null;
  return holder === null ? null : { code: "task_anothers", items: [holder as string as Id<string>] };
}

/** The op's handler: parses the arguments as the door does, then, in one transaction on provenance's own handle,
 *  meets the checks and adds the determination, with the member, the real instant and the number of the last receipt
 *  recorded before it. */
export function handler(kernel: Kernel): Handler<DetermineAuthorityArgs, Answer, Code> {
  return async (ctx, given) => {
    const parsed = parseDetermine(given);
    if (!parsed.ok) return parsed;
    const args = parsed.value;
    return transact(kernel.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
      const refused = refusal(kernel, ctx, args, tx);
      if (refused !== null) return refuse(refused.code, refused.items === undefined ? {} : { items: refused.items });
      const sight = documentProject(kernel, ctx, args.document);
      const [counted] = runIn(
        tx,
        sql`SELECT (SELECT coalesce(max(seq), 0) FROM ${DETERMINATIONS}) AS seq, (SELECT coalesce(max(seq), 0) FROM ${RECEIPTS}) AS receipt`,
      );
      const at = kernel.now();
      const { outcome } = args;
      must(
        append(tx, DETERMINATIONS, {
          seq: Number(counted?.seq ?? 0) + 1,
          capture: args.capture,
          document: args.document,
          project: sight?.project ?? null,
          restricted_to: sight?.restrictedTo ?? null,
          status: outcome.status,
          issuer: outcome.status === "determined" ? outcome.issuer : null,
          other_origins: canonicalJson(outcome.status === "undetermined" ? [...new Set(outcome.otherOrigins)] : []),
          by_actor: ctx.caller,
          at,
          after_receipt: Number(counted?.receipt ?? 0),
        }),
        "a determination's row",
      );
      return accept({ status: outcome.status, issuer: outcome.status === "determined" ? outcome.issuer : null, at });
    });
  };
}

/** The op's dry run: the handler's checks, writing nothing. */
export function dryRun(kernel: Kernel): DryRun<DetermineAuthorityArgs, Code> {
  return async (ctx, given) => {
    const parsed = parseDetermine(given);
    if (!parsed.ok) return [{ code: parsed.code }];
    const refused = refusal(kernel, ctx, parsed.value, null);
    return refused === null ? [] : [refused];
  };
}
