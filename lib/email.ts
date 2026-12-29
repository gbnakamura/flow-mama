import "server-only";

import { Resend } from "resend";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character] ?? character);
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const sessionDayFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  weekday: "short",
});

const sessionDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  day: "numeric",
  month: "short",
});

const moneyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  minimumFractionDigits: 2,
});

export async function sendRestoreConnectConfirmation(bookingId: string, to: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) throw new Error("Resend is not configured for Restore & Connect confirmations.");

  const { error } = await new Resend(apiKey).emails.send({
    from,
    to,
    replyTo: "amber@flowmamanorthfields.com",
    subject: "Your Restore & Connect place is confirmed",
    text: [
      "Hi,",
      "Thanks for booking Restore & Connect. I’m looking forward to seeing you!",
      "Thursday 14 January 2027, 7.30–9pm\nThe hall, Northfields Community Centre, W13 9SS",
      "When you arrive, please buzz the Hall button on the entry panel.",
      "Please arrive 5–10 minutes early (7.20–7.25pm) so you have time to set up your mat and props. We’ll start promptly at 7.30pm.",
      "We’ll spend 70 minutes doing yin yoga by candlelight, followed by 20 minutes to unwind and chat. Warming snacks, unlimited herbal tea and a glass of red wine are included.",
      "Please bring:\n- A yoga mat\n- A blanket and/or a large towel\n- A cushion or pillow",
      "We’ll use the props to support you in the yin yoga postures so you can settle into them comfortably.",
      "If you have any questions, just reply to this email.",
      "See you on the mat,\nAmber\nFlow Mama",
    ].join("\n\n"),
  }, { idempotencyKey: `restore-connect-confirmation-${bookingId}` });

  if (error) throw new Error(`Resend rejected the Restore & Connect confirmation: ${error.message}`);
}

export async function sendBookingConfirmation(orderId: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.warn("Booking confirmation skipped because Resend is not configured.");
    return;
  }

  const supabase = createSupabaseAdmin();
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, customer_id, programme_id, total_pence")
    .eq("id", orderId)
    .single();
  if (orderError || !order) throw new Error(`Unable to load confirmation order: ${orderError?.message}`);

  const [{ data: customer, error: customerError }, { data: programme, error: programmeError }, { data: bookings, error: bookingsError }] = await Promise.all([
    supabase.from("customers").select("full_name, email, baby_name").eq("id", order.customer_id).single(),
    supabase.from("programmes").select("name, location").eq("id", order.programme_id).single(),
    supabase.from("bookings").select("slot_id").eq("order_id", order.id).eq("status", "confirmed"),
  ]);

  if (customerError || !customer) throw new Error(`Unable to load confirmation customer: ${customerError?.message}`);
  if (programmeError || !programme) throw new Error(`Unable to load confirmation programme: ${programmeError?.message}`);
  if (bookingsError) throw new Error(`Unable to load confirmation bookings: ${bookingsError.message}`);

  const slotIds = (bookings ?? []).map((booking) => booking.slot_id);
  const { data: slots, error: slotsError } = await supabase
    .from("slots")
    .select("id, starts_at, ends_at, session_variants(name)")
    .in("id", slotIds)
    .order("starts_at", { ascending: true });
  if (slotsError) throw new Error(`Unable to load confirmation dates: ${slotsError.message}`);

  const sessions = (slots ?? []).map((slot) => {
    const variant = Array.isArray(slot.session_variants) ? slot.session_variants[0] : slot.session_variants;
    const variantName = variant && "name" in variant ? String(variant.name) : "Flow Mama";
    const startsAt = new Date(slot.starts_at);
    const endsAt = new Date(slot.ends_at);
    const date = dateFormatter.format(startsAt);
    const time = `${timeFormatter.format(new Date(slot.starts_at))}–${timeFormatter.format(new Date(slot.ends_at))}`;
    return {
      className: variantName,
      dayLabel: sessionDayFormatter.format(startsAt),
      date: sessionDateFormatter.format(startsAt),
      fullDate: date,
      time,
      startsAt,
      endsAt,
    };
  });

  const classCount = sessions.length;
  const total = moneyFormatter.format((order.total_pence ?? 0) / 100);
  const pricePerClass = moneyFormatter.format(classCount ? (order.total_pence ?? 0) / 100 / classCount : 0);
  const termEndDate = sessions.length ? sessions.at(-1)?.date ?? "" : "";
  const firstName = customer.full_name.trim().split(/\s+/)[0] || customer.full_name;
  const babyName = customer.baby_name?.trim();
  const location = programme.location ?? "Northfields Community Centre, W13 9SS";
  const venueName = `Room 2, ${location.replace(/^Room 2,\s*/i, "")}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  const sessionRows = sessions.map((session) => `
    <tr>
      <td style="padding:12px 0;border-top:1px solid #E8E2D7;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:14px;color:#2B2A25;" width="60%">
        <strong>${escapeHtml(session.dayLabel)} ${escapeHtml(session.date)}</strong><br>
        <span style="color:#6A6459;font-size:13px;">${escapeHtml(session.className)}</span>
      </td>
      <td align="right" style="padding:12px 0;border-top:1px solid #E8E2D7;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:14px;color:#6A6459;" width="40%">
        ${escapeHtml(session.time)}
      </td>
    </tr>
  `).join("");
  const babyWelcome = babyName
    ? `I am very much looking forward to meeting you and ${escapeHtml(babyName)}.`
    : "I am very much looking forward to meeting you both.";
  const plainTextSessions = sessions
    .map((session) => `${session.fullDate}: ${session.className}, ${session.time}`)
    .join("\n");
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: customer.email,
    replyTo: process.env.BOOKING_ALERT_EMAIL ?? "amber@flowmamanorthfields.com",
    subject: "Your Flow Mama classes are confirmed",
    text: `Hi ${firstName},

Thank you so much for completing your booking. ${babyName ? `I am very much looking forward to meeting you and ${babyName}.` : "I am very much looking forward to meeting you both."}

YOUR SESSIONS
${plainTextSessions}

${classCount} classes × ${pricePerClass}
Total paid: ${total}

THE VENUE
${venueName}
There is a covered buggy park outside to park your buggy safely. Limited parking spaces are also available outside the community centre.

On entering the building, go through the first door on the left and make your way through the kitchen area to the door at the end. Once through this door, walk down the corridor and you will find Room 2.

WHAT TO BRING
- A water bottle for yourself.
- Your usual baby changing bag.
- Optional: Bring a familiar blanket or favorite toy to place in the padded play zone to help your little one feel right at home.

Note: I provide all the yoga mats and props, so no need to lug yours around!

IMPORTANT: YOUR HEALTH SCREENING FORM
Because my number one priority is your safe postnatal recovery, my insurance requires every mama to fill out a quick health questionnaire before stepping onto the mat. Please fill this out before our first session so I can tailor the movements to support you perfectly.
Complete the form: https://docs.google.com/forms/d/e/1FAIpQLSfJZ7qgqo3uk3QVpmZK7oEdepXRIHfJ3tBSi8Hv9vbqOZzdQw/viewform?pli=1

If you have any questions at all, just hit reply. Otherwise, I will see you on the mat!

If you would like me to add you to the Flow Mama WhatsApp group where we share info on upcoming social events and general mum chat, please let me know.

Warmly,
Amber

Questions about your booking? Reply to this email or message @flowmamanorthfields on Instagram.`,
    html: `
      <!doctype html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Your Flow Mama booking is confirmed</title>
        <!--[if mso]><style>table{border-collapse:collapse}.fallback-font{font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif!important}</style><![endif]-->
        <style>
          body,table,td{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
          img{border:0;line-height:100%;outline:none;text-decoration:none}
          table{border-collapse:collapse!important}
          body{margin:0;padding:0;width:100%!important;background-color:#F8EFE0}
          @media screen and (max-width:600px){.email-container{width:100%!important}.px-fluid{padding-left:20px!important;padding-right:20px!important}}
        </style>
      </head>
      <body style="margin:0;padding:0;background-color:#F8EFE0;">
        <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">Your sessions are booked and paid for. Everything you need for your first class is inside.</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F8EFE0;">
          <tr><td align="center" style="padding:32px 16px;">
            <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;">
              <tr><td align="center" style="padding:32px 32px 20px;">
                <img src="https://www.flowmamanorthfields.com/brand/flowmama-email-logo.png" width="170" height="29" alt="Flow Mama" style="display:block;width:170px;height:29px;margin:0 auto;border:0;outline:none;text-decoration:none;">
                <div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:12px;color:#6A6459;margin-top:14px;">Northfields Community Centre &middot; W13</div>
              </td></tr>
              <tr><td align="center" style="padding:0 32px 8px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background-color:#FBDDD5;color:#8A4034;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;padding:7px 16px;border-radius:999px;">&#10003; Booking confirmed</td></tr></table></td></tr>
              <tr><td class="px-fluid" style="padding:20px 40px 0;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;color:#2B2A25;">
                <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Hi ${escapeHtml(firstName)},</p>
                <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Thank you so much for completing your booking. ${babyWelcome}</p>
                <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Whether you are joining us to gently rebuild your overall strength and wellbeing, or just to drink a hot coffee while someone else smiles at your baby, you are exactly where you need to be.</p>
                <p style="margin:0 0 4px;font-size:16px;line-height:1.6;font-weight:bold;">Here is everything you need to know ahead of your first session:</p>
              </td></tr>
              <tr><td class="px-fluid" style="padding:12px 40px 4px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F8EFE0;border-radius:12px;"><tr><td style="padding:20px 22px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;color:#2B2A25;">
                <div style="font-size:11px;font-weight:bold;letter-spacing:.06em;text-transform:uppercase;color:#6A6459;margin-bottom:8px;">📍 The Venue</div>
                <div style="font-size:14.5px;line-height:1.6;"><strong>${escapeHtml(venueName)}.</strong> <a href="${escapeHtml(mapsUrl)}" style="color:#C75C48;text-decoration:none;">Open in Google Maps</a><br>There is a covered buggy park outside to park your buggy safely. Limited parking spaces are also available outside the community centre.<br><br>On entering the building, go through the first door on the left and make your way through the kitchen area to the door at the end. Once through this door, walk down the corridor and you will find Room 2.</div>
                <div style="border-top:1px solid #E8E2D7;margin-top:18px;padding-top:18px;">
                  <div style="font-size:14.5px;font-weight:bold;line-height:1.5;margin-bottom:8px;">🎒 What to bring:</div>
                  <ul style="margin:0;padding-left:20px;font-size:14.5px;line-height:1.6;">
                    <li style="margin-bottom:5px;">A water bottle for yourself.</li>
                    <li style="margin-bottom:5px;">Your usual baby changing bag.</li>
                    <li>(Optional) Bring a familiar blanket or favorite toy to place in the padded play zone to help your little one feel right at home.</li>
                  </ul>
                  <div style="font-size:14.5px;line-height:1.6;margin-top:12px;"><strong>Note:</strong> I provide all the yoga mats and props, so no need to lug yours around!</div>
                </div>
                <div style="border-top:1px solid #E8E2D7;margin-top:18px;padding-top:18px;">
                  <div style="font-size:14.5px;font-weight:bold;line-height:1.5;margin-bottom:8px;">📋 IMPORTANT: Your Health Screening Form</div>
                  <div style="font-size:14.5px;line-height:1.6;">Because my number one priority is your safe postnatal recovery, my insurance requires every mama to fill out a quick <a href="https://docs.google.com/forms/d/e/1FAIpQLSfJZ7qgqo3uk3QVpmZK7oEdepXRIHfJ3tBSi8Hv9vbqOZzdQw/viewform?pli=1" style="color:#C75C48;font-weight:bold;text-decoration:underline;">health questionnaire</a> before stepping onto the mat. Please fill this out before our first session so I can tailor the movements to support you perfectly.</div>
                </div>
              </td></tr></table></td></tr>
              <tr><td class="px-fluid" style="padding:28px 40px 0;">
                <div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-weight:bold;font-size:16px;color:#2B2A25;margin-bottom:4px;">Your sessions</div>
                <div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:13px;color:#6A6459;margin-bottom:14px;">${classCount} ${classCount === 1 ? "class" : "classes"}${termEndDate ? ` &middot; through ${escapeHtml(termEndDate)}` : ""}</div>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${sessionRows}</table>
              </td></tr>
              <tr><td class="px-fluid" style="padding:20px 40px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:2px solid #2B2A25;">
                <tr><td style="padding:14px 0 4px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:13px;color:#6A6459;">${classCount} ${classCount === 1 ? "class" : "classes"} &times; ${escapeHtml(pricePerClass)}</td><td align="right" style="padding:14px 0 4px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:13px;color:#6A6459;">${escapeHtml(total)}</td></tr>
                <tr><td style="padding:2px 0 16px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;color:#2B2A25;">Total paid</td><td align="right" style="padding:2px 0 16px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;color:#2B2A25;">${escapeHtml(total)}</td></tr>
              </table></td></tr>
              <tr><td class="px-fluid" style="padding:8px 40px 28px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;color:#2B2A25;">
                <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">If you have any questions at all, just hit reply. Otherwise, I will see you on the mat!</p>
                <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">If you would like me to add you to the Flow Mama WhatsApp group where we share info on upcoming social events and general mum chat, please let me know.</p>
                <p style="margin:0;font-size:15px;line-height:1.6;">Warmly,<br><strong>Amber</strong></p>
              </td></tr>
              <tr><td style="padding:22px 40px;background-color:#F8EFE0;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;">
                <p style="margin:0 0 6px;font-size:12.5px;color:#6A6459;text-align:center;">Questions about your booking? Just reply to this email, or message us on Instagram <a href="https://instagram.com/flowmamanorthfields" style="color:#C75C48;text-decoration:none;">@flowmamanorthfields</a>.</p>
                <p style="margin:0;font-size:11.5px;color:#6A6459;text-align:center;">Flow Mama Northfields &middot; Northfields Community Centre, W13 9SS</p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `,
  });
  if (error) throw new Error(`Resend rejected the confirmation: ${error.message}`);
}

export async function sendFlowMamaTestConfirmation(to: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) throw new Error("Resend is not configured for this environment.");

  const sessions = [
    { dayLabel: "Mon", date: "21 Sept", fullDate: "Monday 21 September 2026", className: "Early Flow", time: "09:20–10:50" },
    { dayLabel: "Mon", date: "28 Sept", fullDate: "Monday 28 September 2026", className: "Early Flow", time: "09:20–10:50" },
  ];
  const total = "£44.00";
  const pricePerClass = "£22.00";
  const sessionRows = sessions.map((session) => `<tr><td style="padding:12px 0;border-top:1px solid #E8E2D7;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:14px;color:#2B2A25;" width="60%"><strong>${session.dayLabel} ${session.date}</strong><br><span style="color:#6A6459;font-size:13px;">${session.className}</span></td><td align="right" style="padding:12px 0;border-top:1px solid #E8E2D7;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:14px;color:#6A6459;" width="40%">${session.time}</td></tr>`).join("");

  const { error } = await new Resend(apiKey).emails.send({
    from,
    to,
    replyTo: process.env.BOOKING_ALERT_EMAIL ?? "amber@flowmamanorthfields.com",
    subject: "[Test] Your Flow Mama classes are confirmed",
    text: `Hi Guy,\n\nThis is a preview of the Flow Mama booking confirmation. I am very much looking forward to meeting you and Mia.\n\nYOUR SESSIONS\n${sessions.map((session) => `${session.fullDate}: ${session.className}, ${session.time}`).join("\n")}\n\n2 classes × ${pricePerClass}\nTotal paid: ${total}\n\nTHE VENUE\nRoom 2, Northfields Community Centre, W13 9SS\n\nWHAT TO BRING\n- A water bottle for yourself.\n- Your usual baby changing bag.\n- Optional: A familiar blanket or favourite toy.\n\nIMPORTANT: Complete the health screening form before your first session:\nhttps://docs.google.com/forms/d/e/1FAIpQLSfJZ7qgqo3uk3QVpmZK7oEdepXRIHfJ3tBSi8Hv9vbqOZzdQw/viewform?pli=1\n\nIf you have any questions at all, just hit reply. Otherwise, I will see you on the mat!\n\nWarmly,\nAmber`,
    html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Flow Mama confirmation preview</title><style>body,table,td{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}img{border:0;line-height:100%;outline:none;text-decoration:none}table{border-collapse:collapse!important}body{margin:0;padding:0;width:100%!important;background-color:#F8EFE0}@media screen and (max-width:600px){.email-container{width:100%!important}.px-fluid{padding-left:20px!important;padding-right:20px!important}}</style></head><body style="margin:0;padding:0;background-color:#F8EFE0;"><div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">Test preview of the Flow Mama booking confirmation.</div><table role="presentation" width="100%" style="background-color:#F8EFE0;"><tr><td align="center" style="padding:32px 16px;"><table role="presentation" class="email-container" width="600" style="width:600px;max-width:600px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;"><tr><td align="center" style="padding:32px 32px 20px;"><img src="https://www.flowmamanorthfields.com/brand/flowmama-email-logo.png" width="170" height="29" alt="Flow Mama" style="display:block;width:170px;height:29px;margin:0 auto;"><div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:12px;color:#6A6459;margin-top:14px;">Northfields Community Centre &middot; W13</div></td></tr><tr><td align="center" style="padding:0 32px 8px;"><table role="presentation"><tr><td style="background-color:#FBDDD5;color:#8A4034;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;padding:7px 16px;border-radius:999px;">&#10003; Test booking confirmed</td></tr></table></td></tr><tr><td class="px-fluid" style="padding:20px 40px 0;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;color:#2B2A25;"><p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Hi Guy,</p><p style="margin:0 0 16px;font-size:16px;line-height:1.6;">This is a preview of the Flow Mama booking confirmation. I am very much looking forward to meeting you and Mia.</p><p style="margin:0;font-size:16px;line-height:1.6;font-weight:bold;">Here is everything you need to know ahead of your first session:</p></td></tr><tr><td class="px-fluid" style="padding:20px 40px 4px;"><table role="presentation" width="100%" style="background-color:#F8EFE0;border-radius:12px;"><tr><td style="padding:20px 22px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;color:#2B2A25;"><div style="font-size:11px;font-weight:bold;letter-spacing:.06em;text-transform:uppercase;color:#6A6459;margin-bottom:8px;">📍 The Venue</div><div style="font-size:14.5px;line-height:1.6;"><strong>Room 2, Northfields Community Centre, W13 9SS.</strong> <a href="https://www.google.com/maps/search/?api=1&amp;query=Northfields%20Community%20Centre%2C%20W13%209SS" style="color:#C75C48;text-decoration:none;">Open in Google Maps</a><br>There is a covered buggy park outside and limited parking spaces.</div><div style="border-top:1px solid #E8E2D7;margin-top:18px;padding-top:18px;"><div style="font-size:14.5px;font-weight:bold;margin-bottom:8px;">🎒 What to bring:</div><ul style="margin:0;padding-left:20px;font-size:14.5px;line-height:1.6;"><li>A water bottle for yourself.</li><li>Your usual baby changing bag.</li><li>Optional: a familiar blanket or favourite toy.</li></ul><div style="font-size:14.5px;line-height:1.6;margin-top:12px;"><strong>Note:</strong> Yoga mats and props are provided.</div></div><div style="border-top:1px solid #E8E2D7;margin-top:18px;padding-top:18px;"><div style="font-size:14.5px;font-weight:bold;margin-bottom:8px;">📋 IMPORTANT: Your Health Screening Form</div><div style="font-size:14.5px;line-height:1.6;">Please complete the <a href="https://docs.google.com/forms/d/e/1FAIpQLSfJZ7qgqo3uk3QVpmZK7oEdepXRIHfJ3tBSi8Hv9vbqOZzdQw/viewform?pli=1" style="color:#C75C48;font-weight:bold;text-decoration:underline;">health questionnaire</a> before your first session.</div></div></td></tr></table></td></tr><tr><td class="px-fluid" style="padding:28px 40px 0;"><div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-weight:bold;font-size:16px;color:#2B2A25;margin-bottom:4px;">Your sessions</div><div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:13px;color:#6A6459;margin-bottom:14px;">2 classes &middot; through 28 Sept</div><table role="presentation" width="100%">${sessionRows}</table></td></tr><tr><td class="px-fluid" style="padding:20px 40px 0;"><table role="presentation" width="100%" style="border-top:2px solid #2B2A25;"><tr><td style="padding:14px 0 4px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:13px;color:#6A6459;">2 classes &times; ${pricePerClass}</td><td align="right" style="padding:14px 0 4px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:13px;color:#6A6459;">${total}</td></tr><tr><td style="padding:2px 0 16px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;color:#2B2A25;">Total paid</td><td align="right" style="padding:2px 0 16px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;color:#2B2A25;">${total}</td></tr></table></td></tr><tr><td class="px-fluid" style="padding:8px 40px 28px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;color:#2B2A25;"><p style="margin:0 0 14px;font-size:15px;line-height:1.6;">If you have any questions at all, just hit reply. Otherwise, I will see you on the mat!</p><p style="margin:0;font-size:15px;line-height:1.6;">Warmly,<br><strong>Amber</strong></p></td></tr></table></td></tr></table></body></html>`,
  });
  if (error) throw new Error(`Resend rejected the Flow Mama preview: ${error.message}`);
}

export async function sendPersonalTrainingConfirmation(orderId: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.warn("Personal training confirmation skipped because Resend is not configured.");
    return;
  }

  const supabase = createSupabaseAdmin();
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, customer_id, total_pence")
    .eq("id", orderId)
    .single();
  if (orderError || !order) throw new Error(`Unable to load training confirmation order: ${orderError?.message}`);

  const [{ data: customer, error: customerError }, { data: bookings, error: bookingsError }] = await Promise.all([
    supabase.from("customers").select("full_name, email").eq("id", order.customer_id).single(),
    supabase.from("bookings").select("slot_id, booking_mode").eq("order_id", order.id).eq("status", "confirmed"),
  ]);
  if (customerError || !customer) throw new Error(`Unable to load training confirmation customer: ${customerError?.message}`);
  if (bookingsError) throw new Error(`Unable to load training confirmation bookings: ${bookingsError.message}`);
  if (!customer.email) throw new Error("Training confirmation customer has no email address.");

  const slotIds = (bookings ?? []).map((booking) => booking.slot_id);
  const { data: slots, error: slotsError } = await supabase
    .from("slots")
    .select("id, starts_at, ends_at")
    .in("id", slotIds)
    .order("starts_at", { ascending: true });
  if (slotsError) throw new Error(`Unable to load training confirmation dates: ${slotsError.message}`);

  const bookingBySlot = new Map((bookings ?? []).map((booking) => [booking.slot_id, booking.booking_mode]));
  const sessions = (slots ?? []).map((slot) => {
    const bookingMode = bookingBySlot.get(slot.id) === "one_to_one" ? "one_to_one" : "group";
    const startsAt = new Date(slot.starts_at);
    return {
      bookingMode,
      label: bookingMode === "one_to_one" ? "1:1 Personal Training" : "Group Personal Training",
      price: bookingMode === "one_to_one" ? 50 : 30,
      fullDate: dateFormatter.format(startsAt),
      dayLabel: sessionDayFormatter.format(startsAt),
      date: sessionDateFormatter.format(startsAt),
      time: `${timeFormatter.format(startsAt)}–${timeFormatter.format(new Date(slot.ends_at))}`,
    };
  });

  const firstName = customer.full_name.trim().split(/\s+/)[0] || customer.full_name;
  const total = moneyFormatter.format((order.total_pence ?? 0) / 100);
  const plainTextSessions = sessions
    .map((session) => `${session.fullDate}: ${session.time} · ${session.label} · ${moneyFormatter.format(session.price)}`)
    .join("\n");
  const sessionRows = sessions.map((session) => `
    <tr>
      <td style="padding:12px 0;border-top:1px solid #E8E2D7;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:14px;color:#2B2A25;" width="52%">
        <strong>${escapeHtml(session.dayLabel)} ${escapeHtml(session.date)}</strong><br>
        <span style="color:#6A6459;font-size:13px;">${escapeHtml(session.label)}</span>
      </td>
      <td align="right" style="padding:12px 0;border-top:1px solid #E8E2D7;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:14px;color:#6A6459;" width="30%">
        ${escapeHtml(session.time)}
      </td>
      <td align="right" style="padding:12px 0;border-top:1px solid #E8E2D7;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:#2B2A25;" width="18%">
        ${escapeHtml(moneyFormatter.format(session.price))}
      </td>
    </tr>
  `).join("");

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: customer.email,
    replyTo: process.env.BOOKING_ALERT_EMAIL ?? "amber@flowmamanorthfields.com",
    subject: "Your personal training sessions are confirmed",
    text: `Hi ${firstName},

Your personal training booking is confirmed.

YOUR SESSIONS
${plainTextSessions}

${sessions.length} ${sessions.length === 1 ? "session" : "sessions"}
Total paid: ${total}

Warmly,
Amber

Questions about your booking? Just reply to this email.`,
    html: `
      <!doctype html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Your personal training booking is confirmed</title>
        <!--[if mso]><style>table{border-collapse:collapse}.fallback-font{font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif!important}</style><![endif]-->
        <style>
          body,table,td{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
          img{border:0;line-height:100%;outline:none;text-decoration:none}
          table{border-collapse:collapse!important}
          body{margin:0;padding:0;width:100%!important;background-color:#F8EFE0}
          @media screen and (max-width:600px){.email-container{width:100%!important}.px-fluid{padding-left:20px!important;padding-right:20px!important}}
        </style>
      </head>
      <body style="margin:0;padding:0;background-color:#F8EFE0;">
        <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">Your personal training sessions are booked and paid for.</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F8EFE0;">
          <tr><td align="center" style="padding:32px 16px;">
            <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;">
              <tr><td align="center" style="padding:32px 32px 20px;">
                <img src="https://www.flowmamanorthfields.com/brand/flowmama-email-logo.png" width="170" height="29" alt="Flow Mama" style="display:block;width:170px;height:29px;margin:0 auto;border:0;outline:none;text-decoration:none;">
                <div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:12px;color:#6A6459;margin-top:14px;">Personal Training &middot; Northfields</div>
              </td></tr>
              <tr><td align="center" style="padding:0 32px 8px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background-color:#FBDDD5;color:#8A4034;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;padding:7px 16px;border-radius:999px;">&#10003; Booking confirmed</td></tr></table></td></tr>
              <tr><td class="px-fluid" style="padding:20px 40px 0;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;color:#2B2A25;">
                <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Hi ${escapeHtml(firstName)},</p>
                <p style="margin:0;font-size:16px;line-height:1.6;">Your personal training booking is confirmed.</p>
              </td></tr>
              <tr><td class="px-fluid" style="padding:28px 40px 0;">
                <div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-weight:bold;font-size:16px;color:#2B2A25;margin-bottom:4px;">Your sessions</div>
                <div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:13px;color:#6A6459;margin-bottom:14px;">${sessions.length} ${sessions.length === 1 ? "session" : "sessions"}</div>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${sessionRows}</table>
              </td></tr>
              <tr><td class="px-fluid" style="padding:20px 40px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:2px solid #2B2A25;">
                <tr><td style="padding:14px 0 18px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;color:#2B2A25;">Total paid</td><td align="right" style="padding:14px 0 18px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;color:#2B2A25;">${escapeHtml(total)}</td></tr>
              </table></td></tr>
              <tr><td class="px-fluid" style="padding:8px 40px 28px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;color:#2B2A25;">
                <p style="margin:0;font-size:15px;line-height:1.6;">Warmly,<br><strong>Amber</strong></p>
              </td></tr>
              <tr><td style="padding:22px 40px;background-color:#F8EFE0;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;">
                <p style="margin:0;font-size:12.5px;color:#6A6459;text-align:center;">Questions about your booking? Just reply to this email.</p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `,
  });
  if (error) throw new Error(`Resend rejected the personal training confirmation: ${error.message}`);
}

export async function sendPersonalTrainingTestConfirmation(to: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) throw new Error("Resend is not configured for this environment.");

  const sessions = [
    { dayLabel: "Fri", date: "25 Sept", fullDate: "Friday 25 September 2026", time: "09:00–10:00", label: "Group Personal Training", price: 30 },
    { dayLabel: "Fri", date: "2 Oct", fullDate: "Friday 2 October 2026", time: "10:00–11:00", label: "1:1 Personal Training", price: 50 },
  ];
  const total = moneyFormatter.format(sessions.reduce((sum, session) => sum + session.price, 0));
  const sessionRows = sessions.map((session) => `
    <tr>
      <td style="padding:12px 0;border-top:1px solid #E8E2D7;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:14px;color:#2B2A25;" width="52%">
        <strong>${escapeHtml(session.dayLabel)} ${escapeHtml(session.date)}</strong><br>
        <span style="color:#6A6459;font-size:13px;">${escapeHtml(session.label)}</span>
      </td>
      <td align="right" style="padding:12px 0;border-top:1px solid #E8E2D7;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:14px;color:#6A6459;" width="30%">${escapeHtml(session.time)}</td>
      <td align="right" style="padding:12px 0;border-top:1px solid #E8E2D7;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:#2B2A25;" width="18%">${escapeHtml(moneyFormatter.format(session.price))}</td>
    </tr>
  `).join("");
  const plainTextSessions = sessions.map((session) => `${session.fullDate}: ${session.time} · ${session.label} · ${moneyFormatter.format(session.price)}`).join("\n");

  const { error } = await new Resend(apiKey).emails.send({
    from,
    to,
    replyTo: process.env.BOOKING_ALERT_EMAIL ?? "amber@flowmamanorthfields.com",
    subject: "[Test] Your personal training sessions are confirmed",
    text: `Hi Guy,\n\nThis is a preview of the Personal Training booking confirmation.\n\nYOUR SESSIONS\n${plainTextSessions}\n\n${sessions.length} sessions\nTotal paid: ${total}\n\nWarmly,\nAmber\n\nQuestions about your booking? Just reply to this email.`,
    html: `
      <!doctype html>
      <html lang="en">
      <head>
        <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Personal training confirmation preview</title>
        <style>body,table,td{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}img{border:0;line-height:100%;outline:none;text-decoration:none}table{border-collapse:collapse!important}body{margin:0;padding:0;width:100%!important;background-color:#F8EFE0}@media screen and (max-width:600px){.email-container{width:100%!important}.px-fluid{padding-left:20px!important;padding-right:20px!important}}</style>
      </head>
      <body style="margin:0;padding:0;background-color:#F8EFE0;">
        <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">Test preview of the Personal Training booking confirmation.</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F8EFE0;"><tr><td align="center" style="padding:32px 16px;">
          <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;">
            <tr><td align="center" style="padding:32px 32px 20px;"><img src="https://www.flowmamanorthfields.com/brand/flowmama-email-logo.png" width="170" height="29" alt="Flow Mama" style="display:block;width:170px;height:29px;margin:0 auto;"><div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:12px;color:#6A6459;margin-top:14px;">Personal Training &middot; Northfields</div></td></tr>
            <tr><td align="center" style="padding:0 32px 8px;"><table role="presentation"><tr><td style="background-color:#FBDDD5;color:#8A4034;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;padding:7px 16px;border-radius:999px;">&#10003; Test booking confirmed</td></tr></table></td></tr>
            <tr><td class="px-fluid" style="padding:20px 40px 0;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;color:#2B2A25;"><p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Hi Guy,</p><p style="margin:0;font-size:16px;line-height:1.6;">This is a preview of the Personal Training booking confirmation.</p></td></tr>
            <tr><td class="px-fluid" style="padding:28px 40px 0;"><div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-weight:bold;font-size:16px;color:#2B2A25;margin-bottom:4px;">Your sessions</div><div style="font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:13px;color:#6A6459;margin-bottom:14px;">${sessions.length} sessions</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${sessionRows}</table></td></tr>
            <tr><td class="px-fluid" style="padding:20px 40px 0;"><table role="presentation" width="100%" style="border-top:2px solid #2B2A25;"><tr><td style="padding:14px 0 18px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;color:#2B2A25;">Total paid</td><td align="right" style="padding:14px 0 18px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;color:#2B2A25;">${escapeHtml(total)}</td></tr></table></td></tr>
            <tr><td class="px-fluid" style="padding:8px 40px 28px;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;color:#2B2A25;"><p style="margin:0;font-size:15px;line-height:1.6;">Warmly,<br><strong>Amber</strong></p></td></tr>
            <tr><td style="padding:22px 40px;background-color:#F8EFE0;font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif;"><p style="margin:0;font-size:12.5px;color:#6A6459;text-align:center;">Questions about your booking? Just reply to this email.</p></td></tr>
          </table>
        </td></tr></table>
      </body></html>`,
  });
  if (error) throw new Error(`Resend rejected the Personal Training preview: ${error.message}`);
}

export async function sendCapacityUnavailableNotice(orderId: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const alertEmail = process.env.BOOKING_ALERT_EMAIL ?? "amber@flowmamanorthfields.com";
  if (!apiKey || !from) return;

  const supabase = createSupabaseAdmin();
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, quantity, customer_id")
    .eq("id", orderId)
    .single();
  if (orderError || !order) throw new Error(`Unable to load unavailable order: ${orderError?.message}`);

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select("full_name, email")
    .eq("id", order.customer_id)
    .single();
  if (customerError || !customer) throw new Error(`Unable to load unavailable customer: ${customerError?.message}`);

  const resend = new Resend(apiKey);
  const safeName = escapeHtml(customer.full_name);
  const customerSend = resend.emails.send({
    from,
    to: customer.email,
    replyTo: alertEmail,
    subject: "A Flow Mama class became unavailable",
    html: `<div style="font-family:Arial,sans-serif;color:#2b2a25;line-height:1.55;max-width:620px;margin:auto"><img src="https://www.flowmamanorthfields.com/brand/flowmama-email-logo.png" width="170" height="29" alt="Flow Mama" style="display:block;margin:24px 0;"><h1>We’re sorry, ${safeName}</h1><p>One of your selected Flow Mama classes filled while you were completing payment, so none of the ${order.quantity} classes were booked and your card authorisation has been cancelled.</p><p>Please return to the booking page to choose from the remaining dates, or reply to this email and Amber will help.</p></div>`,
  });
  const amberSend = resend.emails.send({
    from,
    to: alertEmail,
    subject: "Flow Mama booking could not be allocated",
    html: `<div style="font-family:Arial,sans-serif;color:#2b2a25;line-height:1.55"><p><strong>${safeName}</strong> (${escapeHtml(customer.email)}) tried to book ${order.quantity} classes, but at least one place was no longer available.</p><p>The card authorisation was cancelled. Order: ${escapeHtml(order.id)}</p></div>`,
  });
  const results = await Promise.all([customerSend, amberSend]);
  const failed = results.find((result) => result.error);
  if (failed?.error) throw new Error(`Resend rejected an availability notice: ${failed.error.message}`);
}
