// A scan hold as its row keeps it, what it covers, and how it is shown.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Actor, Row } from "@civicsmith/kernel-store";
import type { HoldFinding, HoldId, HoldRelease, NoteId, ReleaseWord, ScanHold, WarningEnded } from "../contract.ts";
import type { SafetyState } from "./state.ts";
import { at, json, jsonOrNull, textOrNull } from "./values.ts";

/** A finding with every name of the engine that made it. */
export type Covered = HoldFinding & { readonly family: readonly string[] };

export type Hold = {
  readonly no: number;
  readonly hold: HoldId;
  readonly document: Id<string>;
  readonly file: Sha256Hex;
  readonly note: NoteId;
  readonly findings: readonly Covered[];
  readonly warning: boolean;
  readonly placed: Instant;
  /** When it last began to stand. */
  readonly since: number;
  readonly sinceAt: Instant;
  readonly state: "stands" | "released" | "ended";
  readonly word: ReleaseWord | null;
  readonly words: number;
  readonly released: HoldRelease | null;
  readonly ended: WarningEnded | null;
  readonly takenBack: ScanHold["takenBack"];
};

export const holdOf = (row: Row): Hold => ({
  no: Number(row.hold_no),
  hold: String(row.hold) as HoldId,
  document: String(row.document) as Id<string>,
  file: String(row.file) as Sha256Hex,
  note: String(row.note) as NoteId,
  findings: json(row.findings),
  warning: Number(row.warning) === 1,
  placed: String(row.placed) as Instant,
  since: Number(row.since),
  sinceAt: at(Number(row.since)),
  state: String(row.state) as Hold["state"],
  word:
    row.word_by === null
      ? null
      : {
          by: String(row.word_by) as Actor,
          at: String(row.word_at) as Instant,
          reason: textOrNull(row.word_reason) ?? "",
        },
  words: Number(row.words),
  released: jsonOrNull(row.released),
  ended: jsonOrNull(row.ended),
  takenBack: json(row.taken_back),
});

export const isSameEngine = (a: readonly string[], b: readonly string[]): boolean => a.some((name) => b.includes(name));

/** Whether one of the holds covers what an engine said: its own finding by that name, or its warning by the name of a
 *  finding or a warning. */
// canon:psrxfs — A release covers only the findings its hold named; a new finding places a new hold
export const isCovered = (
  holds: readonly Hold[],
  { family, is, name }: { readonly family: readonly string[]; readonly is: HoldFinding["is"]; readonly name: string },
): boolean =>
  holds.some(({ findings }) =>
    findings.some(
      (one) => one.name === name && (one.is === "found" || is === "warned") && isSameEngine(one.family, family),
    ),
  );

/** The first word given for a hold's release, while its member is known to be in the team. */
// canon:a7gg5j — A hold is released by two different members, each with a reason
export const liveWord = (state: SafetyState, { word }: Hold): ReleaseWord | null =>
  word !== null && state.given.activeMember(word.by) === true ? word : null;

export const secondEngineMay = ({ findings }: Hold): boolean => findings.every(({ tool }) => tool === "clamav");

export const shown = (state: SafetyState, hold: Hold): ScanHold => ({
  hold: hold.hold,
  document: hold.document,
  file: hold.file,
  findings: hold.findings.map(({ family: _, ...finding }) => finding),
  warning: hold.warning,
  placed: hold.placed,
  stands: hold.state === "stands",
  word: hold.state === "stands" ? liveWord(state, hold) : null,
  released: hold.state === "released" ? hold.released : null,
  ended: hold.ended,
  takenBack: hold.takenBack,
  secondEngineMay: secondEngineMay(hold),
});
