// Action: changing what it says, a part at a time; how careful to be, its laws, what its text claims, whether it is kept
// inside the team and whether a reply is owed, each with a reason; and moving it, to its end among other places.

import { codeWord } from "@civicsmith/edge-words";
import type { ActionState, Resolution } from "@civicsmith/slice-action";
import {
  act,
  called,
  field,
  fold,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  press,
  row,
  said,
  section,
  strong,
  thing,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { labelsHere, moreOf } from "./action-says.ts";
import { type Action, type ActionView, keyOf, lawsKept, mayHere, PARTS, type Part } from "./action-seen.ts";
import { choosingSubject, type Named } from "./choosing.ts";
import { OPS, type Taken } from "./ops.ts";
import {
  byAndWhen,
  courtBefore,
  isUnread,
  line,
  maybe,
  note,
  small,
  subjectNamed,
  valueOf,
  worded,
  wordedOrNone,
  wordsOf,
} from "./parts.ts";
import { tiersSaid } from "./shown.ts";
import { groundFields } from "./start-judged.ts";
import { restsOn } from "./start-rests.ts";
import { type Rest, whomOf } from "./start-seen.ts";
import { statingTier } from "./started.ts";
import { whomTo } from "./whom.ts";

type Change = Taken<"changeAction">["change"];
const missing = (key: Phrase): Missing => ({ missing: key });
const labelOf = (view: ActionView, id: string): string =>
  valueOf(labelsHere(view))?.find((one) => String(one.id) === id)?.label ?? "";

// ---- a part of what it says ----

const LABELS: Readonly<Record<Part, Phrase>> = {
  name: codeWord("action", "name"),
  asks: codeWord("action", "asks"),
  to: codeWord("action", "to"),
  rests: codeWord("action", "rests"),
  contact: codeWord("action", "contact"),
  copied: codeWord("action", "copied"),
  partners: codeWord("action", "partners"),
  press: codeWord("action", "press"),
  stake: codeWord("action", "stake"),
};

/** Several of the registry, each with the way to take it off, and the line by which another is added. */
function several(
  view: ActionView,
  name: "copied" | "partner",
  chosen: readonly Named[],
  keep: (all: readonly Named[]) => void,
  beside?: (one: Named) => View,
): View {
  const { memory, readings, remember } = view;
  const isOffice = name === "copied";
  return together(
    chosen.length === 0
      ? null
      : layout(
          "sheet",
          ...chosen.map((one) =>
            row({
              key: one.id,
              words: one.name === "" ? subjectNamed(labelsHere(view), one.id) : called(one.name),
              says: beside?.(one) ?? null,
              end: press({
                key: `off-${one.id}`,
                label: "screen.start-action.take-off",
                means: "screen.start-action.take-off-means",
                tone: "quiet",
                does: () => keep(chosen.filter(({ id }) => id !== one.id)),
              }),
            }),
          ),
        ),
    choosingSubject({
      name,
      label: isOffice ? "screen.action.add-office" : "screen.action.add-partner",
      help: isOffice ? "screen.start-action.office-help" : "screen.start-action.named-help",
      kinds: isOffice ? ["office"] : ["institution", "body", "movement"],
      enters: isOffice ? ["office"] : ["institution", "body", "movement"],
      looking: memory.looking,
      look: (looking) => remember({ looking }),
      found: maybe(readings.subjects),
      court: readings.court,
      choose: (one) => {
        remember({ looking: null });
        if (!chosen.some(({ id }) => id === one.id)) keep([...chosen, one]);
      },
    }),
  );
}

const RECORDS = ["on_record", "background", "off_record"] as const;
/** The fields of a part, and what they come to. */
function partOf(
  view: ActionView,
  action: Action,
  part: Part,
): { readonly fields: View; readonly change: (given: Given) => Change | Missing } {
  const { memory, remember } = view;
  const at = `part-${part}-${memory.forms}`;
  const [until, from] = [`press-until-${memory.forms}`, `press-from-${memory.forms}`];
  const lines = (most: number, stands: string | null, help?: Phrase): View =>
    field({
      name: at,
      label: LABELS[part],
      ...(help !== undefined && { help }),
      takes: part === "name" ? "line" : "lines",
      most,
      ownWords: true,
      ...(stands !== null && { starts: stands }),
    });
  switch (part) {
    case "name":
      return {
        fields: lines(500, action.name.words),
        change: ({ typed }) =>
          typed(at).trim() === ""
            ? missing("screen.start-action.name-needed")
            : { set: "name", name: worded(typed(at)) },
      };
    case "asks":
      return {
        fields: lines(2_000, action.asks?.words ?? null, "screen.action.blank-none"),
        change: ({ typed }) => ({ set: "asks", asks: wordedOrNone(typed(at)) }),
      };
    case "stake":
      return {
        fields: lines(2_000, action.stake?.words ?? null, "screen.action.stake-help"),
        change: ({ typed }) => ({ set: "stake", stake: wordedOrNone(typed(at)) }),
      };
    case "contact":
      return {
        fields: field({
          name: at,
          label: "screen.action.contact-name",
          help: ["screen.action.contact-help", "screen.action.blank-none"],
          takes: "line",
          most: 100,
          ...(action.contact !== null && { starts: String(action.contact) }),
        }),
        change: ({ typed }) => ({ set: "contact", contact: typed(at).trim() || null }),
      };
    case "to":
      return {
        fields: whomTo(view),
        change: ({ typed }) => {
          const to = whomOf(memory, (name) => typed(name).trim());
          return to === null ? missing("screen.action.whom-needed") : { set: "to", to };
        },
      };
    case "copied":
      return {
        fields: several(view, "copied", memory.offices, (offices) => remember({ offices })),
        change: () => ({ set: "copied", copied: memory.offices.map(({ id }) => id) }),
      };
    case "partners": {
      const roleOf = (id: string): string => `role-${memory.forms}-${id}`;
      const starts = (id: string): string => memory.partners.find((one) => one.id === id)?.role ?? "";
      return {
        fields: several(
          view,
          "partner",
          memory.partners,
          (all) => remember({ partners: all.map((one) => ({ ...one, role: starts(one.id) })) }),
          ({ id }) =>
            field({
              name: roleOf(id),
              label: "screen.action.partner-role",
              takes: "line",
              most: 200,
              ...(starts(id) !== "" && { starts: starts(id) }),
            }),
        ),
        change: ({ typed }) => {
          const partners = memory.partners.map(({ id }) => ({ role: typed(roleOf(id)).trim(), of: id }));
          return partners.some(({ role }) => role === "")
            ? missing("screen.action.partner-role-needed")
            : { set: "partners", partners };
        },
      };
    }
    case "press":
      return {
        fields: together(
          action.press === null ? null : small(said("screen.action.press-anew")),
          field({
            name: at,
            label: "screen.action.press-record",
            takes: {
              one: [
                ...RECORDS.map((value) => ({ value, words: said(codeWord("action", value)) })),
                { value: "none", words: said("screen.action.press-none") },
              ],
            },
            choices: "plain",
          }),
          layout(
            "columns",
            field({ name: until, label: codeWord("action", "embargo_until"), takes: "day" }),
            field({ name: from, label: codeWord("action", "release_at"), takes: "day" }),
          ),
          small(said("screen.action.blank-none")),
        ),
        change: ({ typed, chosen }) => {
          const chose = chosen(at);
          const record = RECORDS.find((one) => one === chose);
          if (chose === "none") return { set: "press", terms: null };
          return record === undefined
            ? missing("screen.action.press-needed")
            : {
                set: "press",
                terms: {
                  record,
                  embargoUntil: typed(until) || null,
                  releaseAt: typed(from) || null,
                },
              };
        },
      };
    case "rests":
      return {
        fields: restsOn({
          memory,
          remember,
          readings: { ...view.readings, evidence: maybe(moreOf(view)?.evidence) as never },
        }),
        change: () =>
          memory.rests.some(({ as }) => as === null)
            ? missing("screen.start-action.link-needed")
            : {
                set: "rests",
                rests: memory.rests.map(({ kind, id, as }) => ({
                  on:
                    kind === "question"
                      ? { question: id }
                      : kind === "document"
                        ? { document: id }
                        : kind === "determination"
                          ? { determination: id }
                          : { success: id },
                  as: as ?? "rests_on",
                })),
              },
      };
  }
}

/** The office whose act a determination judges, by which it is called. */
const officeOf = (view: ActionView, id: string): string | null => {
  const told = valueOf(moreOf(view)?.[`determination:${id}`]);
  const office = String(told?.given.determination.act.office);
  return valueOf(told?.more.labels)?.find((one) => String(one.id) === office)?.label ?? null;
};
/** What a part stands as now, as its form begins with it. */
function standing(view: ActionView, action: Action, part: Part): Partial<ActionView["memory"]> {
  const more = moreOf(view);
  if (part === "copied")
    return { offices: action.copied.map((id) => ({ id: String(id), name: labelOf(view, String(id)) })) };
  if (part === "partners")
    return {
      partners: action.partners.map(({ of, role }) => ({
        ...{ id: String(of), name: labelOf(view, String(of)), role: role.words ?? "" },
      })),
    };
  if (part === "rests")
    return {
      restsIn: action.project === null ? null : String(action.project),
      rests: action.rests.map(({ on, as }): Rest => {
        const [kind, id] = keyOf(on).split(/:(.*)/s) as [Rest["kind"], string];
        const name =
          kind === "question"
            ? valueOf(more?.[`question:${id}`])?.words
            : kind === "document"
              ? valueOf(more?.[`document:${id}`])?.name
              : kind === "success"
                ? valueOf(more?.[`success:${id}`])?.success.says.words
                : officeOf(view, id);
        return { kind, id, name: name ?? "", as };
      }),
    };
  return {};
}

/** How a part reads, by which a form tells that somebody else changed it since the form began. */
const readsAs = (action: Action, part: Part): string => JSON.stringify(action[part]);
/** The form of a part, begun from what stands now. */
const beginning = (view: ActionView, action: Action, part: Part | ""): Partial<ActionView["memory"]> => ({
  ...{ part, looking: null, whom: "", to: null, about: null, texts: {}, restsIn: null },
  ...{ began: part === "" ? "" : readsAs(action, part), forms: view.memory.forms + 1 },
  ...(part !== "" && standing(view, action, part)),
});

/** Changing one part of what it says; what it said before stays in the history. Whom it speaks to is fixed once something
 *  was sent, and its terms with the press are for the press alone. A part that somebody else changed since its form began
 *  is begun again, so that nothing of theirs is taken off unseen. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:343836 — A write over a stale base is never silently applied
export function changingPart(view: ActionView, action: Action): View {
  const { memory, readings, remember } = view;
  const { part } = memory;
  const before = courtBefore(readings.court, OPS.changeAction.name);
  const letters = valueOf(readings.letters);
  const isSent =
    action.to.is !== "undetermined" &&
    (letters === null || letters.given.next !== null || memory.lettersOn.length > 0
      ? action.state !== "planned"
      : letters.given.items.some(({ is, stands }) => stands && is === "sent"));
  const offered = PARTS.filter((one) => (one !== "to" || !isSent) && (one !== "press" || action.to.is === "press"));
  const shown = part === "" ? null : partOf(view, action, part);
  const isStale = part !== "" && readsAs(action, part) !== memory.began;
  return fold(
    "change",
    "screen.action.change",
    layout(
      "stack",
      field({
        name: "part",
        label: "screen.action.change-what",
        ...(isSent && { help: "screen.action.to-fixed" }),
        takes: { one: offered.map((value) => ({ value, words: said(LABELS[value]) })) },
        choices: "menu",
        atOnce: {
          stands: part,
          choose: (value) => {
            remember(beginning(view, action, PARTS.find((one) => one === value) ?? ""));
          },
        },
      }),
      shown === null
        ? null
        : form(
            !isStale
              ? null
              : layout(
                  "box",
                  said("screen.action.part-stale"),
                  layout(
                    "acts",
                    press({
                      key: "begin-anew",
                      label: "screen.action.part-anew",
                      means: "screen.action.part-anew-means",
                      does: () => remember(beginning(view, action, part)),
                    }),
                  ),
                ),
            action.withheld && (part === "copied" || part === "partners" || part === "rests")
              ? small(said("screen.action.kept-unseen"))
              : null,
            shown.fields,
            before.note,
            act(OPS.changeAction, {
              key: part,
              args: (given) => {
                if (isStale) return missing("screen.action.part-stale-first");
                const change = shown.change(given);
                return "missing" in change ? change : { action: String(action.action), seen: action.seen, change };
              },
              ...before.after,
              then: () => remember({ part: "", texts: {}, rests: [], offices: [], partners: [], restsIn: null }),
            }),
          ),
    ),
  );
}

// ---- what is changed with a reason ----

/** How careful to be with it, as the kind and a member each say, and stating or revising it. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export const risk = (view: ActionView, action: Action, proposed: View | null): View =>
  section(
    "screen.start-action.careful",
    layout(
      "stack",
      tiersSaid(action.tier),
      proposed,
      mayHere(view, action) ? fold("tier", tierWord(action), statingTier(action, view.readings.court)) : null,
    ),
    { means: "screen.action.tier-help" },
  );
const tierWord = ({ tier }: Action): Phrase =>
  tier.stated === "undetermined" ? "screen.action.tier-state" : "screen.action.tier-revise";

const LEVELS = ["federal", "state", "county", "city"] as const;
export const levelOf = (given: string | null) => LEVELS.find((one) => one === given) ?? null;
export const levelAndCite = (of: string): View =>
  together(
    field({
      name: `${of}-level`,
      label: codeWord("action", "level"),
      takes: { one: LEVELS.map((value) => ({ value, words: said(codeWord("action", value)) })) },
      choices: "plain",
    }),
    field({
      name: `${of}-cite`,
      label: codeWord("action", "citation"),
      help: "screen.action.citation-help",
      takes: "line",
      most: 200,
    }),
  );

/** What a page on which an action's laws are changed reads. */
type LawsView = Pick<ActionView, "me"> & { readonly readings: Pick<ActionView["readings"], "whole" | "own" | "court"> };
/** The laws it goes under; what is proposed for them; taking some off and putting others on; and proposing another. What is
 *  given is what comes off and what is added, so that a law which somebody else puts on meanwhile stays. A page that shows
 *  no proposals (`isStep`) offers no proposing, and shows the list open while it holds none. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:343836 — A write over a stale base is never silently applied
// canon:xh9rrm — Action
export function laws(view: LawsView, action: Action, proposed: View | null, isStep = false): View {
  const { readings } = view;
  const kinds = maybe(moreOf(view)?.kinds);
  const offered = (valueOf(kinds)?.kinds.find(({ kind }) => kind === action.kind)?.laws ?? []).filter(
    ({ level, citation }) => action.laws.every((one) => one.level !== level || one.citation.words !== citation),
  );
  const subject = String(action.action);
  const [change, propose] = [OPS.changeWithReason, OPS.proposeForAction].map(({ name }) =>
    courtBefore(readings.court, name),
  );
  const isFirst = isStep && action.laws.length === 0;
  const changing = form(
    action.laws.length === 0
      ? null
      : field({
          name: "laws-off",
          label: "screen.action.laws-off",
          help: "screen.action.laws-help",
          takes: {
            any: action.laws.map(({ law, citation, level }) => ({
              value: String(law),
              words: line(wordsOf(citation), said(codeWord("action", level))),
            })),
          },
        }),
    offered.length === 0
      ? null
      : field({
          name: "laws",
          label: "screen.start-action.laws-offered",
          takes: {
            any: offered.map(({ name, citation, level, binds, untold }) => ({
              value: citation,
              words: line(
                strong(called(name)),
                called(citation),
                said(codeWord("action", level)),
                binds === null ? null : called(binds),
                untold === null ? null : said(codeWord("action", untold)),
              ),
            })),
          },
        }),
    isUnread(kinds) ? small(said("screen.project.choices-unread")) : null,
    small(said("screen.action.laws-by-hand")),
    levelAndCite("law-new"),
    change?.note ?? null,
    act(OPS.changeWithReason, {
      key: "laws",
      label: isFirst ? "screen.start-action.laws-state" : "screen.action.laws-change",
      args: ({ ticked, typed, chosen, reason }) => {
        const [off, chose] = [ticked("laws-off"), ticked("laws")];
        const cite = typed("law-new-cite").trim();
        const level = levelOf(chosen("law-new-level"));
        if (cite !== "" && level === null) return missing("screen.action.level-needed");
        const stay = lawsKept(action).filter(({ law }) => !off.includes(law));
        const added = [
          ...offered
            .filter(({ citation }) => chose.includes(citation))
            .map((one) => ({ level: one.level, citation: worded(one.citation), norm: null })),
          ...(cite === "" || level === null ? [] : [{ level, citation: worded(cite), norm: null }]),
        ];
        if (added.length === 0 && stay.length === action.laws.length) return missing("screen.start-action.laws-needed");
        return {
          ...{ action: subject, seen: action.seen, reason: worded(reason) },
          change: { set: "laws" as const, laws: [...stay, ...added] },
        };
      },
      ...change?.after,
    }),
  );
  const proposing = form(
    note(said("screen.action.law-propose-says")),
    levelAndCite("law-proposed"),
    field({ name: "law-why", label: "screen.action.law-why", takes: "lines", most: 2_000, ownWords: true }),
    propose?.note ?? null,
    act(OPS.proposeForAction, {
      key: "law",
      label: "screen.action.law-propose",
      args: ({ typed, chosen }) => {
        const [citation, why] = [typed("law-proposed-cite").trim(), typed("law-why").trim()];
        const level = levelOf(chosen("law-proposed-level"));
        if (level === null) return missing("screen.action.level-needed");
        if (citation === "") return missing("screen.action.citation-needed");
        if (why === "") return missing("screen.action.law-why-needed");
        return {
          request: null,
          proposal: {
            ...{ action: subject, propose: "laws" as const, why },
            laws: [...lawsKept(action), { level, citation, norm: null }],
          },
        } as Taken<"proposeForAction">;
      },
      ...propose?.after,
    }),
  );
  return section(
    "screen.start-action.laws",
    layout(
      "stack",
      action.laws.length === 0
        ? note(said("screen.action.laws-none"))
        : layout(
            "sheet",
            ...action.laws.map(({ law, citation, level, norm }) =>
              row({
                key: String(law),
                words: wordsOf(citation),
                beneath: line(
                  said(codeWord("action", level)),
                  norm === null
                    ? null
                    : thing({
                        ...{ kind: "norm", id: String(norm), name: said("screen.standard.title") },
                        card: [wordsOf(citation), said("screen.standard.title")],
                      }),
                ),
              }),
            ),
          ),
      proposed,
      !mayHere(view, action)
        ? null
        : together(
            isFirst ? changing : fold("laws-change", "screen.action.laws-change", changing),
            isStep ? null : fold("law-propose", "screen.action.law-propose", proposing),
          ),
    ),
    { means: "screen.action.laws-means" },
  );
}

/** Whether its text says that a rule was broken, whether it is kept inside the team, and whether a reply is owed: each
 *  told as it stands, and changed with a reason, after what that takes with it is said. */
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
export function standsFor(view: ActionView, action: Action): View | null {
  if (!mayHere(view, action)) return null;
  const { memory, readings, remember } = view;
  const before = courtBefore(readings.court, OPS.changeWithReason.name);
  const changes = (
    key: string,
    label: Phrase,
    change: (given: Given) => Taken<"changeWithReason">["change"] | Missing,
  ): View =>
    act(OPS.changeWithReason, {
      key,
      label,
      args: (given) => {
        const to = change(given);
        return "missing" in to
          ? to
          : { action: String(action.action), seen: action.seen, change: to, reason: worded(given.reason) };
      },
      ...before.after,
      then: () => remember({ claimGround: "", texts: {} }),
    });
  const { claimsBreach, confidential, replyOwed } = action;
  const texted = {
    memory: { ground: memory.claimGround, texts: memory.texts },
    remember: ({ ground, texts }: { readonly ground?: string; readonly texts?: Readonly<Record<string, string>> }) =>
      remember({ ...(ground !== undefined && { claimGround: ground }), ...(texts !== undefined && { texts }) }),
  };
  return fold(
    "stands-for",
    "screen.action.stands-for",
    layout(
      "stack",
      before.note,
      layout(
        "box",
        strong(said("screen.start-action.claims")),
        said(claimsBreach ? "screen.start-action.claims-yes" : "screen.start-action.claims-no"),
        claimsBreach
          ? changes("claims-off", "screen.action.claims-off", () => ({
              ...{ set: "claims_breach" as const, claims: false, ground: null },
            }))
          : form(
              small(said("screen.action.claims-says")),
              groundFields(texted, false),
              changes("claims-on", "screen.action.claims-on", ({ typed }) => {
                const given = (name: string): string => typed(name).trim();
                const wants =
                  memory.claimGround === ""
                    ? []
                    : memory.claimGround === "legal_deadline"
                      ? ["cites", "ground-day"]
                      : ["what", "when"];
                if (wants.some((name) => given(name) === "")) return missing("screen.action.ground-needed");
                return {
                  ...{ set: "claims_breach" as const, claims: true },
                  ground:
                    memory.claimGround === ""
                      ? null
                      : memory.claimGround === "legal_deadline"
                        ? {
                            ground: "legal_deadline" as const,
                            cites: worded(given("cites")),
                            day: given("ground-day"),
                          }
                        : {
                            ground: "irreversible_act" as const,
                            what: worded(given("what")),
                            when: worded(given("when")),
                          },
                };
              }),
            ),
      ),
      layout(
        "box",
        strong(said("screen.action.inside")),
        said(confidential ? "screen.action.is-confidential" : "screen.action.not-confidential"),
        small(said(confidential ? "screen.action.confidential-off-says" : "screen.action.confidential-says")),
        changes(
          "confidential",
          confidential ? "screen.action.confidential-off" : "screen.action.confidential-on",
          () => ({ set: "confidential" as const, confidential: !confidential }),
        ),
      ),
      layout(
        "box",
        strong(said("screen.start-action.reply-owed")),
        small(said("screen.action.owed-says")),
        layout(
          "acts",
          replyOwed === true
            ? null
            : changes("owed", "screen.action.owed-yes", () => ({ set: "reply_owed" as const, owed: true })),
          replyOwed === false
            ? null
            : changes("not-owed", "screen.action.owed-no", () => ({ set: "reply_owed" as const, owed: false })),
        ),
      ),
    ),
  );
}

// ---- where it stands ----

const RESOLUTIONS: readonly Resolution[] = ["complied", "denied", "escalated", "withdrawn", "completed"];
/** Where an action can be moved from where it stands: one that has ended is taken up again, and goes nowhere else. */
// canon:59z3wa — An action's states
const wayFrom = (at: ActionState): readonly Exclude<ActionState, "planned">[] =>
  at === "resolved" || at === "abandoned"
    ? ["active"]
    : (["active", "awaiting", "resolved", "abandoned"] as const).filter((one) => one !== at);
const MOVES = {
  active: "screen.action.move-active-means",
  awaiting: "screen.action.move-awaiting-means",
  resolved: "screen.action.move-resolved-means",
  abandoned: "screen.action.move-abandoned-means",
} as const;

/** Moving it, or ending it with how it ended and what came of it in the member's words. */
// canon:23vax9 — Three vocabularies kept distinct: an action's resolution, a correspondence outcome, an escalation's evaluation
export function moving(view: ActionView, action: Action): View | null {
  if (!mayHere(view, action)) return null;
  const { memory, readings, remember } = view;
  const before = courtBefore(readings.court, OPS.moveAction.name);
  const ways = wayFrom(action.state);
  const to = ways.find((one) => one === memory.moving) ?? null;
  const isOver = action.state === "resolved" || action.state === "abandoned";
  return section(
    isOver ? "screen.action.take-up" : "screen.action.move",
    form(
      field({
        name: "move-to",
        label: "screen.action.move-to",
        takes: {
          one: ways.map((value) => ({ value, words: said(codeWord("action", value)), means: MOVES[value] })),
        },
        atOnce: { stands: to ?? "", choose: (value) => remember({ moving: value }) },
      }),
      to !== "resolved"
        ? null
        : together(
            field({
              name: "resolution",
              label: "screen.action.resolution",
              help: "screen.action.resolution-help",
              takes: { one: RESOLUTIONS.map((value) => ({ value, words: said(codeWord("action", value)) })) },
              choices: "plain",
            }),
            field({
              name: "outcome-words",
              label: "screen.action.outcome-words",
              help: "screen.action.outcome-words-help",
              takes: "lines",
              most: 2_000,
              ownWords: true,
            }),
          ),
      to !== "resolved" && to !== "abandoned" ? null : small(said("screen.action.end-says")),
      before.note,
      act(OPS.moveAction, {
        args: ({ chosen, typed, reason }) => {
          const as = RESOLUTIONS.find((one) => one === chosen("resolution"));
          if (to === null) return missing("screen.action.move-needed");
          if (to === "resolved" && as === undefined) return missing("screen.action.resolution-needed");
          return {
            ...{ action: String(action.action), seen: action.seen, reason: worded(reason) },
            move:
              to === "resolved" && as !== undefined
                ? { to, as, outcome: wordedOrNone(typed("outcome-words")) }
                : { to: to as "active" },
          };
        },
        ...before.after,
        then: () => remember({ moving: "" }),
      }),
    ),
  );
}

/** What the team promised on this action, those ended with it, recording one and ending one. */
// canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
export function promises(view: ActionView, action: Action): View | null {
  const may = mayHere(view, action);
  if (action.promises.length === 0 && !may) return null;
  const { readings } = view;
  const before = courtBefore(readings.court, OPS.recordPromise.name);
  const ending = courtBefore(readings.court, OPS.endPromise.name);
  const kinds = ["embargo", "anonymity", "other"] as const;
  return section(
    "screen.action.promises",
    layout(
      "stack",
      may && action.promises.length > 0 ? ending.note : null,
      action.promises.length === 0
        ? note(said("screen.action.promises-none"))
        : layout(
            "sheet",
            ...action.promises.map(({ promise, kind, says, by, at, ended }) =>
              row({
                key: String(promise),
                words: together(strong(said(codeWord("action", kind))), called(": "), wordsOf(says)),
                beneath: byAndWhen({ by: String(by), at }),
                says:
                  ended !== null
                    ? together(
                        small(
                          said("screen.action.promise-ended"),
                          called(" "),
                          byAndWhen({ by: String(ended.by), at: ended.at }),
                        ),
                        wordsOf(ended.why),
                      )
                    : may
                      ? act(OPS.endPromise, {
                          key: String(promise),
                          args: ({ reason }) => ({ promise: String(promise), why: worded(reason) }),
                          ...ending.after,
                        })
                      : null,
              }),
            ),
          ),
      !may
        ? null
        : fold(
            "promise",
            "screen.action.promise",
            form(
              note(said("screen.action.promise-says")),
              field({
                name: "promise-kind",
                label: "screen.action.promise-kind",
                takes: { one: kinds.map((value) => ({ value, words: said(codeWord("action", value)) })) },
                choices: "plain",
              }),
              field({
                name: "promise-words",
                label: "screen.action.promise-words",
                takes: "lines",
                most: 500,
                ownWords: true,
              }),
              before.note,
              act(OPS.recordPromise, {
                args: ({ chosen, typed }) => {
                  const kind = kinds.find((one) => one === chosen("promise-kind"));
                  const words = typed("promise-words");
                  if (kind === undefined) return missing("screen.action.promise-kind-needed");
                  return words.trim() === ""
                    ? missing("screen.action.promise-words-needed")
                    : { action: String(action.action), kind, says: worded(words) };
                },
                ...before.after,
              }),
            ),
          ),
    ),
  );
}
