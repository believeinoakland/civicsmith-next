// The words this package writes into a case itself, where the format has a field in words and the record holds a code or
// a fact. They are inside what an owner signs, like the format's own fixed words, so they are plain, in English, and
// say only what the record holds. Pure.
import type { Receipt } from "@civicsmith/kernel-provenance";
import type { Gap, PublisherShown } from "@civicsmith/slice-import";
import type { BindingBasis, BindingUndetermined } from "@civicsmith/substrate-norms";

type Rests = Exclude<Gap["is"], never>;

const BINDS: Readonly<Record<string, string>> = {
  issued: "the body itself issued it",
  adoption: "the body adopted it",
  incorporatedBy: "a law or rule that binds the body takes it in",
  imposition: "a law puts it on the body",
  benchmark: "a member of the team stated that it is a benchmark for the body",
  kindDefault: "nothing in the record puts it in force for the body",
};
const UNTOLD: Readonly<Record<BindingUndetermined, string>> = {
  not_recorded: "the record does not say whether it binds the body",
  date_undetermined: "a date that would settle it is undetermined",
  adoption_undetermined: "when the body adopted it is undetermined",
  in_force_undetermined: "whether it was in force on that date can't be told",
};
/** What an answer of binding rests on, in words. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
export function because(rests: readonly BindingBasis[], why: BindingUndetermined | null): string {
  const named = [...new Set(rests.flatMap((one) => Object.keys(one).map((key) => BINDS[key] ?? key)))];
  const all = why === null ? named : [UNTOLD[why], ...named];
  const said = all.length === 0 ? UNTOLD.not_recorded : all.join("; ");
  return `${said.charAt(0).toUpperCase()}${said.slice(1)}.`;
}

/** What each way a document came did, as its custody says it. */
// canon:b89akp — The fence sits on the provenance chain, and every hop names who
export const CAME: Readonly<Record<Receipt["route"], string>> = {
  direct: "Served the document to the team's copy of Civicsmith",
  archive: "Served its archived copy to the team's copy of Civicsmith",
  upload: "Gave the document to the team",
  doorbell: "Sent the document to the team",
  own_browser: "Served the document to a member's own browser",
  unpacked: "Held the archive this file was cut from",
  with_page: "Served this with the page it stands on",
  redacted: "Made this redacted copy",
  in_person: "Made or obtained this record in person",
  imported: "Published this file in a case of its own",
  register_part: "Served the register these rows were kept from",
};
export const RECEIVED = "Received the document and put it into the team's record";
export const FETCHED = "Fetched the document and put it into the team's record";
export const OBSERVED = "Wrote down what they saw, heard or did";

/** One thing another team's finding lacks or that its check does not show, where nobody of this team has worded it. */
export const lacksWord = ({ code }: Rests): string => `Not checked: ${code.replaceAll("_", " ")}.`;
/** Whether an edition is shown to be its publisher's. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
export const isShown = (shown: PublisherShown): boolean => shown === "shown" || shown === "key_revoked";

export const WORKBOOK_QUESTION = "What a member's workbook computes";
export const HOW_TO_READ = "It is read where its publisher offers it, as it is cited here.";
/** Why an unnamed source's name is not given. It is the one reason, whether or not the team knows who they are. */
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export const WITHHELD = "Nothing lets the team name this source: neither their consent nor a public record of it.";
export const NOT_DETERMINED = "The record does not say who issued or wrote it.";
