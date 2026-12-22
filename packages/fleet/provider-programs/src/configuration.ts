// What an installation sets for the worker, read by the worker itself and by the programs that bundle and install it.

import type { ProgramsConfiguration } from "../contract.ts";
import { rows } from "./programs.ts";

/** The binding of a program's door to the keyholder: `KEYHOLDER_GROK_BUILD` for `grok-build`. */
export const doorOf = (program: string): string => `KEYHOLDER_${program.toUpperCase().replaceAll("-", "_")}`;

export const programsConfiguration: ProgramsConfiguration = Object.freeze({
  signIns: "SIGN_INS",
  signInClass: "SignIn",
  keyholder: "KEYHOLDER",
  doors: rows.map(({ program }) => ({ program, binding: doorOf(program) })),
  programs: "PROGRAMS",
  version: "VERSION",
  invocationLogs: false,
});
