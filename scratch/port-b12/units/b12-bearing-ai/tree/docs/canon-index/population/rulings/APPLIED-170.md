# Ruling applied: harvest map §6 item 170

Bob answered challenge `q5qzevpj5` on 19 December 2026, in his own words: "Keep the earlier side: the assistant may request capture of any public address it discovered while working the question. Guard against leaks by requiring the address to appear verbatim in a search result or page the system fetched during the run, not one the assistant composed."

Applied by change `cpwq2k4bg` (session `item170`). Every edit carries a note naming the item, and every entry is now settled:

| Entry | What changed |
|---|---|
| `rf0e22` | Retitled to "…any public address it discovered while working the question". Body and why rewritten to the ruling: the address must appear verbatim in a search result or page the system fetched during the run. The member-capture fallback is removed. |
| `fz5105` | Last sentence: a capture acts only on such an address, never on one the assistant composed. |
| `rrsk3k` | The assistant's clause, title included. |
| `3r3zkk` | The capture-request route. The other routes are unchanged. |

Source rows added on all four:
- §6 item 170;
- K1899 marked "(superseded)": the delegated held-address rule, capture-requests R49;
- K102 on `rf0e22`.

Questions: `q5qzevpj5` is marked applied. `qs8c7ke37` (on `fz5105`) and `qtcgdkhx8` (on `3r3zkk`) each said Bob's answer to `q5qzevpj5` would settle it. The session recorded that note on each, not as Bob's words, and marked both applied.

Spec 11 rule 7 and spec 02's route table still state the held-address rule. The specs are superseded by the canon here.

**Left for Bob.** The open-web reading path: `sepgak` says the assistant may read any public site to plan research. Nothing says whether a run that reads the open web may also hold kept-away or private record material, and an address the assistant composes while reading can carry text out just as a capture request could. Item 170 guards the capture path only. This is design work for the assistant's package (`fleet/agent`, `slice/assistant`) and was not raised as a challenge, because no source decides it.
