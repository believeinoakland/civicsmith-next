// Starting this package: until its code moves here, its handle is fetch's own.
import type * as C from "../contract.ts";

export const startAttestations: typeof C.startAttestations = ({ fetching }) => ({ ok: true, value: fetching });
