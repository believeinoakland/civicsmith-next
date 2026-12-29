V1 | defect | packages/ui/intake/src/source.ts:588 (inDoubt), called at :668
Each doubt is drawn by itself. A consent with two doubts, one of them settled as `withdrawal`, is ended for good, yet the other is still drawn as "This agreement is in doubt ... Until a member says which of the two holds, nothing is shown or published", with "Their agreement holds" offered. The same row says "What they took back stays taken back". Probe check/probe.ts shows both sentences and both settle_consent acts. The member is told that an agreement can still hold which can't.
Breaks: intake/sources, rule "a consent in doubt" (ended: "was said to hold against it", until "never: the source consents anew"); j3d8gp. Rests on the contract leaving the other doubt's `settled` null, which it doesn't rule out.

V2 | gap | packages/ui/intake/src/source.ts:151 (evidence), used at :669
`readConsentEvidence` answers `null` for a consent whose evidence is in a part still closed. The screen then says "There is nothing more to show here" (screen.source.no-evidence). The act isn't offered for one by secret, nor where the detail is seen to be expunged, so a closed part is the main case left. The words are missing and the member isn't told; the entries' own `still-closed` sentence isn't used here.
Breaks: readConsentEvidence's promise; j3d8gp ("Members are shown what is missing").

V3 | gap | packages/ui/intake/src/source.ts:890 (shownGenuine), its only place
That a document was shown genuine and its words stayed behind is told only under "What they gave" of a source's page. After a reduced copy, or with the part closed, no source is there and every such arrival reads `unstated`, so no page says it until a member has stated the giver anew. That is the very state in which the words are missing. Neither the document's page nor any other screen reads `shownGenuineStated`.
Breaks: GenuineKept (a member states it again before a case relies on it); 5871np with j3d8gp (members are shown what is missing).
