import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { ConnectionName, ProviderId, Receipt } from "../../contract.ts";
import {
  ADDRESS,
  CLIENT,
  DAY,
  event,
  HOUR,
  HUGGING,
  MINUTE,
  NAME,
  REVOKE_ENDPOINT,
  SELF,
  START,
  TOKEN_ENDPOINT,
  worldOf,
} from "./world.ts";

const error =
  (code: unknown, status = 400) =>
  () =>
    Response.json({ error: code }, { status });
const down = () => new Response(null, { status: 503 });
const CHATGPT = "openai-chatgpt" as ProviderId;

export const Cases = casesObject({
  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "a sign-in the provider sends back is exchanged by the keyholder and serves once its receipt is confirmed": async (
    state,
  ) => {
    const world = await worldOf(state, CLIENT);
    assert.deepEqual(await world.main.state(NAME), { ok: true, state: "absent" });
    const { page } = await world.begin(CHATGPT);
    const query = new URL(page).searchParams;
    assert.ok(page.startsWith("https://auth.openai.com/api/accounts/authorize?"));
    assert.equal(query.get("client_id"), "oaiapp_team");
    assert.equal(query.get("redirect_uri"), `${ADDRESS}/return/openai-chatgpt`);
    assert.equal(query.get("response_type"), "code");
    assert.equal(query.get("resource"), "https://api.openai.com/v1");
    assert.equal(query.get("code_challenge_method"), "S256");
    assert.ok(query.get("scope")?.split(" ").includes("chatgpt.tokens.use.direct"));
    assert.match(
      query.get("ext_agent_host_id") ?? "",
      /^urn:uuid:[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    assert.equal(query.has("agent_name_hint"), false);

    const brought = await world.back(CHATGPT, { code: "code-1", state: query.get("state") ?? "" });
    assert.equal(brought.connection, NAME);
    assert.deepEqual(await world.main.state(NAME), { ok: true, state: "awaited" });
    assert.equal(await world.code(), "not-connected");
    const held = await world.confirm(brought.receipt);
    const connectedAt = new Date(START).toISOString();
    assert.deepEqual(held, { provider: CHATGPT, way: "sign-in", connectedAt, renewedAt: null, endsAt: null });
    assert.deepEqual(await world.main.state(NAME), { ok: true, state: "held", held });

    const sent = new URLSearchParams(world.to(TOKEN_ENDPOINT)[0]?.body);
    const verifier = sent.get("code_verifier") ?? "";
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    assert.equal(query.get("code_challenge"), Buffer.from(digest).toString("base64url"));
    assert.equal(sent.get("code"), "code-1");
    assert.equal(sent.get("redirect_uri"), query.get("redirect_uri"));
    assert.equal(sent.get("client_id"), "oaiapp_team");
  },

  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "a sign-in that registers the installation itself is finished by the address the person pastes, and keeps the client it was issued":
    async (state) => {
      const world = await worldOf(state, SELF);
      const begin = async () => {
        const begun = await world.main.begin({ connection: NAME, provider: CHATGPT, way: "sign-in" });
        assert.ok(begun.ok && begun.way === "sign-in" && begun.ends === "address-pasted");
        return { ...begun, query: world.open(begun.page) };
      };
      const first = await begin();
      assert.equal(first.query.get("client_id"), "dynamic_agent_client");
      assert.equal(first.query.get("agent_name_hint"), "Civicsmith");
      const returnTo = first.query.get("redirect_uri") ?? "";
      assert.equal(returnTo, "http://127.0.0.1:1455/auth/callback");
      const address = (parameters: Record<string, string>) => `${returnTo}?${new URLSearchParams(parameters)}`;
      const ticket = first.query.get("state") ?? "";
      const unissued = await world.give(first.give, address({ code: "code-1", state: ticket }));
      assert.equal(unissued.refused, "sign-in-refused");

      const second = await begin();
      const whole = address({ code: "code-1", state: second.query.get("state") ?? "", client_id: "issued-1" });
      for (const other of ["code-1", address({ code: "code-1", state: ticket }), whole.replace("/auth", "")]) {
        assert.equal((await world.give(second.give, other)).refused, "address-unreadable");
      }
      const { receipt } = await world.give(second.give, `${whole.slice(0, 60)}\n${whole.slice(60)}  `);
      await world.confirm(receipt);
      assert.equal(new URLSearchParams(world.to(TOKEN_ENDPOINT).at(-1)?.body).get("client_id"), "issued-1");

      const again = await begin();
      assert.equal(again.query.get("client_id"), "issued-1");
      assert.equal(again.query.has("agent_name_hint"), false);
      assert.equal(again.query.get("ext_agent_host_id"), first.query.get("ext_agent_host_id"));
      const other = address({ code: "c", state: again.query.get("state") ?? "", client_id: "issued-2" });
      assert.equal((await world.give(again.give, other)).refused, "sign-in-refused");
    },

  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "a provider that needs no registration gives a lasting key": async (state) => {
    const world = await worldOf(state);
    const { page } = await world.begin("openrouter");
    const query = new URL(page).searchParams;
    assert.equal(query.get("callback_url"), `${ADDRESS}/return/openrouter`);
    assert.equal(query.has("client_id"), false);
    const { receipt } = await world.back("openrouter", { code: "code-1", state: query.get("state") ?? "" });
    await world.confirm(receipt);
    const [exchange] = world.to("https://openrouter.ai/api/v1/auth/keys");
    const sent = JSON.parse(exchange?.body ?? "");
    assert.deepEqual(Object.keys(sent).sort(), ["code", "code_challenge_method", "code_verifier"]);
    world.pass(400 * DAY);
    const { token } = await world.called("chat-completions");
    assert.ok(token?.startsWith("key-"));
  },

  "a client secret goes with the client it was issued to, and in no address or body": async (state) => {
    const world = await worldOf(state, HUGGING, { secrets: { huggingface: "client-secret" } });
    const { page } = await world.begin("huggingface");
    assert.ok(!page.includes("client-secret"));
    await world.back("huggingface", { code: "code-1", state: world.open(page).get("state") ?? "" });
    const [exchange] = world.to("https://huggingface.co/oauth/token");
    assert.equal(exchange?.headers.get("authorization"), `Basic ${btoa("hf-app:client-secret")}`);
    assert.ok(!exchange?.body.includes("client-secret"));
  },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "a token a person enters goes from their browser to the keyholder, and a slip leaves the form usable": async (
    state,
  ) => {
    const world = await worldOf(state);
    const begun = await world.main.begin({ connection: NAME, provider: "huggingface" as ProviderId, way: "entered" });
    assert.ok(begun.ok && begun.way === "entered");
    assert.equal(begun.lapsesAt, new Date(START + 15 * MINUTE).toISOString());
    assert.equal(new URL(begun.give.action).origin, ADDRESS);
    for (const slip of ["", "short", "hf_two words in it", `hf_${"x".repeat(8190)}`, "hf_accenté_token"]) {
      assert.equal((await world.give(begun.give, slip)).refused, "token-malformed");
    }
    const held = await world.confirm((await world.give(begun.give, "  hf_entered_token\n")).receipt);
    assert.equal(held.way, "entered");
    assert.equal((await world.called("models", null)).token, "hf_entered_token");
    assert.equal((await world.give(begun.give, "hf_another_token")).refused, "ticket-unknown");
  },

  "what the browser brings is refused with no ticket of ours, with one used, replaced or late, or at another's address":
    async (state) => {
      const world = await worldOf(state, CLIENT);
      const first = await world.begin(CHATGPT);
      const refusedOf = async (ticket: string, provider: string = CHATGPT) =>
        (await world.back(provider, { code: "code-1", state: ticket })).refused;
      assert.equal((await world.back(CHATGPT, { code: "code-1" })).refused, "ticket-unknown");
      const forged = `${first.state.slice(0, -4)}AAAA`;
      assert.deepEqual(await world.back(CHATGPT, { code: "c", state: forged }), { refused: "ticket-unknown" });
      assert.equal(await refusedOf(first.state, "openrouter"), "ticket-unknown");
      const second = await world.begin(CHATGPT);
      assert.equal(await refusedOf(first.state), "ticket-unknown");
      const [one, two] = await Promise.all([refusedOf(second.state), refusedOf(second.state)]);
      assert.deepEqual([one, two].sort(), ["ticket-unknown", undefined]);
      const third = await world.begin(CHATGPT);
      world.pass(15 * MINUTE);
      assert.equal(await refusedOf(third.state), "ticket-lapsed");
      assert.equal(world.to(TOKEN_ENDPOINT).length, 1);
    },

  "a sign-in the provider did not finish says why, and nothing is held": async (state) => {
    const world = await worldOf(state, CLIENT);
    const finish = async (parameters: Record<string, string> = { code: "code-1" }) => {
      const { state: ticket } = await world.begin(CHATGPT);
      return (await world.back(CHATGPT, { ...parameters, state: ticket })).refused;
    };
    assert.equal(await finish({ error: "access_denied" }), "declined");
    assert.equal(await finish({ error: "server_error" }), "sign-in-refused");
    assert.equal(await finish({}), "sign-in-refused");
    world.next(error("invalid_grant"));
    assert.equal(await finish(), "sign-in-refused");
    world.next(error("invalid_client", 401));
    assert.equal(await finish(), "registration-refused");
    const elsewhere = () => new Response(null, { status: 302, headers: { location: "https://elsewhere.example" } });
    const unread = () => new Response("not what was asked for");
    const lost = () => {
      throw new Error("no connection");
    };
    for (const answer of [down, elsewhere, unread, lost]) {
      world.next(answer);
      assert.equal(await finish(), "provider-unavailable");
    }
    const asked = event();
    world.next(() => {
      asked.happen();
      return new Promise<never>(() => {});
    });
    const finishing = finish();
    await asked.happened;
    world.waits.at(-1)?.end();
    assert.equal(await finishing, "provider-unavailable");
    assert.deepEqual(await world.main.state(NAME), { ok: true, state: "absent" });
  },

  "a sign-in without the scope a call needs is refused, and its tokens withdrawn": async (state) => {
    const world = await worldOf(state, CLIENT);
    const { state: ticket } = await world.begin(CHATGPT);
    world.next(() =>
      Response.json({ access_token: "access-token-1", refresh_token: "refresh-token-1", scope: "openid email" }),
    );
    assert.equal((await world.back(CHATGPT, { code: "c", state: ticket })).refused, "permission-not-given");
    await Promise.all(world.work);
    assert.equal(new URLSearchParams(world.to(REVOKE_ENDPOINT)[0]?.body).get("token"), "refresh-token-1");
  },

  "the provider's word on whose account it is must hold in every part": async (state) => {
    const world = await worldOf(state, CLIENT);
    const finish = async () => {
      const { state: ticket } = await world.begin(CHATGPT);
      const { refused } = await world.back(CHATGPT, { code: "code-1", state: ticket });
      // The withdrawing of what was refused is done before the next answers are set.
      await Promise.all(world.work);
      return refused;
    };
    const past = START / 1000 - 3600;
    const wrong = [{ iss: "https://else.example" }, { aud: "other" }, { nonce: "other" }, { exp: past }, { sub: "" }];
    for (const claims of wrong) {
      world.identity.claims = claims;
      assert.equal(await finish(), "identity-not-proven", JSON.stringify(claims));
    }
    world.identity.claims = {};
    world.identity.forged = true;
    assert.equal(await finish(), "identity-not-proven");
    world.identity.forged = false;
    world.identity.algorithm = "none";
    assert.equal(await finish(), "identity-not-proven");
    world.identity.algorithm = "RS256";
    world.next(() => null, down);
    assert.equal(await finish(), "provider-unavailable");
    assert.equal(await finish(), undefined);
    world.identity.algorithm = "ES256";
    assert.equal(await finish(), undefined);
  },

  "an account made again serves on its old token until the new one is confirmed, and must be the same account": async (
    state,
  ) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    const before = (await world.called()).token;
    const { state: ticket } = await world.begin(CHATGPT);
    world.identity.claims = { sub: "account-2" };
    assert.equal((await world.back(CHATGPT, { code: "c", state: ticket })).refused, "other-account");
    world.identity.claims = {};
    const again = await world.begin(CHATGPT);
    const { receipt } = await world.back(CHATGPT, { code: "c", state: again.state });
    assert.equal((await world.called()).token, before);
    await world.confirm(receipt);
    assert.notEqual((await world.called()).token, before);
  },

  "beginning is refused for a provider, a way or a registration the installation has not, and for another provider":
    async (state) => {
      const world = await worldOf(state, { huggingface: { by: "self", name: "Civicsmith" } });
      const begin = async (provider: string, way: "sign-in" | "entered", connection: string = NAME) => {
        const asked = { connection: connection as ConnectionName, provider: provider as ProviderId, way };
        const answer = await world.main.begin(asked);
        return answer.ok || answer.code;
      };
      assert.equal(await begin("nobody", "sign-in"), "provider-unknown");
      assert.equal(await begin("openrouter", "entered"), "way-not-offered");
      assert.equal(await begin(CHATGPT, "sign-in"), "not-registered");
      assert.equal(await begin("huggingface", "sign-in"), "not-registered");
      assert.equal(await begin("openrouter", "sign-in", "a name"), "connection-malformed");
      assert.equal(await begin("openrouter", "sign-in", "n".repeat(129)), "connection-malformed");
      await world.enter("hf_entered_token");
      assert.equal(await begin("openrouter", "sign-in"), "other-provider");
    },

  "a receipt serves once, for 15 minutes, and a token nobody confirms is withdrawn": async (state) => {
    const world = await worldOf(state, CLIENT);
    const come = async () => {
      const { state: ticket } = await world.begin(CHATGPT);
      return (await world.back(CHATGPT, { code: "code-1", state: ticket })).receipt ?? "";
    };
    const confirm = async (receipt: string) => {
      const answer = await world.main.confirm({ connection: NAME, receipt: receipt as Receipt });
      return answer.ok || answer.code;
    };
    const receipt = await come();
    assert.equal(await confirm("another"), "receipt-unknown");
    world.pass(15 * MINUTE);
    assert.equal(await confirm(receipt), "receipt-unknown");
    assert.equal(await state.storage.getAlarm(), world.now());
    await world.kept.alarm();
    assert.equal(world.to(REVOKE_ENDPOINT).length, 1);
    assert.equal(await state.storage.getAlarm(), null);
    const next = await come();
    assert.equal(await confirm(next), true);
    assert.equal(await confirm(next), "receipt-unknown");
  },

  // canon:9wkf8f — The member can disconnect at any time
  "disconnecting erases everything, and says what became of the token with the provider": async (state) => {
    const world = await worldOf(state, { ...CLIENT, ...HUGGING });
    const disconnect = async () => {
      const answer = await world.main.disconnect(NAME);
      assert.equal((await state.storage.list()).size, 0);
      assert.equal(await state.storage.getAlarm(), null);
      assert.equal(await world.code(), "not-connected");
      return answer.ok && answer.withdrawn;
    };
    assert.equal(await disconnect(), "nothing-held");
    await world.signIn(CHATGPT);
    assert.equal(await disconnect(), "confirmed");
    const sent = new URLSearchParams(world.to(REVOKE_ENDPOINT)[0]?.body);
    assert.ok(sent.get("token")?.startsWith("refresh-"));
    assert.equal(sent.get("token_type_hint"), "refresh_token");
    assert.equal(sent.get("client_id"), "oaiapp_team");

    await world.signIn(CHATGPT);
    world.next(() => null, down, down);
    assert.equal(await disconnect(), "not-confirmed");
    await world.signIn(CHATGPT);
    const tried = world.to(REVOKE_ENDPOINT).length;
    const moved = () => Response.json({ revocation_endpoint: "https://elsewhere.example/revoke" });
    world.next(moved, moved);
    assert.equal(await disconnect(), "not-confirmed");
    assert.equal(world.to(REVOKE_ENDPOINT).length, tried);

    await world.signIn("huggingface");
    assert.equal(await disconnect(), "confirmed");
    await world.enter("hf_entered_token");
    assert.equal(await disconnect(), "not-offered");
    await world.signIn("openrouter");
    assert.equal(await disconnect(), "not-offered");
  },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "nothing kept can be read without the sealing key, and no answer holds a token": async (state) => {
    const world = await worldOf(state, CLIENT);
    const kept: string[] = [];
    const look = async () => kept.push(JSON.stringify([...(await state.storage.list())]));
    const answers: unknown[] = [];
    const { state: ticket } = await world.begin(CHATGPT);
    await look();
    const brought = await world.back(CHATGPT, { code: "code-1", state: ticket });
    await look();
    answers.push(brought, await world.confirm(brought.receipt));
    await look();
    world.pass(HOUR);
    const { answer, text } = await world.called();
    await look();
    answers.push(answer.headers, text, await world.main.state(NAME), await world.main.version());
    const verifier = new URLSearchParams(world.to(TOKEN_ENDPOINT)[0]?.body).get("code_verifier") ?? "";
    assert.ok(verifier.length >= 43);
    for (const secret of [...world.tokens, verifier]) {
      assert.ok(!kept.join().includes(secret), "kept in the open");
      assert.ok(!JSON.stringify(answers).includes(secret), "answered");
    }
    for (const once of [ticket, brought.receipt ?? ""]) assert.ok(!kept.join().includes(once));
  },

  "a connection undone while its token is being renewed stays undone, and the new token is withdrawn": async (
    state,
  ) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    world.pass(HOUR);
    const asked = event();
    const undone = event();
    world.next(async () => {
      asked.happen();
      await undone.happened;
      return Response.json({ access_token: "access-late", refresh_token: "refresh-late", expires_in: 3600 });
    });
    const calling = world.ask();
    await asked.happened;
    await world.main.disconnect(NAME);
    undone.happen();
    const answer = await calling;
    assert.ok(!answer.ok && answer.code === "not-connected");
    await Promise.all(world.work);
    const withdrawn = world.to(REVOKE_ENDPOINT).map(({ body }) => new URLSearchParams(body).get("token"));
    assert.ok(withdrawn.includes("refresh-late"));
    assert.equal((await state.storage.list()).size, 0);
  },

  "a sign-in still being finished when its connection is undone, or made again, brings nothing, and its token is withdrawn":
    async (state) => {
      const world = await worldOf(state, CLIENT);
      const finishAcross = async (meanwhile: () => Promise<unknown>) => {
        const { state: ticket } = await world.begin(CHATGPT);
        const asked = event();
        const done = event();
        world.next(async () => {
          asked.happen();
          await done.happened;
          return null;
        });
        const finishing = world.back(CHATGPT, { code: "code-1", state: ticket });
        await asked.happened;
        await meanwhile();
        done.happen();
        assert.equal((await finishing).refused, "ticket-unknown");
        await Promise.all(world.work);
      };
      await finishAcross(() => world.main.disconnect(NAME));
      assert.equal((await state.storage.list()).size, 0);
      assert.equal(await state.storage.getAlarm(), null);
      assert.equal(world.withdrawn().length, 1);

      await finishAcross(() => world.main.begin({ connection: NAME, provider: CHATGPT, way: "sign-in" }));
      assert.equal(world.withdrawn().length, 2);
      assert.deepEqual(await world.main.state(NAME), { ok: true, state: "awaited" });
    },

  "a token that waits for its receipt is dropped and withdrawn once another connecting is begun": async (state) => {
    const world = await worldOf(state, CLIENT);
    const first = await world.begin(CHATGPT);
    const { receipt } = await world.back(CHATGPT, { code: "code-1", state: first.state });
    assert.ok(receipt);
    const next = await world.begin("openrouter");
    await Promise.all(world.work);
    assert.equal(world.withdrawn().length, 1);
    const late = await world.main.confirm({ connection: NAME, receipt });
    assert.deepEqual(late, { ok: false, code: "receipt-unknown" });
    const brought = await world.back("openrouter", { code: "code-1", state: next.state });
    assert.equal((await world.confirm(brought.receipt)).provider, "openrouter");
  },

  "declining at a provider that then leaves the ticket out is told as declining, of no connection named": async (
    state,
  ) => {
    const world = await worldOf(state, CLIENT);
    await world.begin("openrouter");
    assert.deepEqual(await world.back("openrouter", {}), { refused: "declined" });
    assert.deepEqual(await world.back("openrouter", { error: "access_denied" }), { refused: "declined" });
    assert.deepEqual(await world.back("openrouter", { code: "code-1" }), { refused: "ticket-unknown" });
    assert.deepEqual(await world.back(CHATGPT, {}), { refused: "ticket-unknown" });
  },

  "a sign-in that fails beside a token in use is not withdrawn where that might end the one in use": async (state) => {
    const world = await worldOf(state, CLIENT);
    const fail = async () => {
      const { state: ticket } = await world.begin(CHATGPT);
      world.next(() => null, down);
      assert.equal((await world.back(CHATGPT, { code: "c", state: ticket })).refused, "provider-unavailable");
      await Promise.all(world.work);
      return world.withdrawn().length;
    };
    assert.equal(await fail(), 1);
    await world.signIn(CHATGPT);
    assert.equal(await fail(), 1);
    // Another account's tokens end nothing of this one's.
    world.identity.claims = { sub: "account-2" };
    const { state: ticket } = await world.begin(CHATGPT);
    assert.equal((await world.back(CHATGPT, { code: "c", state: ticket })).refused, "other-account");
    await Promise.all(world.work);
    assert.equal(world.withdrawn().length, 2);
  },

  "confirming says what became of the token replaced": async (state) => {
    const world = await worldOf(state, { ...CLIENT, ...HUGGING });
    const replaced = async (provider: string) => {
      const { state: ticket } = await world.begin(provider);
      const { receipt } = await world.back(provider, { code: "c", state: ticket });
      assert.ok(receipt);
      const confirmed = await world.main.confirm({ connection: NAME, receipt });
      return confirmed.ok && confirmed.replaced;
    };
    assert.equal(await replaced(CHATGPT), "nothing-held");
    assert.equal(await replaced(CHATGPT), "left");
    assert.equal(world.withdrawn().length, 0);
    await world.main.disconnect(NAME);

    assert.equal(await replaced("openrouter"), "nothing-held");
    assert.equal(await replaced("openrouter"), "not-offered");
    await world.main.disconnect(NAME);

    assert.equal(await replaced("huggingface"), "nothing-held");
    const before = (await world.called("models", null)).token;
    assert.equal(await replaced("huggingface"), "confirmed");
    const [revoked] = world.to("https://huggingface.co/oauth/revoke");
    assert.equal(new URLSearchParams(revoked?.body).get("token"), before);
    await world.main.disconnect(NAME);

    // The same token entered again is still the one in use, so nobody is told to withdraw it.
    await world.enter("hf_entered_token");
    const begun = await world.main.begin({ connection: NAME, provider: "huggingface" as ProviderId, way: "entered" });
    assert.ok(begun.ok && begun.way === "entered");
    const { receipt } = await world.give(begun.give, "hf_entered_token");
    assert.ok(receipt);
    const again = await world.main.confirm({ connection: NAME, receipt });
    assert.ok(again.ok);
    assert.equal(again.replaced, "nothing-held");
  },

  "a client a sign-in was issued serves the next until the provider no longer takes it, and a team's own never does":
    async (state) => {
      const team = await worldOf(state, CLIENT);
      await team.signIn(CHATGPT);
      const world = await worldOf(state, SELF);
      const begin = async () => {
        const begun = await world.main.begin({ connection: NAME, provider: CHATGPT, way: "sign-in" });
        assert.ok(begun.ok && begun.way === "sign-in" && begun.ends === "address-pasted");
        const query = world.open(begun.page);
        const finish = (issued: Record<string, string>) => {
          const parameters = new URLSearchParams({ code: "code-1", state: query.get("state") ?? "", ...issued });
          return world.give(begun.give, `${query.get("redirect_uri")}?${parameters}`);
        };
        return { client: query.get("client_id"), finish };
      };
      const first = await begin();
      assert.equal(first.client, "dynamic_agent_client");
      world.next(down);
      assert.equal((await first.finish({ client_id: "issued-1" })).refused, "provider-unavailable");
      const second = await begin();
      assert.equal(second.client, "issued-1");
      world.next(error("invalid_client", 401));
      assert.equal((await second.finish({})).refused, "sign-in-refused");
      const third = await begin();
      assert.equal(third.client, "dynamic_agent_client");
      world.next(error("invalid_client", 401));
      assert.equal((await third.finish({ client_id: "issued-1" })).refused, "registration-refused");

      const fourth = await begin();
      await world.confirm((await fourth.finish({ client_id: "issued-1" })).receipt);
      world.pass(HOUR);
      world.next(error("invalid_client", 401));
      assert.equal(await world.code(), "sign-in-ended");
      assert.equal((await begin()).client, "dynamic_agent_client");
    },

  "a connection whose sign-in has ended is still made again only by the same account": async (state) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    world.pass(HOUR);
    world.next(error("invalid_grant"));
    assert.equal(await world.code(), "sign-in-ended");
    world.identity.claims = { sub: "account-2" };
    const other = await world.begin(CHATGPT);
    assert.equal((await world.back(CHATGPT, { code: "c", state: other.state })).refused, "other-account");
    world.identity.claims = {};
    await world.signIn(CHATGPT);
    assert.equal((await world.called()).answer.status, 200);
  },

  "a form longer than a form may be is told as any other slip, and the browser sent on": async (state) => {
    const world = await worldOf(state, CLIENT);
    const begun = await world.main.begin({ connection: NAME, provider: "huggingface" as ProviderId, way: "entered" });
    assert.ok(begun.ok && begun.way === "entered");
    const slip = await world.give(begun.give, "x".repeat(33 * 1024));
    assert.deepEqual(slip, { connection: NAME, refused: "token-malformed" });
    await world.confirm((await world.give(begun.give, "hf_entered_token")).receipt);
  },
});
