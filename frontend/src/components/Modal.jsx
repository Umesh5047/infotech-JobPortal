import {useEffect} from 'react';
import {X} from 'lucide-react';

export default function Modal({isOpen, title, onClose, children, footer, wide = false}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="jp-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`jp-modal-dialog${wide ? ' wide' : ''}`}>
        <div className="jp-modal-header">
          <h2 style={{fontSize: '18px', fontWeight: 700, margin: 0}}>{title}</h2>
          <button
            type="button"
            className="jp-icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={17} />
          </button>
        </div>
        <div className="jp-modal-body">{children}</div>
        {footer && <div className="jp-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
