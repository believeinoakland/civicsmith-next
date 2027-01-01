// Opens every screen as one member, each about what the seed holds for it (`subjects.json`), keeps a picture of each,
// and says of each what stands at its head and what went wrong. It judges nothing: a walker reads the pictures.
//   node --no-warnings here/open-all.ts <copy> <member> [screen,screen…]
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { hands } from "./hands.ts";
import { copyAt } from "./places.ts";
import { SCREENS } from "./screens.ts";

const [name = "walk", member = "ann", only = ""] = process.argv.slice(2);
const kept = join(copyAt(name), "subjects.json");
const subjects: Record<string, readonly string[]> = existsSync(kept) ? JSON.parse(readFileSync(kept, "utf8")) : {};
const browser = await hands(name);
const hand = member === "nobody" ? await browser.somebody() : await browser.as(member);
for (const { id, at } of SCREENS) {
  if (only !== "" && !only.split(",").includes(id)) continue;
  const about = [...(subjects[id] ?? [])];
  const parts = at.map((part) => (part.startsWith(":") ? about.shift() : part));
  const path = `/${parts.slice(0, parts.includes(undefined) ? parts.indexOf(undefined) : undefined).join("/")}`;
  await hand.go(path).catch((error: Error) => console.log(`${id}: ${error.message}`));
  const [drawn, title, busy] = await hand.page.evaluate<string[]>(`[
    document.querySelector('main')?.dataset.screen ?? 'none', document.querySelector('h1')?.innerText ?? 'no title',
    String(document.querySelectorAll('[aria-busy="true"], [data-state="error"], [data-state="refused"], [data-state="gone"]').length)]`);
  const length = (await hand.words()).length;
  await hand.shot(`${member}-${id}`);
  console.log(
    [
      id,
      path,
      drawn === id ? "" : `DRAWN AS ${drawn}`,
      title,
      `${length} letters`,
      busy === "0" ? "" : `${busy} not told`,
    ]
      .filter(Boolean)
      .join(" | "),
  );
  for (const trouble of new Set(hand.troubles())) console.log(`    ${trouble.split("\n").slice(0, 3).join(" ")}`);
}
for (const line of browser.logged()) console.log(`logged: ${line.slice(0, 400)}`);
await browser.close();
