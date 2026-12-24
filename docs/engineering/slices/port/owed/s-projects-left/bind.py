import re,glob,os
p='contract.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:80]); s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# renames and changes
sub('export declare const wordsKept: Op<','export declare const projectWordsKept: Op<')
sub('''What a member writes is a bundle's, so that its history, its edges and the week in which it was done
 *  are the record's; the tables hold positions, reminders, which news was told, what orders work, and a member's own
 *  words that were checked, of which the record so tells nothing. A purge of a project clears all of it. */''','''What a member does is written in a bundle, so that its history, its edges and the week in which it was
 *  done are the record's. The words of each act stand in a table of their own, by the act, and in no bundle, so that
 *  removing them leaves no earlier version that holds them. Other tables hold the feed of what was done, positions,
 *  reminders, which news was told, what orders work, and a member's own words that were checked, of which the record so
 *  tells nothing. A purge of a project clears all of it. */''')
sub('''  readonly defaultBar: DefaultBarReader;
''','''  readonly stake: StakeReader;
  readonly defaultBar: DefaultBarReader;
''')
sub('''  readonly clock: Clock;
  readonly randomness: Randomness;
};''','''  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};''')
sub('''authority's readers; the team's default bar; the team's jurisdiction, in whose zone a day is read; the kinds
 *  of lawful demand; the clock and the randomness. */''','''authority's readers, that of a project's stake among them; the team's default bar; the team's jurisdiction,
 *  in whose zone a day is read; the kinds of lawful demand; the clock and the randomness; and the scheduler's own
 *  context, admitted by the composition root once the whole Durable Object is started. That context sees the whole
 *  record: under it this package reads its own bundles, once it has judged itself who is asking. Nothing a member does
 *  is written under it, and what is read under it is shown to nobody who may not see it. */''')
sub('  ProjectReader,\n} from "@civicsmith/kernel-authority";','  ProjectReader,\n  StakeReader,\n} from "@civicsmith/kernel-authority";')
sub('''/** Where a project's life stands: open; or closed, as what, by whom, when, with their words, `null` where they gave
 *  none;''','''/** Where a project's life stands: open; or closed, as what, by whom and when, both `null` where authority's own act
 *  closed it and the call may not read its history there; with their words, `null` where they gave none;''')
sub('''      readonly as: ClosedAs;
      readonly by: Actor;
      readonly at: Instant;
      readonly why: Written | null;''','''      readonly as: ClosedAs;
      readonly by: Actor | null;
      readonly at: Instant | null;
      readonly why: Written | null;''')
sub('''  /** Removes from what a project keeps the words of a claim whose version was expunged, and those of every account that
   *  names a document removed, leaving a tombstone (`expungeFromProject`). */''','''  /** Removes the words of every account that names a document expunged, leaving a tombstone (`expungeFromProject`), on
   *  the ground and by the member of that expunging. On the confidential ground they wait for the release of a
   *  litigation hold, and are told to nobody meanwhile. The claim of a version expunged needs no removing: it is read
   *  from the version, and no copy of it is kept. */''')
sub('''  | "project-forgetting";''','''  | "project-forgetting";''')
sub('''/** The types of what is written here as a search is told of them, for the composition root to give to `slice/find`
 *  (`registerTeamText`):''','''/** Takes the handle, and returns the types of what is written here as a search is told of them, for the composition root
 *  to give to `slice/find` (`registerTeamText`):''')
sub('export declare const PROJECTS_TEAM_TEXTS: readonly TeamText[];','export declare const projectsTeamTexts: (projects: Projects) => readonly TeamText[];')
sub('''own words that were checked are not here: `ownWords` gives them, with their acts, to that member alone. */''','''own words that were checked are not here: `ownWords` gives them, with their acts, to that member alone. */''')
sub('''went is still one. Under a litigation hold''','''went is still one. The claim a project adopted is its question's own words, and is expunged there. Why the member
 *  expunges is asked and not kept, since nobody could read or expunge it; who, when and on what ground are. Under a litigation hold''')
sub('''with its claim, `null` once expunged''','''with its claim, `null` once expunged''') if 'with its claim, `null` once expunged' in s else None
# bind
where={}
order=['accounts','above','bar','declare','ids','items','limits','readers','readings','start']
for f in order:
    t=open(f'src/{f}.ts').read()
    for m in re.finditer(r'^export (?:const|function) (\w+)',t,re.M): where.setdefault(m[1],f)
names=re.findall(r'^export declare const (\w+)',s,re.M)
missing=[n for n in names if n not in where]; print('missing',missing)
imports={}
out=[];i=0
for m in re.finditer(r'^export declare const (\w+)',s,re.M):
    n=m[1]; out.append(s[i:m.start()]); j=m.end(); depth=0; k=j
    while True:
        c=s[k]
        if c in '({[<': depth+=1
        elif c in ')}]': depth-=1
        elif c=='>' and s[k-1]!='=': depth-=1
        elif c==';' and depth==0: break
        k+=1
    out.append(f'export const {n}{s[j:k]} = {n}Impl;'); i=k+1
    imports.setdefault(where.get(n,'XX'),[]).append(n)
out.append(s[i:]); s=''.join(out)
imp='\n'.join('import {\n'+''.join(f'  {n} as {n}Impl,\n' for n in sorted(ns))+f'}} from "./src/{f}.ts";' for f,ns in sorted(imports.items()))
last=list(re.finditer(r'^\} from "@civicsmith/[^"]+";$|^import [^\n]*from "@civicsmith/[^"]+";$',s,re.M))[-1]
s=s[:last.end()]+'\n'+imp+s[last.end():]
open(p,'w').write(s)
