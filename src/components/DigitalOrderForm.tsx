'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

type IndiaPaymentMethod = 'razorpay';
type InternationalPaymentMethod = 'wise' | 'skydo' | 'payoneer';
type PaymentMethod = IndiaPaymentMethod | InternationalPaymentMethod;

interface PaymentOption {
  id: PaymentMethod;
  label: string;
  sub: string;
  icon: string;
}

const INDIA_PAYMENT_OPTIONS: PaymentOption[] = [
  { id: 'razorpay', label: 'Razorpay', sub: 'UPI, Cards, NetBanking', icon: '⚡' },
];

const INTERNATIONAL_PAYMENT_OPTIONS: PaymentOption[] = [
  { id: 'wise', label: 'Wise', sub: 'International Bank Transfer / Invoice', icon: '💚' },
  { id: 'skydo', label: 'Skydo', sub: 'Zero-FX Global Transfer / Invoice', icon: '🔷' },
  { id: 'payoneer', label: 'Payoneer', sub: 'Global Transfer / Invoice', icon: '🏦' },
];

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function DigitalOrderForm({
  productId,
  productTitle,
  priceInr,
  priceUsd = 0,
  initialCountry = 'IN',
  initialName = '',
  initialEmail = '',
}: {
  productId: string;
  productTitle: string;
  priceInr: number;
  priceUsd?: number;
  initialCountry?: string;
  initialName?: string;
  initialEmail?: string;
}) {
  const router = useRouter();
  const initialIsIndia = initialCountry.trim().toUpperCase() === 'IN';
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [region, setRegion] = useState<'IN' | 'INTL'>(initialIsIndia ? 'IN' : 'INTL');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initialIsIndia ? 'razorpay' : 'wise'
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualStep, setManualStep] = useState<{
    orderId: string;
    amountLabel: string;
    providerLabel: string;
    providerIcon: string;
    paymentEmail: string;
  } | null>(null);

  const isIndia = region === 'IN';
  const displayPrice = isIndia ? `₹${priceInr}` : `$${priceUsd || Math.max(1, Math.round(priceInr / 80))}`;
  const availableOptions = isIndia ? INDIA_PAYMENT_OPTIONS : INTERNATIONAL_PAYMENT_OPTIONS;

  function handleRegionChange(nextRegion: 'IN' | 'INTL') {
    setRegion(nextRegion);
    setError(null);
    setManualStep(null);
    if (nextRegion === 'IN') {
      setPaymentMethod('razorpay');
    } else if (paymentMethod === 'razorpay') {
      setPaymentMethod('wise');
    }
  }

  async function completeVerification(payload: {
    orderId: string;
    mode: 'free' | 'razorpay';
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  }) {
    const verifyRes = await fetch('/api/digital-products/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const verifyData = await verifyRes.json();
    if (!verifyData.success) {
      setError(verifyData.message || 'Payment verification failed.');
      return;
    }
    router.push(
      `/digital-products/thank-you?order=${encodeURIComponent(
        verifyData.data.orderId
      )}&token=${encodeURIComponent(verifyData.data.downloadToken)}`
    );
  }

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setManualStep(null);

    try {
      const res = await fetch('/api/digital-products/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          buyerName: name.trim(),
          buyerEmail: email.trim(),
          country: region,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.message || 'Could not start checkout.');
        return;
      }

      const info = data.data as {
        mode: 'free' | 'razorpay' | 'wise' | 'skydo' | 'payoneer';
        orderId: string;
        amountInr: number;
        amountUsd?: number;
        currency?: 'INR' | 'USD';
        amountPaise: number;
        keyId?: string;
        razorpayOrderId?: string;
        paymentEmail?: string;
        providerLabel?: string;
      };

      if (info.mode === 'free') {
        await completeVerification({ orderId: info.orderId, mode: 'free' });
        return;
      }

      if (info.mode === 'wise' || info.mode === 'skydo' || info.mode === 'payoneer') {
        const matched = INTERNATIONAL_PAYMENT_OPTIONS.find((opt) => opt.id === info.mode);
        setManualStep({
          orderId: info.orderId,
          amountLabel: info.amountUsd ? `$${info.amountUsd} USD` : `₹${info.amountInr}`,
          providerLabel: info.providerLabel || matched?.label || info.mode,
          providerIcon: matched?.icon || '🏦',
          paymentEmail: info.paymentEmail || 'quasim@naaztechsolutions.in',
        });
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError('Could not load Razorpay checkout. Please disable blockers and try again.');
        return;
      }

      const rzp = new window.Razorpay({
        key: info.keyId,
        amount: info.amountPaise,
        currency: 'INR',
        name: 'NaazTech Solutions',
        description: productTitle,
        order_id: info.razorpayOrderId,
        prefill: {
          name: name.trim(),
          email: email.trim(),
        },
        theme: { color: '#2563eb' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setBusy(true);
          try {
            await completeVerification({
              orderId: info.orderId,
              mode: 'razorpay',
              ...response,
            });
          } finally {
            setBusy(false);
          }
        },
      });
      rzp.open();
    } catch {
      setError('Network error while starting payment. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="contact-form-card"
      style={{ position: 'sticky', top: 'calc(var(--nav-height) + 24px)' }}
    >
      <div
        style={{
          fontSize: '0.78rem',
          fontWeight: 700,
          color: 'var(--color-accent)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 6,
        }}
      >
        Instant Digital Delivery
      </div>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 6 }}>
        {priceInr === 0 ? 'Get Free Download' : `Buy Now — ${displayPrice}`}
      </h2>
      <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 18 }}>
        Complete payment to unlock <strong>{productTitle}</strong> immediately and receive the
        download link in your email.
      </p>

      {error && (
        <div className="form-error" style={{ display: 'block', marginBottom: 14 }}>
          {error}
        </div>
      )}

      {manualStep ? (
        <div
          style={{
            padding: 18,
            borderRadius: 'var(--radius-md)',
            border: '1px solid #bfdbfe',
            background: '#eff6ff',
            color: '#1e3a8a',
            fontSize: '0.86rem',
            lineHeight: 1.6,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: 6 }}>
            {manualStep.providerIcon} {manualStep.providerLabel} Order Created
          </div>
          <p style={{ marginBottom: 10 }}>
            Order ID: <code>{manualStep.orderId}</code>
            <br />
            Amount: <strong>{manualStep.amountLabel}</strong>
            <br />
            {manualStep.providerLabel} Account: <strong>{manualStep.paymentEmail}</strong>
          </p>
          <p style={{ marginBottom: 12 }}>
            Confirmation email has been sent to <strong>{email}</strong>. Once your{' '}
            {manualStep.providerLabel} transfer is verified, your instant download link will be
            emailed automatically.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setManualStep(null)}
          >
            Choose Another Method
          </button>
        </div>
      ) : (
        <form onSubmit={handleCheckout}>
          <div className="form-group">
            <label className="form-label" htmlFor="dp-buyer-name">
              Full Name *
            </label>
            <input
              id="dp-buyer-name"
              className="form-input"
              required
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="dp-buyer-email">
              Email Address *
            </label>
            <input
              id="dp-buyer-email"
              type="email"
              className="form-input"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {priceInr > 0 && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="dp-buyer-region">
                  Your Location *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => handleRegionChange('IN')}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: isIndia
                        ? '2px solid var(--color-accent)'
                        : '1px solid var(--color-border)',
                      background: isIndia ? 'var(--color-accent-light)' : 'transparent',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      color: 'var(--color-text)',
                      cursor: 'pointer',
                    }}
                  >
                    🇮🇳 India
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRegionChange('INTL')}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: !isIndia
                        ? '2px solid var(--color-accent)'
                        : '1px solid var(--color-border)',
                      background: !isIndia ? 'var(--color-accent-light)' : 'transparent',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      color: 'var(--color-text)',
                      cursor: 'pointer',
                    }}
                  >
                    🌍 International
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ marginBottom: 8 }}>
                  {isIndia ? 'Payment Method (India)' : 'Select Payment Method (International)'}
                </label>
                <div style={{ display: 'grid', gap: 8 }}>
                  {availableOptions.map((opt) => {
                    const active = paymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        style={{
                          textAlign: 'left',
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: active
                            ? '2px solid var(--color-accent)'
                            : '1px solid var(--color-border)',
                          background: active ? 'var(--color-accent-light)' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.84rem',
                            color: 'var(--color-text)',
                          }}
                        >
                          {opt.icon} {opt.label}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                          {opt.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={busy}
          >
            {busy
              ? 'Connecting to Gateway...'
              : priceInr === 0
              ? 'Get Free Download →'
              : `Pay ${displayPrice} with ${
                  availableOptions.find((p) => p.id === paymentMethod)?.label || 'Razorpay'
                } →`}
          </button>
        </form>
      )}

      <div
        style={{
          marginTop: 16,
          paddingTop: 14,
          borderTop: '1px solid var(--color-border)',
          fontSize: '0.78rem',
          color: 'var(--color-text-muted)',
          display: 'grid',
          gap: 6,
        }}
      >
        <div>
          {isIndia
            ? '✓ Secure checkout via Razorpay (UPI, Cards, NetBanking)'
            : '✓ Secure international checkout via Wise, Skydo & Payoneer'}
        </div>
        <div>✓ Confirmation email sent instantly with download link</div>
        <div>
          ✓ No account needed — sign in anytime with this email to view{' '}
          <a href="/profile" style={{ color: 'var(--color-accent)', textDecoration: 'underline' }}>
            My Downloads
          </a>
        </div>
        <div>✓ Support: quasim@naaztechsolutions.in</div>
      </div>
    </div>
  );
}
