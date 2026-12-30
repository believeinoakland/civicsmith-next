// The door: every part of a request from outside is read here, the caller admitted, and the op found by name, parsed,
// admitted and run, or an object's acts and what each needs answered.
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type {
  BrowserHint,
  BrowserIdentification,
  CallContext,
  CallerCountry,
  CallerSource,
  DoorAnswer,
  DoorRequest,
  ForeignCode,
  OffendingItems,
  Ops,
  Target,
  TargetKind,
} from "../contract.ts";
import { DeclaredOp, WORDS } from "./declare.ts";
import { admitClass, dispatch, needsOver, preview } from "./dispatch.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";

type Asked =
  | { readonly form: "call"; readonly op: string; readonly args: unknown; readonly dryRun: boolean }
  | { readonly form: "needs"; readonly target: Target };

// An own property of a value from outside, never one it inherits.
function own(value: object, key: string): unknown {
  return Object.hasOwn(value, key) ? (value as Record<string, unknown>)[key] : undefined;
}

// Reads an object's kind and id from outside; `null` when either is not of its type.
function targetOf(value: unknown): Target | null {
  if (typeof value !== "object" || value === null) return null;
  const kind = own(value, "kind");
  const id = own(value, "id");
  if (typeof kind !== "string" || !WORDS.test(kind) || typeof id !== "string" || id === "") return null;
  return { kind: kind as TargetKind, id: id as Id<string> };
}

// Reads what a request asks: a call (or its dry run) by an op's name, or an object's needs; `null` when it is neither.
function askedOf(request: DoorRequest): Asked | null {
  if (typeof request !== "object" || request === null) return null;
  const op = own(request, "op");
  const args = own(request, "args");
  const dryRun = own(request, "dryRun");
  const target = own(request, "target");
  if (target !== undefined) {
    if (op !== undefined || args !== undefined || dryRun !== undefined) return null;
    const read = targetOf(target);
    return read === null ? null : { form: "needs", target: read };
  }
  if (typeof op !== "string" || (dryRun !== undefined && typeof dryRun !== "boolean")) return null;
  return { form: "call", op, args, dryRun: dryRun === true };
}

// The call's source: a digest of the address the request came from, keyed by the secret the composition root
// registered, never the address, which goes no further than here; none when the request names no address as non-empty
// text. Keyed, so that nobody holding a source gets the address back by trying every address.
function sourceOf(key: string, address: unknown): CallerSource | null {
  if (typeof address !== "string" || address.trim() === "") return null;
  return sha256(`${key}\u0000caller-source\u0000${address.trim().toLowerCase()}`) as string as CallerSource;
}

// How the request says the member's browser identifies itself, exactly as given, or none: a value a header could not
// carry as it stands is not cut or cleaned, since that would compose one.
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
function browserOf(value: unknown): BrowserIdentification | null {
  return isHeaderText(value) ? (value as BrowserIdentification) : null;
}

const isHeaderText = (value: unknown): value is string =>
  typeof value === "string" && /^[\x20-\x7e]{1,1000}$/.test(value) && value.trim() !== "";

const HINTS = ["sec-ch-ua", "sec-ch-ua-mobile", "sec-ch-ua-platform"] as const satisfies readonly BrowserHint["name"][];

// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
function hintsOf(carried: unknown): readonly BrowserHint[] {
  if (typeof carried !== "object" || carried === null) return Object.freeze([]);
  return Object.freeze(
    HINTS.flatMap((name) => {
      const value = own(carried, name);
      return isHeaderText(value) ? [Object.freeze({ name, value })] : [];
    }),
  );
}

// The platform's label for a country it cannot tell.
const COUNTRY_UNKNOWN = "XX";

export function parseCountry(label: unknown): CallerCountry | null {
  if (typeof label !== "string" || !/^[A-Za-z0-9]{2}$/.test(label)) return null;
  const country = label.toUpperCase();
  return country === COUNTRY_UNKNOWN ? null : (country as CallerCountry);
}

const foreign = (code: string) => refuse(code as ForeignCode);

// canon:4j877t — Every capability is an op, and the interface and the assistant are two clients of the same ops
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
export async function serve<R extends string, P extends string>(
  ops: Ops<R, P>,
  request: DoorRequest,
): Promise<DoorAnswer<R, P>> {
  const kernel = Kernel.of(ops);
  const asked = askedOf(request);
  if (asked === null) return refuse("door_malformed");
  if (kernel.sourceKey === null) return refuse("admission_unready");
  const admitted = await kernel.admit(own(request, "credential"), {
    source: sourceOf(kernel.sourceKey, own(request, "source")),
    browser: browserOf(own(request, "browser")),
    browserHints: hintsOf(own(request, "browserHints")),
    country: parseCountry(own(request, "country")),
  });
  if (!admitted.ok) return refuse(admitted.code as R | P);
  const ctx = admitted.value;
  kernel.atDoor(ctx);
  try {
    return await answer<R, P>(kernel, ctx, asked, request);
  } finally {
    // canon:jc5qp7 — What a call has worked out is kept for that call, and worked out anew only after a write
    kernel.callOf(ctx)?.end();
  }
}

// Answers what an admitted caller asked.
async function answer<R extends string, P extends string>(
  kernel: Kernel,
  ctx: CallContext,
  asked: Asked,
  request: DoorRequest,
): Promise<DoorAnswer<R, P>> {
  if (asked.form === "needs" && ctx.class === "assistant" && kernel.gate === null)
    return refuse("assistant_gate_unready", { refusedClass: ctx.class });
  if (asked.form === "needs") return accept((await needsOver(kernel, ctx, asked.target, () => true)) as JsonValue);
  const provided = kernel.provided.get(asked.op);
  if (provided === undefined) return refuse("op_unknown");
  // The class is admitted before the arguments are parsed, so a caller the op refuses learns nothing of them.
  const refused = admitClass(kernel, ctx, provided.op.description);
  if (refused !== null) return refused;
  if (asked.dryRun && provided.dryRun === null) return refuse("dry_run_absent");
  const args = DeclaredOp.parserOf(provided.op)(asked.args);
  if (!args.ok) return foreign(args.code);
  if (asked.dryRun) {
    const foreseen = await preview(kernel, provided, ctx, args.value);
    return foreseen.ok ? accept(foreseen.value as JsonValue) : foreseen;
  }
  if (ctx.session !== null && DeclaredOp.asksPassword(provided.op, args.value)) {
    const confirmed = await kernel.confirm(ctx, own(request, "password"));
    if (!confirmed.ok) return foreign(confirmed.code);
  }
  return (await dispatch(kernel, provided, ctx, args.value)) as Outcome<JsonValue, ForeignCode, OffendingItems>;
}
