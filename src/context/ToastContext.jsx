import { createContext, useContext, useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { makeStyles, tokens } from '@fluentui/react-components';
import Toast from '../components/common/Toast';
import { getMotionDuration } from '../theme/motion';

const useStyles = makeStyles({
  container: {
    position: 'fixed',
    bottom: tokens.spacingVerticalXL,
    right: tokens.spacingHorizontalXL,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    zIndex: 600,
    pointerEvents: 'none',
  },
});

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const styles = useStyles();
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }

    const exitDuration = getMotionDuration(220);
    if (exitDuration === 0) {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
      return;
    }

    setToasts((prev) =>
      prev.map((toast) => (toast.id === id ? { ...toast, isClosing: true } : toast))
    );

    const removeTimer = setTimeout(() => {
      timersRef.current.delete(id);
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, exitDuration);

    timersRef.current.set(id, removeTimer);
  }, []);

  const addToast = useCallback((message, type = 'success', options = {}) => {
    const id = Date.now().toString() + Math.random().toString();
    const duration = options.duration || (options.action ? 6000 : 3000);

    setToasts((prev) => [...prev, { id, message, type, action: options.action, isClosing: false }]);

    const autoTimer = setTimeout(() => {
      dismissToast(id);
    }, duration);
    timersRef.current.set(id, autoTimer);
  }, [dismissToast]);

  const contextValue = useMemo(() => ({ addToast }), [addToast]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className={styles.container} aria-live="polite">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            action={toast.action}
            isClosing={toast.isClosing}
            onClose={() => dismissToast(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
