
import { useEffect, useState } from "react";
import {
  Bell,
  Bug,
  CheckCheck,
  ArrowLeft,
  RefreshCw,
  Circle,
  Check,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function Notifications() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const backPath =
    user?.role === "admin"
      ? "/admin/dashboard"
      : "/developer/dashboard";

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (notificationId) => {
    try {
      await api.patch(`/notifications/${notificationId}/read`);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update notification."
      );
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/mark-all-read");

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to mark notifications as read."
      );
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    const issueId =
      typeof notification.issue === "object"
        ? notification.issue?._id
        : notification.issue;

    if (issueId) {
      navigate(`/issues/${issueId}`);
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString();
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">

      {/* Header */}
      <header className="border-b border-zinc-800 bg-[#101012] px-5 py-5 md:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(backPath)}
              className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <h1 className="text-2xl font-bold">
                Notifications
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                Stay updated on your BugFlow workspace.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-orange-500/10 p-3 text-orange-400">
            <Bell size={23} />
          </div>

        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl p-5 md:p-10">

        {/* Summary */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-sm text-zinc-400">
              You have{" "}
              <span className="font-semibold text-orange-400">
                {unreadCount}
              </span>{" "}
              unread notifications.
            </p>
          </div>

          <div className="flex gap-3">

            <button
              onClick={fetchNotifications}
              className="flex items-center gap-2 rounded-xl border border-zinc-800 px-4 py-2.5 text-sm hover:bg-white/5"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-medium hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck size={16} />
              Mark all read
            </button>

          </div>
        </div>

        {/* Notifications */}
        {loading ? (
          <div className="py-20 text-center text-orange-400">
            <RefreshCw
              size={28}
              className="mx-auto mb-3 animate-spin"
            />
            Loading notifications...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
            {error}
            <button
              onClick={fetchNotifications}
              className="ml-3 underline"
            >
              Retry
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#111113] p-14 text-center">
            <Bell
              size={40}
              className="mx-auto mb-4 text-zinc-500"
            />
            <h2 className="text-lg font-semibold">
              No notifications yet
            </h2>
            <p className="mt-2 text-sm text-zinc-500">
              You're all caught up!
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113]">

            {notifications.map((notification) => (
              <div
                key={notification._id}
                onClick={() =>
                  handleNotificationClick(notification)
                }
                className={`flex cursor-pointer items-start gap-4 border-b border-zinc-800 p-5 transition-colors last:border-0 hover:bg-white/[0.04] ${
                  !notification.isRead
                    ? "bg-orange-500/[0.04]"
                    : ""
                }`}
              >

                <div className="rounded-xl bg-orange-500/10 p-3 text-orange-400">
                  <Bug size={21} />
                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-medium">
                      {notification.type
                        ?.replaceAll("_", " ")
                        .replace(/\b\w/g, (char) =>
                          char.toUpperCase()
                        ) || "Notification"}
                    </h3>

                    {!notification.isRead && (
                      <span className="rounded-full bg-orange-500/10 px-2 py-1 text-xs text-orange-400">
                        New
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-zinc-400">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-zinc-600">
                    {formatDate(notification.createdAt)}
                  </p>

                </div>

                <div className="flex items-center gap-3">
                  {!notification.isRead ? (
                    <Circle
                      size={10}
                      className="fill-orange-500 text-orange-500"
                    />
                  ) : (
                    <Check
                      size={17}
                      className="text-green-500"
                    />
                  )}
                </div>

              </div>
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default Notifications;
