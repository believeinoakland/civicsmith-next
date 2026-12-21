// Declaring a kind of work, and the request ids work makes and reads back.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { describeOp, type Op, type OpDescription } from "@civicsmith/kernel-ops";
import type {
  Proposed,
  WorkKind,
  WorkKindMalformed,
  WorkKindName,
  WorkReceiverClosed,
  WorkRequestId,
  WorkRequestIdMalformed,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

/** Lower-case words of `[a-z0-9]` joined by underscores, as a kind's name is written. */
const WORDS = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** A request id: `work-` and 32 lower-case hexadecimal characters, 128 bits drawn from the randomness given. */
const REQUEST_ID = /^work-[0-9a-f]{32}$/;
const REQUEST_ID_BYTES = 16;

/** A kind of work at run time: its name, its receiving op as described, and whether accepting vouches. */
export class DeclaredKind {
  readonly name: WorkKindName;
  readonly receiver: OpDescription;
  readonly vouches: boolean;

  constructor(name: WorkKindName, receiver: OpDescription, vouches: boolean) {
    this.name = name;
    this.receiver = receiver;
    this.vouches = vouches;
    Object.freeze(this);
  }

  /** Returns the value as a kind of work, or throws: one not made by `declareWorkKind` is a defect. */
  static of(value: unknown): DeclaredKind {
    if (value instanceof DeclaredKind) return value;
    throw new TypeError("work: a kind of work is made only by declareWorkKind");
  }

  /** Whether two kinds name the same work: the same name, received by the same op, vouching alike. */
  same(other: DeclaredKind): boolean {
    return (
      this.name === other.name &&
      this.receiver.name === other.receiver.name &&
      this.receiver.owner === other.receiver.owner &&
      this.vouches === other.vouches
    );
  }
}

// The receiver's type admits only an op that proposes; the nature is read again here because a cast can defeat the
// type, and an authored op named as a receiver would route a member's act.
// The receiver must admit the member's class and the assistant's, since the route that does the work sends the result
// as its own caller; one that admits only one of them would be found out only at delivery.
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export function declareWorkKind<Q extends JsonValue, P extends JsonValue>(
  name: string,
  receiver: Op<Proposed<P>, JsonValue, string, "propose">,
  vouches: boolean,
): Outcome<WorkKind<Q, P>, WorkKindMalformed | WorkReceiverClosed> {
  const description = describeOp(receiver);
  if (description.nature !== "propose") throw new TypeError("work: a kind's receiver is an op that proposes");
  if (typeof vouches !== "boolean") throw new TypeError("work: a kind states whether accepting it vouches");
  if (typeof name !== "string" || !WORDS.test(name)) return refuse("work_kind_malformed");
  if (!description.classes.includes("interface") || !description.classes.includes("assistant"))
    return refuse("work_receiver_closed");
  return accept(new DeclaredKind(name as WorkKindName, description, vouches) as unknown as WorkKind<Q, P>);
}

export function parseWorkRequestId(value: unknown): Outcome<WorkRequestId, WorkRequestIdMalformed> {
  if (typeof value !== "string" || !REQUEST_ID.test(value)) return refuse("work_request_id_malformed");
  return accept(value as WorkRequestId);
}

/** Draws a new request id from the randomness given. */
export function drawRequestId(randomness: { fill(bytes: Uint8Array): void }): WorkRequestId {
  const bytes = new Uint8Array(REQUEST_ID_BYTES);
  randomness.fill(bytes);
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return `work-${hex}` as WorkRequestId;
}
