// The looks: what is kept away, the catalog as a caller may use it, and what teams' tests found.
import { TEST_FORMS } from "@civicsmith/fleet-ai-tester";
import type { NotASession, PositionCode, ProjectId } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { Catalog, catalogNow, judgeShipped } from "./catalog.ts";
import { teamChecks } from "./checks.ts";
import { reasonsAnywhere, termsFor } from "./offers.ts";
import { accept, refuse } from "./outcome.ts";
import { isSession, placeIn, TEAM } from "./owners.ts";
import { keptAway } from "./settings.ts";
import { byName } from "./shapes.ts";
import type { AiState } from "./state.ts";
import { doubtfulWords, PARTS } from "./words.ts";

type Answer<T, Code extends string> = Promise<Outcome<T, Code>>;
type Placed = NotASession | PositionCode;

/** The code that refuses a caller with no session, or no place in the project named, or `null`. */
async function notPlaced(state: AiState, ctx: CallContext, project: ProjectId | null): Promise<Placed | null> {
  if (!isSession(ctx)) return "not_a_session";
  if (project === null) return null;
  const place = await placeIn(state, ctx, project);
  return place.ok ? null : place.code;
}

// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
export async function keptFromAi(
  state: AiState,
  ctx: CallContext,
  { project }: { readonly project: ProjectId | null },
): Answer<C.KeptAway, Placed> {
  const no = await notPlaced(state, ctx, project);
  return no === null ? accept(keptAway(state, project === null ? TEAM : { kind: "project", project })) : refuse(no);
}

// canon:a77h97 — AI providers
// canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
export async function aiCatalog(state: AiState, ctx: CallContext, { project }: { readonly project: ProjectId | null }) {
  // Waited for first, so that the caller's place is judged as the catalog is read.
  await judgeShipped(state);
  const no = await notPlaced(state, ctx, project);
  if (no !== null) return refuse(no);
  const catalog = new Catalog(state);
  const terms = termsFor(state, project, ctx.caller);
  return accept({
    list: catalog.listState,
    providers: [
      ...(catalog.list?.providers ?? []),
      ...catalog.own.map(({ ai }) => ({
        provider: ai.recipient.provider,
        name: { und: ai.host },
        page: ai.address,
      })),
    ],
    plans: catalog.plans,
    // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
    doubtful: catalog.plans.flatMap(({ plan, signIn }) => {
      const words = doubtfulWords(signIn);
      return words.length === 0 ? [] : [{ plan, words }];
    }),
    // canon:jg6v82 — Test an AI that isn't listed
    ownForms: TEST_FORMS.filter((form) => state.given.adapters.some(({ name }) => name === form.adapter)),
    teamChecks: teamChecks(state),
    entries: catalog.views.map((view) => ({
      ai: view.entry,
      notOffered: byName(PARTS, (part) => reasonsAnywhere(catalog, view, part, terms)),
    })),
  });
}

// canon:npzxaq — Results other teams sent
export async function aiResults(state: AiState, ctx: CallContext): Answer<readonly C.SharedResult[], NotASession> {
  if (!isSession(ctx)) return refuse("not_a_session");
  return accept((await catalogNow(state)).list?.results ?? []);
}
