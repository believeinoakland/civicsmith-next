// What stands below the way of adding a document by its address: what the member asked to have captured, and the
// sign-ins kept for them at sources.

import { codeWord } from "@civicsmith/edge-words";
import type { CaptureRequest } from "@civicsmith/intake-gathering";
import type { SourceLogin } from "@civicsmith/intake-member-sign-ins";
import {
  act,
  called,
  empty,
  identifier,
  layout,
  moment,
  paragraph,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Adding } from "./adding.ts";
import { bringIt } from "./address.ts";
import { broughtNothing } from "./came.ts";
import { OPS } from "./ops.ts";
import { documentAt, turning } from "./parts.ts";

type IconName = Parameters<typeof withIcon>[0];
const MARKS: Readonly<Record<CaptureRequest["state"], IconName>> = {
  waiting: "clock",
  working: "clock",
  needs_login: "clock",
  captured: "accepted",
  refused: "refused",
  expired: "refused",
  paused: "clock",
  withdrawn: "close",
};
/** Where a request may still be stopped: something of it is not done. */
const underWay = ({ state: stands, outstanding }: CaptureRequest): boolean =>
  stands === "waiting" ||
  stands === "working" ||
  stands === "needs_login" ||
  (stands === "captured" && outstanding > 0);

function asker({ askedBy }: CaptureRequest, me: string): View {
  if (askedBy.by !== "member") return said(codeWord("gathering.asked-by.by", askedBy.by));
  return askedBy.member === me
    ? said("screen.add.asked-by-you")
    : said({ key: "screen.add.asked-by", values: { member: askedBy.member } });
}

function requested(view: Adding, one: CaptureRequest): View {
  const { request, address, asked, state: stands, until, browser, document, outstanding, refusal, expires } = one;
  const mine = one.askedBy.by === "member" && one.askedBy.member === view.me?.member;
  // One whose source asks for a sign-in goes on only with one, which can't be begun here.
  const again = mine && stands === "refused";
  return row({
    key: request,
    mark: withIcon(MARKS[stands]),
    words: strong(identifier(address)),
    beneath: [
      said(codeWord("gathering", stands)),
      asker(one, view.me?.member ?? ""),
      moment(asked),
      until === null ? null : together(said("screen.intake.until"), called(" "), moment(until)),
      outstanding === 0 ? null : said({ key: "screen.add.outstanding", values: { count: outstanding } }),
      browser === null ? null : said(codeWord("fetch", browser)),
      expires === null ? null : together(said("screen.add.expires"), called(" "), moment(expires)),
    ],
    says: [
      stands === "needs_login" ? said("screen.intake.needs-sign-in") : null,
      stands === "paused" ? said("screen.add.paused-asker") : null,
      refusal === null ? null : broughtNothing(refusal, request, bringIt(view, request)),
      layout(
        "acts",
        again ? act(OPS.retryCaptureRequest, { on: request, args: () => ({ request, signIn: null }) }) : null,
        stands === "paused" ? act(OPS.takeOverCaptureRequest, { on: request, args: () => ({ request }) }) : null,
        underWay(one)
          ? act(OPS.withdrawCaptureRequest, { on: request, args: () => ({ request }), tone: "quiet" })
          : null,
      ),
    ],
    ...(document !== null && { end: documentAt(document) }),
  });
}

/** Every request the member may read, the newest first, and where each stands. */
// canon:y550ez — Add
export const requests = (view: Adding): View | null =>
  view.readings.requests === undefined
    ? null
    : section(
        "screen.add.requests",
        together(
          layout("small", said("screen.add.requests-says")),
          state(
            view.readings.requests,
            ({ items, next }) =>
              together(
                layout("sheet", ...items.map((one) => requested(view, one))),
                turning("requests", view.memory.turned, next, (turned) => view.remember({ turned })),
              ),
            {
              none: ({ items }) => items.length === 0 && view.memory.turned.length === 0,
              empty: empty("screen.add.requests-none"),
            },
          ),
        ),
      );

function kept({ site, whose, kind, charge, since, used, asksAgain, saved }: SourceLogin): View {
  const place = { site, whose };
  const key = `${site} ${whose}`;
  return row({
    key,
    mark: withIcon(asksAgain ? "clock" : "accepted"),
    words: strong(identifier(site)),
    beneath: [
      said(codeWord("fetch", whose)),
      said(codeWord("fetch.login-kind", kind)),
      together(said("screen.add.kept-since"), called(" "), moment(since)),
      together(said("screen.add.last-used"), called(" "), moment(used)),
    ],
    says: [
      asksAgain ? said("screen.add.asks-again") : null,
      charge === null ? null : paragraph(said("screen.add.charges"), called(" "), called(charge)),
      layout(
        "acts",
        act(OPS.withdrawSourceLogin, { key, args: () => place }),
        saved && kind === "page" ? act(OPS.forgetSavedPassword, { key, args: () => place }) : null,
        whose === "team" ? act(OPS.giveUpTeamAccount, { key, args: () => ({ site }) }) : null,
      ),
    ],
  });
}

/** The sign-ins kept for this member at sources, which nobody else is told of. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export const logins = ({ readings }: Adding): View | null =>
  readings.logins === undefined
    ? null
    : section(
        "screen.add.logins",
        together(
          layout("small", said("screen.add.logins-says")),
          state(readings.logins, (all) => layout("sheet", ...all.map(kept)), {
            none: (all) => all.length === 0,
            empty: empty("screen.add.logins-none"),
          }),
        ),
      );
