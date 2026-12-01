import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Save,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SAMPLE_USER } from '@/data/sampleData';
import { LEVELUP_BRAND, LevelUpLogo } from '@/components/brand/LevelUpLogo';
import { useAuth } from '@/context/AuthContext';
import { useDsa } from '@/context/DsaContext';
import { useFitness } from '@/context/FitnessContext';
import { useCareer } from '@/context/CareerContext';
import { useSkills } from '@/context/SkillsContext';
import { useCalendarReminders } from '@/context/CalendarRemindersContext';
import { useToast } from '@/context/ToastContext';

export function ProfilePage() {
  const { isConfigured, user, profile, role, updateProfile, uploadAvatar } =
    useAuth();
  const { analytics: dsaAnalytics } = useDsa();
  const { analytics: fitnessAnalytics } = useFitness();
  const { analytics: careerAnalytics } = useCareer();
  const { analytics: skillsAnalytics } = useSkills();
  const { publicProfile, streakCalendar, savePublicProfile } =
    useCalendarReminders();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(SAMPLE_USER.name);
  const [username, setUsername] = useState('aarav_dev');
  const [bio, setBio] = useState('');
  const [timezone, setTimezone] = useState(SAMPLE_USER.timezone);

  // Selective public sharing controls (private by default)
  const [sharingEnabled, setSharingEnabled] = useState(false);
  const [shareDsa, setShareDsa] = useState(true);
  const [shareStreaks, setShareStreaks] = useState(true);
  const [shareFitness, setShareFitness] = useState(false);
  const [shareSkills, setShareSkills] = useState(true);
  const [shareProjects, setShareProjects] = useState(true);
  const [shareAchievements, setShareAchievements] = useState(true);

  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name || '');
    setUsername(profile.username || '');
    setBio(profile.bio || '');
    setTimezone(profile.timezone || 'UTC');
  }, [profile]);

  useEffect(() => {
    if (!publicProfile) return;
    setSharingEnabled(publicProfile.is_enabled);
    setShareDsa(publicProfile.share_dsa);
    setShareStreaks(publicProfile.share_streaks);
    setShareFitness(publicProfile.share_fitness);
    setShareSkills(publicProfile.share_skills);
    setShareProjects(publicProfile.share_projects);
    setShareAchievements(publicProfile.share_achievements);
  }, [publicProfile]);

  const displayEmail = profile?.email || user?.email || SAMPLE_USER.email;
  const createdDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Member';
  const initials =
    (fullName || displayEmail)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase() || 'LU';

  const publicUrl =
    sharingEnabled && username.trim()
      ? `${window.location.origin}/u/${username.trim()}`
      : null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfigured || !user) {
      toast({
        title: 'Supabase not connected',
        description: 'Sign in with Supabase configured to persist profile edits.',
        variant: 'warning',
      });
      return;
    }

    setSaving(true);
    const [profRes, pubRes] = await Promise.all([
      updateProfile({
        full_name: fullName.trim(),
        username: username.trim() || undefined,
        bio: bio.trim(),
        timezone: timezone.trim() || 'UTC',
        privacy_preferences: {
          public_profile: sharingEnabled,
          show_streaks: shareStreaks,
          show_projects: shareProjects,
        },
      }),
      savePublicProfile({
        username: username.trim() || `user_${user.id.slice(0, 8)}`,
        display_name: fullName.trim() || 'LevelUp Bro Member',
        bio: bio.trim(),
        avatar_url: profile?.avatar_url ?? null,
        is_enabled: sharingEnabled,
        share_dsa: shareDsa,
        share_streaks: shareStreaks,
        share_fitness: shareFitness,
        share_skills: shareSkills,
        share_projects: shareProjects,
        share_achievements: shareAchievements,
      }),
    ]);
    setSaving(false);

    if (profRes.error || pubRes.error) {
      toast({
        title: 'Could not save profile',
        description: profRes.error || pubRes.error || undefined,
        variant: 'warning',
      });
      return;
    }

    toast({ title: 'Profile & sharing settings saved', variant: 'success' });
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    const { error } = await uploadAvatar(file);
    setUploadingAvatar(false);

    if (error) {
      toast({ title: 'Upload failed', description: error, variant: 'warning' });
      return;
    }
    toast({ title: 'Avatar updated', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile & Progress Sharing"
        description="Manage your LevelUp Bro identity, privacy preferences, and shareable weekly/monthly progress cards."
        badge={role === 'admin' ? 'Owner / Admin' : `Level ${SAMPLE_USER.level}`}
        badgeTone="emerald"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-center">
            <div className="relative">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={fullName}
                  className="h-16 w-16 rounded-full border border-[var(--border-subtle)] object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-lg font-semibold text-[var(--accent-emerald)]">
                  {initials}
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingAvatar || !isConfigured || !user}
                onClick={() => fileInputRef.current?.click()}
                className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow disabled:opacity-50"
                title="Upload avatar"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  {fullName || 'LevelUp Bro Member'}
                </h2>
                {username && (
                  <span className="text-xs text-[var(--text-muted)]">@{username}</span>
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" />
                  {displayEmail} (Private — never shared)
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {timezone}
                </span>
                <span>Joined {createdDate}</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Full name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Public Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Time zone (IANA, e.g. Asia/Kolkata, UTC)
                </label>
                <input
                  type="text"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Bio
                </label>
                <input
                  type="text"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Building systems, staying consistent"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            {/* Selective Public Sharing Controls */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Public Profile & Selective Sharing
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Private by default. Email, private notes, and reminders are never exposed.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={sharingEnabled}
                  onChange={(e) => setSharingEnabled(e.target.checked)}
                  className="accent-[#34D399]"
                />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)] sm:grid-cols-3">
                {[
                  { label: 'DSA Progress', val: shareDsa, set: setShareDsa },
                  { label: 'Streaks', val: shareStreaks, set: setShareStreaks },
                  { label: 'Fitness', val: shareFitness, set: setShareFitness },
                  { label: 'Skills', val: shareSkills, set: setShareSkills },
                  { label: 'Projects', val: shareProjects, set: setShareProjects },
                  { label: 'Achievements', val: shareAchievements, set: setShareAchievements },
                ].map((opt) => (
                  <label key={opt.label} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={opt.val}
                      onChange={(e) => opt.set(e.target.checked)}
                      className="accent-[#34D399]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              {publicUrl && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#34D399]/30 bg-[#34D399]/10 px-3 py-2 text-xs">
                  <span className="truncate font-mono text-[11px] text-[var(--text-primary)]">
                    {publicUrl}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(publicUrl);
                        toast({ title: 'Public link copied', variant: 'success' });
                      }}
                      className="inline-flex items-center gap-1 font-medium text-[#34D399]"
                    >
                      <Copy className="h-3 w-3" />
                      Copy
                    </button>
                    <Link
                      to={`/u/${username.trim()}`}
                      className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)]"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Open
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-emerald)] px-4 py-2 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Save & Sync Public Card</span>
              </button>
            </div>
          </form>
        </Card>

        {/* Shareable Weekly & Monthly Progress Cards */}
        <div className="space-y-4">
          <Card elevated className="flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between">
                <LevelUpLogo size="sm" />
                <Badge tone={sharingEnabled ? 'emerald' : 'neutral'}>
                  <Globe className="h-3 w-3" />
                  {sharingEnabled ? 'Public Enabled' : 'Private'}
                </Badge>
              </div>
              <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                {fullName || 'LevelUp Member'}
              </p>
              {bio && <p className="mt-1 text-xs text-[var(--text-secondary)]">{bio}</p>}
            </div>

            <div className="mt-4 space-y-2 text-xs">
              {shareStreaks && (
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Consistency Streak</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {streakCalendar.currentStreak} days
                  </span>
                </div>
              )}
              {shareDsa && (
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">DSA Problems</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {dsaAnalytics.total} solved ({dsaAnalytics.currentStreak}d streak)
                  </span>
                </div>
              )}
              {shareFitness && (
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Workouts (Month)</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {fitnessAnalytics.workoutsThisMonth} sessions
                  </span>
                </div>
              )}
              {shareSkills && (
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Learning Hours</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {skillsAnalytics.totalLearningHours}h total
                  </span>
                </div>
              )}
              {shareProjects && (
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Active Projects</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {careerAnalytics.activeProjectsCount}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-4 flex items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
              Powered by {LEVELUP_BRAND.name}
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <Share2 className="h-3.5 w-3.5 text-[#34D399]" />
              <span>Shareable Weekly & Monthly Snapshot</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                <p className="text-[10px] text-[var(--text-muted)] uppercase">This Week</p>
                <p className="mt-1 font-semibold text-[var(--text-primary)]">
                  {dsaAnalytics.solvedThisWeek} DSA · {skillsAnalytics.weeklyLearningHours}h
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                <p className="text-[10px] text-[var(--text-muted)] uppercase">This Month</p>
                <p className="mt-1 font-semibold text-[var(--text-primary)]">
                  {dsaAnalytics.solvedThisMonth} DSA · {fitnessAnalytics.workoutsThisMonth} workouts
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
