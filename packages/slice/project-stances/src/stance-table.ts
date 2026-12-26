// What becomes of a stance: the table of the contract ("a project and its questions") as data, and the one reading of
// it. The bundle type's states, every act's refusal by state and every answer about a stance come from here.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { ActKept, VersionNamed } from "./documents.ts";

type State = C.StanceState;
type Row = {
  readonly from: readonly (State | "none")[];
  /** Where it leads; `given` where the act names it; `same` where it moves no state. */
  readonly to: State | "same" | readonly State[];
  /** Why it is refused from a state it doesn't start from, but for one that was left. */
  readonly else: Readonly<Partial<Record<State, "stance_concluded" | "stance_aside" | "not_concluded_here">>>;
};
const NOT_CONCLUDED = {
  open: "not_concluded_here",
  deferred: "not_concluded_here",
  dismissed: "not_concluded_here",
} as const;
const ASIDE = { deferred: "stance_aside", dismissed: "stance_aside" } as const;

export const STANCE = {
  // From a state it is drawn on in already, it writes nothing and answers the stance as it stands.
  drawOn: { from: ["none", "left"], to: "open", else: {} },
  setStance: {
    from: ["open", "deferred", "dismissed"],
    to: ["open", "deferred", "dismissed", "left"],
    else: { concluded: "stance_concluded" },
  },
  standOn: { from: ["open"], to: "open", else: { concluded: "stance_concluded", ...ASIDE } },
  conclude: { from: ["open", "concluded"], to: "concluded", else: ASIDE },
  lookedAgain: { from: ["concluded"], to: "concluded", else: NOT_CONCLUDED },
  withdrawConclusion: { from: ["concluded"], to: "open", else: NOT_CONCLUDED },
  applyInProject: { from: ["open", "concluded", "deferred", "dismissed"], to: "same", else: {} },
} as const satisfies Readonly<Record<string, Row>>;

export const STATES = ["open", "concluded", "deferred", "dismissed", "left"] as const satisfies readonly State[];

/** Why an act is refused on a stance by where that stands, `null` where it isn't. A question the project never drew on
 *  stands as `left` does. */
export function refusedFrom(
  act: Exclude<keyof typeof STANCE, "drawOn">,
  state: State | "none",
): "not_drawn_on" | "stance_concluded" | "stance_aside" | "not_concluded_here" | null {
  if (state === "none" || state === "left") return "not_drawn_on";
  const row: Row = STANCE[act];
  return row.from.includes(state) ? null : (row.else[state] ?? null);
}

/** Every move of a state that some act makes, for the bundle's type. Each binds. */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:97q32s — A member authors every transition that binds
export const TRANSITIONS: readonly { readonly from: State; readonly to: State; readonly binds: true }[] =
  STATES.flatMap((from) =>
    STATES.filter(
      (to) =>
        to !== from &&
        Object.values<Row>(STANCE).some(
          (row) => row.from.includes(from) && (Array.isArray(row.to) ? row.to.includes(to) : row.to === to),
        ),
    ).map((to) => ({ from, to, binds: true })),
  );

type Did<D extends ActKept["did"]> = Extract<ActKept, { readonly did: D }>;
export type Conclusion = {
  readonly act: C.ActId;
  readonly by: Actor;
  readonly at: Instant;
  readonly until: Instant | null;
};
/** A stance as its acts leave it. */
export type Stance = {
  readonly bundle: C.StanceId;
  readonly question: C.StanceNow["question"];
  readonly state: State;
  /** Its last act, by which the next one says what it saw. An expunging, or a look at a flag, replaces nothing that a
   *  later act would write over, so neither is one. */
  readonly last: ActKept;
  /** The act that drew on it, since when it was never left. */
  readonly drawn: Did<"drawn_on">;
  /** The act that chose the version it stands on, or `null`. */
  readonly stoodBy: Did<"stood_on"> | Did<"concluded"> | null;
  readonly stands: VersionNamed | null;
  readonly concluded: Did<"concluded"> | null;
  readonly everConcluded: readonly Conclusion[];
  /** The act that set it aside or left it, while it stands so. */
  readonly aside: Did<"set"> | null;
  /** The statements applied that nobody took off, on the legs of any version. */
  readonly applied: readonly Did<"applied">[];
  readonly acts: readonly ActKept[];
};

/** Whether two acts named one version: by name and digest together, or by the digest where a name was expunged. */
export const isSameVersion = (one: VersionNamed | null, other: VersionNamed | null): boolean =>
  one !== null &&
  other !== null &&
  one.digest === other.digest &&
  (one.name === other.name || one.name === null || other.name === null);

/** Reads a stance from its acts, oldest first: the one place that says where it stands. */
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export function stanceFrom(bundle: C.StanceId, question: Id<string>, acts: readonly ActKept[]): Stance {
  let state: State | "none" = "none";
  let drawn: Stance["drawn"] | null = null;
  let last: ActKept | null = null;
  let stoodBy: Stance["stoodBy"] = null;
  let stands: VersionNamed | null = null;
  let concluded: Stance["concluded"] = null;
  let aside: Stance["aside"] = null;
  let applied: Stance["applied"] = [];
  let ever: readonly Conclusion[] = [];
  const endConclusion = (at: Instant): void => {
    ever = ever.map((one) => (one.until === null ? { ...one, until: at } : one));
    concluded = null;
  };
  for (const act of acts) {
    switch (act.did) {
      case "drawn_on":
        drawn = act;
        state = "open";
        stoodBy = null;
        stands = null;
        aside = null;
        applied = [];
        break;
      case "set":
        state = act.to;
        aside = act.to === "open" ? null : act;
        if (act.to === "left") applied = [];
        break;
      case "stood_on":
        stoodBy = act.version === null ? null : act;
        stands = act.version;
        break;
      case "concluded": {
        const before: VersionNamed | null = (concluded as Stance["concluded"])?.version ?? null;
        if (!isSameVersion(before, act.version)) applied = applied.filter((one) => one.leg !== null);
        endConclusion(act.at);
        state = "concluded";
        stoodBy = act;
        stands = act.version;
        concluded = act;
        ever = [...ever, { act: act.act, by: act.by, at: act.at, until: null }];
        break;
      }
      case "withdrawn":
        endConclusion(act.at);
        state = "open";
        applied = applied.filter((one) => one.leg !== null);
        break;
      case "applied": {
        const others = applied.filter(
          (one) =>
            one.leg !== act.leg ||
            one.statement.set !== act.statement.set ||
            one.statement.statement !== act.statement.statement,
        );
        applied = act.effect === null ? others : [...others, act];
        break;
      }
      case "looked_again":
        break;
      default:
        continue;
    }
    last = act;
  }
  if (state === "none" || drawn === null || last === null)
    throw new TypeError("project-stances: a stance is kept that no act drew on");
  return {
    bundle,
    question: question as C.StanceNow["question"],
    state,
    last,
    drawn,
    stoodBy,
    stands,
    concluded,
    everConcluded: ever,
    aside,
    applied,
    acts,
  };
}

/** A version as it is told: by its name, or by its digest once the name was expunged here. */
export const versionTold = (version: VersionNamed): { readonly version: string; readonly digest: Sha256Hex } => ({
  version: version.name ?? version.digest,
  digest: version.digest,
});
