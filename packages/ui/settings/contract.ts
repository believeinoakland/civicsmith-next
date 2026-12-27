// The contract of `ui/settings`: the screens by which a member sets what is theirs, and an administrator what is the
// team's. Each is given to the shell as it is (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None
// keeps anything once its member has left it, but for a signing key that the member chose to keep in their browser,
// which `ui/signing` keeps.
//
// Another package leads to a screen here by its address as it stands below, or by `thing` of `ui/shell`, with a kind the
// screen says it opens.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { account as accountImpl } from "./src/account.ts";
import { bias as biasImpl } from "./src/bias.ts";
import { identity as identityImpl } from "./src/identity.ts";
import { members as membersImpl } from "./src/members.ts";
import { notes as notesImpl } from "./src/notes.ts";
import { places as placesImpl } from "./src/places.ts";
import { recoveryCodes as recoveryCodesImpl } from "./src/recovery.ts";
import { security as securityImpl } from "./src/security.ts";
import { settings as settingsImpl } from "./src/settings.ts";
import { team as teamImpl } from "./src/team.ts";
import { ties as tiesImpl } from "./src/ties.ts";
import { translations as translationsImpl } from "./src/translations.ts";
import { updates as updatesImpl } from "./src/updates.ts";

// ---- a member's own ----

/** Every setting in one list, at `/app/settings`, where the rail's entry leads: the member's own; for an administrator
 *  the team's; and what every member may look into. Where no AI account pays for their work, it says beside the way to
 *  Your AI that the assistant is not connected. */
// canon:nsavhn — Settings
export const settings: AnyScreen = defineScreen(settingsImpl);

/** A member's own account, at `/app/account`, where their menu leads: how they like the interface, their handle, their
 *  cover, their expertise, where they are signed in, their password, and their signing keys, which are made and kept
 *  here by `ui/signing`. The advice on a key held by a device is given here, once. */
// canon:5eypw9 — Your account
export const account: AnyScreen = defineScreen(accountImpl);

/** A member's own recovery codes, at `/app/recovery-codes`: how many are left, and a new set, shown the one time it is
 *  made. */
// canon:btggfk — Recovery codes
export const recoveryCodes: AnyScreen = defineScreen(recoveryCodesImpl);

/** A member's own declared ties, at `/app/ties`: each, adding one, taking one back, where one meets a project's work, and
 *  telling that project of it. */
// canon:656s3h — Your ties
export const ties: AnyScreen = defineScreen(tiesImpl);

/** A member's private notes, at `/app/notes`: writing, changing and deleting them, and making an observation, a hunch or a
 *  question from one. */
// canon:zrk13m — Your notes
export const notes: AnyScreen = defineScreen(notesImpl);

// ---- the team's ----

/** Who the team is, at `/app/team-identity`: its kinds, its focus and why it exists, who may see that, and what its
 *  public page says of it. An administrator changes it; any other member reads it. */
// canon:testvy — Who your team is
export const identity: AnyScreen = defineScreen(identityImpl);

/** The members, at `/app/members`: who they are, invitations and links, what each may do, who administers, their keys and
 *  their expertise. One who doesn't administer looks a member up by their handle. Opens the kind `member`, at
 *  `/app/members/<handle>`. */
// canon:3k91tn — Members
export const members: AnyScreen = defineScreen(membersImpl);

/** The team's own settings, at `/app/team`, where the team's name in the frame leads: its name, logo and domain, its
 *  languages, zone and default bar, what it has at stake, who holds its hosting, and the copies taken of its record, a
 *  complete one of which an administrator signs for and may withdraw there. An administrator changes them; any other
 *  member reads them, but for the last two. Every member chooses the passphrase of their own part of a complete copy
 *  there, and opens it where one was put back. Opens the kind `team_copy`, at `/app/team/<copy>`. */
// canon:2qtvrv — Your team
export const team: AnyScreen = defineScreen(teamImpl);

/** The places whose rules the team follows, and the offices it deals with, at `/app/places`. */
// canon:8a58kc — Places and offices
export const places: AnyScreen = defineScreen(placesImpl);

/** How hard the team is being tried, and its security tools, at `/app/security`. */
// canon:pe24m0 — Security
export const security: AnyScreen = defineScreen(securityImpl);

/** What is installed of the team's Civicsmith, at `/app/updates`. */
// canon:x9nkj5 — Updates
export const updates: AnyScreen = defineScreen(updatesImpl);

/** The words of the interface and the languages they are read in, at `/app/translations`. */
// canon:r7njab — Translations
export const translations: AnyScreen = defineScreen(translationsImpl);

/** The bias the team, or a project (`/app/bias/<project>`), declares and reads evidence through. */
// canon:4710mj — Declared bias
export const bias: AnyScreen = defineScreen(biasImpl);
