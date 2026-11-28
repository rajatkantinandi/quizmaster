import React, { useEffect } from 'react';
import { Alert as ShadcnAlert, AlertTitle } from '@/components/ui/alert';
import { useStore } from '../../useStore';

function Alert() {
  const { showAlert, alert } = useStore();
  const { message, type = 'info' } = alert || {};

  useEffect(() => {
    if (alert && alert.autoClose !== false) {
      const timer = setTimeout(() => {
        showAlert(null);
        alert.callback?.();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [alert, showAlert]);

  function getAlertClass() {
    switch (type) {
      case 'success':
        return 'border-transparent bg-success text-on-solid';
      case 'error':
        return 'border-transparent bg-destructive text-destructive-foreground';
      case 'warning':
        return 'border-transparent bg-warning text-warning-foreground';
      default:
        return 'border-transparent bg-primary text-primary-foreground';
    }
  }

  if (!message) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-[500] mx-auto w-full max-w-xl px-3 py-2.5">
      <ShadcnAlert className={`shadow-lg ${getAlertClass()}`}>
        <AlertTitle className="pr-8 font-bold">{message}</AlertTitle>
        <button
          aria-label="Close alert"
          className="absolute right-3 top-3 text-2xl leading-none text-current opacity-90 transition-opacity hover:opacity-100"
          onClick={() => showAlert(null)}
          type="button">
          ×
        </button>
      </ShadcnAlert>
    </div>
  );
}

export default Alert;
