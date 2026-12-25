V1 | defect | packages/intake/member-sign-ins/src/sign-ins.ts:317-318 (and forgetSaved, 349-355)
A member deactivated and back before the consumer's wake (watcher failed, or not yet fired): ownerOf answers null for the old browser, so withdrawSourceLogin returns { destroyed: true } at once and forgetSavedPassword likewise, though the old browser, with the sign-in and the saved password, still stands in fleet/browser and nobody was asked to destroy it. Nor is anything owed or the alarm armed by the act. Same where another browser was drawn meanwhile and the old one's destruction is still owed (forgetFirst looks only at the new owner's rows).
Breaks: contract SignInForgotten ("Whether what was to be destroyed is destroyed already. Where it is not, the browser could not be asked"), withdrawSourceLogin ("destroys what is remembered for the caller there"); canon dmfxpy ("The member can have a site forgotten at any time"). Before this change ownerOf answered the old name and it was destroyed.

V2 | gap | packages/intake/member-sign-ins/src/sign-ins.ts:98-101 with src/places.ts:44-53; contract.ts browserOwner
browserOwner, asked for a member who left and came back, draws another browser and owes the first its destruction (a FORGETTING row due now), but arms no alarm, and its contract comment tells its caller nothing of armMemberSignIns (whose own comment names only forgetPlacesOf). ownBrowserName does arm (browserNamed, 104-110). In an otherwise idle copy whose watcher failed, the old browser stands until something else arms.
Breaks: canon 9pt351.

V3 | gap | packages/intake/member-sign-ins/src/sign-ins.ts:283-284
closeSourceSignIn asks ownerOf, which is null once the member was deactivated, so the browser is never told to close: openings and a joined sign-in go on in the browser until the consumer destroys it or they lapse. The contract promises that it ends "every opening of theirs and any sign-in under way", and excuses only a browser that cannot be asked. Before, the name was read whatever the member's state.
Breaks: contract closeSourceSignIn.

V4 | gap | packages/intake/fetch/src/signed-in.ts:76-82 with src/order.ts (signedInAt)
A slot whose standsFor throws is refused as opening_over, while the contract of MemberPlaces says of all three, "An answer that throws counts as `not_remembered`". The caller is sent to ask for another opening, which can't help. test/workers/signed-in.cases.ts holds it to opening_over, against the contract.
Breaks: packages/intake/fetch/contract.ts, MemberPlaces.
