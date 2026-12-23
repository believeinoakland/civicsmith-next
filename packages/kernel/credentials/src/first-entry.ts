// Letting the first administrator in once a team's copy is put back: no password travels, so whoever put it back is
// given one reset link, for one of the administrators the copy has, and nothing more once one of them has a password.
import type { CustodyReader } from "@civicsmith/kernel-authority";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, joinTransaction, sql } from "@civicsmith/kernel-store";
import type { CredentialsRoot, FirstEntry } from "../contract.ts";
import { Credentials, exec } from "./credentials.ts";
import { accept, refuse } from "./outcome.ts";
import { openLink } from "./passwords.ts";
import { RESET_LINKS } from "./tables.ts";

// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
export function firstEntry(root: CredentialsRoot, custody: CustodyReader): FirstEntry {
  const cr = Credentials.of(root);
  const isEntered = (): boolean => custody().administrators.some((one) => cr.password(one) !== null);
  // The founder, where they still administer the team; otherwise whoever does.
  const eligible = (): readonly Actor[] => {
    const { administrators, founder } = custody();
    return founder !== null && administrators.includes(founder) ? [founder] : administrators;
  };
  return Object.freeze<FirstEntry>({
    choices: () => (isEntered() ? [] : eligible()),
    letIn: (tx, ctx, member) => {
      if (isEntered()) return refuse("already_entered");
      if (!custody().administrators.includes(member)) return refuse("administrator_absent");
      if (!eligible().includes(member)) return refuse("founder_first");
      const own = joinTransaction(tx, cr.store);
      // One at most is open, whomever it was for.
      exec(
        own,
        sql`UPDATE ${RESET_LINKS} SET state = 'withdrawn', closed_by = ${ctx.caller}, closed_at = ${cr.now()}
          WHERE state = 'open'`,
      );
      return accept(openLink(cr, own, member, ctx.caller));
    },
    entered: (member) => {
      const used = cr.one(
        sql`SELECT closed_at FROM ${RESET_LINKS} WHERE member = ${member} AND state = 'used' ORDER BY closed_at LIMIT 1`,
      );
      return used === null ? null : (used.closed_at as Instant);
    },
  });
}
