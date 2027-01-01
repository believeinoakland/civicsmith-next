// What the owners of a project are told of a letter that is approved and not sent: that it speaks of a rule whose breach was
// since put right, or of which something tells otherwise how it stood, by what not everyone in the project sees. Whoever
// wrote the letter may not know, and is told nothing by it. It judges nothing anew: it says to an owner what the letter's
// page says to them (`rulesOtherwise`). An item is derived at each reading, and nothing is kept of it.
import { declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { actionOver, type RuleOtherwise } from "@civicsmith/slice-filing-facts";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, TYPE } from "./declare.ts";
import { type TextSeen, textSeen } from "./eyes.ts";
import { approvalsHeld, textsApproved } from "./held.ts";
import { latestOf } from "./outgoing.ts";
import { rulesOtherwise } from "./spoken.ts";
import { orderAfter, positionAt, type State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

const CODES = ["approved_rule_put_right", "approved_rule_otherwise"] as const;
export const OTHERWISE = must(
  declareItemKind<C.OwnersToldCode>({
    owner: PACKAGE_NAME,
    name: "approved_told_otherwise",
    // Never given to another kind: what members did with items is kept under it.
    id: "filings-2",
    aboutBody: true,
    machineWork: false,
    says: CODES,
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for an approved text that owners know more of",
);

/** A rule told, as an instance that no other rule or part of one takes. */
const instanceOf = ({ norm, portion, citedAs }: RuleOtherwise) =>
  portion === null
    ? { kind: "norm", id: norm, title: citedAs }
    : { kind: "norm_portion", id: `${norm} ${portion}`, title: citedAs };

/** What an owner is told of one text, by each code apart; nothing to anybody else. That the caller owns the project is
 *  asked before anything is judged. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function toldOf(state: State, { text, eyes }: TextSeen): readonly { readonly place: 0 | 1; readonly item: Item }[] {
  const { project } = text;
  if (project === null || eyes.action === null || actionOver(eyes.action)) return [];
  const place = gate(state.given.stances, eyes.ctx, project);
  if (!place.ok || !place.value.acts.may || !place.value.acts.owns) return [];
  const of = latestOf(state, text);
  const [first] = approvalsHeld(state, text.text).filter(
    (one) => one.version === of.version.version && one.state === "standing",
  );
  if (first === undefined) return [];
  const rules = rulesOtherwise(state, eyes.ctx, of);
  return ([0, 1] as const).flatMap((place) => {
    const code = CODES[place];
    const its = rules.filter(({ putRight }) => putRight === (code === "approved_rule_put_right"));
    if (its.length === 0) return [];
    const says = { code, values: {} } as const;
    const item: Item = {
      ...{ kind: OTHERWISE, key: `${of.version.act} ${code}`, summary: says, detail: says },
      ...{ subject: { kind: TYPE.name, id: text.text, title: null }, instances: its.map(instanceOf) },
      case: { kind: "project", id: project },
      basis: { rests: [{ kind: "action", id: text.action }], derivation: { shown: true, how: says } },
      ...{ door: null, options: [], raised: { at: first.at }, deadline: null, addressed: [{ to: "owners", project }] },
    };
    return [{ place, item }];
  });
}

const LIST = "owners";
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const ownersProducer = (state: State): ItemProducerSpec => ({
  name: "filings_owners",
  raises: [OTHERWISE],
  async read(ctx, after, limit) {
    state.moved();
    // A place is that of the text, twice over, and of which of its two items.
    const from = orderAfter(state, LIST, after, -1);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    const found: { readonly order: number; readonly item: Item }[] = [];
    for (const { text, order } of textsApproved(state, Math.floor(from.value / 2) - 1)) {
      if (found.length > limit) break;
      const seen = textSeen(state, ctx, text);
      for (const { place, item } of seen === null ? [] : toldOf(state, seen))
        if (2 * order + place > from.value) found.push({ order: 2 * order + place, item });
    }
    const page = found.slice(0, limit);
    const last = page.at(-1);
    const next = found.length > limit && last !== undefined ? positionAt(state, LIST, last.order) : null;
    return accept({ items: page.map(({ item }) => item), next });
  },
});
