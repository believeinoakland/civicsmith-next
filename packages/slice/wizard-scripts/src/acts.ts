// The acts by which a team keeps its scripts. Each is one judgment that ends in what is to be written: the act runs the
// two in one transaction, its dry run the judgment alone, and what is published of a script the part of it that turns
// on the script and the caller. So the three cannot disagree.
import { canonicalJson, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op, WouldRefuse } from "@civicsmith/kernel-ops";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { SCRIPT_ID } from "./declare.ts";
import { cleaned, drafted, usable, within } from "./judge.ts";
import { restand } from "./standing.ts";
import { actRefused, add, bodyOf, hasVersion, runIn, type Standing, type State, shipped, standingOf } from "./state.ts";
import { ACT, BODY, REASON, VERSION } from "./tables.ts";
import { accept, must, refuse, refuseStep, SCRIPT_LIMITS, textOf } from "./values.ts";

export type Written = { readonly script: C.ScriptId; readonly version: number };
/** What an act comes to once it is judged: what writes it, and answers. */
type Judged<T, K extends string> = Outcome<(tx: Transaction) => T, K, OffendingItems>;
export type Act<A, T extends JsonValue, K extends string> = {
  readonly judge: (state: State, ctx: CallContext, args: A) => Judged<T, K>;
  /** The refusals that turn on the script and the caller alone, in the order `judge` meets them first. */
  readonly standing: ((state: State, ctx: CallContext, script: string) => K | null) | null;
};
export const runAct =
  <A, T extends JsonValue, K extends string>({ judge }: Act<A, T, K>) =>
  async (state: State, ctx: CallContext, args: A): Promise<Outcome<T, K, OffendingItems>> =>
    state.transact(ctx, (tx) => {
      const judged = judge(state, ctx, args);
      return judged.ok ? accept(judged.value(tx)) : judged;
    });
export const foresee =
  <A, T extends JsonValue, K extends string>({ judge }: Act<A, T, K>) =>
  async (state: State, ctx: CallContext, args: A): Promise<readonly WouldRefuse<K>[]> => {
    const judged = judge(state, ctx, args);
    if (judged.ok) return [];
    const { ok: _, ...why } = judged;
    return [why as WouldRefuse<K>];
  };

// ---- what a script lets be done ----

/** Why a script may not be given away. A retired one may still be given a new version, or one whose steps name what is
 *  gone could never be used again. */
export function notShared(state: State, ctx: CallContext, script: string) {
  const refused = notApproved(state, ctx, script);
  return refused ?? (standingOf(state, script)?.retired === true ? "script_retired" : null);
}
/** Why a script may not be worked on: given a new version, copied or used. */
// canon:qb6wyp — A shared script is approved by the importing team before use
export function notApproved(state: State, ctx: CallContext, script: string) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refused;
  const one = standingOf(state, script);
  if (one === null) return "script_unknown";
  return one.approved ? null : "script_not_approved";
}
/** The script an act is on, once its standing check let it through. */
export const held = (state: State, script: string): Standing => {
  const one = standingOf(state, script);
  if (one === null) throw new TypeError("wizard-scripts: a script judged is not held");
  return one;
};
export function words(
  state: State,
  one: Standing,
  version: number,
): Outcome<C.ScriptBody, C.VersionUnknown | C.ScriptWordsGone> {
  if (!hasVersion(one, version)) return refuse("version_unknown");
  const body = bodyOf(state, one.script, version);
  return body === null ? refuse("script_words_gone") : accept(body);
}

// ---- writing ----

type Beginning = {
  readonly how: C.ScriptBeginning["how"];
  /** The script or the wizard it came from, or the team, by `how`. */
  readonly of?: string | null;
  readonly ofVersion?: number;
  readonly ofDigest?: string;
  readonly began?: C.WordsBeginning | null;
};
/** Notes an act, and has the script's standing worked out again; the act's number. */
export function note(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  script: string,
  did: C.ScriptAct["did"],
  version: number | null,
): number {
  const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${ACT} WHERE script = ${script}`);
  const n = Number(last?.n ?? 0) + 1;
  add(tx, ACT, { script, n, did, version, by_actor: ctx.caller, at: state.instant() });
  restand(tx, script);
  return n;
}
/** Writes a version: the first of a new script, for `null`, or the next of the one given. */
export function write(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  into: Standing | null,
  body: C.ScriptBody,
  { how, of = null, ofVersion, ofDigest, began = null }: Beginning,
): Written {
  const year = new Date(state.given.clock.now()).getUTCFullYear();
  const script = into?.script ?? must(allocateId(tx, SCRIPT_ID, year, null), "a script's id");
  const version = (into?.newest ?? 0) + 1;
  add(tx, VERSION, {
    script,
    version,
    how,
    of_name: of,
    of_version: ofVersion ?? null,
    began: began === null ? null : canonicalJson(began as unknown as JsonValue),
    by_actor: ctx.caller,
    at: state.instant(),
  });
  add(tx, BODY, { script, version, body: canonicalJson(body), of_digest: ofDigest ?? null });
  const did =
    how === "copied_from_civicsmith"
      ? "copied"
      : how === "proposed"
        ? "proposal_taken_up"
        : (how satisfies C.ScriptAct["did"]);
  note(state, tx, ctx, script, did, version);
  return { script, version };
}
export const digestOfText = (text: string) => sha256(text);
export const digestOf = (body: C.ScriptBody) => digestOfText(canonicalJson(body));

// ---- the acts on the team's own scripts ----

export type CodesOf<O> = O extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _K, infer _N> ? A : never;

/** A recording as steps with no words yet. Whatever carries more than a screen and an act is refused before anything
 *  else is judged, so that nothing a member typed is ever looked at. */
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
function walked(
  steps: readonly C.RecordedStep[],
): Outcome<readonly C.Step[], C.RecordingCarriesMore | C.ScriptMalformed, OffendingItems> {
  const more = steps.findIndex((step) => Object.keys(step).some((key) => key !== "screen" && key !== "act"));
  if (more >= 0) return refuseStep("recording_carries_more", more + 1);
  const wrong = steps.findIndex(
    ({ screen, act }) => typeof screen !== "string" || (act !== null && typeof act !== "string"),
  );
  if (wrong >= 0) return refuseStep("script_malformed", wrong + 1);
  return accept(steps.map(({ screen, act }) => ({ screen, act, what: null, why: null, draft: null, trip: null })));
}

export const recordAct: Act<ArgsOf<typeof C.recordScript>, Written, CodesOf<typeof C.recordScript>> = {
  standing: null,
  judge(state, ctx, { script, name, steps }) {
    const refused = script === null ? actRefused(state, ctx) : notApproved(state, ctx, script);
    if (refused !== null) return refuse(refused);
    const recorded = walked(steps);
    if (!recorded.ok) return recorded;
    const body = cleaned({ name, steps: recorded.value });
    if (!body.ok) return body;
    const judged = drafted(state, ctx, body.value, script);
    // A recording has neither drafts nor side trips to be at fault in.
    if (!judged.ok) return judged as typeof judged & { readonly code: C.ScreenUnknown | C.ActUnknown };
    const into = script === null ? null : held(state, script);
    return accept((tx) => write(state, tx, ctx, into, body.value, { how: "recorded" }));
  },
};

/** How the words of a new version began that is written from another: as that one's did, and as edited where it says
 *  something else. */
// canon:nzhmby — Machine work is labeled as the machine's until a member takes it up
function beganFrom(
  state: State,
  script: string,
  version: number,
  before: C.ScriptBody,
  now: C.ScriptBody,
): C.WordsBeginning | null {
  const [row] = state.rows(sql`SELECT began FROM ${VERSION} WHERE script = ${script} AND version = ${version}`);
  if (row === undefined || row.began === null) return null;
  const began = JSON.parse(String(row.began)) as C.WordsBeginning;
  if (canonicalJson(before) === canonicalJson(now)) return began;
  if ("draft" in began) return { draft: { ...began.draft, edited: true } };
  return began.uptake === "as_proposed" ? { ...began, uptake: "edited" } : began;
}

export const reviseAct: Act<ArgsOf<typeof C.reviseScript>, Written, CodesOf<typeof C.reviseScript>> = {
  standing: notApproved,
  judge(state, ctx, { script, version, body: given, mark }) {
    const refused = notApproved(state, ctx, script);
    if (refused !== null) return refuse(refused);
    const one = held(state, script);
    const original = words(state, one, version);
    if (!original.ok) return original;
    const body = cleaned(given);
    if (!body.ok) return body;
    const judged = within(body.value, original.value);
    if (!judged.ok) return judged;
    const sound = drafted(state, ctx, body.value, one.script);
    if (!sound.ok) return sound;
    return accept((tx) =>
      write(state, tx, ctx, one, body.value, {
        how: "revised",
        ofVersion: version,
        began: mark === null ? beganFrom(state, one.script, version, original.value, body.value) : { draft: mark },
      }),
    );
  },
};

type Original = { readonly body: C.ScriptBody; readonly beginning: Beginning };
function originalOf(
  state: State,
  ctx: CallContext,
  from: C.CopiedFrom,
): Outcome<Original, CodesOf<typeof C.copyScript>, OffendingItems> {
  if ("wizard" in from) {
    const digest = shipped(state, from.wizard);
    if (digest === null) return refuse("wizard_unknown");
    // Else steps that nobody recorded would come in as Civicsmith's.
    if (digestOf(from.body) !== digest) return refuse("wizard_text_differs");
    const body = cleaned(from.body);
    if (!body.ok) return body;
    const beginning = { how: "copied_from_civicsmith", of: from.wizard, ofDigest: digest } as const;
    return accept({ body: body.value, beginning });
  }
  const refused = notApproved(state, ctx, from.script);
  if (refused !== null) return refuse(refused);
  const one = held(state, from.script);
  const body = words(state, one, from.version);
  if (!body.ok) return body;
  return accept({ body: body.value, beginning: { how: "copied", of: one.script, ofVersion: from.version } });
}
export const copyAct: Act<ArgsOf<typeof C.copyScript>, Written, CodesOf<typeof C.copyScript>> = {
  standing: null,
  judge(state, ctx, { from, name }) {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const original = originalOf(state, ctx, from);
    if (!original.ok) return original;
    const body = name === null ? accept(original.value.body) : cleaned({ ...original.value.body, name });
    if (!body.ok) return body;
    const judged = drafted(state, ctx, body.value, null);
    if (!judged.ok) return judged;
    const { beginning, body: before } = original.value;
    const { of, ofVersion } = beginning;
    const began = !of || !ofVersion ? null : beganFrom(state, of, ofVersion, before, body.value);
    return accept((tx) => write(state, tx, ctx, null, body.value, { ...beginning, began }));
  },
};

export const useAct: Act<ArgsOf<typeof C.useScript>, Written, CodesOf<typeof C.useScript>> = {
  standing: notApproved,
  judge(state, ctx, { script, version }) {
    const refused = notApproved(state, ctx, script);
    if (refused !== null) return refuse(refused);
    const one = held(state, script);
    const body = words(state, one, version);
    if (!body.ok) return body;
    if (one.inUse === version) return refuse("version_in_use");
    const judged = usable(state, ctx, body.value, one.script);
    if (!judged.ok) return judged;
    return accept((tx) => {
      note(state, tx, ctx, one.script, "used", version);
      return { script: one.script, version };
    });
  },
};

function notRetired(state: State, ctx: CallContext, script: string) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refused;
  const one = standingOf(state, script);
  if (one === null) return "script_unknown";
  return one.retired ? "script_retired" : null;
}
export const retireAct: Act<
  ArgsOf<typeof C.retireScript>,
  { readonly script: C.ScriptId },
  CodesOf<typeof C.retireScript>
> = {
  standing: notRetired,
  judge(state, ctx, args) {
    const refused = notRetired(state, ctx, args.script);
    if (refused !== null) return refuse(refused);
    const { script } = held(state, args.script);
    const reason = textOf(args.reason, SCRIPT_LIMITS.reason, true);
    if (!reason.ok) return reason;
    const said = reason.value;
    if (said === null) return refuse("text_malformed");
    return accept((tx) => {
      const n = note(state, tx, ctx, script, "retired", null);
      add(tx, REASON, { script, n, reason: said });
      return { script };
    });
  },
};
