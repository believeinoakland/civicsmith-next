// What a capture came to: a new document, one held already, one still under way, or nothing and why.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { AlreadyHeld, Captured } from "@civicsmith/intake-capture";
import type { FileSafetyShown } from "@civicsmith/intake-file-safety";
import type { CaptureRequest, GoingOn, NotCaptured } from "@civicsmith/intake-gathering";
import {
  called,
  fold,
  identifier,
  layout,
  link,
  list,
  moment,
  type Phrase,
  paragraph,
  type Reading,
  row,
  said,
  screenAddress,
  strong,
  together,
  turnedAway,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { AT, documentAt, gradeOf, sizeOf } from "./parts.ts";

const space = called(" ");

/** What the safety check says of a file that was just added, where it says anything to know at once: that it is held back,
 *  and why; or that the check hasn't ended, or couldn't clear it. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
function checkedSo(safety: Reading<FileSafetyShown | undefined>, document: string): View | null {
  if (safety.is !== "read" || safety.value === undefined) return null;
  const { use } = safety.value;
  if (use.use !== "held") return null;
  const isFound = use.why === "scan_hold";
  const isAwaited = use.why === "awaiting_scan";
  return row({
    mark: withIcon(isAwaited ? "clock" : "refused"),
    words: strong(
      said(isFound ? "screen.add.held-back" : isAwaited ? "screen.add.not-checked" : codeWord("file-safety", use.why)),
    ),
    beneath: said(isFound ? "screen.add.held-back-says" : "screen.add.not-checked-says"),
    end: link(screenAddress(AT.file, { subject: document }), said("screen.file.see")),
  });
}

/** A document that was brought in, or was held already. */
// canon:047g5p — Re-capturing a held document creates an observation, not a new document
export function broughtIn(
  came: Captured | AlreadyHeld,
  safety: Reading<FileSafetyShown | undefined> | null = null,
): View {
  const open = documentAt(came.document);
  if (came.outcome === "already_held")
    return layout(
      "sheet",
      row({
        mark: withIcon("accepted"),
        words: strong(said("screen.intake.already-held")),
        beneath: [gradeOf(came.grade, true), said(codeWord("capture", came.confirmed))],
        end: open,
      }),
    );
  const { page, earlier } = came;
  const missing = page === null ? 0 : page.partsNotHeld.reduce((all, { count }) => all + count, 0);
  return layout(
    "sheet",
    row({
      mark: withIcon("accepted"),
      words: strong(said("screen.intake.captured")),
      beneath: gradeOf(came.grade, true),
      says: said("screen.intake.waits-in-held"),
      end: open,
    }),
    safety === null ? null : checkedSo(safety, came.document),
    missing === 0
      ? null
      : row({
          mark: withIcon("refused"),
          words: said({ key: "screen.intake.parts-missing", values: { count: missing } }),
        }),
    page === null || page.outstanding === 0
      ? null
      : row({
          mark: withIcon("clock"),
          words: said({ key: "screen.intake.parts-coming", values: { count: page.outstanding } }),
        }),
    earlier === null
      ? null
      : row({
          mark: withIcon("changed"),
          words: said("screen.intake.reads-differently"),
          end: documentAt(earlier, "screen.intake.open-earlier"),
        }),
  );
}

/** A capture that goes on by itself, or waits. `goesOn` says where it stands meanwhile. */
export const goingOn = (
  { doing, until, browser }: Pick<GoingOn, "doing" | "until" | "browser">,
  goesOn: Phrase = "screen.intake.goes-on",
): View =>
  layout(
    "sheet",
    row({
      mark: withIcon("clock"),
      words: strong(said(codeWord("gathering", doing))),
      beneath: [
        until === null ? null : together(said("screen.intake.until"), space, moment(until)),
        browser === null ? null : said(codeWord("fetch", browser)),
      ],
      says: said(doing === "needs_login" ? "screen.intake.needs-sign-in" : goesOn),
    }),
  );

const GATHERING = "@civicsmith/intake-gathering" as never;
/** Why nothing was brought in, whether the source was asked or not; what could be done next; and, folded under `name`,
 *  each route that was tried. `bring` is the way to bring the file in oneself, where the screen has one. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function broughtNothing(
  refusal: NonNullable<CaptureRequest["refusal"]>,
  name: string,
  bring: ViewPart = null,
): View {
  if (typeof refusal === "string") return turnedAway(said(codeWord("fetch", refusal)));
  const { why, reason, status, until, statedBytes, limitBytes, target, unprotected, tried, next }: NotCaptured =
    refusal;
  const reasoned = reason === null || reason === why ? null : foreignCodeWord(GATHERING, reason);
  // Signing in at a source can't be begun here, so it is no way on that is offered.
  const brings = bring !== null && next.some(({ step }) => step === "upload");
  const ways = next.filter(({ step }) => step !== "sign_in" && !(brings && step === "upload"));
  return together(
    turnedAway(
      strong(said("screen.intake.brought-nothing")),
      space,
      said(codeWord("gathering", why)),
      reasoned === null ? null : [space, said(reasoned)],
      status === null ? null : [space, said({ key: "screen.intake.status", values: { status: String(status) } })],
      statedBytes === null ? null : [space, said("screen.intake.stated-size"), space, sizeOf(statedBytes), called(".")],
      limitBytes === null ? null : [space, said("screen.intake.limit-size"), space, sizeOf(limitBytes), called(".")],
      target === null ? null : [space, said("screen.intake.led-to"), space, identifier(target)],
      until === null ? null : [space, said("screen.intake.asked-again-from"), space, moment(until), called(".")],
      unprotected === true ? [space, said("screen.intake.unprotected-answer")] : null,
    ),
    ways.length === 0 && !brings
      ? null
      : together(
          paragraph(said("screen.intake.what-next")),
          list(
            ways.map((way) => [
              said(codeWord("fetch", way.step)),
              way.step === "wait" ? [called(": "), moment(way.until)] : null,
            ]),
          ),
          brings ? layout("acts", bring) : null,
        ),
    tried.length === 0
      ? null
      : fold(
          `tried-${name}`,
          "screen.intake.tried",
          list(
            tried.map(({ route, outcome, at }) => [
              said(codeWord("fetch", route)),
              called(": "),
              said(codeWord("fetch", outcome)),
              space,
              moment(at),
            ]),
          ),
        ),
  );
}
