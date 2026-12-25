import { useHydrated } from "@tanstack/react-router";
import { TOKEN_KEY } from "@/lib/api-client";

/**
 * The server can't tell who is signed in, so the page it sends always has "Sign in" in the
 * navbar. This runs in <head> before anything shows and marks the page when this device is
 * signed in, so the button stays hidden until the app loads and shows the account instead.
 */
export const SIGNED_IN_SCRIPT = `try{if(localStorage.getItem("${TOKEN_KEY}"))document.documentElement.dataset.signedIn=""}catch(e){}`;

/** Classes for a "Sign in" link that go with SIGNED_IN_SCRIPT; none once the app has loaded. */
export function useSignInLinkClass() {
  return useHydrated() ? "" : "[[data-signed-in]_&]:invisible";
}
