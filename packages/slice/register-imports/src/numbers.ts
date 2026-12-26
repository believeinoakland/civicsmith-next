// Watching one filer, license or docket: the address at which a register answers for its number alone, for a member to
// follow, and whom the registry holds the number for.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { FOLLOW_LIMITS, type FollowSubject, type IdentifierIs } from "@civicsmith/slice-follow-readings";
import { registerOf, registerRead } from "@civicsmith/slice-register-list";
import type { RegisterRead } from "@civicsmith/slice-registers";
import { entityByIdentifier } from "@civicsmith/substrate-entities";
import { inSession, type State } from "./state.ts";
import { accept, lineOf, refuse, refuseWith } from "./values.ts";
import { today } from "./watching.ts";

export type NumberAsked = { readonly register: string; readonly is: IdentifierIs; readonly value: string };
export type NumberRefused = "register_unknown" | "no_answer_for_one" | "identifier_unnamed";

const MOST = FOLLOW_LIMITS.identifierChars;
/** Whom the registry holds a number for, in the first space of the register's that it is held in; `null` for nobody, and
 *  where no space of the registry's is named. */
async function heldFor(state: State, ctx: CallContext, read: RegisterRead, is: IdentifierIs, value: string) {
  const spaces = new Set(
    read.columns.flatMap((column) => {
      const role = column.keeps ? column.role : null;
      return role?.holds === "identifier" && role.is === is && role.space !== null ? [role.space] : [];
    }),
  );
  for (const space of spaces) {
    const found = await call(state.given.ops, ctx, entityByIdentifier, { space, value, at: today(state) });
    if (found.ok && found.value.found === "entity") return found.value.entity as string;
  }
  return null;
}
/** What is followed of one number, or why it can't be. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export async function subjectOf(
  state: State,
  ctx: CallContext,
  { register, is, value }: NumberAsked,
): Promise<Outcome<Extract<FollowSubject, { readonly of: "register_query" }>, NumberRefused, OffendingItems>> {
  if (registerOf(state.given.list, ctx, register) === null) return refuse("register_unknown");
  const read = registerRead(state.given.list, register);
  const answer = read.ok ? read.value.answers.find((one) => one.is === is) : undefined;
  if (!read.ok || answer === undefined) return refuse("no_answer_for_one");
  const size = [...value.trim()].length;
  if (size > MOST) {
    return refuseWith("identifier_unnamed", [
      { name: "size", value: size },
      { name: "bound", value: MOST },
    ]);
  }
  const identifier = lineOf(value, MOST);
  if (identifier === null || !/\d/u.test(identifier)) return refuse("identifier_unnamed");
  return accept({
    of: "register_query",
    address: answer.address.replaceAll("{value}", encodeURIComponent(identifier)),
    identifier,
    is,
    entity: await heldFor(state, ctx, read.value, is, identifier),
  });
}

export async function identifierRun(
  state: State,
  ctx: CallContext,
  asked: NumberAsked,
): Promise<
  Outcome<
    Extract<FollowSubject, { readonly of: "register_query" }>,
    "arguments_malformed" | "not_a_session" | NumberRefused,
    OffendingItems
  >
> {
  return inSession(ctx) ? subjectOf(state, ctx, asked) : refuse("not_a_session");
}
