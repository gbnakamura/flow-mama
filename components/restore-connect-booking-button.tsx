"use client";

import { useState } from "react";
import { restoreConnectPrice } from "@/lib/restore-connect";

export function RestoreConnectBookingButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function book() {
    setBusy(true);
    setError("");
    const fallback = "We couldn’t open Stripe Checkout. Please try again.";

    try {
      const response = await fetch("/api/restore-connect/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const result: { checkoutUrl?: string; error?: string } = await response.json();
      if (response.ok && result.checkoutUrl) {
        window.location.assign(result.checkoutUrl);
        return;
      }
      setError(result.error ?? fallback);
    } catch {
      setError(fallback);
    }
    setBusy(false);
  }

  return (
    <>
      <button className="site-button" type="button" onClick={book} disabled={busy}>
        {busy ? "Opening Stripe Checkout…" : `Book your place · ${restoreConnectPrice}`}
      </button>
      {error && <p role="alert" className="form-error">{error}</p>}
    </>
  );
}
