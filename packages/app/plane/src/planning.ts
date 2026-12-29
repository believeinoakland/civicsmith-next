// What `slice/plans` is given and gives: whether a finding falls short of a project's bar, made of the packages that keep
// findings; and what the packages beneath are given of plans, once all have started.
import {
  againstBar,
  type FrozenStrength,
  freezeStrength,
  GRADING_VERSION,
  gradeFinding,
} from "@civicsmith/slice-basis";
import { acceptedFindings, type Importing } from "@civicsmith/slice-import";
import { type Plans, planMarkable, planReader, type ShortReader } from "@civicsmith/slice-plans";
import { barOf, type ProjectStances } from "@civicsmith/slice-project-stances";
import { findingAt, type Publication } from "@civicsmith/slice-publication";
import { chainOf, type QuestionReading } from "@civicsmith/slice-question-reading";
import { registerMarkable, registerPlanReader, type Watches } from "@civicsmith/slice-watches";

type Short = {
  readonly reading: QuestionReading;
  readonly stances: ProjectStances;
  readonly publication: Publication;
  readonly importing: Importing;
};

/** Whether a finding falls short of a project's bar, by the strength its own case froze: as the edition published it; as
 *  another team's edition did; and of one held and not published yet, as its version would be. `null` where the bar or
 *  the strength can't be read in the call. */
// canon:mfsxfm — Action plan
export const shortReader =
  ({ reading, stances, publication, importing }: Short): ShortReader =>
  async (ctx, project, finding) => {
    const bar = barOf(stances, ctx, project);
    if (!bar.ok) return null;
    if (bar.value === null) return false;
    const frozen = async (): Promise<FrozenStrength | null> => {
      if (finding.from === "accepted") return acceptedFindings(importing)(finding.finding)?.strength ?? null;
      if (finding.from === "published") {
        const at = findingAt(publication, finding.at, finding.finding);
        return at.ok ? at.value.strength : null;
      }
      const { finding: question, version } = finding;
      // As `strengthOf` grades it for a member, whatever the call's class: the plans' consumer asks it too.
      const asked = { question, version, stands: new Map(), audience: "public", credits: [] } as const;
      const chain = await chainOf(reading, ctx, asked);
      if (!chain.ok) return null;
      const strength = gradeFinding(GRADING_VERSION, chain.value.facts, question);
      return strength.ok ? freezeStrength(strength.value) : null;
    };
    const strength = await frozen();
    return strength === null ? null : againstBar(bar.value.bar, strength).stands === "short";
  };

/** Each with the slot it fills, as registrations the root makes one after another. What a plan rests on of a document,
 *  what a search finds, how a matter stands outside and what was removed under a hold are registered with every other
 *  package's. */
export const plansReaders = (plans: Plans, { watches }: { readonly watches: Watches }) =>
  [
    // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
    () => registerPlanReader(watches, planReader(plans)),
    // canon:yjtmcf — Watch mark
    () => registerMarkable(watches, "plan", planMarkable(plans)),
  ] as const;
