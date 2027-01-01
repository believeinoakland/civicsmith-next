// What members are told of who can get in: every administrator, of each signing key approved; and a member alone, of a
// browser their account was used from for the first time.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Item, type ItemHold, type ItemKind, registerItemProducer } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Credentials } from "./credentials.ts";
import { DAY } from "./credentials.ts";
import * as H from "./handles.ts";
import { accept, refuse } from "./outcome.ts";
import { BROWSERS, KEY_APPROVALS, KEYS, SESSIONS } from "./tables.ts";

/** How long each is told, in milliseconds: long enough for somebody who is away some weeks. */
const TOLD = 30 * DAY;

type Act = Item["options"][number];
const act = (op: object, on: Act["on"]): Act => ({ op: op as unknown as Act["op"], on });

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
function approvals(cr: Credentials, ctx: CallContext, kind: ItemKind<C.KeyItemCode>): readonly Item<C.KeyItemCode>[] {
  if (!cr.administrator(ctx).ok) return [];
  return cr
    .rows(
      sql`SELECT a.signing_key, a.member, a.by, a.at, k.status FROM ${KEY_APPROVALS} a
        JOIN ${KEYS} k ON k.signing_key = a.signing_key
        WHERE a.at > ${cr.ahead(-TOLD)} ORDER BY a.at DESC, a.signing_key`,
    )
    .map((row) => {
      const about = { kind: "signing_key", id: String(row.signing_key) as Id<string> };
      return {
        kind,
        key: `${row.signing_key} ${row.at}`,
        subject: { ...about, title: null },
        instances: [],
        case: "installation",
        summary: { code: "key_approved", values: { by: String(row.by), member: String(row.member) } },
        detail: { code: "if_not_meant", values: {} },
        basis: { rests: [about], derivation: null },
        door: null,
        options: row.status === "approved" ? [act(H.setKeyStatus, about)] : [],
        raised: { at: row.at as Instant },
        deadline: null,
        addressed: [{ to: "administrators" }],
      };
    });
}

/** What is said of a new browser, by the kind of thing it is on, where that was told. */
const NEW_ON: Readonly<Record<C.Device, C.BrowserItemCode>> = {
  phone: "new_phone",
  tablet: "new_tablet",
  computer: "new_computer",
};

// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
function browsers(
  cr: Credentials,
  ctx: CallContext,
  kind: ItemKind<C.BrowserItemCode>,
): readonly Item<C.BrowserItemCode>[] {
  const own = cr.session(ctx);
  if (!own.ok) return [];
  const { member } = own.value;
  return cr
    .rows(
      sql`SELECT b.session, b.first_at, s.device FROM ${BROWSERS} b LEFT JOIN ${SESSIONS} s ON s.session = b.session
        WHERE b.member = ${member} AND b.told = 1 AND b.first_at > ${cr.ahead(-TOLD)}
        ORDER BY b.first_at DESC, b.session`,
    )
    .map((row) => {
      const about = { kind: "sign_in", id: String(row.session) as Id<string> };
      return {
        kind,
        key: about.id,
        subject: { ...about, title: null },
        instances: [],
        case: "installation",
        summary: { code: row.device == null ? "new_browser" : NEW_ON[row.device as C.Device], values: {} },
        detail: { code: "if_not_you", values: {} },
        basis: { rests: [about], derivation: null },
        door: null,
        options: [...(cr.sessionLive(about.id) ? [act(H.endSignIn, about)] : []), act(H.changePassword, null)],
        raised: { at: row.first_at as Instant },
        deadline: null,
        addressed: [{ to: "member", member }],
      };
    });
}

/** Registers a producer of one kind that answers, a page at a time, the items given. */
function produced<Code extends string>(
  items: ItemHold,
  name: string,
  kind: ItemKind<Code>,
  read: (ctx: CallContext) => readonly Item<Code>[],
) {
  return registerItemProducer(items, {
    name,
    raises: [kind],
    read: async (ctx, after, limit) => {
      const all = read(ctx);
      const from = after === null ? 0 : all.findIndex(({ key }) => key === after) + 1;
      if (after !== null && from === 0) return refuse("position_unknown" as ForeignCode);
      const page = all.slice(from, from + limit);
      return accept({ items: page, next: from + limit < all.length ? (page.at(-1)?.key ?? null) : null });
    },
  });
}

/** Registers what tells administrators of keys approved. */
export const registerApprovals = (cr: Credentials, items: ItemHold, kind: ItemKind<C.KeyItemCode>) =>
  produced(items, "signing_keys_approved", kind, (ctx) => approvals(cr, ctx, kind));

/** Registers what tells a member of a browser not seen before. */
export const registerBrowsers = (cr: Credentials, items: ItemHold, kind: ItemKind<C.BrowserItemCode>) =>
  produced(items, "browsers_not_seen_before", kind, (ctx) => browsers(cr, ctx, kind));
