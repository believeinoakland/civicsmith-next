// What `slice/projects` joins of the three packages of a project: every text members wrote here, whether anything was
// written, and what a project begun from another brings along.
import type { Id } from "@civicsmith/kernel-grammar";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { versionStanding } from "@civicsmith/slice-citing";
import type * as C from "../contract.ts";
import { type ActKept, actKept, barKept, type Did, stanceOn, type VersionNamed, writeAct } from "./documents.ts";
import { flagLookSeen } from "./flag-events.ts";
import { actingIn, eyesOf, gate } from "./gate.ts";
import { ask } from "./needs-look.ts";
import { pageAfter } from "./pages.ts";
import { Reader } from "./reader.ts";
import { questionSeen } from "./seen.ts";
import type { Stance } from "./stance-table.ts";
import { Joining, type State } from "./state.ts";
import { ACT } from "./tables.ts";
import { accept, must, refuse, textOf } from "./values.ts";
import { TEXT_MAX, textsOf, written } from "./words.ts";

// ---- every text ----

type On = C.KeptWords<"bar" | "stance" | "conclusion" | "flag">["on"];
/** What the words of each kind of act are on, and which later acts of the same document take their place. */
const WORDS_ON: Readonly<Partial<Record<Did, { readonly on: On; readonly until: readonly Did[] }>>> = {
  bar: { on: "bar", until: ["bar"] },
  set: { on: "stance", until: ["set", "drawn_on"] },
  stood_on: { on: "stance", until: ["stood_on", "concluded", "drawn_on"] },
  concluded: { on: "conclusion", until: ["concluded", "withdrawn"] },
  looked_again: { on: "conclusion", until: ["looked_again", "concluded", "withdrawn"] },
  withdrawn: { on: "conclusion", until: ["concluded"] },
  flag_looked_at: { on: "flag", until: ["flag_looked_at"] },
};
/** A question left ends what was said of the version stood on, too. */
const endsAt = (until: readonly Did[], later: ActKept): boolean =>
  until.includes(later.did) || (later.did === "set" && later.to === "left" && until.includes("stood_on"));

type Kept = { readonly n: number; readonly words: C.KeptWords<On> };
export const stanceWords: typeof C.stanceWords = (joining, ctx, project, after, limit) => {
  const state = Joining.of(joining);
  const eyes = eyesOf(state, ctx, project);
  if (!eyes.ok) return { words: [], next: null, withheld: false, sourceWithheld: false };
  const { project: of, ctx: reads } = eyes.value;
  const isTold = (act: ActKept, bundle: Id<string>): boolean =>
    act.did !== "flag_looked_at" ||
    flagLookSeen(state as unknown as C.ProjectStances, reads, of, bundle, act.settled) === "seen";
  const wordsIn = (acts: readonly ActKept[]): readonly Kept[] =>
    acts.flatMap((act, i) => {
      const as = WORDS_ON[act.did];
      if (as === undefined) return [];
      const stands = !acts.slice(i + 1).some((later) => endsAt(as.until, later));
      // An act has two texts at the most, each with a place of its own.
      return textsOf(act).map((text, which) => ({
        n: 2 * act.n + 1 - which,
        words: { on: as.on, written: written(eyes.value, act.act, text), by: act.by, at: act.at, stands },
      }));
    });
  let withheld = false;
  let sourceWithheld = false;
  const kept = [...wordsIn(barKept(state, eyes.value.project)?.acts ?? [])];
  for (const { bundle, question, acts } of new Reader(state, eyes.value).stances()) {
    const seenAs = questionSeen(state, eyes.value, question);
    // A look they aren't told of is left out before what stands is said, or their own would be told as replaced by it.
    if (seenAs === "seen" || seenAs === "gone") kept.push(...wordsIn(acts.filter((act) => isTold(act, bundle))));
    else if (wordsIn(acts).length > 0) {
      if (seenAs === "source") sourceWithheld = true;
      else withheld = true;
    }
  }
  const newestFirst = kept.toSorted((a, b) => b.n - a.n);
  const { items, next } = pageAfter(state, eyes.value.project, newestFirst, "falling", { after, limit });
  return { words: items.map(({ words }) => words), next, withheld, sourceWithheld };
};

// ---- whether anything was written, and since when ----

/** The last act but for looks at a flag, which change nothing, and of which not every member may be told. */
const lastAct = (state: State, project: Id<string>): ActKept | null => {
  const [row] = state.rows(
    project,
    sql`SELECT bundle, act FROM ${ACT} WHERE project = ${project} AND did <> 'flag_looked_at' ORDER BY n DESC LIMIT 1`,
  );
  return row === undefined ? null : actKept(state, project, String(row.bundle), String(row.act));
};
export const stancesEmpty: typeof C.stancesEmpty = (joining, project) => {
  const state = Joining.of(joining);
  // The last place given says that something was, though a purge cleared it since.
  return state.kept(project, "last") === null && lastAct(state, project) === null;
};
export const stancesChangedSince: typeof C.stancesChangedSince = (joining, project, since) => {
  const last = lastAct(Joining.of(joining), project);
  return last !== null && Date.parse(last.at) > Date.parse(since);
};

// ---- begun from another ----

/** The version that a project stands on, where another may stand on it now, as `standOn` would let it. */
function versionBrought(state: State, reader: Reader, { question, stands }: Stance): VersionNamed | null {
  if (stands === null || stands.name === null || reader.question(question).told?.state === "divided") return null;
  const held = versionStanding(state.given.citing, reader.eyes.ctx, question, stands.name);
  const stillStands =
    held.ok && held.value.digest === stands.digest && held.value.state === "accepted" && !held.value.unmarkedHunch;
  return stillStands ? stands : null;
}

type Bringing = Awaited<ReturnType<typeof C.bringStances>>;
// canon:8q1yq0 — A fork does not disclose the original
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const bringStances: typeof C.bringStances = async (joining, ctx, project, from, reason) => {
  const state = Joining.of(joining);
  const acting = actingIn(state, ctx, project, "owner");
  if (!acting.ok) return acting;
  const first = gate(state as unknown as C.ProjectStances, ctx, from);
  if (!first.ok) return refuse(first.code, { items: [from] });
  if (!first.value.acts.may) return refuse(first.value.acts.why, { items: [from] });
  const why = { words: must(textOf(reason, TEXT_MAX.reason, "reason"), "the reason of a beginning"), drafted: null };
  const reader = new Reader(state, must(eyesOf(state, ctx, from), "a reading by one who joined"));
  /** One piece in its own transaction, the owner's place asked again in it. */
  const piece = (write: (tx: Parameters<typeof writeAct>[1]) => void): Bringing =>
    state.transact(ctx, project, (tx): Bringing => {
      const still = actingIn(state, ctx, project, "owner");
      if (!still.ok) return still;
      write(tx);
      return accept({ withheld: false, noRoom: false, stayed: [] });
    });

  const bar = reader.bar();
  if (bar !== null) {
    const brought = piece((tx) => {
      if (barKept(state, project) === null)
        writeAct(state, tx, ctx, project, { kind: "bar", bundle: null }, { did: "bar", bar, why });
    });
    if (!brought.ok) return brought;
  }
  let withheld = false;
  let isVersionLeft = false;
  for (const stance of reader.stances().filter(({ state: stands }) => stands !== "left")) {
    const { question } = stance;
    if (reader.question(question).told === null) {
      withheld = true;
      continue;
    }
    // Set aside there; asked after the sight, since saying nothing of one withheld would tell that it was.
    if (stance.state === "deferred" || stance.state === "dismissed") continue;
    const version = versionBrought(state, reader, stance);
    // One that the project has already either came with its version before this start was cut off, or was drawn on there
    // by a member and wasn't brought; only one that the caller drew on and that stands on none may have come without.
    const there = stanceOn(state, project, question);
    const isBrought = there === null || (there.stands === null && there.drawn.by === ctx.caller);
    if (stance.stands !== null && version === null && isBrought) isVersionLeft = true;
    const brought = piece((tx) => {
      if (stanceOn(state, project, question) !== null) return;
      const on = { kind: "stance", question } as const;
      const drawn = writeAct(state, tx, ctx, project, { ...on, bundle: null }, { did: "drawn_on" }, { to: "open" });
      if (version === null) return;
      const { bundle } = drawn.promoted;
      const stood = writeAct(state, tx, ctx, project, { ...on, bundle }, { did: "stood_on", version, why });
      ask(tx, project, { bundle: bundle as C.StanceId, question }, stood.act.at);
    });
    if (!brought.ok) return brought;
  }
  await arm(state.given.scheduler);
  return accept({ withheld, noRoom: false, stayed: isVersionLeft ? ["version"] : [] });
};
