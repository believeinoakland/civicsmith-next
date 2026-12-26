// What the packages beneath and above are given of a project's stances and its bar by a call.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { WorkProduct } from "@civicsmith/slice-bias";
import type * as C from "../contract.ts";
import { barActs, barFrom } from "./bar.ts";
import { type ActKept, barKept, placeOf, stanceOn } from "./documents.ts";
import { type Eyes, eyesOf } from "./gate.ts";
import { Reader, versionsTaken } from "./reader.ts";
import { stanceOpened, stanceWhole } from "./reads.ts";
import type { Stance } from "./stance-table.ts";
import { State } from "./state.ts";
import { readingUnder } from "./strength.ts";
import { ACT } from "./tables.ts";
import { accept, limitOf } from "./values.ts";
import { standingOf } from "./versions.ts";

// ---- for the packages above ----

export const stanceOf: typeof C.stanceOf = async (stances, ctx, project, question) => {
  const opened = stanceOpened(State.of(stances), ctx, project, question);
  return opened.ok ? accept(await stanceWhole(opened.value)) : opened;
};
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const stancesTaken: typeof C.stancesTaken = (stances, ctx, project) => {
  const state = State.of(stances);
  const eyes = eyesOf(state, ctx, project);
  return eyes.ok ? accept(versionsTaken(new Reader(state, eyes.value).stances())) : eyes;
};
const barNow = (state: State, eyes: Eyes): C.BarDeclared | null =>
  barFrom(eyes, barActs(barKept(state, eyes.project)).at(-1));
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
export const barOf: typeof C.barOf = (stances, ctx, project) => {
  const state = State.of(stances);
  const eyes = eyesOf(state, ctx, project);
  return eyes.ok ? accept(barNow(state, eyes.value)) : eyes;
};

// ---- for `slice/import-lens` ----

// canon:962bct — An imported finding is shown against the importing team's own bar
export const importReader: typeof C.importReader = (stances) => {
  const state = State.of(stances);
  return {
    bar(ctx, project) {
      if (project === null) return state.given.defaultBar();
      const eyes = eyesOf(state, ctx, project);
      return eyes.ok ? (barNow(state, eyes.value)?.bar ?? null) : "undetermined";
    },
    async reading(ctx, project, question) {
      const opened = stanceOpened(state, ctx, project, question);
      if (!opened.ok || opened.value.stance.state === "left") return null;
      const { reader, stance } = opened.value;
      const claim =
        stance.concluded === null
          ? null
          : (standingOf(state, ctx, stance.question, stance.concluded.version)?.claim ?? null);
      return { claim, strength: (await readingUnder(reader, stance.question, stance)).strength };
    },
  };
};

// ---- for `slice/bias` ----

type Finding = Extract<ActKept, { readonly did: "concluded" | "looked_again" }>;
/** The findings of a stance that its project still holds to, oldest first: those of the conclusion that stands, and of
 *  each it took the place of. A withdrawal ends them all, and nothing is left or set aside before one. */
// canon:psnfrw — Work product
const findingsOf = ({ acts, state }: Stance): readonly Finding[] =>
  state === "concluded"
    ? acts
        .slice(acts.findLastIndex(({ did }) => did === "withdrawn") + 1)
        .filter((act): act is Finding => act.did === "concluded" || act.did === "looked_again")
    : [];
function productOf(state: State, project: Id<string>, act: string): WorkProduct | null {
  const place = placeOf(state, project, act);
  const stance = place?.question == null ? null : stanceOn(state, project, place.question);
  if (stance === null) return null;
  const findings = findingsOf(stance);
  const at = findings.findIndex((one) => one.act === act);
  const finding = findings[at];
  return finding === undefined
    ? null
    : {
        id: act,
        over: stance.question,
        project,
        member: finding.by,
        lens: finding.lens,
        since: finding.at,
        finished: true,
        remakes: findings[at - 1]?.act ?? null,
      };
}

/** The last place given of each project, by which a page goes on. A project it has nothing of begins at its start. */
type Given = Readonly<Record<string, number>>;
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const findingsUnderLens: typeof C.findingsUnderLens = (stances) => {
  const state = State.of(stances);
  /** Whose act it is. An act's id is found in one project alone. */
  const projectOf = (act: string): Id<string> | null =>
    state.given.everyProject().find((project) => placeOf(state, project, act) !== null) ?? null;
  return {
    page(after, limit) {
      const given: Given = after === null ? {} : (JSON.parse(after) as Given);
      const most = limitOf(limit, 200);
      const found = state.given.everyProject().flatMap((project) => {
        const products: { readonly n: number; readonly project: Id<string>; readonly product: WorkProduct }[] = [];
        for (const { act, n } of state.rows(
          project,
          sql`SELECT act, n FROM ${ACT} WHERE project = ${project} AND n > ${given[project] ?? 0} AND did IN ('concluded', 'looked_again') ORDER BY n`,
        )) {
          const product = productOf(state, project, String(act));
          if (product !== null) products.push({ n: Number(n), project, product });
          if (products.length === most) break;
        }
        return products;
      });
      // Those of one project stay in the order of its own places, whatever their instants.
      const page = found.toSorted((a, b) => a.product.since.localeCompare(b.product.since)).slice(0, most);
      const last = { ...given };
      for (const { project, n } of page) last[project] = Math.max(n, last[project] ?? 0);
      return { products: page.map(({ product }) => product), next: page.length === 0 ? null : JSON.stringify(last) };
    },
    read(id) {
      const project = projectOf(id);
      return project === null ? null : productOf(state, project, id);
    },
    sees(ctx, id) {
      const project = projectOf(id);
      const product = project === null ? null : productOf(state, project, id);
      if (product === null) return false;
      const eyes = eyesOf(state, ctx, project);
      return eyes.ok && new Reader(state, eyes.value).question(product.over).told !== null;
    },
  };
};
