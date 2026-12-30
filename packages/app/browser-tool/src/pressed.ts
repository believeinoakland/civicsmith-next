// The one script that the manifest names. The browser runs it when the member presses the tool, and all it does is open
// the tool's own page in a tab of its own, naming the tab they were on.
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
import { functions, PAGE, TAB } from "./browser.ts";

functions.action.onClicked.addListener(({ id }) => {
  void functions.tabs.create({ url: functions.runtime.getURL(`${PAGE}?${TAB}=${id ?? ""}`) });
});
