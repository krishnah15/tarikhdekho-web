'use client';
import { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { api }  from '@/lib/api';

export default function LoginPage() {
  const router    = useRouter();
  const [tab,     setTab]     = useState<'signin' | 'signup'>('signin');
  const [email,   setEmail]   = useState('');
  const [pass,    setPass]    = useState('');
  const [name,    setName]    = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (tab === 'signup') {
        await createUserWithEmailAndPassword(auth, email, pass);
        await api.syncUser(name);
      } else {
        await signInWithEmailAndPassword(auth, email, pass);
        await api.syncUser();
      }
      router.replace('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      setError(msg.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-4">
      <div className="card px-8 py-10 w-full max-w-sm">
        {/* Brand */}
        <div className="text-center mb-8">
          <span className="font-brand font-semibold text-[22px] text-ink-900">tarikhDekho</span>
          <p className="text-[13px] text-ink-500 mt-1">Court case management, simplified.</p>
        </div>

        {/* Tabs */}
        <div className="flex mb-6 border-b border-ink-100">
          {(['signin', 'signup'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 pb-2.5 text-[13px] font-medium transition-colors
                ${tab === t
                  ? 'text-ink-900 border-b-2 border-accent-500 -mb-px'
                  : 'text-ink-400 hover:text-ink-600'
                }`}
            >
              {t === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3">
          {tab === 'signup' && (
            <input
              className="input"
              placeholder="Full name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}
          <input
            className="input"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={pass}
            onChange={e => setPass(e.target.value)}
            required
          />
          {error && (
            <p className="text-[12.5px] mt-1" style={{ color: 'var(--c-dot-disposed)' }}>{error}</p>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading ? 'Please wait…' : tab === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  );
}
