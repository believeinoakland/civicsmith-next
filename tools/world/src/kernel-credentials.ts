// Credentials, for whoever keeps a secret under them; and the two questions ops answer about a member: whether a key is
// theirs, and their own facts. A member is known here by name, so these two are answered from `w.here` and the keys made.

import { CREDENTIALS_PACKAGE, keyStanding, startCredentials } from "@civicsmith/kernel-credentials";
import { MEMBERS_PACKAGE, ownFacts } from "@civicsmith/kernel-members";
import { bindOpsPackage, createOps, provideOp } from "@civicsmith/kernel-ops";
import { starter, value } from "./world.ts";

export const credentialsOf = starter("kernel-credentials", (w) => {
  /** The keys each member has registered, by the member; `keys.ts` makes them. */
  const keys = new Map<string, Set<string>>();
  value(
    provideOp(
      w.holds(CREDENTIALS_PACKAGE).ops,
      keyStanding,
      async (_ctx, { member, key }) => {
        const accepted = keys.get(member)?.has(key) === true;
        return { ok: true, value: { accepted, why: accepted ? null : ("key_absent" as const) } };
      },
      null,
      null,
    ),
  );
  value(
    provideOp(
      w.holds(MEMBERS_PACKAGE).ops,
      ownFacts,
      async (ctx) => ({
        ok: true,
        value: {
          member: ctx.caller,
          administrator: w.here.members.get(ctx.caller)?.administers === true,
          cover: w.here.members.get(ctx.caller)?.cover ?? null,
        } as never,
      }),
      null,
      null,
    ),
  );
  const started = value(
    startCredentials(
      w.holds(CREDENTIALS_PACKAGE).store,
      // Over ops of its own, since its own acts are not what a slice's tests call.
      value(bindOpsPackage(createOps<string, string>(w.clock), CREDENTIALS_PACKAGE)),
      w.clock,
      w.randomness,
      undefined,
      "a seal key of these cases only, long enough",
    ),
  );
  return { ...started, keys };
});
