// The program host's client: its Worker's side of the door to the keyholder.

import type {
  KeyholderBinding,
  ProgramSignInAbsent,
  ProgramSignInMalformed,
  ProgramSignIns,
  ProgramUnknown,
} from "../contract.ts";
import { asker, giveOf, own, type Table } from "./client.ts";
import type { ProgramRequestName } from "./wire.ts";

const END: Table<ProgramSignInMalformed> = { "program-sign-in-malformed": true };
const BEGIN: Table<ProgramSignInMalformed | ProgramUnknown> = { ...END, "program-unknown": true };
const STATE: Table<ProgramSignInMalformed | ProgramSignInAbsent> = { ...END, "program-sign-in-absent": true };

export function programSignIns(binding: KeyholderBinding | null | undefined): ProgramSignIns {
  const ask = asker<ProgramRequestName>(binding);
  return {
    begin: async ({ signIn, member, holder, program, code }) =>
      own(await ask("begin", { signIn, member, holder, program, code }), BEGIN, (answer) => {
        const give = giveOf(answer.give);
        return give === null && (code || answer.give !== null) ? null : { ok: true as const, give };
      }),
    state: async (signIn) =>
      own(await ask("state", { signIn }), STATE, ({ code, files }) =>
        typeof code === "boolean" && typeof files === "boolean" ? { ok: true as const, code, files } : null,
      ),
    end: async (signIn) => own(await ask("end", { signIn }), END, () => ({ ok: true }) as const),
  };
}
