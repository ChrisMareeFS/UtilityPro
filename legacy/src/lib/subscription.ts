import { useEffect, useState } from "react";

export interface SubscriberProfile {
  email: string;
  municipality: string;
  subscribedAt: string;
}

const STORAGE_KEY = "uap-subscriber-profile";

export const getSubscriberProfile = (): SubscriberProfile | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SubscriberProfile>;
    if (typeof parsed.email !== "string" || !parsed.email.trim()) return null;
    return {
      email: parsed.email.trim(),
      municipality: typeof parsed.municipality === "string" ? parsed.municipality : "",
      subscribedAt: typeof parsed.subscribedAt === "string" ? parsed.subscribedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
};

export const saveSubscriberProfile = (profile: SubscriberProfile) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event("uap-subscription-changed"));
};

export const clearSubscriberProfile = () => {
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("uap-subscription-changed"));
};

export const useSubscriberProfile = (): SubscriberProfile | null => {
  const [profile, setProfile] = useState<SubscriberProfile | null>(null);

  useEffect(() => {
    const load = () => setProfile(getSubscriberProfile());
    load();
    window.addEventListener("uap-subscription-changed", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("uap-subscription-changed", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  return profile;
};
