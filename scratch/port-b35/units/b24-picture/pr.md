A picture shows which way each line goes, keeps several between two in view, and reaches the end chosen

(Unit 2, its second half; goes into the one landing of units 1 to 7.)

Six lines between the same two ran out of sight at both sides, no line showed its direction, and Explore connections drew only what lies around the start, never the chain to the end a member chose. And a fact about a person recorded in Find said nothing where its passage wasn't found to state it.

## What a member sees
- **In every picture** (Explore connections, a person's, the Money trail): an open point where each line goes to, in the line's color. "Same person?" goes neither way and has none. The legend says "Which way it goes".
- **Several lines to the same thing:** that thing stands at the side of the center, where the words fit between the lines, and each one's words stand nearest to their own line. Six lines and four other things fit a page 1,000 wide. On a phone the picture opens with the center at the left and every line beside it, some of their words cut at the right, and scrolls to the other thing.
- **A link that opens beside the page** ("Open the document in another tab to mark a passage", on Matter) does so now, and what was chosen in the form stays, as the page says.
- **Explore connections with an end chosen:** the picture also has the most direct chain, to its end, straight down from the center. Pressing anything on it keeps every step to it in "the chain you built". From a center that isn't on that chain: "The chain to {name} isn't drawn from here. Go back to where you started, above, to see it."
- **Find in this, a fact added from a passage:** "The fact as you entered it wasn't found in these words, as they were read.", or "Undetermined, because it can't be told whether these words state the fact as you entered it".

## Decided, as rulings (sessions, under Bob's delegation of technical questions; none of it his words)
1. **The thing with the most lines to the center stands at the side; else a chain that goes on past the second ring begins straight below the center; else nothing is turned.** *Tradeoff:* two things that each have several lines can't both stand at the side, and with several lines and a chain at once the chain's rest may have a long line to it.
2. **Where several lines join one thing to the center, the picture grows taller before it grows wider** (its rings up to twice as tall), the lines bend further apart, and the middle of each one's words stands nearest to its own line, of those between the same two. Its letters are never drawn smaller, since 13 pixels is the smallest size (`xf3h5z`). It opens up to 120 pixels from the center towards that thing. *Tradeoff:* such a picture is taller (876 by 1,050 where it was 1,069 by 702), and a very large one takes about twice as long to work out, once (0.35 to 0.75 seconds with some 40 things).
3. **The chain goes on beneath everything else, one thing under another, 160 pixels apart,** since the page scrolls that way. *Tradeoff:* a chain of ten steps makes a picture some 1,950 pixels tall.
4. **Where the chain begins below the center, its last thing in the rings stands in the middle of those beside it.** Without that, the rest of the chain stood out of sight at the left on a screen 390 wide, as the first look at it showed.
5. **The chain is the first of the walk between the two ends, as the section beneath names it,** and no longer walk is asked. While that walk is read, or finds none, the picture is as before and the section beneath says which. Where both walks have a step it is drawn once.
6. **A chain is drawn even where the walk around the center found nothing,** since the other walk found it.
7. **Whether a fact's passage states it is read after the act,** from the person's facts. Where that read fails it is said to be undetermined, never left out.
8. **The sentence speaks of the fact as entered and not of its dates,** since only its kind and value are looked for in the passage.
9. **The page leaves to the browser any link whose target is a tab of its own.** A press with a modifier key or another button, and a link to a download, it left already.

## Looked at
Three cases drawn in Chromium with the real styles and looked at (not a test, not committed), the first two at 390 wide as well; in each, nothing drawn lay outside the frame and no words stood on others:
- Six lines between two, with four other things: 876 by 1,050 in a place of 914, all in view sideways, each line with its words, grade and point.
- A chain of five steps, with five other things: 705 by 1,010, straight down from the center.
- Both several lines and a chain: 880 by 1,203.
- 390 wide: the whole chain is in view without scrolling sideways. Of the six lines the center, the points there and every grade are in view, two of the amounts wholly and the others cut at the right; the rest and the other thing are reached by scrolling.

## Contracts
- `ui/shell`: `GraphShown` has `chain`, which may be left out; `graph` says what it draws of it, and that its lines have points. One of the chain that is not among the things throws.
- `ui/shell`'s contract was 101,144 bytes and is 99,985, of 100,000: who adds to it shortens first. Twenty-four comments say the same in fewer words, and no other type changed. Read against the old text, these details are no longer told there, none of them a duty of a caller: when exactly the rest of the interface is brought in; that an op asks for its dialog by its arguments only once the program has said so; the settings of the page that are kept, one by one (it names `Liking`, the rail and the dock); and some reasons and examples.
- No table, op, stored row or migration changes. Nobody must act: docs/engineering/slices/port/owed/b24-picture.md.
- `edge/words`: new words in `src/words/picture-screens.ts` and `src/words/outside/picture-screens.ts`. Two older sentences had become untrue: the center's ("directly or through something else") and the picture's in Explore connections ("With another end chosen, the most direct chain to it too").

## Canon texts asked of Arch
- 7yvajn Explore connections, **It must show:** add "with an end chosen, the most direct chain in the picture to its end, or that it isn't drawn from where the member stands; and of each line which way it goes."
- zdr2jj Find in this: add "Where the passage isn't found to state what was recorded from it, or that can't be told, it says so."

## Notices met
nq3es252q (the first part's cause was the growth of the picture, not its frame), n6tk31fhf, and nq4ypb7z0.

## Old cases changed
None. New: test/picture.test.ts of `ui/shell` and of `ui/find`; test/beside.test.ts of `ui/shell`, apart since it needs a browser.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
