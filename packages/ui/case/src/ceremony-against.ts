// What an AI suggested against the claims of the case and nobody has decided on: each thing with connecting it or setting
// it aside, each other answer with whether it speaks against the claim. It stands before the case is prepared, since what
// an owner decides changes what the case says it leaves out. All of it is of the reader's own sight: that there is more,
// or that another owner has something to decide on, is never said.

import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import {
  act,
  called,
  field,
  fold,
  layout,
  machineWork,
  madeBy,
  moment,
  type Phrase,
  paragraph,
  said,
  section,
  strong,
  tag,
  thing,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type AgainstHere, againstHere, isDocument, isWaiting, type Said, type Suggested } from "./against-seen.ts";
import { calculationNamed } from "./case-needs.ts";
import { type Draft, evidenceOf, findingHere, isOpenTo, questionHere } from "./case-seen.ts";
import { type CeremonyView, materialNamed, noticesIn, theirsIn, which } from "./ceremony-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import {
  asked,
  byAndWhen,
  contributes,
  courtOver,
  documentAmong,
  isOwner,
  line,
  note,
  orNull,
  publicCase,
  sentences,
  small,
  told,
  unreadSaid,
  way,
} from "./parts.ts";

type Open = Suggested["open"][number];
type Other = Suggested["others"]["items"][number];
type Finding = AgainstHere["findings"][number];

/** The page of a question as the project has it, where every suggestion stands whole, those set aside too. */
const onQuestion = (view: CeremonyView, question: string): string =>
  `/app/question/${encodeURIComponent(question)}/${encodeURIComponent(which(view).project)}`;

/** The thing suggested, by the name its page opens by. */
function thingHere(view: CeremonyView, { held }: AgainstHere, opens: string): View {
  if (isDocument(opens)) return documentAmong(held, opens);
  if (opens.startsWith("INQ-")) return questionHere(view, opens);
  if (opens.startsWith("CALC-")) return calculationNamed(opens);
  if (opens.startsWith("CASE-")) return way(publicCase(opens), "screen.publish.against-case");
  const name = said(opens.startsWith("STD-") ? "screen.question.a-rule" : "screen.publish.against-thing");
  return opens.startsWith("STD-") ? thing({ kind: "norm", id: opens, name, card: [name] }) : name;
}
/** What a leg on the thing would rest on, `null` where the question's page has to say which part of it is meant. */
function restsOn({ opens, place }: Open): Taken<"citeLeg">["rests"] | null {
  const id = String(opens);
  if (isDocument(id))
    return place === null
      ? { document: id, place: null }
      : { target: { kind: "content", document: id, address: String(place) } };
  if (id.startsWith("INQ-")) return { target: { kind: "inquiry", inquiry: id } };
  return id.startsWith("CALC-") ? { target: { kind: "calculation", calculation: id } } : null;
}

/** Connecting one thing to the question as evidence against the claim, in the member's own name. */
// canon:w82k0g — A machine-proposed row is part of a finding only when a member cites it
function connecting(view: CeremonyView, question: string, one: Open): View {
  const { memory, remember } = view;
  const rests = restsOn(one);
  if (rests === null) return way(onQuestion(view, question), "screen.publish.against-connect-there");
  const key = `connect-${one.id}-${one.opens}-${one.place ?? ""}`;
  const isLimited = memory.limited.includes(key);
  return layout(
    "stack",
    isLimited
      ? field({
          name: `${key}-limited`,
          label: "screen.document.limited-cite",
          takes: { any: [{ value: "yes", words: said("screen.document.limited-cite-yes") }] },
          choices: "plain",
        })
      : null,
    layout(
      "acts",
      act(OPS.citeLeg, {
        key,
        label: "screen.publish.against-connect",
        reason: "none",
        args: ({ ticked }) => ({
          ...{ question, rests, role: "cuts_against" as const, stated: { capture: null, connection: null } },
          ...{ hunch: false, note: null, drafted: null, limited: isLimited && ticked(`${key}-limited`).length > 0 },
        }),
        refused: ({ code }) => {
          if (code === "target_limited") remember({ limited: [...memory.limited, key] });
        },
        ...told(view, OPS.citeLeg),
      }),
    ),
  );
}
/** Setting a suggestion aside, with a reason if the member wishes, which may stand in the case. */
// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
const settingAside = (view: CeremonyView, from: Open["from"], id: string): View =>
  layout(
    "stack",
    small(said("screen.publish.against-reason")),
    layout(
      "acts",
      from === "exploring"
        ? act(OPS.setFindAside, {
            ...{ key: id, tone: "quiet", reason: "asked" },
            args: ({ reason }) => ({ find: id, why: orNull(reason) }),
            ...told(view, OPS.setFindAside),
          })
        : act(OPS.setAsideSuggestedVersion, {
            ...{ key: id, tone: "quiet", reason: "asked" },
            args: ({ reason }) => ({ proposal: id, reason: orNull(reason) }),
            ...told(view, OPS.setAsideSuggestedVersion),
          }),
    ),
  );

/** One suggestion with each thing in it that cuts against the claim: setting aside is of all of it at once. */
function suggestion(view: CeremonyView, here: AgainstHere, question: string, all: readonly [Open, ...Open[]]): View {
  const [first] = all;
  const may = contributes(view);
  return machineWork(
    moment(first.at),
    ...all.map((one) =>
      layout(
        "stack",
        strong(thingHere(view, here, String(one.opens))),
        one.note === null ? null : written(one.note),
        may ? connecting(view, question, one) : null,
      ),
    ),
    first.cut ? small(said("screen.publish.against-cut")) : null,
    may ? settingAside(view, first.from, first.id) : null,
  );
}
const grouped = (open: readonly Open[]): readonly (readonly [Open, ...Open[]])[] => {
  const all = new Map<string, [Open, ...Open[]]>();
  for (const one of open) {
    const [key, held] = [`${one.from} ${one.id}`, all.get(`${one.from} ${one.id}`)];
    if (held === undefined) all.set(key, [one]);
    else held.push(one);
  }
  return [...all.values()];
};

/** Another answer to the question: whether it speaks against the claim, "no" in one press; and once it does, connecting
 *  what it rests on, which its own page shows, or setting it aside. */
function otherAnswer(view: CeremonyView, { claim }: Finding, one: Other): View {
  const { question, version } = claim;
  const saying = (against: boolean, label: Phrase): View =>
    act(OPS.sayWhetherAgainst, {
      ...{ key: `${version}-${one.id}-${against}`, label, reason: "none" },
      args: () => ({ project: which(view).project, version, proposal: one.id, against }),
      ...told(view, OPS.sayWhetherAgainst),
    });
  return machineWork(
    line(moment(one.at), one.aside ? tag("screen.publish.against-aside-already", { as: "plain" }) : null),
    one.claim === null
      ? said("screen.publish.against-no-claim")
      : sentences(said("screen.publish.against-answers"), strong(written(one.claim))),
    one.cut ? small(said("screen.publish.against-cut")) : null,
    small(way(onQuestion(view, question), "screen.publish.against-whole")),
    one.against
      ? layout(
          "stack",
          small(said("screen.publish.against-said-yes")),
          contributes(view) ? settingAside(view, "suggested_version", one.id) : null,
        )
      : layout(
          "stack",
          strong(said("screen.publish.against-asks")),
          contributes(view)
            ? layout("acts", saying(false, "screen.publish.against-no"), saying(true, "screen.publish.against-yes"))
            : null,
        ),
  );
}

/** What waits against one finding, and that there is more once these are decided on. */
function ofFinding(view: CeremonyView, here: AgainstHere, finding: Finding): View {
  const { claim, one } = finding;
  // What it is to speak against, where the evidence drawn holds that very version.
  const claimed = evidenceOf(view)?.chain?.find(
    ({ inquiry, version }) => String(inquiry) === claim.question && version === claim.version,
  )?.claim;
  return layout(
    "box",
    strong(findingHere(view, claim.question)),
    claimed == null ? null : small(sentences(said("screen.publish.against-claim"), written(claimed))),
    ...grouped(one.open).map((all) => suggestion(view, here, claim.question, all)),
    ...one.others.items.map((other) => otherAnswer(view, finding, other)),
    one.more || one.others.more ? small(said("screen.publish.against-more")) : null,
  );
}

/** What an owner said of another answer: whose word holds and since when, and saying the opposite, which replaces it. The
 *  answer alone is marked as an AI's, unless a member made it theirs since. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
function saidAgain(
  view: CeremonyView,
  { claim: { question, version } }: Finding,
  { claim, by, proposal, word }: Said,
): View {
  const against = !word.against;
  const answer =
    claim === null
      ? said("screen.publish.against-no-claim")
      : sentences(said("screen.publish.against-answers"), strong(written(claim)));
  return layout(
    "box",
    small(findingHere(view, question)),
    by.by === "machine" ? madeBy({ by: "machine" }, answer) : answer,
    small(
      said(word.against ? "screen.publish.against-does" : "screen.publish.against-does-not"),
      called(" · "),
      byAndWhen(String(word.by), word.at),
    ),
    contributes(view)
      ? layout(
          "acts",
          act(OPS.sayWhetherAgainst, {
            ...{ key: `again-${version}-${proposal}`, tone: "quiet", reason: "none" },
            label: against ? "screen.publish.against-does-after-all" : "screen.publish.against-does-not-after-all",
            args: () => ({ project: which(view).project, version, proposal, against, instead: true }),
            ...told(view, OPS.sayWhetherAgainst),
          }),
        )
      : null,
  );
}
/** All that owners of the project said so, of what the reader may see. */
function saidBefore(view: CeremonyView, { findings, saidUnread }: AgainstHere): View | null {
  const all = findings.flatMap((finding) => finding.said.map((one) => saidAgain(view, finding, one)));
  const unread = saidUnread === null ? null : unreadSaid(saidUnread);
  return all.length === 0
    ? unread
    : fold("against-said", "screen.publish.against-said", layout("stack", ...all, unread));
}

type Aside = Extract<CaseNotice, { readonly notice: "suggestion_aside" }>;
const ASIDE: Readonly<Record<Aside["told"], Phrase>> = {
  named: "screen.publish.aside-named",
  unnamed: "screen.publish.aside-unnamed",
  limited: "screen.publish.aside-limited",
  cut: "screen.publish.aside-cut",
};
/** One suggestion that was set aside: what it says and rests on, whose it was, and what the case says of it. */
// canon:cg6zej — Publication ceremony
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function asideShown(view: CeremonyView, here: AgainstHere, { claim, rests, machine, told: how }: Aside): View {
  const body = layout(
    "stack",
    claim === null ? null : paragraph(sentences(said("screen.publish.against-answers"), strong(written(claim)))),
    paragraph(
      said("screen.publish.aside-rests"),
      called(" "),
      line(...rests.map((one) => (isDocument(one) ? materialNamed(view, one) : thingHere(view, here, one)))),
    ),
  );
  return layout(
    "box",
    machine ? madeBy({ by: "machine" }, body) : layout("stack", small(said("screen.publish.aside-member")), body),
    small(said(ASIDE[how])),
  );
}

/** How many suggestions against the case's claims stand set aside, of those the reader may see, by finding, each with the
 *  way to them, and which of them the case names, as far as that is worked out. */
// canon:m3nb22 — A count is a disclosure
// canon:cg6zej — Publication ceremony
function asideCounted(view: CeremonyView, here: AgainstHere): View | null {
  const { findings } = here;
  const aside = (noticesIn(view) ?? []).flatMap((one) => (one.notice === "suggestion_aside" ? [one] : []));
  // The same against two versions of one question is shown once.
  const shown = [...new Map(aside.map((one) => [`${one.finding} ${one.suggestion} ${one.told}`, one])).values()];
  const all = findings.flatMap(({ claim: { question }, one: { setAside } }) => {
    const count = setAside.suggested_version + setAside.exploring;
    return count === 0 ? [] : [{ question, count }];
  });
  return all.length === 0
    ? null
    : fold(
        "against-aside",
        { key: "screen.publish.against-aside", values: { count: all.reduce((sum, { count }) => sum + count, 0) } },
        layout(
          "stack",
          ...all.map(({ question, count }, place) =>
            layout(
              "stack",
              small(
                line(
                  findingHere(view, question),
                  said({ key: "screen.publish.against-aside-of", values: { count } }),
                  way(onQuestion(view, question), "screen.publish.against-aside-way"),
                ),
              ),
              ...(all.findIndex((one) => one.question === question) === place ? shown : [])
                .filter(({ finding }) => String(finding) === question)
                .map((one) => asideShown(view, here, one)),
            ),
          ),
        ),
      );
}

/** Whether something waits for this reader's decision, `null` while that isn't known. */
export function isDecided(view: CeremonyView): boolean | null {
  const here = againstHere(asked(view.readings.against));
  if (here.findings.some(({ one }) => isWaiting(one))) return false;
  return here.unread !== null || !here.known ? null : true;
}

/** The section, for an owner of the case's project alone. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function against(view: CeremonyView, draft: Draft): View | null {
  if (!isOwner(view) || !isOpenTo(view, draft)) return null;
  const here = againstHere(asked(view.readings.against));
  const waiting = here.findings.filter(({ one }) => isWaiting(one));
  return section(
    "screen.publish.against",
    layout(
      "stack",
      waiting.length === 0
        ? null
        : together(
            note(theirsIn(view) === null ? "screen.publish.against-say" : "screen.publish.against-say-agree"),
            contributes(view)
              ? courtOver(view, OPS.citeLeg, OPS.setFindAside, OPS.setAsideSuggestedVersion, OPS.sayWhetherAgainst)
              : null,
          ),
      ...waiting.map((one) => ofFinding(view, here, one)),
      here.unread === null ? null : unreadSaid(here.unread),
      here.unread !== null
        ? null
        : !here.known
          ? note("screen.publish.against-not-known")
          : waiting.length === 0
            ? note("screen.publish.against-none")
            : small(said("screen.publish.against-again"), called(" "), said("screen.publish.against-connected")),
      saidBefore(view, here),
      asideCounted(view, here),
    ),
    { means: "screen.publish.against-means" },
  );
}
