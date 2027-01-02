import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service — NaazTech Solutions',
  description:
    'Read the Terms of Service governing your use of NaazTech Solutions websites, software engineering services, and downloadable digital products.',
  alternates: { canonical: '/terms-of-service' },
  robots: { index: true, follow: true },
};

const UPDATED_DATE = 'January 2, 2027';

export default function TermsOfServicePage() {
  return (
    <section
      className="section"
      style={{ paddingTop: 'calc(var(--nav-height) + 48px)', minHeight: '90vh' }}
    >
      <div className="container" style={{ maxWidth: 860 }}>
        <div style={{ marginBottom: 24 }}>
          <div className="section-eyebrow" style={{ marginBottom: 8 }}>
            Legal
          </div>
          <h1 className="display-md" style={{ marginBottom: 10 }}>
            Terms of Service
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
            Last updated: {UPDATED_DATE}
          </p>
        </div>

        <div
          className="contact-form-card"
          style={{
            display: 'grid',
            gap: 24,
            lineHeight: 1.75,
            color: 'var(--color-text-secondary)',
            fontSize: '0.96rem',
          }}
        >
          <p style={{ margin: 0 }}>
            Welcome to <strong>NaazTech Solutions</strong> (<code>https://naaztechsolutions.in</code>
            ). By accessing our website, creating an account, hiring our services, or purchasing
            digital products, you agree to be bound by these Terms of Service.
          </p>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              1. Services &amp; Digital Products
            </h2>
            <p style={{ margin: 0 }}>
              NaazTech Solutions provides custom software engineering services (AI &amp; RAG, Web
              &amp; Mobile, SaaS, Cloud &amp; DevOps, LMS, and E-Commerce) as well as downloadable
              digital products (eBooks, templates, decks, prompt packs, and starter kits). Specific
              deliverables, timelines, and pricing for custom services are governed by separate
              written proposals or agreements.
            </p>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              2. Accounts &amp; Google Sign-In
            </h2>
            <ul style={{ paddingLeft: 20, margin: 0, display: 'grid', gap: 6 }}>
              <li>You may purchase digital products as a guest or by signing in with email/password or Google OAuth.</li>
              <li>You are responsible for keeping your account credentials secure and providing accurate email information for order delivery.</li>
              <li>Signing in with the same email address used at checkout allows you to access your past orders under <strong>My Downloads</strong>.</li>
            </ul>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              3. Pricing &amp; Payments
            </h2>
            <ul style={{ paddingLeft: 20, margin: 0, display: 'grid', gap: 6 }}>
              <li><strong>India Customers:</strong> Payments are processed in INR (₹) via <strong>Razorpay</strong> (UPI, Cards, NetBanking).</li>
              <li><strong>International Customers:</strong> Payments are handled via <strong>Wise, Skydo, or Payoneer</strong>. Orders are unlocked once payment transfer is verified.</li>
              <li>Prices are subject to change without notice, but changes will not affect already-confirmed orders.</li>
            </ul>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              4. Digital Product License &amp; Restrictions
            </h2>
            <p style={{ marginBottom: 8 }}>
              Upon confirmed payment, NaazTech Solutions grants you a non-exclusive,
              non-transferable license to use the purchased digital product according to its listed
              license type. Unless explicitly stated otherwise, you may <strong>not</strong>:
            </p>
            <ul style={{ paddingLeft: 20, margin: 0, display: 'grid', gap: 6 }}>
              <li>Resell, redistribute, sublicense, or share downloaded files publicly.</li>
              <li>Claim authorship or copyright over original NaazTech Solutions assets.</li>
              <li>Bypass download limits or share private download tokens with third parties.</li>
            </ul>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              5. Refund Policy
            </h2>
            <p style={{ margin: 0 }}>
              Because digital products are delivered electronically and cannot be returned, all
              digital product sales are generally <strong>non-refundable</strong> once the download
              link has been accessed. If you experience a technical issue, duplicate charge, or
              accidental order before downloading, please email{' '}
              <a href="mailto:quasim@naaztechsolutions.in" style={{ color: 'var(--color-accent)' }}>
                quasim@naaztechsolutions.in
              </a>{' '}
              within 7 days so we can assist or issue a resolution.
            </p>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              6. Intellectual Property
            </h2>
            <p style={{ margin: 0 }}>
              All website content, branding, logos, articles, code snippets, and digital products
              are the intellectual property of NaazTech Solutions unless otherwise credited.
            </p>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              7. Limitation of Liability
            </h2>
            <p style={{ margin: 0 }}>
              Our website and digital products are provided &ldquo;as is&rdquo; without warranties
              of any kind beyond what is required by applicable law. To the maximum extent permitted
              by law, NaazTech Solutions is not liable for indirect, incidental, or consequential
              damages arising from the use of our website or digital assets.
            </p>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              8. Governing Law &amp; Changes
            </h2>
            <p style={{ margin: 0 }}>
              These Terms are governed by the laws of <strong>India</strong>. We may update these
              Terms from time to time; the updated date at the top of this page reflects the latest
              revision.
            </p>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              9. Contact Us
            </h2>
            <p style={{ margin: 0 }}>
              For questions about these Terms, reach out to:
              <br />
              <strong>NaazTech Solutions</strong>
              <br />
              Email:{' '}
              <a href="mailto:quasim@naaztechsolutions.in" style={{ color: 'var(--color-accent)' }}>
                quasim@naaztechsolutions.in
              </a>
              <br />
              Phone: +91 8439526972
            </p>
          </div>
        </div>

        <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/privacy-policy" className="btn btn-secondary btn-sm">
            Read Privacy Policy →
          </Link>
          <Link href="/" className="btn btn-secondary btn-sm">
            ← Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
