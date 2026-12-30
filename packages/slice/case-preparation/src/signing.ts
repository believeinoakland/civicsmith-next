// What the package that signs a prepared case is given of it: the case whole, what it withholds, every check run again,
// the last look, and each file its text states. All but what it withholds is for whoever prepared it, in their session.
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readCaseDocument } from "@civicsmith/slice-case-document";
import { bytesOf } from "@civicsmith/slice-case-evidence";
import type * as C from "../contract.ts";
import { type Held, isOpen, keptOf } from "./held.ts";
import { againstOf, judgedNow, settled, weigh } from "./settling.ts";
import { reached, shownOf } from "./shown.ts";
import { pieces, State } from "./state.ts";
import { WITHHELD } from "./tables.ts";
import { accept, fromJson, refuse, text } from "./values.ts";
import { secretOf, veiled } from "./veil.ts";
import { toldOf } from "./voiding.ts";

const UNTOLD: C.HeldState = { is: "undetermined" };

/** The door of `shown.ts` for what is given another package: a call that is no member's session is answered as one for
 *  a case that doesn't exist. */
function doorOf<A extends "owner" | "preparer">(
  state: State,
  ctx: CallContext,
  { project, preparation }: { readonly project: unknown; readonly preparation: unknown },
  as: A,
): Outcome<Held, C.PreparationUnknown | "not_an_owner" | (A extends "preparer" ? C.PreparedByAnother : never)>;
function doorOf(
  state: State,
  ctx: CallContext,
  { project, preparation }: { readonly project: unknown; readonly preparation: unknown },
  as: "owner" | "preparer",
): Outcome<Held, C.PreparationUnknown | "not_an_owner" | C.PreparedByAnother> {
  if (!text(project) || !text(preparation)) return refuse("preparation_unknown");
  const named = { project: String(project), preparation: String(preparation) };
  const door = as === "owner" ? reached(state, ctx, named, "owner") : reached(state, ctx, named, "preparer");
  if (door.ok) return door;
  return refuse(door.code === "not_a_session" ? "preparation_unknown" : door.code);
}

// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const preparedFor: typeof C.preparedFor = (preparing, ctx, project, preparation) => {
  const state = State.of(preparing);
  const door = doorOf(state, ctx, { project, preparation }, "preparer");
  if (!door.ok) return door;
  const { state: stands, unseen, owners: _, ...shown } = shownOf(state, ctx, door.value);
  const { text: words, sha256 } = door.value;
  // One who may no longer see all of it is not whom the text attests for, whatever the feeds have told by now.
  if (stands.is !== "held" || unseen || words === null) return refuse("not_held");
  const read = readCaseDocument(words);
  return read.ok ? accept({ ...shown, sha256, project, text: words, document: read.value }) : refuse("not_held");
};

// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:8ghvb1 — Undetermined is a first-class answer
export const preparedWithheld: typeof C.preparedWithheld = (preparing, ctx, project, preparation) => {
  const state = State.of(preparing);
  const door = doorOf(state, ctx, { project, preparation }, "owner");
  if (!door.ok) return door;
  const { state: stands, unseen, findings } = shownOf(state, ctx, door.value);
  const { draft, preparation: of } = door.value;
  const kept = pieces(state, WITHHELD, draft.project, of);
  const secret = secretOf(state, draft.project, of);
  const withheld = kept === null || secret === null ? null : fromJson<Sha256Hex[]>(veiled(secret, "withheld", kept));
  return accept({ stands, findings: findings.map((one) => one.finding), unseen, withheld });
};

// canon:36t8tj — The checks before signing
// canon:8ghvb1 — Undetermined is a first-class answer
export const recheck: typeof C.recheck = async (preparing, ctx, prepared) => {
  const state = State.of(preparing);
  const door = () => doorOf(state, ctx, prepared, "preparer");
  const first = door();
  if (!first.ok) return first;
  const { stands: stood } = toldOf(state, first.value);
  if (!isOpen(stood)) return refuse("not_held", { state: stood });
  const weighed = await weigh(state, ctx, first.value, door);
  if (!weighed.ok) return weighed;
  const { held, stands, against, faults, wants } = weighed.value;
  if (!isOpen(stands)) return refuse("not_held", { state: stands });
  if (against === null) return refuse("not_held", { state: UNTOLD });
  if (against.why.length > 0) return refuse("case_not_ready", { faults, wants });
  if (against.unread) return refuse("not_held", { state: UNTOLD, faults, wants });
  const at = state.instant();
  if (stands.is === "undetermined") settled(state, ctx, held, against.moved.mark);
  return accept({ at });
};

// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export const lastLook: typeof C.lastLook = (preparing, ctx, prepared) => {
  const state = State.of(preparing);
  const door = doorOf(state, ctx, prepared, "preparer");
  if (!door.ok) return door;
  const held = door.value;
  const { stands } = toldOf(state, held);
  const kept = keptOf(held);
  if (!isOpen(stands) || kept === null) return refuse("not_held", { state: stands });
  const { faults, moved } = judgedNow(state, ctx, kept, held.mark);
  const { why, unread } = againstOf(held, { faults, wants: [] }, moved);
  // Where anything was found to fail, that is told, whatever else could not be read.
  if (why.length > 0) return refuse("case_not_ready", { faults });
  if (unread || stands.is === "undetermined") return refuse("not_held", { state: UNTOLD, faults });
  return accept(true);
};

// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const readOwedFile: typeof C.readOwedFile = async (preparing, ctx, prepared, file, range) => {
  const state = State.of(preparing);
  /** The case, while its check is held: asked first, and again right before any byte is given. */
  const standing = () => {
    const door = doorOf(state, ctx, prepared, "preparer");
    if (!door.ok) return door;
    return toldOf(state, door.value).stands.is === "held" ? door : refuse("not_held");
  };
  const door = standing();
  if (!door.ok) return door;
  // By the files the text was composed with and no others, so an original left out is refused like a digest of nothing.
  const [first, ...others] = door.value.files.filter(({ sha256 }) => sha256 === file.sha256);
  if (first === undefined) return refuse("file_not_owed");
  let read = await bytesOf(state.given.evidencing, ctx, first, range);
  for (const other of others) if (!read.ok) read = await bytesOf(state.given.evidencing, ctx, other, range);
  const still = standing();
  return still.ok ? read : still;
};
