// Guides between teams: one of the team's as a file to give away, and another team's file held as a copy.
import {
  canonicalJson,
  type JsonValue,
  type Outcome,
  parseTeamSlug,
  type Sha256Hex,
  sha256,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type {
  CapabilityMissing,
  Guide,
  GuideBody,
  GuideFile,
  GuideFileUnreadable,
  GuideTextCode,
  SharedFor,
} from "../contract.ts";
import { type CodeOf, hold, record } from "./acts.ts";
import { bodyOf, find, guideOf, heldOf } from "./held.ts";
import { textRefusals } from "./judge.ts";
import { GUIDE_LIMITS } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { guideBody, isObject, keysAre, saidWithin } from "./shapes.ts";
import { first, mayContribute, type Refusals, teamsStands } from "./standing.ts";
import type { GuidesState } from "./state.ts";
import { GUIDE, STANDING } from "./tables.ts";

/** The field by which a file is known as a guide's, with the number of its form. */
const FORM = { civicsmith_guide: 1 } as const;

const fileOf = (body: GuideBody, team: TeamSlug | null): string =>
  canonicalJson({ ...FORM, guide: body as JsonValue, team });

/** What a file holds, or `null` where it is not, byte for byte, one `fileOf` writes. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
function fileRead(file: string): { readonly body: GuideBody; readonly team: TeamSlug | null } | null {
  if (file.length > GUIDE_LIMITS.file) return null;
  let value: unknown;
  try {
    value = JSON.parse(file);
  } catch {
    return null;
  }
  if (!isObject(value) || !keysAre(value, ["civicsmith_guide", "guide", "team"])) return null;
  const body = guideBody(value.guide);
  const team = value.team === null ? accept(null) : parseTeamSlug(value.team);
  if (body === null || !team.ok || fileOf(body, team.value) !== file) return null;
  return { body, team: team.value };
}

// ---- giving one away ----

type ShareArgs = { readonly guide: string; readonly for: SharedFor; readonly reason: string };

export function* shareRefusals(state: GuidesState, ctx: CallContext, args: ShareArgs) {
  yield* teamsStands(state, ctx, args.guide);
  const found = find(state, args.guide);
  // canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
  if (args.for === "civicsmith" && found !== null && "held" in found && found.held.purpose === "procedure")
    yield "library_holds_reading" as const;
  if (!saidWithin(args.reason, GUIDE_LIMITS.reason)) yield "text_malformed" as const;
}

/** Records the sharing, and answers the file: what the guide says and the team's name, and nothing of who wrote it. */
export const shareGuideRun = (
  state: GuidesState,
  ctx: CallContext,
  args: ShareArgs,
): Outcome<GuideFile, CodeOf<ReturnType<typeof shareRefusals>>> =>
  state.act<GuideFile, CodeOf<ReturnType<typeof shareRefusals>>>(ctx.caller, (tx) => {
    const refused = first(shareRefusals(state, ctx, args));
    if (refused !== null) return refuse(refused);
    const found = find(state, args.guide);
    const body = found === null ? null : bodyOf(found);
    if (body === null) throw new TypeError("guides: a guide judged the team's was not read");
    record(state, tx, ctx, args.guide, { did: "shared", for: args.for, reason: args.reason }, state.now());
    const file = fileOf(body, state.given.team());
    return accept({ file, digest: sha256(file) });
  });

// ---- bringing one in ----

/** The guide held from a file of that digest and not retired, or `null`. */
function heldFrom(state: GuidesState, digest: Sha256Hex) {
  const [row] = state.rows(
    sql`SELECT g.id FROM ${GUIDE} AS g JOIN ${STANDING} AS s ON s.guide = g.id WHERE g.digest = ${digest} AND s.state <> 'retired'`,
  );
  return row === undefined ? null : (heldOf(state, [String(row.id)])[0] ?? null);
}

type TakeInArgs = { readonly file: string };

export function* takeInRefusals(
  state: GuidesState,
  ctx: CallContext,
  { file }: TakeInArgs,
): Refusals<CapabilityMissing | GuideFileUnreadable | GuideTextCode> {
  yield* mayContribute(state, ctx);
  const read = fileRead(file);
  if (read === null) return yield "guide_file_unreadable";
  // A file already held is answered as it is, whatever its text would be judged now.
  if (heldFrom(state, sha256(file)) === null) yield* textRefusals(read.body, state.judges);
}

type TakenIn = { readonly guide: Guide; readonly already: boolean };

// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
export const takeInGuideRun = (
  state: GuidesState,
  ctx: CallContext,
  args: TakeInArgs,
): Outcome<TakenIn, CodeOf<ReturnType<typeof takeInRefusals>>> =>
  state.act<TakenIn, CodeOf<ReturnType<typeof takeInRefusals>>>(ctx.caller, (tx) => {
    const refused = first(takeInRefusals(state, ctx, args));
    if (refused !== null) return refuse(refused);
    const digest = sha256(args.file);
    const held = heldFrom(state, digest);
    if (held !== null)
      return accept({ guide: guideOf(state, { own: ctx.caller, assistant: false }, held), already: true });
    const read = fileRead(args.file);
    if (read === null) throw new TypeError("guides: a file judged readable was not read");
    const source = { origin: "another_team", team: read.team, digest } as const;
    return accept({ guide: hold(state, tx, ctx, read.body, source, null, null), already: false });
  });
