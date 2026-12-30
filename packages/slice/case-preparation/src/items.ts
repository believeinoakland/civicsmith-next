// What members are told: that a check came to be void, that a case being prepared would publish a method note, that their
// agreement to one is asked, and that another owner objects.
// An item is derived at each reading, under the caller's own sight.
import { declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { CaseComposed } from "@civicsmith/slice-case-checks";
import { editionsOf } from "@civicsmith/slice-publication";
import { readCalculation } from "@civicsmith/substrate-analysis";
import type * as C from "../contract.ts";
import { agreeToCase, checkCase, PACKAGE_NAME, readPrepared, withholdAgreement } from "./declare.ts";
import { type Held, isOpen, lastingOf, lastOf, stateOf } from "./held.ts";
import { askingIn } from "./owners.ts";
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
      "left_out_changed",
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
const AGREEMENT_ASKED = must(
  declareItemKind<C.AgreementAskedCode>({
    owner: PACKAGE_NAME,
    name: "agreement_asked",
    id: "case-preparation-3",
    aboutBody: false,
    machineWork: false,
    says: ["agreement_asked"],
    class: "to_do",
    resolves: [agreeToCase, withholdAgreement],
  }),
  "the kind of item for an agreement that is asked",
);
const OBJECTS = must(
  declareItemKind<C.OwnerObjectsCode>({
    owner: PACKAGE_NAME,
    name: "owner_objects",
    id: "case-preparation-4",
    aboutBody: false,
    machineWork: false,
    says: ["owner_objects"],
    class: "status",
  }),
  "the kind of item for an owner who objects",
);
export const CASE_PREPARATION_ITEMS: typeof C.CASE_PREPARATION_ITEMS = Object.freeze([
  VOID,
  NOTE,
  AGREEMENT_ASKED,
  OBJECTS,
] as const);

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

/** What the owners' agreement asks of the caller, and who of the others objects, in each case still to be signed. Both
 *  are answered to those they are addressed to alone. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
async function agreements(state: State, ctx: CallContext): Promise<readonly Item[]> {
  const told: Item[] = [];
  for (const project of state.given.everyProject()) {
    if (positionIn(state, ctx, project) !== "owner") continue;
    for (const { held, owners } of await askingIn(state, project)) {
      if (positionIn(state, ctx, project) !== "owner") break;
      const objecting = owners.filter(({ owner, stands }) => stands === "objects" && owner !== ctx.caller);
      const asked = owners.filter(({ stands }) => stands === "asked").map(({ owner }) => owner);
      const isAsked = asked.includes(ctx.caller);
      if (!isAsked && objecting.length === 0) continue;
      const { is } = lastingOf(state, held);
      const { preparation, as, by, namedAt } = held;
      const on = { kind: "prepared_case", id: preparation };
      const common = {
        subject: { ...on, title: null },
        instances: [],
        case: { kind: "project", id: project },
        basis: { rests: [on], derivation: null },
        deadline: null,
      } as const;
      const toMembers = (members: readonly Held["by"][]) =>
        members.map((member) => ({ to: "member", member }) as const) as unknown as Item["addressed"];
      // Nobody can agree to one that can't be told, and an objection stands all the while.
      if (isAsked && is === "held") {
        const says = { code: "agreement_asked", values: { by, edition: as.edition } } as const;
        told.push({
          ...{ ...common, kind: AGREEMENT_ASKED, key: preparation, summary: says, detail: says },
          // Its door is its two acts, by the kind: a To-do's leads to no look. The case is read beside them.
          ...{ door: null, options: [{ op: readPrepared, on }], raised: { at: namedAt } },
          addressed: toMembers(asked),
        });
      }
      if (isOpen({ is } as C.HeldState))
        for (const { owner, at, act } of objecting) {
          const says = { code: "owner_objects", values: { by: owner, edition: as.edition } } as const;
          const others = [by, ...owners.map((one) => one.owner)].filter((one) => one !== owner);
          told.push({
            ...{ ...common, kind: OBJECTS, key: `${preparation}:${act}`, summary: says, detail: says },
            ...{ door: [{ op: readPrepared, on }], options: [], raised: { at: at ?? namedAt } },
            addressed: toMembers(others),
          });
        }
    }
  }
  return told;
}

/** Its items by their keys, so that a position is the key of the last one answered, which the caller saw. */
export const producer = (state: State): ItemProducerSpec => ({
  name: "prepared_cases",
  raises: CASE_PREPARATION_ITEMS,
  async read(ctx, after, limit) {
    const found = [...voids(state, ctx), ...notes(state, ctx), ...(await agreements(state, ctx))]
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
