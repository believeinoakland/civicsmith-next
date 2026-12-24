// An invitation, or the team's join link, opened: the language, the handle and the password; and what a new member is
// told once, as they come in.

import { codeWord } from "@civicsmith/edge-words";
import type { HandleCheck, InvitationOffer } from "@civicsmith/kernel-authority";
import type { RecoveryCode } from "@civicsmith/kernel-credentials";
import type { CourtNotice, TeamLanguages } from "@civicsmith/kernel-instance";
import {
  type Ask,
  act,
  called,
  field,
  fold,
  form,
  heading,
  identifier,
  layout,
  link,
  list,
  look,
  moment,
  paragraph,
  type Reading,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type CodesLeft, recoveryCodes } from "./codes.ts";
import { deviceLanguages, languageName } from "./languages.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  alreadyIn,
  type Computer,
  computerField,
  handleTyped,
  newPassword,
  newPasswordFields,
  signsOn,
  toSignIn,
} from "./parts.ts";
import { stepsInBrief } from "./tour.ts";

/** What the address says after its first part where it is the team's join link, which makes an invitation. */
const TEAM_LINK = "team";
const JOIN = "/join";
/** The occasion on which a new member is told what a court can reach. */
const JOINING = "joining";

type Reads = {
  readonly offer?: InvitationOffer;
  readonly languages?: TeamLanguages;
  readonly handle?: HandleCheck;
  readonly left?: CodesLeft;
  readonly court?: CourtNotice;
};
type Memory = {
  readonly computer: Computer | null;
  readonly language: string | null;
  /** The handle that was asked about last. */
  readonly asked: string;
  /** The invitation the join link made. */
  readonly invitation: string | null;
  /** The handle somebody has joined under, though they could not be signed in. */
  readonly joined: string | null;
  readonly codes: readonly RecoveryCode[] | null;
};
type Join = ScreenView<Reads, Memory>;

const invitationIn = (address: Join["address"], memory: Memory): string | null =>
  memory.invitation ?? (address.subject === null ? address.secret : null);

/** Whether the handle typed can be had, as `check_handle` answers it, and never who has it. */
// canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
const handleSaid = ({ memory, readings }: Join): View | null =>
  readings.handle === undefined
    ? null
    : layout(
        "note",
        state(readings.handle as Reading<HandleCheck>, ({ handle, suggestions }) =>
          handle === "free"
            ? said({ key: "screen.join.handle-free", values: { handle: memory.asked } })
            : together(
                said({ key: "screen.join.handle-taken", values: { handle: memory.asked } }),
                ...suggestions.map((one) => together(called(" "), identifier(one))),
              ),
        ),
      );

function byTeamLink({ address, remember }: Join): View {
  const { secret } = address;
  if (secret === null) return noLink;
  return layout(
    "panel",
    form(
      paragraph(said("screen.join.by-link-says")),
      field({ name: "cover", label: "screen.join.cover", help: "screen.join.cover-help", takes: "line" }),
      act(OPS.inviteThroughJoinLink, {
        args: ({ typed }) =>
          typed("cover").trim() === ""
            ? { missing: "screen.join.cover-needed" }
            : { link: secret, cover: typed("cover").trim() },
        label: "screen.join.go-on",
        tone: "primary",
        then: ({ written }) => remember({ invitation: written.secret }),
      }),
    ),
  );
}

// canon:f726xp — A used or leaked invitation link reveals nothing
const noLink: View = together(
  paragraph(said("screen.join.no-link")),
  layout("note", said("screen.join.member-already")),
  toSignIn(),
);

/** What a live invitation offers, before it is used; one that is not live is told by its refusal, and nothing else. Beside
 *  either stands the way in for somebody who joined by it already, whatever came of the link. */
const invited = (view: Join, invitation: string): View =>
  together(
    view.memory.joined === null ? offered(view, invitation) : choosing(view, invitation),
    layout("note", said("screen.join.member-already")),
    toSignIn("button"),
  );
const offered = (view: Join, invitation: string): View =>
  state(view.readings.offer as Reading<InvitationOffer>, ({ administrator, capabilities, expiresAt }) =>
    together(
      paragraph(said(administrator ? "screen.join.offers-administrator" : "screen.join.offers")),
      administrator || capabilities.length === 0
        ? null
        : together(
            paragraph(said("screen.join.may-also")),
            list(capabilities.map((one) => said(codeWord("authority", one)))),
          ),
      layout("note", said("screen.join.until"), called(" "), moment(expiresAt)),
      choosing(view, invitation),
    ),
  );

/** The language that stands to begin with is the device's own; those the team names are offered with it. */
// canon:m3fwrt — The invitee opens the invitation and first chooses their language
// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
const languageOf = ({ memory }: Join): string => memory.language ?? deviceLanguages()[0] ?? "en";
function languages(view: Join): View {
  const { readings, remember, choose } = view;
  const named = readings.languages?.is === "read" ? (readings.languages.value?.languages ?? []) : [];
  const all = [...new Set([languageOf(view), ...deviceLanguages(), ...named, "en"])];
  return field({
    name: "language",
    label: "screen.join.language",
    help: "screen.join.language-help",
    takes: { one: all.map((value) => ({ value, words: languageName(value) })) },
    atOnce: {
      stands: languageOf(view),
      choose: (language) => {
        remember({ language });
        choose({ language });
      },
    },
  });
}

function choosing(view: Join, invitation: string): View {
  const { memory, remember, device } = view;
  const computer = memory.computer ?? (device.own ? "own" : null);
  const joined = memory.joined !== null;
  return layout(
    "panel",
    form(
      joined
        ? paragraph(said({ key: "screen.join.joined-not-in", values: { handle: memory.joined ?? "" } }))
        : together(
            languages(view),
            // canon:a6c3f3 — A member chooses a handle, unique across the copy
            // canon:b8ek7r — A member's handle is fixed at joining and never reused, for the time being
            paragraph(said("screen.join.handle-fixed")),
            field({
              name: "handle",
              label: "screen.entry.handle",
              help: "screen.join.handle-help",
              takes: "line",
              autocomplete: "username",
              paused: (typed) => remember({ asked: handleTyped(typed) }),
            }),
            handleSaid(view),
            fold("handles", "screen.join.which-handle", paragraph(said("screen.join.which-handle-says"))),
          ),
      ...newPasswordFields(),
      computerField(computer, (chosen) => remember({ computer: chosen })),
      act(OPS.signIn, {
        args: ({ typed }) => {
          const handle = memory.joined ?? handleTyped(typed("handle"));
          if (handle === "") return { missing: "screen.join.handle-needed" };
          const password = newPassword(typed);
          if (typeof password !== "string") return password;
          return computer === null ? { missing: "screen.entry.device-needed" } : { handle, password, computer };
        },
        first: async (args, _, send) => {
          view.choose({ language: languageOf(view) });
          if (!joined) {
            const { handle, password } = args;
            await send(OPS.enroll, { invitation, handle, password });
            // Should signing in fail now, the invitation is spent: the same press then only signs in.
            remember({ joined: String(handle) });
          }
          return args;
        },
        // Joining takes no language, so it is kept as the member's own once they are in.
        next: async (_, __, send) => void (await send(OPS.setOwnSettings, { language: languageOf(view) })),
        label: "screen.join.join",
        tone: "primary",
        signs: signsOn,
        opens: JOIN,
      }),
      layout("note", said("screen.join.after")),
    ),
  );
}

/** That a court can reach what is not public, told once as somebody joins where the team chose so. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
function court({ readings }: Join): View | null {
  const notice = readings.court?.is === "read" ? (readings.court.value ?? null) : null;
  if (notice?.tell !== true || notice.told.some(({ occasion }) => occasion === JOINING)) return null;
  return section(
    "screen.join.court",
    together(paragraph(said("screen.setup.court-says")), act(OPS.toldOfCourt, { args: () => ({ occasion: JOINING }) })),
  );
}

/** What somebody is told as they come in, and their way back in. */
function welcome(view: Join): View {
  const { me, memory, readings, remember } = view;
  return together(
    paragraph(said({ key: "screen.join.welcome-as", values: { handle: me?.member ?? "" } })),
    recoveryCodes(readings.left as Reading<CodesLeft> | undefined, memory.codes, (codes) => remember({ codes })),
    // canon:mbss81 — Membership is not a security boundary
    section("screen.join.add-ons", paragraph(said("screen.add-ons.warning"))),
    court(view),
    layout("acts", link("/", said("screen.join.home"), { as: "button" })),
  );
}

// canon:cvq9k8 — Your invitation
export const join: Screen<Reads, Memory> = {
  id: "join",
  at: AT.join,
  frame: "setup",
  title: "screen.join.title",
  memory: { computer: null, language: null, asked: "", invitation: null, joined: null, codes: null },
  asks: (address, memory, me): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
    if (me !== null)
      return address.secret === null ? { left: look(OPS.recoveryCodesLeft, {}), court: look(OPS.courtNotice, {}) } : {};
    const invitation = invitationIn(address, memory);
    if (invitation === null || memory.joined !== null) return {};
    return {
      offer: look(OPS.readInvitation, { invitation }),
      languages: look(OPS.teamLanguages, {}),
      ...(memory.asked !== "" && { handle: look(OPS.checkHandle, { invitation, handle: memory.asked }) }),
    };
  },
  draw: (view) => {
    const { address, me, memory } = view;
    const invitation = invitationIn(address, memory);
    if (me !== null && address.secret === null)
      return together(heading("screen.join.welcome-purpose", "screen.join.welcome"), welcome(view));
    return together(
      heading("screen.join.purpose", "screen.join.title"),
      me !== null
        ? alreadyIn(me, "screen.join.signed-in")
        : together(
            invitation !== null ? invited(view, invitation) : address.subject === TEAM_LINK ? byTeamLink(view) : noLink,
            // Read here, since the link has opened its page the one time.
            fold("how", "screen.tour.title", stepsInBrief),
          ),
    );
  },
};
