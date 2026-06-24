'use client';
import { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { api }  from '@/lib/api';

const FEATURES = [
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
    title: 'Never miss a hearing',
    desc: 'Smart reminders for every next date, automatically.',
  },
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
    title: 'All cases, one place',
    desc: 'Complete history, documents, and updates in a single view.',
  },
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    ),
    title: 'Instant case lookup',
    desc: 'Search across courts, clients, and case numbers in seconds.',
  },
];

export default function LoginPage() {
  const router    = useRouter();
  const [tab,     setTab]     = useState<'signin' | 'signup'>('signin');
  const [email,   setEmail]   = useState('');
  const [pass,    setPass]    = useState('');
  const [name,    setName]    = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  async function googleSignIn() {
    setError(''); setLoading(true);
    try {
      const cred  = await signInWithPopup(auth, new GoogleAuthProvider());
      const token = await cred.user.getIdToken();
      document.cookie = `firebase_token=${token}; path=/; max-age=3600; SameSite=Lax`;
      try { await api.syncUser(); } catch { /* ignore */ }
      router.replace('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed';
      setError(msg.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const cred = tab === 'signup'
        ? await createUserWithEmailAndPassword(auth, email, pass)
        : await signInWithEmailAndPassword(auth, email, pass);

      const token = await cred.user.getIdToken();
      document.cookie = `firebase_token=${token}; path=/; max-age=3600; SameSite=Lax`;

      try { await api.syncUser(tab === 'signup' ? name : undefined); } catch { /* ignore */ }

      router.replace('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      setError(msg.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">

      {/* ── Left panel — brand + value prop ── */}
      <div
        className="relative flex flex-col justify-between px-10 py-12 md:w-[46%] lg:w-[42%] overflow-hidden"
        style={{ background: 'var(--c-sidebar)' }}
      >
        {/* Subtle grid texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(var(--c-sidebar-line) 1px, transparent 1px), linear-gradient(90deg, var(--c-sidebar-line) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Glow orb */}
        <div
          className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #4070c4 0%, transparent 70%)' }}
        />

        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-2.5 mb-16">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(64,112,196,0.35)', border: '1px solid rgba(100,140,220,0.4)' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#93b4e8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <span className="font-brand font-semibold text-[17px]" style={{ color: 'var(--c-brand-text)' }}>
              tarikhDekho
            </span>
          </div>

          {/* Hero copy */}
          <h1
            className="font-brand font-semibold leading-tight mb-5"
            style={{ fontSize: '2rem', letterSpacing: '-0.03em', color: '#e8eef8' }}
          >
            Court case management,<br />
            <span style={{ color: '#93b4e8' }}>built for Indian lawyers.</span>
          </h1>
          <p className="text-[14.5px] leading-relaxed mb-12" style={{ color: 'var(--c-sidebar-muted)' }}>
            Stop juggling registers and sticky notes. tarikhDekho keeps every case,
            date, and document organised, so you can focus on winning.
          </p>

          {/* Feature list */}
          <ul className="space-y-5">
            {FEATURES.map(f => (
              <li key={f.title} className="flex items-start gap-4">
                <span
                  className="mt-0.5 shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(64,112,196,0.2)', color: '#93b4e8' }}
                >
                  {f.icon}
                </span>
                <div>
                  <p className="text-[13.5px] font-semibold mb-0.5" style={{ color: '#d0ddf0' }}>{f.title}</p>
                  <p className="text-[12.5px] leading-snug" style={{ color: 'var(--c-sidebar-muted)' }}>{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <p className="relative z-10 text-[11.5px] mt-12" style={{ color: '#42547a' }}>
          © 2026 tarikhDekho. Trusted by advocates across India.
        </p>
      </div>

      {/* ── Right panel — auth form ── */}
      <div className="flex flex-1 items-center justify-center px-6 py-12 bg-paper">
        <div className="w-full max-w-[380px] animate-fade-up">

          {/* Heading */}
          <div className="mb-8">
            <h2 className="font-brand font-semibold text-ink-900 mb-1.5" style={{ fontSize: '1.5rem', letterSpacing: '-0.03em' }}>
              {tab === 'signin' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-[13.5px] text-ink-500">
              {tab === 'signin'
                ? 'Sign in to your workspace to continue.'
                : 'Get started. It takes less than a minute.'}
            </p>
          </div>

          {/* Google OAuth */}
          <button
            type="button"
            onClick={googleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-2.5 rounded-xl border text-[13.5px] font-medium transition-all duration-150 hover:bg-ink-50 disabled:opacity-50 disabled:pointer-events-none mb-5"
            style={{ borderColor: 'var(--c-ink-200)', color: 'var(--c-ink-800)', background: '#ffffff' }}
          >
            <svg width="18" height="18" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              <path fill="none" d="M0 0h48v48H0z"/>
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px" style={{ background: 'var(--c-ink-100)' }} />
            <span className="text-[11.5px] font-medium" style={{ color: 'var(--c-ink-300)' }}>or continue with email</span>
            <div className="flex-1 h-px" style={{ background: 'var(--c-ink-100)' }} />
          </div>

          {/* Tab switcher */}
          <div
            className="flex p-1 rounded-xl mb-7"
            style={{ background: 'var(--c-ink-50)', border: '1px solid var(--c-ink-100)' }}
          >
            {(['signin', 'signup'] as const).map(t => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(''); }}
                className="flex-1 py-2 rounded-[10px] text-[13px] font-medium transition-all duration-150"
                style={
                  tab === t
                    ? { background: '#ffffff', color: 'var(--c-ink-900)', boxShadow: '0 1px 4px rgba(3,23,66,0.10)' }
                    : { color: 'var(--c-ink-400)' }
                }
              >
                {t === 'signin' ? 'Sign in' : 'Sign up'}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={submit} className="space-y-3.5">
            {tab === 'signup' && (
              <div>
                <label className="block text-[12px] font-medium text-ink-600 mb-1.5">Full name</label>
                <input
                  className="input"
                  placeholder="Adv. Priya Sharma"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-[12px] font-medium text-ink-600 mb-1.5">Email address</label>
              <input
                className="input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[12px] font-medium text-ink-600">Password</label>
                {tab === 'signin' && (
                  <span className="text-[11.5px] text-ink-400 cursor-pointer hover:text-ink-700 transition-colors">
                    Forgot password?
                  </span>
                )}
              </div>
              <input
                className="input"
                type="password"
                placeholder={tab === 'signup' ? 'Min. 8 characters' : '••••••••'}
                value={pass}
                onChange={e => setPass(e.target.value)}
                required
              />
            </div>

            {error && (
              <div
                className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl text-[12.5px]"
                style={{ background: 'rgba(201,126,126,0.08)', border: '1px solid rgba(201,126,126,0.25)', color: '#b05c5c' }}
              >
                <svg className="shrink-0 mt-px" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-1"
              style={{ paddingTop: '0.75rem', paddingBottom: '0.75rem', fontSize: '14px' }}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Please wait…
                </span>
              ) : tab === 'signin' ? 'Sign in to workspace' : 'Create account'}
            </button>
          </form>

          {/* Footer nudge */}
          <p className="text-center text-[12px] text-ink-400 mt-6">
            {tab === 'signin' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => { setTab(tab === 'signin' ? 'signup' : 'signin'); setError(''); }}
              className="text-ink-700 font-medium hover:text-ink-900 transition-colors"
            >
              {tab === 'signin' ? 'Sign up free' : 'Sign in'}
            </button>
          </p>

          <p className="text-center text-[11px] text-ink-300 mt-8">
            By continuing, you agree to our{' '}
            <span className="text-ink-400 hover:text-ink-600 cursor-pointer transition-colors">Terms</span>
            {' '}and{' '}
            <span className="text-ink-400 hover:text-ink-600 cursor-pointer transition-colors">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
