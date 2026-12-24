# What `s-entry-needs` leaves

## Met

- `kernel/authority`, "A member's own settings": `ownSettings`, `setOwnSettings`; and "What an invitation is, read before it is used": `readInvitation`.
- `kernel/instance`, "The team's languages; whether members are told what a court can reach, and that one was told": `teamLanguages`, `setTeamLanguages`, `courtNotice`, `setCourtNotice`, `toldOfCourt`.
- `kernel/instance` over `found/jurisdictions`, "The places to turn to that a profile lists, a place not held": `placesToTurnTo`, `heldPlaces`, `wantedPlace`, `nameWantedPlace`, and `PLACE_ITEMS`, which tells the administrators once a release holds the place. The rest of that row, confirming an office a member named, is still `substrate/organisations`'.

## Owed by others

- `ui/entry`: Joining goes `read_invitation`, `enroll`, `sign_in`, then `set_own_settings` with the language chosen, which `enroll` does not take. Until that last act is made only the device has the language, so where the sign-in fails or the page is closed, the page keeps it on the device and makes the act at the first session there.
- `ui/entry`: The invitation names nobody, so its page doesn't say what name the administrator gave the invitee (`f726xp`).
- `ui/entry`: After that sign-in, where `court_notice` answers `tell: true` and `joining` is not among those told, it shows the notice, and calls `told_of_court` with `joining` once the words have stood before the member.
- `ui/entry`: Setup chooses places from `held_places` (those with `test` set apart), and offers "Other" by `name_wanted_place`.
- `ui/shell`: reads `own_settings` as somebody signs in, and keeps by `set_own_settings` what it now keeps on the device alone (`Liking`, whose four names and values are the same). `language: null` is the device's own. No export carries the settings, so in a copy put back a member's are the ones they started with.
- `ui/shell`, or each screen that draws a non-public act: the court notice at a member's first act of each kind, by `told_of_court` with the act's name. Which acts are non-public nothing publishes yet.
- The screen "Where else to go", which the survey has in no package: over `places_to_turn_to`.

## For the canon

- `y830vm`, the closed list of an administrator's powers, lacks two that `f02fb3`, `2qtvrv` and `8a58kc` give them. After "choose the team's jurisdiction profiles;" add: "name the place the team works in that Civicsmith does not hold; say which languages the team's members read;".
- `vkm3zt`, what `kernel/instance` owns, add: "It keeps the languages the team's members read, whether they are told what a court can reach and on which occasions each was, and the place the team named that Civicsmith does not hold." And `implements` to `6skcb0`.
