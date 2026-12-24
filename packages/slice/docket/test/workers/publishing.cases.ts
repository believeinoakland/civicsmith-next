// Whether something may be published now: by its own arrival's withdrawal and no other, by the copy that would go, and by
// what a court ordered or was deleted as unlawful, whichever fingerprint named it.
import assert from "node:assert/strict";
import { admitRegisterPart, arrivalsOf, expungeDocument, limitToProjects } from "@civicsmith/intake-capture";
import { answerAsSource, knock, pullItem, recordGiver, recordWithdrawal } from "@civicsmith/intake-sources";
import { sha256 } from "@civicsmith/kernel-grammar";
import { markPhoto, readCopy } from "@civicsmith/slice-content";
import type { EntryBody } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DAY, MINUTE, STRANGER, TIPS, value, type World } from "@civicsmith/world";
import { carried, placed } from "@civicsmith/world/editions";
import { bring, capture, capturingOf } from "@civicsmith/world/intake-capture";
import { contentsOf } from "@civicsmith/world/slice-content";
import {
  declineFiling,
  type FilingStated,
  fileToDocket,
  type MayPublish,
  mayPublish,
  type NotPublished,
  readFiling,
  restateFiling,
  type ToPublish,
  weigh,
} from "../../contract.ts";
import {
  aCase,
  docketOf,
  fileOf,
  NEIGHBOR,
  on,
  orders,
  outcome,
  redacted,
  renamed,
  response,
  STATED,
  world,
  zipped,
} from "./world.ts";

/** A small picture, whose file names who took it. */
const PHOTO = Uint8Array.from(
  atob(
    [
      "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAGnRFWHRBdXRob3IAU0VDUkVUIHBob3RvZ3JhcGhlci4BqxQAAAbMSURBVHjaDc",
      "2RGoUwAIDRMAzDMBwOh+Gw76fhcBgOh2EYDsMwDIfD4XAY3nte4HRdR98xdIwdU8fcITpkh+pYOnTH2mE6bIfr2Dp8R+jYO46OsyN2XB13x9Px",
      "dqSO3FE6akfr+Dq6rqfvGXrGnqln7hE9skf1LD26Z+0xPbbH9Ww9vif07D1Hz9kTe66eu+fpeXtST+4pPbWn9Xz9PxjoB4aBcWAamAfEgBxQA8",
      "uAHlgHzIAdcAPbgB8IA/vAMXAOxIFr4B54Bt6BNJAHykAdaAPf8A9G+pFhZByZRuYRMSJH1MgyokfWETNiR9zINuJHwsg+coycI3HkGrlHnpF3",
      "JI3kkTJSR9rIN/6DiX5imBgnpol5QkzICTWxTOiJdcJM2Ak3sU34iTCxTxwT50ScuCbuiWfinUgTeaJM1Ik28U3/YKafGWbGmWlmnhEzckbNLD",
      "N6Zp0xM3bGzWwzfibM7DPHzDkTZ66Ze+aZeWfSTJ4pM3WmzXzzPxD0gkEwCibBLBACKVCCRaAFq8AIrMAJNoEXBMEuOASnIAouwS14BK8gCbKg",
      "CKqgCT7xDyS9ZJCMkkkyS4RESpRkkWjJKjESK3GSTeIlQbJLDskpiZJLckseyStJkiwpkippkk/+A0WvGBSjYlLMCqGQCqVYFFqxKozCKpxiU3",
      "hFUOyKQ3EqouJS3IpH8SqSIiuKoiqa4lP/YKFfGBbGhWlhXhALckEtLAt6YV0wC3bBLWwLfiEs7AvHwrkQF66Fe+FZeBfSQl4oC3WhLXzLP9D0",
      "mkEzaibNrBEaqVGaRaM1q8ZorMZpNo3XBM2uOTSnJmouza15NK8mabKmaKqmaT79D1b6lWFlXJlW5hWxIlfUyrKiV9YVs2JX3Mq24lfCyr5yrJ",
      "wrceVauVeelXclreSVslJX2sq3/gNDbxgMo2EyzAZhkAZlWAzasBqMwRqcYTN4QzDshsNwGqLhMtyGx/AakiEbiqEamuEz/8DSWwbLaJkss0VY",
      "pEVZFou2rBZjsRZn2SzeEiy75bCclmi5LLflsbyWZMmWYqmWZvnsP3D0jsExOibH7BAO6VCOxaEdq8M4rMM5Nod3BMfuOBynIzoux+14HK8jOb",
      "KjOKqjOT73Dzb6jWFj3Jg25g2xITfUxrKhN9YNs2E33Ma24TfCxr5xbJwbcePauDeejXcjbeSNslE32sa3/QNP7xk8o2fyzB7hkR7lWTzas3qM",
      "x3qcZ/N4T/DsnsNzeqLn8tyex/N6kid7iqd6mufz/yDQB4bAGJgCc0AEZEAFloAOrAETsAEX2AI+EAJ74AicgRi4AnfgCbyBFMiBEqiBFvjCP9",
      "jpd4adcWfamXfEjtxRO8uO3ll3zI7dcTvbjt8JO/vOsXPuxJ1r5955dt6dtJN3yk7daTvf/g8O+oPhYDyYDuYDcSAP1MFyoA/WA3NgD9zBduAP",
      "wsF+cBycB/HgOrgPnoP3IB3kg3JQD9rBd/yDk/5kOBlPppP5RJzIE3WynOiT9cSc2BN3sp34k3Cynxwn50k8uU7uk+fkPUkn+aSc1JN28p3/IN",
      "JHhsgYmSJzRERkREWWiI6sEROxERfZIj4SInvkiJyRGLkid+SJvJEUyZESqZEW+eI/uOgvhovxYrqYL8SFvFAXy4W+WC/Mhb1wF9uFvwgX+8Vx",
      "cV7Ei+vivngu3ot0kS/KRb1oF9/1D276m+FmvJlu5htxI2/UzXKjb9Ybc2Nv3M1242/CzX5z3Jw38ea6uW+em/cm3eSbclNv2s13/4OH/mF4GB",
      "+mh/lBPMgH9bA86If1wTzYB/ewPfiH8LA/HA/nQ3y4Hu6H5+F9SA/5oTzUh/bwPf/gpX8ZXsaX6WV+ES/yRb0sL/plfTEv9sW9bC/+JbzsL8fL",
      "+RJfrpf75Xl5X9JLfikv9aW9fO8/SPSJITEmpsScEAmZUIkloRNrwiRswiW2hE+ExJ44EmciJq7EnXgSbyIlcqIkaqIlvvQPMn1myIyZKTNnRE",
      "ZmVGbJ6MyaMRmbcZkt4zMhs2eOzJmJmStzZ57Mm0mZnCmZmmmZL/+DQl8YCmNhKswFUZAFVVgKurAWTMEWXGEr+EIo7IWjcBZi4SrchafwFlIh",
      "F0qhFlrhK/+g0leGyliZKnNFVGRFVZaKrqwVU7EVV9kqvhIqe+WonJVYuSp35am8lVTJlVKplVb56j9o9I2hMTamxtwQDdlQjaWhG2vDNGzDNb",
      "aGb4TG3jgaZyM2rsbdeBpvIzVyozRqozW+9g8++o/hY/yYPuYP8SE/1MfyoT/WD/NhP9zH9uE/wsf+cXycH/Hj+rg/no/3I33kj/JRP9rH9/ED",
      "FhNITNlr1MEAAAAASUVORK5CYII=",
    ].join(""),
  ),
  (one) => one.charCodeAt(0),
);
const weighed = async (w: World, what: ToPublish) => value(await weigh(docketOf(w), await w.as("ann"), what));
const judged = async (w: World, what: ToPublish): Promise<MayPublish> => {
  const its = await weighed(w, what);
  return mayPublish(docketOf(w), await w.as("ann"), its);
};
/** What stands in the way of publishing something, none where it may be. */
const why = async (w: World, what: ToPublish): Promise<readonly NotPublished[]> => {
  const found = await judged(w, what);
  return found.may ? [] : found.why;
};
const may = async (w: World, what: ToPublish) => {
  const found = await judged(w, what);
  return found.may ? found : assert.fail(JSON.stringify(found.why));
};
const files = async (w: World, states: ReturnType<typeof outcome>, document: string) =>
  (await w.done("bo", fileToDocket, { states, rests: on(document) })).filing;
/** States who gave one arrival of a document that ann brought in, counted from 0. */
const gives = async (w: World, document: string, giver: unknown, nth = 0) => {
  const arrived = arrivalsOf(capturingOf(w), document as never)[nth]?.at;
  const stated = { document, arrived, giver, reason: "I asked them." };
  return (await w.done("ann", recordGiver, stated as never)).source;
};
const withdraws = async (w: World, source: string | null) => {
  w.clock.advance(MINUTE);
  const given = new Date(w.clock.now()).toISOString();
  const evidence = { words: "They wrote to us.", cites: null };
  await w.done("dee", recordWithdrawal, { source, of: "everything", given, evidence } as never);
  w.clock.advance(MINUTE);
};
const isUntold = async (w: World, filing: string) => (await w.done("ann", readFiling, { filing })).senderUntold;

export const Cases = casesObject({
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "a response goes by what its own giver took back, whoever else took back the same words, and though its document is gone":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const { document } = await bring(w, "We disagree.");
      const subjects = await files(w, response(of), document);
      await w.settle();
      // Nobody has said who gave it, which holds nothing back and is said.
      const whole = { filing: subjects, as: "whole" } as const;
      const untold = await may(w, whole);
      assert.deepEqual([untold.senderUntold, untold.brings, await isUntold(w, subjects)], [true, document, true]);
      const source = await gives(w, document, "someone_new");
      w.clock.advance(MINUTE);
      await bring(w, "We disagree.");
      const theirs = await files(w, response(of, NEIGHBOR), document);
      await withdraws(w, await gives(w, document, "someone_new", 1));
      const neighbors = { filing: theirs, as: "whole" } as const;
      assert.deepEqual(await why(w, neighbors), [{ bar: "sender_withdrew" }]);
      const told = await may(w, whole);
      const digest = sha256("We disagree.");
      assert.deepEqual([told.senderUntold, told.file?.sha256, told.captured?.sealed], [false, digest, false]);
      const declines = async (filing: string) => {
        const { seen } = await w.done("ann", readFiling, { filing });
        return { filing, seen, because: "withdrawn", reason: "They took it back." } as const;
      };
      assert.equal(await w.refused("ann", declineFiling, await declines(subjects)), "must_be_listed");

      await withdraws(w, source);
      const removal = { document, ground: { ground: "confidential" }, reason: "They asked." };
      await w.done("ann", expungeDocument, removal as never);
      await w.settle();
      for (const as of ["whole", "receipt"] as const) {
        const bars = await why(w, { filing: subjects, as });
        assert.deepEqual(bars, [{ bar: "document_gone" }, { bar: "sender_withdrew" }]);
      }
      await w.done("ann", declineFiling, await declines(subjects));
    },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "a withdrawal that waits holds the response its sender knocked with, and one of before the day it came is of another":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const secret = "a secret of their own, long enough";
      const sent = { material: { text: "We disagree." }, note: null, contact: null, secret: { own: secret } };
      const { receipt } = await w.done(STRANGER, knock, sent);
      const stated = { ...STATED, purpose: { question: null, project: null }, limitedTo: null };
      const pulls = { item: receipt, stated, reason: "It answers the case." };
      const { filed } = await w.done("dee", pullItem, pulls as never);
      w.clock.advance(MINUTE);
      const { document } = filed as { document: string };
      const filing = await files(w, response(of), document);
      await w.settle();
      const whole = { filing, as: "whole" } as const;
      assert.equal((await may(w, whole)).senderUntold, false);
      await w.done(STRANGER, answerAsSource, { secret, ask: null, answer: "withdraw" });
      assert.deepEqual(await why(w, whole), [{ bar: "source_protected" }]);
      assert.deepEqual(await why(w, { filing, as: "receipt" }), [{ bar: "source_protected" }]);

      // A member brings in a letter that came days before its giver took everything back, and one that came since.
      const { document: first } = await bring(w, "Our letter.");
      const source = await gives(w, first, "someone_new");
      await withdraws(w, source);
      const today = () => new Date(w.clock.now()).toISOString().slice(0, 10);
      const came = today();
      await w.pass(3 * DAY);
      const brings = async (text: string, received: string) => {
        const letter = await bring(w, text);
        await gives(w, letter.document, { source });
        const its = await files(w, response(of, { received }), letter.document);
        await w.settle();
        return why(w, { filing: its, as: "whole" });
      };
      assert.deepEqual(await brings("Our first letter.", came), [{ bar: "sender_withdrew" }]);
      assert.deepEqual(await brings("Our new letter.", today()), []);
    },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a photo goes as its copy, its own fingerprint sealed; and an order that names it by one fingerprint holds it in the other":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const { document } = await bring(w, PHOTO, { name: "photo.png" });
      await gives(w, document, "no_one");
      await w.settle();
      const filing = await files(w, outcome(one.case, { printed: { is: "covered" } }), document);
      const whole = { filing, as: "whole" } as const;
      assert.deepEqual(await why(w, whole), [{ bar: "photo_unchecked" }]);
      const marks = async (box: readonly number[]) => {
        await w.done("bo", markPhoto, { document, areas: [{ box, shows: "person", reason: null }] } as never);
        // What was marked in the same instant may be a change since.
        w.clock.advance(MINUTE);
      };
      await marks([0, 0, 8, 8]);
      const early = await weighed(w, whole);
      const ann = await w.as("ann");
      assert.equal(mayPublish(docketOf(w), ann, early).may, true);
      await marks([16, 16, 24, 24]);
      assert.deepEqual(mayPublish(docketOf(w), ann, early), { may: false, why: [{ weighAgain: true }] });

      const { brings, captured, file } = await may(w, whole);
      assert.ok(captured?.copy?.as === "photo_copy" && file !== null);
      const original = sha256(PHOTO);
      assert.deepEqual([brings, captured.sealed, captured.carried], [document, true, true]);
      assert.ok(captured.sha256 !== original && file.sha256 === captured.copy.copy && file.sha256 !== original);
      const range = { offset: 0, length: file.bytes };
      const { bytes } = value(await readCopy(contentsOf(w), ann, document as never, file.sha256, range));
      assert.ok(!new TextDecoder("latin1").decode(bytes).includes("SECRET"));

      // The public docket takes it as it was answered.
      carried(w, bytes);
      const body = { kind: "disclosure", shelf: "listed", says: "It was left out.", captured } as const;
      await placed(w, one, body as EntryBody as never, "ann", { brings });
      const elsewhere = await aCase(w);
      const sent = await files(w, response(elsewhere.case), document);
      assert.equal((await may(w, { filing: sent, as: "whole" })).captured?.sha256, original);
      const parts = [{ part: "material", material: captured.sha256 }] as const;
      await orders(w, one, "A court ordered a photo sealed.", { effect: "seal", parts });
      const held = [{ order: { case: one.case, entry: 2 } }];
      assert.deepEqual(await why(w, { filing: sent, as: "whole" }), held);
      assert.deepEqual(await why(w, whole), held);
      assert.deepEqual(await why(w, { filing: sent, as: "receipt" }), []);
      assert.deepEqual((await w.done("ann", readFiling, { filing: sent })).bars, []);
      await orders(w, one, "The order is lifted.", { effect: "unseal", order: 2, parts: null });
      assert.deepEqual(await why(w, whole), []);
    },

  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  "a document an owner brings is held for all that bars one the team adds, and for having been deleted as unlawful":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const [paper] = one.about.papers;
      assert.ok(paper !== undefined);
      const { document } = paper;
      await w.settle();
      const its = (over: object = {}) =>
        ({ document, origin: "The counter", printed: { is: "none" }, ...over }) as const;
      assert.deepEqual(await why(w, its() as ToPublish), [{ bar: "source_protected" }]);
      await gives(w, document, "no_one");
      assert.equal((await may(w, its() as ToPublish)).brings, document);
      assert.deepEqual(await why(w, its({ printed: null, origin: null }) as ToPublish), [
        { bar: "home_not_looked_for" },
        { bar: "origin_missing" },
      ]);
      assert.deepEqual(await why(w, its({ printed: { is: "covered" } }) as ToPublish), [{ bar: "home_to_cover" }]);

      const alone = await bring(w, "For the project alone.");
      await gives(w, alone.document, "no_one");
      const limits = { documents: [alone.document], projects: [TIPS], reason: "It was given in confidence." };
      await w.done("ann", limitToProjects, limits);
      await w.settle();
      assert.deepEqual(await why(w, its({ document: alone.document }) as ToPublish), [{ bar: "document_limited" }]);
      const hidden = await weigh(docketOf(w), await w.as("dee"), its({ document: alone.document }) as ToPublish);
      assert.deepEqual(hidden, { ok: false, code: "document_unknown" });

      const cause = sha256(paper.bytes);
      const ground = { is: "unlawful_to_hold" } as const;
      const deletion = { kind: "deletion", shelf: "listed", ground, reason: "It may not be held." } as const;
      await placed(w, one, deletion, "ann", { unlawful: [cause] });
      const by = { case: one.case, entry: 1 };
      assert.deepEqual(await why(w, its() as ToPublish), [{ unlawful: { by, cause } }]);
    },
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  "once the original of a copy is gone, an owner is told that it can't be told how the copy's file was fetched": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const { document } = await bring(w, "The vote was held at a home.");
    await gives(w, document, "no_one");
    const copy = await redacted(w, document, "The vote was held.");
    const whole = { filing: await files(w, outcome(of, { printed: { is: "covered" } }), copy), as: "whole" } as const;
    await w.settle();
    assert.equal((await may(w, whole)).file?.signedIn, false);
    const ground = { ground: "unlawful_to_hold" };
    await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." } as never);
    await w.settle();
    assert.equal((await may(w, whole)).file?.signedIn, true);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  "a file cut from an archive that a member covered is never taken for covered, and is told as supplied though the archive was fetched":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const { document } = await bring(w, await zipped(bytesOf("The vote was held at a home.")), {
        name: "vote.txt.gz",
      });
      await gives(w, document, "no_one");
      const arrivals = s.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%intake_capture%_arrival'")
        .one();
      s.storage.sql.exec(`UPDATE "${String(arrivals.name)}" SET came = 'fetched' WHERE document = ?`, document);
      const cut = await fileOf(w, await redacted(w, document, await zipped(bytesOf("The vote was held."))));
      const filing = await files(w, outcome(of, { printed: { is: "covered" } }), cut);
      const { bars, seen } = await w.done("ann", readFiling, { filing });
      assert.deepEqual(bars, ["home_to_cover"]);
      await w.done("bo", restateFiling, {
        filing,
        seen,
        states: outcome(of),
        why: "Nothing is left in it.",
        copy: null,
      });
      assert.equal((await may(w, { filing, as: "whole" })).file?.supplied, true);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  "a home address that the original of a redacted archive shows too still bars its file once that archive is expunged, whoever asks":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const text = "We wrote it, from 4 Shore Road.";
      const over = { name: "letter.txt.gz", limitedTo: [TIPS] };
      const { document } = await bring(w, await zipped(bytesOf(text)), over);
      await w.settle();
      const copy = await redacted(w, document, await renamed(text));
      const filing = await files(w, outcome(of, { printed: { is: "covered" } }), await fileOf(w, copy));
      const isBarred = async (who: string) =>
        (await w.done(who, readFiling, { filing })).bars.includes("home_to_cover");
      assert.deepEqual([await isBarred("ann"), await isBarred("dee")], [true, true]);
      const removal = { document: copy, ground: { ground: "confidential" }, reason: "They asked." };
      await w.done("ann", expungeDocument, removal as never);
      await w.settle();
      assert.deepEqual([await isBarred("ann"), await isBarred("dee")], [true, true]);
    },

  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "two documents that were each made the other's copy are judged by how each came itself": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const texts = ["The vote was held. One.", "The vote was held. Two."] as const;
    const first = await capture(w, "https://port.example.org/one", texts[0]);
    const second = await bring(w, texts[1]);
    await gives(w, second.document, "no_one");
    assert.equal(await redacted(w, first.document, texts[1], "security"), second.document);
    assert.equal(await redacted(w, second.document, texts[0], "security"), first.document);
    const filing = await files(w, outcome(of), first.document);
    assert.deepEqual(
      (({ signedIn, supplied }) => ({ signedIn, supplied }))(
        (await may(w, { filing, as: "whole" })).file ?? assert.fail(),
      ),
      { signedIn: false, supplied: true },
    );

    const { inPlaceOf, ...said } = response(of);
    const states = { ...said, kind: "statement" } as unknown as FilingStated;
    const statement = { states, rests: on(first.document) };
    assert.equal(await w.refused("bo", fileToDocket, statement), "copy_not_fitting");
    const arrivals = s.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%intake_capture%_arrival'")
      .one();
    const isSignedIn = "came = 'own_browser' WHERE came = 'given' AND document = ?";
    s.storage.sql.exec(`UPDATE "${String(arrivals.name)}" SET ${isSignedIn}`, second.document);
    await w.done("bo", fileToDocket, statement);
  },

  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  "a part kept of a register's file that a person gave is told as supplied by somebody": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const file = await bring(w, "name,office\nA,Clerk\nB,Mayor\n");
    const observed = {
      route: "register_part",
      locator: { locator: "address", address: "https://register.example.org/offices.csv" },
      fetch: null,
      servedBy: null,
      fromDocument: file.document,
      file: sha256(file.bytes),
      fileOf: "file",
      inside: null,
      fileAt: new Date(w.clock.now()).toISOString(),
      dropped: [],
    } as const;
    async function* rows() {
      yield new TextEncoder().encode("name,office\nA,Clerk\n");
    }
    const bo = await w.as("bo");
    const part = value(await admitRegisterPart(capturingOf(w), bo, observed as never, rows(), "part.csv", bo.caller));
    await w.settle();
    const filing = await files(w, response(of), part.document);
    assert.equal((await may(w, { filing, as: "whole" })).file?.supplied, true);
  },
});
