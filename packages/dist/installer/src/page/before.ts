// The pages before Cloudflare: what is needed, the four steps for somebody without an account, the choices, the short
// name once more, and the permission.
import {
  called,
  checked,
  field,
  fold,
  form,
  heading,
  identifier,
  layout,
  linkBeside,
  list,
  row,
  section,
  strong,
  tag,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { SHORT_NAME_MOST, shortNameFault } from "../cloudflare/names.ts";
import { PERMISSIONS } from "../permission.ts";
import type { AskedFor, Flow, State } from "./flow.ts";
import type { Page } from "./kept.ts";
import { back, button, line, lines, type Own, own, says, wordOf } from "./parts.ts";

const STEPS = 4;

const ASKED = ["own", "cost", "card", "access", "existing", "stuck"] as const;
const questions = (): View =>
  section(
    own("asked.heading"),
    layout("stack", ...ASKED.map((one) => fold(`asked-${one}`, own(`asked.${one}`), line(`asked.${one}-says`)))),
  );

/** What is needed, and whether there is an account. */
// canon:98qqtz — Get ready: a plain guide, one numbered step each, with a button to the exact provider page
export const ask = (flow: Flow, { askedFor }: State): ViewPart => [
  heading(own("purpose"), own("heading"), says("ask.says")),
  askedFor === null ? null : layout("box", says(NOTICES[askedFor])),
  section(own("ask.need"), list([says("ask.need-account"), says("ask.need-time"), says("ask.need-no-ai")])),
  section(own("ask.question"), [
    line("ask.what"),
    layout(
      "acts",
      button("ask.yes", "ask.yes-means", () => flow.goes("choices"), { tone: "primary" }),
      button("ask.no", "ask.no-means", () => flow.goes("guide")),
    ),
  ]),
  section(own("ask.there"), [
    line("ask.there-says"),
    layout(
      "acts",
      button("ask.look", "ask.look-means", () => flow.looksAtThere()),
    ),
  ]),
  questions(),
];

/** Cloudflare's own page of each step, `null` where the installer opens it itself. */
const OPENS: readonly (string | null)[] = [
  "https://dash.cloudflare.com/sign-up",
  "https://dash.cloudflare.com/?to=/:account/workers/plans",
  "https://dash.cloudflare.com/?to=/:account/r2/overview",
  null,
];
const isStep = (step: number): step is 1 | 2 | 3 | 4 => step >= 1 && step <= STEPS && Number.isInteger(step);

// canon:98qqtz — Get ready: a plain guide, one numbered step each, with a button to the exact provider page
export function guide(flow: Flow, { kept }: State): ViewPart {
  const step = isStep(kept.step) ? kept.step : 1;
  const page = OPENS[step - 1] ?? null;
  const next = step < STEPS ? () => flow.goes("guide", step + 1) : () => flow.goes("choices");
  return [
    layout("small", says("guide.step", { step })),
    heading(own("purpose"), own(`guide.${step}.heading`), says(`guide.${step}.why`)),
    line(`guide.${step}.do`),
    page === null ? null : layout("acts", linkBeside(page, says("guide.open"), { as: "button" })),
    layout("note", lines(strong(says("guide.cost")), says(`guide.${step}.cost`))),
    layout(
      "acts",
      button(step < STEPS ? "guide.next" : "guide.choices", "guide.next-means", next, { tone: "primary" }),
      step > 1 ? back(flow, "guide", step - 1) : back(flow, "ask"),
    ),
    layout("note", says("guide.resume")),
    questions(),
  ];
}

// ---- the choices ----

/** What the page remembers of what is typed, for as long as it is open. */
export type Typed = { readonly name: string; readonly isPressed: boolean; readonly isForCopy: boolean | null };
export const NOTHING_TYPED: Typed = Object.freeze({ name: "", isPressed: false, isForCopy: null });

/** Says of a short name whether it can be one. */
export function nameSaid(name: string, isPressed: boolean): ViewPart {
  if (name === "") return isPressed ? checked(false, says("choices.name-needed")) : null;
  const fault = shortNameFault(name);
  if (fault === null) return checked(true, says("choices.name-good", { name }));
  return checked(false, says(`choices.name-${fault}`, fault === "over" ? { most: SHORT_NAME_MOST } : undefined));
}
const notYet = (key: string, name: Own, meaning?: Own): View =>
  row({
    key,
    words: strong(says(name)),
    end: tag(own("choices.not-yet"), { as: "faint" }),
    ...(meaning === undefined ? {} : { says: says(meaning) }),
  });
const chosen = (key: string, name: View, meaning?: Own): View =>
  row({
    key,
    words: strong(name),
    end: tag(own("choices.chosen"), { as: "good" }),
    ...(meaning === undefined ? {} : { says: says(meaning) }),
  });

// canon:0gq1va — The region picker offers two honestly worded choices: near me, and keep my data in this region
// canon:c9jebq — Where the founder's location cannot be read, no region is guessed
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
// canon:mynezt — The install offers AI providers' programs by name, none preselected, and an update offers them again
// canon:aw62az — A team chooses its level when it installs, and a copy can start at Institution, or at Enterprise once it is built, from day one
export function choices(
  flow: Flow,
  { kept, offered, left }: State,
  typed: Typed,
  remember: (some: Partial<Typed>) => void,
): ViewPart {
  const head = [
    heading(own("purpose"), own("choices.heading"), says(kept.isBegun ? "choices.says-begun" : "choices.says")),
    left === null ? null : layout("note", says(left.givenBack ? "left" : "left-unsaid")),
  ];
  if (offered === null) return head;
  const { near, levels, profiles, aiPrograms, aiProgramsNotOffered } = offered.offers;
  const isForCopy = typed.isForCopy ?? kept.forCopy;
  return [
    ...head,
    form(
      section(own("choices.name"), [
        line("choices.name-says"),
        field({
          name: "name",
          label: own("choices.name-label"),
          help: own("choices.name-help"),
          takes: "line",
          starts: kept.name,
          paused: (name) => remember({ name: name.trim(), isPressed: false }),
        }),
        nameSaid(typed.name, typed.isPressed),
      ]),
      section(
        own("choices.places"),
        isForCopy
          ? line("choices.places-copy")
          : [
              field({
                name: "profiles",
                label: own("choices.places-label"),
                help: [own("choices.places-help"), own("choices.places-none")],
                takes: { any: profiles.map(({ id, name }) => ({ value: id, words: called(name) })) },
                choices: "plain",
                held: kept.profiles,
              }),
            ],
      ),
      section(
        own("choices.kept"),
        layout(
          "sheet",
          near === null
            ? row({ key: "near", words: says("choices.near-unread") })
            : chosen("near", says("choices.near", { region: { key: wordOf(`region.${near}`) } }), "choices.near-says"),
          notYet("region", "choices.region", "choices.region-says"),
        ),
      ),
      section(
        own("choices.level"),
        layout(
          "sheet",
          ...levels.map(({ level, available }) =>
            available ? chosen(level, says(`choices.level-${level}`)) : notYet(level, `choices.level-${level}`),
          ),
        ),
      ),
      section(own("choices.ai"), [
        aiPrograms.length === 0
          ? line("choices.ai-none")
          : field({
              name: "aiPrograms",
              label: own("choices.ai-label"),
              help: own("choices.ai-help"),
              takes: { any: aiPrograms.map((name) => ({ value: name, words: called(name) })) },
              choices: "plain",
              held: kept.aiPrograms,
            }),
        ...aiProgramsNotOffered.map((name) => layout("note", says("choices.ai-not-offered", { name }))),
      ]),
      fold(
        "for-copy",
        own("choices.copy"),
        layout(
          "stack",
          line("choices.copy-says"),
          field({
            name: "forCopy",
            label: own("choices.copy-label"),
            takes: {
              one: [
                { value: "no", words: says("choices.copy-no") },
                { value: "yes", words: says("choices.copy-yes") },
              ],
            },
            choices: "plain",
            // At once, since the places are asked for or not by it.
            atOnce: { stands: isForCopy ? "yes" : "no", choose: (value) => remember({ isForCopy: value === "yes" }) },
          }),
        ),
      ),
      layout(
        "acts",
        button(
          "choices.go-on",
          "choices.go-on-means",
          (given) => {
            const name = given.typed("name").trim();
            remember({ name, isPressed: true });
            if (shortNameFault(name) !== null) return;
            flow.chooses({
              name,
              profiles: given.ticked("profiles"),
              aiPrograms: given.ticked("aiPrograms"),
              forCopy: isForCopy,
            });
          },
          { tone: "primary" },
        ),
        back(flow, "ask"),
      ),
    ),
  ];
}

export const sure = (flow: Flow, { kept: { name } }: State): ViewPart => [
  heading(own("purpose"), own("sure.heading", { name }), says("sure.says")),
  layout("note", lines(says("sure.address"), identifier(`https://${name}.`))),
  layout(
    "acts",
    button("sure.yes", "sure.yes-means", () => flow.goes("allow"), { tone: "primary", values: { name } }),
    button("sure.no", "back-means", () => flow.goes("choices")),
  ),
];

// ---- the permission ----

const NOTICES: Readonly<Record<Exclude<AskedFor, null>, Own>> = {
  declined: "allow.declined",
  failed: "allow.failed",
  ended: "allow.ended",
  over: "allow.over",
  again: "allow.again",
};

/** Of work that was begun it isn't said that nothing was created, and of a removal it is said what may be gone. */
export function noticeOf(askedFor: Exclude<AskedFor, null>, { isBegun, removing }: State["kept"]): Own {
  if (removing !== null && (askedFor === "declined" || askedFor === "failed" || askedFor === "ended"))
    return `remove.${askedFor}`;
  return isBegun && (askedFor === "declined" || askedFor === "failed") ? `allow.${askedFor}-begun` : NOTICES[askedFor];
}

/** The page that whoever goes back from the permission comes to. */
function beforeAllow({ does, isBegun, address, name }: State["kept"]): Page {
  if (isBegun && address !== null) return "done";
  return does === "update" ? "update" : name === "" ? "ask" : "choices";
}

/** What Cloudflare will ask, a line for each permission, and which may be declined. */
// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
// canon:k9xjjb — Who controls the copy is told as practical steps
export const allow = (flow: Flow, { askedFor, kept }: State): ViewPart => [
  heading(own("purpose"), own("allow.heading"), says("allow.says")),
  askedFor === null ? null : layout("box", says(noticeOf(askedFor, kept))),
  section(own("allow.asks"), [
    list(
      PERMISSIONS.map(({ why }) =>
        why === "gateways" || why === "logs"
          ? lines(says(`allow.${why}`), says(`allow.${why}-declined`))
          : says(`allow.${why}`),
      ),
    ),
    kept.removing === null ? null : layout("note", says("remove.allow")),
    layout("note", says("allow.never")),
  ]),
  section(own("allow.controls"), line("allow.controls-says")),
  layout(
    "acts",
    button("allow.go", "allow.go-means", () => flow.asksPermission(), { tone: "primary" }),
    back(flow, beforeAllow(kept)),
  ),
];
