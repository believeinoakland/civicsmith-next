// What a member was shown of a plan, as one digest: given back with an act that puts something in the place of what
// stood. It is made of everything the call sees that an act may replace, each by the act that last wrote it, and of
// nothing it doesn't see, so it moves for nobody because of what is withheld from them. What only adds (a note,
// preparation, a taking up) and what moves by itself (a day, another package's facts) is not in it.
import { sha256 } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { type PlanRows, phaseNamed } from "./rows.ts";
import { type Eyes, marksStanding, mattersSeen, seesAct } from "./sight.ts";

// canon:343836 — A write over a stale base is never silently applied
export function seenOf(rows: PlanRows, eyes: Eyes): C.PlanSeen {
  const told = rows.judgments.filter(({ act }) => seesAct(rows, eyes, rows.act(act)));
  const judged = new Map(told.map(({ scenario, phase, act }) => [phaseNamed(scenario, phase), act]));
  const read = [
    [rows.plan, rows.title.act, rows.moved, rows.rhythm],
    mattersSeen(rows, eyes).map(({ matter, about, infraction, wants }) => [matter, about, infraction, wants]),
    rows.options.map(({ option, version, decided, started }) => [option, version, decided, started]),
    rows.scenarios.map(({ scenario, version, aside }) => [scenario, version, aside]),
    [...judged.values()],
    marksStanding(rows, eyes).map(({ act }) => act),
    rows.expungings.filter((act) => seesAct(rows, eyes, act)).map(({ act }) => act),
  ];
  return sha256(`${rows.state.secret()}\n${JSON.stringify(read)}`) as string as C.PlanSeen;
}
