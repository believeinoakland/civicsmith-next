// Brief counsel: putting a packet together, or the next version of one: whom it is for, what it is about, the statements
// challenged and the pressure received, the theories, a briefing, and why. Nothing of it is kept until it is prepared.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  form,
  type Given,
  layout,
  link,
  type Missing,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  screenAddress,
  section,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { choosingHeld } from "./choosing.ts";
import { findingBits, inFile, matterNamed } from "./counsel-named.ts";
import {
  type CounselView,
  type Draft,
  draftOf,
  type Finding,
  fieldIn,
  type Matter,
  type More,
  moreOf,
  NEW,
  NOTHING,
  type Packet,
  packetOf,
  projectHere,
  type Stood,
  type Theory,
  whichOf,
  wordedOn,
} from "./counsel-seen.ts";
import { theoriesAsked, theoriesIn } from "./counsel-theories.ts";
import { keyOf, originOf } from "./hold-pressure.ts";
import { cameSaid, placeCalled } from "./hold-shown.ts";
import { OPS, type Taken } from "./ops.ts";
import { lineShown } from "./outgoing.ts";
import {
  AT,
  byAndWhen,
  choicesOf,
  courtBefore,
  joined,
  line,
  maybe,
  note,
  small,
  space,
  subjectNamed,
  valueOf,
  worded,
} from "./parts.ts";
import { kindAmong, type Tier } from "./shown.ts";
import { listedSaid } from "./start-rests.ts";
import { citeAsked } from "./text-sentences.ts";
import { determinedApart } from "./told-apart.ts";
import { strengthOf } from "./worth.ts";

const missing = (key: Phrase): Missing => ({ missing: key });
type Asked = Taken<"assemblePacket">;

// ---- the next version of a packet ----

/** A packet to be put together that begins with all that a version holds and this reader can see. */
// canon:343836 — A write over a stale base is never silently applied
export function nextOf({ packet, action, seen, for: is, counsel, holds }: Packet, more: More): Draft | null {
  if (holds === null) return null;
  const named = inFile(more);
  const stood = (one: Packet["why"] | null): Stood =>
    one === null || one.words === null ? NOTHING : { words: one.words, drafted: one.drafted };
  const statements = holds.challenged.filter(({ statement }) => statement.words !== null);
  const theories = holds.theories.filter(({ says }) => says.words !== null);
  const { brief } = holds;
  const isGone =
    counsel === "expunged" ||
    statements.length < holds.challenged.length ||
    theories.length < holds.theories.length ||
    holds.theories.some(({ remedy }) => remedy !== null && remedy.words === null) ||
    (brief !== null && !("template" in brief) && brief.words === null);
  return {
    ...{
      serial: 0,
      next: statements.length + theories.length,
      of: { packet: String(packet), seen: String(seen), action: action === null ? null : String(action) },
      for: is,
    },
    about: holds.matters.map(
      (one): Matter =>
        "determination" in one
          ? { is: "determination", id: String(one.determination), name: "" }
          : { is: "question", id: String(one.question), name: named.question(String(one.question)) },
    ),
    statements: statements.map(({ statement, findings }, key) => ({ key, stood: stood(statement), findings })),
    pressure: holds.pressure,
    theories: theories.map(
      ({ says, remedy, norms, machine, proposal }, nth): Theory => ({
        ...{
          key: statements.length + nth,
          says: stood(says),
          remedy: stood(remedy),
          proposal: proposal === null ? null : String(proposal),
          machine,
        },
        norms: norms.map((id) => ({ id: String(id), name: named.norm(String(id)) })),
      }),
    ),
    counsel: counsel === null || counsel === "expunged" ? null : { ...counsel, contact: counsel.contact ?? "" },
    brief: brief === null ? "none" : "template" in brief ? `template:${brief.template}` : "own",
    briefStood: brief !== null && !("template" in brief) ? stood(brief) : NOTHING,
    left: isGone,
  };
}

/** A packet that is begun: its fields are its own, so that nothing typed for one begun before stands in them. */
export const begun = ({ memory }: Pick<CounselView, "memory">, draft: Draft | null) => ({
  begun: memory.begun + 1,
  draft: draft === null ? null : { ...draft, serial: memory.begun + 1 },
});

// ---- what it is about ----

type Listed = { readonly matter: Matter; readonly words: View; readonly beneath: View | null };
/** What the action rests on, then the determinations and the questions of its project, each once. */
function listed(view: CounselView): readonly Listed[] {
  const ground = valueOf(maybe(view.readings.ground));
  if (ground === null) return [];
  const { given, more } = ground;
  const labels = valueOf(more.determined)?.each[0] ?? undefined;
  const determined = valueOf(more.determined)?.given.items ?? [];
  const evidence = valueOf(maybe(more.evidence))?.items ?? [];
  const all: readonly Listed[] = [
    ...determined.map(
      (one): Listed => ({
        matter: { is: "determination", id: String(one.determination), name: "" },
        words: paragraph(
          said("screen.start-action.a-determination"),
          called(": "),
          subjectNamed(labels as never, String(one.act.office)),
        ),
        beneath: layout("stack", determinedApart(more.determinedApart, String(one.act.office)), listedSaid(one)),
      }),
    ),
    ...evidence.map(
      ({ question, words, reading }): Listed => ({
        matter: { is: "question", id: String(question), name: words },
        words: called(words),
        beneath: strengthOf(reading),
      }),
    ),
  ];
  const rests = given.action?.rests ?? [];
  const isRest = ({ matter: { id } }: Listed): boolean =>
    rests.some(
      ({ on }) => String("determination" in on ? on.determination : "question" in on ? on.question : "") === id,
    );
  return [...all.filter(isRest), ...all.filter((one) => !isRest(one))];
}
type Change = (some: Partial<Draft>) => void;

/** What the packet is about: each matter picked, and those of the project to pick from, or any question by its words. */
// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
function about(view: CounselView, draft: Draft, change: Change): View {
  const { memory, readings, remember } = view;
  const more = moreOf(maybe(readings.about));
  const ground = valueOf(maybe(readings.ground))?.more;
  const isIn = (id: string): boolean => draft.about.some((one) => one.id === id);
  const take = (matter: Matter): void => {
    if (!isIn(matter.id)) change({ about: [...draft.about, matter] });
  };
  const offered = listed(view).filter(({ matter }) => !isIn(matter.id));
  const { beside, instead } = choicesOf(
    [ground?.determined, valueOf(ground?.determined)?.given.next != null],
    ...(ground?.evidence === undefined
      ? []
      : ([[maybe(ground.evidence), valueOf(maybe(ground.evidence))?.next != null]] as const)),
  );
  return section(
    "screen.brief-counsel.about",
    layout(
      "stack",
      note(said("screen.brief-counsel.about-says")),
      draft.about.length === 0
        ? null
        : layout(
            "sheet",
            ...draft.about.map((one) =>
              row({
                key: one.id,
                words: matterNamed(more, one),
                beneath: one.is === "question" ? small(said("screen.find.kind-question")) : null,
                end: press({
                  key: `off-${one.id}`,
                  label: "screen.brief-counsel.leave-out",
                  means: "screen.brief-counsel.leave-out-means",
                  tone: "quiet",
                  does: () => change({ about: draft.about.filter(({ id }) => id !== one.id) }),
                }),
              }),
            ),
          ),
      offered.length === 0
        ? readings.ground?.is === "read"
          ? instead
          : null
        : together(
            strong(said("screen.brief-counsel.about-here")),
            layout(
              "sheet",
              ...offered.map(({ matter, words, beneath }) =>
                row({
                  key: `take-${matter.id}`,
                  words,
                  beneath,
                  end: press({
                    key: `take-${matter.id}`,
                    label: "screen.find.choose-it",
                    means: "screen.find.choose-it-means",
                    does: () => take(matter),
                  }),
                }),
              ),
            ),
            beside,
          ),
      choosingHeld({
        name: "matter",
        label: "screen.brief-counsel.about-look",
        help: "screen.brief-counsel.about-look-help",
        looking: memory.looking,
        look: (looking) => remember({ looking }),
        found: maybe(readings.held),
        choose: ({ id, name }) => {
          take({ is: "question", id, name });
          remember({ looking: null });
        },
      }),
    ),
  );
}

// ---- a defense ----

const findingKey = (finding: Finding): string => JSON.stringify(citeAsked({ finding } as never));
/** What a statement can rest on: what the determinations picked rest on, the editions that published a question picked, and
 *  what the statement had before. */
function findingsHere(view: CounselView, draft: Draft, had: readonly Finding[]): readonly Finding[] {
  const more = moreOf(maybe(view.readings.about));
  const all = draft.about.flatMap(({ is, id }): readonly Finding[] => {
    if (is === "determination") return valueOf(more[`determination:${id}`])?.given.determination.rests ?? [];
    const newest = new Map<string, Finding>();
    for (const at of valueOf(more[`question:${id}`])?.publishedIn ?? []) {
      const before = newest.get(String(at.case));
      if (before?.from !== "published" || before.at.edition < at.edition)
        newest.set(String(at.case), { from: "published", at, finding: id, checkedAt: null } as never);
    }
    return [...newest.values()];
  });
  const joinedAll = [...had, ...all];
  return joinedAll.filter((one, nth) => joinedAll.findIndex((other) => findingKey(other) === findingKey(one)) === nth);
}

/** The statements of the team's that are challenged, each with what it rests on; and the pressure received. */
// canon:84v8v9 — A defense packet holds each challenged statement with its findings, the pressure received and the defense deadlines
function defense(view: CounselView, draft: Draft, change: Change, before: More): View {
  const { readings, address } = view;
  const more: More = { ...before, ...moreOf(maybe(readings.about)) };
  const pressing = maybe(valueOf(maybe(readings.ground))?.more.pressure);
  const recorded = valueOf(pressing)?.given.items.map(({ came }) => came) ?? [];
  const had = draft.pressure.filter((one) => !recorded.some((came) => keyOf({ came }) === keyOf({ came: one })));
  const all = [...had, ...recorded];
  const { is, id } = whichOf(address.subject);
  return together(
    section(
      "screen.brief-counsel.challenged",
      layout(
        "stack",
        note(said("screen.brief-counsel.challenged-says")),
        ...draft.statements.map(({ key, stood, findings }) => {
          const offered = findingsHere(view, draft, findings);
          return layout(
            "box",
            field({
              name: fieldIn(draft, `statement-${key}`),
              label: "screen.brief-counsel.statement",
              takes: "lines",
              most: 2_000,
              ownWords: true,
              starts: stood.words,
            }),
            offered.length === 0
              ? small(said("screen.brief-counsel.findings-pick-none"))
              : field({
                  name: fieldIn(draft, `findings-${key}`),
                  label: "screen.brief-counsel.findings",
                  help: "screen.brief-counsel.findings-help",
                  takes: {
                    any: offered.map((finding) => ({
                      value: findingKey(finding),
                      words: lineShown(findingBits(more, finding)),
                    })),
                  },
                  choices: "plain",
                  held: findings.map(findingKey),
                }),
            layout(
              "acts",
              press({
                key: `statement-off-${key}`,
                label: "screen.brief-counsel.statement-off",
                means: "screen.brief-counsel.leave-out-means",
                tone: "quiet",
                does: () => change({ statements: draft.statements.filter((one) => one.key !== key) }),
              }),
            ),
          );
        }),
        layout(
          "acts",
          press({
            key: "statement",
            label: "screen.brief-counsel.statement-add",
            means: "screen.brief-counsel.statement-add-means",
            does: () =>
              change({
                next: draft.next + 1,
                statements: [...draft.statements, { key: draft.next, stood: NOTHING, findings: [] }],
              }),
          }),
        ),
      ),
    ),
    section(
      "screen.brief-counsel.pressure",
      layout(
        "stack",
        all.length === 0
          ? pressing?.is === "read"
            ? note(said("screen.brief-counsel.pressure-none-here"))
            : choicesOf([pressing, false]).instead
          : field({
              name: fieldIn(draft, "pressure"),
              label: "screen.brief-counsel.pressure-which",
              takes: {
                any: all.map((came) => {
                  const mark = valueOf(pressing)?.given.items.find((one) => keyOf(one) === keyOf({ came }));
                  return {
                    value: keyOf({ came }),
                    words: line(
                      cameSaid(view, came, { ...before, ...valueOf(pressing)?.more } as never, placeCalled),
                      mark === undefined ? null : said(codeWord("docket.pressure-kind", mark.kind)),
                      mark === undefined ? null : byAndWhen(mark),
                    ),
                  };
                }),
              },
              choices: "plain",
              held: draft.pressure.map((came) => keyOf({ came })),
            }),
        all.length === 0 ? null : choicesOf([pressing, valueOf(pressing)?.given.next != null]).beside,
        layout(
          "links",
          link(
            screenAddress(AT.hold, { subject: is === "packet" ? (projectHere(view) ?? null) : id }),
            withIcon("hold", said("screen.brief-counsel.to-pressure")),
          ),
        ),
      ),
    ),
  );
}

// ---- its briefing ----

/** Whether it has a briefing, and whose words that is: the member's own, or a template's, whose blanks are filled from the
 *  record as the packet is read. */
function briefing(view: CounselView, draft: Draft, change: Change): View {
  const { templates, kinds } = valueOf(maybe(view.readings.ground))?.more ?? {};
  const all = (valueOf(templates)?.items ?? []).filter(({ use, latest }) => use === "brief" && latest !== null);
  const stands =
    draft.brief.startsWith("template:") && !all.some(({ template }) => draft.brief === `template:${template}`)
      ? ""
      : draft.brief;
  return section(
    "screen.brief-counsel.brief",
    layout(
      "stack",
      field({
        name: fieldIn(draft, "brief"),
        label: "screen.brief-counsel.brief-from",
        help: "screen.brief-counsel.brief-help",
        takes: {
          one: [
            { value: "none", words: said("screen.brief-counsel.brief-no") },
            { value: "own", words: said("screen.send.from-own-start") },
            ...all.map(({ template, title, kind, needsReview }) => ({
              value: `template:${template}`,
              words: line(
                title === null ? said("screen.send.template-unnamed") : called(title),
                kindAmong(kinds, String(kind)),
                needsReview ? said("screen.send.needs-review-short") : null,
              ),
            })),
          ],
        },
        choices: "plain",
        atOnce: { stands, choose: (brief) => change({ brief: brief as Draft["brief"] }) },
      }),
      choicesOf([templates, valueOf(templates)?.next != null]).beside,
      stands !== draft.brief && valueOf(templates) !== null ? note(said("screen.brief-counsel.brief-gone")) : null,
      draft.brief !== "own"
        ? null
        : field({
            name: fieldIn(draft, "brief-words"),
            label: "screen.brief-counsel.brief-words",
            takes: "lines",
            ownWords: true,
            starts: draft.briefStood.words,
          }),
    ),
  );
}

// ---- what is given ----

/** The version of a template that a briefing takes: the latest in use. */
const templateOf = (view: CounselView, { brief }: Draft) => {
  const items = valueOf(valueOf(maybe(view.readings.ground))?.more.templates)?.items ?? [];
  const one = items.find(({ template }) => brief === `template:${template}`);
  return one === undefined || one.latest === null ? null : { template: one.template, version: one.latest };
};

/** The packet as the act takes it, from what was picked and typed; or what is missing of it. */
function given(view: CounselView, draft: Draft, tier: Tier, all: Given): Omit<Asked, "reason"> | Missing {
  const { address, readings } = view;
  const typed = (name: string): string => all.typed(fieldIn(draft, name));
  const { is, id } = whichOf(address.subject);
  const one = packetOf(view)?.packet;
  if (draft.for === "") return missing("screen.brief-counsel.for-needed");
  const [name, of, contact] = [typed("counsel").trim(), typed("counsel-of").trim(), typed("counsel-contact").trim()];
  const isNamed = name !== "" || of !== "" || contact !== "";
  if (isNamed && (name === "" || of === "")) return missing("screen.brief-counsel.counsel-both");
  if (!isNamed && tier === "not_without_counsel") return missing("screen.brief-counsel.counsel-needed");
  const isDefense = draft.for === "defense";
  const pressing = valueOf(maybe(valueOf(maybe(readings.ground))?.more.pressure))?.given.items ?? [];
  const pressed = isDefense ? all.ticked(fieldIn(draft, "pressure")) : [];
  const origins = [...draft.pressure, ...pressing.map(({ came }) => came)].map((came) => ({ came }));
  const statements = isDefense ? draft.statements : [];
  if (statements.some(({ key }) => typed(`statement-${key}`).trim() === ""))
    return missing("screen.brief-counsel.statement-needed");
  if (draft.about.length === 0 && statements.length === 0 && pressed.length === 0)
    return missing(isDefense ? "screen.brief-counsel.about-needed-defense" : "screen.brief-counsel.about-needed");
  if (draft.theories.some(({ key }) => typed(`theory-${key}`).trim() === ""))
    return missing("screen.brief-counsel.theory-needed");
  const template = templateOf(view, draft);
  if (draft.brief === "" || (draft.brief.startsWith("template:") && template === null))
    return missing("screen.brief-counsel.brief-needed");
  if (draft.brief === "own" && typed("brief-words").trim() === "")
    return missing("screen.brief-counsel.brief-words-needed");
  return {
    packet: draft.of?.packet ?? null,
    seen: draft.of?.seen ?? null,
    action: is === "action" ? id : one?.action == null ? null : String(one.action),
    project: projectHere(view) ?? null,
    for: draft.for,
    about: draft.about.map((matter) =>
      matter.is === "determination" ? { determination: matter.id } : { question: matter.id },
    ),
    challenged: statements.map(({ key, stood, findings }) => {
      const ticks = all.ticked(fieldIn(draft, `findings-${key}`));
      return {
        statement: wordedOn(typed(`statement-${key}`), stood),
        findings: findingsHere(view, draft, findings)
          .filter((finding) => ticks.includes(findingKey(finding)))
          .map((finding) => (citeAsked({ finding } as never) as { readonly finding: never }).finding),
      };
    }),
    pressure: pressed.flatMap((key) => {
      const origin = origins.find((came) => keyOf(came) === key);
      return origin === undefined ? [] : [originOf(origin)];
    }),
    counsel: isNamed ? { name, of, contact: contact === "" ? null : contact } : null,
    theories: draft.theories.map(({ key, says, remedy, norms, proposal }) => ({
      says: wordedOn(typed(`theory-${key}`), says),
      remedy: typed(`remedy-${key}`).trim() === "" ? null : wordedOn(typed(`remedy-${key}`), remedy),
      norms: norms.map((norm) => norm.id),
      proposal,
    })),
    brief:
      draft.brief === "none"
        ? null
        : draft.brief === "own"
          ? wordedOn(typed("brief-words"), draft.briefStood)
          : template,
  };
}

/** Whom it is for, and whether it is for a claim or for a defense. */
function whoFor(draft: Draft, tier: Tier, change: Change): View {
  const named = (name: string, label: Phrase, starts: string | undefined, help?: Phrase): View =>
    field({
      ...{ name: fieldIn(draft, name), label, takes: "line" as const, most: 200, ownWords: true, starts: starts ?? "" },
      ...(help !== undefined && { help }),
    });
  return section(
    "screen.brief-counsel.who-for",
    layout(
      "stack",
      layout(
        "columns",
        named("counsel", "screen.brief-counsel.counsel-name", draft.counsel?.name),
        named("counsel-of", "screen.brief-counsel.counsel-of", draft.counsel?.of),
      ),
      small(
        said(tier === "not_without_counsel" ? "screen.brief-counsel.counsel-must" : "screen.brief-counsel.counsel-may"),
      ),
      named(
        "counsel-contact",
        "screen.brief-counsel.counsel-contact",
        draft.counsel?.contact,
        "screen.brief-counsel.counsel-contact-help",
      ),
      field({
        name: fieldIn(draft, "for"),
        label: "screen.brief-counsel.for",
        help: "screen.brief-counsel.for-help",
        takes: {
          one: (["claim", "defense"] as const).map((value) => ({
            value,
            words: said(codeWord("counsel-packets", value)),
          })),
        },
        choices: "plain",
        atOnce: { stands: draft.for, choose: (is) => change({ for: is === "defense" ? is : "claim" }) },
      }),
    ),
  );
}

/** What every packet is marked as, whatever is put in it, and what it never has. */
const howMarked = (): View =>
  section(
    "screen.brief-counsel.how-marked",
    together(
      paragraph(
        joined(
          (["for_counsels_review", "no_legal_advice", "not_for_filing"] as const).map((mark) =>
            strong(said(codeWord("counsel-packets", mark))),
          ),
          " · ",
        ),
      ),
      note(said("screen.brief-counsel.how-marked-says")),
    ),
  );

/** The form in which a packet is put together, or its next version. `tier` is what its action's risk is. */
export function making(view: CounselView, tier: Tier): View | null {
  const draft = draftOf(view);
  if (draft === null) return null;
  const { readings, remember, address } = view;
  const change: Change = (some) => remember({ draft: { ...draft, ...some } });
  const before = courtBefore(readings.court, OPS.assemblePacket.name);
  const latest = packetOf(view);
  const isStale = draft.of !== null && latest !== null && String(latest.packet.seen) !== draft.of.seen;
  const more = moreOf(maybe(readings.one));
  const packet = form(
    draft.of === null
      ? null
      : layout("box", strong(said("screen.brief-counsel.next-of")), space, said("screen.brief-counsel.next-says")),
    draft.left ? note(said("screen.brief-counsel.next-left")) : null,
    !isStale
      ? null
      : layout(
          "box",
          said("screen.brief-counsel.next-stale"),
          layout(
            "acts",
            press({
              key: "begin-anew",
              label: "screen.brief-counsel.begin-anew",
              means: "screen.brief-counsel.begin-anew-means",
              does: () => remember(begun(view, nextOf(latest.packet, more))),
            }),
          ),
        ),
    whoFor(draft, tier, change),
    about(view, draft, change),
    draft.for === "defense" ? defense(view, draft, change, more) : null,
    theoriesIn(view, draft, change),
    briefing(view, draft, change),
    howMarked(),
    before.note,
    act(OPS.assemblePacket, {
      tone: "primary",
      args: (all) => {
        const states = given(view, draft, tier, all);
        return "missing" in states ? states : { ...states, reason: worded(all.reason) };
      },
      ...before.after,
      then: ({ written: { packet } }) => {
        remember({
          ...begun(view, draft.of === null ? NEW : null),
          version: null,
          looking: null,
        });
        const to = screenAddress(AT.counsel, { subject: String(packet.packet) });
        if (address.subject !== String(packet.packet)) view.go(to);
      },
    }),
    draft.of === null
      ? null
      : layout(
          "acts",
          press({
            key: "leave",
            label: "screen.brief-counsel.next-leave",
            means: "screen.brief-counsel.next-leave-means",
            tone: "quiet",
            does: () => remember({ draft: null, looking: null }),
          }),
        ),
  );
  return together(packet, theoriesAsked(view));
}
