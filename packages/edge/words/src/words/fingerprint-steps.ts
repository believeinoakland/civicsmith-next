// How somebody works out the fingerprint of a lawyer's file on their own computer. The page inside that file says it, and so does
// the member's screen, to be read aloud, since the page could have been changed: both have it from here, so that they can't
// differ.

export const FINGERPRINT_ON_WINDOWS =
  "On Windows, open Command Prompt, type certutil -hashfile and a space, drag the file into the window, type a space and SHA256, and press Enter.";
export const FINGERPRINT_ON_MAC =
  "On a Mac, open Terminal, type shasum -a 256 and a space, drag the file into the window, and press Enter.";
