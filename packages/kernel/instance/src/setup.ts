// The handlers of what a team settles as it is set up. Every value is read from the store at the moment asked.

import { get, type Profile } from "@civicsmith/found-jurisdictions";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import {
  type DryRunMismatch,
  type OpNameTaken,
  type OpNotOwned,
  type PackageOps,
  provideOp,
} from "@civicsmith/kernel-ops";
import { type Actor, append, type Clock, type PackageStore, sql } from "@civicsmith/kernel-store";
import type { CourtTold } from "../contract.ts";
import { checkLanguages, checkPlaceName } from "./checks.ts";
import { COURT_NOTICES_TABLE, COURT_TOLD_TABLE, LANGUAGES_TABLE, settled, WANTED_PLACES_TABLE } from "./declaration.ts";
import { kindsOf, rulesOf, statusesOf } from "./place-lists.ts";
import { chosenPlaces, placesHeld, turnToOf, wantedIn } from "./places.ts";
import { recordsHelpOf } from "./records-help.ts";
import {
  courtNotice,
  deadlineRules,
  heldPlaces,
  nameWantedPlace,
  placesToTurnTo,
  proceedingKinds,
  recordsHelp,
  responseStatuses,
  setCourtNotice,
  setTeamLanguages,
  teamLanguages,
  toldOfCourt,
  wantedPlace,
} from "./setup-ops.ts";
import { administers, appendNext, newest, recordedChoice, rowsOf, writing } from "./stored.ts";

/** Whether members are told what a court can reach, or `null` while no administrator has chosen. */
function isTold(store: PackageStore): boolean | null {
  const [row] = rowsOf(store, sql`SELECT tell FROM ${COURT_NOTICES_TABLE} ORDER BY write_order DESC LIMIT 1`);
  return row === undefined ? null : Number(row.tell) === 1;
}

/** The places that a view combines, as each stands alone. */
const profilesOf = ({ view }: NonNullable<ReturnType<typeof chosenPlaces>["given"]>): readonly Profile[] =>
  view.profiles.flatMap((id) => get(id) ?? []);

const tellingsOf = (store: PackageStore, member: Actor): readonly CourtTold[] =>
  rowsOf(store, sql`SELECT occasion, at FROM ${COURT_TOLD_TABLE} WHERE member = ${member} ORDER BY write_order`).map(
    (row) => ({ occasion: String(row.occasion), at: row.at as Instant }),
  );

/** Provides the ops, and returns the first refusal, or `null`. */
export function provideSetup(
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
): { readonly ok: false; readonly code: OpNotOwned | OpNameTaken | DryRunMismatch } | null {
  const now = (): Instant => instantAt(clock.now(), "millisecond");
  const provisions = [
    () => provideOp(ops, heldPlaces, async () => ({ ok: true, value: placesHeld() }), null, null),
    () =>
      provideOp(
        ops,
        wantedPlace,
        async (ctx) => {
          const admin = administers(ctx);
          return admin.ok ? { ok: true, value: { wanted: wantedIn(store) } } : admin;
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        nameWantedPlace,
        async (ctx, args) => {
          const admin = administers(ctx);
          if (!admin.ok) return admin;
          const name = args.name === null ? null : checkPlaceName(args.name);
          if (name !== null && !name.ok) return name;
          return writing(store, ctx.caller, (tx) => {
            appendNext(tx, WANTED_PLACES_TABLE, { name: name?.value ?? null, by: ctx.caller, at: now() });
            return { ok: true, value: { wanted: wantedIn(store) } };
          });
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        placesToTurnTo,
        async () => ({ ok: true, value: turnToOf(recordedChoice(store) ?? []) }),
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        deadlineRules,
        async () => {
          const { places, given } = chosenPlaces(recordedChoice(store) ?? []);
          return {
            ok: true,
            value: {
              places,
              rules: given === null ? [] : rulesOf(given, profilesOf(given)),
            },
          };
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        proceedingKinds,
        async () => {
          const { places, given } = chosenPlaces(recordedChoice(store) ?? []);
          return { ok: true, value: { places, kinds: given === null ? [] : kindsOf(given) } };
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        responseStatuses,
        async () => {
          const { places, given } = chosenPlaces(recordedChoice(store) ?? []);
          return { ok: true, value: { places, statuses: given === null ? [] : statusesOf(given) } };
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        recordsHelp,
        async () => {
          const { places, given } = chosenPlaces(recordedChoice(store) ?? []);
          return { ok: true, value: { places, help: given === null ? null : recordsHelpOf(profilesOf(given)) } };
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        teamLanguages,
        async () => {
          const text = newest(
            store,
            sql`SELECT languages FROM ${LANGUAGES_TABLE} ORDER BY write_order DESC LIMIT 1`,
            "languages",
          );
          // Written only as JSON of `checkLanguages`' answer.
          return { ok: true, value: { languages: text === null ? [] : (JSON.parse(text) as string[]) } };
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        setTeamLanguages,
        async (ctx, args) => {
          const admin = administers(ctx);
          if (!admin.ok) return admin;
          const languages = checkLanguages(args.languages);
          if (!languages.ok) return languages;
          return writing(store, ctx.caller, (tx) => {
            appendNext(tx, LANGUAGES_TABLE, { languages: JSON.stringify(languages.value), by: ctx.caller });
            return { ok: true, value: { languages: languages.value } };
          });
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        courtNotice,
        async (ctx) => ({ ok: true, value: { tell: isTold(store), told: tellingsOf(store, ctx.caller) } }),
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        setCourtNotice,
        async (ctx, { tell }) => {
          const admin = administers(ctx);
          if (!admin.ok) return admin;
          return writing(store, ctx.caller, (tx) => {
            appendNext(tx, COURT_NOTICES_TABLE, { tell: tell ? 1 : 0, by: ctx.caller });
            return { ok: true, value: { tell } };
          });
        },
        null,
        null,
      ),
    () =>
      provideOp(
        ops,
        toldOfCourt,
        async (ctx, { occasion }) => {
          if (occasion.length > 100 || !/^[a-z0-9]+(_[a-z0-9]+)*$/.test(occasion))
            return { ok: false, code: "occasion_malformed" };
          return writing(store, ctx.caller, (tx) => {
            const before = tellingsOf(store, ctx.caller).find((told) => told.occasion === occasion);
            if (before !== undefined) return { ok: true, value: before };
            // A page left open since the team stopped telling did not show the notice for the team.
            if (isTold(store) !== true) return { ok: false, code: "court_notice_off" };
            const told: CourtTold = { occasion, at: now() };
            settled(append(tx, COURT_TOLD_TABLE, { member: ctx.caller, ...told }), "an append to its own table");
            return { ok: true, value: told };
          });
        },
        null,
        null,
      ),
  ];
  for (const provide of provisions) {
    const provided = provide();
    if (provided.ok) continue;
    if (provided.code === "standing_check_mismatch") throw new TypeError("instance: a standing check was refused");
    return { ok: false, code: provided.code };
  }
  return null;
}
