import { useEffect } from 'react';
import { CheckCircle, AlertTriangle, XCircle, X } from 'lucide-react';
import { useNotification, NotificationType } from '../contexts/NotificationContext';

/** Auto-dismiss delay in ms — set to 0 to disable */
const AUTO_DISMISS_MS: number = 5000;

const VARIANTS: Record<
  NotificationType,
  {
    icon: React.ElementType;
    containerClass: string;
    iconClass: string;
    titleClass: string;
    descClass: string;
    barClass: string;
  }
> = {
  success: {
    icon: CheckCircle,
    containerClass:
      'bg-emerald-50 border border-emerald-200 shadow-emerald-100',
    iconClass: 'text-emerald-500',
    titleClass: 'text-emerald-900',
    descClass: 'text-emerald-700',
    barClass: 'bg-emerald-500',
  },
  error: {
    icon: XCircle,
    containerClass: 'bg-red-50 border border-red-200 shadow-red-100',
    iconClass: 'text-red-500',
    titleClass: 'text-red-900',
    descClass: 'text-red-700',
    barClass: 'bg-red-500',
  },
  update: {
    icon: AlertTriangle,
    containerClass:
      'bg-amber-50 border border-amber-200 shadow-amber-100',
    iconClass: 'text-amber-500',
    titleClass: 'text-amber-900',
    descClass: 'text-amber-700',
    barClass: 'bg-amber-500',
  },
};

export default function Notification() {
  const { notification, hideNotification } = useNotification();
  const { visible, type, title, description } = notification;

  // Auto-dismiss
  useEffect(() => {
    if (!visible || AUTO_DISMISS_MS === 0) return;
    const timer = setTimeout(hideNotification, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [visible, title, description, hideNotification]);

  const variant = VARIANTS[type];
  const Icon = variant.icon;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className={`
        fixed bottom-6 right-6 z-[9999] w-full max-w-sm
        transform transition-all duration-300 ease-in-out
        ${visible ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-4 opacity-0 pointer-events-none'}
      `}
    >
      <div
        className={`
          relative rounded-2xl shadow-xl overflow-hidden
          ${variant.containerClass}
        `}
      >
        {/* Progress bar */}
        {visible && AUTO_DISMISS_MS > 0 && (
          <div
            className={`absolute top-0 left-0 h-0.5 ${variant.barClass} animate-shrink`}
            style={{ animationDuration: `${AUTO_DISMISS_MS}ms` }}
          />
        )}

        <div className="flex items-start gap-3 p-4">
          {/* Icon */}
          <div className={`mt-0.5 shrink-0 ${variant.iconClass}`}>
            <Icon className="w-5 h-5" />
          </div>

          {/* Text */}
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-semibold leading-tight ${variant.titleClass}`}>
              {title}
            </p>
            {description && (
              <p className={`mt-1 text-sm leading-snug ${variant.descClass}`}>
                {description}
              </p>
            )}
          </div>

          {/* Close button */}
          <button
            onClick={hideNotification}
            className="shrink-0 p-1 rounded-lg opacity-60 hover:opacity-100 transition-opacity"
            aria-label="Cerrar notificación"
          >
            <X className="w-4 h-4 text-current" />
          </button>
        </div>
      </div>
    </div>
  );
}
