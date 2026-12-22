// The register readers, one per publishing system, and the size bound every page is held to.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  OverLimit,
  RegisterDetection,
  RegisterKind,
  RegisterPage,
  RegisterReading,
  Sealing,
} from "../../contract.ts";
import { isObj, overLimit, utf8Length } from "../shared.ts";
import { sealingOf as sealingIn, sealingWords } from "./common.ts";
import * as courtlistener from "./courtlistener.ts";
import * as cpuc from "./cpuc.ts";
import * as ecourt from "./ecourt.ts";

export { compareRegisters } from "./common.ts";

/** Whether a row's text states a document sealed or unsealed, in the jurisdiction's words for it. */
export const sealingOf = (text: string | null, j: Jurisdiction): Sealing => sealingIn(text, sealingWords(j));

export const MAX_REGISTER_BYTES: number = readBounds.monitoring.docket_read_bytes.standard;

const READERS: Readonly<
  Record<
    RegisterKind,
    {
      detect(page: RegisterPage, j: Jurisdiction): RegisterDetection;
      read(page: RegisterPage, j: Jurisdiction): RegisterReading;
    }
  >
> = { courtlistener_docket: courtlistener, cpuc_proceeding: cpuc, ecourt_roa: ecourt };

// A page as given, or an empty one for anything that is not a page, so that a missing page reads as no register,
// never an exception.
const pageOf = (page: unknown): RegisterPage => (isObj(page) ? (page as unknown as RegisterPage) : { text: "" });

// The page's UTF-8 bytes against the docket-read limit, a byte limit, stated in bytes.
function over(page: RegisterPage): OverLimit | null {
  const n = typeof page.text === "string" ? utf8Length(page.text) : 0;
  return n > MAX_REGISTER_BYTES ? overLimit("limit.monitoring.docket_read_bytes", MAX_REGISTER_BYTES, n) : null;
}

export function detectRegister(kind: RegisterKind, page: RegisterPage, j: Jurisdiction): RegisterDetection {
  const p = pageOf(page);
  const o = over(p);
  return o ? { match: false, ...o } : READERS[kind].detect(p, j);
}

export function readRegister(kind: RegisterKind, page: RegisterPage, j: Jurisdiction): RegisterReading | OverLimit {
  const p = pageOf(page);
  return over(p) ?? READERS[kind].read(p, j);
}
