import { SiteShell } from "@/components/site-shell";
import { getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function RestoreConnectSuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id: sessionId } = await searchParams;
  let paid = false;

  if (sessionId?.startsWith("cs_") && process.env.STRIPE_SECRET_KEY) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      paid = session.payment_status === "paid"
        && session.amount_total === 2000
        && session.currency === "gbp"
        && session.metadata?.restore_connect_event === "restore-connect-2027-01-15";
    } catch {
      // Show a neutral state if Stripe cannot confirm the payment.
    }
  }

  return (
    <SiteShell label="Evenings"><main className="status-page">
      <p className="booking-eyebrow">Restore &amp; Connect</p>
      <h1>{paid ? "Your evening is" : "Checking your"}<br /><em>{paid ? "booked." : "payment."}</em></h1>
      <p>{paid
        ? "Your £20 payment is confirmed. We look forward to welcoming you on Thursday 14 January, 7.30–9pm, in Room 2 at Northfields Community Centre. Stripe will email your payment receipt."
        : "We couldn’t confirm a completed payment. If you completed checkout, please contact Amber before trying again."}</p>
      <a href="/restore-and-connect" className="status-button">Return to Restore &amp; Connect</a>
    </main></SiteShell>
  );
}
