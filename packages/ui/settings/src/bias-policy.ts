// Drafting a set from an outside policy: what the machine reads of it, sentence by sentence, and what it leaves out;
// asking others to read it; and the proposals that came of such a request. Nothing here saves, offers or adopts.

import { codeWord } from "@civicsmith/edge-words";
import type { PolicySentence, StatementsProposed } from "@civicsmith/slice-bias";
import {
  act,
  askedHere,
  called,
  empty,
  facts,
  field,
  form,
  type Given,
  layout,
  type Missing,
  madeBy,
  moment,
  origin,
  press,
  row,
  said,
  section,
  setAside,
  state,
  strong,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type BiasView, type Draft, kindSaid, mayWrite, type Policy, type Writing, worded } from "./bias-seen.ts";
import { beginning } from "./bias-writing.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, line, memberNamed, orNull, space, turning } from "./parts.ts";

/** The longest a policy, and the name or address it comes from, may be (`slice/bias`). */
const [POLICY, SOURCE] = [500_000, 2_000];

const statementFrom = (
  {
    kind,
    effect,
    text,
  }: { readonly kind: "scrutiny" | "inference"; readonly effect: Draft["effect"]; readonly text: string },
  from: number | null,
): Draft => ({
  id: null,
  kind,
  effect,
  subject: null,
  subjectName: null,
  text,
  justification: "",
  citations: [],
  overrides: null,
  locked: false,
  measure: null,
  drafted: { text: null, justification: null },
  from,
});

// ---- the policy ----

const sha256 = async (text: string): Promise<string | null> => {
  // A browser has this only at an address it holds secure.
  const digest = await globalThis.crypto?.subtle?.digest("SHA-256", new TextEncoder().encode(text));
  return digest === undefined
    ? null
    : [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
};
/** The policy as it was typed, or what is missing of it. */
const typedPolicy = ({
  typed,
}: Pick<Given, "typed">): (Omit<Policy, "source"> & { readonly name: string }) | Missing => {
  const [text, name] = [typed("policy"), typed("policy-from").trim()];
  if (text.trim() === "") return { missing: "screen.bias.policy-needed" };
  return name === "" ? { missing: "screen.bias.policy-from-needed" } : { text, name };
};
const sourceOf = (name: string, { typed }: Pick<Given, "typed">): Policy["source"] => ({
  name,
  address: orNull(typed("policy-address")),
  retrieved: orNull(typed("policy-when")),
  sha256: null,
});

// canon:e4ec2h — Draft a bias proposal from an outside policy
const giving = (view: BiasView): View => {
  const { address, memory, remember } = view;
  return form(
    field({
      name: "policy",
      label: "screen.bias.policy",
      help: "screen.bias.policy-help",
      takes: "lines",
      most: POLICY,
    }),
    field({
      name: "policy-from",
      label: "screen.bias.policy-from",
      help: "screen.bias.policy-from-help",
      takes: "line",
      most: SOURCE,
    }),
    field({ name: "policy-address", label: "screen.bias.policy-address", takes: "line", most: SOURCE }),
    field({ name: "policy-when", label: "screen.bias.policy-when", takes: "day" }),
    layout(
      "acts",
      press({
        label: "screen.bias.propose",
        means: "screen.bias.propose-means",
        icon: "search",
        tone: "primary",
        does: async (given) => {
          const policy = typedPolicy(given);
          if ("missing" in policy) return remember({ policy: null, policyMissing: policy.missing });
          const source = { ...sourceOf(policy.name, given), sha256: await sha256(policy.text) } as Policy["source"];
          remember({ policy: { text: policy.text, source }, policyTurned: [], policyMissing: null });
        },
      }),
      mayWrite(view)
        ? act(OPS.askForPolicyReading, {
            label: "screen.bias.ask-others",
            tone: "quiet",
            args: (given) => {
              const policy = typedPolicy(given);
              return "missing" in policy
                ? policy
                : { text: policy.text, source: sourceOf(policy.name, given), project: address.subject };
            },
          })
        : null,
    ),
    memory.policyMissing === null ? null : layout("small", said(memory.policyMissing)),
  );
};

// ---- what the machine reads of it ----

/** The set being written with the statements and bars of another page of its policy, each once. A new statement open to
 *  be written stays after them all. */
const withMore = (writing: Writing, drafts: readonly Draft[], bars: readonly string[]): Writing => {
  const { statements, edit } = writing;
  const all = [...statements, ...drafts.filter(({ text }) => !statements.some((one) => one.text === text))];
  return {
    ...writing,
    statements: all,
    bars: [...new Set([...writing.bars, ...bars])],
    edit: edit === null || edit.at < statements.length ? edit : { ...edit, at: all.length },
    checked: null,
  };
};

/** The sentences that could become statements, and those left out, each with why. */
// canon:r3byxf — Reading an outside organization's policy produces a proposal only
// canon:mj223e — A statement carrying a required-strength or bar field is refused
const read = (view: BiasView, policy: Policy, { sentences, total }: Answer<"readPolicy">): View => {
  const { address, memory, remember } = view;
  const { items, next } = sentences;
  const reads = <K extends PolicySentence["reads"]>(kind: K) =>
    items.filter((one): one is Extract<PolicySentence, { readonly reads: K }> => one.reads === kind);
  const [statements, bars, left] = [reads("statement"), reads("bar"), reads("left_over")];
  const drafts = statements.map((one) => statementFrom(one, null));
  const { writing } = memory;
  return together(
    section(
      "screen.bias.proposed",
      together(
        statements.length === 0
          ? empty("screen.bias.proposed-none")
          : madeBy(
              { by: "machine" },
              layout(
                "sheet",
                ...statements.map((one, at) =>
                  row({
                    key: `proposed-${at}`,
                    mark: withIcon("flagged"),
                    words: strong(kindSaid(one)),
                    says: worded(one.text, said("screen.bias.proposed-says")),
                  }),
                ),
              ),
            ),
        layout("note", said({ key: "screen.bias.proposed-read", values: { read: items.length, total } })),
        statements.length === 0 || !mayWrite(view)
          ? null
          : writing !== null
            ? writing.source !== policy.source
              ? layout("small", said("screen.bias.writing-another"))
              : layout(
                  "acts",
                  press({
                    label: "screen.bias.add-from",
                    means: "screen.bias.add-from-means",
                    tone: "primary",
                    does: () =>
                      remember({
                        view: "sets",
                        set: null,
                        writing: withMore(
                          writing,
                          drafts,
                          bars.map(({ text }) => text),
                        ),
                      }),
                  }),
                )
            : layout(
                "acts",
                press({
                  label: "screen.bias.start-from",
                  means: "screen.bias.start-from-means",
                  tone: "primary",
                  does: () =>
                    remember({
                      view: "sets",
                      set: null,
                      ...beginning(view, address.subject, {
                        source: policy.source,
                        bars: bars.map(({ text }) => text),
                        statements: drafts,
                      }),
                    }),
                }),
              ),
      ),
    ),
    bars.length + left.length === 0
      ? null
      : section(
          "screen.bias.left-out",
          facts([
            ...bars.map(
              ({ text }) =>
                ["screen.bias.a-bar", together(written(text), space, said("screen.bias.a-bar-says"))] as const,
            ),
            ...left.map(
              ({ text, why }) =>
                [
                  "screen.bias.not-a-statement",
                  together(said(codeWord("bias.policy-sentence.why", why)), called(": "), written(text)),
                ] as const,
            ),
          ]),
          { means: "screen.bias.left-out-means" },
        ),
    left.some(({ why }) => why === "neither") ? layout("note", said("screen.bias.left-out-yours")) : null,
    turning("policy", memory.policyTurned, next, (policyTurned) => remember({ policyTurned })),
  );
};

// ---- proposals ----

/** The set a proposal would open, to be given a subject and a reason for each statement. */
const taking = (view: BiasView, id: string, given: StatementsProposed) =>
  beginning(view, given.project, {
    proposal: id,
    title: given.title,
    doesNotEnforce: given.doesNotEnforce ?? "",
    source: given.source,
    bars: given.bars,
    statements: given.statements.map((one, at) => ({
      ...statementFrom(one, at),
      subject: one.subject,
      justification: one.justification ?? "",
    })),
  });

type Proposal = Answer<"openStatementProposals">["items"][number];
/** The press that begins a set with a proposal, which saving the set takes up; not while another set is being written. */
const takeUp = (view: BiasView, { id, proposal }: Proposal): View | null =>
  view.memory.writing !== null
    ? null
    : press({
        label: "screen.bias.take",
        means: "screen.bias.take-means",
        key: id,
        does: () => view.remember({ view: "sets", set: null, ...taking(view, id, proposal) }),
      });
const titleOf = ({ proposal }: Proposal) => [
  strong(written(proposal.title)),
  called(" · "),
  written(proposal.source.name),
];
const countOf = ({ proposal }: Proposal): View =>
  said({ key: "screen.bias.statement-count", values: { count: proposal.statements.length } });

/** Those that members set aside, apart, each to be taken up as an open one is. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
const asideShown = (view: BiasView): View | null => {
  const { memory, remember } = view;
  const read = asked(view.readings.proposalsAside);
  const { items, next } = read.is === "read" ? read.value : { items: [], next: null };
  const isUnread = read.is === "refused" || read.is === "unreached";
  const ways = turning("proposals-aside", memory.asideTurned, next, (asideTurned) => remember({ asideTurned }));
  return setAside(
    "proposals",
    items.map((one) => {
      const { id, proposal, by, machine, aside, taken } = one;
      const begins = mayWrite(view, proposal.project) ? takeUp(view, one) : null;
      return {
        key: id,
        ...(machine && { mark: origin({ by: "machine" }) }),
        words: titleOf(one),
        by: aside === undefined ? null : { who: memberNamed(aside.by), at: aside.at },
        reason: aside?.reason ?? null,
        says: layout(
          "small",
          line(machine ? null : together(said("screen.question.suggested-by"), space, memberNamed(by)), countOf(one)),
        ),
        ...(taken !== undefined && { taken: { by: memberNamed(taken.by), at: taken.at } }),
        ...(begins !== null && { act: layout("acts", begins) }),
      };
    }),
    {
      rest: isUnread
        ? state(read, () => null)
        : ways === null
          ? null
          : layout("stack", layout("small", said("screen.shell.aside-more")), ways),
    },
  );
};

const asideAlone = (view: BiasView): View | null => {
  const aside = asideShown(view);
  return aside === null ? null : section("screen.bias.proposals", aside);
};

const waiting = (view: BiasView, { items, next }: Answer<"openStatementProposals">): View | null => {
  const { memory, remember } = view;
  const aside = asideShown(view);
  if (items.length === 0 && memory.proposalsTurned.length === 0) return asideAlone(view);
  return section(
    "screen.bias.proposals",
    together(
      layout(
        "sheet",
        ...items.map((one) => {
          const { id, proposal, by, machine, at } = one;
          const writes = mayWrite(view, proposal.project);
          return row({
            key: id,
            mark: withIcon(machine ? "machine" : "flagged"),
            words: titleOf(one),
            beneath: line(machine ? said("mark.origin.machine.name") : memberNamed(by), moment(at), countOf(one)),
            end: writes
              ? layout(
                  "acts",
                  takeUp(view, one),
                  act(OPS.setAsideStatements, {
                    tone: "quiet",
                    args: ({ reason }) => ({ proposal: id, reason: orNull(reason) }),
                  }),
                )
              : null,
          });
        }),
      ),
      turning("proposals", memory.proposalsTurned, next, (proposalsTurned) => remember({ proposalsTurned })),
      aside,
    ),
  );
};

export const policy = (view: BiasView): View => {
  const { memory, readings } = view;
  const { policy: given } = memory;
  return together(
    layout("note", said("screen.bias.policy-says")),
    state(asked(readings.proposals), (page) => waiting(view, page)),
    // Not lost with the open ones where those can't be read.
    readings.proposals?.is === "read" ? null : asideAlone(view),
    giving(view),
    // Outside that form: this has fields of its own.
    askedHere(view, ["policy"]),
    given === null ? null : state(asked(readings.sentences), (answer) => read(view, given, answer)),
  );
};
