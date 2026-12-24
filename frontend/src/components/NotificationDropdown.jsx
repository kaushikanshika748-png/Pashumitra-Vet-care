import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { Bell, Check, Clock } from "lucide-react";

export default function NotificationDropdown({ onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await api.getNotifications();
      if (res.success) {
        setNotifications(res.notifications);
      }
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await api.markNotificationRead(id);
      setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 overflow-hidden text-xs">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
        <span className="font-bold text-slate-800 flex items-center gap-1.5">
          <Bell className="w-3.5 h-3.5 text-emerald-600" /> Notifications
        </span>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
      </div>

      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
        {loading ? (
          <div className="p-4 text-center text-slate-400">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-6 text-center text-slate-400">No new notifications</div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => handleMarkRead(n._id)}
              className={`p-3.5 cursor-pointer transition flex items-start gap-2.5 ${
                n.read ? "bg-white text-slate-600" : "bg-emerald-50/50 text-slate-900 font-medium"
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
              <div className="flex-1">
                <p className="font-semibold">{n.title}</p>
                <p className="text-slate-500 text-[11px] mt-0.5">{n.message}</p>
                <span className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" /> {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
