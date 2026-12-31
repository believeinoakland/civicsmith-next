// The words of `slice/docket-documents`'s codes. What keeps a document from going out is worded with the rest of what
// keeps a filing back, in `slice-docket.ts`.

import type * as DocketDocuments from "@civicsmith/slice-docket-documents";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What is told beside a filing of the look that it waits for. */
export const docketLookTold = vocabulary<Codes<DocketDocuments.LookTold>>()({
  said_before:
    "Somebody has said what is in this file. That isn't enough now: it wasn't about just the files shown here, or your team has declared another standard since. Open them and say it again.",
  each_alone:
    "Open each of the files shown beside this one, and say what is in each. Nothing more has to be said of this one.",
  one_not_yours:
    "One more file that is public here has to be opened too, and you can't see it in the record. A member who can has to say this.",
  one_nobodys:
    "The same sender has one more file in public here that nobody can open now. Open this one and any others shown, and say what is in them.",
});

/** What a document that the team itself adds to a docket prints. A file cut from a redacted archive, in which nothing is
 *  left to cover, is one with none, and not one with parts covered. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const docketHomeDetailsPrinted = vocabulary<Codes<At<DocketDocuments.HomeDetailsPrinted, "is">>>()({
  none: "Nobody's home address or personal phone number stands in it (an office's is fine), and it is no list of private persons by race, sex, age or the like. Choose this too for a file taken from a redacted archive, if none is left in it.",
  covered:
    "It is itself a redacted copy, or a photo with areas marked, and every person's home address and phone number in it is covered.",
  to_cover: "A person's home address or phone number in it still has to be covered.",
  private_list: "It lists private persons with their race, sex, age or the like, so it can't be published.",
  public: "Anybody can get it. A person's home address or phone number in it has to be covered all the same.",
});

/** What stands of anyone's home in a document that anybody can get, as a member says: asked beside where, and in no way
 *  whether it is a list of private persons, which then goes. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const docketHomeDetailsPublic = vocabulary<Codes<At<DocketDocuments.HomeDetailsPrinted, "home">>>()({
  none: "No person's home address or phone number stands in it (an office's is fine).",
  covered: "It is a redacted copy, or a photo with the address or number marked, and each of these is covered in it.",
  to_cover: "A person's home address or phone number in it still has to be covered.",
});
