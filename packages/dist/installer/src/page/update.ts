// The pages of an update that an install has not: what it is to, which copy it is of, and how it ended.
import {
  called,
  field,
  form,
  heading,
  identifier,
  layout,
  loading,
  row,
  section,
  strong,
  toKeep,
  turnedAway,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import type { Copy, Finished, StepName } from "../../contract.ts";
import { missingSaid } from "./account.ts";
import type { Fault } from "./asks.ts";
import { noticeOf } from "./before.ts";
import type { Flow, State } from "./flow.ts";
import { button, faultSaid, line, lines, own, says } from "./parts.ts";
import { checksSaid, leftSaid } from "./working.ts";

/** Which release this page installs, and in which copy. */
// canon:hmxbe5 — Update your team's Civicsmith
// canon:hz5wpf — An update installs exactly the release an administrator chose in the instance's settings, and no other
// canon:mynezt — The install offers AI providers' programs by name, none preselected, and an update offers them again
export function update(flow: Flow, { kept, offered, askedFor, left }: State): ViewPart {
  const head = [
    heading(own("update.purpose"), own("update.heading"), says("update.says")),
    askedFor === null ? null : layout("box", says(noticeOf(askedFor, kept))),
    left === null ? null : layout("note", says(left.givenBack ? "left" : "left-unsaid")),
  ];
  if (offered === null) return head;
  const { release, offers } = offered;
  if (kept.isChosen && kept.version !== release)
    return [
      ...head,
      turnedAway(says("stop.version_other")),
      layout("note", lines(says("update.holds", { version: release }), says("nothing-made"))),
      layout(
        "acts",
        button("update.open", "update.open-means", () => flow.opensInstaller()),
      ),
    ];
  return [
    ...head,
    layout(
      "sheet",
      row({
        key: "release",
        words: strong(says("update.release", { version: release })),
        says: says(kept.isChosen ? "update.chosen" : "update.not-chosen"),
      }),
      !kept.isNamed ? null : row({ key: "name", words: says("update.name"), says: identifier(kept.name) }),
    ),
    form(
      offers.aiPrograms.length === 0
        ? null
        : section(own("choices.ai"), [
            field({
              name: "aiPrograms",
              label: own("choices.ai-label"),
              help: own("update.ai-help"),
              takes: { any: offers.aiPrograms.map((name) => ({ value: name, words: called(name) })) },
              choices: "plain",
              held: kept.aiPrograms,
            }),
            ...offers.aiProgramsNotOffered.map((name) => layout("note", says("choices.ai-not-offered", { name }))),
          ]),
      layout("note", says("update.runs-on")),
      layout(
        "acts",
        button(
          kept.isChosen ? "allow.go" : "update.go",
          "update.go-means",
          (given) => flow.updates(given.ticked("aiPrograms")),
          { tone: "primary" },
        ),
      ),
    ),
  ];
}

const copySaid = (flow: Flow, account: Parameters<Flow["usesCopy"]>[0], copy: Copy): View => {
  const { name, version, address } = copy;
  return row({
    key: `${account.id} ${name}`,
    words: strong(identifier(name)),
    beneath: [
      called(account.name),
      version.known ? says("held.release", { version: version.value }) : says("held.release-unknown"),
      address === null ? says("held.no-address") : identifier(address),
    ],
    says: layout(
      "acts",
      button("update.which-use", "update.which-use-means", () => flow.usesCopy(account, copy), {
        ...{ tone: "primary", key: `${account.id} ${name}`, values: { name } },
      }),
    ),
  });
};

/** Which copy, where the permission shows several, or none. */
export function which(flow: Flow, { kept, looked, fault }: State): ViewPart {
  const acts = layout(
    "acts",
    button("accounts.again", "accounts.again-means", () => flow.looksAnew(), { tone: "primary" }),
    button("back", "back-means", () => flow.goes("update"), { tone: "quiet" }),
    button("leave", "leave-means", () => flow.leaves(), { tone: "quiet" }),
  );
  const head = (word: "accounts.looking" | "update.which-says" | null): View =>
    heading(own("update.purpose"), own("update.which"), word === null ? null : says(word));
  if (fault !== null) return [head(null), faultSaid(fault), acts];
  if (looked === null) return [head("accounts.looking"), loading];
  const all = flow.updatable;
  const hidden = looked.accounts.filter(({ copies }) => copies === null);
  return [
    head(all.length === 0 ? null : "update.which-says"),
    all.length > 0
      ? layout("sheet", ...all.map(({ account, copy }) => copySaid(flow, account, copy)))
      : !kept.isNamed
        ? line("update.none")
        : layout("note", lines(says("update.none-named"), identifier(kept.name))),
    ...hidden.map(({ account }) => layout("note", lines(called(account.name), says("update.hidden")))),
    acts,
  ];
}

// ---- a stop ----

const BEFORE: readonly StepName[] = ["check", "file_stores", "gateways"];
/** Which release the copy runs once the work stopped, as far as what was told shows it: the main program is put in its
 *  place at `main_first`. */
// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
export function runsNow(flow: Flow, { kept, steps, isFirst, isResumed }: State, fault: Fault): View {
  const isPut = steps.some(({ step, is }) => step === "main_first" && is !== "working");
  if (isPut) return says("update.runs-new", { version: kept.version ?? "" });
  const step = fault !== "unreached" && "step" in fault ? fault.step : null;
  const isBefore = isFirst && !isResumed && step !== null && BEFORE.includes(step);
  if (!isBefore) return says("update.runs-unknown");
  const ran = flow.copies.find(({ name }) => name === kept.name)?.version;
  return ran?.known === true ? says("update.runs-old", { version: ran.value }) : says("update.runs-as-it-did");
}

// ---- the end ----

/** Whether the copy still owes recording its team, which no update does. */
// canon:462r48 — Where an older copy still owes recording which team produces its record, an update says so and never performs the act
const owedSaid = ({ owesTeam, name }: Finished): ViewPart =>
  !owesTeam.known
    ? layout("note", says("update.owes-unknown"))
    : owesTeam.value
      ? layout("box", lines(says("update.owes"), says("update.owes-name"), identifier(name)))
      : null;

/** How an update ended. */
// canon:hmxbe5 — Update your team's Civicsmith
// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
export function updated(flow: Flow, { kept, finished }: State): ViewPart {
  const again = button("done.again", "done.again-means", () => flow.again());
  const opens = (address: string): View =>
    button("was.open", "done.go-claimed-means", () => flow.opens(address), { tone: "primary" });
  if (finished === null)
    return [
      heading(own("update.purpose"), own(kept.isWhole ? "update.was" : "done.title-part"), null),
      kept.isWhole ? null : line("done.says-part"),
      layout("note", identifier(kept.address ?? "")),
      layout("acts", opens(kept.address ?? ""), kept.isWhole ? null : again),
    ];
  const { whole, release, before, address, aiProgramsWithout } = finished;
  const missing = [
    ...missingSaid(finished),
    ...aiProgramsWithout.map((name) => row({ key: `ai ${name}`, words: says("done.ai-missing", { name }) })),
  ];
  return [
    heading(
      own("update.purpose"),
      own(whole ? "update.done" : "done.title-part"),
      before?.known === true
        ? says("update.done-says", { version: release, before: before.value })
        : says("update.done-says-new", { version: release }),
    ),
    whole ? null : line("done.says-part"),
    owedSaid(finished),
    line("update.kept"),
    section(own("done.checked"), checksSaid(finished)),
    leftSaid(finished),
    missing.length === 0 ? null : section(own("done.missing"), layout("sheet", ...missing)),
    section(own("done.address"), toKeep({ text: address })),
    layout("acts", opens(address), whole ? null : again),
    layout("note", says("done.given-back")),
  ];
}

/** The word of a step of the work, which for an update ends otherwise. */
export const lastStep = (kept: State["kept"], step: StepName) =>
  kept.does === "update" && step === "hand_over" ? "update.hand_over" : (`work.${step}` as const);
