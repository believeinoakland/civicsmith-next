// What is installed of the team's Civicsmith: the release its main program runs, and whether each part answers and runs
// the same.

import { codeWord } from "@civicsmith/edge-words";
import type { PartReport } from "@civicsmith/kernel-instance";
import {
  called,
  heading,
  identifier,
  layout,
  look,
  moment,
  press,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  strong,
  tag,
  together,
  turnedAway,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { AT, space } from "./parts.ts";

type Checked = { readonly report: Reading<Answer<"instanceReport">>; readonly at: string };
type Memory = {
  /** The last check, whether one was ever begun, and what makes another; `null` until the screen has begun. */
  readonly checked: Checked | null;
  readonly checking: boolean;
  readonly check: (() => Promise<void>) | null;
};
type Updates = ScreenView<Record<never, never>, Memory>;

/** The helper programs by what they do for a member; one not named here is shown by the name it is installed under. */
const HELPERS = {
  agent: "screen.updates.part-agent",
  "ai-tester": "screen.updates.part-ai-tester",
  "archive-worker": "screen.updates.part-archive",
  browser: "screen.updates.part-browser",
  "file-scanner": "screen.updates.part-scanner",
  keyholder: "screen.updates.part-keyholder",
  "ocr-worker": "screen.updates.part-ocr",
  "pdf-worker": "screen.updates.part-pdf",
  "sheet-worker": "screen.updates.part-sheets",
} as const;
const isHelper = (name: string): name is keyof typeof HELPERS => name in HELPERS;
const partNamed = (part: PartReport): View =>
  part.part !== "fleet_member"
    ? said(codeWord("instance", part.part))
    : isHelper(part.name)
      ? said(HELPERS[part.name])
      : together(said(codeWord("instance", part.part)), called(" · "), identifier(part.name));

const buildOf = (report: Answer<"instanceReport">, part: PartReport["part"]): string | null =>
  report.find((one) => one.part === part)?.build ?? null;

/** Whether a part answers, and runs what the main program runs. */
const partRow = (part: PartReport, running: string | null): View => {
  const other = part.build !== null && running !== null && part.build !== running;
  const well = part.binding === "healthy" && !other;
  return row({
    key: part.part === "fleet_member" ? part.name : part.part,
    mark: withIcon(well ? "accepted" : part.binding === "unknown" ? "undetermined" : "refused"),
    words: partNamed(part),
    beneath: part.build === null ? null : together(said("screen.updates.release"), space, identifier(part.build)),
    end: tag(
      other && part.binding === "healthy" ? "screen.updates.other-release" : codeWord("instance", part.binding),
      {
        as: well ? "good" : part.binding === "unknown" ? "plain" : "attention",
      },
    ),
  });
};

// canon:cwnwzn — An instance reports which build each part serves and whether its bindings are healthy
const parts = (report: Answer<"instanceReport">): View => {
  const running = buildOf(report, "main");
  const ill = report.some(
    ({ binding, build }) => binding === "unhealthy" || (build !== null && running !== null && build !== running),
  );
  return together(
    layout("sheet", ...report.map((part) => partRow(part, running))),
    ill ? turnedAway(said("screen.updates.problem")) : null,
    layout("note", said("screen.updates.parts-says")),
  );
};

const running = (report: Answer<"instanceReport">): View => {
  const build = buildOf(report, "main");
  return layout(
    "sheet",
    row({
      mark: withIcon(build === null ? "undetermined" : "accepted"),
      words:
        build === null
          ? said("screen.updates.release-untold")
          : [strong(said("screen.updates.release")), space, identifier(build)],
    }),
  );
};

// canon:x9nkj5 — Updates
export const updates: Screen<Record<never, never>, Memory> = {
  id: "updates",
  at: AT.updates,
  frame: "working",
  title: "screen.updates.title",
  place: "settings",
  memory: { checked: null, checking: false, check: null },
  asks: () => ({}),
  begins: ({ me, ask, remember, now }) => {
    const check = async (): Promise<void> => {
      remember({ checking: true });
      const report = await ask(look(OPS.instanceReport, {}));
      remember({ checked: { report, at: new Date(now()).toISOString() } });
    };
    remember({ check });
    if (me?.administrator === true) void check();
    return () => {};
  },
  draw: ({ me, memory: { checked, checking, check } }: Updates) => {
    const head = heading("screen.updates.purpose", "screen.updates.title", said("screen.updates.says"));
    if (me?.administrator !== true) return together(head, layout("note", said("screen.updates.administrators-only")));
    // One who came to administer while on this screen has had nothing checked yet, and begins it.
    const report = checked?.report ?? (checking ? { is: "waiting" as const } : null);
    return together(
      head,
      report === null ? null : section("screen.updates.running", state(report, running)),
      section(
        "screen.updates.doing",
        together(
          check === null
            ? null
            : layout(
                "acts",
                press({ label: "screen.updates.check", means: "screen.updates.check-means", does: check }),
              ),
          checked === null ? null : layout("small", said("screen.updates.checked"), space, moment(checked.at)),
          report === null ? null : state(report, parts),
        ),
        { means: "screen.updates.doing-means" },
      ),
      section("screen.updates.newer", layout("note", said("screen.updates.newer-untold"))),
    );
  },
};
