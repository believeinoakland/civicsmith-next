# Civicsmith, run here

The whole program with its interface, on this machine, for a session with a browser to walk. Nothing of it reaches the network: every request that leaves is answered by `web.ts`. No account, no real key, no AI: a stand-in answers for one where a copy is asked for it. Never merged.

## Start

From `packages/e2e/journeys`, once:

```sh
export HERE=<a folder of your own>             # else `civicsmith-here` in the machine's place for passing files
node --no-warnings here/release.ts             # the release, bundled from this checkout (20 s; again after a change of code)
node --no-warnings here/papers.ts              # the made-up papers, and those that a walker brings in, in $HERE/to-bring-in (8 s)
node --no-warnings here/seed.ts                # the team, made through the ops, in $HERE/seed (4 min)
```

Read the seed's last lines: `NOT IN THE SEED` says what a walker won't find, and the seed then ends with an error.

Then a copy of your own, by one command. It takes a name (small letters, digits, hyphens), copies the seed into a folder of that name, takes a free port and secrets of its own, starts beside you, and says where it is:

```sh
node --no-warnings here/copy.ts walk up        # 7 s; a second name gives a second copy beside it
node --no-warnings here/copy.ts walk down      # stops it, by its own process id, and waits until it has ended
node --no-warnings here/copy.ts walk up        # goes on where it was
node --no-warnings here/copy.ts walk reset     # stops it and takes its folder away; `up` then begins from the seed
node --no-warnings here/copy.ts later up --from walk # a new copy that goes on from where another, stopped, stands
node --no-warnings here/copy.ts walk up --ai   # with the stand-in for an AI, from then on (stop it first)
node --no-warnings here/copy.ts new up --empty # a Civicsmith that nobody has claimed; its one-time password is `CLAIM` in `places.ts`
```

**Side by side:** each walker takes a name of their own. A copy has its folder (`$HERE/copies/<name>`), its port, its secrets, its helpers, its members' browsers and its pictures (`$HERE/shots/<name>`) for itself; the release and the seed are only read. `HERE` must be the same for every command of one walk. Memory of one copy: 0.8 to 0.9 GB, and its browser 0.3 to 0.5.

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

A member's browser goes on from script to script (its cookies and what it stores; wide and phone apart), but the page itself doesn't: what was typed and not sent is gone at `close`, so a step is done within one script. `browser.somebody()` is one who isn't signed in, and is new each time. `node --no-warnings here/open-all.ts walk ann` opens every screen as Ann, about what the seed holds for it, and keeps a picture of each; a list of screens may follow. `here/screens.ts` lists them all.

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

**What the seed holds.** The town is Port Ellery, the made-up place of the product's own test profile, so its rules, offices, calendar and wording are there; the choice of places in the interface doesn't offer it, since it's a test's. `documents.json` in the copy's folder has each paper's document, `subjects.json` what each screen can be opened on (`record.ts` makes them: one question, one conflict, a duty that is overdue, a payment, a plan, a request, and so on; no hold stands, so that things can be removed for good). What the journeys ask for is left to be done.

**What each group begins from,** beside the papers (`begun.ts`, `record.ts`, `held.ts`):

| Group |                                                                                                                                                                                                                                                                                                   |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A     | nothing, for claiming: `up --empty`. A second, seeded copy for the administrators, passwords and codes                                                                                                                                                                                            |
| B     | the members, the town's profile and its offices, confirmed                                                                                                                                                                                                                                        |
| C     | two knocks at the doorbell, one to take in and one to discard; an infected file held; a ZIP; a list limited to Pier 7; a watched page                                                                                                                                                             |
| D     | a question whose cited page the town has changed since; a conflict flagged; a question concluded in "The decking contract"; a date and a duty that passed; a theme; a lead                                                                                                                        |
| E     | the Harbour Master as an office of the City, Tobias Fenn in it since 2024, and a "T. Fenn" who may be the same; the suit by its caption; two events, one on the day that the contract gives                                                                                                       |
| F     | the price by the contract and by the minutes in one trail; a calculation; Bylaw No. 1241 with a duty and a power, and P.E.B.L. § 21                                                                                                                                                               |
| G     | a request that the clerk hasn't answered in time; a plan with an option chosen; a counsel packet; a determination of the signing under P.E.B.L. § 21, for which the made-up place has a list of questions: the contract, the minutes and the clerk's certificate are there to be laid beside them |

The determination stands in a project of its own, "The decking contract": whatever the team does toward anybody in that project ends the check (4v8k5m), and its rules then read undetermined. So start actions in Pier 7.

A question is seen by the whole team, whoever's project it was asked in; Gil may see it and what it rests on. The project itself, what it thinks and what is limited to it he may not.

**For the second walk** there are besides: Contract No. 2025-31 with Marlow Rope Works, its award on record and £4,000 committed on it; £72,000 committed on Contract No. 2026-14, with no award on record; a second Tobias Fenn, a director of Kettle Lane Signs, which alone of all organizations has a sector on record; and Cleo's project "Potholes on Tar Lane".

**The town's website** is `https://www.port-ellery.example/roads/potholes`. To have it change, add the line `www.port-ellery.example/roads/potholes` to the file `website-turned` in the copy's folder, and press "Look now" on Watched addresses.

## What answers for what

|                                                                         |                                                                                                                                                                                |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Main program, keyholder, assistant's worker, PDF, OCR and sheet workers | run as the release has them                                                                                                                                                    |
| Archive reader, safe views                                              | their own code in Node, with this machine's LibreOffice and poppler                                                                                                            |
| Virus scanner                                                           | its own code, with its limits and its list of outside tools; ClamAV and its updater are made up: a file that holds `INFECTED` (`helpers.ts`) is infected, every other is clean |
| Browser                                                                 | made up (`browser-worker.ts`): fetches pages and gives them "as a visitor sees them" as they were served; signs in nowhere                                                     |
| Timestamp authorities, web archives, public registers, AI providers     | "There is nothing here" (404), so no document has a timestamp                                                                                                                  |
| AI tester, and the hosting platform's AI                                | absent, and no list of AIs, so that no AI can be connected; with `--ai`, made up (below)                                                                                       |
| Providers' own programs, and the platform's searches                    | absent                                                                                                                                                                         |

**So a walker can't see here:** a sign-in at a source (Add offers none; `/give` can only be opened); a page that draws itself by its own code, or that asks for a password; a file that ClamAV calls encrypted or can't open; a real tool's answer in Security; a timestamp or a web archive's copy beside a document, and how long either really takes; a register read or followed; a newer release; the list of AIs; what the platform does when a program takes too long or too much memory; the emails of anybody, since Civicsmith reads none. The clock isn't moved, so what falls due tomorrow is seen tomorrow. Each browser is one that the account wasn't used from before, so each member's queue says so once.

In a copy's folder: `log.txt` is what its programs and the runtime logged (`browser.logged()` gives what went wrong since it was last asked), `out.txt` what the copy itself said, `left.txt` every request that tried to leave. The lines `CertificateUnknown` in the log are Chromium's, over the made-up certificate, and mean nothing.

## The stand-in for an AI

A copy started with `--ai` has a list of AIs that names one, "Stand-in One", on a plan that asks for no key. The list is signed by a key made up at the time, and that the AI passed every test is made up too. What answers is `stand-in.ts`: it searches for the words of what was asked, reads the documents found, and quotes the sentence that has most of them; where the work may propose such things, it proposes passages (Read this document), a question (Check), or a step (a question in a project that says "next", "propose" or "suggest"). Of a question for legal advice it says that it can't answer. The same answers as a team's own AI at `https://ai.stand-in-here.org/v1`, model `stand-in-1`, in the chat completions form; its test (`ai-list.ts`) takes half a minute, passes all, and asks nobody. An AI of the team's own is still offered for no work, since no pass marks are set yet (`PASS_MARKS` of `found/ai-gate`): each part reads "Nobody has set how well it has to do here."

To have it answer badly, write one word into the file `stand-in` of the copy's folder, and take the file away again: `false` (a passage that stands nowhere), `refused`, `broken` (off), `down`, `slow` (40 seconds for each answer). Each call is a line of `stand-in.log` there: all that was sent, and what was answered. It shows what Civicsmith does around an answer, never how good an AI is.

## The files

`serve.ts` runs a release's folder as it is, by the settings the release gives each program; it knows nothing of the walk, so the trial installation can take it over. (It would then name `@civicsmith/dist-bundler` in `package.json`, where it now goes by path.) `release.ts` makes such a folder. All else is for the walk.
