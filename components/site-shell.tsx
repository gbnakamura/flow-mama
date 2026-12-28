import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

type SiteShellProps = {
  /** Short page name shown on the right of the header. */
  label: string;
  children: ReactNode;
};

/** Shared header and footer for customer pages, matching the homepage. */
export function SiteShell({ label, children }: SiteShellProps) {
  return (
    <div className="site-page">
      <header className="site-header">
        <div className="site-wrap site-header-row">
          <a className="back-link" href="/" aria-label="Back to Flow Mama"><ArrowLeft aria-hidden="true" size={16} strokeWidth={2.4} /><span>Back to Flow Mama</span></a>
          <a className="site-logo" href="/" aria-label="Flow Mama home"><img src="/brand/flowmama-horizontal-coral.svg" alt="Flow Mama" width={1795} height={309} /></a>
          <span className="site-cap site-header-label">{label}</span>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="site-wrap">
          <div className="site-footer-grid">
            <div>
              <img className="site-footer-logo" src="/brand/flowmama-horizontal-cream-light.svg" alt="Flow Mama Northfields" width={1795} height={309} />
              <p className="site-footer-line">Mother &amp; baby fitness classes in Northfields, West London.</p>
              <a className="site-footer-social" href="https://www.instagram.com/flowmamanorthfields/" aria-label="Flow Mama on Instagram" rel="me noopener" target="_blank">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.4" /><circle cx="12" cy="12" r="4.1" /><circle cx="17.5" cy="6.5" r="1.15" fill="currentColor" stroke="none" /></svg>
              </a>
            </div>
            <nav aria-label="Explore">
              <p className="site-footer-head">Explore</p>
              <a href="/#about">About</a>
              <a href="/#classes">Classes</a>
              <a href="/#amber">Meet Amber</a>
              <a href="/#words">Reviews</a>
              <a href="/#faq">FAQs</a>
            </nav>
            <nav aria-label="Book">
              <p className="site-footer-head">Book</p>
              <a href="/#pricing">Pricing</a>
              <a href="/book">Book a class</a>
              <a href="/personal-training">Personal training</a>
              <a href="/restore-and-connect">Restore &amp; Connect</a>
              <a href="/gift-vouchers">Gift vouchers</a>
            </nav>
            <div>
              <p className="site-footer-head">Find us</p>
              <span>Northfields Community Centre<br />W13 9SS</span>
              <a href="mailto:amber@flowmamanorthfields.com">amber@flowmamanorthfields.com</a>
            </div>
          </div>
          <div className="site-footer-bar">
            <span>© {new Date().getFullYear()} Flow Mama. Made with care in West London.</span>
            <a href="/terms">Terms &amp; Conditions</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
