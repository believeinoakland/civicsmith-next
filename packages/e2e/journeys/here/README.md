# Civicsmith, run here

The whole program with its interface, on this machine, for a session with a browser to walk. Nothing of it reaches the network: every request that leaves is answered by `web.ts`. No account, no real key, no AI. Never merged.

## Start

From `packages/e2e/journeys`, once:

```sh
export HERE=<a folder of your own>             # else `civicsmith-here` in the machine's place for passing files
node --no-warnings here/release.ts             # the release, bundled from this checkout (20 s; again after a change of code)
node --no-warnings here/papers.ts              # the made-up papers (5 s)
node --no-warnings here/seed.ts                # the team, made through the ops, in $HERE/seed (4 min)
```

Then a copy of your own, named as you like:

```sh
node --no-warnings here/copy.ts walk           # copies the seed, starts it (10 s) and says its port; ends by Ctrl-C or SIGTERM
node --no-warnings here/copy.ts walk --reset   # back to the seed: stop it first, and start it again after
```

**Side by side:** each walker takes a name of their own. A copy has its folder (`$HERE/copies/<name>`), its port, its secrets and its helpers for itself; the release and the seed are only read. Three at once is as much as four processors bear. A copy kept overnight goes on where it was. `node here/copy.ts empty` without a seed, or a new name with `$HERE/seed` moved away, is a Civicsmith that nobody has claimed: its one-time password is `CLAIM` in `copy.ts`.

A copy stands at `https://team.example.org`, and its keyholder at `https://keys.example.org`, both only for the browser that `hands.ts` starts.

## Walk

```ts
import { hands } from "./hands.ts";
const browser = await hands("walk");
const ann = await browser.as("ann"); // a browser of her own; "phone" as the second argument for a phone
await ann.go("/app/projects");
await ann.press("Pier 7");
console.log(await ann.words(), await ann.pressable(), ann.troubles(), browser.logged());
await ann.shot("ann-pier-7"); // in $SHOTS, else $HERE/shots
await browser.close();
```

`browser.somebody()` is one who isn't signed in. `node --no-warnings here/open-all.ts walk ann` opens every screen as Ann, about what the seed holds for it, and keeps a picture of each; a list of screens may follow. `here/screens.ts` lists them all.

**The members,** all with the password `a long password nobody published 7391`:

|        |                                                                          |
| ------ | ------------------------------------------------------------------------ |
| `fay`  | founder and administrator                                                |
| `sol`  | second administrator                                                     |
| `ann`  | owns the project Pier 7                                                  |
| `ben`  | in Pier 7                                                                |
| `gil`  | outside it: opens the same addresses last, to see what must not be shown |
| `cleo` | new                                                                      |
| `dan`  | says that he knows accounting                                            |

**What the seed holds.** The town is Port Ellery, the made-up place of the product's own test profile, so its rules, offices, calendar and wording are there; the choice of places in the interface doesn't offer it, since it's a test's. `documents.json` in the copy's folder has each paper's document, `subjects.json` what each screen can be opened on (`record.ts` makes them: one question, one conflict, a duty that is overdue, a payment, a plan, a request, a hold and so on). What the journeys ask for is left to be done.

**The town's website** is `https://www.port-ellery.example/roads/potholes`. To have it change, write any word into the file `website-turned` in the copy's folder.

## What answers for what

|                                                                                |                                                                                                                            |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Main program, keyholder, assistant's worker, PDF, OCR and sheet workers        | run as the release has them                                                                                                |
| Archive reader, safe views                                                     | their own code in Node, with this machine's LibreOffice and poppler                                                        |
| Virus scanner                                                                  | made up: a file that holds `INFECTED` (`helpers.ts`) is infected, every other is clean                                     |
| Browser                                                                        | made up (`browser-worker.ts`): fetches pages and gives them "as a visitor sees them" as they were served; signs in nowhere |
| Timestamp authorities, web archives, public registers, AI providers            | "There is nothing here" (404), so no document has a timestamp                                                              |
| AI tester, providers' own programs, the hosting platform's AI and its searches | absent. No list of AIs is in the release, so no AI can be connected                                                        |

In a copy's folder: `log.txt` is what its programs logged, `left.txt` every request that tried to leave. The lines `CertificateUnknown` in the log are Chromium's, over the made-up certificate, and mean nothing.

## The files

`serve.ts` runs a release's folder as it is, by the settings the release gives each program; it knows nothing of the walk, so the trial installation can take it over. (It would then name `@civicsmith/dist-bundler` in `package.json`, where it now goes by path.) `release.ts` makes such a folder. All else is for the walk.
