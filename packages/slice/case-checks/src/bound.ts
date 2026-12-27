// Whether a norm binds a body, as a case may tell it where a leg names the norm: by what counts in the case's project,
// and by what of that may go. It is read as the standing of a rule is, so that a leg and a rule never say two things.
import type { Id } from "@civicsmith/kernel-grammar";
import { openToAll, thingsSeen } from "@civicsmith/slice-project-stances";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  adoptionsOf,
  type BindingRead,
  type BindingTurnsOn,
  bindingTurnsOn,
  bindsWithout,
} from "@civicsmith/substrate-norm-binding";
import { type NormId, normDocuments } from "@civicsmith/substrate-norms";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import { eventDocuments, limitedTo } from "@civicsmith/substrate-time";
import type { Making } from "./making.ts";

/** Whether a document counts in a project: it is held, and every member may see it, or it is limited to projects of which
 *  this is one. What another project alone holds counts for nothing, and nothing says so. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function countsIn({ state: { given }, project }: Making, document: Id<string>): boolean {
  if (thingsSeen(given.stances, given.whole(), [document])[0] !== "seen") return false;
  const to = limitedTo(given.time, document);
  return openToAll(given.stances, document) || (to.length > 0 && to.every((one) => one.includes(project)));
}

type Is = (document: Id<string>) => boolean;
/** What puts the norm in force for the body and rests on a document of which something isn't so. Each document is asked
 *  of, also after one was refused. */
function restingElse({ state: { given } }: Making, leads: readonly BindingTurnsOn[], is: Is): ReadonlySet<string> {
  const whole = given.whole();
  const isLost = (documents: readonly string[] | null) =>
    documents === null || documents.filter((one) => !is(one as Id<string>)).length > 0;
  const ofNorm = (norm: NormId) => {
    const read = normDocuments(given.norms, whole, norm);
    return read.ok ? read.value : null;
  };
  const ofEvent = (event: string) => {
    const read = eventDocuments(given.time, whole, event as Id<string>);
    return read.ok ? read.value : null;
  };
  return new Set(
    leads.flatMap(({ norm, facts, laws, events }): string[] => {
      const adoptions = adoptionsOf(given.bindings, whole, norm);
      const cites = new Map(
        adoptions.ok ? adoptions.value.map(({ adoption }) => [String(adoption.id), adoption.cites.document]) : [],
      );
      return [
        ...facts.filter((fact) => {
          const document = cites.get(fact);
          return document !== undefined && isLost([document]);
        }),
        ...laws.filter((law) => isLost(ofNorm(law))),
        ...events.filter((event) => isLost(ofEvent(event))),
        ...(isLost(ofNorm(norm)) ? [norm] : []),
      ];
    }),
  );
}

/** How a norm binds a body on a day by what counts in the project and may go, and `isTold`, whether all that counts leads
 *  to the same; `null` where it can't be read. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export function boundAs(
  making: Making,
  ask: { readonly norm: NormId; readonly body: EntityId; readonly date: string },
): { readonly read: BindingRead; readonly isTold: boolean } | null {
  const { bindings, organisations, whole } = making.state.given;
  const isBody = (one: EntityId) => officeReadAs(organisations, one) === ask.body;
  const leads = bindingTurnsOn(bindings, whole(), ask.norm, isBody);
  if (!leads.ok) return null;
  const counts: Is = (document) => countsIn(making, document);
  const goes: Is = (document) => counts(document) && making.mayGo(document);
  const [all, going] = [counts, goes].map((is) =>
    bindsWithout(bindings, whole(), ask, restingElse(making, leads.value, is)),
  );
  if (all?.ok !== true || going?.ok !== true) return null;
  return { read: going.value, isTold: all.value.answer === going.value.answer };
}
