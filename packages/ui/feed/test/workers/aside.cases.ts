import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, DAY, DUES, START, TIPS } from "@civicsmith/world";
import { setItemsAside, takeBackSettingAside, whatIAnswered } from "../../contract.ts";
import { inProject, keys, question, to, world } from "./world.ts";

const aside = (project: string, ...items: string[]) => ({
  project,
  items,
  as: "dismissed",
  reason: "It is the same lease,\nseen twice.",
});

export const Cases = casesObject({
  // canon:v9v6gc — Nothing is taken up automatically, and setting a Noticed item aside is one project's decision
  "what a project sets aside leaves its own list, stays under the other, and comes back when taken back": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.said.above.set("a", [TIPS, DUES]);
    w.said.items = [{ kind: "noticed", key: "a" }];
    const under = async (who: string) => (await w.feed(who)).map(({ homes }) => homes.cases.map(({ id }) => id));
    const item = "others-2:a";
    await w.done("bo", setItemsAside, aside(TIPS, item));
    assert.deepEqual(await under("ann"), [[DUES]]);
    assert.deepEqual(await under("cy"), [[DUES]]);
    assert.deepEqual(await under("bo"), [], "every project of it that bo sees has decided");
    await w.done("cy", setItemsAside, aside(DUES, item));
    assert.deepEqual(await under("ann"), []);
    const [answer, asked] = [{ project: TIPS as never, member: actor("dee") }, at(START - DAY)] as const;
    w.said.answered = [
      { ...answer, answer: "decline", asked, at: at(START) },
      // A project ann may no longer see.
      { ...answer, project: "PROJ-gone" as never, answer: "grant", asked, at: at(START) },
    ];
    // canon:802szw — A member can ask what they answered; their own forwards, snoozes and set-asides are listed to them alone
    const about = { kind: "project", id: TIPS, title: `Project ${TIPS}` };
    assert.deepEqual((await w.done("ann", whatIAnswered, { after: null, limit: 10 })).answered, [
      { did: "answered_request", subject: about, member: "dee", answer: "decline", asked, at: at(START) },
    ]);
    w.said.answered = [];
    const { answered } = await w.done("bo", whatIAnswered, { after: null, limit: 10 });
    assert.deepEqual(
      answered.map((one) => one.did === "set_aside" && [one.item, one.project, one.as, one.reason]),
      [[item, TIPS, "dismissed", "It is the same lease, seen twice."]],
    );
    const back = { project: TIPS, item, reason: "It is another lease." };
    assert.equal(await w.refused("cy", takeBackSettingAside, back), "case_unknown", "a project cy doesn't see");
    await w.done("ann", takeBackSettingAside, back);
    assert.deepEqual(await under("ann"), [[TIPS]]);
    assert.equal(await w.refused("ann", takeBackSettingAside, back), "item_unknown");
  },

  // canon:cdr31y — When one act is applied to a selection, each item succeeds or stays in the list with its reason
  // canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
  "each item of a selection is set aside or kept with why, as its own item had said": async (state, env) => {
    const w = world(state, env);
    w.said.questions.set("INQ-1", { title: "Who voted?" });
    w.said.items = [
      { kind: "noticed", key: "a", case: inProject(TIPS) },
      { kind: "noticed", key: "b", case: question("INQ-1") },
      { kind: "status", key: "c", case: inProject(TIPS) },
      { kind: "noticed", key: "d", case: inProject(DUES) },
      { kind: "noticed", key: "e", case: inProject(TIPS), addressed: to("ann") },
    ];
    const all = ["others-2:a", "others-2:b", "others-3:c", "others-2:d", "others-2:e", "others-2:gone"];
    const said = new Map(
      (await w.feed("ann")).map(({ id, setAside }) => [String(id), setAside.may ? setAside.projects : setAside.why]),
    );
    assert.deepEqual(
      all.map((id) => said.get(id)),
      [[TIPS], "no_project_home", "class_not_set_aside", [DUES], "told_to_one_member", undefined],
    );
    const outcomes = await w.done("ann", setItemsAside, aside(TIPS, ...all));
    assert.deepEqual(
      outcomes.map(({ outcome }) => (outcome.ok ? "aside" : outcome.code)),
      ["aside", "no_project_home", "class_not_set_aside", "not_under_project", "told_to_one_member", "item_unknown"],
    );
    assert.deepEqual([...keys(await w.feed("ann"))].sort(), ["b", "c", "d", "e"]);
    w.said.failing = "others_unreadable";
    const [unread] = await w.done("ann", setItemsAside, aside(TIPS, "others-2:b"));
    assert.equal(unread?.outcome.ok === false && unread.outcome.code, "source_unanswered");
    w.said.failing = null;
    assert.equal(
      await w.refused("ann", setItemsAside, { ...aside(TIPS, "others-2:a"), reason: " " }),
      "text_malformed",
    );
    w.here.members.set("bo", { administers: false, contributes: false, active: true, cover: null });
    assert.equal(await w.refused("bo", setItemsAside, aside(TIPS, "others-2:a")), "capability_missing");
  },

  // canon:nqwfa8 — A Noticed item marking a stage of a declared flow is decided instance by instance, keeping the flow's version
  "an item set aside comes back when it holds an instance nobody had decided": async (state, env) => {
    const w = world(state, env);
    const item = { kind: "noticed", key: "a", case: inProject(TIPS) } as const;
    w.said.items = [{ ...item, instances: ["one", "two"] }];
    await w.done("bo", setItemsAside, aside(TIPS, "others-2:a"));
    assert.deepEqual(await w.feed("bo"), []);
    w.said.items = [{ ...item, instances: ["two", "three"] }];
    assert.equal((await w.feed("bo")).length, 1);
    w.said.items = [{ ...item, instances: ["two"] }];
    assert.deepEqual(await w.feed("bo"), []);
  },
});
