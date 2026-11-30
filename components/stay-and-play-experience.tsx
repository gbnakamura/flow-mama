import { ArrowLeft } from "lucide-react";
import { RestoreConnectInterestForm } from "@/components/restore-connect-interest-form";

export function StayAndPlayExperience() {
  return (
    <main className="booking-shell personal-training-booking stay-and-play-booking restore-connect-page">
      <header className="booking-header">
        <a className="back-link" href="/"><ArrowLeft aria-hidden="true" size={17} />Back to Flow Mama</a>
        <img src="/images/logo.svg" alt="Flow Mama" className="booking-logo" />
        <span className="secure-note">A little space for you</span>
      </header>

      <div className="booking-intro personal-training-intro">
        <p className="booking-eyebrow">Flow Mama evenings</p>
        <h1>Restore <em>&amp; Connect</em></h1>
        <p className="booking-lede">A gentle evening to slow down, feel like yourself again, and connect with other mums. 70 minutes of yin yoga by candle light, followed by 45 minutes of connection with other local mums.</p>
        <p className="booking-lede">Ticket price includes warming snacks, unlimited herbal teas and 1x glass of red wine.</p>
      </div>

      <div className="booking-layout restore-connect-layout">
        <section aria-labelledby="evening-heading">
          <div className="section-heading-row"><div><p className="step-label">A welcoming space for mums</p><h2 id="evening-heading">An evening to come back to yourself</h2></div></div>
          <div className="charity-copy restore-connect-copy">
            <p>Motherhood can fill every moment. Restore &amp; Connect evenings are an invitation to pause, put yourself back on the list, and spend some time in good company.</p>
            <p>Enjoy a calm, supportive space with gentle movements to unwind, plus time at the end to talk, laugh, and meet other mums.</p>
            <h3>Make space for what you need</h3>
            <div className="charity-feature"><h4>A slower pace</h4><p>Step out of the rush and give yourself permission to pause.</p></div>
            <div className="charity-feature"><h4>Time for you</h4><p>A welcoming evening centred on your wellbeing, with space to reset in a way that feels right for you.</p></div>
            <div className="charity-feature"><h4>Real connection</h4><p>Share the little and big things with people who understand the season you are in.</p></div>
          </div>
        </section>

        <aside className="booking-summary restore-connect-summary" aria-label="About Restore and Connect evenings">
          <p className="summary-kicker">You are welcome here</p>
          <div className="restore-connect-mark"><span>Restore &amp; Connect</span></div>
          <ul className="selected-list">
            <li className="restore-connect-event-date"><span>Amber will be hosting the first restore and connect evening in January, see below for more details.</span></li>
            <li className="restore-connect-coming-soon"><span>Date and time information coming soon</span></li>
            <li><span>Location:</span><small>Northfields Community Centre</small></li>
            <li><span>Price:</span><small>£20</small></li>
          </ul>
          <RestoreConnectInterestForm />
          <p className="confirmation-note">There will be up to 14 places. Registering your interest does not reserve a place or require payment.</p>
        </aside>
      </div>
    </main>
  );
}
