import { Bell, Calendar, Clock, X } from 'lucide-react';
import { Subject } from './SubjectCard';

interface Notification {
  id: string;
  type: 'urgent' | 'upcoming' | 'today';
  title: string;
  message: string;
  subject: Subject;
  daysUntil: number;
}

interface NotificationPanelProps {
  notifications: Notification[];
  onClear: (id: string) => void;
  onClearAll: () => void;
}

export default function NotificationPanel({ notifications, onClear, onClearAll }: NotificationPanelProps) {
  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'urgent':
        return <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />;
      case 'today':
        return <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />;
      case 'upcoming':
        return <div className="w-2 h-2 bg-blue-500 rounded-full" />;
      default:
        return null;
    }
  };

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'urgent':
        return 'border-red-200 bg-red-50 text-red-800';
      case 'today':
        return 'border-amber-200 bg-amber-50 text-amber-800';
      case 'upcoming':
        return 'border-blue-200 bg-blue-50 text-blue-800';
      default:
        return 'border-slate-200 bg-slate-50 text-slate-800';
    }
  };

  const formatDaysText = (days: number) => {
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `${days} days`;
  };

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-40 max-w-sm w-full">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        <div className="p-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell size={18} />
              <h3 className="font-bold text-sm">Exam Notifications</h3>
              <span className="bg-white/20 px-2 py-1 rounded-full text-xs font-semibold">
                {notifications.length}
              </span>
            </div>
            <button
              onClick={onClearAll}
              className="text-white/80 hover:text-white text-xs font-medium transition-colors"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 border-b border-slate-100 last:border-b-0 ${getNotificationColor(
                notification.type
              )}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  {getNotificationIcon(notification.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-sm truncate">
                        {notification.title}
                      </h4>
                      <span className="text-xs font-medium px-2 py-1 bg-white/50 rounded-full">
                        {formatDaysText(notification.daysUntil)}
                      </span>
                    </div>
                    <p className="text-xs mb-2 line-clamp-2">
                      {notification.message}
                    </p>
                    <div className="flex items-center gap-3 text-xs opacity-75">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} />
                        {new Date(notification.subject.exam_date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        {notification.subject.student_name}
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onClear(notification.id)}
                  className="text-current/60 hover:text-current transition-colors p-1"
                  aria-label="Dismiss notification"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
