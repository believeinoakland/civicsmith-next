// Between teams: a script given away as a file, another team's taken in, and the approval that makes it this team's.
import { canonicalJson, type Outcome, parseTeamSlug, type Sha256Hex, type TeamSlug } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Act, type ArgsOf, type CodesOf, digestOfText, held, note, notShared, words, write } from "./acts.ts";
import { cleaned, usable } from "./judge.ts";
import { actRefused, add, bodyOf, type State, standingOf } from "./state.ts";
import { BODY, REASON, STANDING } from "./tables.ts";
import { accept, body, fields, orNull, refuse, SCRIPT_LIMITS, text, textOf } from "./values.ts";

/** What a file says it is, so that no other JSON is read as one. */
const FORM = "civicsmith.wizard-script.1";
type Said = { readonly form: string; readonly team: TeamSlug | null; readonly script: C.ScriptBody };
/** A file: what it says, and the digest of that. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
type Filed = Said & { readonly digest: Sha256Hex };
const digestOfSaid = ({ form, team, script }: Said) => digestOfText(canonicalJson({ form, team, script }));

export const shareAct: Act<ArgsOf<typeof C.shareScript>, C.ScriptFile, CodesOf<typeof C.shareScript>> = {
  standing: notShared,
  judge(state, ctx, { script, version, reason }) {
    const refused = notShared(state, ctx, script);
    if (refused !== null) return refuse(refused);
    const one = held(state, script);
    const said = textOf(reason, SCRIPT_LIMITS.reason, true);
    const why = said.ok ? said.value : null;
    if (why === null) return refuse("text_malformed");
    const original = words(state, one, version);
    if (!original.ok) return original;
    const judged = usable(state, ctx, original.value, one.script);
    if (!judged.ok) return judged;
    return accept((tx) => {
      const n = note(state, tx, ctx, one.script, "shared", version);
      add(tx, REASON, { script: one.script, n, reason: why });
      const library = new Set(state.given.library().map(({ wizard }) => wizard));
      const steps = original.value.steps.map((step) => ({
        ...step,
        trip: step.trip !== null && library.has(step.trip) ? step.trip : null,
      }));
      const says: Said = { form: FORM, team: state.given.team(), script: { name: original.value.name, steps } };
      const filed: Filed = { ...says, digest: digestOfSaid(says) };
      const file = canonicalJson(filed);
      return { file, digest: digestOfText(file) };
    });
  },
};

const isFiled = fields({ form: (value) => value === FORM, team: orNull(text), script: body, digest: text });
/** What a file holds, or why it can't be taken in. */
function readFile(file: string): Outcome<Said, C.ScriptFileUnreadable | C.ScriptFileAltered> {
  const unreadable = refuse("script_file_unreadable");
  if (file.length > SCRIPT_LIMITS.file) return unreadable;
  let found: unknown;
  try {
    found = JSON.parse(file);
  } catch {
    return unreadable;
  }
  if (!isFiled(found)) return unreadable;
  const { form, team, script, digest } = found as Filed;
  if (digestOfSaid({ form, team, script }) !== digest) return refuse("script_file_altered");
  if (team === null) return accept({ form, team, script });
  const slug = parseTeamSlug(team);
  return slug.ok ? accept({ form, team: slug.value, script }) : unreadable;
}

export const takeInAct: Act<
  ArgsOf<typeof C.takeInScript>,
  { readonly script: C.ScriptId; readonly version: number; readonly already: boolean },
  CodesOf<typeof C.takeInScript>
> = {
  standing: null,
  judge(state, ctx, { file }) {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const filed = readFile(file);
    if (!filed.ok) return filed;
    const taken = cleaned(filed.value.script);
    if (!taken.ok) return taken;
    // The texts themselves are compared, since a digest kept for it would outlive the text it is of.
    const [same] = state.rows(
      sql`SELECT s.script FROM ${STANDING} s JOIN ${BODY} b ON b.script = s.script WHERE s.approved = 0 AND s.retired = 0 AND b.body = ${canonicalJson(taken.value)} LIMIT 1`,
    );
    if (same !== undefined)
      return accept(() => ({ script: String(same.script) as C.ScriptId, version: 1, already: true }));
    const judged = usable(state, ctx, taken.value, null);
    if (!judged.ok) return judged;
    return accept((tx) => ({
      ...write(state, tx, ctx, null, taken.value, { how: "taken_in", of: filed.value.team }),
      already: false,
    }));
  },
};

function notApprovable(state: State, ctx: CallContext, script: string) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refused;
  const one = standingOf(state, script);
  if (one === null) return "script_unknown";
  if (one.approved) return "script_approved";
  return bodyOf(state, one.script, one.newest) === null ? "script_words_gone" : null;
}
// canon:qb6wyp — A shared script is approved by the importing team before use
export const approveAct: Act<
  ArgsOf<typeof C.approveScript>,
  { readonly script: C.ScriptId },
  CodesOf<typeof C.approveScript>
> = {
  standing: notApprovable,
  judge(state, ctx, args) {
    const refused = notApprovable(state, ctx, args.script);
    if (refused !== null) return refuse(refused);
    const { script, newest } = held(state, args.script);
    return accept((tx) => {
      note(state, tx, ctx, script, "approved", newest);
      return { script };
    });
  },
};
