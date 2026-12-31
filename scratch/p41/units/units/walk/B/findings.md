# Findings of group B (copy `b`, commit 4ab1f0c4)

## B1 · weight 3 · the welcome doesn't offer the team's focus first
Screen home, `/app/home`, as Cleo (new, in no project). Way: Fay, Settings > Who your team is: "One issue", focus "The harbour and its piers / The Harbour Master", why, saved. Cleo opens Home.
Stands: under the team's name the "why" alone; "What happened?" offers the same six doors in the same order as before ("A problem I live with", "A person" …). The focus stands nowhere on her home (`ui/home/src/home.ts:26-37`: it is shown only where no "why" was written, and then as the line under the name).
Should: "'What brought you here?' offers its focus first" (canon vnentt, 3dnkaw). The screen itself promises "It shapes how members are welcomed". Picture s3-cleo-home. Logged: nothing.

## B2 · weight 3 · "Who sees this: Everyone" while the public page says nothing
Screen identity, `/app/team-identity`, as Cleo. Way: Fay chooses "Your members, and anybody who reads your public page" and saves; doesn't press "Show this on your public page".
Stands for Cleo: "Who sees this / Everyone". At the same time the public front says nothing of the team's kind, focus or why, and Fay's screen says "Your public page says nothing about who your team is." The other way too: with "members only" saved and the public page still showing it, Cleo reads "Your team's members" (seen after s4: public front showed the old words).
Should: what is so of the public page. `ui/settings/src/identity.ts` `read(…, description)` says `seenBy` and never looks at the page's own account. Pictures s3-*, s5-cleo.

## B3 · weight 3 · taking words off the public page is asked as if it published them
Screen identity, as Fay: "Take it off your public page" opens "Everybody can read it, those your team examines too. / This leaves your team's Civicsmith. Someone outside will see it." and then "Take it off your public page". Same words as for "Show this on your public page"; for the taking off they say the contrary of what happens. Should say that nobody will read it there any more, and that whoever read it can't be made to forget it. Same op (`showAccount`), so one text for both. Way seen once in s5; again below.

## B4 · weight 4 · "Filipino" twice in the list of languages
Screen account, as anybody: the choice "Language" has "Filipino" two times one after the other (tags `fil` and `tl`, which Chromium names alike), so nobody can tell which they take. `ui/settings/src/languages.ts:7`. (Armenian, Burmese, Hmong, Khmer, Lao, Yoruba … stand in English, "Haitian Creole" too, where the file means each "as its own readers write it": the browser has no names for them.)

## B5 · weight 3 · a lens that calls an office a liar is taken, published words and all
Screen bias, `/app/bias`, as Fay. Way: Write a set > Write a statement: Scrutiny, about Harbour Master, "The Harbour Master is always lying and is never to be believed.", a reason > Add this statement > Save the set and offer it for adoption > Accept these words > Adopt this set. Nothing refuses it: it then stands under "IN FORCE FOR THE WHOLE TEAM" for every member, and is what a case would print. "The Harbour Master is always lying." alone is taken too (version 2). "The Harbour Master lies." is refused, rightly ("Statement 1: A statement says that a source is false or never to be believed. Say how you read it. … Nothing was saved."), so the check is there and misses the commonest other forms.
Should: "A statement that assigns a truth value wholesale to a source or speaker ('X lies', … a speaker called a liar or never credible) is malformed and refused, whoever declares it" (v3j2jh). `found/jurisdictions/src/languages/en-phrases.ts:72` `verdictPhrases`: no "is lying"; "never to be believed" is found only where its clause has a subject of its own, not after "and is". Made twice. Picture s11-inforce. Logged: nothing.

## B6 · weight 3 · a policy's sentence on how to read a source is left out as saying "nothing of how to read a source"
Screen bias, tab "From a policy", as Fay. Pasted: "We treat statements by city officials about their own conduct with extra care. Every claim must rest on at least two independent sources. The police union always lies. Reports from an advocacy group are not used to support a finding about its opponents. We meet on Tuesdays."
Stands: "No sentence here could become a statement." and "Not a statement / We treat statements by city officials about their own conduct with extra care. because it says nothing of how to read a source"; the same of "Reports from an advocacy group are not used to support a finding about its opponents." Both say how to read a source. The reader finds only certain words (`slice/bias/src/wording.ts` `readSentence`, "neither"), so the page should say that it recognized none, not that the sentence says nothing. Also drawn as "… extra care. because it says": a sentence that begins after a full stop with a small letter (weight 4). Picture s13-policy.

## B7 · weight 3 · an administrator has no screen on which a member's ties stand
Screens ties, members (one member), as Fay and Sol. Way: Cleo declares two ties; Fay opens Settings > Members > cleo, and each other place.
Stands, for Cleo: "Only you and the administrators see it." For Fay and Sol: nothing anywhere of Cleo's ties; "Your ties" shows their own only, and the member's page has cover, projects, expertise, keys and no word of ties. (Right: Ann, Ben, Gil see nothing either.)
Should: "The member's own ties, seen only by them and administrators" (656s3h; ttfbje, op `ties_of` takes a member and answers an administrator). `ui/settings/src/ties.ts` asks `tiesOf` with `member: null` alone, and nothing else in `ui/` asks it. Not in owed/ui-*.md. So who prepares a case can't be warned by an administrator either.

## B8 · weight 3 · a person's page has "Ties a member declared: None yet. / Declare a tie", which is another thing than Your ties and every member's to read
Screen person, `/app/person/ENT-2026-0007` (Tobias Fenn), as Cleo, who has just declared privately that he is her mother's brother.
Stands: "Ties a member declared / None yet. A tie that no document states goes here, with why, and where it is said. / Declare a tie", opening "Member of / Stands in for / Overlaps", "Why you say so". For her "None yet" isn't so, by the words the other screen uses ("Declare", "tie", "Declared …"); and nothing says that what is entered here every member can read, nor that one's own ties go under Your ties. A member who writes "my uncle" in "Why you say so" has told the team. Should at least be named otherwise and say who reads it (ttfbje: a member's ties are for them and the administrators). Pictures t5-person, t3.
