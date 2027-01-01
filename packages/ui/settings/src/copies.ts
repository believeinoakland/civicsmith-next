// The copies of the team's record, for an administrator: asking for a complete one and signing for it, the last one asked
// for and how it stands, and the list of all that were begun. Whether anybody chose a passphrase, or may see a source, is
// told to nobody here.

import { codeWord } from "@civicsmith/edge-words";
import type { CopyPermission, NS_COPY } from "@civicsmith/found-signatures";
import type { KeyEntry } from "@civicsmith/kernel-credentials";
import type { CHOOSING_DAYS_LEAST, REASON_MAX } from "@civicsmith/slice-export";
import {
  act,
  called,
  day,
  empty,
  facts,
  field,
  form,
  type Given,
  layout,
  list,
  type Missing,
  moment,
  type Phrase,
  paragraph,
  row,
  type ScreenView,
  said,
  state,
  strong,
  subsection,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { deviceKeyFrom, type MemberKey, readKeyFile, SIGNING_WORDS, signWith } from "@civicsmith/ui-signing";
import { ending, type Kept } from "./keys.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, space, type Turned, turning, waysTo } from "./parts.ts";

type Asked = Answer<"completeCopyAsked">;
type Asking = NonNullable<Asked["last"]>;
export type CopiesReads = {
  /** An administrator's alone, each of them. */
  readonly copies?: Answer<"exportLog">;
  readonly complete?: Asked;
  readonly keys?: readonly KeyEntry[];
};
export type CopiesMemory = {
  readonly turned: Turned;
  /** What this browser keeps of the member's signing keys. */
  readonly kept: Kept;
  /** How many were signed for on this visit: each has fields of its own, so that nothing of one is left in the next. */
  readonly signings: number;
  /** The day and the reason typed, as the text to be signed shows them. */
  readonly draftedDay: string;
  readonly draftedReason: string;
  /** Which key was chosen to sign with, where there are several ways to one: by its public half, or a file's. */
  readonly with: string | null;
};
export const NO_COPIES: CopiesMemory = {
  turned: [],
  kept: { is: "unread" },
  signings: 0,
  draftedDay: "",
  draftedReason: "",
  with: null,
};
type Copies = ScreenView<CopiesReads, CopiesMemory>;

const NAMESPACE: typeof NS_COPY = "civicsmith-copy";
const REASON: typeof REASON_MAX = 1000;
const DAYS_TO_CHOOSE: typeof CHOOSING_DAYS_LEAST = 1;
const FILE = "file";

/** The text an administrator signs, which the program makes anew and holds the signature to (`copyStatement` of
 *  `found/signatures`). */
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
export const copyText = ({ team, asking, signer, day: until, reason }: CopyPermission): string =>
  [
    "civicsmith-copy/1",
    "kind complete",
    `team ${team}`,
    `asking ${asking}`,
    `signer ${signer}`,
    `passphrases by ${until}`,
    "",
    reason,
  ].join("\n");

/** The reason typed, as it is signed: any white space in it but the end of a line is a plain space, since no other can be
 *  told by eye from the text shown. */
const reasonFrom = (typed: string): string => typed.trim().replace(/[^\S\n]/g, " ");

/** A line of it as it is drawn, so that an empty one and several spaces together are seen. */
const asSpaced = (one: string): string => (one === "" ? "\u00a0" : one.replace(/^ | (?= )/g, "\u00a0"));

// ---- the key that signs ----

type Way = { readonly value: string; readonly key: MemberKey | null; readonly words: View };

/** The ways to a key whose signature would be accepted now: the one this browser keeps, which comes first; each other that
 *  a device holds; and the file of any other personal one. */
function waysToSign({ kept }: CopiesMemory, keys: readonly KeyEntry[]): readonly Way[] {
  const accepted = keys.filter((one) => one.accepted);
  const held = kept.is === "read" ? kept.held?.key : undefined;
  const here = held !== undefined && accepted.some(({ key }) => key === held.key) ? held : null;
  const first: readonly Way[] = here === null ? [] : [{ value: here.key, key: here, words: ending(here.key) }];
  return accepted.reduce<readonly Way[]>((ways, { key }) => {
    if (key === here?.key) return ways;
    const device = deviceKeyFrom(key);
    if (device !== null) return [...ways, { value: key, key: device, words: ending(key) }];
    return ways.some(({ value }) => value === FILE)
      ? ways
      : [...ways, { value: FILE, key: null, words: said("screen.team.copy-key-file") }];
  }, first);
}

/** What was given in place of a key that can sign, or the key. */
async function keyGiven(way: Way, name: (field: string) => string, { file }: Given): Promise<MemberKey | Missing> {
  if (way.key !== null) return way.key;
  const chosen = file(name("key-file"));
  if (chosen === null) return { missing: "screen.account.key-file-needed" };
  const read = await readKeyFile(chosen);
  return read.ok ? read.value : { missing: SIGNING_WORDS[read.code] };
}

// ---- asking for one ----

/** The day typed, where it is one that may be named now. */
const dayMissing = (typed: string, { first, last }: Asked["days"]): Missing | null =>
  typed === ""
    ? { missing: "screen.team.copy-day-needed" }
    : typed < first || typed > last
      ? { missing: "screen.team.copy-day-outside" }
      : null;

/** Asking for a complete copy: what it leaves out, the day, the reason, the whole text that is signed, and the one act,
 *  which signs exactly that text and sends it. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:bxjjh5 — An attested act's surface states what the signature asserts and what it does not
function signing(view: Copies, { next, team, days, lacks, last }: Asked, keys: readonly KeyEntry[], me: string): View {
  const { memory, remember } = view;
  const name = (part: string): string => `copy-${part}-${memory.signings}`;
  if (team === null) return layout("note", said("screen.team.copy-team-unnamed"));
  const { kept } = memory;
  const ways = waysToSign(memory, keys);
  // The key this browser keeps is taken unless another is chosen.
  const way =
    ways.find(({ value }) => value === memory.with) ??
    (ways.length === 1 || (kept.is === "read" && kept.held?.key.key === ways[0]?.value) ? ways[0] : undefined);
  const drafted = { day: memory.draftedDay, reason: reasonFrom(memory.draftedReason) };
  const shown = dayMissing(drafted.day, days) === null && drafted.reason !== "";
  const personal = way !== undefined && way.key?.kind !== "device";
  const before = facts([
    [
      "screen.team.copy-leaves-out",
      list([...lacks.complete.map((code) => said(codeWord("export", code))), said("screen.team.copy-lacks-leads")]),
    ],
    ["screen.team.copy-days", together(day(days.first), called(" – "), day(days.last))],
  ]);
  if (ways.length === 0)
    return together(
      before,
      layout("note", said("screen.team.copy-key-none")),
      waysTo(["account", "screen.account.title", "signed"]),
    );
  return layout(
    "panel",
    form(
      layout("note", said("screen.team.copy-complete-says")),
      before,
      last?.stands === "waits" ? layout("note", said("screen.team.copy-gives-way")) : null,
      field({
        name: name("day"),
        label: "screen.team.copy-day",
        help: "screen.team.copy-day-help",
        takes: "day",
        paused: (typed) => remember({ draftedDay: typed.trim() }),
      }),
      field({
        name: name("reason"),
        label: "screen.team.copy-reason",
        help: "screen.team.copy-reason-help",
        takes: "lines",
        most: REASON,
        ownWords: true,
        paused: (typed) => remember({ draftedReason: typed }),
      }),
      ways.length === 1
        ? null
        : field({
            name: "copy-with",
            label: "screen.team.copy-key",
            takes: { one: ways.map(({ value, words }) => ({ value, words })) },
            choices: "plain",
            atOnce: { stands: way?.value ?? "", choose: (value) => remember({ with: value }) },
          }),
      way?.value === FILE
        ? field({
            name: name("key-file"),
            label: "screen.account.key-file",
            takes: { file: ".json,application/json" },
          })
        : null,
      personal
        ? field({
            name: name("passphrase"),
            label: "screen.document.key-passphrase",
            takes: "password",
            autocomplete: "off",
          })
        : null,
      way?.key?.kind === "device" ? layout("note", said("screen.team.copy-key-device")) : null,
      paragraph(strong(said("screen.team.copy-signed-text"))),
      shown
        ? layout(
            "passage",
            ...copyText({ team, asking: next, signer: me, ...drafted })
              .split("\n")
              .map((one) => paragraph(written(asSpaced(one)))),
          )
        : layout("note", said("screen.team.copy-text-waits")),
      layout("note", said("screen.team.copy-signature-says")),
      layout("note", said("screen.team.copy-signature-not")),
      layout("note", said({ key: "screen.team.copy-begins-next", values: { hours: 24 * DAYS_TO_CHOOSE } })),
      layout(
        "acts",
        act(OPS.askForCompleteCopy, {
          // Each copy asked for is an act of its own: what came of the last one doesn't end the next.
          key: String(next),
          tone: "primary",
          phone: "larger",
          reason: "own",
          args: ({ typed, file }) => {
            const [until, reason] = [typed(name("day")).trim(), reasonFrom(typed(name("reason")))];
            const missing = dayMissing(until, days);
            if (missing !== null) return missing;
            if (reason === "") return { missing: "screen.team.copy-reason-needed" };
            // Nothing is signed but what stands shown whole.
            if (until !== drafted.day || reason !== drafted.reason) return { missing: "screen.team.copy-text-changed" };
            if (way === undefined) return { missing: "screen.team.copy-key-needed" };
            if (way.value === FILE && file(name("key-file")) === null)
              return { missing: "screen.account.key-file-needed" };
            if (personal && typed(name("passphrase")) === "")
              return { missing: "screen.document.key-passphrase-needed" };
            // The signature is put in once the key has made it.
            return { asking: next, day: until, reason, signature: "" };
          },
          first: async (args, given) => {
            if (way === undefined) return { missing: "screen.team.copy-key-needed" };
            const key = await keyGiven(way, name, given);
            if ("missing" in key) return key;
            const signed = await signWith(
              window,
              key,
              key.kind === "device"
                ? { kind: "device" }
                : { kind: "personal", passphrase: given.typed(name("passphrase")) },
              NAMESPACE,
              [copyText({ team, asking: args.asking, signer: me, day: args.day, reason: args.reason })],
            );
            return signed.ok
              ? { ...args, signature: signed.value.signatures[0] ?? "" }
              : { missing: SIGNING_WORDS[signed.code] };
          },
          then: () => remember({ signings: memory.signings + 1, draftedDay: "", draftedReason: "", with: null }),
        }),
      ),
    ),
  );
}

// ---- the last one asked for ----

const STANDS: Readonly<Record<Asking["stands"], "good" | "attention" | "plain">> = {
  waits: "plain",
  begun: "plain",
  completed: "good",
  lapsed: "attention",
  withdrawn: "attention",
  ended: "attention",
  elsewhere: "plain",
};

const by = (key: "screen.team.copy-signed-by" | "screen.team.copy-withdrawn-by", member: string, at: string): View =>
  together(said({ key, values: { member } }), space, moment(at));

/** That a copy was withdrawn: by whom, when and why. */
const withdrawal = ({ by: member, at, reason }: NonNullable<Asking["withdrawn"]>): View =>
  paragraph(by("screen.team.copy-withdrawn-by", member, at), space, written(reason));

/** What comes next of one that isn't over: who begins it, with what and until when, or until when passphrases are chosen. */
function ahead({ stands, accepted, beginsBy, signed }: Asking, now: number): View | null {
  if (stands !== "waits" && stands !== "begun") return null;
  if (!accepted) return paragraph(said("screen.team.copy-unaccepted"));
  if (stands === "begun" && Date.parse(signed.until) <= now) return paragraph(said("screen.team.copy-choosing-over"));
  const [words, until]: readonly [Phrase, string] =
    stands === "waits" ? ["screen.team.copy-to-begin", beginsBy] : ["screen.team.copy-choosing-until", signed.until];
  return paragraph(said(words), space, moment(until));
}

function lastAsked(asking: Asking, now: number): View {
  const { signed, stands, withdrawn } = asking;
  const open = stands === "waits" || stands === "begun";
  return layout(
    "sheet",
    row({
      key: `asking ${signed.asking}`,
      mark: withIcon("signed"),
      words: [strong(said("screen.team.copy-last")), space, tag(codeWord("export", stands), { as: STANDS[stands] })],
      beneath: [
        by("screen.team.copy-signed-by", signed.by, signed.at),
        together(said("screen.team.copy-day-named"), space, day(signed.day)),
      ],
      says: [
        paragraph(written(signed.reason)),
        ahead(asking, now),
        open && asking.accepted ? paragraph(said("screen.team.copy-stop")) : null,
        withdrawn === null ? null : withdrawal(withdrawn),
        open
          ? act(OPS.withdrawCompleteCopy, {
              key: String(signed.asking),
              args: ({ reason }) => ({ asking: signed.asking, reason }),
            })
          : null,
      ],
    }),
  );
}

// ---- the list ----

/** The copies that were taken, or begun, each with its kind, and of a complete one who signed for it and who withdrew it,
 *  as every administrator may read them. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
const begun = ({ memory, remember }: Copies, { entries, after }: Answer<"exportLog">): View =>
  together(
    entries.length === 0
      ? empty("screen.team.copies-none")
      : layout(
          "sheet",
          ...entries.map(({ export: id, kind, began, reason, signed, withdrawn, taken, completed }) =>
            row({
              key: id,
              mark: withIcon(completed !== null ? "accepted" : withdrawn !== null ? "close" : "clock"),
              words: [
                strong(moment(began)),
                space,
                completed !== null
                  ? tag("screen.team.copy-finished", { as: "good" })
                  : withdrawn !== null
                    ? tag(codeWord("export", "withdrawn"), { as: "attention" })
                    : tag("screen.team.copy-unfinished", { as: "attention" }),
                space,
                tag(codeWord("export", kind)),
              ],
              beneath: [
                said({
                  key: "screen.team.copy-holds",
                  values: {
                    rows: completed?.counts.rows ?? taken.rows,
                    files: completed?.counts.files ?? taken.files,
                  },
                }),
                signed === null ? null : by("screen.team.copy-signed-by", signed.by, signed.at),
              ],
              says: [paragraph(written(reason)), withdrawn === null ? null : withdrawal(withdrawn)],
            }),
          ),
        ),
    turning("copies", memory.turned, after, (turned) => remember({ turned })),
  );

/** All that an administrator is told of copies, and does. */
export const copies = (view: Copies): View => {
  const { readings, me } = view;
  return together(
    layout("note", said("screen.team.copies-says")),
    layout("note", said("screen.team.copy-lacks")),
    // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
    layout("note", said("screen.team.copy-lacks-covers")),
    // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
    layout("note", said("screen.team.copy-lacks-own")),
    subsection(
      "screen.team.copy-complete",
      state(asked(readings.complete), (complete) =>
        together(
          complete.last === null ? null : lastAsked(complete.last, view.now()),
          // One at a time: while one is being taken no other can be signed for.
          me === null || complete.last?.stands === "begun"
            ? null
            : state(asked(readings.keys), (keys) => signing(view, complete, keys, me.member)),
        ),
      ),
    ),
    subsection(
      "screen.team.copies-list",
      state(asked(readings.copies), (log) => begun(view, log)),
    ),
  );
};
