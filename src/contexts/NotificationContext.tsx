import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export type NotificationType = 'error' | 'update' | 'success';

interface NotificationState {
  visible: boolean;
  type: NotificationType;
  title: string;
  description: string;
}

interface NotificationContextType {
  notification: NotificationState;
  showNotification: (type: NotificationType, title: string, description: string) => void;
  hideNotification: () => void;
}

const INITIAL_STATE: NotificationState = {
  visible: false,
  type: 'success',
  title: '',
  description: '',
};

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notification, setNotification] = useState<NotificationState>(INITIAL_STATE);

  const showNotification = useCallback(
    (type: NotificationType, title: string, description: string) => {
      setNotification({ visible: true, type, title, description });
    },
    [],
  );

  const hideNotification = useCallback(() => {
    setNotification((prev) => ({ ...prev, visible: false }));
  }, []);

  return (
    <NotificationContext.Provider value={{ notification, showNotification, hideNotification }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}
