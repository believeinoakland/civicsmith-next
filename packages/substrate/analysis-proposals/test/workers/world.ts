// The world of this package's cases: that of `substrate/analysis`' own, with this package started above it as the
// composition root would, and the reader of members' suggestions a set that a case changes.
import assert from "node:assert/strict";
import {
  bindWorkPackage,
  createWork,
  type RunReads,
  registerRoute,
  registerRunReads,
  type WorkKernel,
  type WorkRequest,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import {
  type Options as Beneath,
  value,
  type World as WorldBeneath,
  world as worldBeneath,
  YEAR,
} from "../../../analysis/test/workers/support.ts";
import {
  ANALYSIS_PROPOSALS_PACKAGE,
  ANALYSIS_WORK_KINDS,
  type AnalysisProposals,
  registerSuggestionsReader,
  startAnalysisProposals,
} from "../../contract.ts";

export * from "../../../analysis/test/workers/support.ts";

export type World = WorldBeneath & {
  readonly proposals: AnalysisProposals;
  /** The members who switched the assistant's suggestions on; none until a case adds one. */
  readonly suggesting: Set<string>;
  /** The requests that the member's route took, the latest last. */
  readonly requests: WorkRequest[];
  readonly work: WorkKernel;
  /** Whether a call may see all that a run had read: any may, until a case says otherwise. */
  readonly reads: { seen: RunReads["seen"] };
};

export type Options = Pick<Beneath, "passageReader"> & {
  /** Leaves the reader of members' suggestions unfilled. */
  readonly suggestionsReader?: boolean;
  /** Leaves the member's route unregistered. */
  readonly route?: boolean;
};

/** Starts everything, and this package last. */
export async function world(
  state: DurableObjectState,
  { suggestionsReader, route, ...options }: Options = {},
): Promise<World> {
  const suggesting = new Set<string>();
  // A work kernel of its own, since the world beneath registers no route.
  const requests: WorkRequest[] = [];
  const kernel = createWork({ fill: (bytes) => crypto.getRandomValues(bytes) });
  const reads: World["reads"] = { seen: () => () => true };
  value(registerRunReads(kernel, { seen: (of) => reads.seen(of) }));
  const work = value(bindWorkPackage(kernel, ANALYSIS_PROPOSALS_PACKAGE.name, ANALYSIS_WORK_KINDS as never));
  const take = async (_ctx: unknown, request: WorkRequest) => {
    requests.push(request);
    return { ok: true, value: true } as const;
  };
  if (route !== false) value(registerRoute(kernel, { route: "member", registered: () => undefined, take }));
  let proposals: AnalysisProposals | null = null;
  const w = await worldBeneath(state, {
    ...options,
    above: {
      of: ANALYSIS_PROPOSALS_PACKAGE,
      kinds: ANALYSIS_WORK_KINDS,
      start: (holds) => {
        proposals = value(startAnalysisProposals({ ...holds, work }));
      },
    },
  });
  if (proposals === null) assert.fail("the package was started");
  if (suggestionsReader !== false) value(registerSuggestionsReader(proposals, (member) => suggesting.has(member)));
  return { ...w, proposals, suggesting, requests, work: kernel, reads };
}

/** A request id in the form `kernel/work` makes. */
export const requestId = (n: number) => `work-${String(n).padStart(32, "0")}` as WorkRequestId;

/** The rows of one of this package's tables. */
export const rowsOf = (state: DurableObjectState, table: string) =>
  state.storage.sql.exec(`SELECT * FROM "meaning__substrate_analysis_proposals__${table}"`).toArray();

/** Makes every marking of a proposal's uptake fail, as a storage failure would; answers what puts it right. */
export function failUptakes(state: DurableObjectState): () => void {
  const db = state.storage.sql;
  db.exec(
    `CREATE TRIGGER fail_uptakes BEFORE UPDATE ON "meaning__substrate_analysis_proposals__proposal" BEGIN SELECT RAISE(ABORT, 'uptakes fail'); END`,
  );
  return () => void db.exec("DROP TRIGGER fail_uptakes");
}

/** A recipe proposed that counts what the reference given holds. */
export const counting = (ref: unknown) => ({
  recipe: {
    question: "How many?",
    kind: "count",
    terms: { counts: "requests", population: null, definition: null, measuresOn: null },
    period: YEAR,
    inputs: [{ name: "n", ref }],
    recipe: {
      method: "bio-calc/1",
      inputs: [{ name: "n", kind: "table" }],
      steps: [{ as: "t", op: "count", from: "n" }],
      output: "t",
    },
  },
});
