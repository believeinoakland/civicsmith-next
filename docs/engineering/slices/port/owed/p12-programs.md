# p12-programs

## Met

- `fleet/provider-programs`: "See how Junie and Step Code end an answer when the plan is at its limit": both were run against a stand-in for their providers (Junie 26.12.2, build 4327.12; Step Code from its source of 22 December 2026), and both are told as `plan-limit`.
- `fleet/provider-programs`: "Kimi Code: a sign-in refused (401) whose refresh still works": it is told as `signed-out`.
- `fleet/provider-programs`: "Poe Code: refuse a wrong pasted address at once": it breaks no promise, since the contract states no time and the refusal comes, as `sign-in-refused`, within the 90 seconds a request to the container has. Nothing was changed, and nothing need be.
