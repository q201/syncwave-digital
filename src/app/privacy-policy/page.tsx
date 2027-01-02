import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — NaazTech Solutions',
  description:
    'Learn how NaazTech Solutions collects, uses, stores, and protects your personal information when you use our website, Google Sign-In, services, and digital products.',
  alternates: { canonical: '/privacy-policy' },
  robots: { index: true, follow: true },
};

const UPDATED_DATE = 'January 2, 2027';

export default function PrivacyPolicyPage() {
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
            Privacy Policy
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
            At <strong>NaazTech Solutions</strong> (<code>https://naaztechsolutions.in</code>), we
            respect your privacy and are committed to protecting the personal information you share
            with us. This Privacy Policy explains what information we collect, how we use it, and
            your choices regarding your data.
          </p>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              1. Information We Collect
            </h2>
            <ul style={{ paddingLeft: 20, margin: 0, display: 'grid', gap: 6 }}>
              <li>
                <strong>Account &amp; Authentication Data:</strong> When you create an account or
                sign in using <strong>Google OAuth</strong> or email/password, we receive your name,
                email address, and optional profile photo from Google (or the details you enter). We
                do not receive or store your Google password.
              </li>
              <li>
                <strong>Order &amp; Billing Data:</strong> When you purchase a digital product or
                submit a project quote/inquiry, we collect your name, email address, order ID,
                selected region (India or International), and payment status. Payment card, UPI, and
                bank details are processed directly by our payment partners (Razorpay, Wise, Skydo,
                or Payoneer) and are <strong>never</strong> stored on our servers.
              </li>
              <li>
                <strong>Contact &amp; Inquiry Data:</strong> Messages you send via our contact form
                or quote calculator, including project requirements and optional phone number.
              </li>
              <li>
                <strong>Technical &amp; Analytics Data:</strong> Standard browser, device, and
                page-view analytics (such as Google Analytics) and IP-based country detection used
                solely to show appropriate payment options.
              </li>
            </ul>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              2. How We Use Your Information
            </h2>
            <ul style={{ paddingLeft: 20, margin: 0, display: 'grid', gap: 6 }}>
              <li>To authenticate your account and show your purchase/download history in <strong>My Downloads</strong>.</li>
              <li>To process digital product orders, verify payments, and send order confirmations and download links.</li>
              <li>To respond to service inquiries, custom quotes, and customer support requests.</li>
              <li>To improve website performance, security, fraud prevention, and user experience.</li>
              <li>To comply with applicable legal, tax, and accounting obligations.</li>
            </ul>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              3. Third-Party Services &amp; Data Sharing
            </h2>
            <p style={{ marginBottom: 8 }}>
              We do <strong>not</strong> sell or rent your personal data. We share data only with
              trusted service providers required to operate our platform:
            </p>
            <ul style={{ paddingLeft: 20, margin: 0, display: 'grid', gap: 6 }}>
              <li><strong>Google OAuth:</strong> For secure sign-in when you choose &ldquo;Continue with Google.&rdquo;</li>
              <li><strong>Razorpay:</strong> For domestic Indian payments (UPI, cards, NetBanking).</li>
              <li><strong>Wise, Skydo &amp; Payoneer:</strong> For international transfers and invoicing.</li>
              <li><strong>Email Delivery (Resend):</strong> For transactional order receipts and download links.</li>
              <li><strong>Hosting &amp; Database Providers:</strong> For secure cloud infrastructure and PostgreSQL storage.</li>
            </ul>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              4. Cookies &amp; Session Storage
            </h2>
            <p style={{ margin: 0 }}>
              We use essential session cookies (via NextAuth) to keep you signed in securely and
              analytics cookies (where enabled) to understand site traffic. You can disable cookies
              in your browser settings, though signing in requires essential session cookies.
            </p>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              5. Data Retention &amp; Security
            </h2>
            <p style={{ margin: 0 }}>
              We use HTTPS encryption, hashed passwords, HMAC-SHA256 payment signature verification,
              and role-based access controls to safeguard your data. We retain account and order
              records only as long as necessary to provide services, maintain your download access,
              or comply with legal/tax requirements.
            </p>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              6. Your Rights &amp; Data Deletion
            </h2>
            <p style={{ margin: 0 }}>
              You may request access to, correction of, or deletion of your personal data and
              account at any time by emailing{' '}
              <a href="mailto:quasim@naaztechsolutions.in" style={{ color: 'var(--color-accent)' }}>
                quasim@naaztechsolutions.in
              </a>
              . We will respond within a reasonable timeframe (typically within 7 business days).
            </p>
          </div>

          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>
              7. Contact Us
            </h2>
            <p style={{ margin: 0 }}>
              If you have any questions about this Privacy Policy, contact us at:
              <br />
              <strong>NaazTech Solutions</strong>
              <br />
              Email:{' '}
              <a href="mailto:quasim@naaztechsolutions.in" style={{ color: 'var(--color-accent)' }}>
                quasim@naaztechsolutions.in
              </a>
              <br />
              Phone: +91 8439526972
              <br />
              Website: <Link href="/" style={{ color: 'var(--color-accent)' }}>https://naaztechsolutions.in</Link>
            </p>
          </div>
        </div>

        <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/terms-of-service" className="btn btn-secondary btn-sm">
            Read Terms of Service →
          </Link>
          <Link href="/" className="btn btn-secondary btn-sm">
            ← Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
