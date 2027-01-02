import sys
S=sys.path[0]
n=open("/home/user/p53-handover/docs/harvest/NEXT-SESSION-PROMPT.md").read()
i=n.index("**2. Port #53, the main chain**");j=n.index("```\n",n.index("```\n",i)+4)+4
t=n[i:j]
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
def cut(a,b,new):
    global t
    assert t.count(a)==1,a
    x=t.index(a);y=t.index(b,x+1);t=t[:x]+new+t[y:]
r("**2. Port #53, the main chain** (2 January 2027; written by Port #52; Bob starts it)","**2. Port #54, the main chain** (2 January 2027; written by Port #53; Bob starts it)")
cut("You are Port #53, the porting","First of all: no test","You are Port #54, the porting session of the Civicsmith re-architecture for Bob, the owner, in believeinoakland/civicsmith-next, at depth 48. Port #53 (session_018BhcegazH4YEk8PgESudzw) worked before you and has closed, at Bob's word and past half of its context (item 1137). Its container can't be reached; what you need is on GitHub and in the canon.\n\n")
r("Before a list begins, every source file is read as Node reads it (runs/parse.mjs), and every made-up id in a case is well formed.","Before a list begins, every source file is read as Node reads it (runs/parse.mjs), and every made-up id in a case is well formed. And since 2 January, when five cases failed in P1 that readers had traced, each new case is also held against the four traps that the handoff names under \"The count\".")
cut("Second: on 2 January 2027, 02:43 UTC","Before that, work was open.","Second: work is open. Bob started Arch #48, Port #53 and Port B #35 on 2 January 2027, about 13:05 UTC, and typed in chat to Port #53 about 14:02 UTC: \"Give me a prompt to refresh you\". This is that prompt. ")
r("Before that, work was open. Bob, 1 January 2027","Bob, 1 January 2027")
cut("Third: the clean stop that","Bob is back at his computer","")
r("By Arch's arrangement you clear the notices. About 01:58 UTC","By Arch's arrangement you clear the notices. In the viewer, 13:58 UTC, on sources that somebody only named in their own words (item 1439, as Arch relays it): \"As recommended.\" About 01:58 UTC")
r("P2 builds it. About 02:15 UTC, to Port #52 too: \"You have a low session depth. So you can refresh yourself once you're beyond 50%\".","P2 has it. About 02:15 UTC, to Port #52 too: \"You have a low session depth. So you can refresh yourself once you're beyond 50%\".")
r("from the branch claude/p52-scratch, folder scratch/p52/","from the branch claude/p53-scratch, folder scratch/p53/")
r("Where runs/todo-p52.md there is newer","Where runs/todo-p53.md there is newer")
r("Push your own scratch to claude/p53-scratch from","Push your own scratch to claude/p54-scratch from")
cut("4. Tell Arch #47","5. Make your own","4. Tell Arch #48 (session_018Bhcee7XUihUfnAfLtnEat), or whoever follows it, in one line that you follow Port #53, with your session's id, and ask what its machine has run of P1 since. Tell Port B #35 (session_018BhcedwpaGKxcgNhqsnih8) too. If Arch can't be reached, look for its successor with list_sessions or ask Bob for its id. Until there is one, go on: technical questions are yours to decide, and what you would tell Arch goes into your list, runs/todo-p54.md. Arch numbers the decisions, folds the canon, closes the notices of a landing and orders the merges.\n")
r("It approves nothing in Bob's name. Port #52's hourly one is deleted.","It approves nothing in Bob's name. Read your own context there by get_session (context_usage): Port #53 didn't, and went to 61%. Port #53's hourly one is deleted.")
cut("1. P1, item 1428, on","While a list runs, the next","""1. P1, item 1428, on claude/br-p1-u7 f934de7f06: in the middle of its one list. The handoff's table says what has passed, what Arch runs and what is left; go on with the files by units/p1/go.sh, then the suites, split with Arch. Nothing is merged into it before its list has ended. Then it lands.
2. P2, item 1430, on claude/br-p2-joint 40e253ee96: settled and wholly read. After P1 is on main: main once, the types, one list.
3. B2, in hand since 2 January: a reader for claude/br-b2-headings and claude/br-b2-acts, then its joint, as the handoff says. No test of it runs before P2 is in its list. It may go on beside P1's list, by reading and building alone.
4. The two small landings that come after P2 and B2, before any real team: nascd1dx1 (the question at a removal; item 1439) and nvcdx4787 (confirming a limit). Then landing Y, step 5 of contact-details.md, and what the handoff names after P2: only on a word from Arch. The report of a fault waits by Bob's item 1113. Before the trial installation, a real install, or anything of money or accounts, Bob is told (item 1160, reading 4); before the trial installation he also sees the list of acts that no screen asks for (units/walk/later.md).
""")
r("What was Port B's beside B2 is taken up only on Arch's word: touch none","What is Port B's stays Port B's (landing S, the AI flow): touch none")
r("This prompt was written by Port #52;","This prompt was written by Port #53;")
r("in docs/harvest/NEXT-SESSION-PROMPT.md up to date on main for Port #54 at depth 48","in docs/harvest/NEXT-SESSION-PROMPT.md up to date on main for Port #55 at depth 49")
r("Start Port #54 with that prompt","Start Port #55 with that prompt")
open(S+"/prompt54.txt","w").write(t)
