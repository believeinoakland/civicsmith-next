// What each part of the assistant may use, and what each kind of run is: three tables, by which everything is answered.

import type { AiPart } from "@civicsmith/found-ai-gate";
import type { ASKED_PARTS as AskedParts, PART_USES as PartUses, RunKind, RunOpenedBy } from "../contract.ts";

/** Every row but those of typing out a page and of the interview has `read`: neither is given a tool. A use stands with
 *  the parts whose own test tries the like, or for which the canon has the assistant propose such things. */
export const PART_USES: typeof PartUses = {
  // What a member asks for in their own words may be a thing to make. What is raised unasked is not among these.
  // canon:zjwnw1 — A request to the assistant is to find, to create or to act, each with its own ceremony
  // canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
  // canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  // canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
  // canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
  ask: ["read", "web", "capture", "propose_step", "propose_standing", "propose_guide", "propose_calculation"],
  // Its words are its result, for a field or beside a document, and go nowhere else.
  draft: ["read"],
  transcribe: [],
  // Checks and plans. It has no use by which a letter could go out, and none that fetches.
  // canon:bg71yn — Four roles name what the machine does when it looks: find, pursue, extract, check
  // canon:px4gjz — In a planning run the assistant drafts no letter
  // canon:0gw5ah — A plan of where to look is a proposal, never a fetch
  // canon:edrpre — Who does what in Action: the member, the assistant and the system
  // canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
  // canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
  // It judges no pair: it reads all that the run is over, and a judgment may see the two sides alone.
  // canon:qtt0qv — The judgment sees only the two sides and their immediate context
  check: [
    "read",
    "propose_question",
    "propose_step",
    "propose_comparison",
    "propose_option",
    "propose_for_action",
    "propose_for_filing",
    "propose_redaction",
  ],
  // canon:1kymdt — The intake interview asks the same questions with or without the assistant
  interview: [],
  // canon:m115rj — The system may draft a case's account in more than one framing; the member writes the account, and it is published as theirs
  case_account: ["read", "propose_account"],
  explain_rule: ["read"],
  // canon:bg71yn — Four roles name what the machine does when it looks: find, pursue, extract, check
  // canon:vy772v — Receive suggested accounts of support
  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  // canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  // canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
  // canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
  investigate: [
    "read",
    "web",
    "capture",
    "propose_passage",
    "propose_connection",
    "propose_question",
    "propose_version",
    "propose_hypothesis",
    "propose_step",
    "propose_standing",
    "propose_calculation",
  ],
  // canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
  // canon:0z3x76 — What the assistant may propose in extraction
  // canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
  // canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
  extract: [
    "read",
    "propose_passage",
    "propose_connection",
    "propose_reading",
    "propose_calculation",
    "propose_redaction",
  ],
  // It runs with nobody asking, so it extracts nothing and has nothing fetched for the record.
  // canon:qr7tsf — The system, the AI included, takes steps, explores where switched on, has its own hunches and leads, judges finds and offers them
  // canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
  // canon:0gw5ah — A plan of where to look is a proposal, never a fetch
  // canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  explore: ["read", "web", "propose_connection", "propose_question", "propose_hypothesis", "propose_step"],
};

export const ASKED_PARTS: typeof AskedParts = {
  ask: "ask",
  explain: "explain_rule",
  read: "extract",
  check: "check",
  pursue: "investigate",
  objective: "investigate",
  step: "investigate",
  suggest: "check",
  interview: "interview",
  note: "draft",
};

/** A row of the table in the contract's head: `reads` where the run may only read. */
type Row = { readonly reads: boolean; readonly over: RunKind["over"]; readonly shared: boolean };

const ANYTHING: RunKind["over"] = ["question", "project", "record"];

const KINDS: { readonly [By in RunOpenedBy]: Row } = {
  ask: { reads: false, over: ANYTHING, shared: false },
  explain: { reads: false, over: ANYTHING, shared: false },
  interview: { reads: false, over: ANYTHING, shared: false },
  draft: { reads: false, over: ANYTHING, shared: false },
  note: { reads: false, over: ["question"], shared: false },
  // What might be done next is its answer, on the page the member has open: they asked for nothing to be made.
  suggest: { reads: true, over: ANYTHING, shared: false },
  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  standing: { reads: true, over: ANYTHING, shared: false },
  read: { reads: false, over: ANYTHING, shared: true },
  pursue: { reads: false, over: ANYTHING, shared: true },
  request: { reads: false, over: ANYTHING, shared: true },
  // canon:v21az0 — Open a check run on a question or project
  check: { reads: false, over: ["question", "project"], shared: true },
  // canon:tg1zjb — Let the assistant work my objective
  objective: { reads: false, over: ["project"], shared: true },
  step: { reads: false, over: ["question"], shared: true },
  exploring: { reads: false, over: ["question"], shared: true },
};

/** Its uses are taken from its part's, so that no row can add one. */
export function runKind(by: RunOpenedBy, part: AiPart): RunKind {
  const { reads, over, shared } = KINDS[by];
  const uses = PART_USES[part];
  return { uses: reads ? uses.filter((use) => use === "read") : uses, over, shared };
}
