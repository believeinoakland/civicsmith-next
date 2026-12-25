p='test/workers/files.cases.ts'
s=open(p).read()
new='''  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "bytes put as their file was let go and cleared don't stay in the bucket, though the call that put them was cut off":
    async (state, env) => {
      const w = await world(state, env);
      value(registerFileUse(w.keeping, (() => ({ use: "held", code: "file_altered" })) as never));
      const document = doc(1);
      for (const was of ["new", "altered"]) {
        const bytes = text(`The Board approved the lease, a file that is ${was}.`);
        const capture = sha256(bytes);
        const letGo = async () => {
          w.name(capture, asDocument(document));
          w.letGo({ document, as: "document" });
          await w.settle();
          assert.deepEqual(await w.stored(), []);
        };
        if (was === "altered") {
          value(await w.kept.keep(stream(bytes), null));
          w.name(capture, asDocument(document));
          await w.settle();
          await w.spoil(capture, text("The Board rejected the lease."));
        }
        let isFirst = true;
        const once = async (method: string, key: string) => {
          if (!isFirst || !key.endsWith(capture) || method !== (was === "new" ? "put" : "get")) return;
          isFirst = false;
          if (was === "new") value(await w.kept.keep(stream(bytes), null));
          await letGo();
        };
        if (was === "new") w.bucket.before = once;
        w.bucket.after = async (method, key) => {
          if (was === "altered") await once(method, key);
          if (!isFirst && method === "put" && key.endsWith(capture) && w.kept.known(capture) === null)
            throw new Error("the call was cut off");
        };
        assert.equal(codeOf(await w.kept.keep(stream(bytes), null)), "files_unavailable");
        w.bucket.before = async () => {};
        w.bucket.after = async () => {};
        await w.pass(2 * DAY);
        assert.deepEqual([was, w.kept.known(capture), await w.stored()], [was, null, []]);
      }
    },

  "a file of one byte that was altered is never said to be absent, though its bytes can't be put again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = text("A");
    const { capture } = value(await w.kept.keep(stream(bytes), null));
    w.name(capture, asDocument(doc(1)));
    await w.settle();
    await w.spoil(capture, text("B"));
    value(registerFileUse(w.keeping, (() => ({ use: "held", code: "file_altered" })) as never));
    w.bucket.after = async (method) => {
      if (method === "delete") w.bucket.isDown = true;
    };
    assert.equal(codeOf(await w.kept.keep(stream(bytes), null)), "files_unavailable");
    w.bucket.isDown = false;
    w.bucket.after = async () => {};
    const answers = async () => [codeOf(await w.kept.read(capture, 0, 1)), codeOf(await w.kept.size(capture))];
    assert.deepEqual(await answers(), ["files_unavailable", "files_unavailable"]);
    await w.settle();
    assert.deepEqual(await answers(), ["files_unavailable", "files_unavailable"]);
    value(await w.kept.keep(stream(bytes), null));
    assert.deepEqual(value(await w.kept.read(capture, 0, 1)), bytes);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file that came in one part, altered before it was finished, is not said to be sound": async (state, env) => {
    const w = await world(state, env);
    const bytes = text("The Board approved the lease.");
    const { capture } = value(await w.kept.keep(stream(bytes), null));
    w.name(capture, asDocument(doc(1)));
    await w.settle();
    let answer: unknown = { use: "released" };
    value(registerFileUse(w.keeping, (() => answer) as never));
    const last = w.given().at(-1)?.position ?? null;
    const begun = await w.kept.begin(capture, null);
    value(await w.kept.part(begun, 0, bytes));
    await w.spoil(capture, text("The Board rejected the lease."));
    answer = { use: "held", code: "file_altered" };
    value(await w.kept.finish(begun));
    await w.settle();
    assert.deepEqual(
      w.given(last).map(({ sound }) => sound),
      [false],
    );
    // The next arrival puts it again, and it is given once for its part and its end.
    await inParts(w, [bytes], capture);
    assert.deepEqual(value(await w.kept.read(capture, 0, 100)), bytes);
    const again = w.given(last).map(({ position, sound }) => [position, sound]);
    assert.deepEqual(
      again.map(([, sound]) => sound),
      [true],
    );
    // Until the judge was woken for it, it says still that it is altered: one more arrival gives nothing more.
    value(await w.kept.keep(stream(bytes), null));
    assert.deepEqual(
      w.given(last).map(({ position, sound }) => [position, sound]),
      again,
    );
  },

'''
m='  "two waiting copies of one document that are the same bytes are given once, and stay until both go"'
assert s.count(m)==1
open(p,'w').write(s.replace(m,new+m))
