On a copy that was claimed long ago, whoever isn't signed in and opens `/setup` is told something false. Read in the code on 31 December 2026; nothing was run.

`src/setup.ts` draws by whether somebody is signed in (`view.me === null`) and never by whether the copy is claimed. So the page says "Welcome. Civicsmith is installed and waiting for you. First, claim it, so that only you can run it" (`screen.setup.lede`), with the form to claim it open, and only in small print at the foot "If it was claimed already, sign in instead." Nothing is lost by it: a claim is refused without the one-time code. But a member who follows an old link reads that their team's Civicsmith is nobody's.

What to do: the page can't tell the two apart, since no op answers whether a copy is claimed. So let what it says be true both ways: that this copy is claimed once, by whoever installed it, and that where it is a team's already one signs in, with that way beside the claim at the head and not at the foot. It names nobody, and tells nobody whether the copy is claimed. An op that answers it would be more than this needs.

To be mended before the group of the first internal walk that opens `/setup` (item 1322).
