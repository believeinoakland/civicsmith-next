// The words of the acts that somebody outside the team can take, whose browser is sent these and not the rest
// (`../../outside.ts`), by the op's name: what each is called, and what it does.
//
// canon:mmg9wy — Fixed term

import type { ActPair } from "../../bind.ts";

// None of them is signed, final, irreversible or outward: one that is goes with `WARNED_ACTS`.
export const OUTSIDE_ACTS = {
  answer_as_source: ["Send my answer", "The team is told whether you agree."],
  claim: ["Set up this team", "You become the founder, the first administrator."],
  knock: ["Send", "What you write or attach goes to this team's inbox, where its members can read it."],
  enroll: ["Join the team", "You become a member under the handle you choose."],
  invite_through_join_link: ["Join by this link", "A link is made for you, which lets you join once."],
  recover: ["Set a new password", "The code you give is used up, and you are signed out everywhere else."],
  reset_password: ["Set my password", "This link is used up, and you are signed out everywhere else."],
  sign_in: ["Sign in", "You will be signed in on this device."],
  sign_out: ["Sign out", "You are signed out on this device."],
  told_of_court: ["I have read this", "You are not told this again here."],
  send_review_reading: [
    "Send",
    "The project's members can read it, and it may be published with the case under the name on your invitation.",
  ],
  send_to_docket: [
    "Send your response",
    "It goes to this team's inbox, where its members read it. It is on the docket only once the team lists it.",
  ],
} satisfies Readonly<Record<string, ActPair>>;
