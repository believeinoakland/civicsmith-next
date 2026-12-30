// The last look at a case, asked in the turn that records it and last of all in the turn in which it becomes public. It
// waits for nothing: what the checks need that must be waited for was asked by `judgeCase`, and that nothing of it
// moved since is asked here.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { type CaseFault, CHECKED } from "@civicsmith/slice-case-check-forms";
import type * as C from "../contract.ts";
import { type Found, JUDGED, OF_THE_TEXT, sourceNamed } from "./checks.ts";
import { compositionOf } from "./compose.ts";
import { declaredMark } from "./concerned.ts";
import { type Check, documentFaults, faultOf, recordFaults, statedFaults } from "./judge.ts";
import { againstMarks } from "./left-out.ts";
import { LAPSED, type Look, type Looked, lookAt, lookedOf, movedOf, UNREADABLE } from "./moved.ts";
import { isSession, State } from "./state.ts";
import { stillOf } from "./still.ts";
import { asJson, orElse } from "./values.ts";

type Checked = keyof typeof CHECKED;
const isLast = (check: Checked): boolean => CHECKED[check].last;
const LAST = (Object.keys(JUDGED) as (keyof typeof JUDGED)[]).filter(isLast);
const LAST_OF_TEXT = Object.keys(OF_THE_TEXT) as (keyof typeof OF_THE_TEXT)[];
const once = (faults: readonly CaseFault[]): readonly CaseFault[] => [
  ...new Map(faults.map((fault) => [JSON.stringify(fault), fault])).values(),
];

/** Each movement as the fault of the check it voids: a check doesn't hold once what it covered changed, though it was
 *  changed back. One whose check the last look doesn't ask is told by its cause alone. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
const faultsOf = ({ movements, refused }: Look): readonly CaseFault[] => [
  ...movements.flatMap(({ check, cause: _, ...at }) =>
    check === null || !isLast(check) ? [] : [faultOf(check as Check, at)],
  ),
  // What the published record would refuse is a fault, though it is no change of the case.
  ...refused.map((one) => faultOf("not_publishable", one)),
];

// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export const judgeCaseNow: typeof C.judgeCaseNow = (checking, ctx, of, after) => {
  const state = State.of(checking);
  const looked = "asked" in of ? composedLooked(of) : lookedOf(of);
  if (looked === null) return { faults: [], moved: UNREADABLE(after) };
  const { draft, document, evidencePins, pins } = looked;
  const look = lookAt(state, looked, after, ctx);
  const { project } = draft;
  const asked = { state, ctx, project, document };
  const own: CaseFault[] = [];
  if ("asked" in of) {
    // Of one composed just now each check is asked what it finds that no composing can put right. What moved since then,
    // and what may be told of its sources, is asked apart.
    const judging = {
      ...asked,
      draft: draft.draft,
      now: compositionOf(of),
      kept: null,
      still: { lapsed: [], untold: false },
      tells: [],
      refused: [],
    };
    own.push(...LAST.flatMap((check) => recordFaults(check, judging)));
  } else
    own.push(
      ...LAST_OF_TEXT.flatMap((check) =>
        foundBy(OF_THE_TEXT[check], asked).map((one) => faultOf(check, one, document)),
      ),
    );

  const undrawn = "asked" in of ? compositionOf(of).undrawn : new Set<never>();
  // A case that fails its own checks, or has no text, the published record can't be asked of: each of those is a fault,
  // with nothing taken for told by what is wanted, since nothing wanted is told here.
  if (!look.foreseen) own.push(...documentFaults(document, undrawn, []));

  own.push(...statedFaults(document, undrawn).filter(({ check }) => isLast(check as Checked)));

  // Only the session of whoever prepares it can be told what may be shown of a source.
  const isTheirs = isSession(ctx) && ctx.caller === pins.by;
  const still = stillOf(state, ctx, draft, evidencePins);
  const stated = (id: string | null) => document.materials.find((one) => one.document === id)?.sha256 ?? null;
  const lapsed = still.lapsed.map(({ why, material }) => {
    const [check, cause] = LAPSED[why];
    const name = why === "consent_lacking" ? sourceNamed(document, stated(material)) : {};
    const at = why === "withdrawal_waits" ? {} : { material: stated(material), ...name };
    return { check, cause, ...at };
  });
  // So it is with the ties they declared themself.
  const declared = isTheirs ? orElse(() => declaredMark(state, ctx, pins), null) : pins.declared;
  const isTied = declared !== null && declared !== pins.declared;
  // What stands against its claims is asked in the project's own sight, which any call can be narrowed to.
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  const against = orElse(() => againstMarks(state, ctx, project, pins.findings), null);
  const isAgainstMoved =
    against !== null && pins.against !== null && canonicalJson(asJson(against)) !== canonicalJson(asJson(pins.against));
  const whole: Look = {
    ...look,
    movements: [
      ...look.movements,
      ...lapsed,
      ...(isTied ? [{ check: "tie_undisclosed", cause: "check_fails" } as const] : []),
      ...(isAgainstMoved ? [{ check: "left_out_misstated", cause: "left_out_changed" } as const] : []),
    ],
    untold: look.untold || still.untold || !isTheirs || declared === null || against === null || looked.text === null,
  };
  return { faults: once([...own, ...faultsOf(whole)]), moved: movedOf(whole) };
};
/** What a check finds; one that throws is that check's fault, never passed over. */
// canon:8ghvb1 — Undetermined is a first-class answer
function foundBy<A>(judge: (of: A) => readonly Found[], of: A): readonly Found[] {
  try {
    return judge(of);
  } catch {
    return [{ isUnmade: true }];
  }
}
function composedLooked(composed: C.CaseComposed): Looked {
  const { asked, text, evidencePins } = composed;
  const { document, pins } = compositionOf(composed);
  const { project, draft, stands } = asked.draft;
  return {
    draft: { project, draft, stands },
    opens: asked.opens,
    evidencePins,
    pins,
    text,
    document: composed.document ?? document,
    isNew: asked.as === null,
    at: asked.at,
  };
}
