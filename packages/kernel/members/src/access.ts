// Telling the administrators of each act that gave someone access: read, when an item is asked for, from the rows those
// acts leave.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemHold, registerItemProducer } from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import * as H from "./handles.ts";
import { accept, refuse } from "./outcome.ts";
import { type MemberRow, Members } from "./state.ts";
import { DOORS, INVITATIONS, MEMBER_EVENTS, PACKAGE_NAME } from "./tables.ts";

/** How long an act is told, in milliseconds: long enough for an administrator who is away some weeks. */
const TOLD = 30 * 86_400_000;

function declared(): C.AccessItemKinds {
  const kind = declareItemKind<C.AccessItemCode>({
    owner: PACKAGE_NAME,
    name: "access_given",
    id: "access-1",
    class: "noticed",
    setAside: false,
    aboutBody: false,
    machineWork: false,
    says: [
      "member_invited",
      "member_invited_by_operator",
      "member_brought_back",
      "capabilities_set",
      "join_link_opened",
      "website_key_created",
      "if_not_meant",
    ],
  });
  if (!kind.ok) throw new TypeError(`members: its kind of item is refused (${kind.code})`);
  return Object.freeze([kind.value] as const);
}

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const ACCESS_ITEMS: C.AccessItemKinds = declared();

type Act = {
  readonly entry: string;
  readonly at: Instant;
  readonly by: string;
  readonly code: C.AccessItemCode;
  /** Whom or what the act let in, and what a member reads of it, or `null` where it has no name. */
  readonly of: "member" | "invitation" | "join_link" | "website_key";
  readonly id: string;
  readonly who: string | null;
  /** The act that takes the access back, or `null` where there is nothing left to take back. */
  readonly back: { readonly description: unknown } | null;
};

/** Each event that gave access, and the act that takes it back while the member stands so that it can: an administrator is
 *  neither deactivated nor given capabilities by one administrator's act, and nobody is deactivated twice. */
const EVENTS: Readonly<
  Record<string, Pick<Act, "code" | "back"> & { readonly open: (member: MemberRow | null) => boolean }>
> = {
  reactivated: {
    code: "member_brought_back",
    back: H.deactivateMember,
    open: (member) => member?.active === true && !member.administrator,
  },
  capabilities_set: {
    code: "capabilities_set",
    back: H.setCapabilities,
    open: (member) => member?.administrator === false,
  },
};

/** What gave someone access since the instant given, the latest first. */
function actsSince(auth: Members, since: Instant): readonly Act[] {
  const text = String;
  const invited = auth.rows(
    sql`SELECT * FROM ${INVITATIONS} WHERE through = 'invitation' AND administrator = 0 AND made_at > ${since}`,
  );
  const changed = auth.rows(
    sql`SELECT entry, member, event, by, at FROM ${MEMBER_EVENTS} WHERE event IN ('reactivated', 'capabilities_set')
      AND at > ${since}`,
  );
  const opened = auth.rows(sql`SELECT door, kind, set_by, at, live FROM ${DOORS} WHERE at > ${since}`);
  const now = auth.now();
  return [
    ...invited.map((row): Act => {
      const isOpen = row.state === "open" && text(row.expires_at) > now;
      return {
        entry: text(row.invitation),
        at: row.made_at as Instant,
        by: text(row.invited_by),
        code: Number(row.by_operator) === 1 ? "member_invited_by_operator" : "member_invited",
        of: "invitation",
        id: text(row.invitation),
        who: text(row.cover),
        back: isOpen ? H.withdrawInvitation : null,
      };
    }),
    ...changed.flatMap((row): readonly Act[] => {
      const told = EVENTS[text(row.event)];
      const [member, by] = [text(row.member), text(row.by)];
      if (told === undefined) return [];
      const { code, open } = told;
      const back = open(auth.member(member)) ? told.back : null;
      return [{ entry: text(row.entry), at: row.at as Instant, by, code, of: "member", id: member, who: member, back }];
    }),
    ...opened.map((row): Act => {
      const isLink = row.kind === "join_link";
      return {
        entry: text(row.door),
        at: row.at as Instant,
        by: text(row.set_by),
        code: isLink ? "join_link_opened" : "website_key_created",
        of: isLink ? "join_link" : "website_key",
        id: text(row.door),
        who: null,
        back: Number(row.live) !== 1 ? null : isLink ? H.setJoinLink : H.withdrawWebsiteKey,
      };
    }),
  ].sort((a, b) => (a.at === b.at ? (a.entry < b.entry ? -1 : 1) : a.at < b.at ? 1 : -1));
}

function itemOf({ entry, at, by, code, of, id, who, back }: Act): Item<C.AccessItemCode> {
  const about = { kind: of, id: id as Id<string> };
  return {
    kind: ACCESS_ITEMS[0],
    key: entry,
    subject: { ...about, title: who },
    instances: [],
    case: "installation",
    summary: { code, values: { by, who } },
    detail: { code: "if_not_meant", values: {} },
    basis: { rests: [about], derivation: null },
    door: null,
    options: back === null ? [] : [{ op: back as unknown as Item["options"][number]["op"], on: about }],
    raised: { at },
    deadline: null,
    addressed: [{ to: "administrators" }],
  };
}

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export function registerAccessItems(root: C.MembersRoot, items: ItemHold): ReturnType<typeof C.registerAccessItems> {
  const auth = Members.of(root);
  return registerItemProducer(items, {
    name: "access_given",
    raises: ACCESS_ITEMS,
    read: async (ctx, after, limit) => {
      if (!auth.administrator(ctx).ok) return accept({ items: [], next: null });
      const acts = actsSince(auth, auth.before(TOLD));
      const from = after === null ? 0 : acts.findIndex(({ entry }) => entry === after) + 1;
      if (after !== null && from === 0) return refuse("position_unknown" as ForeignCode);
      const page = acts.slice(from, from + limit);
      return accept({
        items: page.map(itemOf),
        next: from + limit < acts.length ? (page.at(-1)?.entry ?? null) : null,
      });
    },
  });
}
