import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, KeyRound, ShieldCheck } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

interface NeonUserSummary {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
}

interface AuthStatusResponse {
  neonAuthConfigured: boolean;
  databaseConfigured: boolean;
  adminEmail: string;
  bootstrapSecretConfigured: boolean;
  adminBootstrapped: boolean;
  provider: string;
  status: string;
  detail: string;
  authenticated: boolean;
  pendingBootstrap: boolean;
  neonUser: NeonUserSummary | null;
}

export const SignInPage: React.FC = () => {
  const { settings, adminUser, setAdminUser } = useZunify();
  const navigate = useNavigate();

  const [status, setStatus] = useState<AuthStatusResponse | null>(null);
  const [email, setEmail] = useState('zunifytechllc@gmail.com');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('Zunify Super Admin');
  const [bootstrapSecret, setBootstrapSecret] = useState('');
  const [pendingNeonUser, setPendingNeonUser] = useState<NeonUserSummary | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useDocumentMeta({
    title: 'Admin Sign In — About Zunify',
    description: 'Authorized Neon Auth administrator sign-in for About Zunify.',
    canonicalPath: '/sign-in',
  });

  useEffect(() => {
    if (adminUser) {
      navigate('/admin', { replace: true });
      return;
    }
    fetch('/api/auth/status', { credentials: 'include' })
      .then((r) => r.json())
      .then((d: AuthStatusResponse) => {
        setStatus(d);
        if (d.adminEmail) setEmail(d.adminEmail);
        if (d.pendingBootstrap && d.neonUser) {
          setPendingNeonUser(d.neonUser);
        }
      })
      .catch(() => {});
  }, [adminUser, navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/sign-in', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
      } else if (data.requiresBootstrap && data.neonUser) {
        setPendingNeonUser(data.neonUser);
        setPassword('');
      } else if (data.authenticated && data.user) {
        setAdminUser(data.user);
        navigate('/admin', { replace: true });
      }
    } catch {
      setError('Network error while connecting to Neon Auth.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleActivateSuperAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/bootstrap', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bootstrapSecret,
          displayName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to activate Super Admin role.');
      } else if (data.user) {
        setAdminUser(data.user);
        navigate('/admin', { replace: true });
      }
    } catch {
      setError('Network error during Super Admin activation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBootstrapSession = async () => {
    await fetch('/api/auth/sign-out', { method: 'POST', credentials: 'include' }).catch(() => {});
    setPendingNeonUser(null);
    setBootstrapSecret('');
    setError(null);
  };

  const authReady = Boolean(status?.neonAuthConfigured && status?.databaseConfigured);

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-[#DADCE0] bg-white p-8 sm:p-10">
        <div className="flex items-center gap-3 mb-6">
          <img
            src={settings.logoUrl}
            alt="Zunify logo"
            className="w-8 h-8 object-contain"
            referrerPolicy="no-referrer"
          />
          <div>
            <p className="font-display text-lg font-semibold text-[#202124]">About Zunify Admin</p>
            <p className="text-xs text-[#5F6368]">
              {authReady
                ? 'Secured by Official Neon Auth'
                : 'Restricted Administrator Portal · Neon Auth Required'}
            </p>
          </div>
        </div>

        {status && !authReady && (
          <div className="mb-5 p-4 rounded-2xl bg-[#FEF7E0] border border-[#FBBC04]/40 text-[#7B5200] text-xs leading-relaxed flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Neon Auth Configuration Required</p>
              <p className="mt-1">{status.detail}</p>
            </div>
          </div>
        )}

        {pendingNeonUser ? (
          <form onSubmit={handleActivateSuperAdmin} className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#E8F0FE] text-[#1557B0] text-xs leading-relaxed flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Activate Super Admin Role</p>
                <p className="mt-1">
                  Signed in via Neon Auth as <strong>{pendingNeonUser.email}</strong>. Provide your
                  server <code>ADMIN_BOOTSTRAP_SECRET</code> to bind the Super Admin role and
                  permanently lock bootstrap.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="boot-name" className="block text-xs font-medium text-[#202124] mb-1">
                Display Name
              </label>
              <input
                id="boot-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#DADCE0] rounded-xl"
              />
            </div>

            <div>
              <label htmlFor="boot-secret" className="block text-xs font-medium text-[#202124] mb-1">
                Protected Bootstrap Secret (ADMIN_BOOTSTRAP_SECRET)
              </label>
              <input
                id="boot-secret"
                type="password"
                required
                value={bootstrapSecret}
                onChange={(e) => setBootstrapSecret(e.target.value)}
                placeholder="Enter ADMIN_BOOTSTRAP_SECRET"
                className="w-full px-3.5 py-2.5 text-sm border border-[#DADCE0] rounded-xl"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-[#D93025] bg-[#FCE8E6] px-3.5 py-2.5 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] disabled:opacity-60"
            >
              {submitting ? 'Activating Super Admin...' : 'Activate & Lock Super Admin'}
            </button>

            <button
              type="button"
              onClick={handleCancelBootstrapSession}
              className="w-full py-2 text-xs text-[#5F6368] hover:text-[#202124]"
            >
              Sign out and switch account
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label htmlFor="signin-email" className="block text-xs font-medium text-[#202124] mb-1">
                Authorized Administrator Email
              </label>
              <input
                id="signin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#DADCE0] rounded-xl"
              />
            </div>

            <div>
              <label htmlFor="signin-password" className="block text-xs font-medium text-[#202124] mb-1">
                Neon Auth Password
              </label>
              <input
                id="signin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#DADCE0] rounded-xl"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-[#D93025] bg-[#FCE8E6] px-3.5 py-2.5 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !authReady}
              className="w-full py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] disabled:opacity-60"
            >
              {submitting ? 'Authenticating via Neon Auth...' : 'Sign in with Neon Auth'}
            </button>

            <p className="text-[11px] text-[#5F6368] leading-relaxed">
              Public administrator registration is disabled. Access requires an authorized Neon Auth
              identity mapped to an active About Zunify RBAC role.
            </p>

            <div className="pt-2 flex items-center justify-between text-xs text-[#5F6368]">
              <Link to="/forgot-password" className="text-[#1A73E8] hover:underline">
                Forgot password?
              </Link>
              <Link to="/" className="hover:text-[#202124]">
                Return to website
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('zunifytechllc@gmail.com');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useDocumentMeta({
    title: 'Password Reset — About Zunify Admin',
    description: 'Administrator password recovery through official Neon Auth.',
    canonicalPath: '/forgot-password',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setFeedback({
        ok: res.ok,
        text: data.message || data.error || 'Request processed.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-[#DADCE0] bg-white p-8 sm:p-10">
        <div className="w-10 h-10 rounded-2xl bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center mb-4">
          <KeyRound className="w-5 h-5" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-[#202124]">
          Administrator password reset
        </h1>
        <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">
          Enter your authorized administrator email to initiate password recovery through official
          Neon Auth.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reset-email" className="block text-xs font-medium text-[#202124] mb-1">
              Administrator Email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#DADCE0] rounded-xl"
            />
          </div>

          {feedback && (
            <p
              role="status"
              className={`text-xs px-3.5 py-2.5 rounded-xl leading-relaxed ${
                feedback.ok ? 'bg-[#E6F4EA] text-[#137333]' : 'bg-[#FEF7E0] text-[#7B5200]'
              }`}
            >
              {feedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Request Neon Auth reset'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link to="/sign-in" className="text-xs font-medium text-[#1A73E8] hover:underline">
            &larr; Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
};
