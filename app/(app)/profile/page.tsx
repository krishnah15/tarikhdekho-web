'use client';
import { useRouter } from 'next/navigation';
import { signOut }   from 'firebase/auth';
import { useQuery }  from '@tanstack/react-query';
import { toast }     from 'sonner';
import { LogOut, User } from 'lucide-react';
import { auth }      from '@/lib/firebase';
import { api }       from '@/lib/api';
import { SectionHeader } from '@/components/shared/SectionHeader';

export default function ProfilePage() {
  const router = useRouter();
  const { data, isLoading } = useQuery({ queryKey: ['me'], queryFn: api.getMe });
  const user = data?.user;

  async function handleSignOut() {
    try {
      document.cookie = 'firebase_token=; path=/; max-age=0; SameSite=Lax';
      await signOut(auth);
      router.replace('/login');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Sign out failed';
      toast.error(msg);
    }
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <SectionHeader title="Profile" />

      <div className="card px-6 py-6 max-w-lg">
        {/* Avatar placeholder */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-full flex items-center justify-center"
               style={{ background: 'var(--c-sidebar)', color: 'var(--c-sidebar-text)' }}>
            <User className="w-6 h-6" />
          </div>
          <div>
            {isLoading ? (
              <div className="h-4 w-32 bg-ink-100 rounded animate-pulse" />
            ) : (
              <>
                <p className="font-display font-semibold text-[16px] text-ink-900">{user?.name ?? 'User'}</p>
                <p className="text-[13px] text-ink-500">{user?.email ?? '—'}</p>
              </>
            )}
          </div>
        </div>

        {/* Plan badge */}
        {user && (
          <div className="flex items-center gap-3 py-3 border-t border-ink-100">
            <span className="meta-label">PLAN</span>
            <span className={`text-[12px] font-semibold px-2 py-0.5 rounded-full ${
              user.plan === 'pro'
                ? 'bg-accent-100 text-accent-700'
                : 'bg-ink-100 text-ink-600'
            }`}>
              {user.plan === 'pro' ? 'Pro' : 'Free'}
            </span>
          </div>
        )}

        {/* Sign out */}
        <div className="pt-4 mt-2 border-t border-ink-100">
          <button onClick={handleSignOut} className="btn-outline gap-2 text-ink-700">
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
