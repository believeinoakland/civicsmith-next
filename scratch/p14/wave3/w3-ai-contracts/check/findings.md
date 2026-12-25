# Findings, w3-ai-contracts (V: written in short form before the builder's account was opened, then worded in full; A: from the account)
Papers: docs/engineering/slices/splits/contracts/

V1 gap, slice-ai-accounts.ts:1290. noteCall says an answer "clears a limit or a fall it had before" and leaves out "no credit". It is the only promise by which slice/ai-use can clear it. AccountHealth (same paper) and AccountsForWork.trouble (slice-ai-use.ts) say no credit lasts "until a call is answered"; today's code clears every health (src/calls.ts, count).
V2 gap, slice-ai-catalog.ts:851, 958-966. The keyholder's answers don't fit the states. "Its answer makes this told or to_be_typed", but gateway-unavailable is an answer that must leave to_be_told; address-not-public has no cause; for removal, `left` covers only permission gone or refused, not a copy with no keyholder/store.
V3 gap, slice-ai-catalog.ts:863 with 1262-1276. The gateway's entry is taken away "after the keys of the accounts removed with it", but AccountsOnPlans.settled answers void and may finish "later", so the catalog can't know the keys are gone.
V4 gap, slice-ai-catalog.ts:863, 958-960. An AI removed while its telling is out: forgetAtGateway finds nothing, removeOwnAi answers `gone`, the telling then lands, and Civicsmith's entry stays with no state left to find it.
V5 gap, slice-ai-catalog.ts:851-859, 931-934. Adding a new AI (ai null) that takes a key with `gateway` given: told, typed at once, or gateway_name_refused? Three passages point three ways.
V6 standard, slice-ai-accounts.ts:226. AiAccountsRoot "Held by it alone" (the composition root) is false: AiUseStart.accounts takes it. AiCatalogRoot's comment was corrected, this one not.
V7 standard, slice-ai-accounts.ts:193. canon zt33tv still stands on AiAccountsReach, though `tester`, which it was cited for, went to AiCatalogReach.
V8 gap, fleet-keyholder.ts:733. main says the token "can ... make no call through the gateway". The paper drops it for both permissions; what the narrower one can do there is now unsaid, though a team may keep to it.
A1 gap, slice-ai-accounts.ts head and connectAccount/reconnectAccount/beginSignIn. The account says kernel/ops's OpSpec doesn't list connecting among the acts that ask for the password, and leaves it in the scratch account: no notice, and not on the owed page.

Clean: 262 items each in one paper; text otherwise equal; no upward import or circle; the papers typecheck; sizes 73980, 81449, 50911, 46726 bytes as stated.
