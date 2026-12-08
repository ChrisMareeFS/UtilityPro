import { useEffect, useState } from "react";

import splashPortrait from "@/assets/splash-portrait.jpg";
import logoMark from "@/assets/utility-audit-pro-logo.png";

const SPLASH_KEY = "uap-splash-seen";
const MIN_VISIBLE_MS = 1800;
const FADE_MS = 500;

/**
 * Full-screen branded splash shown once per session when the app opens.
 * The glass artwork is the background; the logo and wordmark are real
 * HTML so they fit perfectly on every screen width. Fades out over the app.
 */
export function SplashScreen() {
  // Default true so the splash is in the server-rendered HTML and shows
  // instantly on first paint; the mount effect hides it for repeat views.
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = !!window.sessionStorage.getItem(SPLASH_KEY);
    } catch {
      seen = false;
    }
    if (seen) setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    try {
      window.sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {
      // private browsing — still show the splash this once
    }
    const fadeTimer = window.setTimeout(() => setFading(true), MIN_VISIBLE_MS);
    const hideTimer = window.setTimeout(
      () => setVisible(false),
      MIN_VISIBLE_MS + FADE_MS,
    );
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] overflow-hidden bg-[#12283d] transition-opacity duration-500 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <img
        src={splashPortrait}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />
      <div className="relative flex h-full w-full flex-col items-center justify-center px-8 text-center">
        <img
          src={logoMark}
          alt="Utility Audit Pro"
          className="h-20 w-20 object-contain drop-shadow-lg"
          draggable={false}
        />
        <p className="mt-5 font-display text-3xl font-bold tracking-tight text-white">
          Utility Audit Pro
        </p>
        <p className="mt-3 text-[11px] font-semibold tracking-[0.22em] text-white/80">
          WATCH · REPORT · RESOLVE · TOGETHER
        </p>
      </div>
    </div>
  );
}
