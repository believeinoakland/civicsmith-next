// Brief counsel, as a whole: the packets prepared for the team's lawyer on what its address names, with putting one
// together; or one packet, with its earlier versions, its next one and its file.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  heading,
  layout,
  link,
  type PathStep,
  press,
  row,
  type Screen,
  said,
  screenAddress,
  section,
  state,
  strong,
  tag,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { begun, making, nextOf } from "./counsel-making.ts";
import { counselSaid, marksShown, packetShown } from "./counsel-packet.ts";
import {
  asks,
  type CounselView,
  EMPTY,
  type Memory,
  moreOf,
  packetOf,
  projectHere,
  type Reads,
  whichOf,
} from "./counsel-seen.ts";
import { joining } from "./from-outside.ts";
import {
  AT,
  asked,
  byAndWhen,
  isUnread,
  line,
  mayAct,
  maybe,
  note,
  projectNamed,
  small,
  space,
  turning,
  valueOf,
  wordsOf,
} from "./parts.ts";
import { actionNamed, type Tier, tierSaid } from "./shown.ts";

/** The packets of what the page is about, the latest version of each, newest first. */
function packetsHere(view: CounselView): View {
  const { readings, memory, remember } = view;
  return section(
    "screen.brief-counsel.packets",
    layout(
      "stack",
      note(said("screen.brief-counsel.packets-say")),
      state(asked(maybe(readings.listed)), ({ items, next }) =>
        together(
          items.length === 0
            ? small(
                said(
                  memory.listedOn.length > 0
                    ? "screen.brief-counsel.packets-none-here"
                    : "screen.brief-counsel.packets-none",
                ),
              )
            : layout(
                "sheet",
                ...items.map((one) =>
                  row({
                    key: String(one.packet),
                    words: together(
                      strong(said(codeWord("counsel-packets", one.for))),
                      space,
                      said({ key: "screen.send.version-n", values: { version: one.version } }),
                    ),
                    beneath: line(
                      byAndWhen({ by: String(one.by), at: one.at }),
                      counselSaid(one),
                      one.moved ? tag("screen.brief-counsel.moved-short", { as: "attention" }) : null,
                    ),
                    says: layout("stack", wordsOf(one.why), marksShown(one)),
                    end: link(
                      screenAddress(AT.counsel, { subject: String(one.packet) }),
                      said("screen.brief-counsel.read"),
                      {
                        as: "button",
                      },
                    ),
                  }),
                ),
              ),
          turning("packets", memory.listedOn, next, (listedOn) => remember({ listedOn })),
        ),
      ),
    ),
  );
}

/** What the page is about, by its name, with how careful its action has to be; and at the third tier, why a lawyer. */
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
function about(view: CounselView): ViewPart {
  const { readings, address } = view;
  const { is, id } = whichOf(address.subject);
  if (is === "all") return null;
  if (is === "project") return layout("box", projectNamed(readings.own, id));
  return state(asked(maybe(readings.action)), ({ action }) =>
    layout(
      "box",
      actionNamed(action as never),
      small(tierSaid(action.tier.governs)),
      action.tier.governs === "not_without_counsel" ? said("screen.brief-counsel.tier-says") : null,
    ),
  );
}

/** Why somebody who reads it can put nothing together here, with the way to join; `null` where they can. */
function onlyReads(view: CounselView): View | null {
  const { me, readings } = view;
  const project = projectHere(view);
  if (project === undefined || me === null || mayAct(me, readings.own, project)) return null;
  if (readings.own.is === "waiting") return null;
  const mine = valueOf(readings.own)?.find((one) => String(one.project) === project);
  return layout(
    "box",
    said(
      isUnread(readings.own)
        ? "screen.action.part-unread"
        : !me.capabilities.includes("contribute") ||
            project === null ||
            mine?.position === "owner" ||
            mine?.position === "joined"
          ? "screen.brief-counsel.read-only"
          : "screen.brief-counsel.join-first",
    ),
    project === null ? null : together(space, projectNamed(readings.own, project)),
    project === null || mine?.position !== "invited" ? null : joining(project),
  );
}

/** One packet, and its next version, which begins once its latest was read whole. */
function onePacket(view: CounselView, only: View | null): View {
  const { readings, memory, remember } = view;
  const read = packetOf(view);
  const packet = read?.packet;
  const isLatest = packet !== undefined && packet.version === read?.versions;
  const next =
    only !== null || !isLatest || !mayAct(view.me, readings.own, projectHere(view) ?? null)
      ? null
      : packet.holds === null
        ? note(said("screen.brief-counsel.next-withheld"))
        : memory.draft !== null
          ? making(view, packet.tier)
          : layout(
              "acts",
              press({
                key: "next",
                label: "screen.brief-counsel.next",
                means: "screen.brief-counsel.next-means",
                does: () => remember(begun(view, nextOf(packet, moreOf(maybe(readings.one))))),
              }),
            );
  return together(
    state(asked(maybe(readings.one)), () => packetShown(view)),
    only,
    packet !== undefined && !isLatest && memory.draft !== null
      ? layout("box", said("screen.brief-counsel.next-kept"))
      : null,
    next === null ? null : section("screen.brief-counsel.next-title", next),
    packet === undefined
      ? null
      : layout(
          "links",
          link(
            screenAddress(AT.counsel, {
              subject:
                packet.action !== null
                  ? String(packet.action)
                  : packet.project === null
                    ? null
                    : String(packet.project),
            }),
            said("screen.brief-counsel.go-packets"),
          ),
        ),
  );
}

function path({ address, readings }: CounselView): readonly PathStep[] {
  const { is, id } = whichOf(address.subject);
  const project = projectHere({ address, readings });
  const name = valueOf(readings.own)?.find((one) => String(one.project) === project)?.name;
  const action = is === "action" ? valueOf(maybe(readings.action))?.action : undefined;
  const packet = packetOf({ readings })?.packet;
  const of =
    packet?.action == null ? undefined : valueOf(moreOf(maybe(readings.one))[`action:${packet.action}`])?.action;
  const one = action ?? of;
  return [
    ...(project == null || name === undefined
      ? []
      : [{ words: called(name), to: `/app/project/${encodeURIComponent(project)}` }]),
    ...(one === undefined || id === null
      ? []
      : [{ words: wordsOf(one.name), to: screenAddress(AT.action, { subject: String(one.action) }) }]),
  ];
}

export const briefCounsel: Screen<Reads, Memory> = {
  id: "brief-counsel",
  at: AT.counsel,
  frame: "working",
  title: "screen.brief-counsel.title",
  place: "projects",
  opens: ["counsel_packet"],
  path,
  memory: EMPTY,
  asks: (address, memory, _me, _beside, now) => asks(address, memory, now),
  draw: (view) => {
    const { readings, address, me } = view;
    const head = heading(
      "screen.brief-counsel.purpose",
      "screen.brief-counsel.title",
      said("screen.brief-counsel.never"),
    );
    const only = onlyReads(view);
    if (whichOf(address.subject).is === "packet") return together(head, onePacket(view, only));
    const action = valueOf(maybe(readings.action))?.action;
    const tier: Tier = action?.tier.governs ?? "undetermined";
    const project = projectHere(view);
    const may = project !== undefined && mayAct(me, readings.own, project);
    return together(head, about(view), only, may ? making(view, tier) : null, packetsHere(view));
  },
};
