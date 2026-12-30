// The pages of the work: each step as it happens, a stop, and how it ended, with what the founder is shown once.
import {
  fold,
  handedAddress,
  heading,
  identifier,
  layout,
  row,
  section,
  strong,
  tag,
  toKeep,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import type { Finished, StepName } from "../../contract.ts";
import { MAKER } from "../cloudflare/names.ts";
import { missingSaid } from "./account.ts";
import type { Fault } from "./asks.ts";
import type { Flow, State } from "./flow.ts";
import { button, faultSaid, line, lines, type Own, own, says } from "./parts.ts";
import { lastStep, runsNow, updated } from "./update.ts";

const STEPS: readonly StepName[] = [
  ...(["check", "file_stores", "gateways", "main_first", "image", "member"] as const),
  ...(["main_bound", "address", "serving", "logging", "hand_over"] as const),
];

const minutes = (seconds: number): number => Math.ceil(seconds / 60);

const isPart = (of: string): of is Finished["parts"][number]["part"] => Object.hasOwn(PARTS, of);
const PARTS: Readonly<Record<Finished["parts"][number]["part"], true>> = {
  ...{ main: true, store: true, interface: true, agent: true, "ai-tester": true, "archive-worker": true },
  ...{ browser: true, "file-scanner": true, keyholder: true, "ocr-worker": true, "pdf-worker": true },
  ...{ "sheet-worker": true },
};
const partSaid = (of: string): View => (isPart(of) ? says(`part.${of}`) : identifier(of));

/** One step: how it stands, and of what it is about, what was left out and what is waited for. */
// canon:s3kdm8 — Each install step is named and reported as it happens
function stepSaid(step: StepName, { kept, steps: told, next, fault }: State): View {
  const isStopped = fault !== null;
  const mine = told.filter((one) => one.step === step);
  const [here, at] = [STEPS.indexOf(next), STEPS.indexOf(step)];
  const isNow = here === at;
  const isAlready = mine.length > 0 && mine.every(({ is }) => is === "already");
  const isLeftOut = mine.length > 0 && mine.every(({ is }) => is === "without");
  const [word, as]: readonly [Own, "good" | "faint" | "plain"] =
    at < here
      ? isLeftOut
        ? ["work.left-out", "plain"]
        : [isAlready ? "work.already" : "work.done", "good"]
      : isNow && !isStopped
        ? ["work.now", "plain"]
        : ["work.ahead", "faint"];
  const left = mine.flatMap((one) => (one.is === "without" ? [{ of: one.of, why: one.why }] : []));
  const working = isNow ? mine.find((one) => one.is === "working") : undefined;
  return row({
    key: step,
    words: isNow ? strong(says(lastStep(kept, step))) : says(lastStep(kept, step)),
    end: tag(own(word), { as }),
    says: [
      working?.is === "working"
        ? says("work.waited", { minutes: minutes(working.progress.seconds), most: minutes(working.progress.most) })
        : null,
      ...left.map(({ of, why }) =>
        // Where all of the step was left out, its mark says so.
        lines(isLeftOut ? null : says("work.left-out"), of === null ? null : strong(partSaid(of)), says(`why.${why}`)),
      ),
    ],
  });
}

/** The ways on from a stop, by what it was. */
function waysOn(flow: Flow, fault: Fault, isUpdate: boolean): ViewPart {
  const goesOn = button("stop.go-on", "stop.go-on-means", () => flow.work(), { tone: "primary" });
  const choices = button("stop.choices", "back-means", () => flow.goes(isUpdate ? "update" : "choices"), {
    tone: "quiet",
  });
  const leaves = button("leave", "leave-means", () => flow.leaves(), { tone: "quiet" });
  if (fault === "unreached" || !("step" in fault)) return layout("acts", goesOn, choices);
  const checks = button(
    "stop.check",
    "check.press-means",
    () => {
      flow.goes("check");
      return flow.check();
    },
    { tone: "primary" },
  );
  const looks = button("accounts.again", "accounts.again-means", () => flow.looksAnew(), { tone: "primary" });
  if (fault.code === "account_unready") return layout("acts", checks, leaves);
  const isOther = fault.code === "plan_other" || fault.code === "version_other" || fault.code === "version_older";
  if (isUpdate && isOther)
    return layout(
      "acts",
      button("update.open", "update.open-means", () => flow.opensInstaller()),
      leaves,
    );
  if (fault.code === "plan_other" || fault.code === "name_taken") return layout("acts", looks, choices, leaves);
  return layout("acts", goesOn, leaves);
}

// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
export function work(flow: Flow, state: State): ViewPart {
  const { kept, isResumed, isSlow, barred, fault, next } = state;
  const isUpdate = kept.does === "update";
  const head = heading(
    own(isUpdate ? "update.purpose" : "purpose"),
    own(isUpdate ? "update.work" : "work.heading"),
    says("work.says", { account: kept.account?.name ?? "" }),
  );
  if (barred !== null)
    return [
      head,
      layout("box", says(barred === "elsewhere" ? "work.elsewhere" : "work.old-browser")),
      layout(
        "acts",
        button("stop.go-on", "stop.go-on-means", () => flow.work(), { tone: "primary" }),
      ),
    ];
  return [
    head,
    isResumed ? layout("note", says("work.resumed")) : null,
    fault === null
      ? null
      : section(own("stop.heading"), [
          faultSaid(fault, kept.isBegun),
          isUpdate ? layout("note", runsNow(flow, state, fault)) : null,
          // Only while images are made does it stand there, and nobody looked whether it does.
          next === "image" ? layout("note", says("stop.maker", { name: MAKER })) : null,
          waysOn(flow, fault, isUpdate),
        ]),
    layout("sheet", ...STEPS.map((step) => stepSaid(step, state))),
    isSlow ? layout("note", says("work.slow")) : null,
  ];
}

// ---- the end ----

// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
const shownOnce = ({ password, probe }: NonNullable<Finished["once"]>): ViewPart => [
  section(own("done.password"), [line("done.password-says"), toKeep({ text: password })]),
  fold("probe", own("done.probe"), layout("stack", line("done.probe-says"), toKeep({ text: probe }))),
];

// canon:memrfj — The installer checks that no logging job in the account records who opens which file
// canon:5msw7y — The installer says "done" only when it has read back that each part is serving the release
export const checksSaid = ({ release, logging }: Finished): View =>
  layout(
    "sheet",
    row({
      words: says("done.parts", { version: release }),
      end: tag(own("done.passed"), { as: "good" }),
    }),
    row({
      words: says(`done.log-${logging}`),
      end:
        logging === "none"
          ? tag(own("done.passed"), { as: "good" })
          : tag(own(logging === "undetermined" ? "check.unknown" : "done.look"), {
              as: logging === "undetermined" ? "plain" : "attention",
            }),
    }),
  );

/** What of the installer's own Cloudflare refused to remove. */
export const leftSaid = ({ left }: Finished): ViewPart =>
  left.length === 0 ? null : layout("stack", ...left.map((name) => layout("note", says("done.left", { name }))));

/** How the work ended. A page that was opened again afterwards has no password to show, and says so. */
// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
// canon:k9xjjb — Who controls the copy is told as practical steps
export function done(flow: Flow, state: State): ViewPart {
  const { kept, finished } = state;
  if (kept.does === "update") return updated(flow, state);
  if (finished === null)
    return [
      heading(own("purpose"), own(kept.isWhole ? "was.heading" : "done.title-part"), says("was.says")),
      kept.isWhole ? null : line("done.says-part"),
      layout("note", identifier(kept.address ?? "")),
      layout(
        "acts",
        button("was.open", "done.go-claimed-means", () => flow.opens(kept.address ?? ""), { tone: "primary" }),
        button("was.lost", "was.lost-means", () => flow.again()),
        kept.isWhole ? null : button("done.again", "done.again-means", () => flow.again()),
        button("was.other", "over-means", () => flow.startsOver(), { tone: "quiet" }),
      ),
    ];
  const { whole, address, once, aiProgramsWithout } = finished;
  const missing = [
    ...missingSaid(finished),
    ...aiProgramsWithout.map((name) => row({ key: `ai ${name}`, words: says("done.ai-missing", { name }) })),
  ];
  const goes = once === null ? address : `${address}${handedAddress("claim", once.password)}`;
  return [
    heading(
      own("purpose"),
      own(whole ? "done.heading" : "done.title-part"),
      says(whole ? "done.says" : "done.says-part"),
    ),
    once === null ? line("done.claimed") : shownOnce(once),
    section(own("done.address"), [line("done.address-says"), toKeep({ text: address })]),
    layout(
      "acts",
      button("done.go", once === null ? "done.go-claimed-means" : "done.go-means", () => flow.opens(goes), {
        tone: "primary",
      }),
    ),
    section(own("done.checked"), checksSaid(finished)),
    leftSaid(finished),
    missing.length === 0 ? null : section(own("done.missing"), layout("sheet", ...missing)),
    whole
      ? null
      : layout(
          "stack",
          once === null ? null : line("done.again-password"),
          layout(
            "acts",
            button("done.again", "done.again-means", () => flow.again()),
          ),
        ),
    section(own("allow.controls"), [line("allow.controls-says"), layout("note", says("done.given-back"))]),
  ];
}
