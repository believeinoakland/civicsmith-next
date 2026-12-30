// Acting at the stage an escalation stands at: attaching an action to it, with what stands in the way and who oversees the
// office that acted; the legal tools that the places know; starting an action; and judging the office's replies.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  form,
  layout,
  link,
  list,
  type Phrase,
  press,
  type Reading,
  type RefusalShown,
  refusal,
  said,
  screenAddress,
  state,
  strong,
  subsection,
  thing,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { type AttachRead, type Judged, type Purpose, pursuedNorms } from "./acting-seen.ts";
import { type MatterView, pursuitOn } from "./matter-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  asked,
  asText,
  choicesOf,
  choosingAtOnce,
  courtBefore,
  joined,
  line,
  small,
  space,
  untold,
  valueIn,
  wentFrom,
  whenOf,
} from "./parts.ts";
import type { Escalation } from "./pursued-seen.ts";
import { ruleKey } from "./rule-seen.ts";
import { ruleOf } from "./standing.ts";
import type { Things } from "./things.ts";

const missing = (key: Phrase): { readonly missing: Phrase } => ({ missing: key });

// ---- attaching an action ----

/** The stages at which an action is attached. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
const TAKES: readonly Escalation["stage"][] = ["notification", "legal_tools", "political_accountability"];
const PURPOSES = [
  "official_request",
  "oversight_request",
  "audit_request",
  "testimony",
  "enforcing_legislation",
] as const satisfies readonly Purpose[];
const ATTACH = { name: OPS.attachAction.name, owner: "@civicsmith/slice-escalation" } as unknown as NonNullable<
  RefusalShown["op"]
>;

/** The offices that the record says oversee the one that acted, with what went of the lines that said so; and how the office
 *  addressed stands to what is asked of it. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
// canon:tnxf4b — The removal of cited material is never silent
function officesSaid(
  view: MatterView,
  { given: { office, overseers, withheld, removed }, each: [labels] }: Judged,
): View {
  const named = valueIn(labels);
  const overseer = (id: string): View => {
    const label = named?.find((one) => String(one.id) === id)?.label ?? null;
    const name = label === null ? said("screen.matter.an-office") : called(label);
    return thing({ kind: "entity", id, name, card: [name] });
  };
  return together(
    office?.is === true ? small(said("screen.matter.office-is")) : null,
    office?.is === false ? small(said("screen.matter.office-not")) : null,
    office?.is === "undetermined" ? small(undetermined(said("screen.matter.office-untold"))) : null,
    overseers.length > 0
      ? small(
          said("screen.matter.overseen-by"),
          joined([...new Set(overseers.map((one) => String(one.office)))].map(overseer)),
        )
      : withheld
        ? null
        : small(said("screen.matter.overseen-by-none")),
    withheld ? small(said("screen.projects.some-withheld")) : null,
    wentFrom(view, removed),
  );
}

/** The form by which an action is attached: which; at the last stage what for, and for which rules; what would refuse it,
 *  as the program tells it; and the act. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
function attachingForm(view: MatterView, escalation: Escalation, things: Things): View {
  const { memory, readings, remember } = view;
  const attaching = memory.attaching ?? { escalation: String(escalation.escalation), action: "", purpose: "" as const };
  const isLast = escalation.stage === "political_accountability";
  const read = asked(readings.attach as Reading<AttachRead> | undefined);
  const [listed, judged] = valueIn(read)?.each ?? [];
  const actions = read.is === "read" ? asked(listed as Reading<Answer<"actions">> | undefined) : read;
  const court = courtBefore(readings.court, "attach_action");
  const { norms } = escalation.exit;
  const isThere = new Set([...escalation.attached.map(({ action }) => action), ...escalation.context].map(String));
  const choices = (valueIn(actions as Reading<Answer<"actions">>)?.items ?? []).filter(
    ({ action }) => !isThere.has(String(action)),
  );
  const { instead, beside } = choicesOf([actions, valueIn(actions as Reading<Answer<"actions">>)?.next != null]);
  const submit = act(OPS.attachAction, {
    key: String(escalation.escalation),
    ...court.after,
    args: ({ reason, ticked }) => {
      if (attaching.action === "") return missing("screen.matter.attach-needed");
      if (isLast && attaching.purpose === "") return missing("screen.matter.purpose-needed");
      const chosen = norms.length === 1 ? norms : norms.filter((one) => ticked("attach-norms").includes(ruleKey(one)));
      if (isLast && chosen.length === 0) return missing("screen.matter.attach-norms-needed");
      return {
        ...{ escalation: String(escalation.escalation), action: attaching.action },
        purpose: isLast && attaching.purpose !== "" ? attaching.purpose : null,
        norms: isLast ? pursuedNorms(chosen) : [],
        reason: { words: reason, drafted: null },
      };
    },
    then: () => remember({ attaching: null }),
  });
  const isChosen = attaching.action !== "" && (!isLast || attaching.purpose !== "");
  return form(
    choices.length === 0
      ? (instead ?? small(said("screen.matter.attach-none")))
      : choosingAtOnce({
          name: "attach-action",
          label: "screen.matter.attach-which",
          help: "screen.matter.attach-which-help",
          all: choices.map(({ action, name }) => ({
            value: String(action),
            words: name.words === null ? said("screen.matter.an-action") : called(name.words),
          })),
          stands: attaching.action,
          choose: (action) => remember({ attaching: { ...attaching, action } }),
          menu: true,
        }),
    beside,
    !isLast
      ? null
      : choosingAtOnce({
          name: "attach-purpose",
          label: codeWord("escalation", "purpose"),
          all: PURPOSES.map((value) => ({ value, words: said(codeWord("escalation", value)) })),
          stands: attaching.purpose,
          choose: (value) =>
            remember({ attaching: { ...attaching, purpose: PURPOSES.find((one) => one === value) ?? "" } }),
        }),
    !isLast || norms.length < 2
      ? null
      : field({
          name: "attach-norms",
          label: "screen.matter.attach-norms",
          takes: { any: norms.map((one) => ({ value: ruleKey(one), words: ruleOf(things, one) })) },
          choices: "plain",
        }),
    !isChosen
      ? null
      : state(asked(judged as Reading<Judged> | undefined), (told) =>
          together(
            officesSaid(view, told),
            told.given.refusedFor.length === 0
              ? together(court.note, layout("acts", submit))
              : layout("stack", ...told.given.refusedFor.map((code) => refusal({ refusal: { code }, op: ATTACH }))),
          ),
        ),
    layout(
      "acts",
      press({
        key: "attach-close",
        label: "screen.matter.close-form",
        means: "screen.matter.attach-close-means",
        tone: "quiet",
        does: () => remember({ attaching: null }),
      }),
    ),
  );
}

const TIERS = ["file_freely", "file_with_caution", "not_without_counsel", "undetermined"] as const;
/** What the places know that can be filed or asked for at the stage of legal tools, by how much harm a wrong filing could
 *  do. It recommends none. */
// canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
function toolsShown(reading: Reading<Answer<"actionKinds">>): View {
  if (reading.is !== "read") return small(untold(reading));
  const kinds = reading.value.kinds.filter(({ evidenceSeeking, recognition }) => !evidenceSeeking && !recognition);
  return together(
    strong(said("screen.matter.legal-tools")),
    list(
      TIERS.flatMap((tier) =>
        kinds
          .filter((one) => one.tier === tier)
          .map(({ kind, label }) =>
            line(
              label !== null
                ? called(label)
                : kind === "other"
                  ? said("screen.action.kind-other")
                  : called(String(kind).replaceAll("_", " ")),
              tier === "undetermined"
                ? undetermined(said("screen.action.tier-profile"))
                : said(codeWord("case-facts", tier)),
            ),
          ),
      ),
    ),
  );
}

/** What a member can do at this stage with an action: attach one, where the stage takes any, and start one. */
export function actingShown(view: MatterView, escalation: Escalation, things: Things): View {
  const { memory, remember } = view;
  const id = String(escalation.escalation);
  const isOpen = memory.attaching?.escalation === id;
  const { kinds } = pursuitOn(view).beside;
  const takes = TAKES.includes(escalation.stage);
  return together(
    kinds === null ? null : toolsShown(kinds),
    takes && isOpen
      ? subsection("screen.matter.attach", attachingForm(view, escalation, things))
      : takes
        ? layout(
            "acts",
            press({
              key: "attach",
              label: "screen.matter.attach",
              means: "screen.matter.attach-means",
              does: () => remember({ attaching: { escalation: id, action: "", purpose: "" } }),
            }),
          )
        : null,
    layout(
      "links",
      link(screenAddress(AT.start, { subject: String(escalation.project) }), said("screen.matter.start-letter")),
    ),
  );
}

// ---- judging the replies ----

const FOUND = ["complied", "partial", "denied", "none"] as const;
type Entry = Answer<"correspondence">["items"][number];
/** Whether a letter is a reply in the office's own words that stands, which alone is judged. */
const isReply = ({ is, saidBy, stands }: Entry): boolean => is === "received" && saidBy === "addressee" && stands;

/** Judging the replies that the member names, or that nothing came back. One judged before may be judged again. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
// canon:x4e94f — Partial compliance is documented and does not stop the clock
export function judgingShown(view: MatterView, { escalation, seen, unjudged }: Escalation): View | null {
  const { letters } = pursuitOn(view).beside;
  if (letters === null) return null;
  const court = courtBefore(view.readings.court, "evaluate_response");
  const replies = letters.flatMap((one) => (valueIn(one)?.items ?? []).filter(isReply));
  const waits = new Set(unjudged.map(String));
  const isPart = letters.some((one) => valueIn(one)?.next != null);
  const { instead, beside } = choicesOf(...letters.map((one) => [one, isPart] as const));
  // Its fields are of the escalation as it was read, so that none of one judgment stands in the next.
  const of = asText(seen);
  return subsection(
    "screen.matter.judge",
    form(
      field({
        name: `found-${of}`,
        label: "screen.matter.judge-found",
        takes: { one: FOUND.map((value) => ({ value, words: said(codeWord("escalation", value)) })) },
        choices: "plain",
      }),
      replies.length === 0
        ? (instead ?? small(said("screen.matter.judge-no-replies")))
        : field({
            name: `replies-${of}`,
            label: codeWord("escalation", "responses"),
            help: "screen.matter.judge-replies-help",
            takes: {
              any: replies.map(({ entry, at, decided }) => ({
                value: String(entry),
                words: line(
                  together(said("screen.matter.reply-of"), space, whenOf(at as never)),
                  decided === null ? null : said(codeWord("action-keeping", decided.outcome)),
                  waits.has(String(entry)) ? said("screen.matter.reply-waits") : null,
                ),
              })),
            },
            choices: "plain",
          }),
      beside,
      court.note,
      act(OPS.evaluateResponse, {
        key: String(escalation),
        ...court.after,
        args: ({ chosen, ticked, reason }) => {
          const found = FOUND.find((one) => one === chosen(`found-${of}`));
          const responses = ticked(`replies-${of}`);
          if (found === undefined) return missing("screen.matter.judge-found-needed");
          if (found === "none" && responses.length > 0) return missing("screen.matter.judge-none-named");
          if (found !== "none" && responses.length === 0) return missing("screen.matter.judge-replies-needed");
          return {
            escalation: String(escalation),
            seen: of,
            found,
            responses,
            reason: { words: reason, drafted: null },
          };
        },
      }),
    ),
  );
}
