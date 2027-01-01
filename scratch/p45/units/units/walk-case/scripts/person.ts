// A member of a running copy by its ops, without a browser.
import { readFileSync } from "node:fs";
import { request } from "node:https";
import { copyAt, PASSWORD } from "/home/user/walk-case/packages/e2e/journeys/here/places.ts";
import { Person } from "/home/user/walk-case/packages/e2e/journeys/test/copy.ts";
export async function member(copy: string, handle: string): Promise<Person> {
  const port = Number(readFileSync(`${copyAt(copy)}/port.txt`, "utf8"));
  const at = (path: string, init: RequestInit = {}) =>
    new Promise<Response>((resolve, reject) => {
      const body = init.body == null ? null : Buffer.from(init.body as Uint8Array);
      const sent = request({ host: "127.0.0.1", port, path, method: init.method ?? "GET", servername: "team.example.org", rejectUnauthorized: false,
        headers: { ...(init.headers as Record<string, string>), host: "team.example.org", ...(body && { "content-length": body.length }) } }, (got) => {
        const parts: Buffer[] = [];
        got.on("data", (one) => parts.push(one)).on("end", () => {
          const headers = new Headers();
          for (let i = 0; i < got.rawHeaders.length; i += 2) headers.append(got.rawHeaders[i] ?? "", got.rawHeaders[i + 1] ?? "");
          resolve(new Response(Buffer.concat(parts), { status: got.statusCode, headers }));
        });
      }).on("error", reject);
      sent.end(body ?? undefined);
    });
  const person = new Person(at);
  await person.does("sign_in", { handle, password: PASSWORD });
  return person;
}
