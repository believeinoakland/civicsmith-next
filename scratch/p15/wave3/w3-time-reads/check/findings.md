Probe for all: check/probe.cases.ts (each runs the same acts with and without one hidden attestation and compares teamTime(...).event).

V1 defect src/events.ts:432-454 (dayPutOffFrom), src/import.ts:333-346. A source row's date is overwritten by a re-import; where a hidden day governed then, the day put off from is rederived from the row's PRESENT date. Row 10 Dec, hidden 11 Dec governs, row re-read "rescheduled" 17 Dec: team reads ["rescheduled", putOff true, 17 Dec]; without the hidden document putOff false. Breaks n7tfaedzg, TeamEvent ("by the days they alone give"), 8vc2p7, m3nb22.

V2 defect src/events.ts:438-441 with putOffFrom :413-417. The kept day is trusted when its attestation is visible (or none kept), though it was copied from a HIDDEN earlier "postponed" status. Undated open testimony; hidden "postponed"; open testimony of 10 Jan governs; open "rescheduled": team (and any member who can't see the document) reads putOff false, when 10 Jan; without the hidden status putOff true. So a put-off meeting is timed from its old day. Breaks Event.putOff/TeamEvent, 0sqc31, 8vc2p7.

V3 defect src/events.ts:445-453. The fallback counts the status's own attestation as held before the act (made_at <= status's). Open undated testimony, hidden 10 Jan governs, open notice of 17 Jan given with setStatus "rescheduled" in one act: team putOff true; without the hidden one false (nothing gave a day before). Breaks the same promises.

V4 gap src/events.ts:445 (attestationsSeen of the event now). Attestations since split off (or merged in) are miscounted. Open 10 Jan, hidden 11 Jan governs, open "rescheduled", another open 10 Jan, first split off: team putOff false; without the hidden one true. Breaks the same promises.

V5 gap src/event-acts.ts mergeEventsRun (choice of the governing attestation) as read by src/team-time.ts:45. Merge pins only the overall governing attestation. Where that is hidden, the open day the kept event had isn't pinned and the absorbed event's earlier attestation governs among the open ones: team when 5 Jan instead of 8 Jan. Breaks TeamEvent "as though time held nothing of it but the attestations open to every member", m3nb22.
