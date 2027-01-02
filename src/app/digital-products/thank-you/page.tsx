import type { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Payment Successful — NaazTech Solutions',
  robots: { index: false, follow: false },
};

export default async function DigitalProductThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; token?: string }>;
}) {
  const params = await searchParams;
  const orderId = params.order?.trim();
  const token = params.token?.trim();

  const order =
    orderId && token
      ? await prisma.digitalOrder
          .findFirst({
            where: { id: orderId, downloadToken: token },
            include: { product: true },
          })
          .catch(() => null)
      : null;

  const isPaid = Boolean(
    order && (order.status === 'paid' || order.status === 'fulfilled' || order.amountInr === 0)
  );

  return (
    <section
      className="section"
      style={{ paddingTop: 'calc(var(--nav-height) + 56px)', minHeight: '90vh' }}
    >
      <div className="container" style={{ maxWidth: 680 }}>
        {!order ? (
          <div className="contact-form-card" style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>❓</div>
            <h1 className="display-sm" style={{ marginBottom: 8 }}>
              Order Not Found
            </h1>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 20 }}>
              We couldn&apos;t locate this order receipt. If you completed a payment, check your
              email or contact quasim@naaztechsolutions.in.
            </p>
            <Link href="/digital-products" className="btn btn-primary">
              Back to Digital Products
            </Link>
          </div>
        ) : !isPaid ? (
          <div className="contact-form-card" style={{ textAlign: 'center', padding: '42px 32px' }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '999px',
                background: '#fef3c7',
                color: '#b45309',
                fontSize: '2rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              ⏳
            </div>
            <div className="section-eyebrow" style={{ color: '#b45309', marginBottom: 6 }}>
              Payment Pending
            </div>
            <h1 className="display-md" style={{ marginBottom: 10 }}>
              Waiting for Confirmation
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1rem', marginBottom: 24 }}>
              Your order <code>{order.id}</code> for <strong>{order.product.title}</strong> is
              currently awaiting payment verification. Once confirmed, your download link will be
              unlocked here and emailed to <strong>{order.buyerEmail}</strong>.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Link href="/digital-products" className="btn btn-primary">
                Back to Digital Products
              </Link>
              <Link href="/profile" className="btn btn-secondary">
                Check My Orders
              </Link>
            </div>
          </div>
        ) : (
          <div className="contact-form-card" style={{ textAlign: 'center', padding: '42px 32px' }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '999px',
                background: '#dcfce7',
                color: '#15803d',
                fontSize: '2rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              ✓
            </div>

            <div className="section-eyebrow" style={{ color: '#15803d', marginBottom: 6 }}>
              Payment Successful
            </div>
            <h1 className="display-md" style={{ marginBottom: 10 }}>
              Thank You, {order.buyerName}!
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1rem', marginBottom: 24 }}>
              Your order for <strong>{order.product.title}</strong> is confirmed.
            </p>

            <div
              style={{
                textAlign: 'left',
                padding: 18,
                borderRadius: 'var(--radius-md)',
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                color: '#1e3a8a',
                fontSize: '0.9rem',
                marginBottom: 24,
                lineHeight: 1.6,
              }}
            >
              <strong>📧 Email sent with your download link!</strong>
              <br />
              We&apos;ve sent a confirmation receipt and personal download link to{' '}
              <strong>{order.buyerEmail}</strong>. Please check your inbox (and spam/promotions
              folder just in case).
            </div>

            <div
              style={{
                textAlign: 'left',
                padding: 18,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-bg-alt)',
                marginBottom: 24,
                display: 'grid',
                gap: 8,
                fontSize: '0.88rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Order ID</span>
                <code>{order.id}</code>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Product</span>
                <strong>{order.product.title}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Format</span>
                <span>{order.product.format}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Amount Paid</span>
                <strong>
                  {order.amountInr === 0 && order.amountUsd === 0
                    ? 'Free'
                    : order.currency === 'USD' && order.amountUsd > 0
                    ? `$${order.amountUsd} USD`
                    : `₹${order.amountInr}`}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Downloads Used</span>
                <span>
                  {order.downloadsUsed} / {order.downloadLimit}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <a
                href={`/api/digital-products/download/${order.downloadToken}`}
                className="btn btn-primary btn-lg"
              >
                Download Now ↓
              </a>
              <Link href="/profile" className="btn btn-secondary btn-lg">
                My Downloads
              </Link>
              <Link href="/digital-products" className="btn btn-secondary btn-lg">
                Browse More
              </Link>
            </div>

            <p
              style={{
                marginTop: 20,
                fontSize: '0.82rem',
                color: 'var(--color-text-muted)',
              }}
            >
              Bought as a guest? Sign in anytime using <strong>{order.buyerEmail}</strong> to view
              your full download history in{' '}
              <Link href="/profile" style={{ color: 'var(--color-accent)' }}>
                My Downloads
              </Link>
              .
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
