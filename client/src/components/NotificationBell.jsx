import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function NotificationBell({ newNotification }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get('/notifications').then((res) => setNotifications(res.data)).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (newNotification) {
      setNotifications((prev) => [newNotification, ...prev]);
    }
  }, [newNotification]);

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (error) {
      console.error(error);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (error) {
      console.error(error);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex h-9 items-center gap-2 rounded-[8px] border border-[#D6DDD8] bg-white px-3 text-[13px] font-semibold text-[#14201B] transition hover:bg-[#F1F3F0]"
      >
        <svg className="h-4 w-4 text-[#56635D]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="rounded-full bg-[#D9EAE3] px-2 py-0.5 text-[11px] font-semibold text-[#0F5B4A]">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-[8px] border border-[#D6DDD8] bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-[#D6DDD8] px-4 py-2.5">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#56635D]">
              Notifications
            </span>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs font-semibold text-[#0F5B4A] hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-[#D6DDD8]">
            {notifications.length === 0 ? (
              <p className="p-4 text-sm text-[#56635D]">No notifications yet.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id || n.id}
                  onClick={() => !n.isRead && markAsRead(n._id)}
                  className={`cursor-pointer p-3.5 text-sm transition hover:bg-[#F1F3F0] ${
                    n.isRead ? 'text-[#56635D]' : 'bg-[#D9EAE3]/40 font-medium text-[#14201B]'
                  }`}
                >
                  <p>{n.message}</p>
                  <span className="mt-1 block text-[11px] text-[#56635D]">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
