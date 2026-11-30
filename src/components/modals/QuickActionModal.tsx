import { Modal } from '@/components/ui/Modal';
import { DsaProblemModal } from '@/components/dsa/DsaProblemModal';
import { WorkoutModeOverlay } from '@/components/fitness/WorkoutModeOverlay';
import { ProjectModal } from '@/components/projects/ProjectModal';
import { LearningSessionModal } from '@/components/skills/LearningSessionModal';
import { ReminderModal } from '@/components/reminders/ReminderModal';
import { useFitness } from '@/context/FitnessContext';
import { useNavigate } from 'react-router-dom';

export type QuickActionType =
  | 'dsa'
  | 'workout'
  | 'project'
  | 'learning'
  | 'reminder'
  | null;

interface QuickActionModalProps {
  actionType: QuickActionType;
  onClose: () => void;
}

export function QuickActionModal({ actionType, onClose }: QuickActionModalProps) {
  const { analytics } = useFitness();
  const navigate = useNavigate();

  if (!actionType) return null;

  if (actionType === 'dsa') {
    return <DsaProblemModal open={true} onClose={onClose} />;
  }

  if (actionType === 'project') {
    return <ProjectModal open={true} onClose={onClose} />;
  }

  if (actionType === 'learning') {
    return <LearningSessionModal open={true} onClose={onClose} />;
  }

  if (actionType === 'reminder') {
    return <ReminderModal open={true} onClose={onClose} />;
  }

  if (analytics.todaysWorkoutDay) {
    return (
      <WorkoutModeOverlay
        open={true}
        onClose={onClose}
        workoutDay={analytics.todaysWorkoutDay}
        exercises={analytics.todaysExercises}
      />
    );
  }

  return (
    <Modal
      open={true}
      onClose={onClose}
      title="Log Workout Session"
      subtitle="Open your Fitness workspace to configure your weekly split or start a workout."
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/fitness');
            }}
            className="rounded-lg bg-[#FB7185] px-3.5 py-1.5 text-xs font-semibold text-[#0B0D10]"
          >
            Open Fitness Workspace
          </button>
        </>
      }
    >
      <p className="text-xs text-[var(--text-secondary)]">
        Sign in with Supabase configured to load your personalized weekly split and launch focused Workout Mode.
      </p>
    </Modal>
  );
}
