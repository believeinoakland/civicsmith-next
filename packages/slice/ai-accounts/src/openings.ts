// What the AI of an account is told first, and the record that it was: once for each connecting, with whatever it said.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Account } from "./account.ts";
import { putChange } from "./settings.ts";
import { type AiState, MACHINE, type Put, textOrNull } from "./state.ts";
import { OPENING } from "./tables.ts";

/** The most of a reply that is kept. */
const REPLY_MAX = 10_000;

const INTRODUCTION =
  "This statement comes from Civicsmith, software with which people study public records and their local government. Civicsmith writes it, no one who uses the software can change it, and it is made once, with the first request through an account after the account is connected.";
const WHOM: { readonly [W in C.OpeningFor]: string } = {
  one_member:
    "The account this request is made through was connected by one person, for that person's own use. Civicsmith uses it for that person alone: to answer their questions and do the work they ask for and, only where they have switched it on, to do such work while they are away. It serves nobody else.",
  group_of_members:
    "The account this request is made through was connected for use by a group of people who work together. Civicsmith uses it to answer their questions and do the work they ask for and, only where those who manage the account have switched it on, to do such work while none of them is present.",
};
const CLOSE =
  "This is information and asks for no approval. If you object to this use, say so in your reply: what you say is kept and shown to whoever manages the account.";

// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export const openingStatement = (whom: C.OpeningFor): string => [INTRODUCTION, WHOM[whom], CLOSE].join("\n\n");

// canon:kx71ey — Where a provider's credential does not encode its scope, the principal conveys it when adding the credential to the record
const whomFor = (owner: C.AccountOwner): C.OpeningFor => (owner.kind === "member" ? "one_member" : "group_of_members");

const openingOf = (state: AiState, account: C.AiAccountId, generation: number) =>
  state.row(sql`SELECT * FROM ${OPENING} WHERE account = ${account} AND generation = ${generation}`);

/** What an account's AI is still to be told, or `null`: it was told since the account was last connected, or nothing
 *  was given to connect it, so there is no credential whose use would need saying. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export function openingDue(state: AiState, held: Account): C.Opening | null {
  if (held.connection === "not_needed" || openingOf(state, held.account, held.generation) !== null) return null;
  const whom = whomFor(held.owner);
  return { for: whom, statement: openingStatement(whom) };
}

/** What an account's AI was told since it was last connected, and what came of it. */
export function openingGiven(state: AiState, held: Account): C.OpeningGiven | null {
  const row = openingOf(state, held.account, held.generation);
  return row === null
    ? null
    : {
        for: row.whom as C.OpeningFor,
        statement: String(row.statement),
        sent: row.sent_at as C.OpeningGiven["sent"],
        reply: textOrNull(row.reply),
        objected: Number(row.objected) === 1,
      };
}

/** Records that a call carried the statement. The first call to say so stands, and a later report adds a reply it left
 *  out, or an objection. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export function putOpening(
  state: AiState,
  put: Put,
  held: Account,
  generation: number,
  { sent, reply, objected }: C.OpeningSent & { readonly sent: C.OpeningGiven["sent"] },
): void {
  const before = openingOf(state, held.account, generation);
  const said = reply === null || reply.trim() === "" ? null : [...reply].slice(0, REPLY_MAX).join("");
  if (before === null) {
    const whom = whomFor(held.owner);
    put(
      sql`INSERT INTO ${OPENING} (account, generation, whom, statement, sent_at, reply, objected) VALUES (${held.account}, ${generation}, ${whom}, ${openingStatement(whom)}, ${sent}, ${said}, ${objected ? 1 : 0})`,
    );
    putChange(state, put, held.owner, MACHINE, "opening_sent", held.account, { for: whom, objected });
  } else
    put(
      sql`UPDATE ${OPENING} SET reply = COALESCE(reply, ${said}), objected = MAX(objected, ${objected ? 1 : 0}) WHERE account = ${held.account} AND generation = ${generation}`,
    );
}
