import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const STYLES = {
  error: {
    container: 'border-rose-200 bg-rose-50 text-rose-800',
    Icon: AlertCircle,
  },
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    Icon: CheckCircle2,
  },
  info: {
    container: 'border-sky-200 bg-sky-50 text-sky-800',
    Icon: Info,
  },
};

export default function Alert({ type = 'info', message, onClose }) {
  if (!message) return null;
  const { container, Icon } = STYLES[type] || STYLES.info;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${container}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="flex-1 font-medium">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded p-0.5 opacity-70 transition hover:opacity-100"
          aria-label="Dismiss message"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
