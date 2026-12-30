// A draft as a test gives it: its parts, the copy with its evidence, and the case as an owner's check answers it.

import type { Reading } from "@civicsmith/ui-shell";
import { theCase } from "../src/case.ts";
import { AT, drawn, yes } from "./drawn.ts";

export const PROJECT = "PROJ-1";
export const DRAFT = "DRAFT-1";
type Readings = Readonly<Record<string, Reading<never>>>;
export const page = (items: readonly object[]) => ({ items, next: null, withheld: false, sourceWithheld: false });
export const beside = (given: object, each: readonly unknown[] = []) => yes({ given, each: each.map(yes) });
export const refused = (code: string): Reading<never> => ({ is: "refused", refusal: { code }, op: null });

/** A part of a draft: what stands in it, by whom. */
export const part = (words: unknown = null, more: object = {}) => ({
  ...{ words, removed: null, began: null, stamp: "s1" },
  ...(words === null ? { by: null, at: null } : { by: "dev", at: AT }),
  ...more,
});
export const sentence = (text: string, cites: readonly object[] = [], as = "fact") => ({
  text,
  cites,
  as,
  framedBy: null,
});
const NAMES = [
  ...[
    "title",
    "addressed",
    "area",
    "findings",
    "account",
    "left_out",
    "disclosures",
    "people",
    "person_facts",
    "related_work",
  ],
  ...[
    "rules",
    "timeline_out",
    "comments",
    "offices",
    "says",
    "why_this_subject",
    "scope",
    "acknowledgment",
    "what_changed",
  ],
];
export const FINDINGS = part([
  { key: "k1", question: "INQ-1", role: "relied_on" },
  { key: "k2", question: "INQ-2", role: "supporting" },
]);
export const draft = (parts: object = {}, more: object = {}) => ({
  ...{ draft: DRAFT, stands: { as: "new_case" }, title: "The lease", startedBy: "dev", startedAt: AT, author: "dev" },
  ...{ lastChange: { what: "words", at: AT, by: { member: "dev" } }, aside: false, readers: 0 },
  parts: { ...Object.fromEntries(NAMES.map((name) => [name, part()])), findings: FINDINGS, ...parts },
  ...{ keepsVersions: false, before: null },
  ...more,
});

const graded = (letter: string) => ({ state: "graded", letter, sourceWithheld: false });
export const strength = (capture: string, connection: string) => ({
  ...{ capture: graded(capture), connection: graded(connection), testimony: { state: "unrated", letter: null } },
});
const nowhere = {
  ...{ finding: null, leg: null, material: null, calculation: null, determination: null, outcome: null },
  ...{ axis: null, part: null, sentence: null, exclusion: null, contradiction: null, hour: null },
};
export const fault = (check: string, more: object = {}) => ({ ...nowhere, check, ...more });
export const leg = (more: object = {}) => ({
  ...{ leg: "L1", target: { kind: "content", document: "INFO-1", address: "a1" }, role: "supports", hunch: false },
  ...{ by: { by: "member", member: "dev" }, at: AT, conditions: [], readInPart: false, wordsWider: false },
  ...more,
});
export const question = (id: string, legs: readonly object[] = [], more: object = {}) => ({
  ...{ question: id, words: `Is ${id} so?`, state: "concluded", publishedIn: [] },
  basis: { legs, grounds: [], withheld: false },
  ...more,
});
export const evidence = (more: object = {}) => ({
  bar: { capture: "B", connection: "B" },
  findings: [
    { key: "one", role: "relied_on", strength: strength("B", "C") },
    { key: "two", role: "supporting", strength: strength("C", "C") },
  ],
  chain: [
    { key: "one", inquiry: "INQ-1", legs: [] },
    { key: "two", inquiry: "INQ-2", legs: [] },
  ],
  ...{ materials: [], contradictions: [], searched: null, timeline: null },
  ...more,
});
export const copy = (more: { readonly readings?: object; readonly copy?: object } = {}) =>
  yes({
    ...{ draft: DRAFT, carried: [], readings: { writer: null, read: [] } },
    ...more,
    copy: {
      ...{ missing: { judged: "whole", missing: [], more: false }, absent: [], covered: [] },
      ...{ evidence: { facts: evidence(), undrawn: [] }, drawn: { drawn: true, at: AT, moved: [] } },
      ...more.copy,
    },
  });
export const checked = (more: object = {}) => ({
  ...{ ready: true, foreseen: true, faults: [], wants: [], notices: [], documents: [], concerns: [] },
  bar: { capture: "B", connection: "B" },
  findings: [
    { finding: "INQ-1", key: "one", role: "relied_on", strength: strength("B", "C"), below: ["connection"] },
    { finding: "INQ-2", key: "two", role: "supporting", strength: strength("C", "C"), below: [] },
  ],
  ...more,
});
export const standing = (position: string) =>
  yes({ project: PROJECT, name: "The lease", position, administrator: false, sight: "hidden", active: true });

/** Case as it stands with one draft, for a member who has joined the project where nothing else is said. */
export const at = (readings: Readings = {}, memory: object = {}, me?: object) =>
  drawn(theCase, {
    ...{ subject: PROJECT, within: DRAFT, memory },
    ...(me !== undefined && { me }),
    readings: {
      ...{ standing: standing("joined"), draft: yes(draft()), copy: copy(), check: refused("not_an_owner") },
      ...{ drafts: yes(page([])), published: yes({ cases: [], next: null }), court: yes({ tell: false, told: [] }) },
      ...{
        questions: beside({}, [
          { given: question("INQ-1"), each: [] },
          { given: question("INQ-2"), each: [] },
        ]),
      },
      ...{ stances: yes(page([])), lens: yes({ lens: { inForce: false }, total: 0, next: null }), suggested: yes([]) },
      readiness: yes({ cases: page([]), draftsUnread: false }),
      ...readings,
    },
  });

const POSTED = { key: "posting", speaksOf: "when the agenda was posted", notLookedAt: ["what it says"] };
/** One act beside two rules: the first is chosen for the case, and of the second an owner alone is told. */
export const CHOSEN = { determination: "DETR-1", norm: "NORM-1", portion: null };
export const NOT_CHOSEN = { ...CHOSEN, norm: "NORM-2" };
const judged = (norm: string, says: string) => ({
  ...{ norm, portion: null, reads: "followed", says, shows: { by: {}, part: POSTED }, answers: [] },
});
export const RULES = part([{ key: "r1", rule: CHOSEN }]);
/** The acts as they are read for whoever stands so in the project; an owner is given what else may be chosen. */
export const ruled = (position: string, rules = RULES) => {
  const given = {
    ...{
      determination: "DETR-1",
      act: { event: "EVT-1", office: "ENT-1" },
      standing: { is: "live" },
      supersedes: null,
    },
    norms: [judged("NORM-1", "THE FIRST"), judged("NORM-2", "THE SECOND")],
  };
  const acts = [{ determination: "DETR-1", act: yes({ given, each: [] }) }];
  return yes({ given: { position }, each: [beside(draft({ rules }), [{ acts, stated: [], isPart: false }])] });
};
const NAMED = {
  ...{ kind: "meeting", days: null, office: { name: "City Clerk", numbers: [] }, concerned: [], parties: [] },
  ...{ within: null, rows: [], settles: false },
};
const stated = { heldIn: [], rows: [], words: "w", title: "Posting", citedAs: "Gov. Code § 54954.2", portion: null };
/** The same act as a case states it, by what each of its rules comes to. */
export const determined = (...rules: readonly object[]) => [
  {
    ...{ determination: "DETR-1", rests: [], norms: [], cause: "not_established", effect: null },
    act: { what: "The Council met", named: NAMED, office: "City Clerk", when: null, actedBy: [] },
    rules: rules.map((one) => ({ ...stated, norm: "NORM-1", ...one })),
  },
];
/** What an owner is told of rules: of the one chosen, of the one left out, and of none by name. */
export const TOLD = [
  { notice: "rule_not_stated", none: "held_back", ...CHOSEN },
  { notice: "left_out_against", named: true, part: POSTED, ...NOT_CHOSEN },
  { notice: "left_out_others" },
];
