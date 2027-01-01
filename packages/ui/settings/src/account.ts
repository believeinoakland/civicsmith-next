// A member's own account: how they like the interface, what they are known by, where they are signed in, their password
// and their signing keys.

import { codeWord } from "@civicsmith/edge-words";
import type { ExpertiseLabel } from "@civicsmith/kernel-authority";
import {
  type Ask,
  act,
  called,
  field,
  fold,
  form,
  type Given,
  heading,
  layout,
  look,
  type Missing,
  moment,
  paragraph,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  strong,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { keptHere, NO_KEYS, type SigningKeys, signingKeys } from "./keys.ts";
import { languageChoices } from "./languages.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, done, line, space, toNotes, waysTo } from "./parts.ts";

type Reads = {
  readonly own: Answer<"ownFacts">;
  /** Read once it is known who they are. */
  readonly membership?: Answer<"membership">;
  readonly languages: Answer<"teamLanguages">;
  readonly signIns: Answer<"signIns">;
  readonly keys: Answer<"keyRoster">;
};
type Memory = SigningKeys & {
  /** Whether the password was changed on this visit, and how many times an expertise was declared, by which the field for
   *  the next begins blank. */
  readonly changed: boolean;
  readonly declared: number;
};
export type Account = ScreenView<Reads, Memory>;

// ---- how they like it ----

// canon:va8h7j — Member screens follow the device's light or dark setting, with a choice in settings; the public case follows the reader's
// canon:75ds8y — On a longer pause, guidance waits a second and a half instead of hiding
// canon:4v1g1z — Sounds are each member's own choice and are off to start
const liked = ({ liking, choose, readings: { languages } }: Account): View =>
  section(
    "screen.account.liking",
    layout(
      "stack",
      field({
        name: "language",
        label: "screen.account.language",
        help: "screen.account.language-help",
        takes: {
          one: languageChoices(languages.is === "read" ? languages.value.languages : [], liking.language),
        },
        choices: "menu",
        atOnce: { stands: liking.language, choose: (language) => choose({ language }) },
      }),
      field({
        name: "theme",
        label: "screen.shell.theme",
        takes: {
          one: [
            { value: "device", words: said("screen.shell.theme-device") },
            { value: "light", words: said("screen.shell.theme-light") },
            { value: "dark", words: said("screen.shell.theme-dark") },
          ],
        },
        choices: "menu",
        atOnce: {
          stands: liking.theme,
          choose: (theme) => choose({ theme: theme === "light" || theme === "dark" ? theme : "device" }),
        },
      }),
      field({
        name: "pace",
        label: "screen.account.pace",
        help: ["screen.account.pace-promptly", "screen.account.pace-longer", "screen.account.pace-hides-nothing"],
        takes: {
          one: [
            { value: "promptly", words: said("screen.shell.pace-promptly") },
            { value: "longer", words: said("screen.shell.pace-longer") },
          ],
        },
        choices: "menu",
        atOnce: {
          stands: liking.pace,
          choose: (pace) => choose({ pace: pace === "longer" ? "longer" : "promptly" }),
        },
      }),
      field({
        name: "sounds",
        label: "screen.account.sounds",
        help: "screen.account.sounds-help",
        takes: {
          one: [
            { value: "off", words: said("screen.account.sounds-off") },
            { value: "on", words: said("screen.account.sounds-on") },
          ],
        },
        choices: "menu",
        atOnce: { stands: liking.sounds ? "on" : "off", choose: (sounds) => choose({ sounds: sounds === "on" }) },
      }),
      layout("small", said("screen.account.liking-at-once")),
    ),
  );

// ---- what they are known by ----

type Facts = Reads["own"];

/** A member is always shown their own cover, so whether it is published beside their handle is read apart from it. */
// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
const pairing = ({ readings: { membership } }: Account, { member, cover }: Facts): View =>
  section(
    "screen.account.cover",
    form(
      paragraph(
        cover === null
          ? said("screen.account.cover-none")
          : said({ key: "screen.account.cover-is", values: { cover, member } }),
      ),
      state((membership ?? { is: "waiting" }) as Reading<Answer<"membership">>, ({ pairingPublished }) =>
        paragraph(said(pairingPublished ? "screen.account.pairing-together" : "screen.account.pairing-apart")),
      ),
      field({
        name: "pairing",
        label: "screen.account.pairing",
        takes: {
          one: [
            { value: "apart", words: said("screen.account.pairing-private") },
            { value: "together", words: said("screen.account.pairing-publish") },
          ],
        },
        choices: "plain",
      }),
      act(OPS.setPairingPublished, {
        label: "screen.account.pairing-save",
        args: ({ chosen }) => {
          const choice = chosen("pairing");
          return choice === null
            ? { missing: "screen.account.pairing-needed" }
            : { member, published: choice === "together" };
        },
      }),
      layout("note", said("screen.account.pairing-note")),
      // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
      cover === null ? null : layout("note", said("screen.account.cover-teammates")),
      layout("note", said("screen.account.cover-hosting")),
    ),
  );

// canon:87rkyy — Expertise is declared by the member and confirmed by an administrator
// canon:m4mjfe — Withdrawing a confirmation adds an entry; the original stays readable
const expertiseRow = ({ label, confirmations }: Facts["expertise"][number]): View =>
  row({
    key: label,
    mark: withIcon("subject"),
    words: written(label),
    beneath:
      confirmations.length === 0
        ? said("screen.account.expertise-unconfirmed")
        : confirmations.map(({ by, at, withdrawnBy, withdrawnAt }) =>
            line(
              together(said({ key: "screen.account.expertise-confirmed", values: { member: by } }), space, moment(at)),
              withdrawnBy === null || withdrawnAt === null
                ? null
                : together(
                    said({ key: "screen.account.expertise-withdrawn", values: { member: withdrawnBy } }),
                    space,
                    moment(withdrawnAt),
                  ),
            ),
          ),
  });

const whatYouKnow = ({ memory, remember }: Account, { expertise }: Facts): View => {
  const name = `expertise-${memory.declared}`;
  return section(
    "screen.account.expertise",
    form(
      expertise.length === 0 ? null : layout("sheet", ...expertise.map(expertiseRow)),
      field({
        name,
        label: "screen.account.expertise-add",
        help: ["screen.account.expertise-help", "screen.account.expertise-one"],
        takes: "line",
        ownWords: true,
      }),
      act(OPS.declareExpertise, {
        args: ({ typed }) => {
          const label = typed(name).trim();
          return label === "" ? { missing: "screen.account.expertise-needed" } : { label: label as ExpertiseLabel };
        },
        then: () => remember({ declared: memory.declared + 1 }),
      }),
    ),
  );
};

// ---- where they are signed in ----

// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
const signedIn = ({ readings }: Account): View =>
  section(
    "screen.account.sign-ins",
    together(
      state(readings.signIns, (all) =>
        layout(
          "sheet",
          ...all.map(({ session, computer, device, since, used, here }) =>
            row({
              key: session,
              mark: withIcon("subject"),
              words: [
                device === null ? null : [said(codeWord("credentials", device)), called(" · ")],
                said(codeWord("credentials", computer)),
                here ? [space, tag("screen.account.here", { as: "good" })] : null,
              ],
              beneath: line(
                together(said("screen.account.since"), space, moment(since)),
                together(said("screen.account.used"), space, moment(used)),
              ),
              end: here ? null : act(OPS.endSignIn, { args: () => ({ session }) }),
            }),
          ),
        ),
      ),
      layout(
        "acts",
        act(OPS.signOut, { label: "screen.account.sign-out-here", args: () => ({}), ends: true }),
        act(OPS.signOutEverywhere, { args: () => ({}), ends: true }),
      ),
      layout("note", said("screen.account.everywhere-says")),
    ),
  );

/** The least length of a password (`kernel/credentials` refuses a shorter one). */
// canon:xg0af9 — A password has at least 12 characters
const PASSWORD_LEAST = 12;

function newPassword({
  typed,
  password: current,
}: Given): { readonly current: string; readonly password: string } | Missing {
  const password = typed("new-password");
  if ([...password].length < PASSWORD_LEAST) return { missing: "screen.entry.password-short" };
  return password === typed("new-again") ? { current, password } : { missing: "screen.entry.passwords-differ" };
}

/** The password they have now is asked for by the shell as the act opens. */
const changingPassword = ({ memory, remember }: Account): View =>
  section(
    "screen.account.password",
    together(
      memory.changed ? done("screen.account.password-changed", said("screen.account.password-ends")) : null,
      fold(
        "password",
        "screen.account.password-change",
        form(
          layout("note", said("screen.account.password-ends")),
          field({
            name: "new-password",
            label: "screen.entry.new-password",
            help: "screen.entry.password-help",
            takes: "password",
            autocomplete: "new-password",
          }),
          field({
            name: "new-again",
            label: "screen.entry.again",
            help: "screen.entry.again-help",
            takes: "password",
            autocomplete: "new-password",
          }),
          act(OPS.changePassword, {
            password: true,
            args: newPassword,
            then: () => remember({ changed: true }),
          }),
        ),
      ),
    ),
  );

// canon:5eypw9 — Your account
export const account: Screen<Reads, Memory> = {
  id: "account",
  at: AT.account,
  frame: "working",
  title: "screen.account.title",
  place: "settings",
  landmark: "account",
  memory: { ...NO_KEYS, changed: false, declared: 0 },
  asks: (_address, _memory, me): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
    own: look(OPS.ownFacts, {}),
    ...(me !== null && { membership: look(OPS.membership, { member: me.member }) }),
    languages: look(OPS.teamLanguages, {}),
    signIns: look(OPS.signIns, {}),
    keys: look(OPS.keyRoster, { member: me?.member ?? null }),
  }),
  begins: ({ window, me, remember }) => {
    if (me !== null) remember({ kept: keptHere(window, me.member) });
    return () => {};
  },
  draw: (view) =>
    together(
      heading(
        "screen.account.purpose",
        "screen.account.title",
        view.me === null
          ? null
          : line(
              called(view.me.member),
              said(view.me.administrator ? "screen.account.administrator" : "screen.account.member"),
            ),
      ),
      liked(view),
      view.me === null
        ? null
        : section(
            "screen.account.handle",
            together(paragraph(strong(called(view.me.member))), layout("note", said("screen.account.handle-fixed"))),
          ),
      state(view.readings.own, (own) => together(pairing(view, own), whatYouKnow(view, own))),
      signedIn(view),
      changingPassword(view),
      signingKeys(view),
      section(
        "screen.account.elsewhere",
        waysTo(
          ["ties", "screen.ties.title", "group"],
          ["yourAi", "screen.your-ai.title", "machine"],
          ...toNotes(view.offers),
          ["recoveryCodes", "screen.recovery.title", "signed"],
        ),
      ),
    ),
};
