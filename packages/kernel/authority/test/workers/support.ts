// Helpers shared by the cases run in workerd: authority bound over the case's own storage object, an ops kernel with a
// resolver that stands for credentials', a stand-in for the seam of member secrets, and a package that depends on
// authority, through which the cases call its ops as any dependent does.
import assert from "node:assert/strict";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  type DoorRequest,
  type Nature,
  type Op,
  type ResolvedCaller,
  type RunId,
  type RunSubject,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  serve,
} from "@civicsmith/kernel-ops";
import {
  type Actor,
  bindPackage,
  openStore,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  read,
  run,
  type Statement,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import {
  AUTHORITY_PACKAGE,
  type AuthorityRoot,
  type Cover,
  claim,
  createProject,
  enroll,
  installClaim,
  inviteMember,
  inviteToProject,
  joinProject,
  type KeepAway,
  type MemberSecrets,
  type PauseKind,
  type ProjectId,
  type ProjectName,
  type ProjectSight,
  registerConfidentialReader,
  registerKeepAway,
  registerMemberSecrets,
  registerPauseReader,
  type SightCode,
  type StoodBehind,
  startAuthority,
  type WorkingCapability,
} from "../../contract.ts";
import { MEMBERS } from "../../src/tables.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

export function refusedWith<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  code: string,
  label?: string,
): void {
  assert.deepEqual(outcome.ok ? { ok: true } : { ok: false, code: outcome.code }, { ok: false, code }, label);
}

export const actor = (name: string): Actor => value(parseActor(name));

/** A clock that stands still until a case moves it. */
export function testClock(start = Date.UTC(2026, 11, 21, 9, 30)) {
  let now = start;
  return {
    now: () => now,
    advance(milliseconds: number) {
      now += milliseconds;
    },
  };
}

export const DAY = 86_400_000;

/** A claim's attempt that nothing counts. */
export const UNCOUNTED: MemberSecrets["claiming"] = () => ({
  ok: true,
  value: { accepted: () => undefined, unjudged: () => undefined },
});

/** A stand-in for the seam `kernel/credentials` registers: passwords kept by handle, a short one refused as weak; and
 *  each claim's attempt noted as it is told to the seam, or refused while `claims.paused`. */
export function standInSecrets() {
  const kept = new Map<string, string>();
  const claims = { paused: false, told: [] as string[] };
  const secrets: MemberSecrets = {
    keep: async (member, presented) => {
      if (typeof presented !== "string" || presented.length < 12) return { ok: false, code: "password_weak" };
      kept.set(member, presented);
      return { ok: true, value: true };
    },
    claiming: () => {
      if (claims.paused) return { ok: false, code: "sign_in_paused" };
      const note = (told: string) => () => void claims.told.push(told);
      claims.told.push("counted");
      return { ok: true, value: { accepted: note("accepted"), unjudged: note("unjudged") } };
    },
  };
  return { secrets, kept, claims };
}

/** The resolver's code, as credentials would declare it. */
type ResolveCode = "credential_unknown";

/** Resolves what a case presents: `session:<handle>`, `ai:<handle>` acting for a member with no run, or
 *  `ai:<handle>:<kind>:<id>` for a run over that question or project, `ai-team` the same way, `scheduler`,
 *  `operator`, `away:<handle>`, `bare:<handle>` (an interface caller with no session), and nothing for a stranger. */
function resolve(presented: unknown): Outcome<ResolvedCaller, ResolveCode> {
  const none = { session: null } as const;
  if (presented === undefined)
    return { ok: true, value: { caller: actor("stranger"), class: "stranger", actsFor: null, ...none } };
  if (typeof presented !== "string") return { ok: false, code: "credential_unknown" };
  const [kind, name = "", over, item] = presented.split(":");
  const run =
    item === undefined ? null : { id: "r-1" as RunId, context: { kind: over, item: item as Id<string> } as RunSubject };
  switch (kind) {
    case "session":
      return {
        ok: true,
        value: { caller: actor(name), class: "interface", actsFor: actor(name), session: `s-${name}` as SessionId },
      };
    case "away":
      return {
        ok: true,
        value: { caller: actor(name), class: "interface", actsFor: actor(name), ...none, away: true },
      };
    case "bare":
      return { ok: true, value: { caller: actor(name), class: "interface", actsFor: actor(name), ...none } };
    case "ai":
      return {
        ok: true,
        value: { caller: actor(`ai-${name}`), class: "assistant", actsFor: actor(name), ...none, run },
      };
    case "ai-team":
      return { ok: true, value: { caller: actor("ai-team"), class: "assistant", actsFor: null, ...none, run } };
    case "scheduler":
      return { ok: true, value: { caller: actor("scheduler"), class: "scheduler", actsFor: null, ...none } };
    case "operator":
      return { ok: true, value: { caller: actor("operator"), class: "operator", actsFor: null, ...none } };
    default:
      return { ok: false, code: "credential_unknown" };
  }
}

export const ONE_TIME = "the-one-time-password";
export const PASSWORD = "a long enough password";

/** Authority bound over the case's own object and started, with ops' seams registered and a dependent package bound;
 *  `register` false leaves the seam of member secrets unregistered; `keepAway` false the reader of what is kept from
 *  AI, which otherwise answers `limit.away`: nothing, until a case sets it; and `pauses` names the kinds of what a
 *  deactivation pauses that have a reader, both unless given, each answering `behind`: nothing, until a case sets it. */
export function world(
  state: DurableObjectState,
  options: {
    readonly register?: boolean;
    readonly keepAway?: boolean;
    readonly pauses?: readonly PauseKind[];
    readonly confidential?: boolean;
  } = {},
) {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const own: PackageStore = value(bindPackage(store, AUTHORITY_PACKAGE));
  const ops = createOps<ResolveCode, SightCode>(clock);
  const hold = value(bindOpsPackage(ops, AUTHORITY_PACKAGE));
  const desk = value(
    bindOpsPackage(ops, {
      name: value(parsePackageName("@civicsmith/desk")),
      scope: "head",
      tables: [],
      idKinds: [],
      dependsOn: [AUTHORITY_PACKAGE.name],
    }),
  );
  const started = value(startAuthority(own, hold, clock, randomness));
  const root: AuthorityRoot = started.root;
  value(registerClassResolver(ops, async (presented) => resolve(presented)));
  value(registerSightProducer(ops, started.sight));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  const { secrets, kept, claims } = standInSecrets();
  if (options.register !== false) value(registerMemberSecrets(root, secrets));
  const limit: { away: KeepAway | null } = { away: { team: false, projects: [] } };
  if (options.keepAway !== false) value(registerKeepAway(root, () => limit.away));
  const behind: Record<PauseKind, () => Promise<readonly StoodBehind[] | null>> = {
    watch: async () => [],
    sweep: async () => [],
  };
  const holds: { confidential: () => Promise<number | null> } = { confidential: async () => 0 };
  if (options.confidential !== false) value(registerConfidentialReader(root, () => holds.confidential()));
  const asked: Actor[] = [];
  for (const kind of options.pauses ?? (["watch", "sweep"] as const))
    value(
      registerPauseReader(root, kind, async (member) => {
        asked.push(member);
        return behind[kind]();
      }),
    );
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  const admit = async (credential?: string): Promise<CallContext> => value(await admitCaller(ops, credential));

  /** Calls an op as the caller the credential names, through `call`, as a dependent package does. */
  async function act<A, T extends JsonValue, C extends string, N extends Nature>(
    credential: string | undefined,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<Outcome<Answer<T, N>, string>> {
    return call(desk, await admit(credential), op, args) as Promise<Outcome<Answer<T, N>, string>>;
  }

  /** Calls an authored op and returns what it wrote, failing the case on a refusal. */
  async function done<A, T extends JsonValue, C extends string>(
    credential: string | undefined,
    op: Op<A, T, C, "authored">,
    args: A,
  ): Promise<T> {
    const answer = await act(credential, op, args);
    return (value(answer) as { readonly written: T }).written;
  }

  /** Calls a look and returns its value, failing the case on a refusal. */
  async function look<A, T extends JsonValue, C extends string>(
    credential: string | undefined,
    op: Op<A, T, C, "look">,
    args: A,
  ): Promise<T> {
    return value(await act(credential, op, args)) as T;
  }

  /** Serves a request through the door, every part as from outside. */
  const door = (parts: Partial<DoorRequest>) =>
    serve(ops, {
      op: undefined,
      args: undefined,
      credential: undefined,
      dryRun: undefined,
      target: undefined,
      ...parts,
    });

  const rows = (statement: Statement) => value(read(own, statement));

  /** Claims the copy as `founder` with the one-time password. */
  async function founded(founder = "fay") {
    value(installClaim(root, ONE_TIME));
    await done(undefined, claim, { oneTime: ONE_TIME, handle: founder, password: PASSWORD });
    return founder;
  }

  /** Invites and enrolls a member with the capabilities given, by the founder's or another administrator's session. */
  async function member(
    handle: string,
    capabilities: readonly WorkingCapability[] = ["contribute"],
    by = "fay",
  ): Promise<string> {
    const made = await done(`session:${by}`, inviteMember, { cover: `cover of ${handle}` as Cover, capabilities });
    await done(undefined, enroll, { invitation: made.secret, handle, password: PASSWORD });
    return handle;
  }

  /** Creates a project as `owner`, with the setting given. */
  async function project(owner: string, name: string, sight: ProjectSight | null): Promise<ProjectId> {
    const made = await done(`session:${owner}`, createProject, { name: name as ProjectName, sight });
    return made.project;
  }

  /** Invites a member to a project and has them join. */
  async function joined(project: ProjectId, owner: string, handle: string) {
    await done(`session:${owner}`, inviteToProject, { project, member: actor(handle) });
    await done(`session:${handle}`, joinProject, { project });
  }

  /** Writes an administrator's row directly, as a fixture where no op can make one, the seam being unregistered. */
  function seedAdministrator(handle: string): void {
    value(
      transact(
        own,
        { producedBy: { component: AUTHORITY_PACKAGE.name, version: "test" }, actor: actor(handle) },
        (tx) =>
          run(
            tx,
            sql`INSERT INTO ${MEMBERS} (member, active, cover, administrator, founder, capabilities, through, joined_at)
            VALUES (${handle}, 1, ${handle}, 1, 0, '[]', 'claim', '2026-12-21T09:30:00.000Z')`,
          ),
      ),
    );
  }

  return {
    clock,
    store,
    ops,
    hold,
    desk,
    root,
    own,
    kept,
    claims,
    limit,
    behind,
    holds,
    asked,
    seedAdministrator,
    admit,
    act,
    done,
    look,
    door,
    rows,
    founded,
    member,
    project,
    joined,
  };
}

/** What a look answered, without the names of the words beside each act, which are drawn at random. */
export const unnamed = (answer: unknown): unknown =>
  JSON.parse(JSON.stringify(answer, (key, held) => (key === "words" || key === "answerWords" ? undefined : held)));
