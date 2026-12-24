import { useEffect, useState } from "react";
import "../style/cookie-consent.css";

const CONSENT_KEY = "ukf_cookie_consent";
const GTM_ID = "GTM-WVGG7KJZ";

function getSavedConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

function setConsent(consent) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "consent_update",
    analytics_storage: consent,
  });
  window.gtag?.("consent", "update", { analytics_storage: consent });
}

function loadGoogleTagManager() {
  if (document.querySelector(`script[data-gtm="${GTM_ID}"]`)) return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    "gtm.start": new Date().getTime(),
    event: "gtm.js",
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  script.dataset.gtm = GTM_ID;
  document.head.appendChild(script);
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(() => {
    const savedConsent = getSavedConsent();
    return savedConsent !== "accepted" && savedConsent !== "rejected";
  });

  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || ((...args) => window.dataLayer.push(args));
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });

    const savedConsent = getSavedConsent();
    if (savedConsent === "accepted") {
      setConsent("granted");
      loadGoogleTagManager();
    } else if (savedConsent === "rejected") {
      setConsent("denied");
    }
  }, []);

  const saveConsent = (consent) => {
    const granted = consent === "accepted";
    try {
      localStorage.setItem(CONSENT_KEY, consent);
    } catch {
      // The selection still applies for the current visit.
    }

    setConsent(granted ? "granted" : "denied");
    if (granted) loadGoogleTagManager();
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      className="cookie-consent"
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-title"
    >
      <div className="cookie-consent__content">
        <p className="cookie-consent__title" id="cookie-consent-title">
          Bruksstatistikk
        </p>
        <p className="cookie-consent__text">
          Vi bruker Google Analytics for å forstå hvordan nettsiden brukes.
          Ingen innlogging eller brukerprofil opprettes.
        </p>
      </div>
      <div className="cookie-consent__actions">
        <button
          className="cookie-consent__button cookie-consent__button--secondary"
          type="button"
          onClick={() => saveConsent("rejected")}
        >
          Avslå
        </button>
        <button
          className="cookie-consent__button cookie-consent__button--primary"
          type="button"
          onClick={() => saveConsent("accepted")}
        >
          Godta
        </button>
      </div>
    </aside>
  );
}
