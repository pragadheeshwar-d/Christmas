import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { RegistrationReceipt } from './RegistrationReceipt';
import { RegisteredTeamData } from './SideRegistrationCard';

export function ReceiptModal({
  team,
  onClose,
}: {
  team: RegisteredTeamData | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (team && !dialog.open) {
      dialog.showModal();
    } else if (!team && dialog.open) {
      dialog.close();
    }
  }, [team]);

  if (!team) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Official Team Registration Receipt"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-full max-w-2xl bg-transparent p-2 sm:p-4 backdrop:bg-slate-900/60"
    >
      <div className="relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close receipt"
          className="no-print absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white border border-sky-200 text-slate-600 hover:text-slate-900 hover:bg-sky-50 flex items-center justify-center shadow-md cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <RegistrationReceipt
          teamCode={team.teamCode}
          teamName={team.name}
          teamLead={team.teamLead}
          member1={team.member1}
          member2={team.member2}
          registeredAt={team.registeredAt}
          onClose={onClose}
        />
      </div>
    </dialog>
  );
}
