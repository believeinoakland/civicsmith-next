// The matters of a plan: what each is, how well it is borne out, what the team wants of it, where it stands and what the
// plan offers for it; adding one, and changing one.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  facts,
  field,
  fold,
  form,
  layout,
  link,
  type Phrase,
  press,
  row,
  said,
  section,
  strong,
  tag,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { byWhom, choosingAtOnce, joined, line, matterAt, small, valueIn, wordsOf } from "./parts.ts";
import { actPlain, choosingAbout, infractionField, readsSaid, rulePlain } from "./plan-about.ts";
import { changing, missing, someWithheld, whyField, worded } from "./plan-parts.ts";
import { actIn, type Known, type Matter, type Offer, type PlanView } from "./plan-seen.ts";
import { beginOption } from "./plan-writing.ts";
import { ruleOf } from "./standing.ts";
import { questionNamed } from "./things.ts";

/** What an escalation's stage and state are called. */
export const pursuitSaid = ({
  stage,
  state,
  ended,
}: Pick<NonNullable<Matter["escalation"]>, "stage" | "state" | "ended">): View =>
  line(said(codeWord("escalation", stage)), said(codeWord("escalation", ended ?? state)));

// ---- what a matter is called ----

/** A matter by what it is about, leading to its page: the question in its own words; or the act with the rule beside it. */
export function matterNamed(view: PlanView, { things }: Known, { about }: Matter): View {
  if ("question" in about) return questionNamed(things, String(about.question));
  const id = String(about.determination);
  const act = actIn(view, id);
  const name = act === null ? said("screen.plan.an-act") : actPlain(act.things, act.judged.act);
  return joined(
    [thing({ kind: "determination", id, name, card: [name, said("screen.matter.card")] }), ruleOf(things, about)],
    " · ",
  );
}
/** The same in words that lead nowhere, for a choice. */
export function matterPlain(view: PlanView, { things }: Known, { about }: Matter): View {
  if ("question" in about) {
    const question = valueIn(things.read("question", String(about.question)));
    return question === null ? said("screen.matter.a-question") : written(question.words);
  }
  const act = actIn(view, String(about.determination));
  return line(
    act === null ? said("screen.plan.an-act") : actPlain(act.things, act.judged.act),
    rulePlain(things, about),
  );
}
/** One of the plan's matters by its id; one that is not among those shown is told by its kind alone. */
export function matterById(view: PlanView, known: Known, id: string): View {
  const one = known.plan.about.find(({ matter }) => String(matter) === id);
  return one === undefined ? said("screen.action.a-matter") : matterPlain(view, known, one);
}

// ---- what the plan offers for it ----

const OFFERS = {
  document: "screen.plan.offer-document",
  chance_to_fix: "screen.plan.offer-chance",
  recognition: "screen.plan.offer-recognition",
} as const satisfies Readonly<Record<Offer, Phrase>>;
/** Each offer with why it stands and, for whoever may act, the way to write an option from it. None is written, chosen or
 *  filled in by itself. They stand open until an option of the matter takes one up. */
// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
// canon:38x8md — The chance to fix is offered before any other step and after each later one, and never withdrawn
// canon:bgzrrs — When the violating party fixes the act, recognition is offered
function offersOf(
  view: PlanView,
  { plan: { options } }: Known,
  { offers, matter }: Matter,
  mayAct: boolean,
): View | null {
  if (offers.length === 0) return null;
  const all = layout(
    "sheet",
    ...offers.map((one) =>
      row({
        key: `offer-${one.offer}`,
        words: said(codeWord("plans", one.offer)),
        beneath: small(
          said(OFFERS[one.offer]),
          one.offer === "chance_to_fix" && one.after !== null ? said("screen.plan.offer-again") : null,
          one.offer === "recognition"
            ? said(one.cured === "undone" ? "screen.plan.cured-undone" : "screen.plan.cured-followed")
            : null,
        ),
        end: !mayAct
          ? null
          : press({
              key: `take-${one.offer}`,
              label: "screen.plan.write-from-offer",
              means: "screen.plan.write-from-offer-means",
              does: () => beginOption(view, { serves: [String(matter)], takesUp: one.offer }),
            }),
      }),
    ),
  );
  const isTaken = options.some(
    ({ serves, takesUp }) => takesUp !== null && serves.map(String).includes(String(matter)),
  );
  return isTaken
    ? fold(`offers-${matter}`, "screen.plan.offers", all)
    : layout("stack", small(strong(said("screen.plan.offers"))), all);
}

// ---- changing one ----

/** The determinations that a suspected matter may have become, or that took the place of a superseded one's, by the rules
 *  each names; and, once asked for, any other of the project's. */
function becoming(view: PlanView, known: Known, one: Matter): View | null {
  const { about } = one;
  const id = String(one.matter);
  const of = `becomes-${id}`;
  const isSuperseded = "determination" in about && about.standing.is === "superseded";
  if ("determination" in about && !isSuperseded) return null;
  const { memory, remember } = view;
  const near =
    "question" in about
      ? about.determinedSince.map(String)
      : about.standing.is === "superseded"
        ? [String(about.standing.by)]
        : [];
  const nearby = near.flatMap((determination) => {
    const act = actIn(view, determination);
    return act === null
      ? []
      : act.judged.norms.map(({ norm, portion }) => ({
          value: JSON.stringify({
            ...{ determination, norm: String(norm) },
            portion: portion === null ? null : String(portion),
          }),
          words: line(actPlain(act.things, act.judged.act), rulePlain(act.things, { norm, portion })),
        }));
  });
  const isOpen = memory.choosing?.for === of;
  const stands = isOpen ? (memory.choosing?.value ?? "") : "";
  const others = isOpen && !isSuperseded ? choosingAbout(view, of, { actsOnly: true }).shown : null;
  return fold(
    of,
    isSuperseded ? "screen.plan.becomes-next" : "screen.plan.becomes",
    form(
      small(said(isSuperseded ? "screen.plan.becomes-next-says" : "screen.plan.becomes-says")),
      nearby.length === 0
        ? near.length === 0
          ? null
          : small(said("screen.plan.becomes-unread"))
        : choosingAtOnce({
            ...{ name: `near-${of}`, label: "screen.plan.becomes-which", all: nearby, stands },
            choose: (value) => remember({ choosing: { for: of, value }, project: projectOf(known) }),
          }),
      isOpen || isSuperseded
        ? others
        : layout(
            "acts",
            press({
              key: of,
              label: "screen.plan.becomes-look",
              means: "screen.plan.becomes-look-means",
              tone: "quiet",
              does: () => remember({ choosing: { for: of, value: "" }, project: projectOf(known) }),
            }),
          ),
      whyField(`why-${of}`),
      changing(view, known.plan, {
        key: of,
        label: "screen.plan.becomes-do",
        why: `why-${of}`,
        change: () =>
          stands === ""
            ? missing("screen.plan.becomes-needed")
            : { set: "matter_determined", matter: id, ...JSON.parse(stands) },
        then: () => remember({ choosing: null }),
      }),
    ),
  );
}
const projectOf = ({ plan: { project } }: Known): string => (project === null ? "" : String(project));

// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
// canon:mqv3vn — What the team chose changes only by a member's act
function changes(view: PlanView, known: Known, one: Matter): View {
  const { plan } = known;
  const { about, infraction, wants } = one;
  const id = String(one.matter);
  const wanted = `wants-${id}`;
  return fold(
    `change-${id}`,
    "screen.plan.matter-change",
    layout(
      "stack",
      form(
        field({
          name: wanted,
          label: "screen.plan.wants",
          help: "screen.plan.wants-help",
          takes: "lines",
          most: 2_000,
          ownWords: true,
          ...(wants !== null && wants.words !== null && { starts: wants.words }),
        }),
        changing(view, plan, {
          key: wanted,
          label: "screen.plan.wants-keep",
          change: ({ typed }) => ({
            set: "wants",
            matter: id,
            wants: typed(wanted).trim() === "" ? null : worded(typed(wanted), wants),
          }),
        }),
      ),
      !("question" in about)
        ? null
        : fold(
            `infraction-${id}`,
            "screen.plan.infraction",
            form(
              small(said(infraction ? "screen.plan.infraction-is" : "screen.plan.infraction-not")),
              infractionField(id),
              whyField(`why-infraction-${id}`),
              changing(view, plan, {
                key: `infraction-${id}`,
                label: "screen.plan.infraction-say",
                why: `why-infraction-${id}`,
                change: ({ chosen }) => {
                  const says = chosen(`infraction-${id}`);
                  return says === null
                    ? missing("screen.plan.infraction-needed")
                    : { set: "infraction", matter: id, infraction: says === "yes" };
                },
              }),
            ),
          ),
      becoming(view, known, one),
      "determination" in about && about.was !== null
        ? together(
            small(said("screen.plan.suspected-again-says")),
            changing(view, plan, {
              ...{ key: `again-${id}`, label: "screen.plan.suspected-again", tone: "quiet", needsReason: true },
              change: () => ({ set: "matter_suspected", matter: id }),
            }),
          )
        : null,
      small(said("screen.plan.matter-off-says")),
      changing(view, plan, {
        ...{ key: `off-${id}`, label: "screen.plan.matter-off", tone: "quiet", needsReason: true },
        change: () => ({ set: "matter_removed", matter: id }),
      }),
    ),
  );
}

// ---- as they are shown ----

/** How well a matter is borne out, in words. */
// canon:mfsxfm — Action plan
export const supportSaid = (support: Matter["support"]): View =>
  support === "undetermined"
    ? undetermined(said("screen.plan.support-untold"))
    : support === "hypothetical"
      ? tag("screen.plan.hypothetical", { as: "faint", means: "screen.plan.hypothetical-means" })
      : said(codeWord("plans", support));

/** Where a matter stands, plainly. */
// canon:pdvwdd — No ending is rated, and a matter's progress is a plain state
export const standsSaid = (stands: Matter["stands"]): View =>
  stands === "undetermined" ? undetermined(said("screen.plan.stands-untold")) : said(codeWord("plans", stands));

function matterRow(view: PlanView, known: Known, one: Matter, nth: number, mayAct: boolean): View {
  const { about, support, live, wants, stands, escalation, arose, by, at } = one;
  const isSuspected = "question" in about;
  const lines: (readonly [Phrase, View])[] = [
    ...(isSuspected
      ? [
          [
            "screen.plan.question-stands",
            line(
              said(codeWord("inquiry", about.state)),
              about.concluded ? said("screen.plan.question-concluded") : null,
              one.infraction ? said("screen.plan.infraction-is") : null,
            ),
          ] as const,
        ]
      : [["screen.plan.evidence-shows", readsSaid(about)] as const]),
    ["screen.plan.stands", standsSaid(stands)],
    ["screen.plan.wants", wants === null ? said("screen.plan.wants-none") : wordsOf(wants)],
    ...(escalation === null
      ? []
      : [["screen.plan.escalation", link(matterAt(String(escalation.escalation)), pursuitSaid(escalation))] as const]),
    ...(!isSuspected && about.was !== null
      ? [["screen.plan.was-question", questionNamed(known.things, String(about.was))] as const]
      : []),
  ];
  return row({
    key: String(one.matter),
    mark: strong(called(String(nth + 1))),
    words: strong(matterNamed(view, known, one)),
    beneath: line(
      supportSaid(support),
      live ? null : tag("screen.plan.not-live", { as: "attention", means: "screen.plan.not-live-means" }),
      arose === null ? null : said("screen.plan.arose"),
      byWhom(String(by), at),
    ),
    says: layout(
      "stack",
      facts(lines),
      isSuspected || !about.withheld ? null : someWithheld(true),
      !isSuspected && about.standing.is === "superseded"
        ? small(said("screen.plan.act-superseded"), mayAct ? said("screen.plan.act-superseded-say") : null)
        : null,
      isSuspected && about.determinedSince.length > 0
        ? small(said("screen.plan.determined-since"), mayAct ? said("screen.plan.determined-since-say") : null)
        : null,
      offersOf(view, known, one, mayAct),
      mayAct ? changes(view, known, one) : null,
    ),
  });
}

function adding(view: PlanView, known: Known): View {
  const { memory, remember } = view;
  if (memory.choosing?.for !== "add")
    return layout(
      "acts",
      press({
        key: "add-matter",
        label: "screen.plan.matter-add",
        means: "screen.plan.matter-add-means",
        icon: "add",
        does: () => remember({ choosing: { for: "add", value: "" }, project: projectOf(known) }),
      }),
    );
  const { shown, about } = choosingAbout(view, "add");
  return layout(
    "box",
    form(
      strong(said("screen.plan.matter-add")),
      shown,
      whyField("why-add"),
      changing(view, known.plan, {
        key: "add",
        label: "screen.plan.matter-add",
        tone: "primary",
        why: "why-add",
        change: (given) => {
          const is = about(given);
          return "missing" in is ? is : { set: "matter_added", matter: { about: is, arose: null } };
        },
        then: () => remember({ choosing: null }),
      }),
      press({
        key: "add-none",
        label: "screen.plan.form-close",
        means: "screen.plan.form-close-means",
        tone: "quiet",
        does: () => remember({ choosing: null }),
      }),
    ),
  );
}

/** The matters, each numbered by its place, with adding one. That there is none is said only where nothing is withheld. */
// canon:mfsxfm — Action plan
// canon:m3nb22 — A count is a disclosure
export const mattersShown = (view: PlanView, known: Known, mayAct: boolean): View =>
  section(
    "screen.plan.matters",
    layout(
      "stack",
      known.plan.about.length === 0
        ? known.plan.withheld
          ? someWithheld(true)
          : small(said("screen.plan.matters-none"))
        : layout("sheet", ...known.plan.about.map((one, nth) => matterRow(view, known, one, nth, mayAct))),
      mayAct ? adding(view, known) : null,
    ),
    { means: "screen.plan.matters-means" },
  );
