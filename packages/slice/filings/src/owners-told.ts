// What the owners of a project are told of a letter that is approved and not sent: that it speaks of a rule whose breach was
// since put right, or of which something tells otherwise how it stood, by what not everyone in the project sees; or whose cure
// stands no more, though nothing shows that it didn't put the breach right. Whoever
// wrote the letter may not know, and is told nothing by it. It judges nothing anew: it says to an owner what the letter's
// page says to them (`rulesOtherwise`). Each owner has an item of their own, since two may see two papers on one rule: what one
// marks done would else take from the other what only they know, and tell them that the first was told something. An item is
// derived at each reading, and nothing is kept of it. Likewise an owner who approved it not themself is told that what it
// rests on moved, by their own sight: who approved it may not see that, and is then told nothing by it. And an owner who sees
// a count of people by race or the like beneath a small number that it says is told of that, which would have stood in the
// way of an approval by somebody who sees it; and so is one who sees that an exhibit of it lists people so, unless an approver
// said that it lists nobody.
import type { Id } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { actionOver, type RuleOtherwise } from "@civicsmith/slice-filing-facts";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, TYPE } from "./declare.ts";
import { type TextSeen, textSeen } from "./eyes.ts";
import { approvalsHeld, textHeld, textsApproved } from "./held.ts";
import { printedWith } from "./lines.ts";
import { listsStill } from "./lists.ts";
import { approvalMoved, latestOf } from "./outgoing.ts";
import { saysSmallCount } from "./sentences.ts";
import { rulesOtherwise } from "./spoken.ts";
import { isApprovalGood, sentNow } from "./standing.ts";
import { orderAfter, positionAt, type State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

const CODES = [
  "approved_rule_put_right",
  "approved_rule_otherwise",
  "approved_rests_moved",
  "approved_small_count",
  "approved_lists_people",
] as const;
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

/** Whether a call is that of an owner who may act in a project. */
function owns(state: State, ctx: CallContext, project: Id<string>): boolean {
  const place = gate(state.given.stances, ctx, project);
  return place.ok && place.value.acts.may && place.value.acts.owns;
}
/** What an owner is told of one text of their project, by each code apart. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
async function toldOf(
  state: State,
  { text, eyes }: TextSeen,
): Promise<readonly { readonly place: 0 | 1 | 2 | 3 | 4; readonly item: Item }[]> {
  const { project } = text;
  const { caller } = eyes.ctx;
  if (project === null || eyes.action === null || actionOver(eyes.action)) return [];
  const of = latestOf(state, text);
  const good = approvalsHeld(state, text.text).filter((one) => isApprovalGood(state, one, of.version));
  const [first] = good;
  if (first === undefined) return [];
  // Whoever approved it has a To-do of their own, by the same judges.
  const moved = !good.some(({ by }) => by === caller) && good.some((one) => approvalMoved(eyes, of, one));
  const rules = rulesOtherwise(state, eyes.ctx, of);
  // Whoever approved it may not see the count, and nothing told them that anything was withheld.
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  const isSmall = await saysSmallCount(eyes, of.version);
  // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
  // Nor where somebody who approved it said of all that the owner sees there that it lists nobody: that stands on its page.
  const isListing = printedWith(eyes, of).exhibits.some(({ piece }) => listsStill(eyes, piece.document, good));
  const own = { approved_rests_moved: moved, approved_small_count: isSmall, approved_lists_people: isListing };
  return ([0, 1, 2, 3, 4] as const).flatMap((place) => {
    const code = CODES[place];
    const isOfRules = code === "approved_rule_put_right" || code === "approved_rule_otherwise";
    const its = isOfRules ? rules.filter(({ putRight }) => putRight === (code === "approved_rule_put_right")) : [];
    const isTold = isOfRules ? its.length > 0 : own[code];
    if (!isTold) return [];
    const says = { code, values: {} } as const;
    const item: Item = {
      ...{ kind: OTHERWISE, key: `${of.version.act} ${code} ${caller}`, summary: says, detail: says },
      ...{ subject: { kind: TYPE.name, id: text.text, title: null }, instances: its.map(instanceOf) },
      case: { kind: "project", id: project },
      basis: { rests: [{ kind: "action", id: text.action }], derivation: { shown: true, how: says } },
      ...{
        door: null,
        options: [],
        raised: { at: first.at },
        deadline: null,
        addressed: [{ to: "member", member: caller }],
      },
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
    // A place is that of the text, as often as it may have items, and of which of these.
    const from = orderAfter(state, LIST, after, -1);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    // That the caller owns the project, and that the text isn't sent, is asked before any sight is judged, since every letter
    // that was ever approved is passed here.
    const owned = new Map<string, boolean>();
    const isTheirs = (id: string): boolean => {
      const project = textHeld(state, id)?.project ?? null;
      if (project === null) return false;
      const is = owned.get(project) ?? owns(state, ctx, project);
      owned.set(project, is);
      return is && sentNow(state, id) === null;
    };
    const found: { readonly order: number; readonly item: Item }[] = [];
    for (const { text, order } of textsApproved(state, Math.floor(from.value / CODES.length) - 1)) {
      if (found.length > limit) break;
      const seen = isTheirs(text) ? textSeen(state, ctx, text) : null;
      for (const { place, item } of seen === null ? [] : await toldOf(state, seen))
        if (CODES.length * order + place > from.value) found.push({ order: CODES.length * order + place, item });
    }
    const page = found.slice(0, limit);
    const last = page.at(-1);
    const next = found.length > limit && last !== undefined ? positionAt(state, LIST, last.order) : null;
    return accept({ items: page.map(({ item }) => item), next });
  },
});
