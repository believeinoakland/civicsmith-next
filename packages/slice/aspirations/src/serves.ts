// What work serves now, for the order of work alone. Nothing here waits, applies a sight or is told to anybody.
import { projectsDrawing } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { directs, type Held, inForce, targetsOf } from "./held.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const registerOpenGaps: typeof C.registerOpenGaps = (handle, reader) => {
  const state = State.of(handle);
  if (state.gaps !== null) return refuse("open_gaps_registered");
  state.gaps = reader;
  return accept(true);
};

// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
export const workServes: typeof C.workServes = (handle, over, project) => {
  const state = State.of(handle);
  if (state.gaps?.(over, project) === true) return "objective_gap";
  const { inquiries, whole } = state.given;
  const targets = targetsOf(state, whole(), over);
  const found = inForce(state, { project: project ?? { any: true }, members: "none" }).filter((held) =>
    directs(held, targets),
  );
  // Over a question that no project was named for, a project's own aspiration counts where the project draws on it.
  const drawing =
    project === null && targets.ofQuestion && found.length > 0
      ? new Set<string>(projectsDrawing(inquiries, over).map((one) => one.project))
      : null;
  const counts = ({ project: own }: Held) => own === null || drawing === null || drawing.has(own);
  return found.some(counts) ? "aspiration" : null;
};

// canon:vzyb13 — Aspirations set priority and never filter evidence
export const servesMine: typeof C.servesMine = (handle, ctx, over) => {
  const state = State.of(handle);
  const mine = inForce(state, { project: null, members: { member: ctx.caller } }).filter(
    (held) => held.member === ctx.caller,
  );
  if (mine.length === 0) return new Set();
  return new Set(
    over.filter((id) => {
      const targets = targetsOf(state, ctx, id);
      return mine.some((held) => directs(held, targets));
    }),
  );
};
