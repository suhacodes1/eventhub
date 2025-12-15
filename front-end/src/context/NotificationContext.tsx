import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSession } from "./SessionContext";

export type Notification = {
  id: number;
  accountId: number;
  type: string;
  title: string;
  body: string;
  eventId: number | null;
  read: boolean;
  createdTime?: string;
};

type NotificationContextValue = {
  notifications: Notification[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  markRead: (notificationId: number) => Promise<void>;
};

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined
);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { accountId, isLoggedIn } = useSession();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    if (!accountId) {
      setNotifications([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get<Notification[]>(`/api/notifications/accounts/${accountId}`);
      setNotifications(res.data);
    } catch (err: any) {
      setError("Failed to load notifications");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  const markRead = useCallback(async (notificationId: number) => {
    try {
      await axios.post(`/api/notifications/${notificationId}/read`);
      setNotifications(prev => prev.map(n => (n.id === notificationId ? { ...n, read: true } : n)));
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Failed to mark notification as read", err);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchNotifications();
    } else {
      setNotifications([]);
    }
  }, [isLoggedIn, fetchNotifications]);

  const value = useMemo<NotificationContextValue>(() => ({
    notifications,
    loading,
    error,
    refresh: fetchNotifications,
    markRead,
  }), [notifications, loading, error, fetchNotifications, markRead]);
  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotifications must be used within NotificationProvider");
  return context;
}
