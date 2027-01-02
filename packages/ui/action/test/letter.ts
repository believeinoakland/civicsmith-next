// A letter of an action as its page reads it, whole as `readOutgoing` of `slice/filings` answers it, for the cases about
// approving one: what its approver is told, the page drawn with it, and what an act on it would send.
import assert from "node:assert/strict";
import type { View } from "@civicsmith/ui-shell";
import { startAndSend as screen } from "../src/send.ts";
import type { approving } from "../src/text-approve.ts";
import { type Approval, type Asking, EMPTY_TEXT, type Sentence, type Text, type TextView } from "../src/text-seen.ts";
import { drawn, OWN, page, whole, yes } from "./drawn.ts";

/** An id or a moment, as the type it is of. */
export const as = <T extends string>(text: string): T => text as T;
export const AT = "2026-10-04T16:12:00.000Z";
export const FIGURE = "The repair cost $90,000.";
export const sentence = (words: string, more: Partial<Sentence> = {}): Sentence => ({
  ...{ words, as: "fact", cites: [], faults: [], seems: [], pointed: [], accuses: [], resolved: null },
  ...more,
});
export const LETTER: Text = {
  ...{ text: as("OUTG-1"), action: as("ACTN-1"), project: as(OWN.project), is: "filing", purpose: { for: "action" } },
  ...{ version: 1, latest: 1, by: as("mai"), at: as(AT), approvedBy: [], sent: null },
  words: { act: as("FA-1"), words: FIGURE, gone: null, drafted: null },
  ...{ sentences: [sentence(FIGURE)], statements: [], blanks: [], language: "en", phrasingsHeld: true },
  template: { template: "clerk-request", version: 1, since: "current", needsReview: false },
  ...{ lines: [], notices: [], exhibits: [], standard: null, approvals: [], signatories: [], asApproved: null },
  ...{ passageElsewhere: [], basisMoved: false, movedBy: null, withheld: false, seen: as("s") },
};
export const WHY = {
  act: as<Text["words"]["act"]>("FA-2"),
  words: "The clerk read it out to me.",
  gone: null,
  drafted: null,
};
export const APPROVAL: Approval = {
  ...{ approval: as("FA-2"), version: 1, by: as("ana"), at: as(AT), text: "{}", gone: null, left: null },
  file: {
    ...{ format: "civicsmith-outgoing/1", words: FIGURE, statements: [], language: "en", lines: [], exhibits: [] },
  },
  stamp: {
    ...{ format: "civicsmith-stamp/1", sha256: as("cd"), bytes: 2, date: as(AT), author: { level: "team" }, bar: null },
    identity: { team: { slug: as("lakeshore"), displayName: null }, domain: null, logo: null, stake: null },
    matterStake: null,
  } as Approval["stamp"],
  ...{ fingerprint: as("ab"), replaced: false, moved: false, takenBack: null, unnamed: [], listsNobody: [] },
  stays: [{ sentence: FIGURE, missing: "$90,000", why: WHY, at: as(AT) }],
};
/** What its approver is told before they approve it, of which nothing stops it. */
export const asks = (stays: Asking["stays"], more: Partial<Asking> = {}): Asking => ({
  ...{ refusedFor: [], details: [], lists: [], otherwise: [] },
  stays,
  ...more,
});
/** A letter as its action's page reads it, with what its documents are called. */
export const readings = (text: Text, asking = asks([]), named: object = {}) => ({
  ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), zone: yes({ zone: "America/Los_Angeles" }) },
  ...{ letters: yes({ given: page(), more: {} }), clocks: yes(page()), proposed: yes({ dates: [] }) },
  ...{ pointed: yes([]), whole: whole() },
  texts: yes({
    given: page(text),
    // Only the latest of one that isn't sent is approved, and comes with this (`readOutgoing`).
    more: { text: yes({ given: { text, approving: text.sent === null ? asking : null }, more: named }) },
  }),
});
export const shown = (text: Text, asking = asks([]), named: object = {}) =>
  drawn(screen, { subject: "ACTN-1", readings: readings(text, asking, named) });
export const viewOf = (text: Text, asking = asks([]), named: object = {}): TextView =>
  ({
    ...{ me: { member: "ana", cover: null }, memory: EMPTY_TEXT, readings: readings(text, asking, named) },
    ...{ remember: () => undefined, offers: () => true, liking: { language: "en" } },
  }) as unknown as TextView;
type Picked = {
  readonly chosen?: Readonly<Record<string, string>>;
  readonly ticked?: Readonly<Record<string, readonly string[]>>;
};
/** What an act of a view would send, by what the fields hold; and the names of the fields. */
export function pressed(view: View | null, op: string) {
  const fields: string[] = [];
  let args: ((given: object) => unknown) | null = null;
  JSON.stringify(view, (_, at: unknown) => {
    const one = at as { is?: string; op?: string; options?: { name?: string; args?: typeof args } } | null;
    if (one?.is === "field" && one.options?.name !== undefined) fields.push(one.options.name);
    if (one?.is === "act" && one.op === op) args = one.options?.args ?? null;
    return at;
  });
  const give = args as ((given: object) => unknown) | null;
  assert.ok(give !== null, op);
  const sends = (typed: Readonly<Record<string, string>>, { chosen = {}, ticked = {} }: Picked = {}) =>
    give({
      typed: (name: string) => typed[name] ?? "",
      chosen: (name: string) => (name === "credit" ? "team" : (chosen[name] ?? null)),
      ...{ ticked: (name: string) => ticked[name] ?? [], reason: "" },
    });
  return { fields, sends };
}
export const ACTION = { action: "ACTN-1", project: OWN.project, asks: null } as unknown as Parameters<
  typeof approving
>[1];
