// Starting this package: until its code moves here, its handle is fetch's own.
import type * as C from "../contract.ts";

export const startMemberSignIns: typeof C.startMemberSignIns = ({ fetching }) => ({ ok: true, value: fetching });
