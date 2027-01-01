// Brief counsel: one version of a packet as it reads, each of its parts under what it is marked as; and taking it out as a
// file, which a member hands over.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  expunged,
  facts,
  field,
  fold,
  form,
  gap,
  layout,
  link,
  list,
  machineWork,
  outward,
  type Phrase,
  paragraph,
  press,
  type Reading,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  tag,
  thing,
  together,
  toKeep,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { packetFile } from "./counsel-file.ts";
import {
  dayUntold,
  determinationNamed,
  disclosedLines,
  documentIn,
  documentsOf,
  findingBits,
  happenedSaid,
  inFile,
  matterNamed,
  normNamed,
  whyNone,
} from "./counsel-named.ts";
import { type CounselView, type Holds, type More, moreOf, type Packet, packetOf, pieceKey } from "./counsel-seen.ts";
import { creditField, creditGiven } from "./credit.ts";
import { type DueTold, dayTold, dueInLine } from "./due.ts";
import { cameSaid } from "./hold-shown.ts";
import { heldSaid } from "./holding.ts";
import type { Answer } from "./ops.ts";
import { lineShown, namesLeftOut, printed } from "./outgoing.ts";
import {
  AT,
  asDrafted,
  asked,
  byAndWhen,
  isUnread,
  joined,
  line,
  maybe,
  note,
  projectNamed,
  small,
  space,
  valueOf,
  wentFrom,
  withheldSaid,
  wordsOf,
} from "./parts.ts";
import { tierSaid } from "./shown.ts";
import { blankIn, blankSaid, exhibitsBeside, leftOutSaid, prose, rulesOtherwise } from "./text-parts.ts";
import { gradesOf } from "./worth.ts";

/** What a packet is marked as, which every part of it carries, and every file. */
// canon:n7d7y9 — Brief counsel
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
export const marksShown = ({ marked }: Pick<Packet, "marked">): View =>
  small(
    joined(
      marked.map((mark) => said(codeWord("counsel-packets", mark))),
      " · ",
    ),
  );

/** Whom a packet is for, where somebody is named; `null` where nobody was. */
export const counselSaid = ({ counsel }: Pick<Packet, "counsel">): View | null =>
  counsel === null
    ? null
    : counsel === "expunged"
      ? said(codeWord("counsel-packets", "expunged"))
      : called([counsel.name, counsel.of, counsel.contact].filter((one) => one !== null && one !== "").join(", "));

// ---- its parts ----

type Matter = Holds["matters"][number];
/** One matter as it stands: a determination, whether it holds, how each rule came out and what it rests on; or a question,
 *  whether it is open, and its strength. Neither is needed for a packet, and both are said as they are. */
// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
function matterShown(more: More, one: Matter): View {
  if ("question" in one) {
    const id = String(one.question);
    return row({
      key: id,
      words: strong(matterNamed(more, { is: "question", id })),
      beneath: line(
        said("screen.find.kind-question"),
        said(one.open ? "screen.brief-counsel.still-open" : "screen.brief-counsel.no-longer-open"),
      ),
      says: gradesOf(one.strength),
    });
  }
  const id = String(one.determination);
  const { standing, rests, norms, states } = one;
  return row({
    key: id,
    words: strong(determinationNamed(more, id)),
    beneath: tag(codeWord("determinations", standing.is), {
      as: standing.is === "live" ? "good" : standing.is === "undetermined" ? "attention" : "plain",
    }),
    says: layout(
      "stack",
      standing.is === "undetermined"
        ? list(standing.because.map((why) => said(codeWord("determinations", why))))
        : standing.is === "superseded"
          ? determinationNamed(more, String(standing.by))
          : null,
      norms.length === 0
        ? null
        : list(
            norms.map((norm) =>
              layout(
                "stack",
                normNamed(more, String(norm)),
                ...states
                  .filter((told) => String(told.norm) === String(norm))
                  .map((told) =>
                    told.says === null
                      ? note(said(whyNone(told)))
                      : layout("box", strong(said("screen.matter.states")), paragraph(called(told.says))),
                  ),
              ),
            ),
          ),
      rests.length === 0
        ? null
        : together(
            small(said("screen.brief-counsel.rests-on")),
            list(rests.map((finding) => lineShown(findingBits(more, finding)))),
          ),
    ),
  });
}

/** What a defense answers: each statement challenged, with the findings it rests on, and the pressure received. */
// canon:84v8v9 — A defense packet holds each challenged statement with its findings, the pressure received and the defense deadlines
const challenged = (view: CounselView, more: More, { challenged: all, pressure }: Holds): View =>
  together(
    all.length === 0
      ? note(said("screen.brief-counsel.challenged-none"))
      : layout(
          "sheet",
          ...all.map(({ statement, findings }, nth) =>
            row({
              key: `challenged-${nth}`,
              words: asDrafted(statement, wordsOf(statement)),
              says:
                findings.length === 0
                  ? small(said("screen.brief-counsel.findings-none"))
                  : list(findings.map((finding) => lineShown(findingBits(more, finding)))),
            }),
          ),
        ),
    pressure.length === 0
      ? small(said("screen.brief-counsel.pressure-none"))
      : subsection(
          "screen.brief-counsel.pressure",
          layout(
            "sheet",
            ...pressure.map((came, nth) =>
              row({
                key: `pressure-${nth}`,
                words: cameSaid(view, came, more as never),
                says: "held" in came ? heldSaid(came.held, (id) => more[`document:${id}`]) : null,
              }),
            ),
          ),
        ),
  );

/** What others did, and what the team did, each by itself and in its order; and that not all of it is there. */
function chronology(more: More, { chronology: told }: Holds): View {
  const lane = (title: Phrase, name: string, items: Holds["chronology"]["whatTheyDid"]): View =>
    items.length === 0
      ? small(strong(said(title)), called(": "), said("screen.brief-counsel.lane-none"))
      : fold(
          name,
          title,
          layout(
            "sheet",
            ...items.map((one) =>
              row({
                key: String(one.id),
                words: happenedSaid(more, one),
                end: one.when === null ? null : dayTold(one.when as never),
                says: one.when === null ? undetermined(said("screen.brief-counsel.no-date")) : null,
                beneath: joined(documentsOf(one).map((id) => documentIn(more, id))),
              }),
            ),
          ),
        );
  return together(
    lane("screen.brief-counsel.they-did", "they-did", told.whatTheyDid),
    lane("screen.brief-counsel.we-did", "we-did", told.whatWeDid),
    told.cut ? note(said("screen.brief-counsel.chronology-cut")) : null,
    told.refused.length === 0 ? null : note(said("screen.project-dashboard.story-unread")),
  );
}

type Norm = Holds["norms"][number];
/** The passages of a rule that are relied on, in its own words, with what goes with them wherever they stand. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
const pieceShown = (more: More, piece: Norm["pieces"][number]): View =>
  state(asked(more[pieceKey(piece)]), ({ text, useLimit, releases }) =>
    layout(
      "stack",
      small(documentIn(more, String(piece.document))),
      text.words === null
        ? small(said(codeWord("content", text.why)))
        : together(
            layout("passage", ...prose(text.words)),
            text.whole ? null : small(said("screen.document.piece-in-part")),
          ),
      useLimit === null
        ? null
        : small(said("screen.document.use-limit"), space, called(useLimit.law), space, called(useLimit.words)),
      releases.length === 0 ? null : small(said("screen.find.was-released")),
    ),
  );
function rules(view: CounselView, more: More, { norms }: Holds): View {
  const { memory, remember } = view;
  return norms.length === 0
    ? note(said("screen.brief-counsel.rules-none"))
    : layout(
        "sheet",
        ...norms.map(({ norm, pieces }) => {
          const id = String(norm);
          const isOpen = memory.opened === id;
          return row({
            key: id,
            words: normNamed(more, id),
            end:
              pieces.length === 0
                ? null
                : press({
                    key: `words-${id}`,
                    label: isOpen ? "screen.brief-counsel.rule-close" : "screen.brief-counsel.rule-open",
                    means: "screen.brief-counsel.rule-open-means",
                    tone: "quiet",
                    on: isOpen,
                    does: () => remember({ opened: isOpen ? null : id }),
                  }),
            says: isOpen
              ? layout("stack", ...pieces.map((piece) => pieceShown(more, piece)))
              : pieces.length === 0
                ? small(said("screen.brief-counsel.rule-no-words"))
                : null,
          });
        }),
      );
}

/** Each theory, labeled a candidate, with the remedy it would seek and the rules it rests on, and who wrote it. */
// canon:svd9p8 — A packet never says "you have a claim", nor whether a protection applies
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function theories(more: More, { theories: all }: Holds): View {
  return all.length === 0
    ? note(said("screen.brief-counsel.theories-none"))
    : layout(
        "stack",
        note(said("screen.brief-counsel.theories-say")),
        ...all.map(({ says, remedy, norms, by, machine }) => {
          const body = layout(
            "stack",
            paragraph(tag("screen.brief-counsel.candidate", { as: "strong" }), space, wordsOf(says)),
            remedy === null ? null : paragraph(said("screen.brief-counsel.remedy"), space, wordsOf(remedy)),
            norms.length === 0
              ? null
              : small(
                  said("screen.brief-counsel.under"),
                  space,
                  joined(norms.map((id) => normNamed(more, String(id)))),
                ),
          );
          return machine
            ? machineWork(said("screen.action.proposed-machine"), body)
            : layout(
                "box",
                asDrafted(says, body),
                small(said({ key: "screen.project.by", values: { member: String(by) } })),
              );
        }),
      );
}

const dated = (more: More, { deadlines }: Holds, isDefense: boolean): View =>
  deadlines.length === 0
    ? note(said(isDefense ? "screen.brief-counsel.deadlines-none-defense" : "screen.brief-counsel.deadlines-none"))
    : layout(
        "sheet",
        ...deadlines.map(({ rule, citation, of, due }, nth) =>
          row({
            key: `due-${nth}`,
            words: called(rule.replaceAll("_", " ")),
            end: due !== null && "due" in due ? dueInLine(due as DueTold) : null,
            beneath: called(citation),
            says: layout(
              "stack",
              due === null ? dayUntold() : "due" in due ? null : dueInLine(due as DueTold),
              of === null
                ? null
                : small(said("screen.brief-counsel.counted-from"), space, determinationNamed(more, String(of))),
            ),
          }),
        ),
      );

function briefing(more: More, { brief }: Holds): View {
  if (brief === null) return note(said("screen.brief-counsel.brief-none"));
  if (!("template" in brief))
    return brief.words === null ? expunged : asDrafted(brief, layout("passage", ...prose(brief.words)));
  const { words, blanks, version } = brief;
  return layout(
    "stack",
    small(
      said("screen.brief-counsel.brief-template"),
      space,
      said({ key: "screen.send.version-n", values: { version } }),
    ),
    words === null ? expunged : layout("passage", ...prose(words)),
    blanks.length === 0
      ? null
      : layout(
          "sheet",
          ...blanks.map((one) =>
            row({ key: one.name, words: strong(said(blankSaid(one.name))), says: blankIn(more, one) }),
          ),
        ),
  );
}

/** The organizations that the places' profile names for such matters, as facts: none is recommended or ranked. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
const organizations = ({ organizations: all }: Holds): View =>
  all.length === 0
    ? note(said("screen.brief-counsel.organizations-none"))
    : together(
        note(said("screen.brief-counsel.organizations-say")),
        layout(
          "sheet",
          ...all.map(({ name, contacts, reread }) =>
            row({
              key: name,
              words: strong(called(name)),
              beneath: line(...contacts.map(({ how, value }) => called(`${how}: ${value}`))),
              says: small(said(reread ? "screen.brief-counsel.reread" : "screen.brief-counsel.not-reread")),
            }),
          ),
        ),
      );

/** Everything that a version holds, part by part, each under the packet's marks. */
function parts(view: CounselView, packet: Packet, holds: Holds, more: More): View {
  const part = (title: Phrase, ...body: readonly ViewPart[]): View =>
    section(title, layout("stack", marksShown(packet), ...body));
  const isDefense = packet.for === "defense";
  const lines = disclosedLines(holds);
  const { document } = inFile(more);
  return together(
    holds.gone ? layout("box", said("screen.brief-counsel.gone")) : null,
    wentFrom(view, holds.removed),
    holds.withheld ? layout("box", withheldSaid(), space, said("screen.brief-counsel.some-withheld")) : null,
    part(
      "screen.brief-counsel.matters",
      holds.matters.length === 0
        ? note(said("screen.brief-counsel.matters-none"))
        : layout("sheet", ...holds.matters.map((one) => matterShown(more, one))),
    ),
    isDefense ? part("screen.brief-counsel.challenged", challenged(view, more, holds)) : null,
    part("screen.brief-counsel.chronology", chronology(more, holds)),
    part(
      "screen.brief-counsel.exhibits",
      note(said("screen.brief-counsel.exhibits-say")),
      exhibitsBeside(holds, (id) => documentIn(more, id)),
    ),
    part("screen.brief-counsel.rules", rules(view, more, holds)),
    part("screen.brief-counsel.theories", theories(more, holds)),
    part("screen.brief-counsel.deadlines", dated(more, holds, isDefense)),
    lines.length === 0
      ? null
      : part("screen.brief-counsel.discloses", list(lines.map((one) => lineShown(printed(one, document))))),
    part("screen.brief-counsel.brief", briefing(more, holds)),
    part("screen.brief-counsel.organizations", organizations(holds)),
  );
}

// ---- the version, whole ----

/** Which version is read, where there are several. */
const versions = ({ remember }: CounselView, { version }: Packet, all: number): View | null =>
  all < 2
    ? null
    : together(
        version === all ? null : layout("box", said("screen.brief-counsel.is-earlier")),
        field({
          name: "version",
          label: "screen.send.which-version",
          help: "screen.brief-counsel.versions-stay",
          takes: {
            one: Array.from({ length: all }, (_, nth) => all - nth).map((one) => ({
              value: String(one),
              words: said({ key: "screen.send.version-n", values: { version: one } }),
            })),
          },
          choices: "menu",
          atOnce: {
            stands: String(version),
            choose: (one) =>
              remember({ version: Number(one) === all ? null : Number(one), saving: null, opened: null }),
          },
        }),
      );

/** The head of a version: what it is for, for whom, of what, why and by whom; and what the reader has to know of it, the
 *  rules in it that something they may see tells otherwise among that, above everything there is to read or to take out. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function head(view: CounselView, { packet, versions: all, otherwise }: Answer<"readPacket">, more: More): View {
  const { action, project, counsel, tier } = packet;
  const isPrivileged = packet.marked.some((mark) => mark === "privileged");
  return section(
    "screen.brief-counsel.the-packet",
    layout(
      "stack",
      marksShown(packet),
      versions(view, packet, all),
      packet.moved ? layout("box", said("screen.brief-counsel.moved")) : null,
      rulesOtherwise(otherwise, "screen.brief-counsel.rule-otherwise", "screen.brief-counsel.rule-otherwise-says"),
      facts([
        ["screen.brief-counsel.for", said(codeWord("counsel-packets", packet.for))],
        [
          "screen.brief-counsel.counsel",
          counsel === null ? said("screen.brief-counsel.counsel-none") : counselSaid(packet),
        ],
        ...(action === null
          ? []
          : [
              ["screen.action.title", actionIn(more, String(action))] as const,
              ["screen.action.tier", tierSaid(tier)] as const,
            ]),
        ...(project === null
          ? []
          : [["screen.project.title", projectNamed(view.readings.own, String(project))] as const]),
        ["screen.brief-counsel.why", wordsOf(packet.why)],
        [
          "screen.brief-counsel.made",
          line(
            said({ key: "screen.send.version-n", values: { version: packet.version } }),
            byAndWhen({ by: String(packet.by), at: packet.at }),
          ),
        ],
      ]),
      isPrivileged
        ? layout(
            "links",
            link(
              screenAddress(AT.hold, { subject: String(action ?? project ?? "") || null }),
              withIcon("hold", said("screen.hold.place")),
            ),
          )
        : null,
    ),
  );
}
const actionIn = (more: More, id: string): View => {
  const reading = more[`action:${id}`];
  const action = valueOf(reading)?.action;
  const name =
    action === undefined
      ? said(isUnread(reading) ? "screen.action.name-unread" : "screen.find.kind-action")
      : wordsOf(action.name);
  return thing({ kind: "action", id, name, card: [name, said("screen.action.card")] });
};

/** Whether something is still being read of a thing, or of what it names itself. */
const isComing = (reading: Reading<unknown> | undefined): boolean => {
  const value = reading?.is === "read" ? reading.value : null;
  return (
    reading?.is === "waiting" ||
    (typeof value === "object" && value !== null && "more" in value
      ? Object.values(value.more as Readonly<Record<string, Reading<unknown>>>).some(isComing)
      : false)
  );
};

/** Taking a version out as a file. Nothing is sent and nothing of it is recorded; what leaves can't be called back, which
 *  is said before the press. Only somebody who has joined its project and may see all of it can. */
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
// canon:v97yv2 — At the export and the grant, the member is told what leaves cannot be revoked, and the grant can
function file(view: CounselView, packet: Packet, holds: Holds, more: More): View {
  const { memory, readings, remember, me } = view;
  const { project, version } = packet;
  const joinedIt =
    me?.active === true &&
    (project === null ||
      valueOf(readings.own)?.some(
        (one) => String(one.project) === String(project) && (one.position === "owner" || one.position === "joined"),
      ) === true);
  const isWaiting = Object.values(more).some(isComing);
  return section(
    "screen.brief-counsel.file",
    layout(
      "stack",
      holds.withheld
        ? layout("box", withheldSaid(), space, said("screen.brief-counsel.file-withheld"))
        : !joinedIt
          ? note(said(isUnread(readings.own) ? "screen.action.part-unread" : "screen.brief-counsel.file-join"))
          : form(
              layout("note", outward, space, said("screen.brief-counsel.file-leaves")),
              creditField(view, project !== null, "screen.brief-counsel.credit", "screen.brief-counsel.credit-help"),
              layout(
                "acts",
                press({
                  key: "save",
                  label: "screen.brief-counsel.save",
                  means: "screen.brief-counsel.save-means",
                  does: (given) => {
                    const credit = creditGiven(view, given);
                    remember({ creditLacks: credit === null, saving: credit === null ? null : { version, credit } });
                  },
                }),
              ),
              memory.creditLacks ? note(said("screen.brief-counsel.credit-needed")) : null,
            ),
      memory.saving?.version !== version || holds.withheld
        ? null
        : isWaiting
          ? small(said("screen.brief-counsel.file-reading"))
          : state(asked(readings.file), (given) =>
              layout(
                "stack",
                note(said("screen.brief-counsel.file-says")),
                leftOutSaid(namesLeftOut(more), (id) => documentIn(more, id)),
                toKeep({ text: packetFile(given, packet, holds, more), file: `${packet.packet}-${version}.txt` }),
              ),
            ),
    ),
    { means: "screen.brief-counsel.file-means" },
  );
}

/** The version at hand, as far as this reader may see it. */
export function packetShown(view: CounselView): View | null {
  const read = packetOf(view);
  if (read === null) return null;
  const { packet } = read;
  const more = moreOf(maybe(view.readings.one));
  return together(
    head(view, read, more),
    packet.holds === null
      ? layout("box", gap("withheld"), space, said("screen.brief-counsel.holds-withheld"))
      : together(parts(view, packet, packet.holds, more), file(view, packet, packet.holds, more)),
  );
}
