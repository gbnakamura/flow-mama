"use client";

import { useState, type FormEvent } from "react";

export function RestoreConnectInterestForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);

    try {
      const response = await fetch("/api/restore-connect/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          phone: form.get("phone"),
          notes: form.get("notes"),
          website: form.get("website"),
          consent: form.get("consent") === "on",
        }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "We couldn't save your details. Please try again.");
      formElement.reset();
      setSubmitted(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't save your details. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="restore-connect-interest" onSubmit={submit}>
      <h2>Register your interest</h2>
      <p>Leave your details and Amber will be in touch when more information is available.</p>
      <label>Your name<input name="name" autoComplete="name" required maxLength={150} disabled={busy} /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} disabled={busy} /></label>
      <label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={40} disabled={busy} /></label>
      <label>Anything you’d like us to know? <span>(optional)</span><textarea name="notes" rows={3} maxLength={1000} disabled={busy} /></label>
      <input className="restore-connect-honeypot" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="restore-connect-consent"><input name="consent" type="checkbox" required disabled={busy} /><span>I agree that Flow Mama may use these details to contact me about upcoming Restore &amp; Connect evenings.</span></label>
      {submitted && <p className="restore-connect-form-success" role="status">Thank you. Your interest has been registered.</p>}
      {error && <p className="form-error restore-connect-payment-error" role="alert">{error}</p>}
      <button className="continue-button restore-connect-contact" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Register your interest here"}
      </button>
    </form>
  );
}
