from pathlib import Path
R=Path("/home/user/w4-norms-starts")
def sub(f,*prs):
    p=R/f; s=p.read_text()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a); s=s.replace(a,b)
    p.write_text(s)
sub("tools/world/src/substrate-policies.ts",("""/** Norms, whom they bind, and policies start together, since norms open only once every layer is registered. The layers of law and of
 *  judgments are stood in for by their kinds alone: `laws` is law's hold, by which a law's own detail is written. */""",
"""/** Norms, whom they bind, and policies start together, since norms open only once every layer is registered. The layers
 *  of law and of judgments are stood in for by their kinds alone: `laws` is law's hold, by which a law's own detail is
 *  written. */"""))
sub("tools/template/README.md",("**A new starter:** once","""**A world that isn't made of these starters** starts norms by `startNormsFamily` of `tools/world-norms`, the one starter of `substrate/norms` and `substrate/norm-binding`, on which `tools/world` rests too. It gives what is true in it by name, takes `norms` and `bindings`, registers its layers and calls `openNorms`. Its package has `@civicsmith/world-norms` as a `devDependency`, `$TURBO_ROOT$/tools/world-norms/src/**` among the `inputs` of its test tasks, and `tools/world-norms` among the references of its tests' `tsconfig.json`.

**A new starter:** once"""))
S="docs/engineering/slices/splits/"
sub(S+"ORDER.md",
("after `norms` the tests of `obligations`, `standards`, `analysis`, `judgments`, `law` and `policies` (eight more slices may drop two lines of their test worlds later, each at its own next job),",
 "after `norms` the tests' worlds of `obligations`, `standards`, `analysis`, `judgments`, `law` and `policies`, and of `case-drafts`, `contradiction`, `docket`, `following`, `import`, `inquiry`, `registers` and `steps`, with `tools/world`: all of them start norms, none can wait, and all move before the code by one starter,"),
("- **In wave 4 the users of `capture` and `people` move first.**","- **In wave 4 the users of `capture`, `people` and `norms` move first.**"),
("  - Which user takes what:","""  - *Norms:* two jobs. The first gives `norm-binding` its start on `main`, while it still passes its items on, and makes one starter of norms and binding for the tests' worlds. The second brings each user and each world into step at one stroke: the four users take `bindings`, and the fourteen worlds the starter, so no world is opened twice and no package's tests run twice for it. The landing then changes the two pieces, `app/plane`, `edge/words` and the starter, and one line each of `ui/subjects` and of the tests of `standards`.
  - *Where the starters stand:* each in a package of its own beside `tools/world`: `tools/world-capture` and `tools/world-norms`. `tools/world` rests on packages whose own tests need the starter (for norms: `obligations`, `analysis`, `policies`, `contradiction`, `inquiry`), and Turborepo refuses such a circle. Each rests only on what its family rests on.
  - Which user takes what:"""),
("[`w4-capture-contracts.md`](../port/owed/w4-capture-contracts.md) and [`w4-organisations-contracts.md`](../port/owed/w4-organisations-contracts.md), \"Owed by others\".",
 "[`w4-capture-contracts.md`](../port/owed/w4-capture-contracts.md), [`w4-organisations-contracts.md`](../port/owed/w4-organisations-contracts.md) and [`w4-norms-contracts.md`](../port/owed/w4-norms-contracts.md), \"Owed by others\"; how a world takes the starter of norms: [`w4-norms-starts.md`](../port/owed/w4-norms-starts.md), \"Owes\"."))
sub(S+"README.md",("`norms` 84, `norm-binding` 31","`norms` 87 (90 bound), `norm-binding` 34 (36 bound)"))
sub(S+"norms.md",("**In short**","The contracts are in `contracts/`. `judgePassages` became `actCiting`, and every test's world changes on the day: see [`w4-norms-contracts.md`](../port/owed/w4-norms-contracts.md). The worlds move before the code does, by one starter: see [`w4-norms-starts.md`](../port/owed/w4-norms-starts.md).\n\n**In short**"))
