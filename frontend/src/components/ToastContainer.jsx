import {CheckCircle2, AlertCircle, Info, X} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';

export default function ToastContainer() {
  const {toasts, dismissToast} = useApp();

  if (!toasts.length) return null;

  return (
    <div className="jp-toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;
        const iconColor =
          toast.type === 'success'
            ? 'var(--jp-success)'
            : toast.type === 'error'
              ? 'var(--jp-danger)'
              : 'var(--jp-primary)';

        return (
          <div key={toast.id} className={`jp-toast jp-toast-${toast.type}`}>
            <div className="jp-toast-content">
              <Icon size={17} color={iconColor} style={{flexShrink: 0, marginTop: '2px'}} />
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--jp-text-muted)',
                padding: '2px',
                cursor: 'pointer',
              }}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
