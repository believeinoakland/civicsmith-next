# `b24-told2`: three more acts that stay inside are told truly

Filing a copy that the member's browser holds already, stopping the sharing of counts, and keeping a test's results are acts of their own, by which nothing leaves. The acts that ask a site or send something keep their weight.

## Must act

- `intake/member-sign-ins` `beginOwnBrowserFetch` -> none: it does what it did, and a copy held already is `beginHeldCopy`'s, which `ui/entry` takes here.
- `slice/ai-use` `shareCounts` -> none: it takes nothing and only begins the sharing; `ui/ai` alone asked it, and stops it by `stopSharingCounts` here.
- `slice/ai-catalog` `sendTestResults` -> none: it takes the test alone and always sends; `ui/ai` alone asked it, and keeps the results by `keepTestResults` here.
- `tool/browser-capture` * -> none: a comment of `ReceivingView` names the act by which the page files a copy, and nothing it does changes.
