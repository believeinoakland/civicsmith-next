// Helpers shared by the cases run in workerd: authority and credentials bound over the case's own storage object and
// wired as the composition root wires them, and a package that depends on credentials, through which the cases call
// its ops as any dependent does. Other packages' state is set up only through their contracts.
import assert from "node:assert/strict";
import {
  AUTHORITY_PACKAGE,
  type Cover,
  claim,
  createProject,
  enroll,
  installClaim,
  inviteMember,
  inviteToProject,
  joinProject,
  type ProjectId,
  type ProjectName,
  registerConfidentialReader,
  registerKeepAway,
  registerMemberSecrets,
  registerPauseReader,
  type SightCode,
  startAuthority,
} from "@civicsmith/kernel-authority";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { MEMBERS_PACKAGE, startMembers } from "@civicsmith/kernel-members";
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
  registerAssistantGate,
  registerClassResolver,
  registerPasswordCheck,
  registerSightProducer,
  registerSourceKey,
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
  type TableDeclaration,
  transact,
} from "@civicsmith/kernel-store";
import {
  CREDENTIALS_PACKAGE,
  mintAiCredential,
  openRun,
  type ResolveCode,
  type RunContext,
  type RunId,
  registerQuestionCheck,
  runBearers,
  type SigningKey,
  signIn,
  startCredentials,
} from "../../contract.ts";
import { ATTEMPT_COUNTS, ATTEMPT_KEY, ATTEMPT_PLACES, ATTEMPTS, PRODUCED_BY } from "../../src/tables.ts";

/** The tables a refused attempt writes its counts in. */
const COUNTING: readonly TableDeclaration[] = [ATTEMPTS, ATTEMPT_KEY, ATTEMPT_COUNTS, ATTEMPT_PLACES];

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

/** A question's id, and whether the stand-in for the check of questions knows it: it knows this one, for everyone. */
export const QUESTION = "QUES-2026-abcdefgh12345678" as Id<string>;

/** Changes credentials' own rows at once, as no call through the contract does: as someone past the contract could, or
 *  as another call's write lands while one is awaited. */
export function tamper(own: PackageStore, statement: Statement): void {
  value(
    transact(own, { producedBy: PRODUCED_BY, actor: actor("intruder") }, (tx) => {
      value(run(tx, statement));
      return { ok: true, value: true } as const;
    }),
  );
}

export const DAY = 86_400_000;
export const HOUR = 3_600_000;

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

export const ONE_TIME = "the one-time password of the install";
export const PASSWORD = "a long enough password";
export const OTHER_PASSWORD = "another long enough password";
/** The operator's bearer token, as the environment gives it in these cases: made up, never published. */
export const OPERATOR_TOKEN = "operator token of these cases only";

/** The key outside secrets are sealed under in these cases: made up, never published. */
export const SEAL_KEY = "a seal key of these cases only, long enough";

/** An ssh-ed25519 public key's bare base64, its 32 key bytes all `seed`: the wire form, whatever point it names. */
export function keyFor(seed: number): SigningKey {
  const type = [..."ssh-ed25519"].map((c) => c.charCodeAt(0));
  const wire = [0, 0, 0, type.length, ...type, 0, 0, 0, 32, ...new Array<number>(32).fill(seed)];
  return btoa(String.fromCharCode(...wire)) as SigningKey;
}

// The platform's derivation, counted while one attempt runs and restored after it: how many PBKDF2 derivations the
// attempt makes, which is what its time costs.
type Derive = (...given: unknown[]) => Promise<ArrayBuffer>;
const platform = crypto.subtle as unknown as { deriveBits: Derive };

/** Runs an attempt, and answers what it answered and how many derivations it made. */
export async function derivations<T>(
  attempt: () => Promise<T>,
): Promise<{ readonly answer: T; readonly made: number }> {
  const original = platform.deriveBits;
  let made = 0;
  platform.deriveBits = function (this: unknown, ...given: unknown[]) {
    made += 1;
    return original.apply(this, given);
  };
  try {
    return { answer: await attempt(), made };
  } finally {
    platform.deriveBits = original;
  }
}

/** Authority and credentials bound over the case's own object and started, with ops' seams registered as the
 *  composition root registers them, nothing kept from AI, nothing a deactivation would pause and a gate that passes
 *  every call, and a dependent package bound; `questions` false leaves the check of questions unregistered. */
export function world(
  state: DurableObjectState,
  options: { readonly operatorToken?: unknown; readonly sealKey?: unknown; readonly questions?: boolean } = {},
) {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const membersStore = value(bindPackage(store, MEMBERS_PACKAGE));
  const authorityStore = value(bindPackage(store, AUTHORITY_PACKAGE));
  const own: PackageStore = value(bindPackage(store, CREDENTIALS_PACKAGE));
  const ops = createOps<ResolveCode, SightCode>(clock);
  const membersHold = value(bindOpsPackage(ops, MEMBERS_PACKAGE));
  const authorityHold = value(bindOpsPackage(ops, AUTHORITY_PACKAGE));
  const hold = value(bindOpsPackage(ops, CREDENTIALS_PACKAGE));
  const desk = value(
    bindOpsPackage(ops, {
      name: value(parsePackageName("@civicsmith/desk")),
      scope: "head",
      tables: [],
      idKinds: [],
      dependsOn: [MEMBERS_PACKAGE.name, AUTHORITY_PACKAGE.name, CREDENTIALS_PACKAGE.name],
    }),
  );
  const members = value(startMembers(membersStore, membersHold, clock, randomness));
  const authority = value(startAuthority(authorityStore, authorityHold, clock, randomness, members.asked));
  const operatorToken = "operatorToken" in options ? options.operatorToken : OPERATOR_TOKEN;
  const sealKey = "sealKey" in options ? options.sealKey : SEAL_KEY;
  const started = value(startCredentials(own, hold, clock, randomness, operatorToken, sealKey));
  value(registerClassResolver(ops, started.resolver));
  value(registerSightProducer(ops, authority.sight));
  value(registerPasswordCheck(ops, started.confirmPassword));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerMemberSecrets(members.root, started.secrets));
  value(registerKeepAway(authority.root, () => ({ team: false, projects: [] })));
  for (const kind of ["watch", "sweep"] as const) value(registerPauseReader(members.root, kind, async () => []));
  value(registerConfidentialReader(members.root, async () => 0));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  if (options.questions !== false) value(registerQuestionCheck(started.root, async (_ctx, item) => item === QUESTION));
  const bearers = runBearers(started.root);

  const admit = async (credential?: unknown): Promise<CallContext> => value(await admitCaller(ops, credential));
  /** Admits a credential and answers the outcome, refusal included. */
  const admitted = (credential: unknown) => admitCaller(ops, credential);

  /** Calls an op as the caller the credential names, through `call`, as a dependent package does. */
  async function act<A, T extends JsonValue, C extends string, N extends Nature>(
    credential: unknown,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<Outcome<Answer<T, N>, string>> {
    return call(desk, await admit(credential), op, args) as Promise<Outcome<Answer<T, N>, string>>;
  }

  /** Calls an authored op and returns what it wrote, failing the case on a refusal. */
  async function done<A, T extends JsonValue, C extends string>(
    credential: unknown,
    op: Op<A, T, C, "authored">,
    args: A,
  ): Promise<T> {
    return (value(await act(credential, op, args)) as { readonly written: T }).written;
  }

  /** Calls an authored op and returns its refusal's code, or `accepted`. */
  async function code<A, T extends JsonValue, C extends string, N extends Nature>(
    credential: unknown,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<string> {
    const answer = await act(credential, op, args);
    return answer.ok ? "accepted" : answer.code;
  }

  /** Calls a look or a proposal and returns its value, failing the case on a refusal. */
  async function look<A, T extends JsonValue, C extends string>(
    credential: unknown,
    op: Op<A, T, C, "look" | "propose">,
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

  /** Everything credentials' tables hold, as text, to show that no row holds a secret. */
  function everything(): string {
    return dump(CREDENTIALS_PACKAGE.tables);
  }

  /** What credentials' tables hold but the counts of refused attempts, as text, to show what a refusal leaves
   *  unwritten: a refused attempt to sign in, recover or use a reset link writes its count and nothing else. */
  function snapshot(): string {
    return dump(CREDENTIALS_PACKAGE.tables.filter((table) => !COUNTING.includes(table)));
  }

  function dump(tables: readonly TableDeclaration[]): string {
    return JSON.stringify(
      tables.map((table) => [table.name, value(read(own, sqlAll(table)))]),
      (_key, held) => (typeof held === "bigint" ? String(held) : held),
    );
  }

  /** How many refused attempts are counted, under every account and caller together. */
  const counted = (): number => Number(rows(sql`SELECT COUNT(*) AS n FROM ${ATTEMPTS}`)[0]?.n ?? 0);

  /** Signs a member in and returns their session's secret. */
  async function signedIn(handle: string, password = PASSWORD): Promise<string> {
    return (await done(undefined, signIn, { handle, password, computer: "own" })).session;
  }

  /** Claims the copy as `founder`, an administrator, and returns their session. */
  async function founded(founder = "fay"): Promise<string> {
    value(installClaim(members.root, ONE_TIME));
    await done(undefined, claim, { oneTime: ONE_TIME, handle: founder, password: PASSWORD });
    return signedIn(founder);
  }

  /** Invites and enrolls a member, by the founder's session, and returns their session. */
  async function member(handle: string, founder: string): Promise<string> {
    const made = await done(founder, inviteMember, {
      cover: `cover of ${handle}` as Cover,
      capabilities: ["contribute"],
    });
    await done(undefined, enroll, { invitation: made.secret, handle, password: PASSWORD });
    return signedIn(handle);
  }

  /** Creates a project, owned by the session given. */
  async function project(owner: string, name: string): Promise<ProjectId> {
    return (await done(owner, createProject, { name: name as ProjectName, sight: "discoverable" })).project;
  }

  /** Invites a member to a project, and has them join unless `join` is false. */
  async function joined(project: ProjectId, owner: string, handle: string, session: string, join = true) {
    await done(owner, inviteToProject, { project, member: actor(handle) });
    if (join) await done(session, joinProject, { project });
  }

  /** Mints a credential by the session given, opens its run (over the question unless said otherwise) and issues a
   *  bearer of it. */
  async function assistant(
    session: string,
    context: RunContext = { kind: "question", item: QUESTION },
    principal: "self" | "team" = "self",
    days = 30,
  ) {
    const credential = await done(session, mintAiCredential, { principal, scope: "assemble what is known", days });
    const run = await done(session, openRun, { credential: credential.id, context });
    return { credential, run, bearer: bearer(run.id) };
  }

  /** Issues a run's next bearer, failing the case on a refusal. */
  const bearer = (run: RunId): string => value(bearers.issue(run)).bearer;

  return {
    bearers,
    bearer,
    assistant,
    clock,
    store,
    ops,
    hold,
    desk,
    members,
    authority,
    started,
    own,
    admit,
    admitted,
    act,
    done,
    code,
    look,
    door,
    rows,
    snapshot,
    everything,
    counted,
    signedIn,
    founded,
    member,
    project,
    joined,
  };
}

const sqlAll = (table: TableDeclaration): Statement => sql`SELECT * FROM ${table}`;
