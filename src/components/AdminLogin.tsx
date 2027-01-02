'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { signIn, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export function AdminLogin({
  currentUserEmail,
  currentUserRole,
}: {
  currentUserEmail?: string | null;
  currentUserRole?: string | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!res || res.error) {
        setError('Invalid admin email or password.');
        return;
      }

      router.refresh();
    } catch {
      setError('Unable to sign in right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const isNonAdminSignedIn = Boolean(currentUserEmail && currentUserRole !== 'ADMIN');

  return (
    <div className="admin-login-shell">
      <div className="admin-login-card">
        <div style={{ marginBottom: 18 }}>
          <img
            src="/brand/logo-header-dark.svg"
            alt="NaazTech Solutions"
            width={168}
            height={38}
            style={{ height: 34, width: 'auto', display: 'block' }}
          />
        </div>

        <div className="admin-login-badge">Restricted Portal</div>
        <h1 className="admin-login-title">Admin Sign In</h1>
        <p className="admin-login-sub">
          Sign in with your NaazTech administrator account to access the control panel.
        </p>

        {isNonAdminSignedIn && (
          <div className="admin-login-warn">
            You are currently signed in as <strong>{currentUserEmail}</strong> (role:{' '}
            <strong>{currentUserRole}</strong>). Administrator privileges are required.
            <div style={{ marginTop: 10 }}>
              <button
                type="button"
                className="admin-btn admin-btn-secondary admin-btn-sm"
                onClick={() => signOut({ callbackUrl: '/admin' })}
              >
                Sign out &amp; switch account
              </button>
            </div>
          </div>
        )}

        {error && <div className="admin-login-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="admin-login-field">
            <label htmlFor="admin-email" className="admin-login-label">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              className="admin-login-input"
              required
              autoComplete="email"
              placeholder="quasim@naaztechsolutions.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="admin-password" className="admin-login-label">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              className="admin-login-input"
              required
              autoComplete="current-password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="admin-login-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In to Admin Panel'}
          </button>
        </form>

        <div className="admin-login-footer">
          <span>NaazTech Console v2.0</span>
          <Link href="/">← Back to website</Link>
        </div>
      </div>
    </div>
  );
}
