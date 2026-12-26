// What was done here in one project, for the packages above, by the order that each act keeps in its own file.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ActKept, actKept, actsAfter, type Did } from "./documents.ts";
import { State } from "./state.ts";
import { ACT } from "./tables.ts";
import { limitOf } from "./values.ts";

const MOST = 200;
const DID: Readonly<Record<Did, C.ProjectChanged["did"]>> = {
  bar: "bar_declared",
  drawn_on: "drawn_on",
  set: "stance_set",
  stood_on: "stood_on",
  concluded: "concluded",
  looked_again: "looked_again",
  withdrawn: "withdrawn",
  applied: "statement_applied",
  flag_looked_at: "flag_looked_at",
  expunged: "expunged",
};
const at = (n: number): C.ProjectPosition => n as C.ProjectPosition;

export const projectChangedAfter: typeof C.projectChangedAfter = (stances, project, after, limit) => {
  const state = State.of(stances);
  const changes = actsAfter(state, project, after ?? 0, limitOf(limit, MOST)).map((place) => {
    const { n, question, by, at: when, did } = actKept(state, project, place.bundle, place.act);
    return { position: at(n), did: DID[did], question: question as C.ProjectChanged["question"], by, at: when };
  });
  return { changes, next: changes.at(-1)?.position ?? after };
};

type Expunged = Extract<ActKept, { readonly did: "expunged" }>;
/** Every expunging after a place that went on under a hold, or while none could be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const projectsExpungedUnderHold: typeof C.projectsExpungedUnderHold = (stances, project, after, limit) => {
  const state = State.of(stances);
  const found = state
    .rows(
      project,
      sql`SELECT bundle, act FROM ${ACT} WHERE project = ${project} AND did = 'expunged' AND n > ${after ?? 0} ORDER BY n`,
    )
    .map(({ bundle, act }) => actKept(state, project, String(bundle), String(act)) as Expunged)
    .flatMap(({ n, ground, by, at: when, hold }) =>
      hold === "clear"
        ? []
        : [{ position: at(n), over: project as Id<string>, ground: ground.ground, by, at: when, hold }],
    )
    .slice(0, limitOf(limit, MOST));
  return { expunged: found, next: found.at(-1)?.position ?? after };
};
