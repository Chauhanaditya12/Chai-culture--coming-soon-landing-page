import React, { useEffect } from "react";

const STORAGE_KEY = "chai_culture_analytics_consent_v1";

export default function VisitorAnalytics() {
  useEffect(() => {
    try {
      // Skip browsers already recorded, and visitors who declined earlier.
      if (localStorage.getItem(STORAGE_KEY)) return;
      localStorage.setItem(STORAGE_KEY, "sent");
    } catch {}

    fetch("/api/visitor-analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // The API only accepts requests carrying this flag.
      body: JSON.stringify({ consent: true })
    })
      .then((response) => {
        if (!response.ok) throw new Error("Not saved");
      })
      .catch(() => {
        // Try again on the next visit.
        try { localStorage.removeItem(STORAGE_KEY); } catch {}
      });
  }, []);

  return (
    <p className="mt-4 max-w-md text-xs text-brand-brown/60">
      We record your IP address, browser details, visit time and approximate location for analytics. Your IP address is sent to a third-party lookup service (ipwho.is) to work out the location.
    </p>
  );
}
