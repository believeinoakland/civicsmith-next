// The check on who a team says it is, as an administrator gives it. Pure.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type {
  GivenDescription,
  PublicUnwarned,
  TeamDescription,
  TeamKind,
  TeamKindUnknown,
  TeamTextMalformed,
  TeamTextOver,
} from "../contract.ts";

// canon:tb8wcx — Kinds of team
export const TEAM_KINDS: readonly TeamKind[] = Object.freeze([
  "professional",
  "issue_specific",
  "community",
  "catch_all",
] as const);

export const OWN_KIND_MAX = 120 as const;
export const TEAM_FOCUSES_MAX = 100 as const;
export const TEAM_FOCUS_MAX = 200 as const;
export const TEAM_PURPOSE_MAX = 100_000 as const;

/** Why a text is not kept, or `null` where it is. A lone surrogate has no UTF-8 form, so what is read back would differ
 *  from what was written. */
function refusalOf(text: string, most: number): TeamTextMalformed | TeamTextOver | null {
  if (text.trim() === "" || /\p{Surrogate}/u.test(text)) return "team_text_malformed";
  // A character is a code point, of two units at most: longer text is refused before its characters are counted.
  return text.length > most * 2 || [...text].length > most ? "team_text_over" : null;
}

/** Takes a description as given and returns it as recorded, `null` for one that says nothing, or refuses it. */
export function checkDescription(
  given: GivenDescription,
): Outcome<TeamDescription | null, TeamKindUnknown | TeamTextMalformed | TeamTextOver | PublicUnwarned> {
  const { ownKind, focus, purpose, seenBy = "members", warned = false } = given;
  const kinds = TEAM_KINDS.filter((kind) => given.kinds.includes(kind));
  // One not offered, or one named twice, leaves fewer kinds than were given.
  if (kinds.length !== given.kinds.length) return { ok: false, code: "team_kind_unknown" };
  if (focus.length > TEAM_FOCUSES_MAX) return { ok: false, code: "team_text_over" };
  if (new Set(focus).size !== focus.length) return { ok: false, code: "team_text_malformed" };
  const texts: readonly (readonly [string | null, number])[] = [
    [ownKind, OWN_KIND_MAX],
    ...focus.map((each) => [each, TEAM_FOCUS_MAX] as const),
    [purpose, TEAM_PURPOSE_MAX],
  ];
  for (const [text, most] of texts) {
    const code = text === null ? null : refusalOf(text, most);
    if (code !== null) return { ok: false, code };
  }
  if (kinds.length === 0 && ownKind === null && focus.length === 0 && purpose === null)
    return { ok: true, value: null };
  // canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
  if (seenBy === "public" && !warned) return { ok: false, code: "public_unwarned" };
  return { ok: true, value: { kinds, ownKind, focus: [...focus], purpose, seenBy } };
}
