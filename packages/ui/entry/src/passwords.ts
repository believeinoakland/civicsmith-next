// Getting back in: with a recovery code, or by the one-time link an administrator made.

import {
  act,
  field,
  form,
  heading,
  layout,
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
  done,
  forgottenLoses,
  handleTyped,
  newPassword,
  newPasswordFields,
  toSignIn,
  wayTo,
} from "./parts.ts";

type Nothing = Record<never, never>;
type Memory = { readonly set: boolean };

const isSet = (screen: "screen.forgot" | "screen.new-password"): View =>
  together(done(said(`${screen}.set`), said(`${screen}.set-says`)), toSignIn);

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
      // canon:rj5yxh — Civicsmith sends no email
      heading("screen.forgot.purpose", "screen.forgot.title", said("screen.forgot.no-email")),
      me !== null
        ? together(alreadyIn(me, "screen.forgot.signed-in"), wayTo("account"))
        : memory.set
          ? isSet("screen.forgot")
          : together(
              section(
                "screen.forgot.by-code",
                form(
                  field({
                    name: "handle",
                    label: "screen.entry.handle",
                    help: "screen.entry.handle-help",
                    takes: "line",
                    autocomplete: "username",
                  }),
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
                    label: "screen.new-password.set-it",
                    tone: "primary",
                    then: () => remember({ set: true }),
                  }),
                ),
              ),
              section("screen.forgot.by-link", layout("note", said("screen.forgot.by-link-says"))),
              section("screen.forgot.nobody", layout("note", said("screen.forgot.nobody-says"))),
            ),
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
  draw: ({ address: { secret }, me, memory, remember }) => {
    const opened = me === null && !memory.set && secret !== null;
    return together(
      heading(
        "screen.new-password.purpose",
        "screen.new-password.title",
        opened ? said("screen.new-password.keeps") : null,
      ),
      me !== null
        ? alreadyIn(me, "screen.new-password.signed-in")
        : memory.set
          ? isSet("screen.new-password")
          : secret === null
            ? together(layout("note", said("screen.new-password.no-link")), toSignIn)
            : form(
                ...newPasswordFields(),
                forgottenLoses,
                layout("note", said("screen.new-password.loses-codes")),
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
    );
  },
};
