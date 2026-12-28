import { NextResponse } from "next/server";
import { restoreConnectEvent } from "@/lib/restore-connect";
import { getStripe } from "@/lib/stripe";
import { createSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  if (request.headers.get("content-type") !== "application/json") {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 415 });
  }

  const appUrl = process.env.APP_URL;
  if (!isSupabaseConfigured() || !process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET || !appUrl) {
    const error = process.env.NODE_ENV === "development"
      ? "Stripe payments are unavailable in the local preview."
      : "Online booking is temporarily unavailable. Please contact Amber.";
    return NextResponse.json({ error }, { status: 503 });
  }

  const supabase = createSupabaseAdmin();
  const stripe = getStripe();
  let bookingId: string | undefined;
  let sessionId: string | undefined;

  try {
    const { data: reservation, error } = await supabase.rpc("reserve_restore_connect_ticket");
    if (error) throw error;
    if (reservation?.reason === "full") {
      return NextResponse.json({ error: "All places are booked or currently held in checkout. Please check back later." }, { status: 409 });
    }
    if (reservation?.reason === "closed") {
      return NextResponse.json({ error: "Online booking has closed for this evening." }, { status: 410 });
    }
    if (!reservation?.ok || !reservation.booking_id) throw new Error("Unable to reserve a ticket.");

    const reservedId: string = reservation.booking_id;
    bookingId = reservedId;
    const expiresAt = Math.floor(Math.min(Date.parse(reservation.cutoff), Date.now() + 31 * 60_000) / 1000);
    const metadata = {
      restore_connect_event: restoreConnectEvent.slug,
      restore_connect_booking_id: reservedId,
    };
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      adaptive_pricing: { enabled: false },
      locale: "en-GB",
      name_collection: { individual: { enabled: true, optional: false } },
      phone_number_collection: { enabled: true },
      expires_at: expiresAt,
      line_items: [{ quantity: 1, price_data: {
        currency: "gbp",
        unit_amount: restoreConnectEvent.pricePence,
        product_data: { name: "Flow Mama Restore & Connect", description: "Thursday 14 January 2027, 7.30–9pm, Northfields Community Centre" },
      } }],
      metadata,
      payment_intent_data: { metadata },
      success_url: `${appUrl}/restore-and-connect/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/restore-and-connect?checkout=cancelled#register`,
    });
    sessionId = session.id;
    if (!session.url) throw new Error("Missing Stripe Checkout URL.");

    const { error: updateError } = await supabase.from("restore_connect_bookings").update({
      stripe_checkout_session_id: session.id,
      // Allow time for a payment made just before expiration to reach the webhook.
      checkout_expires_at: new Date((session.expires_at + 300) * 1000).toISOString(),
    }).eq("id", reservedId).eq("status", "checkout_pending").select("id").single();
    if (updateError) throw updateError;
    return NextResponse.json({ checkoutUrl: session.url });
  } catch (error) {
    console.error("Restore & Connect checkout failed", error);
    if (bookingId) {
      try {
        if (sessionId) await stripe.checkout.sessions.expire(sessionId);
        const { error: releaseError } = await supabase.from("restore_connect_bookings")
          .update({ status: "checkout_failed" }).eq("id", bookingId).eq("status", "checkout_pending");
        if (releaseError) throw releaseError;
      } catch (releaseError) {
        console.error("Unable to release Restore & Connect checkout", releaseError);
      }
    }
    return NextResponse.json({ error: "We couldn’t open Stripe Checkout. Please try again." }, { status: 503 });
  }
}
