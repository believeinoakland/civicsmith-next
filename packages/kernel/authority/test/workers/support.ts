// Helpers shared by the cases run in workerd: the members and authority bound over the case's own storage object, an ops kernel with a
// resolver that stands for credentials', a stand-in for the seam of member secrets, and a package that depends on
// authority, through which the cases call its ops as any dependent does.
import assert from "node:assert/strict";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Cover,
  claim,
  enroll,
  installClaim,
  inviteMember,
  MEMBERS_PACKAGE,
  type MemberSecrets,
  registerConfidentialReader,
  registerMemberSecrets,
  registerPauseReader,
  startMembers,
  type WorkingCapability,
} from "@civicsmith/kernel-members";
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
  type Statement,
} from "@civicsmith/kernel-store";
import {
  AUTHORITY_PACKAGE,
  type AuthorityRoot,
  createProject,
  inviteToProject,
  joinProject,
  type KeepAway,
  type ProjectId,
  type ProjectName,
  type ProjectSight,
  registerKeepAway,
  type SightCode,
  startAuthority,
} from "../../contract.ts";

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

/** A stand-in for the seam `kernel/credentials` registers, which keeps nothing and counts no claim. */
const SECRETS: MemberSecrets = {
  keep: async () => ({ ok: true, value: true }),
  claiming: () => ({ ok: true, value: { accepted: () => undefined, unjudged: () => undefined } }),
};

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

/** The members and authority bound over the case's own object and started, with ops' seams registered and a dependent
 *  package bound; `keepAway` false leaves the reader of what is kept from AI unregistered, which otherwise answers
 *  `limit.away`: nothing, until a case sets it. */
export function world(
  state: DurableObjectState,
  options: {
    readonly keepAway?: boolean;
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
      dependsOn: [MEMBERS_PACKAGE.name, AUTHORITY_PACKAGE.name],
    }),
  );
  const members = value(
    startMembers(
      value(bindPackage(store, MEMBERS_PACKAGE)),
      value(bindOpsPackage(ops, MEMBERS_PACKAGE)),
      clock,
      randomness,
    ),
  );
  const started = value(startAuthority(own, hold, clock, randomness, members.asked));
  const root: AuthorityRoot = started.root;
  value(registerClassResolver(ops, async (presented) => resolve(presented)));
  value(registerSightProducer(ops, started.sight));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerMemberSecrets(members.root, SECRETS));
  const limit: { away: KeepAway | null } = { away: { team: false, projects: [] } };
  if (options.keepAway !== false) value(registerKeepAway(root, () => limit.away));
  value(registerConfidentialReader(members.root, async () => 0));
  for (const kind of ["watch", "sweep"] as const) value(registerPauseReader(members.root, kind, async () => []));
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
    value(installClaim(members.root, ONE_TIME));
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

  return {
    clock,
    store,
    ops,
    hold,
    desk,
    members,
    root,
    own,
    limit,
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
