// The places a run's member directed it to use a sign-in at, each by a session of theirs, and what was opened there for
// it, which the handle holds in memory alone: in no row, log or answer.
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
import type { SourcePlace } from "@civicsmith/intake-fetch";
import { closeSourceSignIn } from "@civicsmith/intake-member-sign-ins";
import { sql } from "@civicsmith/kernel-store";
import type { AssistantStart } from "../contract.ts";
import type { Run } from "./runs.ts";
import type { Opening, State } from "./state.ts";
import { LOGIN } from "./tables.ts";
import { asText } from "./values.ts";

type SessionId = Parameters<AssistantStart["sessionLive"]>[0];
export const samePlace = (a: SourcePlace, b: SourcePlace): boolean => a.site === b.site && a.whose === b.whose;
/** The places a run may use now: each while the session that directed it is live. */
export const directed = (state: State, run: Pick<Run, "n">): readonly SourcePlace[] =>
  state
    .rows(sql`SELECT site, whose, session FROM ${LOGIN} WHERE n = ${run.n} ORDER BY at, site, whose`)
    .filter(({ session }) => state.given.sessionLive(asText(session) as SessionId))
    .map(({ site, whose }) => ({ site: asText(site), whose: asText(whose) as SourcePlace["whose"] }));
export const directedAt = (state: State, run: Pick<Run, "n">, place: SourcePlace): boolean =>
  directed(state, run).some((one) => samePlace(one, place));

const under = (run: Pick<Run, "n">, { site, whose }: SourcePlace) => `${run.n} ${whose} ${site}`;
/** What opens a place for a run now, while it is directed there and the opening lasts. */
export function openingAt(state: State, run: Pick<Run, "n">, place: SourcePlace): Opening | null {
  const held = state.openings.get(under(run, place));
  return held !== undefined && Date.parse(held.until) > state.now() && directedAt(state, run, place)
    ? held.opening
    : null;
}
type Opened = State["openings"] extends Map<string, infer O> ? Omit<O & object, "n"> : never;
export const holdOpening = (state: State, run: Pick<Run, "n">, place: SourcePlace, opened: Opened): void =>
  void state.openings.set(under(run, place), { n: run.n, ...opened });
/** Closes what was opened for a run, at one place or, as it ends, at each. */
export async function closesOpenings(
  state: State,
  run: Pick<Run, "n" | "member">,
  place: SourcePlace | null,
): Promise<void> {
  for (const [name, { n, opening }] of [...state.openings]) {
    if (n !== run.n || (place !== null && name !== under(run, place))) continue;
    state.openings.delete(name);
    if (run.member !== null) await closeSourceSignIn(state.given.signIns, run.member, opening);
  }
}
