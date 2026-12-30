// Starting: what is registered with the record, every op provided, and the handle made; and the slot of paid marks.
import type { Outcome, Refused } from "@civicsmith/kernel-grammar";
import { provideOp } from "@civicsmith/kernel-ops";
import {
  type CheckSubject,
  declareMechanicalOperation,
  registerCheck,
  registerFocusReader,
  registerReleaseJudge,
  registerRestrictionJudge,
} from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { INFORMATION, observationsOf, PARSE, weighDocument } from "./declare.ts";
import { weighRun } from "./facts.ts";
import { mayLimit } from "./holding.ts";
import { documentRow, holderOf, materialOf, State } from "./state.ts";
import { accept, refuse } from "./values.ts";
import { observationsRun } from "./ways.ts";

// canon:4emk46 — The invariant set: identity, contract, state and references
/** What is wrong with the file a document's bundle holds: one that a member has vouched for holds a capture, and none
 *  holds other bytes than its row says. As a document is filed its bundle comes first, before there is a row. */
function captureWrong(state: State, { id, fields, files }: CheckSubject): "capture_missing" | "capture_other" | null {
  const held = files.filter((file) => file.held === "large");
  if (held.length !== 1 && fields.current_state !== "collected") return "capture_missing";
  const row = documentRow(state, id);
  const capture = held[0]?.sha256 ?? null;
  return row !== null && (held.length > 1 || row.capture !== capture) ? "capture_other" : null;
}

/** Runs an op's work on its arguments as its own parser reads them, so that a package's call is held to what a request
 *  is. */
async function parsed<A, R>(
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  given: A,
  run: (args: A) => Promise<R>,
): Promise<R | Refused<"arguments_malformed">> {
  const args = parse(given);
  return args.ok ? run(args.value) : args;
}

export const startCapture: typeof C.startCapture = (start) => {
  const { record } = start;
  const refused = (packageCode: string) => refuse("registration_refused", { package: "kernel/record", packageCode });
  const filing = declareMechanicalOperation(record, "file_document", ["current_state"]);
  if (!filing.ok) return refused(filing.code);
  const linking = declareMechanicalOperation(record, "link_document", ["references"]);
  if (!linking.ok) return refused(linking.code);
  const state = new State(start, filing.value, linking.value);
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  const isHolder = (caller: string, document: string): boolean => holderOf(state, document) === caller;
  const registered = [
    registerCheck(record, {
      name: "captured_file",
      invariant: 8,
      appliesTo: [{ type: INFORMATION.name, version: 1 }],
      scopes: ["corpus"],
      readsAcross: [],
      codes: ["capture_missing", "capture_other"],
      judge: (subject) => {
        const code = captureWrong(state, subject);
        return code === null ? [] : [{ code, severity: "error", path: null }];
      },
    }),
    registerReleaseJudge(record, INFORMATION.name, (ctx, document) => isHolder(ctx.caller, document)),
    registerRestrictionJudge(record, INFORMATION.name, (ctx, document) => mayLimit(state, ctx.caller, document)),
    // A document is about no project, but one limited to projects was captured from their confidential material, and
    // still was once it is opened; and so was what was cut or made from it, before that or after.
    // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
    registerFocusReader(record, INFORMATION.name, (document, limitedTo) =>
      accept([...(limitedTo ?? []), ...materialOf(state, document)]),
    ),
  ];
  for (const one of registered) if (!one.ok) return refused(one.code);
  const { ops } = start;
  const provided = [
    provideOp(
      ops,
      weighDocument,
      (ctx, args) => parsed(PARSE.weighDocument, args, (a) => weighRun(state, ctx, a)),
      null,
      null,
    ),
    provideOp(
      ops,
      observationsOf,
      (ctx, args) => parsed(PARSE.observationsOf, args, (a) => observationsRun(state, ctx, a)),
      null,
      null,
    ),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  const handle: object = state;
  return accept(handle as C.Capturing);
};

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const registerPaidReader: typeof C.registerPaidReader = (capturing, reader) => {
  const state = State.of(capturing);
  if (state.paid !== null) return refuse("paid_reader_registered");
  state.paid = reader;
  return accept(true);
};
