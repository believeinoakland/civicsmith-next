import subprocess
C="docs/engineering/slices/splits/contracts/";O="docs/engineering/slices/port/owed/w11-understanding-contracts.md"
def ed(f,prs):
    t=open(f).read()
    for a,b in prs:
        assert t.count(a)==1,(f,a,t.count(a)); t=t.replace(a,b)
    open(f,"w").write(t)
ed(C+"slice-question-reading.ts",[
("which findings a change reaches, `slice/understanding`'s. It\n// lives in the meaning scope.","which findings a change reaches, `slice/reevaluation`'s. It\n// lives in the meaning scope."),
("It is for `slice/understanding` alone, which says","It is for `slice/reevaluation` alone, which says"),
("the open transaction of `slice/understanding`, for","the open transaction of `slice/reevaluation`, for"),
(" *  another after one. */\n"," *  another after one; and the same in a team's copy put back, being made of stable ids and of instants that travel,\n *  never of a row's own number. */\n"),
(" *  (`LegShown.cited`), and whether the call may see what it names. */"," *  (`LegShown.cited`), when it was cited or last changed (`LegShown.at`), and whether the call may see what it names. */"),
("    readonly cited: CitedReading | null;\n    readonly seen: boolean;\n  }[];\n};\n/** Takes the handle, the call's context, a question, a position (or `null`)","    readonly cited: CitedReading | null;\n    readonly at: Instant;\n    readonly seen: boolean;\n  }[];\n};\n/** Takes the handle, the call's context, a question, a position (or `null`)"),
])
ed(C+"slice-inquiry.ts",[(" for the consumers of\n *  `slice/question-reading` and `slice/citing`; as nothing where no reader is registered. No answer tells it. */"," for the consumers of\n *  `slice/question-reading`, `slice/citing`, `slice/understanding` and `slice/reevaluation`; as nothing where no reader\n *  is registered. No answer tells it. */")])
ed(C+"slice-import.ts",[("Nothing here calls up: `slice/understanding` raises","Nothing here calls up: `slice/reevaluation` raises")])
ed(C+"slice-import-arrivals.ts",[("are told by `slice/understanding`. */","are told by `slice/reevaluation`. */")])
ed(C+"slice-contradiction.ts",[("// `slice/understanding`'s, from the feed","// `slice/reevaluation`'s, from the feed"),("what `slice/understanding` tells those","what `slice/reevaluation` tells those")])
ed(C+"slice-reevaluation.ts",[("// A leg's `read_again` is no cause. All are","// A leg's `read_again` or `text_cleared` is no cause. All are")])
