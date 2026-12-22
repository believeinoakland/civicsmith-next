// What a page is kept from by code of ours that runs before any of its own. The browser hands over its page's requests
// to be judged, but not every way a page can reach a host is a request to it: a call to another browser, a socket, a
// list of pages to fetch ahead and what is sent once the page has gone leave by themselves.
import { parseAddress } from "./platform.ts";

/** Where a page's socket is sent in place of its own address: a name that no host can ever have, so it fails as an
 *  address that cannot be reached does. */
const NOWHERE = "wss://held.invalid/?";

/** Runs in every document of a page, a frame's among them, before the document's own code. It keeps what it replaces
 *  out of the page's reach, and does nothing where the browser runs it a second time. */
// canon:f79d4s — Fetches are of public hosts over https only
export const HOLD_BACK = `(() => {
  const { String, URL, encodeURIComponent, WebSocket: Socket } = globalThis;
  const { construct, apply } = Reflect;
  const done = Symbol.for("held");
  if (Socket[done]) return;
  for (const name of ["RTCPeerConnection", "webkitRTCPeerConnection", "WebTransport", "WebSocketStream", "SharedWorker", "fetchLater"])
    delete globalThis[name];
  delete Navigator.prototype.serviceWorker;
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

/** The address a page's socket asked for, of the one the browser reports. */
export function socketAddress(reported: string): string {
  if (!reported.startsWith(NOWHERE)) return reported;
  const asked = parseAddress(reported)?.search.slice(1) ?? "";
  try {
    return decodeURIComponent(asked);
  } catch {
    return reported;
  }
}
