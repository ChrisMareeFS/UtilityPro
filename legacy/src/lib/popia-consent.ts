// Shared POPIA consent state for this browsing session: agreeing once (at upload
// or in chat) covers every upload and conversation until the tab is closed.
const KEY = "popia-consent-agreed";

export function getPopiaConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(KEY) === "yes";
  } catch {
    return false;
  }
}

export function setPopiaConsent(agreed: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (agreed) window.sessionStorage.setItem(KEY, "yes");
    else window.sessionStorage.removeItem(KEY);
  } catch {
    // Storage unavailable — consent simply won't persist across screens.
  }
}
