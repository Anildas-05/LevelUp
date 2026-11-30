import { Modal } from '@/components/ui/Modal';
import { LearningSessionSection } from '@/components/skills/LearningSessionSection';

interface LearningSessionModalProps {
  open: boolean;
  onClose: () => void;
}

export function LearningSessionModal({
  open,
  onClose,
}: LearningSessionModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Start Learning Session"
      subtitle="Run the focus timer or log study duration to your Skills roadmap."
      maxWidthClass="max-w-xl"
    >
      <LearningSessionSection compact onSuccess={onClose} />
    </Modal>
  );
}
