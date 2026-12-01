import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  Code2,
  Dumbbell,
  Flame,
  FolderKanban,
  Layers,
  Loader2,
  Lock,
} from 'lucide-react';
import { LevelUpLogo } from '@/components/brand/LevelUpLogo';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { fetchPublicProfileByUsername } from '@/services/systemService';
import { PublicProfileRecord } from '@/types/levelup';

export function PublicProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [record, setRecord] = useState<PublicProfileRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!username) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchPublicProfileByUsername(username).then((res) => {
      setRecord(res.data);
      setLoading(false);
    });
  }, [username]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-app)] text-[var(--text-primary)]">
        <Loader2 className="h-5 w-5 animate-spin text-[#34D399]" />
      </div>
    );
  }

  if (!record) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-app)] px-4 text-center text-[var(--text-primary)]">
        <Card className="max-w-md p-6">
          <Lock className="mx-auto h-6 w-6 text-[var(--text-muted)]" />
          <h1 className="mt-3 text-base font-semibold">
            Public Profile Unavailable
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            This user has not enabled public profile sharing or the handle does not exist.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium"
          >
            Go to LevelUp Bro
          </Link>
        </Card>
      </div>
    );
  }

  const snap = record.snapshot_stats || {};

  return (
    <div className="min-h-screen bg-[var(--bg-app)] px-4 py-10 text-[var(--text-primary)]">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <LevelUpLogo showTagline size="md" />
          <Badge tone="emerald">Public Progress Card</Badge>
        </div>

        {/* Identity Card (No email / private notes / reminders) */}
        <Card className="p-6">
          <div className="flex items-center gap-4">
            {record.avatar_url ? (
              <img
                src={record.avatar_url}
                alt={record.display_name}
                className="h-16 w-16 rounded-full border border-[var(--border-subtle)] object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-lg font-semibold text-[#34D399]">
                {(record.display_name || record.username).slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-lg font-semibold text-[var(--text-primary)]">
                {record.display_name || record.username}
              </h1>
              <p className="text-xs text-[var(--text-muted)]">@{record.username}</p>
              {record.bio && (
                <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                  {record.bio}
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Weekly & Monthly Shareable Cards */}
        {(snap.weekly || snap.monthly) && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {snap.weekly && (
              <Card className="p-5">
                <p className="text-[11px] font-medium text-[var(--text-muted)] uppercase">
                  Weekly Progress Card
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  {record.share_dsa && (
                    <div>
                      <span className="text-[var(--text-muted)]">DSA Solved</span>
                      <p className="text-base font-semibold">{snap.weekly.dsaSolved}</p>
                    </div>
                  )}
                  {record.share_fitness && (
                    <div>
                      <span className="text-[var(--text-muted)]">Workouts</span>
                      <p className="text-base font-semibold">{snap.weekly.workouts}</p>
                    </div>
                  )}
                  {record.share_skills && (
                    <div>
                      <span className="text-[var(--text-muted)]">Study Hours</span>
                      <p className="text-base font-semibold">
                        {snap.weekly.learningHours}h
                      </p>
                    </div>
                  )}
                  {record.share_projects && (
                    <div>
                      <span className="text-[var(--text-muted)]">Tasks Done</span>
                      <p className="text-base font-semibold">{snap.weekly.tasksDone}</p>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {snap.monthly && (
              <Card className="p-5">
                <p className="text-[11px] font-medium text-[var(--text-muted)] uppercase">
                  Monthly Progress Card
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  {record.share_dsa && (
                    <div>
                      <span className="text-[var(--text-muted)]">DSA Solved</span>
                      <p className="text-base font-semibold">{snap.monthly.dsaSolved}</p>
                    </div>
                  )}
                  {record.share_fitness && (
                    <div>
                      <span className="text-[var(--text-muted)]">Workouts</span>
                      <p className="text-base font-semibold">{snap.monthly.workouts}</p>
                    </div>
                  )}
                  {record.share_skills && (
                    <div>
                      <span className="text-[var(--text-muted)]">Total Hours</span>
                      <p className="text-base font-semibold">
                        {snap.monthly.learningHours}h
                      </p>
                    </div>
                  )}
                  {record.share_projects && (
                    <div>
                      <span className="text-[var(--text-muted)]">Shipped</span>
                      <p className="text-base font-semibold">
                        {snap.monthly.projectsCompleted}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>
        )}

        {/* Opted-in Pillar Highlights */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {record.share_streaks && snap.streaks && (
            <Card className="p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Flame className="h-4 w-4 text-[#FBBF24]" />
                <span>Consistency Streaks</span>
              </div>
              <p className="mt-2 text-lg font-semibold">
                {snap.streaks.globalCurrent}d current · {snap.streaks.globalLongest}d longest
              </p>
            </Card>
          )}

          {record.share_dsa && snap.dsa && (
            <Card className="p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Code2 className="h-4 w-4 text-[#60A5FA]" />
                <span>DSA Progress</span>
              </div>
              <p className="mt-2 text-lg font-semibold">
                {snap.dsa.totalSolved} solved · {snap.dsa.currentStreak}d streak
              </p>
            </Card>
          )}

          {record.share_fitness && snap.fitness && (
            <Card className="p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Dumbbell className="h-4 w-4 text-[#FB7185]" />
                <span>Fitness</span>
              </div>
              <p className="mt-2 text-lg font-semibold">
                {snap.fitness.workoutsThisMonth} workouts this month
              </p>
            </Card>
          )}

          {record.share_skills && snap.skills && (
            <Card className="p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Layers className="h-4 w-4 text-[#A78BFA]" />
                <span>Skills & Learning</span>
              </div>
              <p className="mt-2 text-lg font-semibold">
                {snap.skills.totalHours}h logged · {snap.skills.activeCount} active
              </p>
            </Card>
          )}

          {record.share_projects && snap.projects && (
            <Card className="p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <FolderKanban className="h-4 w-4 text-[#FBBF24]" />
                <span>Projects</span>
              </div>
              <p className="mt-2 text-lg font-semibold">
                {snap.projects.completedCount} completed · {snap.projects.activeCount} active
              </p>
            </Card>
          )}

          {record.share_achievements &&
            snap.achievements &&
            snap.achievements.length > 0 && (
              <Card className="p-4">
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <Award className="h-4 w-4 text-[#34D399]" />
                  <span>Milestones</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {snap.achievements.map((a) => (
                    <Badge key={a} tone="emerald">
                      {a}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}
        </div>
      </div>
    </div>
  );
}
