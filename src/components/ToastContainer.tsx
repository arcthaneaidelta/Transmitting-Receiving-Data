import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useSimulation } from '../simulation/SimulationContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useSimulation();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center gap-2.5 bg-white border border-[#E3E7E0] rounded-lg px-3.5 py-2.5 shadow-sm text-xs text-[#222B29]"
        >
          {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#438568] shrink-0" />}
          {t.type === 'error' && <AlertCircle className="w-4 h-4 text-[#B65F59] shrink-0" />}
          {t.type === 'info' && <Info className="w-4 h-4 text-[#365D50] shrink-0" />}
          <span className="flex-1 leading-snug">{t.message}</span>
          <button
            onClick={() => dismissToast(t.id)}
            className="text-[#929A94] hover:text-[#222B29] p-0.5 rounded"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
