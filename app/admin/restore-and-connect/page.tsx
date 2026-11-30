import { AdminHeader } from "@/components/admin-header";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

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

type Reservation = { status: string; checkout_expires_at: string | null };
type Interest = { id: string; created_at: string; full_name: string; email: string; phone: string; notes: string | null };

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
  let attendees: Attendee[] = [];
  let pendingReservations: Reservation[] = [];
  let interests: Interest[] = [];

  if (!admin.preview) {
    const { data: interestData, error: interestError } = await createSupabaseAdmin()
      .from("restore_connect_interests")
      .select("id, created_at, full_name, email, phone, notes")
      .order("created_at", { ascending: false })
      .limit(500);
    if (interestError) throw new Error(`Unable to load Restore & Connect interests: ${interestError.message}`);
    interests = (interestData ?? []) as Interest[];

    const { data, error } = await createSupabaseAdmin()
      .from("restore_connect_bookings")
      .select("id, created_at, full_name, email, phone, total_pence, refunded_pence, status")
      .eq("event_slug", "restore-connect-2027-01-15")
      .in("status", ["paid", "partially_refunded", "refunded"])
      .order("created_at", { ascending: false });
    if (error) throw new Error(`Unable to load Restore & Connect bookings: ${error.message}`);
    attendees = (data ?? []) as Attendee[];
    const { data: reservations, error: reservationError } = await createSupabaseAdmin()
      .from("restore_connect_bookings")
      .select("status, checkout_expires_at")
      .eq("event_slug", "restore-connect-2027-01-15")
      .eq("status", "checkout_pending")
      .gt("checkout_expires_at", new Date().toISOString());
    if (reservationError) throw new Error(`Unable to load Restore & Connect reservations: ${reservationError.message}`);
    pendingReservations = (reservations ?? []) as Reservation[];
  }

  const activeAttendeeCount = attendees.filter((attendee) => attendee.status !== "refunded").length + pendingReservations.length;
  const paidTotal = attendees.reduce((sum, attendee) => sum + attendee.total_pence - attendee.refunded_pence, 0);

  return (
    <main className="admin-shell">
      <AdminHeader title="Restore & Connect bookings" eyebrow="Events" active="restore-connect" />
      <p>Date and time information coming soon.</p>
      {admin.preview && <p className="admin-demo-note">Preview mode · interest registrations appear here after the database updates are applied and connected.</p>}

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><p className="booking-eyebrow">Coming up</p><h2>{interests.length} people registered their interest</h2></div>
        </div>
        <div className="admin-table-wrap"><table className="admin-table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Notes</th><th>Registered</th></tr></thead>
          <tbody>
            {interests.map((interest) => (
              <tr key={interest.id}>
                <td>{interest.full_name}</td>
                <td><a href={`mailto:${interest.email}`}>{interest.email}</a></td>
                <td><a href={`tel:${interest.phone}`}>{interest.phone}</a></td>
                <td className="restore-connect-admin-notes">{interest.notes || "—"}</td>
                <td>{bookedAtFormatter.format(new Date(interest.created_at))}</td>
              </tr>
            ))}
            {!interests.length && <tr><td colSpan={5}>No interest registrations yet.</td></tr>}
          </tbody>
        </table></div>
      </section>

      <section className="admin-stats" aria-label="Restore & Connect booking summary">
        <article><span>Places taken / 14</span><strong>{activeAttendeeCount} / 14</strong></article>
        <article><span>Payments after refunds</span><strong>£{(paidTotal / 100).toFixed(2)}</strong></article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><p className="booking-eyebrow">Paid ticket bookings</p><h2>{attendees.length} bookings</h2></div>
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
                <td><span className={`admin-badge${attendee.status === "refunded" ? " sold" : ""}`}>{attendee.status.replaceAll("_", " ")}</span></td>
              </tr>
            ))}
            {!attendees.length && <tr><td colSpan={5}>No paid ticket bookings yet.</td></tr>}
          </tbody>
        </table></div>
      </section>
    </main>
  );
}
