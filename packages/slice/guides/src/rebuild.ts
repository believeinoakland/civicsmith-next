// What guides does over its own tables once a team's copy is put back: where each guide stands is worked out again from
// the guide, its text and the acts on it, so many guides a call.
import { type OwnerRebuild, parseActor, type Row, sql } from "@civicsmith/kernel-store";
import type { GuideAct, GuideBody, GuideStanding, Guides } from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { kindKey } from "./judge.ts";
import { accept, must } from "./outcome.ts";
import { json } from "./shapes.ts";
import { GuidesState, runIn } from "./state.ts";
import { ACT, GUIDE, GUIDE_TEXT, STANDING } from "./tables.ts";

/** How many guides one call works out. */
const BATCH = 100;

type Placed = Exclude<GuideStanding["state"], "library">;

/** The state an act puts a guide of a member's own, or of another team's, in; `null` for one that moves none. */
const movesTo = (did: GuideAct["did"], fromMember: boolean): Placed | null => {
  switch (did) {
    case "written":
    case "taken_in":
    case "withdrawn":
      return fromMember ? "own" : "copy";
    case "adopted":
      return "team";
    case "retired":
    case "text_expunged":
      return "retired";
    default:
      return null;
  }
};

type Standing = { readonly state: Placed; readonly by: Row };

/** Where a guide stands by its acts, oldest first: its state, and the act that put it there. An act that finds a guide
 *  in the state it would put it in leaves it as it was. */
const standingOf = (acts: readonly Row[], fromMember: boolean): Standing | null =>
  acts.reduce<Standing | null>((at, act) => {
    const to = movesTo(act.did as GuideAct["did"], fromMember);
    return to === null || to === at?.state ? at : { state: to, by: act };
  }, null);

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
export function guidesRebuild(guides: Guides): OwnerRebuild {
  const state = GuidesState.of(guides);
  const actor = must(parseActor(PACKAGE_NAME), "guides as an actor");
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([STANDING.name]),
    rebuild: (after: string | null): string | null => {
      const held = state.rows(
        sql`SELECT g.id, g.origin, g.by, x.body FROM ${GUIDE} AS g LEFT JOIN ${GUIDE_TEXT} AS x ON x.guide = g.id WHERE g.id > ${after ?? ""} ORDER BY g.id LIMIT ${BATCH}`,
      );
      must(
        state.act(actor, (tx) => {
          for (const { id, origin, by, body } of held) {
            const guide = String(id);
            const fromMember = origin === "member";
            const acts = runIn(tx, sql`SELECT * FROM ${ACT} WHERE guide = ${guide} ORDER BY n`);
            const stands = standingOf(acts, fromMember);
            const written = acts[0];
            if (stands === null || written === undefined)
              throw new TypeError("guides: a guide put back has no act that made it");
            const says = body === null ? null : json<GuideBody>(String(body));
            runIn(
              tx,
              sql`INSERT OR REPLACE INTO ${STANDING} (guide, purpose, kind, author, state, by, at, placed, written) VALUES (${guide}, ${says?.purpose ?? ""}, ${says === null ? "" : kindKey(says)}, ${fromMember ? String(by) : null}, ${stands.state}, ${String(stands.by.by)}, ${String(stands.by.at)}, ${Number(stands.by.write_order)}, ${Number(written.write_order)})`,
            );
          }
          return accept(true);
        }),
        "where the guides stand",
      );
      return held.length < BATCH ? null : String(held.at(-1)?.id);
    },
  });
}
