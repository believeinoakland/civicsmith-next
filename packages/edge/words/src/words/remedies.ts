// What to do next where an act was refused, by its op's name: its own sentence, in place of the one its condition has in
// `refusals.ts`, wherever that one doesn't fit what the member was doing.
//
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead

import type { REFUSALS } from "./refusals.ts";

export const REMEDIES = {
  attest_text: {
    document_not_in_use: "Compare it once the document has been released.",
    content_stale: "Open the document as it now reads, and vouch for the passage there.",
  },
  begin_upload: { files_unavailable: "Keep your file, and send it again in a few minutes." },
  cite_leg: { document_not_in_use: "Cite it once it has been released, or cite another copy." },
  conclude_question: { question_aside: "Reopen the question, then conclude it." },
  divide_question: { question_aside: "Reopen the question, then divide it." },
  enroll: { handle_taken: "Choose another handle. Your invitation still works." },
  expunge_document: {
    hold_in_place: "Limit the document to fewer projects meanwhile, or wait until the hold is released.",
  },
  join_project: { not_a_participant: "Ask to join it; one of its owners answers." },
  knock: { files_unavailable: "Keep what you wanted to send, and try again in a few minutes." },
  request_to_join: { already_participant: "Open the project from your list; if you were invited, join it there." },
  sign_in: { sign_in_paused: "Wait a while, then try again." },
  take_up_question: { opens_to_team: "Take it up for the whole team, if that is what you want, or leave it." },
  transcribe_pages: { document_not_in_use: "Have it typed out once the document has been released." },
  translate_content: { document_not_in_use: "Read the original once the document has been released." },
  write_case_draft: { draft_published: "Start a new draft from the case. It becomes the next edition." },
} satisfies Readonly<Record<string, Readonly<Partial<Record<keyof typeof REFUSALS, string>>>>>;
