// A cited duty as it fell due, as a case of one project has it for a call. What only something not open to all the project
// takes away stays as the project's own papers have it, whoever asks, since the case says besides that a record not shown
// is in conflict with it (`slice/case-checks`). Every reader of one for a case asks here.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { dutyEnded, occurrenceAt, type SourceEnded } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { json } from "./values.ts";

type Asked = Parameters<typeof occurrenceAt>[2];
type Refused = Extract<Awaited<ReturnType<typeof occurrenceAt>>, { readonly ok: false }>;

/** The end of the duty's law or order, where a sight has no such duty because that came before the day that set it
 *  running; else `null`. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
function endedFirst({ given }: State, sight: CallContext, asked: Asked, refused: Refused): SourceEnded | null {
  const answered = "notOwed" in refused ? refused.notOwed?.sourceInForce : undefined;
  if (answered === undefined || !("answer" in answered)) return null;
  const { answer, reason } = answered.answer;
  if (answer !== "not_in_force" || !("excludedBy" in reason) || reason.excludedBy !== "end") return null;
  return dutyEnded(given.obligations, sight, asked.obligation, asked.asOf.slice(0, 10));
}

// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function dutyIn(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  asked: Asked,
): Promise<Awaited<ReturnType<typeof C.dutyBehind>>> {
  const { obligations, whole } = state.given;
  const read = await occurrenceAt(obligations, ctx, asked);
  const ended = read.ok ? null : endedFirst(state, ctx, asked, read);
  if (read.ok || ended === null) return { read, ended: null };
  const sight = { projects: [project], skeleton: [], administers: false };
  const own = await occurrenceAt(
    obligations,
    { ...whole(), class: "interface", sight } as unknown as CallContext,
    asked,
  );
  // Set running by an event of another day than the project's papers have, it is no question of its law alone.
  const day = "notOwed" in read ? read.notOwed?.trigger.when : undefined;
  const isSameDay = own.ok && json(own.value.occurrence.derivation.triggerDate) === json(day);
  return { read: isSameDay ? own : read, ended };
}
