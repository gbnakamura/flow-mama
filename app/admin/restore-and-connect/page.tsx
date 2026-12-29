import { AdminHeader } from "@/components/admin-header";
import { requireAdmin } from "@/lib/auth/admin";
import { restoreConnectEvent } from "@/lib/restore-connect";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const eventCapacity = 14;

type Attendee = {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  phone: string;
  total_pence: number;
  refunded_pence: number;
  status: "paid" | "partially_refunded" | "refunded";
};

type Interest = { id: string; created_at: string; full_name: string; email: string; phone: string; notes: string | null };

const demoAttendee: Attendee = {
  id: "demo-booking", created_at: "2026-12-28T12:00:00Z", full_name: "Emma Taylor",
  email: "emma@example.com", phone: "07700 900001",
  total_pence: restoreConnectEvent.pricePence, refunded_pence: 0, status: "paid",
};
const demoInterest: Interest = {
  id: "demo-interest", created_at: "2026-12-20T12:00:00Z", full_name: "Sophie James",
  email: "sophie@example.com", phone: "07700 900002", notes: "Please let me know when tickets go on sale.",
};

const bookedAtFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export default async function RestoreConnectBookingsPage() {
  const admin = await requireAdmin();
  let attendees: Attendee[] = admin.preview ? [demoAttendee] : [];
  let interests: Interest[] = admin.preview ? [demoInterest] : [];
  let pendingReservations: number | null = 0;
  let interestsUnavailable = false;
  let bookingsUnavailable = false;

  if (!admin.preview) {
    const supabase = createSupabaseAdmin();
    const [interestResult, bookingResult, reservationResult] = await Promise.all([
      supabase.from("restore_connect_interests")
        .select("id, created_at, full_name, email, phone, notes")
        .order("created_at", { ascending: false }).limit(500),
      supabase.from("restore_connect_bookings")
        .select("id, created_at, full_name, email, phone, total_pence, refunded_pence, status")
        .eq("event_slug", restoreConnectEvent.slug)
        .in("status", ["paid", "partially_refunded", "refunded"])
        .order("created_at", { ascending: false }),
      supabase.from("restore_connect_bookings")
        .select("id", { count: "exact", head: true })
        .eq("event_slug", restoreConnectEvent.slug)
        .eq("status", "checkout_pending")
        .gt("checkout_expires_at", new Date().toISOString()),
    ]);
    interestsUnavailable = Boolean(interestResult.error);
    bookingsUnavailable = Boolean(bookingResult.error);
    interests = (interestResult.data ?? []) as Interest[];
    attendees = (bookingResult.data ?? []) as Attendee[];
    pendingReservations = reservationResult.count;
  }

  const activeAttendeeCount = attendees.filter((attendee) => attendee.status !== "refunded").length;
  const paidTotal = attendees.reduce((sum, attendee) => sum + attendee.total_pence - attendee.refunded_pence, 0);

  return (
    <main className="admin-shell">
      <AdminHeader title="Restore & Connect bookings" eyebrow="Events" active="restore-connect" />
      <p>Thursday 14 January 2027, 7.30–9pm.</p>
      {admin.preview && <p className="admin-demo-note">Preview mode · sample bookings and interest registrations.</p>}

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <h2>Past interest registrations</h2>
        </div>
        <div className="admin-table-wrap"><table className="admin-table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Notes</th><th>Registered</th></tr></thead>
          <tbody>
            {interests.map((interest) => (
              <tr key={interest.id}>
                <td>{interest.full_name}</td>
                <td><a href={`mailto:${interest.email}`}>{interest.email}</a></td>
                <td><a href={`tel:${interest.phone}`}>{interest.phone}</a></td>
                <td className="restore-connect-admin-notes">{interest.notes || "None"}</td>
                <td>{bookedAtFormatter.format(new Date(interest.created_at))}</td>
              </tr>
            ))}
            {!interests.length && <tr><td colSpan={5}>{interestsUnavailable ? "Interest registrations couldn’t be loaded." : "No interest registrations yet."}</td></tr>}
          </tbody>
        </table></div>
      </section>

      <section className="admin-stats" aria-label="Restore & Connect booking summary">
        <article><span>Places booked</span><strong>{bookingsUnavailable ? "Unavailable" : `${activeAttendeeCount} / ${eventCapacity}`}</strong></article>
        <article><span>Places held in checkout</span><strong>{pendingReservations ?? "Unavailable"}</strong></article>
        <article><span>Payments after refunds</span><strong>{bookingsUnavailable ? "Unavailable" : `£${(paidTotal / 100).toFixed(2)}`}</strong></article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <h2>Paid bookings</h2>
        </div>
        <div className="admin-table-wrap"><table className="admin-table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Booked</th><th>Payment</th></tr></thead>
          <tbody>
            {attendees.map((attendee) => (
              <tr key={attendee.id}>
                <td>{attendee.full_name}</td>
                <td><a href={`mailto:${attendee.email}`}>{attendee.email}</a></td>
                <td><a href={`tel:${attendee.phone}`}>{attendee.phone}</a></td>
                <td>{bookedAtFormatter.format(new Date(attendee.created_at))}</td>
                <td>
                  <span className={`admin-badge${attendee.status === "refunded" ? " sold" : ""}`}>{attendee.status.replaceAll("_", " ")}</span>
                  <small>£{((attendee.total_pence - attendee.refunded_pence) / 100).toFixed(2)}</small>
                </td>
              </tr>
            ))}
            {!attendees.length && <tr><td colSpan={5}>{bookingsUnavailable ? "Paid bookings couldn’t be loaded." : "No paid bookings yet."}</td></tr>}
          </tbody>
        </table></div>
      </section>
    </main>
  );
}
