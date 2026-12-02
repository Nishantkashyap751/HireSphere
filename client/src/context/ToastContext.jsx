import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [lastNotification, setLastNotification] = useState(null);

  const addToast = useCallback((message, notificationObj = null) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message }]);
    if (notificationObj) setLastNotification(notificationObj);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, lastNotification }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
