// The steps the walks share: a founder claims a copy, a member is let in, and a file is given and read.
import { createHash } from "node:crypto";
import { CLAIM, type Copy, type Person, until } from "./copy.ts";

export const PASSWORD = "a long password nobody published 7391";

/** Signs a member in at a browser of their own. */
export async function signedIn(copy: Copy, handle: string, password = PASSWORD): Promise<Person> {
  const person = copy.someone();
  await person.does("sign_in", { handle, password });
  return person;
}

/** The founder claims the copy, signs in, and says which team it is. */
export async function founded(copy: Copy): Promise<Person> {
  await copy.someone().does("claim", { oneTime: CLAIM, handle: "fay", password: PASSWORD });
  const fay = await signedIn(copy, "fay");
  await fay.does("record_team", { team: "harbor-watch" });
  await fay.does("choose_profiles", { profiles: ["oakland-alameda"] });
  return fay;
}

/** An administrator invites somebody, who enrolls and signs in. */
export async function letIn(copy: Copy, by: Person, handle: string): Promise<Person> {
  const { secret } = await by.does<{ secret: string }>("invite_member", {
    cover: `the member called ${handle}`,
    capabilities: ["contribute", "create_projects"],
  });
  await copy.someone().does("enroll", { invitation: secret, handle, password: PASSWORD });
  return signedIn(copy, handle);
}

/** A member gives a text file, which is scanned and then read; answers its document. */
export async function given(by: Person, text: string, name = "minutes.txt"): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const { upload } = await by.does<{ upload: string }>("begin_upload", {
    sha256: createHash("sha256").update(bytes).digest("hex"),
    bytes: bytes.length,
    name,
    mediaType: "text/plain",
    arrival: { came: "given", from: "a clerk at the counter", where: null },
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: null,
  });
  await by.does("put_upload_part", { upload, index: 0 }, bytes);
  const { document } = await by.does<{ document: string }>("finish_upload", { upload });
  await until("the reading of the file", async () => {
    const { state } = await by.does<{ state: { text: string; complete?: string } }>("text_of", { document });
    return state.text === "read" && state.complete === "whole" ? state : null;
  });
  return document;
}
