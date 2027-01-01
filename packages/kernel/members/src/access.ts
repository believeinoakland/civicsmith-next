// Telling the administrators of each act that gave someone access, and them and the one concerned of each administrator
// who is none any more: read, when an item is asked for, from the rows those acts leave.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemHold, registerItemProducer } from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import * as H from "./handles.ts";
import { accept, refuse } from "./outcome.ts";
import { type MemberRow, Members } from "./state.ts";
import { DOORS, INVITATIONS, MEMBER_EVENTS, PACKAGE_NAME } from "./tables.ts";

/** How long an act is told, in milliseconds: long enough for somebody who is away some weeks. */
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

// canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
function declaredEnded(): typeof C.ADMINISTRATOR_ENDED_ITEMS {
  const ended = declareItemKind<C.AdministratorEndedCode>({
    owner: PACKAGE_NAME,
    name: "administrator_ended",
    id: "access-2",
    class: "noticed",
    setAside: false,
    aboutBody: false,
    machineWork: false,
    says: [
      "voted_out",
      "stepped_down",
      "you_voted_out",
      "you_stepped_down",
      "only_administrator",
      "vote_reason",
      "vote_reason_expunged",
    ],
  });
  if (!ended.ok) throw new TypeError(`members: its kind of item is refused (${ended.code})`);
  return Object.freeze([ended.value] as const);
}

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const ACCESS_ITEMS: C.AccessItemKinds = declared();
// canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
export const ADMINISTRATOR_ENDED_ITEMS: typeof C.ADMINISTRATOR_ENDED_ITEMS = declaredEnded();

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

/** What gave someone access since the instant given, the latest first. An invitation withdrawn gives none any more; one
 *  that was used, or ran out, is told still. */
function actsSince(auth: Members, since: Instant): readonly Act[] {
  const text = String;
  const invited = auth.rows(
    sql`SELECT * FROM ${INVITATIONS} WHERE through = 'invitation' AND administrator = 0 AND state <> 'withdrawn'
      AND made_at > ${since}`,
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

/** Each member who ceased to administer since the instant given and administers no more, by the last time they did, the
 *  latest first: all of them as an administrator reads it, and as anybody else their own alone. The reason of the vote is
 *  in the item of the one voted out, and in no other. */
// canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
function endedFor(auth: Members, reader: MemberRow, since: Instant): readonly Item<C.AdministratorEndedCode>[] {
  const told = new Set<string>();
  const ends = auth.rows(
    sql`SELECT entry, member, event, reason, at FROM ${MEMBER_EVENTS}
      WHERE event IN ('administrator_removed', 'stepped_down') AND at > ${since}
      ORDER BY at DESC, coalesce(place, write_order) DESC`,
  );
  // Of all the ends, told to this reader or not, only the latest can be what left one administrator.
  const alone = auth.administrators().length === 1 ? ends[0]?.entry : undefined;
  return ends.flatMap((row): readonly Item<C.AdministratorEndedCode>[] => {
    const member = row.member as Actor;
    const isOwn = member === reader.member;
    if (told.has(member) || !(isOwn || reader.administrator) || auth.member(member)?.administrator !== false) return [];
    told.add(member);
    const isVote = row.event === "administrator_removed";
    const code = isOwn ? (isVote ? "you_voted_out" : "you_stepped_down") : isVote ? "voted_out" : "stepped_down";
    const summary = { code, values: { who: member } } as const;
    const about = { kind: "member", id: member as string as Id<string> };
    return [
      {
        kind: ADMINISTRATOR_ENDED_ITEMS[0],
        key: String(row.entry),
        subject: { ...about, title: member },
        instances: [],
        case: "installation",
        summary,
        detail: isOwn
          ? !isVote
            ? summary
            : row.reason === null
              ? { code: "vote_reason_expunged", values: {} }
              : { code: "vote_reason", values: { reason: String(row.reason) } }
          : row.entry === alone
            ? { code: "only_administrator", values: {} }
            : summary,
        basis: { rests: [about], derivation: null },
        door: null,
        options: [],
        raised: { at: row.at as Instant },
        deadline: null,
        // By name, since it asks nothing of the administrators together.
        addressed: [{ to: "member", member: reader.member }],
      },
    ];
  });
}

/** What a producer tells whoever asks, of what came about since the instant given. */
export type Told = (auth: Members, reader: MemberRow, since: Instant) => readonly Item[];

/** Registers a producer that tells an active member, in their own session, what came about of late. */
export function telling(
  root: C.MembersRoot,
  items: ItemHold,
  name: string,
  raises: typeof C.ACCESS_ITEMS | typeof C.ADMINISTRATOR_ENDED_ITEMS | typeof C.COVER_GIVEN_ITEMS,
  told: Told,
): ReturnType<typeof C.registerAccessItems> {
  const auth = Members.of(root);
  return registerItemProducer(items, {
    name,
    raises,
    read: async (ctx, after, limit) => {
      const session = auth.session(ctx);
      if (!session.ok) return accept({ items: [], next: null });
      const all = told(auth, session.value.member, auth.before(TOLD));
      const from = after === null ? 0 : all.findIndex(({ key }) => key === after) + 1;
      if (after !== null && from === 0) return refuse("position_unknown" as ForeignCode);
      const page = all.slice(from, from + limit);
      return accept({ items: page, next: from + limit < all.length ? (page.at(-1)?.key ?? null) : null });
    },
  });
}

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const registerAccessItems: typeof C.registerAccessItems = (root, items) =>
  telling(root, items, "access_given", ACCESS_ITEMS, (auth, reader, since) =>
    reader.administrator ? actsSince(auth, since).map(itemOf) : [],
  );

// canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
export const registerAdministratorEndedItems: typeof C.registerAdministratorEndedItems = (root, items) =>
  telling(root, items, "administrator_ended", ADMINISTRATOR_ENDED_ITEMS, endedFor);
