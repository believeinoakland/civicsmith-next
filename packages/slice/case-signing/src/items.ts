// What a project's members are told: a signing that was stopped, a draft whose case an owner was asked to sign, and a case
// that every other owner agrees to.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type DraftHeld, draftReached } from "@civicsmith/slice-case-drafts";
import { agreedCasesOf, heldStateOf, type OwnersLooks, prepareCase } from "@civicsmith/slice-case-preparation";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { askingsFor } from "./asking.ts";
import { PACKAGE_NAME, signCase } from "./declare.ts";
import { positionIn } from "./door.ts";
import { isAgreed, looksAt, ofPreparation, reasonTold, type Signing, signingsOf } from "./signings.ts";
import type { State } from "./state.ts";
import { accept, must } from "./values.ts";

/** Why a signing may have been stopped, each code once. The type makes the list whole. */
const STOPPED_BY: Readonly<Record<C.StoppedBy, true>> = {
  not_held: true,
  case_not_ready: true,
  case_format_unknown: true,
  case_too_large: true,
  case_method_unknown: true,
  case_malformed: true,
  case_page_differs: true,
  team_differs: true,
  case_checks_failed: true,
  rule_files_outdated: true,
  owners_not_agreed: true,
  thinking_judged_since: true,
  finding_unsigned: true,
  evidence_unsigned: true,
  signature_refused: true,
  key_not_accepted: true,
  not_an_owner: true,
  file_absent: true,
  gave_up: true,
  bytes_unknown: true,
  case_not_drawn: true,
  case_other_project: true,
  edition_held: true,
  edition_stale: true,
  finding_edition_differs: true,
  question_unworded: true,
  material_unlawful: true,
  numbers_unsure: true,
  signing_misdated: true,
};
const kindOf = <C extends string>(name: string, id: string, says: readonly C[]): ItemKind<C> =>
  must(
    declareItemKind<C>({
      owner: PACKAGE_NAME,
      name,
      id,
      aboutBody: false,
      machineWork: false,
      says,
      class: "to_do",
      resolves: "general_resolve",
    }),
    `the kind of item ${name}`,
  );
// canon:cg6zej — Publication ceremony
const STOPPED = kindOf<C.NotPublishedCode>("case_not_published", "case-signing-1", [
  "publishing_stopped",
  ...(Object.keys(STOPPED_BY) as C.StoppedBy[]),
]);
const ASKED = kindOf<C.AskedToSignCode>("asked_to_sign", "case-signing-2", ["asked_to_sign"]);
const AGREED = kindOf<C.AllAgreedCode>("case_agreed", "case-signing-3", ["all_agreed"]);
export const CASE_SIGNING_ITEMS: typeof C.CASE_SIGNING_ITEMS = Object.freeze([STOPPED, ASKED, AGREED] as const);

const DRAFT = "case_draft";
const PREPARED = "prepared_case";
type Told = { readonly at: Instant; readonly item: Item };
/** What the kinds say alike: they are of a draft, and go to its project's owners. */
const common = ({ project, draft, parts }: DraftHeld, at: Instant) =>
  ({
    subject: { kind: DRAFT, id: draft, title: parts.title.words },
    instances: [],
    case: { kind: "project", id: project },
    door: null,
    raised: { at },
    deadline: null,
    // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
    addressed: [{ to: "owners", project }],
  }) as const;
const toPrepare = (draft: string): ItemAct<AnyOp> => ({
  op: prepareCase,
  on: { kind: DRAFT, id: draft },
});

/** The signings of a project whose stop is still to be told: neither signed again since nor out by another signing. */
function stoppedOf(state: State, project: Id<string>): readonly Signing[] {
  const all = signingsOf(state, project);
  const isSame = (one: Signing, { as }: Signing) => one.as.case === as.case && one.as.edition === as.edition;
  return all.filter(
    (its) =>
      its.stoppedAt !== null &&
      !all.some((one) => one.place > its.place && isSame(one, its)) &&
      !editionsOf(state.given.publication, its.as.case).some((one) => one.edition === its.as.edition),
  );
}
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
function stoppedItem(state: State, ctx: CallContext, signing: Signing, looks: OwnersLooks | null): readonly Told[] {
  const { project, preparation, place, as, stoppedAt } = signing;
  const draft = draftReached(state.given.caseDrafts, ctx, project, signing.draft);
  if (!draft.ok || stoppedAt === null) return [];
  const values = { edition: as.edition };
  const on = { kind: PREPARED, id: preparation };
  const mayBeSigned =
    heldStateOf(state.given.preparing, project, preparation)?.is === "held" && isAgreed(state, signing, null, looks);
  const item: Item<C.NotPublishedCode> = {
    ...common(draft.value, stoppedAt),
    kind: STOPPED,
    key: `${project}:${place}`,
    summary: { code: "publishing_stopped", values },
    detail: { code: reasonTold(state, ctx, signing).why, values },
    basis: { rests: [on], derivation: null },
    options: [toPrepare(signing.draft), ...(mayBeSigned ? [{ op: signCase, on }] : [])],
  };
  return [{ at: stoppedAt, item }];
}
function askedItem({ asking, draft }: ReturnType<typeof askingsFor>[number]): Told {
  const said = { code: "asked_to_sign", values: { by: asking.by } } as const;
  const item: Item<C.AskedToSignCode> = {
    ...common(draft, asking.at),
    kind: ASKED,
    key: `${asking.project}:${asking.place}`,
    summary: said,
    detail: said,
    basis: { rests: [{ kind: DRAFT, id: asking.draft }], derivation: null },
    options: [toPrepare(asking.draft)],
  };
  return { at: asking.at, item };
}

/** The cases that the caller prepared and every other owner asked has agreed to, each until it is signed after that. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
const agreedItems = async (state: State, ctx: CallContext, project: Id<string>): Promise<readonly Told[]> =>
  (await agreedCasesOf(state.given.preparing, project, ctx.caller)).flatMap(({ preparation, draft: of, as, at }) => {
    const [signed] = ofPreparation(state, { project, preparation });
    if (signed !== undefined && compareInstants(signed.signedAt, at) >= 0) return [];
    const draft = draftReached(state.given.caseDrafts, ctx, project, of);
    if (!draft.ok) return [];
    const said = { code: "all_agreed", values: { edition: as.edition } } as const;
    const on = { kind: PREPARED, id: preparation };
    const item: Item<C.AllAgreedCode> = {
      ...common(draft.value, at),
      kind: AGREED,
      key: `${preparation}:${at}`,
      summary: said,
      detail: said,
      basis: { rests: [on], derivation: null },
      options: [{ op: signCase, on }],
      addressed: [{ to: "member", member: ctx.caller }],
    };
    return [{ at, item }];
  });

/** The place of an item among a reader's: when it was raised, its kind and its key, which no other has. */
const placeOf = ({ at, item }: Told): string => `${at} ${item.kind.description.id} ${item.key}`;
export const producer = (state: State): ItemProducerSpec => ({
  name: "case_signing",
  raises: CASE_SIGNING_ITEMS,
  async read(ctx, after, limit) {
    const all: Told[] = [];
    for (const project of state.given.everyProject()) {
      const looks = stoppedOf(state, project).length > 0 ? await looksAt(state, project) : null;
      const agreed = positionIn(state, ctx, project) === "owner" ? await agreedItems(state, ctx, project) : [];
      // Asked again after those waits.
      if (positionIn(state, ctx, project) === null) continue;
      all.push(
        ...stoppedOf(state, project).flatMap((signing) => stoppedItem(state, ctx, signing, looks)),
        ...askingsFor(state, ctx, project).map(askedItem),
        ...(positionIn(state, ctx, project) === "owner" ? agreed : []),
      );
    }
    const told = all
      .map((one: Told) => ({ place: placeOf(one), item: one.item }))
      .sort((a, b) => (a.place < b.place ? -1 : 1))
      .filter(({ place }) => after === null || place > after);
    const page = told.slice(0, limit);
    return accept({
      items: page.map(({ item }) => item),
      next: page.length < told.length ? (page.at(-1)?.place ?? null) : null,
    });
  },
});
