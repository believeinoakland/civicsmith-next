// Starting the public door: each op bound to its handler, the three consumers and the one producer registered.
import type { JsonValue, Outcome, Refused, Sha256Hex } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Handler, type Nature, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type {
  NotAnAdministrator,
  PublicRead,
  PublicReadStart,
  RegistrationRefused,
  SetTo,
  TeamAccount,
  TextRefused,
} from "../contract.ts";
import { CHECKS_SHOWN, check, checksOf, claimOf, claimShown, hostOf, publicDomain } from "./domain.ts";
import { accountOf, historyOf, holdLogo, IDENTITY_LIMITS, identityOf, type Setting, set, textHolds } from "./face.ts";
import { domainItems } from "./items.ts";
import { Kernel } from "./kernel.ts";
import { publicKeys } from "./keys.ts";
import { logoFrom } from "./logo.ts";
import * as ops from "./ops.ts";
import { accept, refuse } from "./outcome.ts";
import { OUTSIDE, type Outside } from "./outside.ts";
import * as pages from "./pages.ts";
import { publicSeals } from "./seals.ts";

type Started = Outcome<PublicRead, RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }>;

// canon:y830vm — An administrator's powers beyond membership, and nothing else
const administers = (ctx: CallContext): Outcome<true, NotAnAdministrator> =>
  ctx.sight.administers ? accept(true) : refuse("not_an_administrator");

/** Sets one text of the public face, once the caller is seen to administer and the text to be one that may be set. */
function setText(kernel: Kernel, setting: Setting, most: number, lines: "one_line" | "any_lines") {
  return (ctx: CallContext, given: string | null): Outcome<true, NotAnAdministrator | TextRefused> => {
    const admin = administers(ctx);
    if (!admin.ok) return admin;
    if (given !== null && !textHolds(given, most, lines)) return refuse("text_refused");
    set(kernel, setting, given, ctx.caller);
    return accept(true);
  };
}

/** Whether every text of an account is one that may be set. */
function accountHolds({ kinds, focus, why }: TeamAccount): boolean {
  const { accountItems, accountText, accountWhy } = IDENTITY_LIMITS;
  const own = (kinds ?? []).flatMap((kind) => (typeof kind === "string" ? [] : [kind.inItsWords]));
  return (
    (kinds ?? []).length <= accountItems &&
    (focus ?? []).length <= accountItems &&
    [...own, ...(focus ?? [])].every((one) => textHolds(one, accountText, "one_line")) &&
    (why === null || textHolds(why, accountWhy, "any_lines"))
  );
}

const limitHolds = (limit: number): boolean =>
  Number.isSafeInteger(limit) && limit >= 1 && limit <= pages.PUBLIC_PAGE_MOST;

export const startPublicRead = (start: PublicReadStart): Started => startWith(start, OUTSIDE);

/** Starts it with other stand-ins for the packages it asks of the world outside the published scope, so that a test
 *  can be a domain that answers anything. */
export function startWith(start: PublicReadStart, outside: Outside): Started {
  const kernel = new Kernel(start, outside);
  let refusal: Refused<RegistrationRefused, { readonly kernel: string; readonly kernelCode: string }> | null = null;
  const settled = (from: string, outcome: Outcome<unknown, string, object>): void => {
    if (!outcome.ok && refusal === null)
      refusal = refuse("registration_refused", { kernel: from, kernelCode: outcome.code });
  };
  const provide = <A, T extends JsonValue, C extends string, N extends Nature>(
    op: Op<A, T, C, N>,
    handler: Handler<A, T, C>,
  ): void => settled("kernel-ops", provideOp(start.ops, op, handler, null, null));

  // ---- the public face ----

  const setName = setText(kernel, "display_name", IDENTITY_LIMITS.displayName, "one_line");
  provide(ops.setDisplayName, async (ctx, { name }) => {
    const done = setName(ctx, name);
    return done.ok ? accept(identityOf(kernel)) : done;
  });
  const setStake = setText(kernel, "stake", IDENTITY_LIMITS.stake, "any_lines");
  provide(ops.declareStake, async (ctx, { says }) => {
    const done = setStake(ctx, says);
    return done.ok ? accept(identityOf(kernel)) : done;
  });
  // canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
  provide(ops.showAccount, async (ctx, { account, warned }) => {
    const admin = administers(ctx);
    if (!admin.ok) return admin;
    if (!warned) return refuse("warning_unshown");
    if (!accountHolds(account)) return refuse("text_refused");
    set(kernel, "account", JSON.stringify(account), ctx.caller);
    return accept({ account });
  });
  provide(ops.takeAccountOff, async (ctx) => {
    const admin = administers(ctx);
    if (!admin.ok) return admin;
    set(kernel, "account", null, ctx.caller);
    return accept({ account: null });
  });
  provide(ops.setLogo, async (ctx, { picture }) => {
    const admin = administers(ctx);
    if (!admin.ok) return admin;
    if (picture === null) set(kernel, "logo", null, ctx.caller);
    else {
      const logo = await logoFrom(picture);
      if (!logo.ok) return logo;
      const { media, bytes, sha256 } = logo.value;
      set(kernel, "logo", sha256, ctx.caller, (tx) => holdLogo(tx, sha256, media, bytes));
    }
    return accept(identityOf(kernel));
  });

  // ---- the domain ----

  provide(ops.claimDomain, async (ctx, { host: given }) => {
    const admin = administers(ctx);
    if (!admin.ok) return admin;
    const host = given === null ? null : hostOf(kernel, given);
    if (given !== null && host === null) return refuse("domain_malformed");
    set(kernel, "domain", host, ctx.caller);
    const claim = claimOf(kernel);
    const unasked = claim === null ? null : await check(kernel, claim);
    return accept({ claim: claimShown(kernel), unasked });
  });
  provide(ops.checkDomain, async (ctx) => {
    const admin = administers(ctx);
    if (!admin.ok) return admin;
    const claim = claimOf(kernel);
    if (claim === null) return refuse("domain_unclaimed");
    const unasked = await check(kernel, claim);
    const shown = claimShown(kernel);
    return shown === null ? refuse("domain_unclaimed") : accept({ claim: shown, unasked });
  });
  provide(ops.identitySettings, async () => {
    const claim = claimOf(kernel);
    return accept({
      shown: identityOf(kernel),
      account: accountOf(kernel),
      origin: start.origin(),
      domain: claimShown(kernel),
      checks: claim === null ? [] : checksOf(kernel, claim.place, CHECKS_SHOWN).map(({ check: its }) => its),
      history: {
        displayName: historyOf(kernel, "display_name"),
        stake: historyOf(kernel, "stake"),
        account: historyOf(kernel, "account").map(
          ({ to, ...set }): SetTo<TeamAccount> => ({
            ...set,
            to: to === null ? null : (JSON.parse(to) as TeamAccount),
          }),
        ),
        logo: historyOf(kernel, "logo") as readonly SetTo<Sha256Hex>[],
        domain: historyOf(kernel, "domain"),
      },
    });
  });

  // ---- the public reads ----

  // canon:gpxv9c — The public reads need no credential and are answered from the published record only
  provide(ops.readTeamPage, async () => accept(pages.teamPage(kernel)));
  provide(ops.listCases, async (_, { project, after, limit }) =>
    limitHolds(limit) ? pages.casesPage(kernel, project, after, limit) : refuse("limit_refused"),
  );
  provide(ops.readCase, async (_, { case: of, edition }) => pages.casePage(kernel, of, edition));
  provide(ops.readCaseWords, async (_, { case: of, edition, from }) => pages.caseWords(kernel, of, edition, from));
  provide(ops.readPublishedFinding, async (_, { question, after, limit }) =>
    limitHolds(limit) ? pages.findingPage(kernel, question, after, limit) : refuse("limit_refused"),
  );
  provide(ops.readDocket, async (_, { case: of, after, limit }) =>
    limitHolds(limit) ? pages.docketPage(kernel, of, after, limit) : refuse("limit_refused"),
  );
  provide(ops.readDocketEntry, async (_, { case: of, entry }) => pages.entryPage(kernel, of, entry));
  provide(ops.readOpenedSeals, async (_, { case: of, edition, after, limit }) =>
    limitHolds(limit) ? pages.sealsPage(kernel, of, edition, after, limit) : refuse("limit_refused"),
  );
  provide(ops.checkFingerprint, async (_, { sha256 }) => {
    const digest = ops.digestOf(sha256);
    return digest === null ? refuse("arguments_malformed") : accept(pages.fingerprintPage(kernel, digest));
  });
  provide(ops.readCheckerPage, async () => accept(pages.checkerPage(kernel)));

  // ---- the consumers, and the item ----

  for (const consumer of [publicKeys(kernel), publicSeals(kernel), publicDomain(kernel)])
    settled("kernel-scheduler", registerConsumer(start.scheduler, consumer));
  settled("kernel-notice", registerItemProducer(start.items, domainItems(kernel)));
  return refusal ?? accept(kernel as unknown as PublicRead);
}
