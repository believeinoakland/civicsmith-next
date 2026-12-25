exec(open('/tmp/claude-0/s/952222146101/scratchpad/captured/w4-captured-files/edit.py').read().split("sub('src/tables.ts'")[0])
sub('test/workers/world.ts',[
('const bucket = { isDown: false, before: async (_method: string, _key: string): Promise<void> => {} };','''const bucket = {
    isDown: false,
    before: async (_method: string, _key: string): Promise<void> => {},
    after: async (_method: string, _key: string): Promise<void> => {},
  };'''),
('        return Reflect.apply(held, target, [key, ...given]) as unknown;','''        const answer = (await Reflect.apply(held, target, [key, ...given])) as unknown;
        await bucket.after(String(method), key);
        return answer;'''),
('''    purge: async (document: Id<string>): Promise<void> =>
      void value(await purge(store, name, { form: "bundle", bundle: document })),''','''    /** Purges one document, or with `null` the whole store. */
    purge: async (document: Id<string> | null): Promise<void> =>
      void value(await purge(store, name, document === null ? { form: "whole" } : { form: "bundle", bundle: document })),'''),
])
sub('test/workers/files.cases.ts',[
('''    assert.equal(w.kept.held(begun), null);
    await w.settle();
    assert.deepEqual(await w.stored(), []);
  },

  "a whole that''','''    assert.equal(w.kept.held(begun), null);
    // Asked again, it is said to be gone, and not to be wrong.
    assert.equal(codeOf(await w.kept.finish(begun)), "file_absent");
    await w.settle();
    assert.deepEqual(await w.stored(), []);
  },

  "an empty file finished is answered again, until it is cleared": async (state, env) => {
    const w = await world(state, env);
    const begun = await w.kept.begin(null, 0);
    const kept = value(await w.kept.finish(begun));
    assert.equal(kept?.capture, sha256(""));
    await w.settle();
    assert.deepEqual(value(await w.kept.finish(begun)), kept);
    await w.pass(DAY);
    assert.equal(codeOf(await w.kept.finish(begun)), "file_absent");
  },

  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  "parts dropped, or left by a sender who went away, are cleared at once in an idle instance": async (state, env) => {
    const w = await world(state, env);
    const begun = await w.kept.begin(null, null);
    value(await w.kept.part(begun, 0, bytesOf(5 * MiB, 1)));
    await w.kept.drop(begun);
    assert.equal(w.alarm(), w.now());
    await w.settle();
    async function* broken() {
      yield bytesOf(6 * MiB, 1);
      throw new Error("the sender went away");
    }
    await assert.rejects(() => w.kept.keep(broken(), null), /went away/);
    assert.equal(w.alarm(), w.now());
    await w.settle();
    assert.deepEqual(await w.stored(), []);
  },

  "a part that went wrong in the bucket is put anew as its bytes come again": async (state, env) => {
    const w = await world(state, env);
    const parts = [bytesOf(5 * MiB, 1), bytesOf(MiB, 2)] as const;
    const other = await w.kept.begin(null, null);
    for (const [index, bytes] of parts.entries()) value(await w.kept.part(other, index, bytes));
    await w.spoil(sha256(parts[1]), bytesOf(MiB, 8));
    const { whole } = await inParts(w, parts, sha256(joined(...parts)));
    assert.equal(value(await w.kept.finish(other))?.capture, whole.capture);
  },

  "a whole that'''),
('''  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "one whose''','''  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "bytes that take the place of an altered file are not lost where they can't be put": async (state, env) => {
    const w = await world(state, env);
    const parts = [bytesOf(5 * MiB, 1), bytesOf(MiB, 2)] as const;
    const { whole } = await inParts(w, parts);
    w.name(whole.capture, asDocument(doc(1)));
    await w.spoil(whole.capture, bytesOf(whole.bytes, 9));
    await w.spoil(sha256(parts[1]), bytesOf(MiB, 8));
    await w.settle();
    w.bucket.after = async (method, key) => {
      if (method === "delete" && key.endsWith(whole.capture)) w.bucket.isDown = true;
    };
    assert.equal(codeOf(await w.kept.keepOutside(joined(...parts), whole.capture)), "files_unavailable");
    w.bucket.isDown = false;
    w.bucket.after = async () => {};
    await w.settle();
    assert.deepEqual(
      w.given().map(({ sound }) => sound),
      [true],
    );
    assert.equal(sha256(value(await w.kept.read(whole.capture, 0, whole.bytes))), whole.capture);
    assert.deepEqual(await w.stored(), [whole.capture]);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "one whose'''),
('''  "a file never finished goes''','''  "bytes kept twice at once are held, though one keeping was cleared before the other had its answer": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = text("twice at once");
    let answer = () => {};
    const isAnswered = new Promise<void>((resolve) => (answer = resolve));
    let isPut = () => {};
    const wasPut = new Promise<void>((resolve) => (isPut = resolve));
    w.bucket.after = async (method) => {
      if (method !== "put") return;
      w.bucket.after = async () => {};
      isPut();
      await isAnswered;
    };
    const late = w.kept.keep(stream(bytes), null);
    await wasPut;
    const { capture } = value(await w.kept.keep(stream(bytes), null));
    w.name(capture, { as: "work", work: "request 1" });
    w.letGo({ work: "request 1" });
    await w.settle();
    assert.deepEqual(await w.stored(), []);
    answer();
    value(await late);
    w.name(capture, asDocument(doc(1)));
    assert.deepEqual(value(await w.kept.read(capture, 0, 100)), bytes);
  },

  "a file never finished goes'''),
('''    await w.purge(doc(1));
    await w.pass(DAY);
    assert.deepEqual(await w.stored(), [shared]);
''','''    await w.purge(doc(1));
    await armFiles(w.hold);
    assert.equal(w.alarm(), w.now());
    await w.settle();
    assert.deepEqual(await w.stored(), [shared]);
'''),
('''    await w.pass(2 * DAY);
    assert.equal(waitsOutside(w.hold, capture), true);
''','''    // A purge leaves it, as it leaves the inbox.
    await w.purge(null);
    await w.pass(2 * DAY);
    assert.equal(waitsOutside(w.hold, capture), true);
    assert.equal(w.kept.known(capture)?.bytes, bytes.length);
'''),
('''    rebuilt(capturedFilesRebuild(back.keeping));
    rebuilt(capturedFilesRebuild(back.keeping));
''','''    rebuilt(capturedFilesRebuild(back.keeping));
    rebuilt(capturedFilesRebuild(back.keeping));
    // Kept again, its bytes are read and stay: a copy has no parts to make them of again.
    back.bucket.before = async (method) => assert.notEqual(method, "delete");
'''),
])
