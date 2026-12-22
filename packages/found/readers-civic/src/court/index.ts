// The register readers, one per publishing system, and the size bound every page is held to.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { OverLimit, RegisterDetection, RegisterKind, RegisterPage, RegisterReading } from "../../contract.ts";
import { overLimit } from "../shared.ts";
import * as courtlistener from "./courtlistener.ts";
import * as cpuc from "./cpuc.ts";
import * as ecourt from "./ecourt.ts";

export { compareRegisters, sealingOf } from "./common.ts";

export const MAX_REGISTER_CHARS: number = readBounds.monitoring.docket_read_bytes.standard;

const READERS: Readonly<
  Record<
    RegisterKind,
    {
      detect(page: RegisterPage, j: Jurisdiction): RegisterDetection;
      read(page: RegisterPage, j: Jurisdiction): RegisterReading;
    }
  >
> = { courtlistener_docket: courtlistener, cpuc_proceeding: cpuc, ecourt_roa: ecourt };

function over(page: RegisterPage): OverLimit | null {
  const n = typeof page?.text === "string" ? page.text.length : 0;
  return n > MAX_REGISTER_CHARS ? overLimit("limit.monitoring.docket_read_bytes", MAX_REGISTER_CHARS, n) : null;
}

export function detectRegister(kind: RegisterKind, page: RegisterPage, j: Jurisdiction): RegisterDetection {
  const o = over(page);
  return o ? { match: false, ...o } : READERS[kind].detect(page, j);
}

export function readRegister(kind: RegisterKind, page: RegisterPage, j: Jurisdiction): RegisterReading | OverLimit {
  return over(page) ?? READERS[kind].read(page, j);
}
