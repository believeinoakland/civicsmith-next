// What this package's tests share: a screen drawn from given readings, and an action, a date and a page as the program
// answers them.
import { actsIn, keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";

const AT = "2026-10-04T16:12:00.000Z";
export const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
export const UNREAD: Reading<never> = { is: "refused", refusal: { code: "failed" }, op: null };
const WAITING: Reading<never> = { is: "waiting" };

type Given = {
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly subject?: string | null;
  readonly within?: string | null;
  readonly capabilities?: readonly string[];
};
/** A screen as it stands with what is given, by the words it says and the acts it offers. A reading that isn't given is
 *  still being asked for where the screen always asks it, and else reads as not asked. */
export function drawn<R, M>(screen: Screen<R, M>, given: Given = {}) {
  const { memory, readings = {}, subject = null, within = null, capabilities = ["contribute"] } = given;
  const address = { subject, within, secret: null };
  const held = { ...screen.memory, ...memory } as M;
  const always = Object.keys(screen.asks(address, held, null, null, () => Date.parse(AT)) as object);
  const view = screen.draw({
    address,
    beside: null,
    me: { member: "ana", active: true, administrator: false, founder: false, capabilities, expertise: [], cover: null },
    readings: { ...Object.fromEntries(always.map((name) => [name, WAITING])), ...readings },
    memory: held,
    remember: () => {},
    offers: () => true,
    go: () => {},
    liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  const [keys, acts] = [keysIn(view) as readonly string[], actsIn(view)];
  return { keys, acts, says: (key: string) => keys.includes(key) };
}

export const page = (...items: readonly object[]) => ({ items, next: null });
export const words = (text: string) => ({ act: "ACT-1", words: text, drafted: null });
/** The project that the member of these tests owns. */
export const OWN = {
  project: "PRJ-1",
  name: "Pothole repairs",
  position: "owner",
  administrator: false,
  sight: null,
  active: true,
};
const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
/** A dated entry that a rule of the law sets, theirs and still to come. */
export const clock = (more: object) => ({
  ...{ clock: "CLOCK-1", action: "ACTN-1", entry: null, says: words("Their answer"), basis: null },
  due: {
    due: day("2026-10-13"),
    basisKind: "rule",
    lawSet: true,
    trace: {
      ...{ rule: "answer", citation: "Gov. Code § 7922.535", anchor: day("2026-10-02"), starts: "received" },
      ...{ amount: 10, units: "days", count: "calendar", direction: "forward", skipped: [], roll: [], notes: [] },
    },
  },
  ...{ lawSets: true, owedBy: "them", law: null, stands: "pending", metOn: null, why: null, step: null, toldBy: null },
  ...{ proposed: null, statedBy: "ana", at: AT, reminder: null, removed: [], ended: null, withheld: false },
  ...more,
});
/** One of Civicsmith's statements as an action carries it, and the determination it is of, as that is read. */
export const CARRIED = { determination: "DET-1", norm: "NORM-1", portion: null };
export const STATED = "The evidence shows that the award wasn't put on the agenda.";
export const judged = (more: object = {}) => ({
  ...{
    determination: "DET-1",
    act: { event: null, office: "ENT-1", removed: [] },
    standing: { is: "live" },
    rests: [],
  },
  norms: [{ norm: "NORM-1", portion: null, says: STATED, withheld: false, reads: "not_followed", rows: [], ...more }],
});
/** That a passage of a letter something was read in went, as an answer tells it. */
export const WENT = { went: "passage", document: "INFO-9", on: "2026-10-01" };
/** An action of the project that awaits a reply. */
export const action = (more: object) => ({
  ...{ action: "ACTN-1", project: OWN.project, kind: "other", label: null, name: words("Letter on the lease") },
  to: { is: "office", office: "ENT-1", heldBy: null, holderRemoved: [] },
  ...{ state: "awaiting", move: "theirs", resolution: null },
  tier: { ofKind: "file_freely", stated: "file_freely", governs: "file_freely" },
  ...{ confidential: false, basisMoved: false, withheld: false, by: "ana", at: AT, next: null, held: false },
  ...more,
});
/** The action as its page reads it. */
export const whole = (more: object = {}, beside: object = {}) =>
  yes({
    given: {
      action: {
        ...action({}),
        ...{ asks: words("The logs"), copied: [], partners: [], contact: null, press: null, laws: [], rests: [] },
        ...{
          states: [],
          claimsBreach: false,
          override: null,
          discloses: [],
          thanksFor: null,
          seeks: [],
          replyOwed: null,
        },
        ...{
          stake: null,
          follows: null,
          followedBy: [],
          step: null,
          from: null,
          promises: [],
          outcome: null,
          seen: "s",
        },
        ...more,
      },
    },
    more: { kinds: yes({ kinds: [] }), labels: yes([]), ...beside },
  });
