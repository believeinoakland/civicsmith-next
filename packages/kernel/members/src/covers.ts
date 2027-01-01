// The covers, each kept apart from its member's row, which leaves in the open: moving what was held beside it; what of
// them leaves locked, and what a part that was opened puts back; and giving one to a member who has none, which they are
// told.
import { type Id, type Instant, parseInstant } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item } from "@civicsmith/kernel-notice";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, type LockedRow, parseActor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Told, telling } from "./access.ts";
import * as args from "./args.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { accept, refuse } from "./outcome.ts";
import { exec, Members } from "./state.ts";
import { ADDITIONS, COVERS, INVITATIONS, MEMBERS, PACKAGE_NAME } from "./tables.ts";
import { coverOf, labelKey } from "./values.ts";

// The package's own name, which no member's handle can spell.
const SYSTEM: Actor = (() => {
  const named = parseActor(PACKAGE_NAME);
  if (!named.ok) throw new TypeError("members: the package's own name is not a name");
  return named.value;
})();

// ---- set apart ----

/** The additions that still name a cover though their invitation is used, or can be used no more. */
const additionsOver = (auth: Members): readonly string[] =>
  auth
    .rows(
      sql`SELECT addition FROM ${ADDITIONS} WHERE state = 'done' AND cover IS NOT NULL AND (invitation IS NULL
        OR invitation NOT IN (SELECT i.invitation FROM ${INVITATIONS} AS i WHERE i.state = 'open'))`,
    )
    .map((row) => String(row.addition));

/** Moves each cover that still stands in its member's row to `COVERS`, and empties it there, and in an addition that is
 *  over; all in one transaction, and nothing where nothing is left to move. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
function setApart(auth: Members): void {
  const over = additionsOver(auth);
  if (over.length === 0 && auth.one(sql`SELECT 1 AS held FROM ${MEMBERS} WHERE cover <> '' LIMIT 1`) === null) return;
  auth.write(SYSTEM, (tx) => {
    exec(
      tx,
      sql`INSERT INTO ${COVERS} (member, cover) SELECT m.member, m.cover FROM ${MEMBERS} AS m
        WHERE m.cover <> '' AND m.founder = 0 ON CONFLICT (member) DO NOTHING`,
    );
    exec(tx, sql`UPDATE ${MEMBERS} SET cover = '' WHERE cover <> ''`);
    for (const addition of over) exec(tx, sql`UPDATE ${ADDITIONS} SET cover = NULL WHERE addition = ${addition}`);
    return accept(true);
  });
}

export const membersRebuild: typeof C.membersRebuild = (root) => {
  const auth = Members.of(root);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    rebuild: () => {
      setApart(auth);
      return null;
    },
  };
};

// ---- locked ----

const COLUMNS = ["member", "cover", "given_by", "given_at"];

/** Whether the call is an administrator's, in a session of theirs or for them while they are away. */
function administers(auth: Members, ctx: CallContext): boolean {
  if (ctx.class !== "interface" || (ctx.session === null && !ctx.away)) return false;
  const member = auth.member(ctx.caller);
  return member?.active === true && member.administrator;
}

type Held = {
  readonly member: string;
  readonly cover: string;
  readonly given_by: string | null;
  readonly given_at: string | null;
};

/** A row of a part, or `null` where it can't be read as one. */
function heldFrom({ table, row }: LockedRow): Held | null {
  const { member, cover, given_by: by, given_at: at } = row;
  const isRead =
    table === COVERS.name &&
    Object.keys(row).length === COLUMNS.length &&
    COLUMNS.every((column) => column in row) &&
    typeof member === "string" &&
    coverOf(cover) === cover &&
    ((by === null && at === null) || (typeof by === "string" && by !== "" && parseInstant(at).ok));
  return isRead ? (row as Held) : null;
}

/** Gives each member named the cover a part holds of them, where they are a member here and have none. */
function putBack(tx: Transaction, auth: Members, held: readonly Held[]): void {
  for (const { member, cover, given_by: by, given_at: at } of held) {
    const here = auth.member(member);
    if (here === null || here.cover !== null) continue;
    exec(tx, sql`INSERT INTO ${COVERS} (member, cover, given_by, given_at) VALUES (${member}, ${cover}, ${by}, ${at})`);
  }
}

// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const membersLocked: typeof C.membersLocked = (root) => {
  const auth = Members.of(root);
  return {
    owner: PACKAGE_NAME,
    seen: (call) =>
      administers(auth, call)
        ? auth
            .rows(sql`SELECT member, cover, given_by, given_at FROM ${COVERS} ORDER BY member`)
            .map((row: Row) => ({ table: COVERS.name, key: String(row.member), row }))
        : [],
    seesAny: (call) => administers(auth, call) && auth.one(sql`SELECT 1 AS held FROM ${COVERS} LIMIT 1`) !== null,
    // No act and no purge removes a cover.
    expungings: () => 0,
    putBack: (rows) => {
      const read = rows.map(heldFrom).filter((held) => held !== null);
      auth.write(SYSTEM, (tx) => {
        putBack(tx, auth, read);
        return accept(true);
      });
      return rows.length - read.length;
    },
  };
};

// ---- given to a member who has none ----

/** Whether another member has or had the cover, as far as the record knows: one they have, or joined by. */
// canon:c8qt8r — A cover is a distinguishing label, never a legal name
function isAnothers(auth: Members, member: Actor, cover: C.Cover): boolean {
  const key = labelKey(cover);
  const joined = auth.rows(
    sql`SELECT cover FROM ${INVITATIONS} WHERE member IS NOT NULL AND member <> ${member} AND cover IS NOT NULL`,
  );
  return (
    auth.everyone().some((other) => other.member !== member && other.cover !== null && labelKey(other.cover) === key) ||
    joined.some((row) => labelKey(String(row.cover)) === key)
  );
}

// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
// canon:x29w33 — A cover is required and assigned at invitation
export const provideCovers = (auth: Members, pkg: PackageOps): Unprovided | null =>
  provide(pkg, H.giveCover, args.memberAndCover, (ctx, { member, cover }) => {
    const admin = auth.administrator(ctx);
    if (!admin.ok) return admin;
    const target = auth.member(member);
    if (target === null) return refuse("member_absent");
    if (target.cover !== null) return refuse("cover_held");
    if (isAnothers(auth, member, cover)) return refuse("cover_taken");
    const by = admin.value.member.member;
    return auth.write(by, (tx) => {
      exec(
        tx,
        sql`INSERT INTO ${COVERS} (member, cover, given_by, given_at) VALUES (${member}, ${cover}, ${by}, ${auth.now()})`,
      );
      return accept({ member });
    });
  });

// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const COVER_GIVEN_ITEMS: typeof C.COVER_GIVEN_ITEMS = (() => {
  const kind = declareItemKind<C.CoverGivenCode>({
    owner: PACKAGE_NAME,
    name: "cover_given",
    id: "access-3",
    class: "noticed",
    setAside: false,
    aboutBody: false,
    machineWork: false,
    says: ["cover_given", "cover_who_sees"],
  });
  if (!kind.ok) throw new TypeError(`members: its kind of item is refused (${kind.code})`);
  return Object.freeze([kind.value] as const);
})();

/** The cover given to the reader themself since the instant given, if one was. */
const givenTo: Told = (auth, { member }, since) =>
  auth
    .rows(
      sql`SELECT cover, given_by, given_at FROM ${COVERS} WHERE member = ${member} AND given_by IS NOT NULL
        AND given_at > ${since}`,
    )
    .map((row): Item<C.CoverGivenCode> => {
      const about = { kind: "member", id: member as string as Id<string> };
      return {
        kind: COVER_GIVEN_ITEMS[0],
        key: String(row.given_at),
        subject: { ...about, title: member },
        instances: [],
        case: "installation",
        summary: { code: "cover_given", values: { by: String(row.given_by), cover: String(row.cover) } },
        detail: { code: "cover_who_sees", values: {} },
        basis: { rests: [about], derivation: null },
        door: null,
        options: [],
        raised: { at: row.given_at as Instant },
        deadline: null,
        addressed: [{ to: "member", member }],
      };
    });

// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const registerCoverGivenItems: typeof C.registerCoverGivenItems = (root, items) =>
  telling(root, items, "cover_given", COVER_GIVEN_ITEMS, givenTo);
