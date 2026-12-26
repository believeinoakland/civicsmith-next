// The parts of a case drawn from the shared record beside its findings: its documents, its calculations, the conflicts
// it discloses, its timeline, and what was searched.
//
// Not written yet: each answers `null`, by which the part is unread and wanted, and no case has a text. What each has
// to do stands in the package's CLAUDE.md, "Left to write".
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { ChainMade } from "./chain.ts";
import type { Making } from "./making.ts";

type Made<Part extends keyof CaseDocument> = Promise<CaseDocument[Part] | null>;
export const materialsStated = async (_: Making): Made<"materials"> => null;
export const calculationsStated = async (_: Making): Made<"calculations"> => null;
export const contradictionsStated = async (_: Making, _chain: ChainMade): Made<"contradictions"> => null;
export const timelineStated = async (_: Making): Made<"timeline"> => null;
export const searchedStated = async (_: Making): Made<"searched"> => null;
