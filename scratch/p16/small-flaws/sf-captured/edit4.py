import re,textwrap
s=open('contract.ts').read()
a="""A file held already whose bytes come again in parts is read
 *  back so too, unless `registerFileUse`'s reader knows of nothing wrong with it."""
assert a in s
s=s.replace(a,"So is a file held read back, where it may be altered (`registerFileUse`), once its bytes come again in parts.")
out=[]
for block in re.split(r'(/\*\*.*?\*/)',s,flags=re.S):
    if block.startswith('/**') and any(len(l)>120 for l in block.split('\n')):
        paras=re.split(r'\n \*\n',block)
        for i,p in enumerate(paras):
            if any(len(l)>120 for l in p.split('\n')):
                ls=p.split('\n')
                # keep the lines before the first long one
                k=next(j for j,l in enumerate(ls) if len(l)>120)
                txt=' '.join(l.strip().removeprefix('*').strip() if not l.startswith('/**') else l for l in ls[k:])
                first='' if ls[k].startswith('/**') else ' *  '
                w=textwrap.wrap(txt,120,initial_indent=first,subsequent_indent=' *  ',break_long_words=False,break_on_hyphens=False)
                paras[i]='\n'.join(ls[:k]+w)
        block='\n *\n'.join(paras)
    out.append(block)
s=''.join(out)
open('contract.ts','w').write(s)
t=open('test/workers/files.cases.ts').read()
m='''  "two waiting copies of one document that are the same bytes are given once'''
new='''  // canon:57kkxv — An upload is one capture under the digest of the whole file
  "the same bytes come again are put in the place of altered ones, as the judge of files knows of them": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    let answer: () => unknown = () => ({ use: "released" });
    value(registerFileUse(w.keeping, (() => answer()) as never));
    const words = [
      { says: { use: "held", code: "file_altered" }, isMended: true },
      // The judge can't be read.
      { says: null, isMended: true },
      // It has not found it yet, and nothing is read for that.
      { says: { use: "released" }, isMended: false },
    ];
    for (const [n, { says, isMended }] of words.entries())
      for (const way of ["whole", "parts"]) {
        const parts = [bytesOf(5 * MiB, 10 * n + 1), bytesOf(way.length, 10 * n + 2)] as const;
        answer = () => ({ use: "released" });
        const { whole } = await inParts(w, parts);
        w.name(whole.capture, asDocument(doc(1)));
        await w.settle();
        const last = w.given().at(-1)?.position ?? null;
        const wrong = bytesOf(whole.bytes, 99);
        await w.spoil(whole.capture, wrong);
        answer = () => says;
        if (way === "whole") value(await w.kept.keep(stream(...parts), whole.capture));
        else await inParts(w, parts, whole.capture);
        if (way === "whole") value(await w.kept.keepOutside(joined(...parts), whole.capture));
        await w.settle();
        const held = sha256(value(await w.kept.read(whole.capture, 0, whole.bytes)));
        const given = w.given(last).map(({ capture, sound }) => [capture, sound]);
        assert.deepEqual(
          [way, says, held, given],
          [way, says, isMended ? whole.capture : sha256(wrong), isMended ? [[whole.capture, true]] : []],
        );
      }
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "altered bytes are put again once by the same bytes come twice at once, and no read finds the file gone meanwhile":
    async (state, env) => {
      const w = await world(state, env);
      const bytes = text("The Board approved the lease.");
      const { capture } = value(await w.kept.keep(stream(bytes), null));
      w.name(capture, asDocument(doc(1)));
      w.name(capture, asDocument(doc(2)));
      const last = w.given().at(-1)?.position ?? null;
      await w.spoil(capture, text("The Board rejected the lease."));
      // Each document's file is judged apart, and one alone is known to be altered.
      const judge = (document: string) =>
        document === doc(2) ? { use: "held", code: "file_altered" } : { use: "released" };
      value(registerFileUse(w.keeping, judge as never));
      const done: string[] = [];
      const read: (string | undefined)[] = [];
      w.bucket.after = async (method, key) => {
        if (!key.endsWith(capture) || (method !== "delete" && method !== "put")) return;
        done.push(method);
        if (method === "delete") read.push(codeOf(await w.kept.read(capture, 0, 100)));
      };
      const kept = await Promise.all([w.kept.keep(stream(bytes), null), w.kept.keep(stream(bytes), null)]);
      assert.ok(kept.some(({ ok }) => ok));
      await w.settle();
      assert.deepEqual([done.filter((method) => method === "delete"), read], [["delete"], ["files_unavailable"]]);
      assert.deepEqual(value(await w.kept.read(capture, 0, 100)), bytes);
      assert.deepEqual(
        w.given(last).map(({ document, sound }) => [document, sound]),
        [
          [doc(1), true],
          [doc(2), true],
        ],
      );
      assert.deepEqual(await w.stored(), [capture]);
    },

'''
assert t.count(m)==1
# one arrival a way
new=new.replace('''        if (way === "whole") value(await w.kept.keep(stream(...parts), whole.capture));
        else await inParts(w, parts, whole.capture);
        if (way === "whole") value(await w.kept.keepOutside(joined(...parts), whole.capture));
''','''        if (way === "whole") value(await w.kept.keepOutside(joined(...parts), whole.capture));
        else await inParts(w, parts, whole.capture);
''')
t=t.replace(m,new+m)
open('test/workers/files.cases.ts','w').write(t)
