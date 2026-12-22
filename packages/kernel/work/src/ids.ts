// The ids work makes and reads back: a request's, a proposal's and a machine draft's, each a word and 32 lower-case
// hexadecimal characters, 128 bits drawn from the randomness given, so none can be guessed or counted.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type {
  DraftId,
  WorkProposalId,
  WorkProposalIdMalformed,
  WorkRequestId,
  WorkRequestIdMalformed,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

type Randomness = { fill(bytes: Uint8Array): void };

const REQUEST_ID = /^work-[0-9a-f]{32}$/;
const PROPOSAL_ID = /^proposal-[0-9a-f]{32}$/;
const DRAFT_ID = /^draft-[0-9a-f]{32}$/;
const ID_BYTES = 16;

function draw(word: string, randomness: Randomness): string {
  const bytes = new Uint8Array(ID_BYTES);
  randomness.fill(bytes);
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return `${word}-${hex}`;
}

export const drawRequestId = (randomness: Randomness): WorkRequestId => draw("work", randomness) as WorkRequestId;

export const drawProposalId = (randomness: Randomness): WorkProposalId =>
  draw("proposal", randomness) as WorkProposalId;

export const drawDraftId = (randomness: Randomness): DraftId => draw("draft", randomness) as DraftId;

export function parseWorkRequestId(value: unknown): Outcome<WorkRequestId, WorkRequestIdMalformed> {
  if (typeof value !== "string" || !REQUEST_ID.test(value)) return refuse("work_request_id_malformed");
  return accept(value as WorkRequestId);
}

export function parseWorkProposalId(value: unknown): Outcome<WorkProposalId, WorkProposalIdMalformed> {
  if (typeof value !== "string" || !PROPOSAL_ID.test(value)) return refuse("work_proposal_id_malformed");
  return accept(value as WorkProposalId);
}

/** The value as a draft's id, or `null` where it is not in the form `drawDraftId` makes. */
export const draftIdOf = (value: unknown): DraftId | null =>
  typeof value === "string" && DRAFT_ID.test(value) ? (value as DraftId) : null;
