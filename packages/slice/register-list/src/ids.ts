// The id kind of a register a member named. Opaque and with no slug: an id tells nothing of the name, which may be
// taken out later, nor how many there are.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";

const made = declareIdKind("NREG", "opaque", null, false);
if (!made.ok) throw new TypeError(`register-list: the id kind was refused (${made.code})`);
export const NAMED_REGISTER_ID: IdKind<"NREG"> = made.value;
