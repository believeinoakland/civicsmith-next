// The members' way in, wherever a page offers it.

import { act, field, form, layout, link, said, screenAddress, type View } from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { AT, type Computer, computerField, deviceHere, handleTyped, signsOn } from "./parts.ts";

/** Whose device it is, as chosen on this visit; whether whoever signed in here last said it is their own; what a choice
 *  does; and where the member goes once signed in, where that is not where they were going or their home. */
type SignIn = {
  readonly computer: Computer | null;
  readonly own: boolean;
  readonly choose: (computer: Computer) => void;
  readonly opens?: string;
};

// canon:cagrsg — Your team's page
export function signInForm({ computer: chosen, own, choose, opens }: SignIn): View {
  const computer = chosen ?? (own ? "own" : null);
  return form(
    field({
      name: "handle",
      label: "screen.entry.handle",
      help: "screen.entry.handle-help",
      takes: "line",
      autocomplete: "username",
    }),
    field({ name: "password", label: "screen.entry.password", takes: "password", autocomplete: "current-password" }),
    computerField(computer, choose),
    layout(
      "acts",
      act(OPS.signIn, {
        args: ({ typed }) => {
          const handle = handleTyped(typed("handle"));
          if (handle === "" || typed("password") === "") return { missing: "screen.front.both-needed" };
          if (computer === null) return { missing: "screen.entry.device-needed" };
          return { handle, password: typed("password"), computer, device: deviceHere() };
        },
        signs: signsOn,
        tone: "primary",
        ...(opens !== undefined && { opens }),
      }),
      link(screenAddress(AT.forgot), said("screen.front.forgot")),
    ),
  );
}
