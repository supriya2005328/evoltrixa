import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  Bell,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Info,
  CheckCheck,
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/notifications');
      setNotifications(res.notifications || []);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.post('/notifications/mark-all-read');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading notifications..." />;
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">Notifications & Alerts</h1>
            {unreadCount > 0 && (
              <Badge variant="primary" size="sm">{unreadCount} Unread</Badge>
            )}
          </div>
          <p className="text-xs text-stone-500 mt-1">
            System updates, approaching milestone deadlines, and placement readiness alerts.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllAsRead} icon={<CheckCheck className="w-3.5 h-3.5" />}>
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <Card className="p-10 text-center text-stone-500">
          <Bell className="w-8 h-8 text-stone-300 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-stone-800">No New Notifications</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1">
            You're all caught up! Important deadlines or milestone reminders will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n._id}
              className={`p-4 flex items-start justify-between gap-4 transition-all ${
                !n.read ? 'border-indigo-200 bg-indigo-50/20 shadow-xs' : 'bg-white opacity-80'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-full bg-stone-100 text-stone-600 mt-0.5">
                  {n.type === 'deadline' ? (
                    <Clock className="w-4 h-4 text-amber-600" />
                  ) : n.type === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                  ) : n.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Info className="w-4 h-4 text-indigo-600" />
                  )}
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold text-stone-900">{n.title}</h3>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600" />
                    )}
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">{n.message}</p>
                  <span className="text-[10px] text-stone-400 block pt-1">
                    {new Date(n.createdAt).toLocaleDateString()} at{' '}
                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {!n.read && (
                <button
                  type="button"
                  onClick={() => handleMarkAsRead(n._id)}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold whitespace-nowrap p-1"
                >
                  Mark read
                </button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
