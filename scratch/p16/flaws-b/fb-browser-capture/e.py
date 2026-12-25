p='/home/user/fb-browser-capture/packages/tool/browser-capture/test/chromium.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
r('''  /** Waits for the first event since the call that is of this kind and passes the test. */
  readonly heard: (method: string, is?: (event: Event) => boolean) => Promise<Event>;
''','''  /** Waits for the first event since the call that is of this kind, of this session where one is given, and passes the
   *  test. Only where the session is given does it fail once that page has crashed. */
  readonly heard: (method: string, session?: string, is?: (event: Event) => boolean) => Promise<Event>;
''')
r('''that none of these tests has joined, waiting until one does. */''','''that none of these tests has joined, waiting until one does
   *  or any page has crashed: it may be the one awaited, or the one that was to open it. */''')
r('''  const waiting = new Map<number, { resolve: (value: Answer) => void; reject: (error: Error) => void }>();
''','''  type Wait = { resolve: (value: Answer) => void; reject: (error: Error) => void; session?: string | undefined };
  const waiting = new Map<number, Wait>();
''')
a=s.index("  void ended.then(() => {\n"); b=s.index("  const known = new Set")
s=s[:a]+'''  // Neither a browser that has ended nor a page whose process has crashed answers any more: what waits for one fails.
  let hasEnded = false;
  let anyCrashed = false;
  const crashed = new Set<string>();
  const silent = (session?: string): Error | null => {
    if (hasEnded) return new Error("the browser ended");
    return session !== undefined && crashed.has(session) ? new Error("the page crashed") : null;
  };
  const giveUp = (): void => {
    for (const [id, { reject, session }] of waiting) {
      const why = silent(session);
      if (why === null) continue;
      waiting.delete(id);
      reject(why);
    }
  };
  void ended.then(() => {
    hasEnded = true;
    giveUp();
  });
  listeners.add(({ method, sessionId }) => {
    if (method === "Target.targetCrashed") anyCrashed = true;
    if (method !== "Inspector.targetCrashed" || sessionId === undefined) return;
    crashed.add(sessionId);
    giveUp();
  });
  /** Waits for what the browser is to tell, by a number of its own. */
  const answered = (id: number, session?: string): Promise<Answer> =>
    new Promise((resolve, reject) => {
      waiting.set(id, { resolve, reject, session });
      giveUp();
    });

  const send: Chromium["send"] = (method, params = {}, session) => {
    last += 1;
    if (silent(session) === null)
      toChild.write(`${JSON.stringify({ id: last, method, params, ...(session && { sessionId: session }) })}\\0`);
    return answered(last, session);
  };
  const heard: Chromium["heard"] = (method, session, is = () => true) => {
    last += 1;
    const id = last;
    const listener = (event: Event): void => {
      if (event.method !== method || (session !== undefined && event.sessionId !== session) || !is(event)) return;
      listeners.delete(listener);
      waiting.get(id)?.resolve(event);
      waiting.delete(id);
    };
    listeners.add(listener);
    return answered(id, session) as Promise<Event>;
  };
  // Without this the browser tells of a crash only to whoever has joined the page.
  await send("Target.setDiscoverTargets", { discover: true });

'''+s[b:]
r('''    await send("Page.enable", {}, session);
''','''    await send("Inspector.enable", {}, session);
    await send("Page.enable", {}, session);
''')
r('''        const loaded = heard("Page.loadEventFired", ({ sessionId }) => sessionId === session);
        await send("Page.navigate", { url: address }, session);
        await loaded;
''','''        const loaded = heard("Page.loadEventFired", session);
        await Promise.all([send("Page.navigate", { url: address }, session), loaded]);
''')
r('''        if (next !== undefined) return joined(next.targetId);
''','''        if (next !== undefined) return joined(next.targetId);
        if (anyCrashed) throw new Error("a page crashed");
''')
open(p,'w').write(s)
