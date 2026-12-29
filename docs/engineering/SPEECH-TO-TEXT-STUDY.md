# Speech to text for recordings: a study

**Decided since:** Bob, 29 December 2026 (item [1179](../harvest/rulings/1179.md)): "We should record what we've learned about speech to text capabilities, but not plan on adding that to the product at this point." This page is that record. Nothing it proposes is planned.

29 December 2026, for Bob. It decides nothing. Nothing was built, no speech or AI model was run, and nothing was folded or asked in the viewer.

## The conclusion

**Build it small, as a module, after the first full release, as the canon already has it (`yfcf3h`).** First comes keeping recordings, then finding things in them. It is feasible and cheap: under $10 a month for a team that follows two bodies, video included. The cost is in the building.

1. **Bob's "a module like OCR" holds** for the engine, the way its text is held, its trust, and corrections. It fails in four places: a place in a recording is a time and not a box; a member checks by listening; the files are 10 to 100 times larger; and publishing a voice raises questions a page doesn't.
2. **The recording is the evidence and its text is a way to find the place.** The free engines get about one word in eight wrong on hard, long recordings. A passage may be quoted once a member has listened to it.
3. **Do AIs earn a part?** The recognizer: yes, since nothing else can do it; a small one will do, not a language model that listens. A language model that mends the text: **no**. The team's AIs reading the finished text to find passages: yes, and little is new in it.
4. **What can't wait is the keeping, not the text.** A California agency may erase its recording of a meeting after 30 days. Civicsmith refuses any audio or video file over 100 MB today. A four-hour meeting is about 110 MB as plain sound and about 2.7 GB as video.

**For Bob to decide** (section 6): when; whether the larger files come earlier; whether sound may leave the team's own program; how a recording travels in a published case; whether speakers are told apart; and whether to pay for one measurement.

**How far to trust this.** This session's network blocked most sites. Cloudflare's pages and the engines' own pages on GitHub were read whole. The rest, marked †, was read only as a search service's excerpts and summaries, so its figures need a look at the page before anything is built on them. No law was read at its official source.

## 1. The need

| Recording | Length and form | Where it is | Text already there |
|---|---|---|---|
| Council and committee meetings | 2.6 hours on average over 1,366 council meetings in six places, Alameda among them [1]†; MP4 | Oakland: Granicus, with a video download and at times an audio one; the city's station KTOP [2]† | Oakland says that all legislative meetings are closed captioned [2]†. Some old entries show no caption label |
| Boards and commissions | Much the same, with poorer sound | Oakland: often a Zoom link and its password on the meeting's page [3]† | Not seen in what was read |
| Police and body cameras | Minutes to hours; noise, voices over each other | By records request; California has a rule for critical incidents [4]† | Rarely (inference) |
| Court hearings | Hours | A member may not simply record: a judge's leave is needed, for personal notes [5]† | A reporter's transcript, for a fee (not checked) |
| Voicemails, interviews, members' own | Minutes; phone files | Members | None |

**Official captions, where they exist, come first.** Granicus itself puts its automatic captions at "generally 85%-95%" and its human-checked ones at 99% [6]†, a vendor's figure. San José prints on its transcript that it was made by a machine, may hold errors and gaps, and isn't the official record [7]†. No independent measure of any city's captions was found. One company's own study of YouTube's found 4 wrong words in 100, but 15 among names and other capitalized words [8]†.

**What a team gains beyond captions:** text where there are none (commissions, interviews, voicemails, old meetings); search over many meetings beside the documents; and a quotation that opens the recording at its second. For a body that captions well, the gain is only the last two, **and those need no recognizer.** Civicsmith already reads caption files (`.vtt`, `.srt`) as plain text (`qxcxec`), with no link to the recording.

**What the canon says that touches it:**

- A recording of an event is primary evidence; notes are a witness's account (`qt2g4j`).
- Audio and video come in the release after the first full one (`yfcf3h`). Until then such a file is held whole and named, not read (`xjdx5a`), but one over 100 MB is refused (`CAPTURE_LIMITS.other` in `intake/captured-files`).
- The connection table already expects a transcript after a meeting (`t5kder`).
- Text whose accuracy was never measured is graded "undetermined" (`t9nges`, `hcymyz`), and a member who checks a passage may confirm it.
- What a finding rests on travels whole in a published case, but for listed exceptions (`rjqgja`). A person's home address is covered (`vdyj3p`). No investigation of private lives (`84rg2b`).
- Expunging, litigation holds and keep-away limits must reach the text with the file (`9vk4q9`, `6v3f9w`, `hjk254`).

**A different thing with a similar name:** a member speaking to the assistant (`bgba7b`, `ahf6qs`; job 41 of the AI map). That speech is no evidence, and phones already offer dictation. It could share the engine later, and shouldn't shape this work.

## 2. Law, as far as it shapes the design

Not legal advice. The last column is what a lawyer would have to settle.

| Matter | What was found | What it asks of the design | For a lawyer |
|---|---|---|---|
| Consent to record | Penal Code 632 punishes recording a confidential talk without everyone's consent. It leaves out public gatherings and proceedings open to the public [9]† | A member's own recording is asked: whose, where, with whose knowledge. The answer is kept with it | What a team may hold of a recording that may be unlawful; whether "unlawful to hold" then calls for expunging |
| Recording a meeting | Anyone attending may record, unless it disrupts. The agency's own recording is a public record, **and may be erased after 30 days** [10]† | Fetch soon after the meeting; ask for a copy where none is posted | Whether a longer duty to keep applies to a given body |
| Captions | Since July 2026 some larger bodies must turn on automatic captions in remote meetings [11]†. The federal web rule now binds larger bodies from 26 April 2027 [12]† | Official captions will grow, which lessens the need. A published clip carries its text | Whether either reaches a team's own site |
| Copyright | A federal court held in 2015 that Inglewood had no copyright to enforce in its council videos, and found the critic's use fair besides [13]†. A contractor's film may differ | Keep who made the recording | Zoom hosts, broadcasters, other states |
| Voices as biometrics | Illinois suits of 2026 claim that merely telling speakers apart makes a "voiceprint". No ruling was found [14]† | **Never keep a voice's pattern, never match a voice across recordings** | Whether patterns dropped at once count; California's law |
| Platforms | YouTube's terms bar automated access without permission [15]†. Granicus's and Zoom's weren't found | Civicsmith doesn't fetch from YouTube. A member adds a file, or the body is asked for one | Granicus's terms, before fetching by program |


## 3. The engines

**First, what the figures mean.** "Word error rate" counts words wrong, missing or added, per 100 spoken. The best scores come from tidy sets: 1.9 in 100 for the leading services [16]†. On the public leaderboard's long recordings (company calls, and interviews with African American speakers) the free engines get **12.6 to 13.9** [17]†, by two guides that copy it. On the interviews alone it is 15.6 to 18.9 [18]†. An older study found five services wrong nearly twice as often for Black speakers as for white ones [19]†. In Oakland that is a question of fairness. **No published figure for a council meeting was found.**

| Engine | Where it runs | Hard long recordings | Times; confidence; speakers | Languages | Price an hour |
|---|---|---|---|---|---|
| **Parakeet TDT 0.6B v3** (CC-BY-4.0) [20]† | Team's own container; about 650 MB | 12.6 to 13.4 | Words; must be taken from the engine; none | 25 European, Spanish among them; **no Cantonese or Vietnamese** | $0.01 to $0.13 of machine time* |
| **Whisper large-v3-turbo** (MIT) | Team's container, slowly | 12.8 to 13.6 | Words; by segment; none | About 100; weak in Cantonese | $0.13* or more |
| The same on **Cloudflare Workers AI** [21] | Cloudflare, no server of one's own | not measured apart | Words; by segment; none | same | **$0.03** |
| Deepgram Nova-3 on Workers AI [21] | Cloudflare, under Deepgram's terms | not found | Words; by word; yes | Many; list not checked | $0.31 |
| Qwen3-ASR 1.7B (Apache 2.0) [22]† | A container; speed on a CPU not found | not found | Needs a second model for times | **Cantonese and Vietnamese**; the maker's own figures beat Whisper by far | not worked out |
| ElevenLabs Scribe v3 [16]† | Its service | 1.9 on tidy sets | Words; not checked; up to 32 | Many | $0.20 |
| Google Gemini Transcribe 1 [23]† | Its service | not found | Words; not checked; up to 8, and then only 15 minutes a request | 85 to 93 | about $0.19 |
| OpenAI [24]† | Its service | not found | The model for files gives no times; the one that tells speakers apart does so without word times; `whisper-1`, which has them, ends 26 February 2027 | Many | $0.27 to $0.36 |

\* *Worked out in the appendix.* Amazon ($0.36), AssemblyAI ($0.21 to $0.33) and Google Cloud's older service were seen only by price [25]†. Azure's price wasn't found. Moonshine (for live speech), Vosk (old, light) and Canary (near Parakeet, heavier) add nothing here, by my reading. `sherpa-onnx` is a program that runs several engines, not one itself.

**The faults that matter for evidence:**

- **Invented words.** Whisper wrote whole sentences that nobody spoke in about 1 in 100 clips in 2023, more where there was silence; 38 in 100 of those were harmful [26]†. OpenAI's own page warns of it [27]. A dataset of June 2026 found all seven engines tested prone to it, Parakeet's older version among them, and inventing **alike** [28]†. Cutting silence out first helps.
- **Dropped speech.** Parakeet leaves out stretches of clear speech, by how the sound was cut: 63 of 965 words in one guide's small test, 4 with shorter pieces [29]†. A gap can't be seen in the text. So the page must show where the engine heard speech and wrote nothing.
- **Names** fail far more often than other words (section 5).
- **Telling speakers apart** works where a chamber's microphones are good. Over seven meetings the error was at most 6.8 in 100 in council-style ones, and 17 to 22 in noisy school committee ones [30]†. It gives "speaker 2", never a name.

**What services keep.** Workers AI says it keeps none and trains on none [31]; OpenAI's table says the same of its transcription [32]†. Deepgram keeps and trains on requests unless each says not to [33]†; whether that applies through Cloudflare wasn't found. ElevenLabs offers keeping nothing only to large customers [34]†.

**Terms, by the one test.** The repository's own judgment of OpenAI's and Google's programs stands (`slices/survey/provider-terms/VERDICTS.md`) and was not redone. No words that forbid transcribing a public meeting were seen for the speech services, **but their terms were not read whole**, so that is no clearance. Parakeet's license asks for a credit, which the notices page can give.

**On speed.** Published figures for Parakeet on four ordinary cores run from 12 to 30 times as fast as speech, on desktops [35]†. Cloudflare's shared processors are slower by an unknown amount. Telling speakers apart with the best free tool is about as slow as the recording itself on a CPU [36]†.

## 4. Does "a module like OCR" hold?

### What is the same

- **A worker in the fleet** that holds no record, answers in small pieces, each with its place, the engine's own confidence, and who answered (engine, version, digest of the model), as `fleet/ocr-worker` does (`946py2`, `xn4v9a`).
- **The original kept unchanged,** and the text derived from it with its chain of steps: one new kind of step, `speech`, beside `ocr` (`found/text-chain`).
- **Trust:** no letter without a measurement (`hcymyz`); a member's check raises only the passage checked (`6k9gjx`).
- **A newer engine** makes a new reading; the old one stays.

### What differs

| | A scanned page | A recording |
|---|---|---|
| Place | A page and a box | From one time to another; a new kind of extent (`found/passages` has ten, none of time) |
| One request | A page, some ten seconds | Hours, cut at pauses into pieces, each resumed alone |
| Checking | A look at the picture | Listening, in real time. 30 seconds is fine, four hours isn't |
| Machine | A Worker of 128 MB | A container. Even with a hosted engine, one must unpack the MP4 and cut it |
| Limit | 100 MB | 2 to 4 GB for video. The store takes 5 TB and already takes files in parts; one request takes 100 MB |
| Dropped text | Mostly visible | Invisible unless shown |
| Publishing | Cover an address with a box | Silence it in the sound, cover it in the picture and in the text. People give their home address at the lectern |
| Who is speaking | Not a question | Often the question |

So: **like OCR up to the stored text; its own thing in the player, in checking and in publishing.**

### Where the seams would be

| Package | What it gets |
|---|---|
| `fleet/speech-worker` (new, a container) | Opens the file, cuts at pauses, recognizes; words with times |
| `found/media` (new) | What a recording is: kind, length, tracks, captions inside it; the player's ranges |
| `found/passages`, `found/text-chain` | The extent of time; the step `speech` |
| `found/formats`, `found/runtime-limits` | Audio and video as known kinds, and their limits; caption files read with their times |
| `intake/captured-files`, `file-safety`, `fetch` | Large files, their verdict, their download |
| `intake/acquisition`, `intake/text` | The pieces in turn; which text is shown: official captions or ours |
| `slice/content`, `slice/find`, `ui/document` | Cite a stretch, find it, play it beside its words |
| Later: `found/redaction`, `slice/case-document`, `ui/published` | Clips, silencing, publishing |

Some fifteen packages name the kinds of extent today, so the new kind is the widest change. It should come first and alone.

### The first small version

1. **Hold a recording:** a larger limit for audio and video, and an offer to keep the sound alone where the video shows nothing needed. The original's fingerprint is kept either way.
2. **Play it,** from the team's own store.
3. **Read official captions** with their times, each line opening the recording there.
4. **Recognize speech** where there are no captions, or a member asks: English and Spanish, one engine in the team's own container. The language is chosen by the member; for Cantonese and Vietnamese it says that they aren't read yet.
5. **Cite a stretch:** the member listens, mends the words, confirms. Only confirmed words are shown as a quotation. Unconfirmed words are searchable and say "written by a machine, not checked".
6. **Mark doubt:** low confidence, and speech with no words.

**Left out:** publishing the recording, telling speakers apart, live meetings, translation, dictation to the assistant, fetching from YouTube, and any mending by a language model. Until publishing is built, a case can't rest a finding on a recording: a real limit, since that is what a team wants in the end.

**Size, a rough reckoning, not a plan:** a unit here is one worker's job, landed in one pull request. Steps 1 to 3 are 4 or 5 units; steps 4 to 6 are 4 or 5 more; publishing 3 or 4; speakers 2. So **8 to 10 for the first version and 13 to 16 in all.** For comparison, the OCR worker is about 1,600 lines without its tests. Its container has five forerunners in the fleet.

### What a team would pay a month

Two bodies, twice a month, four hours each: **16 hours a month.** Above the $5 plan that a team has already.

| | A month |
|---|---|
| Own container, Parakeet | $0.21 to $2.14 before the plan's free share; about $0.80 as my middle guess |
| or Workers AI, Whisper turbo | $0.49 at most; next to nothing where the free daily share isn't used elsewhere |
| or ElevenLabs, Google, OpenAI | $3 to $6 |
| Keeping sound alone (0.5 GB more each month) | $0 in the first year: inside the free 10 GB, if nothing else fills it |
| Keeping video (10.8 GB more each month) | about $2.20 at the end of the first year, and $2.40 more with each year |
| Playing it back | $0 for traffic |
| **Together** | **about $1 with sound alone; about $3 with video at the end of the first year, $8 with the dearest service** |

- Storage at Cloudflare goes up from $0.015 to $0.0185 a GB on 1 January 2027 for new customers and on 15 March for the others [37]. The table uses the new price.
- Video reaches the 50 GB of files that the smallest service level was studied for (`jcqtwv`) in about five months.
- Cloudflare's video product, Stream, would cost about $60 a month by the end of the first year for the same video [38]. The plain store can play a file as well.
- **The real cost is members' time:** checking can't go faster than listening. That is why only cited passages are checked.

## 5. Do AIs add enough?

### (a) The recognizing itself

Every usable engine is a neural model, so in that sense an AI is unavoidable, as Tesseract is in OCR. The choice is between a small recognizer, which can only write down speech, and a language model that listens.

| | A recognizer | A language model that listens |
|---|---|---|
| Gain | Repeatable, runs in the team's own copy, times for each word | Better with context and names; can be asked questions |
| Measured | 12.6 to 13.9 wrong in 100 on hard, long sets | On long clinical recordings such models lost information and invented more than a recognizer did [40]† |
| Risk | Invents in silence; drops speech | The same, and smoother: it may say what was meant, not what was said |
| Claude | | Its interface takes text and pictures, and no sound was found [41]† |

**Verdict: a recognizer.** Google's and OpenAI's newest offers are special transcription models themselves. By the project's rules this puts it beside OCR: a team that wants no AI account still has it, which matters, since everything must be reachable without the assistant (`kzdh9z`). A hosted engine would be nearer to an AI call that sends material out (`7rnmsg`, `hjk254`).

### (b) A language model after it

| Use | What is gained | What goes wrong | Verdict |
|---|---|---|---|
| **Mend the text** | Fixing another program's text without the sound: 0.5 to 0.7 fewer errors in 100 in two sets (Russian), none in the third (medical English) [42]† | Mending its own draft, it broke 13 to 32 in 100 of texts that were already right [42]†. Another study: 3 to 12 in 100 of the words in the result were neither spoken nor in the engine's text [43]† | **No.** It makes a fluent sentence that nobody said, and a reader can't tell. `y8tgfr` already says that cleaned text is no transcription |
| The same, hearing the sound too | 1.5 to 2.2 fewer; broke 1 to 3 in 100 [42]† | One study, a preprint; no meetings in it | Not now |
| **Names from the agenda** | Errors in names 39 to 30 in 100, in lectures [44]† | Three names in ten still wrong, now spelled like a real person's | **No mending.** Give the engine the list, where it takes one, or let a program offer "sounds like". A member chooses |
| **Who is speaking** | Phone calls: errors down by half, after training for that [45]† | Changes words on the way [45]†; a wrong name on an accusation | **No.** A member names a speaker, by listening |
| **Find passages** | What a team's AIs do on documents today: point to a place, with a quotation (jobs 8 to 10) | A quotation of a misheard word | **Yes.** It ends in listening |

The cost doesn't decide: rewriting a month's text would take under a dollar at a small model's prices (appendix).

**What Bob's rulings say.** For poor pages he ruled two AIs of different makers, with every difference shown and the member deciding (item 1120), and the same for tables by default (1122). The like here is **a second recognizer**, its differences marked. It costs under $1 a month. But the finding that engines invent alike [28]† weakens it, and four hours yields thousands of differences. So it is worth trying only on passages a member is about to cite, and later. The marks for offering an AI (at most 1 answer in 100 misleads, 90 without fault, `34rhd4`) are for a language model's work. A raw transcript would fail them. It is acceptable only as a way to the place, never as an answer.

### (c) None

Without a recognizer a team still has steps 1 to 3 of the first version, and a member typing what they hear (`315838`). **For a body with good captions that is most of the value.** What is lost is search where there are no captions.

### The test by which one would know

For a passage a member cites: how many words had to be changed, and did any change alter the sense? An addition earns its place only if it lowers the second number without adding one word that wasn't said.

## 6. Viability and recommendation

**Build small, after the first full release.** It is viable: the engines are free, the machine exists in the fleet, and the cost is a few dollars.

**The strongest argument against it.** Teams are short of attention, not of text. Oakland says that it captions its legislative meetings, and new rules push others the same way. The minutes, resolutions and staff reports that Civicsmith already reads hold the acts that count in law. Ten units would go to a machine-made text that no finding may rest on until somebody listens, and that brings private people's words into a searchable store. *The answer:* that argues for steps 1 to 3 before step 4, not for nothing. What a councilmember said against what was then done is often the case itself.

**What would change it:**

- *Towards "don't build the recognizer":* a look at the bodies a team follows shows good captions for nearly all of them.
- *Towards earlier:* a team already loses recordings, or a first case turns on one.
- *Towards a service:* the measurement below shows the free engine to be much worse on Oakland's own rooms.

### Bob's decisions

| | Options and costs | Recommended |
|---|---|---|
| **1. When** | (a) After the first full release, as `yfcf3h` has it. (b) Now: 8 to 10 units ahead of other work. (c) Never | (a) |
| **2. Larger files before that** | (a) Raise the limit for audio and video in the first release: about one unit, and a few dollars a month where video is kept. (b) Leave it: recordings over 100 MB are refused, and some are erased after 30 days | (a), if the first release has room |
| **3. May sound leave the team's own program?** | (a) Only its own container: private, and more to run. (b) Workers AI as well: the cheapest, Cloudflare holds the files already, and it says it keeps none. (c) Any service the team chooses: better on tidy sound, $3 to $6, and each one's terms to judge | (a) first; (b) as a team's choice |
| **4. How a recording travels in a published case** | (a) Whole, as documents do: gigabytes, and every private person in it. (b) The clip, its checked words, the whole file's fingerprint and where the official copy stands: a stranger can't check what came before and after, unless the clip keeps some of it. (c) Not at all | (b), with the minutes around it. It needs a new exception to `rjqgja` |
| **5. Speakers** | (a) No telling apart. (b) "Speaker 1, 2" in one recording, nothing kept of the voice, a member names them. (c) Knowing a voice again | (a) first, then (b) once a lawyer has looked. Never (c) |
| **6. The measurement** | Below | Only once step 4 is to be built |

### The measurement that would settle the rest

Six stretches of ten minutes from public recordings: a council floor, a noisy committee, public comment, a Zoom commission, Spanish, and an interpreter over the speaker. Each is typed out by one person and checked by another. Then Parakeet, Whisper turbo and the official captions are scored: words, names, words invented, speech dropped, and time in a real container.

**Cost:** machine time under $2. The people's time is what counts: 8 to 12 hours of volunteers, or somewhere above $100 bought (my guess, not a quote). **It decides** which engine, and whether captions are enough. **What stands in its way:** no AI model is tested now (item 1135), and buying more ground truth isn't funded (`mfxznz`). So it needs Bob's word twice over. It is not needed for steps 1 to 3.

## 7. What could not be found out

- The accuracy of any engine, or any city's captions, on council meetings.
- Whether Oakland's captions can be downloaded. A program of about 2017 says they aren't in the MP4 [46]†.
- Granicus's and Zoom's terms, and the speech services' terms read whole.
- Speed on Cloudflare's processors.
- An independent figure for Cantonese or Vietnamese. The makers' own say that these need another engine.
- How often a team needs a recording. None has been asked.

## Appendix

### How the costs were worked out

- **Container** [39]: the largest standard one, 4 processors, 12 GiB, 20 GB, costs 4 × $0.00002 + 12 × $0.0000025 + 20 × $0.00000007 = $0.000111 a second. 16 hours is 57,600 seconds of speech. At 3, 8 and 30 times as fast as speech: $2.14, $0.80, $0.21. The 3 and 8 are guesses for shared processors; 30 is the best published. The plan's free share (375 processor-minutes, 25 GiB-hours) would cover most of the middle case, but other workers draw on it. Whisper turbo at 1 to 3 times as fast [35]†: $2 to $6.
- **Workers AI** [21]: 960 minutes × $0.000513 = $0.49. A four-hour meeting uses 11,190 units of the 10,000 free a day.
- **Files:** sound at 64 kilobits a second: 115 MB (110 MiB) for four hours. Video at 1.5 megabits a second, an assumption: 2.7 GB. After a year 130 GB, less 10 GB free, × $0.0185 = $2.21.
- **Stream** [38]: $5 a month for each 1,000 minutes kept; 11,520 minutes after a year.
- **Speakers told apart** by the best free tool at about the speed of speech: $5 to $13 a month, more than all the rest.
- **Tokens:** 28,000 for 2.6 hours [1]†, so about 172,000 for 16 hours. In and out again at $0.45 and $3.20 a million, one listed price of a middling model at Cloudflare [21]: $0.63.

### Sources

Read whole on 29 December 2026: 21, 27, 31, 37, 38, 39. All others (†) by a search service's excerpts on that day.

1. MeetingBank, 2023: <https://zenodo.org/record/7989108>
2. Oakland, KTOP and Granicus: <https://www.oaklandca.gov/Government/Meetings-Agendas/KTOP/KTOP-Stream>, <https://oakland.granicus.com/ViewPublisher.php?view_id=2>
3. Oakland, a commission's page, 2022: <https://www.oaklandca.gov/meeting/oakland-youth-commission-meeting-october-17th-2022>
4. Government Code 7923.625: <https://codes.findlaw.com/ca/government-code/gov-sect-7923-625/>
5. Rules of Court 1.150: <https://courts.ca.gov/cms/rules/index/one/rule1_150>
6. Granicus, product sheet (vendor): <https://granicus.com/wp-content/uploads/application/pdf/Resource-product-sheet-granicus-video-captioning.pdf>
7. San José, a meeting's transcript: <https://sanjose.granicus.com/DocumentViewer.php?file=sanjose_fb1f65f53da29a8c936debfb27cf8cdd.pdf&view=1>
8. YouTube captions, 299 videos: <https://www.markstudios.com/research/youtube-auto-caption-accuracy-study>
9. Penal Code 632: <https://california.public.law/codes/penal_code_section_632>
10. Government Code 54953.5: <https://codes.findlaw.com/ca/government-code/gov-sect-54953-5/>
11. SB 707, law firms' summaries: <https://www.hansonbridgett.com/publication/251006-40-brown-act>; changed in September 2026 by SB 1187, by one vendor's account
12. Federal Register, 20 April 2026: <https://www.govinfo.gov/content/pkg/FR-2026-04-20/html/2026-07663.htm>
13. City of Inglewood v. Teixeira: <https://www.dwt.com/insights/2015/08/court-dismisses-citys-copyright-claim-against-crit>
14. Voiceprint suits, a law blog and a guide: <https://www.codeontrial.ai/p/voiceprints-under-bipa>, <https://blomega.com/guides/bipa-voiceprint-lawsuits-nine-ai-companies-2026/>
15. YouTube's terms: <https://www.youtube.com/terms>
16. Artificial Analysis, independent, November and December 2026: <https://artificialanalysis.ai/speech-to-text/non-streaming>
17. Long recordings, two guides copying the Open ASR Leaderboard: <https://gpuwerk.com/dgx-spark/guides/speech-to-text-on-dgx-spark/> (12.6 to 13.1, November 2026), <https://iravoice.com/guides/parakeet-vs-whisper> (13.4 to 13.9). The board: <https://github.com/huggingface/open_asr_leaderboard>
18. The interviews alone, one guide: <https://localaimaster.com/blog/best-local-speech-to-text-models>
19. Koenecke and others, 2020 (35 against 19 in 100): <https://pmc.ncbi.nlm.nih.gov/articles/PMC7149386>
20. Parakeet's page: <https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3>
21. Workers AI prices and models: <https://developers.cloudflare.com/workers-ai/platform/pricing/>, <https://developers.cloudflare.com/workers-ai/models/whisper-large-v3-turbo>, <https://developers.cloudflare.com/workers-ai/models/nova-3> (read in Cloudflare's own repository of its pages)
22. Qwen3-ASR (the maker's figures), January 2026: <https://arxiv.org/abs/2601.21337>
23. Gemini Transcribe 1: <https://ai.google.dev/gemini-api/docs/transcribe>; price by third parties
24. OpenAI: <https://developers.openai.com/api/docs/guides/speech-to-text>; prices by third parties: <https://transcribe.so/blog/whisper-api-pricing-2026>
25. Prices compared, third party: <https://awesomeagents.ai/pricing/transcription-api-pricing/>, <https://audo.ai/guides/speech-to-text-api-pricing>
26. Careless Whisper, 2024: <https://arxiv.org/abs/2402.08021>
27. Whisper's model card: <https://github.com/openai/whisper/blob/main/model-card.md>
28. HALAS, June 2026: <https://arxiv.org/abs/2606.23048>
29. Parakeet's gaps, small tests: the guide of 18; <https://github.com/scagood/parakeet-tdt-0.6b-v3-fastapi-openai/pull/39>
30. Council meetings of five cities, November 2026: <https://arxiv.org/abs/2611.18072>
31. Workers AI, data: <https://developers.cloudflare.com/workers-ai/platform/data-usage/>
32. OpenAI, data: <https://developers.openai.com/api/docs/guides/your-data>
33. Deepgram: <https://developers.deepgram.com/docs/the-deepgram-model-improvement-partnership-program>
34. ElevenLabs: <https://elevenlabs.io/docs/eleven-api/resources/zero-retention-mode>
35. CPU speed, makers of converted copies: <https://huggingface.co/lwittich/parakeet-tdt-0.6b-v3-onnx-int8-cpu> (about 30), <https://huggingface.co/myned-ai/parakeet-tdt-0.6b-v3-greek> (11 to 14, and Whisper turbo 1 to 3). Read whole: <https://github.com/istupakov/onnx-asr> (36, on a fast desktop)
36. pyannote on a CPU, third party: <https://foxnosetech.github.io/diarize/benchmarks/>
37. R2 prices: <https://developers.cloudflare.com/r2/pricing/>
38. Stream prices: <https://developers.cloudflare.com/stream/pricing/>
39. Containers: <https://developers.cloudflare.com/containers/platform/pricing/>, <https://developers.cloudflare.com/containers/platform/limits/>
40. Clinical recordings, September 2026: <https://arxiv.org/abs/2609.14467>
41. Claude's interface: <https://platform.claude.com/docs/en/api/messages/create>
42. Text-only correctors, October 2026, a preprint: <https://arxiv.org/abs/2610.30385>
43. Error correction with special models: <https://arxiv.org/abs/2405.15216>
44. Names in lectures, June 2026 (39.3 to 29.5 for a small Whisper; 36.6 to 26.8 for Canary): <https://arxiv.org/abs/2506.10779>
45. DiarizationLM: <https://arxiv.org/abs/2401.03506>; that it alters words: <https://aclanthology.org/2026.acl-srw.58.pdf>
46. legiscrape: <https://github.com/notpeter/legiscrape>
