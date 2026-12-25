// Starting this package.
import type { PublicDocket, PublicDocketStart } from "../contract.ts";

/** Answers publication's own handle, by which publication serves what this package passes on. */
export const startPublicDocket = ({ publication }: PublicDocketStart): PublicDocket => publication;
