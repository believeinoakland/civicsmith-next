// Whether a page asks for a password: by its fields as a browser shows them, and by nothing it says.
import assert from "node:assert/strict";
import { test } from "node:test";
import { asksPassword } from "../contract.ts";

// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
test("a page asks for a password where it shows a field for one, and for no word of its own", () => {
  for (const html of [
    '<form><input name="u"><input type="password" name="p"></form>',
    "<INPUT TYPE = PassWord>",
    '<template><input type="password"></template><p><input type=" password "></p>',
  ])
    assert.equal(asksPassword(html), true, html);
  for (const html of [
    "",
    "<h1>Sign in</h1><p>Enter your password</p><input type=text name=password>",
    '<!-- <input type="password"> --><script>"<input type=password>"</script>',
    '<template><input type="password"></template>',
    '<noscript><input type="password"></noscript>',
    '<input type="password" hidden>',
    '<textarea><input type="password"></textarea>',
  ])
    assert.equal(asksPassword(html), false, html);
});
