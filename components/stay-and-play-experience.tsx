import { RestoreConnectBookingButton } from "@/components/restore-connect-booking-button";
import { SiteShell } from "@/components/site-shell";
import { restoreConnectEvent, restoreConnectPrice } from "@/lib/restore-connect";

const reasons = [
  { title: "A slower pace", text: "Step out of the rush and give yourself permission to pause." },
  { title: "Time for you", text: "A welcoming evening centred on your wellbeing, with space to reset in a way that feels right for you." },
  { title: "Real connection", text: "Share the little and big things with people who understand the season you are in." },
];

export function StayAndPlayExperience({ checkoutCancelled }: { checkoutCancelled: boolean }) {
  return (
    <SiteShell label="Evenings">
      <main className="evening-page">
        <section className="evening-hero">
          <div className="site-wrap">
            <p className="site-cap">Flow Mama evenings</p>
            <h1>Restore <em>&amp; Connect</em></h1>
            <p className="evening-lede">A gentle evening to slow down, feel like yourself again, and connect with other mums. 70 minutes of yin yoga by candlelight, then 20 minutes to chat and chill with other local mums.</p>
            <ul className="evening-includes" aria-label="Included in the ticket price">
              <li>Warming snacks</li>
              <li>Unlimited herbal teas</li>
              <li>A glass of red wine</li>
            </ul>
            <a className="site-button" href="#register">See details and book</a>
          </div>
        </section>

        <section className="site-wrap evening-intro" aria-labelledby="evening-heading">
          <div>
            <p className="site-cap">A welcoming space for mums</p>
            <h2 id="evening-heading">An evening to come back <em>to yourself.</em></h2>
          </div>
          <div>
            <p>Motherhood can fill every moment. Restore &amp; Connect evenings are an invitation to pause, put yourself back on the list, and spend some time in good company.</p>
            <p>Enjoy a calm, supportive space with gentle movements to unwind, plus time at the end to talk, laugh, and meet other mums.</p>
          </div>
        </section>

        <section className="evening-reasons">
          <div className="site-wrap">
            <h2>Make space for what you need</h2>
            <div className="evening-reason-grid">
              {reasons.map((reason) => <div key={reason.title}><h3>{reason.title}</h3><p>{reason.text}</p></div>)}
            </div>
          </div>
        </section>

        <section className="site-wrap evening-register" id="register">
          <div>
            <p className="site-cap">You are welcome here</p>
            <h2>The first evening is <em>14 January.</em></h2>
            <dl className="evening-facts">
              <div><dt>When</dt><dd>Thursday 14 January<small>7.30&ndash;9pm (90 minutes)</small></dd></div>
              <div><dt>Where</dt><dd>Northfields Community Centre<small>W13 9SS</small></dd></div>
              <div><dt>Price</dt><dd>{restoreConnectPrice}<small>Includes snacks, herbal teas and a glass of red wine</small></dd></div>
              <div><dt>Places</dt><dd>Up to {restoreConnectEvent.capacity}</dd></div>
            </dl>
          </div>
          <div className="evening-booking-card">
            {checkoutCancelled && <p role="status">You left Stripe Checkout. You can try booking again below.</p>}
            <RestoreConnectBookingButton />
            <p>Pay securely with Stripe.</p>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
