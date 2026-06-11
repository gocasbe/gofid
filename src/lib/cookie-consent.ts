"use client";

export type CookieConsent = {
  essential: true;
  preferences: boolean;
  notifications: boolean;
  acceptedAt: string;
  version: 1;
};

const CONSENT_KEY = "gofid_cookie_consent";
const CONSENT_MAX_AGE = 60 * 60 * 24 * 365;

function writeCookie(value: CookieConsent) {
  document.cookie = `${CONSENT_KEY}=${encodeURIComponent(
    JSON.stringify(value),
  )}; path=/; max-age=${CONSENT_MAX_AGE}; SameSite=Lax`;
}

export function getCookieConsent(): CookieConsent | null {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem(CONSENT_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as CookieConsent;
  } catch {
    return null;
  }
}

export function saveCookieConsent(
  options: Pick<CookieConsent, "preferences" | "notifications">,
) {
  if (typeof window === "undefined") return;

  const consent: CookieConsent = {
    essential: true,
    preferences: options.preferences,
    notifications: options.notifications,
    acceptedAt: new Date().toISOString(),
    version: 1,
  };

  localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  writeCookie(consent);
  window.dispatchEvent(new Event("gofid-cookie-consent-updated"));
}

export function hasNotificationConsent() {
  return getCookieConsent()?.notifications === true;
}
