// The parsers credentials' ops take their arguments by, from outside: each checks every argument where it enters and
// returns the op's own arguments, or one of the op's codes.

import { normalizeKey } from "@civicsmith/found-signatures";
import { PROJECT_ID, parseHandle } from "@civicsmith/kernel-authority";
import { type Id, type Outcome, parseId, parseInstant } from "@civicsmith/kernel-grammar";
import type { Op } from "@civicsmith/kernel-ops";
import { type Actor, parseActor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

/** The arguments an op takes. */
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

type Malformed = C.ArgumentsMalformed;
const malformed = (): Outcome<never, Malformed> => refuse("arguments_malformed");

/** Takes arguments from outside and returns their own properties when they are a plain object, else `null`. */
export function fieldsOf(input: unknown): ((name: string) => unknown) | null {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  return (name) => (Object.hasOwn(record, name) ? record[name] : undefined);
}

/** Takes a value from outside and returns it as a handle a member may hold, or `null`: judged by authority's own rule,
 *  the handle reserved for the founder among them, since the founder may hold it. */
// canon:7xvwe8 — The id admin is reserved for the founder
export function handleOf(value: unknown): Actor | null {
  const handle = parseHandle(value);
  if (handle.ok) return handle.value;
  if (handle.code !== "handle_reserved") return null;
  const reserved = parseActor(value);
  return reserved.ok ? reserved.value : null;
}

/** Takes a value from outside and returns it as an ssh-ed25519 public key's bare base64, or `null`. */
export function signingKeyOf(value: unknown): C.SigningKey | null {
  if (typeof value !== "string") return null;
  const key = normalizeKey(value);
  return key === null ? null : (key as string as C.SigningKey);
}

export function noArgs(input: unknown): Outcome<Record<never, never>, never> {
  void input;
  return accept({});
}

/** Arguments every one of which enters as `unknown`, for the op to judge; anything not an object is malformed. */
export function unknownArgs<K extends string>(...names: readonly K[]) {
  return (input: unknown): Outcome<{ readonly [P in K]: unknown }, Malformed> => {
    const field = fieldsOf(input);
    if (field === null) return malformed();
    return accept(Object.fromEntries(names.map((name) => [name, field(name)])) as { readonly [P in K]: unknown });
  };
}

/** A period, by the two instants it lies between, in the order given, for the op to judge. */
export function periodArgs(input: unknown): Outcome<ArgsOf<typeof C.securityPeriod>, Malformed> {
  const field = fieldsOf(input);
  const from = parseInstant(field?.("from"));
  const to = parseInstant(field?.("to"));
  return from.ok && to.ok ? accept({ from: from.value, to: to.value }) : malformed();
}

export function memberArg(input: unknown): Outcome<{ readonly member: Actor }, Malformed> {
  const member = handleOf(fieldsOf(input)?.("member"));
  return member === null ? malformed() : accept({ member });
}

/** A member, and a password that enters as `unknown`, for the op to judge. */
export function memberAndPassword(
  input: unknown,
): Outcome<{ readonly member: Actor; readonly password: unknown }, Malformed> {
  const field = fieldsOf(input);
  const member = handleOf(field?.("member"));
  return member === null || field === null ? malformed() : accept({ member, password: field("password") });
}

export function memberAndKey(input: unknown): Outcome<ArgsOf<typeof C.registerMemberKey>, Malformed> {
  const field = fieldsOf(input);
  const member = handleOf(field?.("member"));
  return member === null || field === null ? malformed() : accept({ member, key: field("key") });
}

export function keyArg(input: unknown): Outcome<ArgsOf<typeof C.revokeOwnKey>, Malformed> {
  const key = signingKeyOf(fieldsOf(input)?.("key"));
  return key === null ? malformed() : accept({ key });
}

export function keyStatusArgs(input: unknown): Outcome<ArgsOf<typeof C.setKeyStatus>, Malformed> {
  const field = fieldsOf(input);
  const member = handleOf(field?.("member"));
  const key = signingKeyOf(field?.("key"));
  const status = field?.("status");
  return member === null || key === null || (status !== "approved" && status !== "revoked")
    ? malformed()
    : accept({ member, key, status });
}

export function rosterArgs(input: unknown): Outcome<ArgsOf<typeof C.keyRoster>, Malformed> {
  const given = fieldsOf(input)?.("member");
  if (given === null || given === undefined) return fieldsOf(input) === null ? malformed() : accept({ member: null });
  const member = handleOf(given);
  return member === null ? malformed() : accept({ member });
}

export function standingArgs(input: unknown): Outcome<ArgsOf<typeof C.keyStanding>, Malformed> {
  const field = fieldsOf(input);
  const member = handleOf(field?.("member"));
  const key = signingKeyOf(field?.("key"));
  return member === null || key === null ? malformed() : accept({ member, key });
}

/** The bounds an AI credential's term is kept within, in whole days. */
export const TERM_DAYS = { least: 1, most: 365 } as const;

/** The longest task scope kept, in characters. */
const SCOPE_MAX = 500;

/** Whether a term is one a credential may have: a whole number of days within the bounds. */
export const termKept = (days: unknown): days is number =>
  typeof days === "number" && Number.isInteger(days) && days >= TERM_DAYS.least && days <= TERM_DAYS.most;

export function mintArgs(input: unknown): Outcome<ArgsOf<typeof C.mintAiCredential>, Malformed | C.TermMalformed> {
  const field = fieldsOf(input);
  const principal = field?.("principal");
  const given = field?.("scope");
  const scope = typeof given === "string" ? given.normalize("NFC").trim() : "";
  const days = field?.("days");
  if ((principal !== "self" && principal !== "team") || scope === "" || scope.length > SCOPE_MAX || days === undefined)
    return malformed();
  if (!termKept(days)) return refuse("term_malformed");
  return accept({ principal, scope, days });
}

/** An AI credential's id or a run's id: sixteen lower-case hexadecimal characters. */
const ISSUED_ID = /^[0-9a-f]{16}$/;

export function credentialArg(input: unknown): Outcome<ArgsOf<typeof C.revokeAiCredential>, Malformed> {
  const credential = fieldsOf(input)?.("credential");
  return typeof credential === "string" && ISSUED_ID.test(credential)
    ? accept({ credential: credential as C.AiCredentialId })
    : malformed();
}

export function runArg(input: unknown): Outcome<{ readonly run: C.RunId }, Malformed> {
  const run = fieldsOf(input)?.("run");
  return typeof run === "string" && ISSUED_ID.test(run) ? accept({ run: run as C.RunId }) : malformed();
}

export function openRunArgs(input: unknown): Outcome<ArgsOf<typeof C.openRun>, Malformed | C.ContextAbsent> {
  const credential = credentialArg(input);
  if (!credential.ok) return credential;
  const context = contextOf(fieldsOf(input)?.("context"));
  return context.ok ? accept({ ...credential.value, context: context.value }) : context;
}

/** Takes a question's id from outside and returns it, or refuses a project's id as one the caller cannot see, and what
 *  is no id. */
// canon:388sqf — A run's context kind must match the item it names
export function questionArg(given: unknown): Outcome<Id<string>, Malformed | C.ContextAbsent> {
  const asProject = parseId(PROJECT_ID, given);
  if (asProject.ok) return refuse("context_absent");
  return asProject.code === "id_other_kind" ? accept(given as Id<string>) : malformed();
}

/** Takes a context from outside, and returns it, or refuses an item of another kind than the context alike with one
 *  the caller cannot see, or a value that is not a context of the closed list, naming an id or, for the record, none.
 *  A question's id is read as any id that is not a project's: whether it names a question is the registered check's to
 *  say. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:388sqf — A run's context kind must match the item it names
function contextOf(given: unknown): Outcome<C.RunContext, Malformed | C.ContextAbsent> {
  const field = fieldsOf(given);
  const kind = field?.("kind");
  const item = field?.("item");
  if (kind === "record") return item === undefined ? accept({ kind }) : malformed();
  const asProject = parseId(PROJECT_ID, item);
  if (kind === "project") {
    if (asProject.ok) return accept({ kind, item: asProject.value });
    return asProject.code === "id_other_kind" ? refuse("context_absent") : malformed();
  }
  if (kind === "question") {
    const question = questionArg(item);
    return question.ok ? accept({ kind, item: question.value }) : question;
  }
  return malformed();
}
