**Weight 4, a comment. By reading on claude/br-p2-joint (0633d1f011), not run.**

The contract's comment on `expungeOfPerson` says that while a litigation hold stands the store keeps "a copy that nobody can open until a day after the last hold has ended". With the landing of P2 that isn't so: two members together can take such copies out for a lawyer, who reads them (`slice/held-copies`; items 1363 and 1424).

Should: "a copy that nobody can open but a lawyer, by `slice/held-copies`, until a day after the last hold has ended", as the contract of `slice/litigation-holds` says it.
