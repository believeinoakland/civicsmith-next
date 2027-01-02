On ui/subjects `moneyTrail`, kind flaw.

**Third walk, A-13. Weight 3.** Seen by Ann, Gil and Cleo. On the page of a project that Gil and Cleo can't find, Ann starts a money trail, "The price of the decking", with a reason, "To add up what the contract costs.". Both read all of it at its address: name, reason, who started it, the figure. The project isn't named to them, and no list or search of theirs led there.
That it is so is decided: a trail is a record of the team that may name a project as its focus (7gkfw3). What fails is that nobody says so to whoever writes a name and a reason there. As a question is asked in a project, the form does say it: "Every member can see a question, ...".
Cause: src/money-forms.ts:547, `startTrail`, given a project, shows `screen.money.start-says` alone: "A trail gathers the figures that one question needs. You say why each belongs, or doesn't."
Should: where it is started for a project, that every member of the team can read the trail, its name and the reasons, and that the project isn't named to whoever can't see it. By reading, the same holds of a calculation started for a project: look at its form with this.

Found by walking on 1 January 2027, third walk, Walker A, on b6804f9ba9; the cause was read on claude/br-joint-1396 5b10c67f5f, where it stands, and in no test.
