import { SiteShell } from "@/components/site-shell";
import { restoreConnectEvent, restoreConnectPrice } from "@/lib/restore-connect";
import { getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function RestoreConnectSuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id: sessionId } = await searchParams;
  let paid = false;

  if (typeof sessionId === "string" && sessionId.startsWith("cs_") && process.env.STRIPE_SECRET_KEY) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      paid = session.payment_status === "paid"
        && session.amount_total === restoreConnectEvent.pricePence
        && session.currency === "gbp"
        && session.metadata?.restore_connect_event === restoreConnectEvent.slug;
    } catch {
      // Show a neutral state if Stripe cannot confirm the payment.
    }
  }

  return (
    <SiteShell label="Evenings"><main className="status-page">
      <p className="booking-eyebrow">Restore &amp; Connect</p>
      <h1>{paid ? "Your evening is" : "Checking your"}<br /><em>{paid ? "booked." : "payment."}</em></h1>
      <p>{paid
        ? `Your ${restoreConnectPrice} payment is confirmed. We’ll see you on Thursday 14 January, 7.30–9pm, in the hall at Northfields Community Centre. When you arrive, please buzz the Hall button on the entry panel.`
        : "We couldn’t confirm a completed payment. If you completed checkout, please contact Amber before trying again."}</p>
      <a href="/restore-and-connect" className="status-button">Return to Restore &amp; Connect</a>
    </main></SiteShell>
  );
}
