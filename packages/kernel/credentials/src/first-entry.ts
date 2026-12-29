// Letting an administrator in by whoever holds the hosting account: once a team's copy is put back, since no password
// travels, and in a team at work, where one lost every other way in. Each is given a reset link, as its member's own.
import type { CustodyReader } from "@civicsmith/kernel-authority";
import type { Instant } from "@civicsmith/kernel-grammar";
import { joinTransaction, sql } from "@civicsmith/kernel-store";
import type { CredentialsRoot, FirstEntry } from "../contract.ts";
import { Credentials } from "./credentials.ts";
import { OPERATOR } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { openLink } from "./passwords.ts";
import { RESET_LINKS } from "./tables.ts";

// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
export function firstEntry(root: CredentialsRoot, custody: CustodyReader): FirstEntry {
  const cr = Credentials.of(root);
  return Object.freeze<FirstEntry>({
    choices: () => {
      const { administrators, founder } = custody();
      const waiting = administrators.filter((one) => cr.password(one) === null);
      return {
        founder: waiting.find((one) => one === founder) ?? null,
        others: waiting.filter((one) => one !== founder),
      };
    },
    letIn: (tx, ctx, member) =>
      custody().administrators.includes(member)
        ? accept(openLink(cr, joinTransaction(tx, cr.store), member, ctx.caller))
        : refuse("administrator_absent"),
    entered: (member) =>
      cr
        .rows(
          sql`SELECT closed_at FROM ${RESET_LINKS} WHERE member = ${member} AND issued_by = ${OPERATOR}
            AND state = 'used' ORDER BY closed_at`,
        )
        .map((row) => row.closed_at as Instant),
  });
}
