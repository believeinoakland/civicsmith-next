// What the AI of an account is told first, and the record that it was, for each connecting, with whatever it said.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { AccountsHeld } from "../contract.ts";
import type { Account } from "./account.ts";
import { loansOf } from "./loans.ts";
import { keyOf } from "./owners.ts";
import { MACHINE, type Put, textOrNull } from "./running.ts";
import { putChange } from "./settings.ts";
import type { AiState } from "./state.ts";
import { ACCOUNT, OPENING } from "./tables.ts";

/** The most of a reply that is kept. */
const REPLY_MAX = 10_000;

const AGAIN = "if the account later comes to serve more people";
const INTRODUCTION =
  "This statement comes from Civicsmith, software with which people study public records and their local government. Civicsmith writes it, no one who uses the software can change it, and it is made with the first request through an account after the account is connected, and again ";
const WHOM: { readonly [W in C.OpeningFor]: string } = {
  one_member:
    "The account this request is made through was connected by one person, for that person's own use. Civicsmith uses it for that person alone: to answer their questions and do the work they ask for and, only where they have switched each of these on, to suggest things they did not ask for, to explore questions of theirs that seem worth a closer look, and to do such work while they are away. It serves nobody else.",
  group_of_members:
    "The account this request is made through serves a group of people who work together: it was connected for their use, or one of them connected it and has since let the others use it too. Civicsmith uses it to answer their questions and do the work they ask for; to suggest things they did not ask for, to those of them who have switched that on; and, only where those who manage the account have switched each of these on, to explore questions that seem worth a closer look and to do such work while none of them is present.",
};
/** What is said of the looks through documents limited to some projects, which accounts serve unless they are switched
 *  off. An account's AI that was told before this was said is told again ahead of the first of them. */
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
const LOOKS: { readonly [W in C.OpeningFor]: string } = {
  one_member:
    "Besides these, the account may be used, while they are away, to read documents that they keep to some of their projects beside questions that other projects ask, and to say which of those questions a document bears on, which only they are told. With a subscription it is so used only where they have switched that on, and with any other account unless they have switched it off.",
  group_of_members:
    "Besides these, and unless those who manage the account have switched it off, it may be used, while none of the group is present, to read documents that one of them keeps to some projects beside questions that other projects ask, and to say which of those questions a document bears on, which only the one who holds the document is told.",
};
const CLOSE =
  "This is information and asks for no approval. If you object to this use, say so in your reply: what you say is kept and shown to whoever manages the account.";

// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export const openingStatement = (whom: C.OpeningFor): string =>
  [
    `${INTRODUCTION}${AGAIN}, or before it is first used in a way that it was not told of.`,
    WHOM[whom],
    LOOKS[whom],
    CLOSE,
  ].join("\n\n");
/** The statement as it read before it told of those looks, which a call sent by the release before carried. */
const statementBefore = (whom: C.OpeningFor): string => [`${INTRODUCTION}${AGAIN}.`, WHOM[whom], CLOSE].join("\n\n");

// canon:kx71ey — Where a provider's credential does not encode its scope, the principal conveys it when adding the credential to the record
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
const whomFor = (state: AiState, held: Account): C.OpeningFor =>
  held.owner.kind === "member" && loansOf(state, held).length === 0 ? "one_member" : "group_of_members";

/** The statement that says all the other does and more. */
const WIDER: C.OpeningFor = "group_of_members";

/** The call that tells most of what came of the statements made for one connecting, or of the one for `whom` alone;
 *  `null` where none carried it. It is one whose AI objected; else one that carried the statement for a group; else the
 *  first whose AI replied, one that told of the looks through limited documents before one that didn't. `looks` keeps to
 *  those that did, or that didn't. A reply is so always the one its call had. */
function openingOf(
  state: AiState,
  account: C.AiAccountId,
  generation: number,
  whom: C.OpeningFor | null = null,
  looks: boolean | null = null,
): C.OpeningGiven | null {
  const of = looks === null ? null : looks ? 1 : 0;
  const row = state.row(
    sql`SELECT * FROM ${OPENING} WHERE account = ${account} AND generation = ${generation} AND (${whom} IS NULL OR whom = ${whom})
        AND (${of} IS NULL OR (instr(statement, ${LOOKS.one_member}) + instr(statement, ${LOOKS.group_of_members}) > 0) = ${of})
      ORDER BY objected DESC, whom = ${WIDER} DESC, instr(statement, ${LOOKS.one_member}) + instr(statement, ${LOOKS.group_of_members}) > 0 DESC, reply IS NULL, sent_at, rowid LIMIT 1`,
  );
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

/** What an account's AI is still to be told, or `null`: it was told since the account was last connected, or nothing
 *  was given to connect it, so there is no credential whose use would need saying. One told that an account serves one
 *  member is told again once it is lent; and one told before the statement spoke of the looks through limited documents,
 *  ahead of the first of those. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export function openingDue(state: AiState, held: Account, use: C.AiUse): C.Opening | null {
  if (held.connection === "not_needed") return null;
  const whom = whomFor(state, held);
  const of = use === "limited_look" ? true : null;
  const isTold = [whom, WIDER].some((one) => openingOf(state, held.account, held.generation, one, of) !== null);
  if (isTold) return null;
  return { for: whom, statement: openingStatement(whom) };
}

/** What an account's AI was told since it was last connected, and what came of it. */
export const openingGiven = (state: AiState, held: Account): C.OpeningGiven | null =>
  openingOf(state, held.account, held.generation);

/** Every objection to the use of an owner's accounts, by the connecting and the statement it was made to: of an account
 *  connected again or removed since too, for its owner is still to be told. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export const objectionsTo = (state: AiState, owner: C.AccountOwner) =>
  state
    .rows(
      sql`SELECT account, generation, whom, instr(statement, ${LOOKS.one_member}) + instr(statement, ${LOOKS.group_of_members}) > 0 AS looks, MIN(sent_at) AS first FROM ${OPENING} WHERE objected = 1 AND account IN (SELECT account FROM ${ACCOUNT} WHERE owner = ${keyOf(owner)}) GROUP BY account, generation, whom, looks ORDER BY first, account, generation, whom, looks`,
    )
    .flatMap((row) => {
      const [account, generation] = [row.account as C.AiAccountId, Number(row.generation)];
      const toldOfLooks = Number(row.looks) === 1;
      const opening = openingOf(state, account, generation, row.whom as C.OpeningFor, toldOfLooks);
      return opening === null ? [] : [{ account, generation, opening, toldOfLooks }];
    });

/** Records that a call carried the statement on the connecting it presented. A later report of the same call adds a
 *  reply it left out, or an objection. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export function putOpening(
  state: AiState,
  put: Put,
  held: Account,
  { hold, call, connecting, at, for: whom, toldOfLooks, reply, objected }: Parameters<AccountsHeld["noteOpening"]>[1],
): void {
  const statement = toldOfLooks ? openingStatement(whom) : statementBefore(whom);
  const isFirst =
    state.row(
      sql`SELECT 1 AS held FROM ${OPENING} WHERE account = ${held.account} AND generation = ${connecting} AND whom = ${whom} AND statement = ${statement} LIMIT 1`,
    ) === null;
  const said = reply === null || reply.trim() === "" ? null : [...reply].slice(0, REPLY_MAX).join("");
  put(
    sql`INSERT INTO ${OPENING} (account, generation, hold, call, whom, statement, sent_at, reply, objected) VALUES (${held.account}, ${connecting}, ${hold}, ${call}, ${whom}, ${statement}, ${at}, ${said}, ${objected ? 1 : 0})
      ON CONFLICT (account, generation, hold, call) DO UPDATE SET reply = COALESCE(reply, excluded.reply), objected = MAX(objected, excluded.objected)`,
  );
  if (isFirst) putChange(state, put, held.owner, MACHINE, "opening_sent", held.account, { for: whom, objected });
}
