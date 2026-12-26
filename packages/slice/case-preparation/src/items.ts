// What members are told: that a check came to be void, and that a case being prepared would publish a method note.
// An item is derived at each reading, under the caller's own sight.
import { declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { CaseComposed } from "@civicsmith/slice-case-checks";
import { editionsOf } from "@civicsmith/slice-publication";
import { readCalculation } from "@civicsmith/substrate-analysis";
import type * as C from "../contract.ts";
import { checkCase, PACKAGE_NAME, readPrepared } from "./declare.ts";
import { type Held, isOpen, lastOf, stateOf } from "./held.ts";
import { positionIn, type State } from "./state.ts";
import { ENDED, PREPARED } from "./tables.ts";
import { accept, fromJson, json, must } from "./values.ts";

const VOID = must(
  declareItemKind<C.CheckVoidCode>({
    owner: PACKAGE_NAME,
    name: "prepared_case_void",
    // Never given to another kind: what members did with items is kept under it.
    id: "case-preparation-1",
    aboutBody: false,
    machineWork: false,
    says: [
      "preparer_changed",
      "counsel_matter",
      "finding_moved",
      "source_lapsed",
      "acceptance_lapsed",
      "copy_lapsed",
      "material_removed",
      "credit_changed",
      "bar_changed",
      "lens_changed",
      "stake_changed",
      "conflict_moved",
      "calculation_changed",
      "standard_changed",
      "register_changed",
      "actions_changed",
      "determination_changed",
      "edition_overtaken",
      "material_deleted",
      "check_fails",
      "put_back",
    ],
    class: "status",
  }),
  "the kind of item for a check that is void",
);
const NOTE = must(
  declareItemKind<C.NoteTravelsCode>({
    owner: PACKAGE_NAME,
    name: "method_note_travels",
    id: "case-preparation-2",
    aboutBody: false,
    machineWork: false,
    says: ["method_note_in_a_case"],
    class: "status",
  }),
  "the kind of item for a method note that a case would publish",
);
export const CASE_PREPARATION_ITEMS: typeof C.CASE_PREPARATION_ITEMS = Object.freeze([VOID, NOTE] as const);

/** Whether any edition with this case's number is published, whatever its text. */
const isOut = (state: State, { as }: Pick<Held, "as">): boolean =>
  editionsOf(state.given.publication, as.case).some(({ edition }) => edition >= as.edition);
const isOwnAct = (why: C.VoidCause): why is "replaced" | "ended" => why === "replaced" || why === "ended";

/** The checks of the caller's projects that something voided, each the last of its edition. It goes by the voids that
 *  were written, whose instant is known: the consumer writes each soon after it is found. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
const voids = (state: State, ctx: CallContext): readonly Item[] =>
  state.given
    .everyProject()
    .filter((project) => positionIn(state, ctx, project) !== null)
    .flatMap((project) =>
      state
        .rows(
          project,
          sql`SELECT p.preparation, p.draft, p.case_id, p.edition, e.causes, e.at FROM ${ENDED} e JOIN ${PREPARED} p ON p.project = e.project AND p.preparation = e.preparation WHERE e.project = ${project} AND e.became = 'void' AND NOT EXISTS (SELECT 1 FROM ${PREPARED} l WHERE l.project = p.project AND l.case_id = p.case_id AND l.edition = p.edition AND l.act > p.act)`,
        )
        .flatMap((row): Item[] => {
          const why = fromJson<readonly C.VoidCause[]>(row.causes);
          const code = why.find((one): one is C.CheckVoidCode => !isOwnAct(one));
          const as = { case: String(row.case_id), edition: Number(row.edition) } as Held["as"];
          if (code === undefined || why.includes("ended") || isOut(state, { as })) return [];
          const preparation = String(row.preparation);
          const says = { code, values: {} };
          return [
            {
              kind: VOID,
              key: preparation,
              subject: { kind: "prepared_case", id: preparation, title: null },
              instances: [],
              case: { kind: "project", id: project },
              summary: says,
              detail: says,
              basis: { rests: [{ kind: "prepared_case", id: preparation }], derivation: null },
              door: [{ op: checkCase, on: { kind: "case_draft", id: String(row.draft) } }],
              options: [],
              raised: { at: String(row.at) as Held["at"] },
              deadline: null,
              addressed: [{ to: "owners", project }],
            },
          ];
        }),
    );

type Noted = CaseComposed["notes"][number];
type Told = { readonly key: string; readonly calculation: string; readonly at: string; readonly in: Held | null };
/** The method notes of the caller's own that a case not yet published would carry. One who has joined its project is
 *  told of each case while it would; to one who has not, it is one item a calculation, which says neither how many
 *  cases there are nor that one came to do without. */
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
// canon:yw3b6b — A hidden project answers as an id that names nothing
function notes(state: State, ctx: CallContext): readonly Item[] {
  if (ctx.class !== "interface") return [];
  const told = new Map<string, Told>();
  for (const project of state.given.everyProject()) {
    const joined = positionIn(state, ctx, project) !== null;
    const rows = state.rows(
      project,
      sql`SELECT case_id, edition, notes, named_at FROM ${PREPARED} WHERE project = ${project} AND instr(notes, ${json(ctx.caller)}) > 0 ORDER BY act`,
    );
    for (const row of rows) {
      const as = { case: String(row.case_id), edition: Number(row.edition) } as Held["as"];
      const mine = fromJson<readonly Noted[]>(row.notes).filter(({ by }) => by === ctx.caller);
      if (mine.length === 0 || isOut(state, { as })) continue;
      const last = joined ? lastOf(state, project, as) : null;
      if (joined && (last === null || !isOpen(stateOf(state, last).stands))) continue;
      for (const { calculation } of mine) {
        if (last !== null && !last.notes.some((one) => one.calculation === calculation && one.by === ctx.caller))
          continue;
        const key = last === null ? calculation : `${as.case}:${as.edition}:${calculation}`;
        const at = String(row.named_at);
        const before = told.get(key);
        if (before === undefined || at < before.at) told.set(key, { key, calculation, at, in: last });
      }
    }
  }
  return [...told.values()].map(({ key, calculation, at, in: held }) => {
    const says = { code: "method_note_in_a_case", values: {} } as const;
    const its = { kind: "calculation", id: calculation };
    const prepared = held === null ? [] : [{ kind: "prepared_case", id: held.preparation }];
    return {
      kind: NOTE,
      key,
      subject: { ...its, title: null },
      instances: [],
      case: held === null ? null : { kind: "project", id: held.draft.project },
      summary: says,
      detail: says,
      basis: { rests: [its, ...prepared], derivation: null },
      door: [{ op: readCalculation, on: its }],
      options: prepared.map((on) => ({ op: readPrepared, on })),
      raised: { at: at as Held["at"] },
      deadline: null,
      addressed: [{ to: "member", member: ctx.caller }],
    };
  });
}

/** Its items by their keys, so that a position is the key of the last one answered, which the caller saw. */
export const producer = (state: State): ItemProducerSpec => ({
  name: "prepared_cases",
  raises: CASE_PREPARATION_ITEMS,
  async read(ctx, after, limit) {
    const found = [...voids(state, ctx), ...notes(state, ctx)]
      .map((item) => ({ item, at: item.key }))
      .sort((a, b) => (a.at < b.at ? -1 : 1))
      .filter(({ at }) => after === null || at > after);
    const page = found.slice(0, limit);
    return accept({
      items: page.map(({ item }) => item),
      next: found.length > limit ? (page.at(-1)?.at ?? null) : null,
    });
  },
});
