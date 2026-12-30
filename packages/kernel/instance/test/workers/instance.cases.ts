// Instance in workerd, over a real store and ops kernel: the team written once, the profiles chosen at install and
// kept by an update, the team's zone and fiscal year, who it says it is, and the report asked of the runtime at every call.
import assert from "node:assert/strict";
import { get, governingZone, list as heldProfiles, type ProfileId } from "@civicsmith/found-jurisdictions";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog, itemReader, readItems } from "@civicsmith/kernel-notice";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  type DoorRequest,
  type PackageOps,
  type ResolvedCaller,
  registerAssistantGate,
  registerClassResolver,
  registerPasswordCheck,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
  serve,
} from "@civicsmith/kernel-ops";
import {
  append,
  bindPackage,
  declareTable,
  type MigratingTable,
  openStore,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  purge,
  registerHoldCheck,
  type Statement,
  type Store,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  BAR_REASON_MAX,
  chooseProfiles,
  type DeadlineRule,
  type GivenDescription,
  INSTANCE_PACKAGE,
  type InstanceRoot,
  installInstance,
  OWN_KIND_MAX,
  type PartReport,
  type PartsProbe,
  PLACE_ITEMS,
  PLACE_NAME_MAX,
  profiles,
  profilesReader,
  type RecordsHelp,
  recordTeam,
  registerPlaceItems,
  setTeamDefaultBar,
  setTeamDescription,
  setTeamFiscalYear,
  setTeamZone,
  startInstance,
  TEAM_FOCUS_MAX,
  TEAM_FOCUSES_MAX,
  TEAM_KINDS,
  TEAM_LANGUAGES_MAX,
  TEAM_PURPOSE_MAX,
  teamDefaultBarReader,
  teamDescriptionReader,
  teamFiscalYearReader,
  teamReader,
  teamZoneReader,
} from "../../contract.ts";

function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

const NOW = Date.UTC(2026, 11, 21, 9, 30);
const AT = "2026-12-21T09:30:00.000Z";
const STORE_NAME = value(parseStoreName("river-town"));
const actor = (name: string) => value(parseActor(name));

const HELD = heldProfiles().map((p) => p.id);
const [FIRST, SECOND] = HELD as [ProfileId, ProfileId];

// Each credential a case presents, as the resolver names it, and whether its sight administers.
const CALLERS: Readonly<Record<string, { readonly resolved: ResolvedCaller; readonly administers: boolean }>> = {
  "session-ann": {
    resolved: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-ann" as SessionId },
    administers: true,
  },
  "session-bob": {
    resolved: { caller: actor("bob"), class: "interface", actsFor: actor("bob"), session: "s-bob" as SessionId },
    administers: false,
  },
  assistant: {
    resolved: { caller: actor("assistant"), class: "assistant", actsFor: actor("ann"), session: null },
    administers: true,
  },
  scheduler: {
    resolved: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
    administers: false,
  },
  operator: {
    resolved: { caller: actor("operator"), class: "operator", actsFor: null, session: null },
    administers: false,
  },
};
const STRANGER: ResolvedCaller = { caller: actor("stranger"), class: "stranger", actsFor: null, session: null };

const PROBED: readonly PartReport[] = [
  { part: "main", build: "b-7", binding: "healthy" },
  { part: "store", build: null, binding: "unknown" },
  { part: "fleet_member", name: "file-scanner", build: "f-2", binding: "unhealthy" },
];

type World = {
  readonly store: Store;
  readonly root: InstanceRoot;
  readonly ops: ReturnType<typeof createOps<"credential_unknown", never>>;
  readonly desk: PackageOps;
  readonly probes: () => number;
};

/** A store over the case's own object, with instance bound to it and to a fresh ops kernel and started, and `desk`, a
 *  package that depends on instance. Called again on the same state, it is the instance after a restart or update. */
function world(state: DurableObjectState, report: readonly PartReport[] = PROBED): World {
  const store = value(
    openStore(state.storage, STORE_NAME, { now: () => NOW }, { fill: (b) => crypto.getRandomValues(b) }),
  );
  const own: PackageStore = value(bindPackage(store, INSTANCE_PACKAGE));
  const ops = createOps<"credential_unknown", never>({ now: () => NOW });
  value(
    registerClassResolver(ops, async (presented) => {
      if (presented === undefined) return { ok: true, value: STRANGER };
      const known = typeof presented === "string" && Object.hasOwn(CALLERS, presented) ? CALLERS[presented] : undefined;
      return known ? { ok: true, value: known.resolved } : { ok: false, code: "credential_unknown" };
    }),
  );
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(
    registerSightProducer(ops, (resolved) => {
      const administers = Object.values(CALLERS).some((c) => c.resolved.caller === resolved.caller && c.administers);
      const sight: Sight = { projects: [], skeleton: [], administers };
      return { ok: true, value: sight };
    }),
  );
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerPasswordCheck(ops, async () => ({ ok: true, value: true })));
  const hold = value(bindOpsPackage(ops, INSTANCE_PACKAGE));
  const desk = value(
    bindOpsPackage(ops, {
      name: value(parsePackageName("@civicsmith/desk")),
      scope: "head",
      tables: [],
      idKinds: [],
      dependsOn: [INSTANCE_PACKAGE.name],
    }),
  );
  let probes = 0;
  const probe: PartsProbe = async () => {
    probes += 1;
    return report;
  };
  const root = value(startInstance(own, hold, probe, { now: () => NOW }));
  return { store, root, ops, desk, probes: () => probes };
}

const request = (parts: Partial<DoorRequest>): DoorRequest => ({
  op: undefined,
  args: undefined,
  credential: undefined,
  dryRun: undefined,
  target: undefined,
  ...parts,
});

/** Asks an op through the door as the credential given (none for a stranger), with a password. */
const ask = (w: World, op: string, credential?: string, args: unknown = {}) =>
  serve(w.ops, request({ op, args, credential, password: "given" }));

const context = async (w: World, credential: string): Promise<CallContext> =>
  value(await admitCaller(w.ops, credential));

/** Who a made-up team says it is, for its members alone. */
const RIDERS = {
  kinds: ["issue_specific", "community"],
  ownKind: "a riders' union",
  focus: ["the 72 bus", "the transit agency"],
  purpose: "Because it is late.\nEvery day.",
} satisfies GivenDescription;

const over = (changed: object) => ({ ...RIDERS, ...changed });

export const Cases = casesObject({
  // canon:xvg0vd — The store's recorded producing team governs
  // canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
  "the producing team is none until an administrator records it, and every class may read it": async (state) => {
    const w = world(state);
    for (const credential of [undefined, "session-bob", "assistant", "scheduler", "operator"])
      assert.deepEqual(await ask(w, "producing_team", credential), { ok: true, value: { team: null } }, credential);
    assert.deepEqual(await ask(w, "record_team", "session-ann", { team: "river-town" }), {
      ok: true,
      value: { written: { team: "river-town" }, by: "ann", at: AT },
    });
    for (const credential of [undefined, "session-bob", "assistant", "scheduler", "operator"])
      assert.deepEqual(await ask(w, "producing_team", credential), { ok: true, value: { team: "river-town" } });
  },

  // canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
  "the team is written once: a second recording is refused, whatever slug it names, and changes nothing": async (
    state,
  ) => {
    const w = world(state);
    assert.equal((await ask(w, "record_team", "session-ann", { team: "river-town" })).ok, true);
    for (const team of ["late-town", "river-town"])
      assert.deepEqual(await ask(w, "record_team", "session-ann", { team }), { ok: false, code: "team_recorded" });
    assert.deepEqual(await call(w.desk, await context(w, "session-ann"), recordTeam, { team: "late-town" }), {
      ok: false,
      code: "team_recorded",
    });
    // A restart reads the store, never anything the install bound.
    const again = world(state);
    assert.deepEqual(await ask(again, "producing_team"), { ok: true, value: { team: "river-town" } });
  },

  // canon:a1yezp — Name the team and choose its jurisdiction profiles
  "only an administrator's own session records the team; every other caller is refused and nothing is written": async (
    state,
  ) => {
    const w = world(state);
    assert.deepEqual(await ask(w, "record_team", "session-bob", { team: "river-town" }), {
      ok: false,
      code: "not_an_administrator",
    });
    assert.deepEqual(await call(w.desk, await context(w, "session-bob"), recordTeam, { team: "river-town" }), {
      ok: false,
      code: "not_an_administrator",
    });
    assert.deepEqual(await ask(w, "record_team", "assistant", { team: "river-town" }), {
      ok: false,
      code: "assistant_fenced",
      refusedClass: "assistant",
    });
    for (const [credential, refusedClass] of [
      [undefined, "stranger"],
      ["scheduler", "scheduler"],
      ["operator", "operator"],
    ] as const)
      assert.deepEqual(await ask(w, "record_team", credential, { team: "river-town" }), {
        ok: false,
        code: "class_refused",
        refusedClass,
      });
    assert.deepEqual(await ask(w, "producing_team"), { ok: true, value: { team: null } });
  },

  "a team not given as a slug is refused before anything is written": async (state) => {
    const w = world(state);
    for (const args of [{}, { team: 7 }, null, "river-town"])
      assert.deepEqual(await ask(w, "record_team", "session-ann", args), { ok: false, code: "arguments_malformed" });
    for (const team of ["River Town", "river_town", "", "-river"])
      assert.deepEqual(await ask(w, "record_team", "session-ann", { team }), {
        ok: false,
        code: "team_slug_malformed",
      });
    // A package's `call` reaches the handler without the door's parser, and is held to the same check.
    const ann = await context(w, "session-ann");
    for (const team of ["River Town!", ""])
      assert.deepEqual(await call(w.desk, ann, recordTeam, { team }), { ok: false, code: "team_slug_malformed" }, team);
    assert.deepEqual(await ask(w, "producing_team"), { ok: true, value: { team: null } });
  },

  // canon:a1yezp — Name the team and choose its jurisdiction profiles
  "a caller who does not administer is refused as such before anything they sent is checked, in every authored op":
    async (state) => {
      const w = world(state);
      const sent = [
        ["record_team", { team: "River Town!" }],
        ["choose_profiles", { profiles: ["nowhere-profile", "nowhere-profile"] }],
        ["set_team_zone", { zone: "Mars/Olympus_Mons" }],
        ["set_team_fiscal_year", { fiscalYear: { start: "13-45", namedBy: "middle" } }],
        ["set_team_default_bar", { bar: { capture: "D", connection: null }, reason: "" }],
        ["set_team_languages", { languages: ["en US"] }],
        ["name_wanted_place", { name: "" }],
        ["set_court_notice", { tell: true }],
      ] as const;
      for (const [op, args] of sent)
        assert.deepEqual(await ask(w, op, "session-bob", args), { ok: false, code: "not_an_administrator" }, op);
      const bob = await context(w, "session-bob");
      assert.deepEqual(await call(w.desk, bob, recordTeam, { team: "River Town!" }), {
        ok: false,
        code: "not_an_administrator",
      });
      assert.deepEqual(await call(w.desk, bob, chooseProfiles, { profiles: ["nowhere-profile"] }), {
        ok: false,
        code: "not_an_administrator",
      });
      assert.deepEqual(await call(w.desk, bob, setTeamZone, { zone: "Nowhere/Town" }), {
        ok: false,
        code: "not_an_administrator",
      });
      assert.deepEqual(
        await call(w.desk, bob, setTeamFiscalYear, { fiscalYear: { start: "13-45", namedBy: "middle" } }),
        { ok: false, code: "not_an_administrator" },
      );
    },

  // canon:xvg0vd — The store's recorded producing team governs
  "the team reader reads the store afresh at every call, so a team recorded after start is read from the next call on":
    async (state) => {
      const w = world(state);
      const reader = teamReader(w.root);
      assert.equal(reader(), null);
      assert.equal((await ask(w, "record_team", "session-ann", { team: "river-town" })).ok, true);
      assert.equal(reader(), "river-town");
      assert.equal(teamReader(world(state).root)(), "river-town");
    },

  // canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
  "the install records the profiles chosen, and every later install keeps the recorded choice": async (state) => {
    const w = world(state);
    assert.deepEqual(await ask(w, "team_profiles", "session-bob"), { ok: true, value: { profiles: [] } });
    assert.deepEqual(installInstance(w.root, [SECOND, FIRST]), { ok: true, value: [SECOND, FIRST] });
    const updated = world(state);
    assert.deepEqual(installInstance(updated.root, [FIRST]), { ok: true, value: [SECOND, FIRST] });
    assert.deepEqual(await ask(updated, "team_profiles", "scheduler"), {
      ok: true,
      value: { profiles: [SECOND, FIRST] },
    });
  },

  // canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
  "choosing none at install is a choice, which an update keeps": async (state) => {
    assert.deepEqual(installInstance(world(state).root, []), { ok: true, value: [] });
    assert.deepEqual(installInstance(world(state).root, [FIRST]), { ok: true, value: [] });
    assert.deepEqual(await ask(world(state), "team_profiles", "operator"), { ok: true, value: { profiles: [] } });
  },

  "an install naming a profile not held, or one twice, is refused and records nothing": async (state) => {
    const w = world(state);
    assert.deepEqual(installInstance(w.root, [FIRST, "nowhere-profile" as ProfileId]), {
      ok: false,
      code: "profile_unknown",
    });
    assert.deepEqual(installInstance(w.root, [FIRST, FIRST]), { ok: false, code: "profile_repeated" });
    assert.deepEqual(await ask(w, "team_profiles", "session-bob"), { ok: true, value: { profiles: [] } });
    assert.deepEqual(installInstance(w.root, [FIRST]), { ok: true, value: [FIRST] });
  },

  // canon:462r48 — Where an older copy still owes recording which team produces its record, an update says so and never performs the act
  "neither the install nor an update records the producing team": async (state) => {
    installInstance(world(state).root, [FIRST]);
    installInstance(world(state).root, [FIRST]);
    assert.deepEqual(await ask(world(state), "producing_team"), { ok: true, value: { team: null } });
  },

  // canon:a1yezp — Name the team and choose its jurisdiction profiles
  "an administrator chooses the profiles in order, none allowed, and the newest choice stands, an update keeping it":
    async (state) => {
      const w = world(state);
      installInstance(w.root, [FIRST]);
      assert.deepEqual(await ask(w, "choose_profiles", "session-ann", { profiles: [SECOND, FIRST] }), {
        ok: true,
        value: { written: { profiles: [SECOND, FIRST] }, by: "ann", at: AT },
      });
      assert.deepEqual(await ask(w, "team_profiles", "assistant"), { ok: true, value: { profiles: [SECOND, FIRST] } });
      assert.equal((await ask(w, "choose_profiles", "session-ann", { profiles: [] })).ok, true);
      assert.deepEqual(await ask(w, "team_profiles", "session-ann"), { ok: true, value: { profiles: [] } });
      const updated = world(state);
      assert.deepEqual(installInstance(updated.root, [SECOND]), { ok: true, value: [] });
      assert.deepEqual(await ask(updated, "team_profiles", "session-ann"), { ok: true, value: { profiles: [] } });
    },

  // canon:a1yezp — Name the team and choose its jurisdiction profiles
  "a choice of profiles from anyone but an administrator's session is refused and changes nothing": async (state) => {
    const w = world(state);
    installInstance(w.root, [FIRST]);
    assert.deepEqual(await ask(w, "choose_profiles", "session-bob", { profiles: [SECOND] }), {
      ok: false,
      code: "not_an_administrator",
    });
    assert.deepEqual(await ask(w, "choose_profiles", "assistant", { profiles: [SECOND] }), {
      ok: false,
      code: "assistant_fenced",
      refusedClass: "assistant",
    });
    assert.deepEqual(await ask(w, "choose_profiles", "operator", { profiles: [SECOND] }), {
      ok: false,
      code: "class_refused",
      refusedClass: "operator",
    });
    assert.deepEqual(await ask(w, "team_profiles", "session-ann"), { ok: true, value: { profiles: [FIRST] } });
  },

  "a choice not a list of profile ids, or naming one not held or one twice, is refused and changes nothing": async (
    state,
  ) => {
    const w = world(state);
    for (const args of [{}, { profiles: FIRST }, { profiles: [7] }, null])
      assert.deepEqual(await ask(w, "choose_profiles", "session-ann", args), {
        ok: false,
        code: "arguments_malformed",
      });
    assert.deepEqual(await ask(w, "choose_profiles", "session-ann", { profiles: [FIRST, "nowhere-profile"] }), {
      ok: false,
      code: "profile_unknown",
    });
    assert.deepEqual(await ask(w, "choose_profiles", "session-ann", { profiles: [FIRST, FIRST] }), {
      ok: false,
      code: "profile_repeated",
    });
    // A package's call reaches the handler without the door's parser, and is held to the same checks.
    const ann = await context(w, "session-ann");
    assert.deepEqual(await call(w.desk, ann, chooseProfiles, { profiles: [SECOND, SECOND] }), {
      ok: false,
      code: "profile_repeated",
    });
    assert.deepEqual(await call(w.desk, ann, chooseProfiles, { profiles: ["nowhere-profile"] }), {
      ok: false,
      code: "profile_unknown",
    });
    assert.deepEqual(await ask(w, "team_profiles", "session-ann"), { ok: true, value: { profiles: [] } });
  },

  "a stranger is not told the profiles or the report": async (state) => {
    const w = world(state);
    for (const op of ["team_profiles", "instance_report"])
      assert.deepEqual(await ask(w, op), { ok: false, code: "class_refused", refusedClass: "stranger" }, op);
    assert.deepEqual(await call(w.desk, await context(w, "session-bob"), profiles, {}), {
      ok: true,
      value: { profiles: [] },
    });
    assert.equal(w.probes(), 0);
  },

  // canon:vkm3zt — `kernel/instance`: which team, which profiles, and the team's time zone and fiscal year
  "the team's zone is none until stated, and every class may read it": async (state) => {
    const w = world(state);
    for (const credential of [undefined, "session-bob", "assistant", "scheduler", "operator"])
      assert.deepEqual(await ask(w, "team_zone", credential), { ok: true, value: { zone: null } }, credential);
  },

  // canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
  "an administrator sets the team's zone and corrects it, as their own act, and the newest stands": async (state) => {
    const w = world(state);
    assert.deepEqual(await ask(w, "set_team_zone", "session-ann", { zone: "America/Los_Angeles" }), {
      ok: true,
      value: { written: { zone: "America/Los_Angeles" }, by: "ann", at: AT },
    });
    assert.deepEqual(await call(w.desk, await context(w, "session-ann"), setTeamZone, { zone: "UTC" }), {
      ok: true,
      value: { written: { zone: "UTC" }, by: "ann", at: AT },
    });
    assert.deepEqual(await ask(world(state), "team_zone", "scheduler"), { ok: true, value: { zone: "UTC" } });
  },

  // canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
  "a member who is not an administrator, or any other caller, cannot set the zone, and nothing changes": async (
    state,
  ) => {
    const w = world(state);
    assert.deepEqual(await ask(w, "set_team_zone", "session-bob", { zone: "UTC" }), {
      ok: false,
      code: "not_an_administrator",
    });
    assert.deepEqual(await ask(w, "set_team_zone", "assistant", { zone: "UTC" }), {
      ok: false,
      code: "assistant_fenced",
      refusedClass: "assistant",
    });
    for (const [credential, refusedClass] of [
      [undefined, "stranger"],
      ["scheduler", "scheduler"],
      ["operator", "operator"],
    ] as const)
      assert.deepEqual(await ask(w, "set_team_zone", credential, { zone: "UTC" }), {
        ok: false,
        code: "class_refused",
        refusedClass,
      });
    assert.deepEqual(await ask(w, "team_zone"), { ok: true, value: { zone: null } });
  },

  "a zone the runtime does not know, or one not given as a name, is refused and changes nothing": async (state) => {
    const w = world(state);
    for (const args of [{}, { zone: 7 }, null])
      assert.deepEqual(await ask(w, "set_team_zone", "session-ann", args), { ok: false, code: "arguments_malformed" });
    for (const zone of ["Mars/Olympus_Mons", "", "utc"])
      assert.deepEqual(
        await ask(w, "set_team_zone", "session-ann", { zone }),
        { ok: false, code: "zone_unknown" },
        zone,
      );
    assert.deepEqual(await call(w.desk, await context(w, "session-ann"), setTeamZone, { zone: "Nowhere/Town" }), {
      ok: false,
      code: "zone_unknown",
    });
    assert.deepEqual(await ask(w, "team_zone"), { ok: true, value: { zone: null } });
  },

  "a zone the team states is the one the profiles' governing zone takes": async (state) => {
    const w = world(state);
    installInstance(w.root, [FIRST]);
    assert.equal((await ask(w, "set_team_zone", "session-ann", { zone: "Europe/Berlin" })).ok, true);
    const chosen = await ask(w, "team_profiles", "session-ann");
    const zone = await ask(w, "team_zone");
    assert.ok(chosen.ok && zone.ok);
    const ids = (chosen.value as { profiles: ProfileId[] }).profiles;
    assert.equal(governingZone(ids, (zone.value as { zone: string }).zone), "Europe/Berlin");
  },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  "the team states no fiscal year until an administrator records one, and every class may read it": async (state) => {
    const w = world(state);
    for (const credential of [undefined, "session-bob", "assistant", "scheduler", "operator"])
      assert.deepEqual(
        await ask(w, "team_fiscal_year", credential),
        { ok: true, value: { fiscalYear: null } },
        credential,
      );
    assert.equal(teamFiscalYearReader(w.root)(), null);
  },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  "an administrator states the fiscal year, corrects it and withdraws it, as their own act, and the newest stands":
    async (state) => {
      const w = world(state);
      assert.deepEqual(
        await ask(w, "set_team_fiscal_year", "session-ann", { fiscalYear: { start: "07-01", namedBy: "end" } }),
        { ok: true, value: { written: { fiscalYear: { start: "07-01", namedBy: "end" } }, by: "ann", at: AT } },
      );
      assert.deepEqual(
        await call(w.desk, await context(w, "session-ann"), setTeamFiscalYear, {
          fiscalYear: { start: "10-01", namedBy: "start" },
        }),
        { ok: true, value: { written: { fiscalYear: { start: "10-01", namedBy: "start" } }, by: "ann", at: AT } },
      );
      // A restart reads the store, never anything kept from before.
      assert.deepEqual(await ask(world(state), "team_fiscal_year", "scheduler"), {
        ok: true,
        value: { fiscalYear: { start: "10-01", namedBy: "start" } },
      });
      assert.deepEqual(await ask(w, "set_team_fiscal_year", "session-ann", { fiscalYear: null }), {
        ok: true,
        value: { written: { fiscalYear: null }, by: "ann", at: AT },
      });
      assert.deepEqual(await ask(w, "team_fiscal_year"), { ok: true, value: { fiscalYear: null } });
    },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  "the fiscal-year reader reads the store afresh at every call, so a statement made after start is read from the next call on":
    async (state) => {
      const w = world(state);
      const reader = teamFiscalYearReader(w.root);
      assert.equal(reader(), null);
      assert.equal(
        (await ask(w, "set_team_fiscal_year", "session-ann", { fiscalYear: { start: "04-01", namedBy: "start" } })).ok,
        true,
      );
      assert.deepEqual(reader(), { start: "04-01", namedBy: "start" });
      assert.deepEqual(teamFiscalYearReader(world(state).root)(), { start: "04-01", namedBy: "start" });
      assert.equal((await ask(w, "set_team_fiscal_year", "session-ann", { fiscalYear: null })).ok, true);
      assert.equal(reader(), null);
    },

  // canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
  // canon:a1yezp — Name the team and choose its jurisdiction profiles
  "the readers of the profiles and of the zone answer what stands at every call, and none before anything is chosen":
    async (state) => {
      const w = world(state);
      const [chosen, zone] = [profilesReader(w.root), teamZoneReader(w.root)];
      assert.deepEqual([chosen(), zone()], [[], null]);
      const profiles = ["oakland-alameda"];
      assert.equal((await ask(w, "choose_profiles", "session-ann", { profiles })).ok, true);
      assert.equal((await ask(w, "set_team_zone", "session-ann", { zone: "America/Denver" })).ok, true);
      assert.deepEqual([chosen(), zone()], [profiles, "America/Denver"]);
    },

  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  "a member who is not an administrator, or any other caller, cannot state the fiscal year, and nothing changes":
    async (state) => {
      const w = world(state);
      const stated = { fiscalYear: { start: "07-01", namedBy: "end" } };
      assert.deepEqual(await ask(w, "set_team_fiscal_year", "session-bob", stated), {
        ok: false,
        code: "not_an_administrator",
      });
      assert.deepEqual(await call(w.desk, await context(w, "session-bob"), setTeamFiscalYear, { fiscalYear: null }), {
        ok: false,
        code: "not_an_administrator",
      });
      assert.deepEqual(await ask(w, "set_team_fiscal_year", "assistant", stated), {
        ok: false,
        code: "assistant_fenced",
        refusedClass: "assistant",
      });
      for (const [credential, refusedClass] of [
        [undefined, "stranger"],
        ["scheduler", "scheduler"],
        ["operator", "operator"],
      ] as const)
        assert.deepEqual(await ask(w, "set_team_fiscal_year", credential, stated), {
          ok: false,
          code: "class_refused",
          refusedClass,
        });
      assert.deepEqual(await ask(w, "team_fiscal_year"), { ok: true, value: { fiscalYear: null } });
    },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  "a fiscal year not given as a first day and a naming, or naming no day of the year, is refused and changes nothing":
    async (state) => {
      const w = world(state);
      for (const args of [
        {},
        null,
        { fiscalYear: "07-01" },
        { fiscalYear: { start: "07-01" } },
        { fiscalYear: { start: 701, namedBy: "start" } },
        { fiscalYear: { start: "07-01", namedBy: true } },
      ])
        assert.deepEqual(
          await ask(w, "set_team_fiscal_year", "session-ann", args),
          { ok: false, code: "arguments_malformed" },
          JSON.stringify(args),
        );
      for (const fiscalYear of [
        { start: "7-01", namedBy: "start" },
        { start: "00-10", namedBy: "start" },
        { start: "13-01", namedBy: "start" },
        { start: "02-30", namedBy: "start" },
        { start: "04-31", namedBy: "end" },
        { start: "07-00", namedBy: "end" },
        { start: "", namedBy: "end" },
        { start: "07-01", namedBy: "middle" },
        { start: "07-01", namedBy: "End" },
      ])
        assert.deepEqual(
          await ask(w, "set_team_fiscal_year", "session-ann", { fiscalYear }),
          { ok: false, code: "fiscal_year_malformed" },
          JSON.stringify(fiscalYear),
        );
      // A package's call reaches the handler without the door's parser, and is held to the same check.
      assert.deepEqual(
        await call(w.desk, await context(w, "session-ann"), setTeamFiscalYear, {
          fiscalYear: { start: "02-30", namedBy: "start" },
        }),
        { ok: false, code: "fiscal_year_malformed" },
      );
      assert.deepEqual(await ask(w, "team_fiscal_year"), { ok: true, value: { fiscalYear: null } });
    },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  "a first day of 02-29 is taken, as the profiles take a body's fiscal year": async (state) => {
    const w = world(state);
    assert.equal(
      (await ask(w, "set_team_fiscal_year", "session-ann", { fiscalYear: { start: "02-29", namedBy: "end" } })).ok,
      true,
    );
    assert.deepEqual(teamFiscalYearReader(w.root)(), { start: "02-29", namedBy: "end" });
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a store written under 1.0.0, with no fiscal-year or description table, gains them on restart, states none, and keeps the team, profiles and zone":
    async (state) => {
      // The declaration and the rows as 1.0.0 wrote them: three tables, every write naming 1.0.0.
      const declared = (name: string, key: string, create: (t: MigratingTable) => Statement) =>
        value(
          declareTable({
            name,
            mode: "append-only",
            key: [key],
            purge: "exempt",
            exportClass: "exported",
            bundleColumn: null,
            migrations: [{ step: 1, statements: (t) => [create(t)] }],
          }),
        );
      const team = declared(
        "producing_team",
        "slot",
        (t) => sql`CREATE TABLE ${t} (slot INTEGER NOT NULL, team TEXT NOT NULL, by TEXT NOT NULL)`,
      );
      const chosen = declared(
        "profile_choices",
        "step",
        (t) => sql`CREATE TABLE ${t} (step INTEGER NOT NULL, profiles TEXT NOT NULL, by TEXT NOT NULL)`,
      );
      const zones = declared(
        "team_zones",
        "step",
        (t) => sql`CREATE TABLE ${t} (step INTEGER NOT NULL, zone TEXT NOT NULL, by TEXT NOT NULL)`,
      );
      const earlier = value(
        openStore(state.storage, STORE_NAME, { now: () => NOW }, { fill: (b) => crypto.getRandomValues(b) }),
      );
      const own = value(bindPackage(earlier, { ...INSTANCE_PACKAGE, tables: [team, chosen, zones] }));
      const attribution = { producedBy: { component: INSTANCE_PACKAGE.name, version: "1.0.0" }, actor: actor("ann") };
      value(
        transact(own, attribution, (tx) => {
          value(append(tx, team, { slot: 1, team: "river-town", by: "ann" }));
          value(append(tx, chosen, { step: 1, profiles: JSON.stringify([FIRST]), by: "ann" }));
          value(append(tx, zones, { step: 1, zone: "America/Los_Angeles", by: "ann" }));
          return { ok: true, value: null };
        }),
      );

      // The same store opened under this release: the tables it lacked are migrated in, and read none.
      const w = world(state);
      assert.deepEqual(await ask(w, "team_fiscal_year", "scheduler"), { ok: true, value: { fiscalYear: null } });
      assert.equal(teamFiscalYearReader(w.root)(), null);
      assert.equal(teamDescriptionReader(w.root)(), null);
      assert.equal(teamDefaultBarReader(w.root)(), null);
      assert.deepEqual(await ask(w, "producing_team"), { ok: true, value: { team: "river-town" } });
      assert.deepEqual(await ask(w, "team_profiles", "session-ann"), { ok: true, value: { profiles: [FIRST] } });
      assert.deepEqual(await ask(w, "team_zone"), { ok: true, value: { zone: "America/Los_Angeles" } });
      assert.equal(
        (await ask(w, "set_team_fiscal_year", "session-ann", { fiscalYear: { start: "07-01", namedBy: "end" } })).ok,
        true,
      );
      assert.deepEqual(teamFiscalYearReader(world(state).root)(), { start: "07-01", namedBy: "end" });
      assert.deepEqual(await ask(w, "team_zone"), { ok: true, value: { zone: "America/Los_Angeles" } });
    },

  // canon:v74v0c — An administrator chooses the kind of team it is
  // canon:sc094c — An administrator names what it focuses on: issues, places, offices or agencies it watches
  // canon:58segb — An administrator writes in the team's own words why it exists, as long or short as it likes
  // canon:n304vg — An administrator changes any of it at any time
  "an administrator says who the team is, changes it and withdraws it, as their own act, and the newest stands": async (
    state,
  ) => {
    const w = world(state);
    const reader = teamDescriptionReader(w.root);
    assert.equal(reader(), null);
    const riders = { ...RIDERS, seenBy: "members" };
    assert.deepEqual(await ask(w, "set_team_description", "session-ann", { description: RIDERS }), {
      ok: true,
      value: { written: { description: riders }, by: "ann", at: AT },
    });
    assert.deepEqual(reader(), riders, "read afresh, and as written");
    assert.deepEqual(teamDescriptionReader(world(state).root)(), riders, "and after a restart");
    const longest = {
      kinds: [...TEAM_KINDS],
      ownKind: "🚌".repeat(OWN_KIND_MAX),
      focus: Array.from({ length: TEAM_FOCUSES_MAX }, (_, at) => String(at).padEnd(TEAM_FOCUS_MAX, "x")),
      purpose: "🚌".repeat(TEAM_PURPOSE_MAX),
    };
    assert.equal((await ask(w, "set_team_description", "session-ann", { description: longest })).ok, true);
    assert.deepEqual(reader(), { ...longest, seenBy: "members" });
    for (const nothing of [null, { kinds: [], ownKind: null, focus: [], purpose: null, seenBy: "public" }]) {
      assert.equal((await ask(w, "set_team_description", "session-ann", { description: RIDERS })).ok, true);
      assert.deepEqual(await ask(w, "set_team_description", "session-ann", { description: nothing }), {
        ok: true,
        value: { written: { description: null }, by: "ann", at: AT },
      });
      assert.equal(reader(), null);
    }
  },

  // canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
  // canon:8b7npp — An administrator chooses who sees it: members only (the default) or also the public page and the network directory
  "the team alone reads who it is, until an administrator who was warned lets the public": async (state) => {
    const w = world(state);
    const seen = async (credential?: string) => ask(w, "team_description", credential);
    const none = { ok: true, value: { description: null } };
    assert.deepEqual([await seen(), await seen("session-bob")], [none, none]);
    assert.equal((await ask(w, "set_team_description", "session-ann", { description: RIDERS })).ok, true);
    const members = { ok: true, value: { description: { ...RIDERS, seenBy: "members" } } };
    for (const credential of ["session-bob", "assistant", "scheduler", "operator"])
      assert.deepEqual(await seen(credential), members, credential);
    assert.deepEqual(await seen(), none, "the public is told what it is told of a team that said nothing");

    const open = { ...RIDERS, seenBy: "public" } as const;
    for (const description of [open, { ...open, warned: false }])
      assert.deepEqual(await ask(w, "set_team_description", "session-ann", { description }), {
        ok: false,
        code: "public_unwarned",
      });
    assert.deepEqual(await seen(), none);
    assert.equal(
      (await ask(w, "set_team_description", "session-ann", { description: { ...open, warned: true } })).ok,
      true,
    );
    assert.deepEqual(await seen(), { ok: true, value: { description: open } });
    assert.equal((await ask(w, "set_team_description", "session-ann", { description: RIDERS })).ok, true);
    assert.deepEqual(await seen(), none, "and is shown it no longer once the team says so");
  },

  // canon:xdg7jf — The team says who it is and why
  "a member who is not an administrator, or any other caller, cannot say who the team is, and nothing changes": async (
    state,
  ) => {
    const w = world(state);
    // Nothing given is checked first: a caller who does not administer is told only that.
    const unheld = { ...RIDERS, kinds: ["wizards"] };
    for (const description of [RIDERS, unheld, null])
      assert.deepEqual(await ask(w, "set_team_description", "session-bob", { description }), {
        ok: false,
        code: "not_an_administrator",
      });
    for (const [credential, code, refusedClass] of [
      ["assistant", "assistant_fenced", "assistant"],
      [undefined, "class_refused", "stranger"],
      ["scheduler", "class_refused", "scheduler"],
      ["operator", "class_refused", "operator"],
    ] as const)
      assert.deepEqual(await ask(w, "set_team_description", credential, { description: RIDERS }), {
        ok: false,
        code,
        refusedClass,
      });
    assert.equal(teamDescriptionReader(w.root)(), null);
  },

  "a description not of its form, or with a kind not offered, a blank text or one too long, is refused and changes nothing":
    async (state) => {
      const w = world(state);
      const long = (most: number) => "x".repeat(most + 1);
      const refused: readonly (readonly [string, readonly unknown[]])[] = [
        [
          "arguments_malformed",
          [
            "riders",
            {},
            { ...RIDERS, kinds: "community" },
            { ...RIDERS, focus: [7] },
            { ...RIDERS, ownKind: undefined },
            { ...RIDERS, purpose: 7 },
            { ...RIDERS, seenBy: "everyone" },
            { ...RIDERS, seenBy: "public", warned: "yes" },
          ],
        ],
        ["team_kind_unknown", [{ kinds: ["wizards"] }, { kinds: ["community", "community"] }].map(over)],
        [
          "team_text_malformed",
          [
            { ownKind: "" },
            { focus: [" \n"] },
            { focus: ["the 72 bus", "the 72 bus"] },
            { purpose: " " },
            { purpose: "\ud800" },
          ].map(over),
        ],
        [
          "team_text_over",
          [
            { ownKind: long(OWN_KIND_MAX) },
            { focus: [long(TEAM_FOCUS_MAX)] },
            { focus: Array.from({ length: TEAM_FOCUSES_MAX + 1 }, (_, at) => `place ${at}`) },
            { purpose: long(TEAM_PURPOSE_MAX) },
          ].map(over),
        ],
      ];
      for (const [code, descriptions] of refused)
        for (const description of descriptions)
          assert.deepEqual(
            await ask(w, "set_team_description", "session-ann", { description }),
            { ok: false, code },
            JSON.stringify(description).slice(0, 80),
          );
      assert.deepEqual(await ask(w, "set_team_description", "session-ann"), {
        ok: false,
        code: "arguments_malformed",
      });
      // A package's call reaches the handler without the door's parser, and is held to the same check.
      assert.deepEqual(
        await call(w.desk, await context(w, "session-ann"), setTeamDescription, {
          description: { ...RIDERS, purpose: "" },
        }),
        { ok: false, code: "team_text_malformed" },
      );
      assert.equal(teamDescriptionReader(w.root)(), null);
    },

  // canon:cwnwzn — An instance reports which build each part serves and whether its bindings are healthy
  // canon:367jtg — An instance keeps its own record current unattended, and tells the truth about what it is and what it can do
  "the report is each part's as the probe gives it, asked afresh at every call": async (state) => {
    const w = world(state);
    for (const credential of ["session-bob", "assistant", "scheduler", "operator"])
      assert.deepEqual(await ask(w, "instance_report", credential), { ok: true, value: PROBED }, credential);
    assert.equal(w.probes(), 4);
  },

  // canon:cwnwzn — An instance reports which build each part serves and whether its bindings are healthy
  "the report answers only each part, its name, its build and its binding, whatever else the probe gives": async (
    state,
  ) => {
    const carrying = [
      { part: "main", build: "b-7", binding: "healthy", token: "SECRET" },
      { part: "fleet_member", name: "file-scanner", build: "f-2", binding: "unhealthy", url: "https://secret" },
    ] as unknown as readonly PartReport[];
    assert.deepEqual(await ask(world(state, carrying), "instance_report", "session-bob"), {
      ok: true,
      value: [
        { part: "main", build: "b-7", binding: "healthy" },
        { part: "fleet_member", name: "file-scanner", build: "f-2", binding: "unhealthy" },
      ],
    });
  },

  // canon:pzvntd — Declare the evidence bar for a project; set the team's default
  // canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
  "an administrator sets the team's default bar with a reason, changes it and withdraws it, and the newest stands":
    async (state) => {
      const w = world(state);
      const read = teamDefaultBarReader(w.root);
      const standard = async (credential = "session-bob") => value(await ask(w, "team_default_bar", credential));
      assert.deepEqual([await standard(), read()], [{ standard: null }, null]);
      const set = async (bar: unknown, reason = "What the clinic files on.") =>
        ask(w, "set_team_default_bar", "session-ann", { bar, reason });
      const first = { capture: "B", connection: null };
      const kept = { standard: { bar: first, by: "ann", at: AT, reason: "What the clinic files on." } };
      assert.deepEqual(await set(first), { ok: true, value: { written: kept, by: "ann", at: AT } });
      for (const credential of ["session-bob", "assistant", "scheduler", "operator"])
        assert.deepEqual(await standard(credential), kept, credential);
      assert.deepEqual(read(), first);
      assert.equal((await ask(w, "team_default_bar")).ok, false, "a stranger is not told it");
      assert.equal((await set({ capture: null, connection: "D" }, "Every tie, for now.")).ok, true);
      assert.deepEqual(
        [read(), teamDefaultBarReader(world(state).root)()],
        Array(2).fill({ capture: null, connection: "D" }),
      );
      assert.equal((await set(null, "Each project says for itself.")).ok, true);
      assert.deepEqual([await standard(), read()], [{ standard: null }, null]);
    },

  // canon:pzvntd — Declare the evidence bar for a project; set the team's default
  "a default bar from anyone but an administrator's session, of no letter, or with no reason to keep, is refused and changes nothing":
    async (state) => {
      const w = world(state);
      const good = { bar: { capture: "A", connection: "B" }, reason: "The standard we publish at." };
      assert.equal((await ask(w, "set_team_default_bar", "session-ann", good)).ok, true);
      for (const credential of [undefined, "session-bob", "assistant", "scheduler", "operator"])
        assert.equal((await ask(w, "set_team_default_bar", credential, good)).ok, false, credential);
      const refusals: readonly (readonly [unknown, string])[] = [
        [{ ...good, reason: undefined }, "arguments_malformed"],
        [{ ...good, bar: { capture: 1, connection: null } }, "arguments_malformed"],
        [{ ...good, bar: { capture: "A" } }, "arguments_malformed"],
        [{ ...good, bar: { capture: null, connection: null } }, "bar_malformed"],
        [{ ...good, bar: { capture: "D", connection: "A" } }, "bar_malformed"],
        [{ ...good, bar: { capture: "A", connection: "E" } }, "bar_malformed"],
        [{ ...good, reason: " " }, "reason_malformed"],
        [{ ...good, reason: "half of a pair \ud83d" }, "reason_malformed"],
        [{ bar: null, reason: "" }, "reason_malformed"],
        [{ ...good, reason: "a".repeat(BAR_REASON_MAX + 1) }, "reason_malformed"],
      ];
      for (const [args, code] of refusals)
        assert.deepEqual(await ask(w, "set_team_default_bar", "session-ann", args), { ok: false, code });
      const ann = await context(w, "session-ann");
      assert.deepEqual(await call(w.desk, ann, setTeamDefaultBar, { ...good, reason: "" }), {
        ok: false,
        code: "reason_malformed",
      });
      assert.deepEqual(teamDefaultBarReader(w.root)(), good.bar);
      assert.equal(
        (await ask(w, "set_team_default_bar", "session-ann", { ...good, reason: "\u{1f600}".repeat(BAR_REASON_MAX) }))
          .ok,
        true,
        "a character of two units counts once",
      );
    },

  // canon:y1ahmd — Open “Where your team works”: choose your place, and the languages your members read
  // canon:m3fwrt — The invitee opens the invitation and first chooses their language
  "the languages an administrator states are read by everyone, an invitee among them, and may be changed and withdrawn":
    async (state) => {
      const w = world(state);
      const read = async (credential?: string) => value(await ask(w, "team_languages", credential));
      const set = (languages: unknown) => ask(w, "set_team_languages", "session-ann", { languages });
      assert.deepEqual(await read(), { languages: [] });
      assert.equal((await set(["en", "ZH-hant", "es"])).ok, true);
      for (const credential of [undefined, "session-bob", "assistant"])
        assert.deepEqual(await read(credential), { languages: ["en", "zh-Hant", "es"] }, credential);
      for (const [languages, code] of [
        ["en", "arguments_malformed"],
        [["en", 7], "arguments_malformed"],
        [["en", "en US"], "language_malformed"],
        [["es-mx", "es-MX"], "language_repeated"],
        [Array(TEAM_LANGUAGES_MAX + 1).fill("en"), "languages_over"],
      ] as const)
        assert.deepEqual(await set(languages), { ok: false, code });
      assert.deepEqual(await read(), { languages: ["en", "zh-Hant", "es"] });
      assert.equal((await set([])).ok, true);
      assert.deepEqual(await read(), { languages: [] });
    },

  // canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
  "a member is told what a court can reach once on each occasion, only while the team tells, and each knows only of themself":
    async (state) => {
      const w = world(state);
      const notice = async (credential: string) => value(await ask(w, "court_notice", credential));
      const tell = (choice: unknown) => ask(w, "set_court_notice", "session-ann", { tell: choice });
      const told = (occasion: unknown) => ask(w, "told_of_court", "session-bob", { occasion });
      const joining = { occasion: "joining", at: AT };
      assert.deepEqual(await notice("session-bob"), { tell: null, told: [] });
      assert.deepEqual(await told("joining"), { ok: false, code: "court_notice_off" }, "nobody has chosen to tell");
      assert.deepEqual(await tell("yes"), { ok: false, code: "arguments_malformed" });
      assert.equal((await tell(true)).ok, true);
      assert.deepEqual(await notice("session-bob"), { tell: true, told: [] }, "choosing tells nobody");
      for (let again = 0; again < 2; again++)
        assert.deepEqual(await told("joining"), { ok: true, value: { written: joining, by: "bob", at: AT } });
      assert.equal((await told("write_note")).ok, true);
      const both = [joining, { occasion: "write_note", at: AT }];
      assert.deepEqual(await notice("session-bob"), { tell: true, told: both });
      assert.deepEqual(await notice("session-ann"), { tell: true, told: [] });
      for (const occasion of ["", "Joining", "a b", "a".repeat(101)])
        assert.deepEqual(await told(occasion), { ok: false, code: "occasion_malformed" });
      assert.equal((await tell(false)).ok, true);
      assert.deepEqual(await told("open_question"), { ok: false, code: "court_notice_off" });
      assert.deepEqual(await notice("session-bob"), { tell: false, told: both });
    },

  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  // canon:8a58kc — Places and offices
  "a place the team doesn't find is named, and its administrators alone are told of it once Civicsmith holds one of that name":
    async (state) => {
      const w = world(state);
      const catalog = createItemCatalog();
      value(registerPlaceItems(w.root, value(bindItemPackage(catalog, INSTANCE_PACKAGE.name, PLACE_ITEMS))));
      const reader = itemReader(catalog);
      const items = async (credential: string) => {
        const reading = value(await readItems(reader, await context(w, credential), 20, new Promise<never>(() => {})));
        const [producer] = reading.producers;
        return producer?.answered === true ? producer.items : assert.fail(JSON.stringify(producer));
      };
      const places = heldProfiles();
      const real = places.find(({ test }) => !test) ?? assert.fail("no place is held");
      const madeUp = places.find(({ test }) => test) ?? assert.fail("no made-up place is held");
      assert.deepEqual(
        (value(await ask(w, "held_places", "session-bob")) as { profile: string; covers: unknown }[]).map(
          ({ profile, covers }) => [profile, covers],
        ),
        places.map(({ id, covers }) => [id, covers]),
      );

      const name = (given: unknown) => ask(w, "name_wanted_place", "session-ann", { name: given });
      const wanted = async () => value(await ask(w, "wanted_place", "session-ann"));
      assert.deepEqual(await wanted(), { wanted: null });
      assert.equal((await name("  Lake Shore ")).ok, true);
      assert.deepEqual(await wanted(), { wanted: { name: "Lake Shore", by: "ann", at: AT, held: [] } });
      assert.deepEqual(await items("session-ann"), []);
      assert.deepEqual(await ask(w, "wanted_place", "session-bob"), { ok: false, code: "not_an_administrator" });
      for (const bad of ["", " ", "two\nlines", "a".repeat(PLACE_NAME_MAX + 1), "half \ud83d"])
        assert.deepEqual(await name(bad), { ok: false, code: "place_name_malformed" });
      assert.deepEqual(await name(7), { ok: false, code: "arguments_malformed" });
      assert.equal((await name(madeUp.name)).ok, true);
      assert.deepEqual(await items("session-ann"), [], "a made-up place is nobody's");

      const covered = (real.covers[0] ?? assert.fail("it covers nothing")).toUpperCase().replaceAll(" ", "  ");
      assert.equal((await name(covered)).ok, true);
      assert.deepEqual(await wanted(), { wanted: { name: covered, by: "ann", at: AT, held: [real.id] } });
      assert.deepEqual(
        (await items("session-ann")).map(({ summary }) => summary),
        [{ code: "place_held_now", values: { place: real.name, named: covered } }],
      );
      assert.deepEqual(await items("session-bob"), []);
      assert.equal((await ask(w, "choose_profiles", "session-ann", { profiles: [real.id] })).ok, true);
      assert.deepEqual(await items("session-ann"), [], "once it is chosen there is nothing to tell");
      assert.equal((await name(null)).ok, true);
      assert.deepEqual(await wanted(), { wanted: null });
    },

  // canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
  "whom the chosen places list to turn to is answered with what each rests on, and a team with no place is told apart":
    async (state) => {
      const w = world(state);
      const turn = async () =>
        value(await ask(w, "places_to_turn_to", "session-bob")) as {
          places: string[];
          turnTo: { name: string; hours: unknown; bases: unknown }[];
        };
      assert.deepEqual(await turn(), { places: [], turnTo: [] });
      assert.equal((await ask(w, "choose_profiles", "session-ann", { profiles: HELD })).ok, true);
      const { places, turnTo } = await turn();
      assert.deepEqual(
        places,
        heldProfiles().map((one) => one.name),
      );
      const listed = HELD.flatMap((profile) =>
        (get(profile)?.pointers as { name: string; basis: string; hours?: { weekly: unknown; basis: string } }[]).map(
          ({ name, basis, hours }) => ({
            name,
            hours: hours === undefined ? null : { weekly: hours.weekly, bases: [{ profile, basis: hours.basis }] },
            bases: [{ profile, basis }],
          }),
        ),
      );
      assert.ok(listed.some(({ hours }) => hours !== null));
      assert.deepEqual(
        turnTo.map(({ name, hours, bases }) => ({ name, hours, bases })),
        listed,
      );
    },

  // canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
  // canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
  "what the places' records law asks of an office is told a member fact by fact, one the places differ on with what each says":
    async (state) => {
      const w = world(state);
      const asked = async () =>
        value(await ask(w, "records_help", "session-bob")) as {
          places: readonly string[];
          help: RecordsHelp | null;
        };
      const choose = async (profiles: readonly string[]) =>
        assert.equal((await ask(w, "choose_profiles", "session-ann", { profiles })).ok, true);
      assert.deepEqual(await asked(), { places: [], help: null });

      const blocks = HELD.map((profile) => ({
        profile,
        block: get(profile)?.records_help as any,
      }));
      const amending = blocks.find(({ block }) => block.amended !== undefined) ?? assert.fail("none is amended");
      const { profile, block } = amending;
      const bases = [{ profile, basis: block.basis }];
      const change = {
        differs: false,
        says: { from: "2027-01-01", answerDays: 10, extensionDays: 14, count: "business" },
        bases: [{ profile, basis: block.amended.basis }],
      };
      await choose([profile]);
      const alone = (await asked()).help;
      assert.deepEqual(
        [alone?.law, alone?.portal, alone?.costElectronic, alone?.change],
        [
          { differs: false, says: block.law, bases },
          { differs: false, says: block.portal, bases },
          { differs: false, says: block.citations.cost_electronic, bases },
          change,
        ],
      );

      await choose(HELD);
      const { places, help } = await asked();
      assert.equal(places.length, HELD.length);
      assert.deepEqual(help?.extension, {
        differs: true,
        places: blocks.map(({ profile, block }) => ({
          profile,
          basis: block.basis,
          says: { days: block.extra_days, citation: block.citations.extend },
        })),
      });
      // A place that says nothing of a change differs with nobody on it.
      assert.deepEqual(help?.change, change);
    },

  // canon:43wr4h — How this date was worked out
  // canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
  // canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
  "the deadline rules of the chosen places are listed for a member with what each rests on and what a profile leaves out, and a team with no place is told apart":
    async (state) => {
      const w = world(state);
      const listed = async () =>
        value(await ask(w, "deadline_rules", "session-bob")) as {
          places: readonly string[];
          rules: readonly DeadlineRule[];
        };
      assert.deepEqual(await listed(), { places: [], rules: [] });
      assert.equal((await ask(w, "choose_profiles", "session-ann", { profiles: HELD })).ok, true);
      const { places, rules } = await listed();
      assert.deepEqual(
        places,
        heldProfiles().map((one) => one.name),
      );
      assert.deepEqual(
        rules.map(({ rule, citation, bases }) => ({ rule, citation, bases })),
        HELD.flatMap((profile) =>
          (get(profile)?.deadlines as { rule: string; citation: string; basis: string }[]).map(
            ({ rule, citation, basis }) => ({ rule, citation, bases: [{ profile, basis }] }),
          ),
        ),
      );
      const of = (key: string) => rules.find(({ rule }) => rule === key) ?? assert.fail(key);
      const { citation: _, bases: __, ...answer } = of("records_answer");
      assert.deepEqual(answer, {
        rule: "records_answer",
        label: "answer to a records application",
        appliesTo: {
          what: "action_kind",
          kind: "records_request",
          label: "public records request; request under the records act",
        },
        binds: null,
        time: { amount: 5, units: "days", count: "business" },
        direction: null,
        countedFrom: { start: "received", office: null },
        onlyOn: null,
        changes: null,
        withheld: [],
        passedOver: [],
      });
      assert.deepEqual(of("records_response").changes, {
        from: "2027-01-01",
        amount: null,
        count: "business",
        citation: "Cal. Gov. Code § 7922.535(a), as amended by Stats. 2026, ch. 899",
        bases: [
          {
            profile: "oakland-alameda",
            basis: "2026-12-23 https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip",
          },
        ],
      });
      const reply = of("examiner_reply");
      assert.deepEqual(reply.appliesTo, { what: "claim" });
      assert.equal(reply.binds, "body");
      assert.deepEqual(reply.countedFrom, {
        start: "third_party",
        office: { role: "Examiner of Accounts", body: "Marlow County Audit Office" },
      });
      assert.deepEqual(of("notice_of_sitting_friday").onlyOn, ["fri", "sat"]);
    },

  // canon:ss9p66 — Proceeding
  // canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
  "the kinds of proceeding of the chosen places are listed for a member with what each rests on, and a team with no place is told apart":
    async (state) => {
      const w = world(state);
      const listed = async () => value(await ask(w, "proceeding_kinds", "session-bob"));
      assert.deepEqual(await listed(), { places: [], kinds: [] });
      assert.equal((await ask(w, "choose_profiles", "session-ann", { profiles: HELD })).ok, true);
      assert.deepEqual(await listed(), {
        places: heldProfiles().map((one) => one.name),
        kinds: HELD.flatMap((profile) =>
          (get(profile)?.proceeding_kinds as { kind: string; label: string; forum_kind: string; basis: string }[]).map(
            ({ kind, label, forum_kind, basis }) => ({
              kind,
              differs: false,
              label,
              forum: forum_kind,
              bases: [{ profile, basis }],
            }),
          ),
        ),
      });
    },

  "the response statuses of the chosen places are listed for a member with the law and the kind of action each is given for, and a team with no place is told apart":
    async (state) => {
      const w = world(state);
      const listed = async () => value(await ask(w, "response_statuses", "session-bob"));
      assert.deepEqual(await listed(), { places: [], statuses: [] });
      assert.equal((await ask(w, "choose_profiles", "session-ann", { profiles: HELD })).ok, true);
      type Listed = { status: string; label: string; citation: string; applies_to?: string; basis: string };
      assert.deepEqual(await listed(), {
        places: heldProfiles().map((one) => one.name),
        statuses: HELD.flatMap((profile) => {
          const { vocabulary, action_kinds } = get(profile) as unknown as {
            vocabulary: { response_statuses: Listed[] };
            action_kinds: { kind: string; label: string }[];
          };
          return vocabulary.response_statuses.map(({ status, label, citation, applies_to, basis }) => {
            const action = action_kinds.find(({ kind }) => kind === applies_to);
            const appliesTo = action === undefined ? null : { kind: action.kind, label: action.label };
            return {
              status,
              differs: false,
              label,
              givenBy: [{ citation, appliesTo, bases: [{ profile, basis }] }],
            };
          });
        }),
      });
    },

  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "a purge of the whole store clears neither the team, nor the profiles, nor the zone, nor the fiscal year, nor who it is, nor its default bar":
    async (state) => {
      const w = world(state);
      installInstance(w.root, [FIRST]);
      assert.equal((await ask(w, "record_team", "session-ann", { team: "river-town" })).ok, true);
      assert.equal((await ask(w, "set_team_zone", "session-ann", { zone: "UTC" })).ok, true);
      assert.equal(
        (await ask(w, "set_team_fiscal_year", "session-ann", { fiscalYear: { start: "07-01", namedBy: "end" } })).ok,
        true,
      );
      assert.equal((await ask(w, "set_team_description", "session-ann", { description: RIDERS })).ok, true);
      const bar = { capture: "B", connection: "C" };
      assert.equal((await ask(w, "set_team_default_bar", "session-ann", { bar, reason: "Ours." })).ok, true);
      value(registerHoldCheck(w.store, async () => false));
      value(await purge(w.store, STORE_NAME, { form: "whole" }));
      assert.deepEqual(await ask(w, "producing_team"), { ok: true, value: { team: "river-town" } });
      assert.deepEqual(await ask(w, "team_profiles", "session-ann"), { ok: true, value: { profiles: [FIRST] } });
      assert.deepEqual(await ask(w, "team_zone"), { ok: true, value: { zone: "UTC" } });
      assert.deepEqual(await ask(w, "team_fiscal_year"), {
        ok: true,
        value: { fiscalYear: { start: "07-01", namedBy: "end" } },
      });
      assert.equal(teamDescriptionReader(w.root)()?.purpose, RIDERS.purpose);
      assert.deepEqual(teamDefaultBarReader(w.root)(), bar);
    },

  "starting twice on one ops hold is refused, as is starting on another package's hold": (state) => {
    const store = value(
      openStore(state.storage, STORE_NAME, { now: () => NOW }, { fill: (b) => crypto.getRandomValues(b) }),
    );
    const own = value(bindPackage(store, INSTANCE_PACKAGE));
    const ops = createOps<never, never>({ now: () => NOW });
    const other = value(
      bindOpsPackage(ops, {
        name: value(parsePackageName("@civicsmith/other")),
        scope: "head",
        tables: [],
        idKinds: [],
        dependsOn: [],
      }),
    );
    const probe: PartsProbe = async () => [];
    assert.deepEqual(startInstance(own, other, probe, { now: () => NOW }), { ok: false, code: "op_not_owned" });
    const hold = value(bindOpsPackage(ops, INSTANCE_PACKAGE));
    value(startInstance(own, hold, probe, { now: () => NOW }));
    assert.deepEqual(startInstance(own, hold, probe, { now: () => NOW }), { ok: false, code: "op_name_taken" });
  },
});
