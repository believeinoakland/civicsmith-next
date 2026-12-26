// What `slice/plans` is given and gives: whether a finding falls short of a project's bar, made of the packages that keep
// findings; and what the packages beneath are given of plans, once all have started.
import { call, type PackageOps } from "@civicsmith/kernel-ops";
import { againstBar, type FrozenStrength } from "@civicsmith/slice-basis";
import { acceptedFindings, type Importing } from "@civicsmith/slice-import";
import { type Plans, planMarkable, planReader, type ShortReader } from "@civicsmith/slice-plans";
import { barOf, type ProjectStances } from "@civicsmith/slice-project-stances";
import { findingAt, type Publication } from "@civicsmith/slice-publication";
import { type StrengthShown, strengthOf } from "@civicsmith/slice-question-reading";
import { registerMarkable, registerPlanReader, type Watches } from "@civicsmith/slice-watches";

type Short = {
  readonly ops: PackageOps;
  readonly stances: ProjectStances;
  readonly publication: Publication;
  readonly importing: Importing;
};
const axis = ({ state, letter, sourceWithheld }: StrengthShown["axes"]["capture"]): FrozenStrength["capture"] =>
  state === "graded" && letter !== null
    ? { state, letter, sourceWithheld }
    : { state: state === "unrated" ? state : "undetermined", letter: null };

/** Whether a finding falls short of a project's bar, by the strength its own case froze: as the edition published it; as
 *  another team's edition did; and of one held and not published yet, as its version would be. `null` where the bar or
 *  the strength can't be read in the call, as a held one can't outside a member's session. */
// canon:mfsxfm — Action plan
export const shortReader =
  ({ ops, stances, publication, importing }: Short): ShortReader =>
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
      const held = await call(ops, ctx, strengthOf, { question, version, asPublished: true });
      if (!held.ok) return null;
      const { capture, connection, testimony } = held.value.axes;
      return { capture: axis(capture), connection: axis(connection), testimony: axis(testimony) };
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
