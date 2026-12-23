// One sign-in in a provider's own program, in an object of its own: the files the program keeps it in, sealed, and the
// code its page gave, sealed until the program takes it. It knows whom it serves by a digest alone, and answers nothing
// opened: what it lends is opened only by the code that hands it to the program's container.

import type { ProgramSignInName } from "../contract.ts";
import type { ProgramSignInObject } from "./deps.ts";
import { LAPSE_MS, TOKEN_MAX } from "./limits.ts";
import { digestOf, type Sealer } from "./seal.ts";

/** `owner` is the digest of what opens the files; `ticket` that of the form's ticket, until a code came by it; `until`
 *  when the sign-in lapses, `null` once files are kept. */
type Kept = {
  readonly owner: string;
  readonly ticket: string | null;
  readonly code: string | null;
  readonly until: number | null;
};

const KEPT = "program-sign-in";
const FILES = "program-files";

/** What the code of one sign-in is sealed to. Who gives it by the form knows nothing of what opens the files. */
export const codeOwner = (signIn: ProgramSignInName): string => `program code ${signIn}`;

/** A code, or a key or token given as one: printable and with no space, so that it is typed as one line and nothing else. */
const isCode = (value: string): boolean => /^[\x21-\x7e]+$/.test(value) && value.length <= TOKEN_MAX;

const refused = <Code extends string>(code: Code) => ({ ok: false, code }) as const;

/** Takes the object's own storage, and returns the sign-in kept there, with what its alarm does. */
export function programSignInOver(
  storage: DurableObjectStorage,
  { sealer, now }: { readonly sealer: Sealer; readonly now: () => number },
): ProgramSignInObject & { alarm(): Promise<void> } {
  const end = async (): Promise<void> => {
    await Promise.all([storage.deleteAll(), storage.deleteAlarm()]);
  };
  /** What is kept, but where its time is up, which the alarm may be late to see. */
  const standing = async (): Promise<Kept | null> => {
    const kept = await storage.get<Kept>(KEPT);
    if (kept === undefined) return null;
    if (kept.until === null || kept.until > now()) return kept;
    await end();
    return null;
  };

  return {
    async begin(signIn, owner, takesCode) {
      const ticket = takesCode ? await sealer.slip("program", { signIn }) : null;
      const digest = ticket === null ? null : await digestOf(ticket);
      const until = now() + LAPSE_MS;
      await end();
      await Promise.all([
        storage.put<Kept>(KEPT, { owner, ticket: digest, code: null, until }),
        storage.setAlarm(until),
      ]);
      return { ticket };
    },

    async give(signIn, ticket, code) {
      const digest = await digestOf(ticket);
      const sealed = isCode(code) ? await sealer.seal(codeOwner(signIn), "program-code", code) : null;
      // From this read to what is kept nothing but storage is waited for, so no second use of the ticket comes between.
      const kept = await storage.get<Kept>(KEPT);
      if (kept === undefined || kept.ticket !== digest) return refused("ticket-unknown");
      if (kept.until !== null && kept.until <= now()) return refused("ticket-lapsed");
      if (sealed === null) return refused("token-malformed");
      await storage.put<Kept>(KEPT, { ...kept, ticket: null, code: sealed });
      return { ok: true };
    },

    async state() {
      const kept = await standing();
      return kept && { code: kept.code !== null, files: kept.until === null };
    },

    async takeCode(owner) {
      const kept = await standing();
      if (kept === null || kept.owner !== owner || kept.code === null) return null;
      await storage.put<Kept>(KEPT, { ...kept, code: null });
      return kept.code;
    },

    async lend(owner) {
      const kept = await standing();
      if (kept === null || kept.owner !== owner) return null;
      return { sealed: (await storage.get<string>(FILES)) ?? null };
    },

    async keep(owner, sealed) {
      const kept = await standing();
      if (kept === null || kept.owner !== owner) return false;
      await Promise.all([
        storage.put({ [KEPT]: { ...kept, ticket: null, code: null, until: null } satisfies Kept, [FILES]: sealed }),
        storage.deleteAlarm(),
      ]);
      return true;
    },

    end,

    // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
    async alarm() {
      const kept = await standing();
      if (kept !== null && kept.until !== null) await storage.setAlarm(kept.until);
    },
  };
}
