// An invitation, or the team's join link, opened: the language, the handle and the password; and what a new member is
// told once, as they come in.

import type { HandleCheck } from "@civicsmith/kernel-authority";
import {
  act,
  type Ask,
  called,
  field,
  fold,
  form,
  heading,
  identifier,
  layout,
  link,
  look,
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
import { OPS } from "./ops.ts";
import {
  AT,
  alreadyIn,
  type Computer,
  codesShown,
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

type Reads = { readonly handle?: HandleCheck };
type Memory = {
  readonly computer: Computer | null;
  /** The handle that was asked about last. */
  readonly asked: string;
  /** The invitation the join link made. */
  readonly invitation: string | null;
  /** The handle somebody has joined under, though they could not be signed in. */
  readonly joined: string | null;
  readonly codes: readonly string[] | null;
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
  toSignIn,
);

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
          if (!joined) {
            const { handle, password } = args;
            await send(OPS.enroll, { invitation, handle, password });
            // Should signing in fail now, the invitation is spent: the same press then only signs in.
            remember({ joined: String(handle) });
          }
          return args;
        },
        label: "screen.join.join",
        tone: "primary",
        signs: signsOn,
        opens: JOIN,
      }),
      layout("note", said("screen.join.after")),
    ),
  );
}

/** What somebody is told as they come in, and their way back in. */
function welcome({ me, memory, remember }: Join): View {
  return together(
    paragraph(said({ key: "screen.join.welcome-as", values: { handle: me?.member ?? "" } })),
    section(
      "screen.entry.codes",
      memory.codes === null
        ? together(
            paragraph(said("screen.entry.codes-why")),
            act(OPS.issueRecoveryCodes, {
              args: () => ({}),
              label: "screen.entry.codes-show",
              tone: "primary",
              then: ({ written }) => remember({ codes: written.codes }),
            }),
          )
        : codesShown(memory.codes),
    ),
    // canon:mbss81 — Membership is not a security boundary
    section("screen.join.add-ons", paragraph(said("screen.add-ons.warning"))),
    layout("acts", link("/", said("screen.join.home"), { as: "button" })),
  );
}

// canon:cvq9k8 — Your invitation
export const join: Screen<Reads, Memory> = {
  id: "join",
  at: AT.join,
  frame: "setup",
  title: "screen.join.title",
  memory: { computer: null, asked: "", invitation: null, joined: null, codes: null },
  asks: (address, memory, me): { readonly handle?: Ask<HandleCheck> } => {
    const invitation = invitationIn(address, memory);
    return me !== null || invitation === null || memory.asked === "" || memory.joined !== null
      ? {}
      : { handle: look(OPS.checkHandle, { invitation, handle: memory.asked }) };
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
            invitation !== null
              ? choosing(view, invitation)
              : address.subject === TEAM_LINK
                ? byTeamLink(view)
                : noLink,
            // Read here, since the link has opened its page the one time.
            fold("how", "screen.tour.title", stepsInBrief),
          ),
    );
  },
};
