import React, { useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onClose, duration = 5000 }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-brand-success" />,
    error: <XCircle className="w-5 h-5 text-brand-danger" />,
    warning: <AlertCircle className="w-5 h-5 text-brand-warning" />,
    info: <AlertCircle className="w-5 h-5 text-brand-accent" />,
  };

  const bgColors = {
    success: 'bg-brand-success/10 border-brand-success/20',
    error: 'bg-brand-danger/10 border-brand-danger/20',
    warning: 'bg-brand-warning/10 border-brand-warning/20',
    info: 'bg-brand-accent/10 border-brand-accent/20',
  };

  return (
    <div
      className={`flex items-center space-x-3 p-4 rounded-lg border shadow-lg bg-white ${bgColors[type]} animate-slide-in`}
    >
      {icons[type]}
      <span className="flex-1 text-sm font-medium text-slate-800">{message}</span>
      <button
        onClick={onClose}
        className="text-slate-400 hover:text-slate-600 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: Array<{ id: string; message: string; type: ToastType }>;
  onRemove: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onRemove }) => {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => onRemove(toast.id)}
        />
      ))}
    </div>
  );
};
