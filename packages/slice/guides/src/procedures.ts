// The procedure guides for a kind of action: what the active profiles give, as they stand now, and the team's own beside
// them. None is ranked, and none takes the place of another.
import type { ProfileId, JsonValue as ProfileJson } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type {
  Given,
  GuideShown,
  PositionMalformed,
  ProcedureGuides,
  ProcedureItem,
  ProfileGuide,
  ProfileGuideRef,
  ProfileGuides,
} from "../contract.ts";
import { giveShown, giveTo, type Held, inOrder, type Listed, pageOf, sizeOf, type Viewer, viewerOf } from "./held.ts";
import { actionKey, withheld } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import type { GuidesState } from "./state.ts";
import { ACT, STANDING } from "./tables.ts";

// ---- the profiles' ----

/** A procedure guide as a profile writes it, which `found/jurisdictions` has validated. */
type Written = {
  readonly kind: string;
  readonly items: readonly {
    readonly route: string;
    readonly expect?: string;
    readonly citation: string;
    readonly after?: readonly string[];
  }[];
  readonly status: ProfileGuide["status"];
};
type Basis = ProfileGuide["bases"][number];

/** A profile's guide as it is shown, with every profile that gives it, the first of them naming it. */
// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
// canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
function shownGuide(state: GuidesState, written: Written, bases: readonly [Basis, ...Basis[]]): ProfileGuide {
  const action = written.kind;
  const items = written.items.map(
    ({ route, expect, citation, after }): ProcedureItem => ({
      route,
      expect: expect ?? null,
      citation,
      after: after ?? [],
    }),
  );
  const body = { purpose: "procedure", action, items } as const;
  return {
    ref: { profile: bases[0].profile, action, digest: sha256(canonicalJson(body)) },
    items,
    status: written.status,
    withheldFromAssistant: withheld(body, state.rules),
    bases,
  };
}

const written = (value: ProfileJson | undefined): Written => value as unknown as Written;

/** What the active profiles give for a kind of action now: one guide, each profile's own where they disagree, or none. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
function profilesFor(
  state: GuidesState,
  action: string,
):
  | { readonly state: "held"; readonly guide: ProfileGuide }
  | { readonly state: "undetermined"; readonly guides: readonly ProfileGuide[] }
  | { readonly state: "not_given" } {
  const { view, conflicts } = state.given.jurisdiction();
  const conflict = conflicts.find((one) => one.code === "procedure_guides" && one.at === `procedure_guides[${action}]`);
  if (conflict !== undefined) {
    // Profiles that write the same guide are its givers together, as where every profile agrees.
    const guides = new Map<string, { readonly guide: Written; readonly bases: [Basis, ...Basis[]] }>();
    for (const { profile, value, basis } of conflict.values) {
      const guide = written(value);
      const key = canonicalJson({ items: guide.items, status: guide.status } as JsonValue);
      const giver: Basis = { profile, basis: String(basis) };
      const held = guides.get(key);
      if (held === undefined) guides.set(key, { guide, bases: [giver] });
      else held.bases.push(giver);
    }
    return {
      state: "undetermined",
      guides: [...guides.values()].map((one) => shownGuide(state, one.guide, one.bases)),
    };
  }
  const entries = (view.procedure_guides ?? []) as readonly ProfileJson[];
  const entry = entries.find((one) => written(one).kind === action);
  if (entry === undefined) return { state: "not_given" };
  const givers = (entry as unknown as { readonly bases: readonly Basis[] }).bases;
  const [first, ...rest] = givers.map(({ profile, basis }): Basis => ({ profile, basis }));
  if (first === undefined) throw new TypeError(`guides: the procedure guide for ${action} names no profile`);
  return { state: "held", guide: shownGuide(state, written(entry), [first, ...rest]) };
}

/** Whether an active profile gives the guide named, with that text, now. */
export function profilesGive(state: GuidesState, ref: ProfileGuideRef): boolean {
  const given = profilesFor(state, ref.action);
  const guides = given.state === "held" ? [given.guide] : given.state === "undetermined" ? given.guides : [];
  return guides.some(
    (guide) =>
      guide.ref.digest === ref.digest &&
      guide.bases.some(({ profile }: { profile: ProfileId }) => profile === ref.profile),
  );
}

function profilesGiven(state: GuidesState, viewer: Viewer, action: string): ProfileGuides {
  const give = (guide: ProfileGuide): Given<ProfileGuide> =>
    giveTo(viewer, guide.ref, guide.withheldFromAssistant, guide);
  const given = profilesFor(state, action);
  switch (given.state) {
    case "held":
      return { state: "held", guide: give(given.guide) };
    case "undetermined":
      return { state: "undetermined", guides: given.guides.map(give) };
    case "not_given":
      return given;
  }
}

// ---- the team's, and the caller's own ----

/** Where a page starts: among the team's or the caller's own, after the act that placed or wrote the last guide. */
type From = { readonly part: "team" | "own"; readonly after: number };

/** A guide's position: its id, and which act on it put it in this part of the list, so that one adopted again
 *  meanwhile does not carry the reader past the guides between. */
const positionOf = (state: GuidesState, { held }: Held, part: From["part"]): string => {
  const [row] = state.rows(
    sql`SELECT n FROM ${ACT} WHERE guide = ${held.id ?? null} AND write_order = ${(part === "team" ? held.placed : held.written) ?? null}`,
  );
  return `${String(held.id)}:${String(row?.n)}`;
};

/** Where the position stands, or `null` for one this read did not make for the call. */
function fromPosition(state: GuidesState, viewer: Viewer, kind: string, position: string): From | null {
  const match = /^(.+):([1-9]\d{0,14})$/.exec(position);
  if (match === null) return null;
  const [row] = state.rows(
    sql`SELECT a.did, a.write_order, s.author, s.state FROM ${ACT} AS a JOIN ${STANDING} AS s ON s.guide = a.guide WHERE a.guide = ${match[1] as string} AND a.n = ${Number(match[2])} AND s.kind = ${kind}`,
  );
  if (row === undefined) return null;
  const own = viewer.own !== null && row.author === viewer.own;
  if (viewer.assistant && !own && row.state !== "team") return null;
  if (row.did === "adopted") return { part: "team", after: Number(row.write_order) };
  return row.did === "written" && own ? { part: "own", after: Number(row.write_order) } : null;
}

function* listed(
  state: GuidesState,
  viewer: Viewer,
  kind: string,
  own: boolean,
  from: From,
): Generator<Listed<Given<GuideShown>>> {
  const list = function* (part: From["part"], batch: (after: number, most: number) => readonly Row[]) {
    for (const one of inOrder(state, from.part === part ? from.after : 0, batch))
      yield { position: positionOf(state, one, part), size: sizeOf(one), item: () => giveShown(state, viewer, one) };
  };
  if (from.part === "team")
    yield* list("team", (after, most) =>
      state.rows(
        sql`SELECT guide, placed AS place FROM ${STANDING} WHERE kind = ${kind} AND state = 'team' AND placed > ${after} ORDER BY placed LIMIT ${most}`,
      ),
    );
  if (own && viewer.own !== null)
    yield* list("own", (after, most) =>
      state.rows(
        sql`SELECT guide, written AS place FROM ${STANDING} WHERE author = ${viewer.own} AND kind = ${kind} AND state = 'own' AND written > ${after} ORDER BY written LIMIT ${most}`,
      ),
    );
}

type Asked = {
  readonly action: string;
  readonly own: boolean;
  readonly after: string | null;
  readonly limit: number;
};

// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
// canon:0g18m6 — Procedure guide
export async function procedureGuidesRun(
  state: GuidesState,
  ctx: CallContext,
  { action, own, after, limit }: Asked,
): Promise<Outcome<ProcedureGuides, PositionMalformed>> {
  const viewer = await viewerOf(state, ctx);
  const kind = actionKey(action);
  const from: From | null = after === null ? { part: "team", after: 0 } : fromPosition(state, viewer, kind, after);
  if (from === null) return refuse("position_malformed");
  return accept({
    action,
    label: "legal_information_not_legal_advice",
    profiles: profilesGiven(state, viewer, action),
    team: pageOf(listed(state, viewer, kind, own || viewer.assistant, from), limit),
  });
}
