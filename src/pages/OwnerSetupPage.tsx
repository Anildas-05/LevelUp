import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { invokeOwnerBootstrap } from '@/services/adminService';

export function OwnerSetupPage() {
  const { user, isAdmin, refreshAccountData } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [secret, setSecret] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const { ok, error } = await invokeOwnerBootstrap(secret);
    setSubmitting(false);

    if (!ok || error) {
      setErrorMsg(error || 'Verification failed.');
      return;
    }

    await refreshAccountData();
    toast({
      title: 'Owner role verified and assigned',
      variant: 'success',
    });
    navigate('/admin', { replace: true });
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 py-4">
      <PageHeader
        title="Initial Owner Verification"
        description="Protected deployment bootstrap to claim the LevelUp Bro owner role when no admin exists yet."
        badge="Server-Verified"
        badgeTone="emerald"
      />

      {isAdmin ? (
        <Card className="space-y-4 p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#34D399]">
            <ShieldCheck className="h-4 w-4" />
            <span>You already hold the Owner/Admin role.</span>
          </div>
          <Link
            to="/admin"
            className="inline-block rounded-lg bg-[#34D399] px-4 py-2 text-xs font-semibold text-[#0B0D10]"
          >
            Open Admin Console
          </Link>
        </Card>
      ) : (
        <Card className="p-6">
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Signed in as <strong className="text-[var(--text-primary)]">{user?.email}</strong>.
            The <code className="font-mono">bootstrap-owner</code> Edge Function only grants admin if zero admins exist and your verified email matches the server secret{' '}
            <code className="font-mono">LEVELUP_OWNER_EMAIL</code>.
          </p>

          {errorMsg && (
            <div className="mt-4 rounded-lg border border-[#FB7185]/30 bg-[#FB7185]/10 p-3 text-xs text-[#FB7185]">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleClaim} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Bootstrap Secret (if configured on server)
              </label>
              <input
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="Optional server-side LEVELUP_BOOTSTRAP_SECRET"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Dashboard
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-4 py-2 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Verify & Claim Owner Role
              </button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
