V1 defect packages/ui/interface/src/start.ts:25 (and 14-17)
 A public page stays blank when `outside-*.js` can't be fetched. `outsideParts()` is awaited with no catch, before `startInterface`, so startCivicsmith rejects; the page `pageHtml` wrote holds only a <noscript> (shell/src/page.ts:27). Nothing says it is unread, nothing asks again, no reload. Same for a member's address when whole and outside both fail (`interfaceParts().catch(outsideParts)`). While these files are on their way the page is also empty: not even "Still loading", since the shell (already here) has not begun.
 Breaks: startInterface's promise ("What can't be had is said to be unread, and asked for again ..., loaded anew"), which startCivicsmith's contract takes as its own; 9yzbj1. By reading.

V2 defect packages/ui/shell/src/start.ts:1057-1059, 310-321, 1087-1090
 A refusal whose words can't be had is hidden, and what was typed is lost. An outsider sends a docket response / knock; a newer program answers a code the page has no words for; the page is of a replaced release, so `whole-*.js` is gone. bringWords fails -> #wordsLack "unreached" -> the whole screen, form included, is replaced by "This could not be read. Your team's Civicsmith can't be reached now" (untrue: it answered), 30 s later the second miss reloads the page. The sender is never told that it was refused, nor its code, and the text is gone. On main the same was said at once by `refusal.unworded` with its code, form kept.
 Breaks: edge/words refusalWords ("said to be that, by its code, never hidden"), bva8mf, ktanx7. By reading.

V3 defect packages/ui/shell/src/start.ts:1087-1090 with 1059, 310-320
 The locked page ignores #wordsLack. Page opened at `/` on a member's own locked device begins with the outside parts and #away set (lockedMeanwhile). If sign_in is refused with a code whose words are not here and the words can't be fetched: #bringWords sets "unreached" and redraws; #made returns the locked content again, lacks again, so #drawNow calls #bringWords at once (it only stops on "coming"). A loop with no pause while the network is off, each turn also adding a RETRIED timer; and nothing is ever said: the busy form stands.
 Breaks: startInterface "said to be unread, and asked for again"; #bringWords' own comment. By reading.

V4 gap packages/ui/interface/contract.ts:19-23, packages/ui/interface/src/outside.ts:8-13, packages/edge/words/src/words/outside/screens.ts, outside/refusals.ts:21-45
 /setup is among OUTSIDE_SCREENS, and somebody with no account opens it (the claim), but no `screen.setup.*` word, nor act/refusals of `claim`, is in outside/ (probe check/keys.mjs with --conditions=browser: all lack, title included). So the founder's page always waits for all words (706 kB minified, before compression), contrary to "sent the screens that somebody not signed in can open, with the words they use".
 And the reverse: setup.ts (39 kB of source, an administrator's setup) and give.ts (members' filing) stand in the one chunk that every reader of a published case is sent (probe check/bundle.mjs: chunk of outside.ts holds ui/entry/src/setup.ts and give.ts), against the task's "the screens ... that those pages use, and not the members' interface".

V5 gap packages/ui/shell/src/start.ts:325-331
 #missed is counted over the page's life and over both kinds of file and never set back. One outage that fails the words and the rest together, or a miss that was made good hours before, makes the next FIRST miss reload the page without saying so or asking again.
 Breaks: startInterface "said to be unread, and asked for again; and where that fails again ... loaded anew".

V6 gap packages/ui/shell/src/start.ts:349 with 500-506, 396-405
 Whoever signs in on a page that began in part, and whose rest fails once, is not led back: #signedIn takes `returnsTo`/`opens` only if #me is set when #whoIsHere ends; the later retry (#askWhoLater) and the reload only #open, so from `/` they land at home. The rest failing after a sign-in is a new way into this.
 Breaks: startInterface "leads to the page at `/`, and back to itself once somebody is".
