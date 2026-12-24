// Getting back in: with a recovery code, or by the one-time link an administrator made.

import {
  act,
  field,
  form,
  heading,
  layout,
  paragraph,
  type Screen,
  said,
  section,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  AT,
  alreadyIn,
  forgottenLoses,
  handleTyped,
  newPassword,
  newPasswordFields,
  toFront,
  toSignIn,
} from "./parts.ts";

type Nothing = Record<never, never>;
type Memory = { readonly set: boolean };

const isSet = (says: "screen.forgot.set" | "screen.new-password.set"): View =>
  layout("panel", paragraph(said(says)), toSignIn());

// canon:4bdaaa — Forgot your password
export const forgot: Screen<Nothing, Memory> = {
  id: "forgot",
  at: AT.forgot,
  frame: "public",
  title: "screen.forgot.title",
  memory: { set: false },
  asks: () => ({}),
  draw: ({ me, memory, remember }) =>
    together(
      heading("screen.forgot.purpose", "screen.forgot.title"),
      // canon:rj5yxh — Civicsmith sends no email
      paragraph(said("screen.forgot.no-email")),
      me !== null
        ? alreadyIn(me, "screen.forgot.signed-in")
        : memory.set
          ? isSet("screen.forgot.set")
          : layout(
              "beside",
              layout(
                "panel",
                section(
                  "screen.forgot.by-code",
                  form(
                    field({ name: "handle", label: "screen.entry.handle", takes: "line", autocomplete: "username" }),
                    field({
                      name: "code",
                      label: "screen.forgot.code",
                      help: "screen.forgot.code-help",
                      takes: "line",
                      autocomplete: "one-time-code",
                    }),
                    ...newPasswordFields(),
                    forgottenLoses,
                    act(OPS.recover, {
                      args: ({ typed }) => {
                        const [handle, code] = [handleTyped(typed("handle")), typed("code").trim()];
                        if (handle === "" || code === "") return { missing: "screen.forgot.both-needed" };
                        const password = newPassword(typed);
                        return typeof password === "string" ? { handle, code, password } : password;
                      },
                      tone: "primary",
                      then: () => remember({ set: true }),
                    }),
                  ),
                ),
              ),
              layout(
                "stack",
                section("screen.forgot.by-link", paragraph(said("screen.forgot.by-link-says"))),
                section("screen.forgot.nobody", paragraph(said("screen.forgot.nobody-says"))),
              ),
            ),
      paragraph(toFront),
    ),
};

// canon:91cyry — Choose a new password
export const chooseNewPassword: Screen<Nothing, Memory> = {
  id: "new-password",
  at: AT.newPassword,
  frame: "public",
  title: "screen.new-password.title",
  memory: { set: false },
  asks: () => ({}),
  draw: ({ address: { secret }, me, memory, remember }) =>
    together(
      heading("screen.new-password.purpose", "screen.new-password.title"),
      me !== null
        ? alreadyIn(me, "screen.new-password.signed-in")
        : memory.set
          ? isSet("screen.new-password.set")
          : secret === null
            ? paragraph(said("screen.new-password.no-link"))
            : layout(
                "panel",
                form(
                  paragraph(said("screen.new-password.keeps")),
                  ...newPasswordFields(),
                  forgottenLoses,
                  act(OPS.resetPassword, {
                    args: ({ typed }) => {
                      const password = newPassword(typed);
                      return typeof password === "string" ? { link: secret, password } : password;
                    },
                    label: "screen.new-password.set-it",
                    tone: "primary",
                    then: () => remember({ set: true }),
                  }),
                ),
              ),
      paragraph(toFront),
    ),
};
