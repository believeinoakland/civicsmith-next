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
import { ADDITIONS, CANDIDATES, COVERS, INVITATIONS, MEMBERS, PACKAGE_NAME } from "./tables.ts";
import { coverOf, labelKey } from "./values.ts";

// The package's own name, which no member's handle can spell.
const SYSTEM: Actor = (() => {
  const named = parseActor(PACKAGE_NAME);
  if (!named.ok) throw new TypeError("members: the package's own name is not a name");
  return named.value;
})();

// ---- set apart ----

/** Whether a cover still stands in a member's row or an addition's, or an addition is open of somebody to invite whose
 *  cover isn't here, as in a copy put back. */
const isLeft = (auth: Members): boolean =>
  auth.one(
    sql`SELECT 1 AS held WHERE EXISTS (SELECT 1 FROM ${MEMBERS} AS m WHERE m.cover <> '')
      OR EXISTS (SELECT 1 FROM ${ADDITIONS} AS a WHERE a.cover IS NOT NULL OR (a.state = 'open' AND a.member IS NULL
        AND a.addition NOT IN (SELECT c.addition FROM ${CANDIDATES} AS c)))`,
  ) !== null;

/** Moves each cover that still stands in its member's row to `COVERS`, and that of an addition whose invitation may yet be
 *  used, or is to come, to `CANDIDATES`; empties both there; and ends an open addition of nobody that is known. All in one
 *  transaction, and nothing where nothing is left to move. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
function setApart(auth: Members): void {
  if (!isLeft(auth)) return;
  auth.write(SYSTEM, (tx) => {
    exec(
      tx,
      sql`INSERT INTO ${COVERS} (member, cover) SELECT m.member, m.cover FROM ${MEMBERS} AS m
        WHERE m.cover <> '' AND m.founder = 0 ON CONFLICT (member) DO NOTHING`,
    );
    exec(tx, sql`UPDATE ${MEMBERS} SET cover = '' WHERE cover <> ''`);
    exec(
      tx,
      sql`INSERT INTO ${CANDIDATES} (addition, cover) SELECT a.addition, a.cover FROM ${ADDITIONS} AS a
        WHERE a.cover IS NOT NULL AND (a.state = 'open' OR a.invitation IN (SELECT i.invitation
          FROM ${INVITATIONS} AS i WHERE i.state = 'open')) ON CONFLICT (addition) DO NOTHING`,
    );
    exec(tx, sql`UPDATE ${ADDITIONS} SET cover = NULL WHERE cover IS NOT NULL`);
    exec(
      tx,
      sql`UPDATE ${ADDITIONS} SET state = 'done', closed_at = ${auth.now()} WHERE state = 'open' AND member IS NULL
        AND addition NOT IN (SELECT c.addition FROM ${CANDIDATES} AS c)`,
    );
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

/** Whether somebody else has the cover here, compared without regard to case and spaces; but for who had it already by
 *  what is given of the copy it comes from. */
function isHeldByAnother(auth: Members, member: string, cover: string, had: readonly Held[] = []): boolean {
  const key = labelKey(cover);
  const before = new Set(had.filter((one) => labelKey(one.cover) === key).map((one) => one.member));
  return auth
    .everyone()
    .some(
      (one) => one.member !== member && !before.has(one.member) && one.cover !== null && labelKey(one.cover) === key,
    );
}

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

/** Gives each member named the cover a part holds of them, where they are a member here and have none, and nobody else was
 *  given that one meanwhile. Two who went by one cover when the copy was taken, as invitations let them, do again. */
function putBack(tx: Transaction, auth: Members, held: readonly Held[]): void {
  for (const { member, cover, given_by: by, given_at: at } of held) {
    const here = auth.member(member);
    if (here === null || here.cover !== null || isHeldByAnother(auth, member, cover, held)) continue;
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

/** Whether somebody else has or had the cover, as far as the record knows: one a member has, or joined by, or one that an
 *  invitation still open, or an addition of somebody to invite, holds for whoever is to come. */
// canon:c8qt8r — A cover is a distinguishing label, never a legal name
function isAnothers(auth: Members, member: Actor, cover: C.Cover): boolean {
  const key = labelKey(cover);
  const named = auth.rows(
    sql`SELECT cover FROM ${INVITATIONS} WHERE (member IS NOT NULL AND member <> ${member})
        OR (state = 'open' AND expires_at > ${auth.now()})
      UNION ALL SELECT c.cover FROM ${CANDIDATES} AS c JOIN ${ADDITIONS} AS a ON a.addition = c.addition
        WHERE a.state = 'open'`,
  );
  return isHeldByAnother(auth, member, cover) || named.some((row) => labelKey(String(row.cover)) === key);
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
      // That a pairing may be published was said of a cover they had before. That it may not stays.
      // canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
      exec(
        tx,
        sql`UPDATE ${MEMBERS} SET pairing_member = nullif(pairing_member, 1),
          pairing_administrator = nullif(pairing_administrator, 1) WHERE member = ${member}`,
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
