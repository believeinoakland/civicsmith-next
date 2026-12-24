// The steps the walks share: a founder claims a copy, a member is let in, and a file is given and read.
import { createHash } from "node:crypto";
import { crc32, deflateSync } from "node:zlib";
import { CLAIM, type Copy, type Person, until } from "./copy.ts";

export const PASSWORD = "a long password nobody published 7391";

/** Signs a member in at a browser of their own. */
export async function signedIn(copy: Copy, handle: string, password = PASSWORD): Promise<Person> {
  const person = copy.someone();
  await person.does("sign_in", { handle, password });
  person.password = password;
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

/** A member gives a file, which is scanned and read after; answers its document. */
export async function handedIn(by: Person, bytes: Uint8Array, name: string, mediaType: string): Promise<string> {
  const { upload } = await by.does<{ upload: string }>("begin_upload", {
    sha256: createHash("sha256").update(bytes).digest("hex"),
    bytes: bytes.length,
    name,
    mediaType,
    arrival: { came: "given", from: "a clerk at the counter", where: null },
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: null,
  });
  await by.does("put_upload_part", { upload, index: 0 }, bytes);
  const { document } = await by.does<{ document: string }>("finish_upload", { upload });
  return document;
}

/** A member gives a text file, and waits until it is read; answers its document. */
export async function given(by: Person, text: string, name = "minutes.txt"): Promise<string> {
  const document = await handedIn(by, new TextEncoder().encode(text), name, "text/plain");
  await until("the reading of the file", async () => {
    const { state } = await by.does<{ state: { text: string; complete?: string } }>("text_of", { document });
    return state.text === "read" && state.complete === "whole" ? state : null;
  });
  return document;
}

/** A photo as a PNG file, of one gray, as wide and as high as is asked. */
export function photo(width: number, height: number): Uint8Array {
  const chunk = (type: string, data: Uint8Array): Buffer => {
    const held = Buffer.concat([Buffer.from(type, "latin1"), data]);
    const [length, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    length.writeUInt32BE(data.length);
    sum.writeUInt32BE(crc32(held));
    return Buffer.concat([length, held, sum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  // Eight bits of gray for each point; every line begins with the filter it was written by, none.
  header[8] = 8;
  const lines = Buffer.alloc((width + 1) * height, 128);
  for (let line = 0; line < height; line++) lines[line * (width + 1)] = 0;
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const chunks = [chunk("IHDR", header), chunk("IDAT", deflateSync(lines)), chunk("IEND", Buffer.alloc(0))];
  return new Uint8Array(Buffer.concat([signature, ...chunks]));
}
