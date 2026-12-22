// What a page is kept from by code of ours that runs before any of its own. The engine hands over its page's requests
// to be judged, but not every way a page can reach a host is a request to it: a call to another browser, a socket, a
// list of pages to fetch ahead and what is sent once the page has gone leave by themselves; and what the engine asks of
// a host for a payment or for a sign-in with another site, it asks as itself.

/** Where a page's socket is sent in place of its own address: a name that no host can ever have, so it fails as an
 *  address that cannot be reached does. */
const NOWHERE = "wss://held.invalid/?";

/** The name by which the code below tells this program what a page asked for. It is taken out of the page's reach before
 *  the page runs. */
export const TOLD = "__asked";

/** What a document alone has. */
const DOCUMENT_WAYS = `["PublicKeyCredential", "PaymentRequest", "IdentityCredential", "IdentityProvider", "DigitalCredential"]`;

const WAYS = `["RTCPeerConnection", "webkitRTCPeerConnection", "WebTransport", "WebSocketStream", "SharedWorker", "fetchLater"]`;

/** Runs in every document of a page, a frame's among them, before the document's own code. It keeps what it replaces
 *  out of the page's reach, and does nothing where the engine runs it a second time.
 *
 *  A passkey answers only on the member's own device, so a page finds none here and offers another way, as it does where
 *  the browser itself can't sign in with another site. One that asks all the same is refused as a member's own refusal
 *  would have it. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export const HOLD_BACK = `(() => {
  const { String, URL, encodeURIComponent, WebSocket: Socket, DOMException, Promise } = globalThis;
  const { construct, apply } = Reflect;
  const done = Symbol.for("held");
  if (Socket[done]) return;
  for (const name of [...${WAYS}, ...${DOCUMENT_WAYS}]) delete globalThis[name];
  delete Navigator.prototype.serviceWorker;
  const tell = globalThis.${TOLD};
  delete globalThis.${TOLD};
  for (const name of ["get", "create"]) {
    const of = globalThis.CredentialsContainer?.prototype;
    const own = of?.[name];
    if (!own) continue;
    of[name] = function (given) {
      if (!given?.publicKey && !given?.identity && !given?.digital) return apply(own, this, [given]);
      if (given.publicKey) tell?.("passkey");
      return Promise.reject(new DOMException("The operation either timed out or was not allowed.", "NotAllowedError"));
    };
  }
  // Left to go on, a call to another program has the engine ask in a window of its own whether to make it, and hold
  // the page until somebody answers.
  globalThis.navigation?.addEventListener("navigate", (event) => {
    if (/^(?:https?|about|blob|data|javascript|chrome-error):/i.test(event.destination.url)) return;
    event.preventDefault();
    tell?.("other-app");
  });
  function WebSocket(address) {
    const { href } = new URL(String(address), document.baseURI);
    return construct(Socket, ["${NOWHERE}" + encodeURIComponent(href)], new.target);
  }
  for (const name of ["CONNECTING", "OPEN", "CLOSING", "CLOSED"]) WebSocket[name] = Socket[name];
  WebSocket[done] = true;
  WebSocket.prototype = Socket.prototype;
  const ours = { value: WebSocket, configurable: true, writable: true };
  Object.defineProperty(Socket.prototype, "constructor", ours);
  Object.defineProperty(globalThis, "WebSocket", ours);
  const ahead = 'script[type="speculationrules" i]';
  const watch = (root) =>
    new MutationObserver((changes) => {
      for (const { addedNodes } of changes)
        for (const node of addedNodes) {
          if (node.matches?.(ahead)) node.remove();
          for (const inner of node.querySelectorAll?.(ahead) ?? []) inner.remove();
        }
    }).observe(root, { childList: true, subtree: true });
  watch(document);
  const { attachShadow } = Element.prototype;
  Element.prototype.attachShadow = function (given) {
    const root = apply(attachShadow, this, [given]);
    watch(root);
    return root;
  };
})();`;

/** The same for a worker a page starts, which has no document and is given no socket at all. */
export const HOLD_BACK_WORKER = `(() => { for (const name of [...${WAYS}, "WebSocket", "Worker"]) delete globalThis[name]; })()`;

/** The address a page's socket asked for, of the one the engine reports. */
export function socketAddress(reported: string): string {
  if (!reported.startsWith(NOWHERE)) return reported;
  try {
    return decodeURIComponent(reported.slice(NOWHERE.length));
  } catch {
    return reported;
  }
}
