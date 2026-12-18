import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Notifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-bold flex items-center gap-2"><Bell className="h-6 w-6 text-[#D6B36A]" /> Notifications</h1>
        <button onClick={markAllNotificationsRead} className="btn-ghost"><CheckCheck className="h-4 w-4" /> Mark all read</button>
      </div>
      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`glass-card rounded-2xl p-4 cursor-pointer flex items-start justify-between gap-4 ${!n.isRead ? 'border-[#D6B36A]/50' : 'opacity-75'}`}
          >
            <div>
              <div className="font-semibold text-sm">{n.title}</div>
              <p className="text-xs text-neutral-400 mt-1">{n.message}</p>
            </div>
            {!n.isRead && <span className="h-2.5 w-2.5 rounded-full bg-[#D6B36A] shrink-0 mt-1.5" />}
          </div>
        ))}
      </div>
    </div>
  );
}
