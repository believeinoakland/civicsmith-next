// What the team's active profiles give a packet: the deadlines that bind a claim or a defense, each counted where its
// day can be told; and the legal organizations that take such matters.
import { rereadDue } from "@civicsmith/found-jurisdictions";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ActionKind } from "@civicsmith/slice-action";
import type { DeterminationShown } from "@civicsmith/slice-determinations";
import { dueDate } from "@civicsmith/substrate-calendar";
import { eventOf, isDayUnfound } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";

type Holds = NonNullable<C.PacketShown["holds"]>;
type Fact = { readonly [field: string]: JsonValue | undefined };
const factsOf = (section: JsonValue | undefined): readonly Fact[] =>
  Array.isArray(section) ? section.filter((one): one is Fact => typeof one === "object" && one !== null) : [];
const textOf = (value: JsonValue | undefined) => (typeof value === "string" ? value : "");
const isAmong = (value: JsonValue | undefined, one: string) => Array.isArray(value) && value.includes(one);

/** The deadlines a packet says bind it. A rule whose time runs from the act is counted from the act of each
 *  determination; one whose time runs from anything else, as from service, is said with no day, since nothing here
 *  knows that one, and so is one whose act has a day that the passage cited for it was found not to give. */
// canon:84v8v9 — A defense packet holds each challenged statement with its findings, the pressure received and the defense deadlines
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:8ghvb1 — Undetermined is a first-class answer
export function deadlinesOf(
  state: State,
  ctx: CallContext,
  side: C.PacketShown["for"],
  kind: ActionKind | null,
  determinations: readonly DeterminationShown[],
): Holds["deadlines"] {
  const { view } = state.given.profiles();
  const binds = (one: Fact) =>
    (one.applies_to === "claim" && (one.defends === true) === (side === "defense")) ||
    (kind !== null && one.applies_to === kind && one.owed_by === "group");
  return factsOf(view.deadlines)
    .filter(binds)
    .flatMap((one): readonly { readonly [key: string]: unknown }[] => {
      const said = { rule: textOf(one.rule), citation: textOf(one.citation) };
      if (one.starts !== "act" || determinations.length === 0) return [{ ...said, of: null, due: null }];
      return determinations.map(({ determination, act }) => {
        const event = act.event === null ? null : eventOf(state.given.time, ctx, act.event);
        const isUnfound = event?.ok === true && isDayUnfound(state.given.time, ctx, event.value);
        const due =
          act.event === null || isUnfound
            ? null
            : dueDate(state.given.calendar, ctx, {
                ...{ basis: "rule", rule: said.rule, anchor: { event: act.event }, office: act.office },
              });
        return { ...said, of: determination, due: due?.ok === true ? due.value : null };
      });
    }) as unknown as Holds["deadlines"];
}

/** The organizations that take such matters: for a defense, those that defend; for a claim, those that weigh actions of
 *  its action's kind, or any where it has none. Whether anybody read the entry again at its source is said of each. */
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
export function organizationsOf(
  state: State,
  side: C.PacketShown["for"],
  kind: ActionKind | null,
): Holds["organizations"] {
  const takes = (one: Fact) =>
    side === "defense"
      ? one.defends === true
      : kind === null
        ? Array.isArray(one.evaluates) && one.evaluates.length > 0
        : isAmong(one.evaluates, kind);
  return factsOf(state.given.profiles().view.legal_organisations)
    .filter(takes)
    .map((one) => ({
      name: textOf(one.name),
      contacts: factsOf(one.contacts).map(({ how, value }) => ({ how: textOf(how), value: textOf(value) })),
      reread: rereadDue(one as JsonValue).due !== "now",
    }));
}
