
import { useEffect, useState } from "react";
import {
  Bug,
  Clock,
  CheckCircle2,
  AlertCircle,
  LogOut,
  LayoutDashboard,
  RefreshCw,
  Bell,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function DeveloperDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard/stats");
      setStats(response.data.dashboard);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const cards = [
    {
      title: "Assigned Issues",
      value: stats?.totalAssigned ?? 0,
      icon: Bug,
    },
    {
      title: "Open Issues",
      value: stats?.openIssues ?? 0,
      icon: AlertCircle,
    },
    {
      title: "In Progress",
      value: stats?.inProgressIssues ?? 0,
      icon: Clock,
    },
    {
      title: "Resolved",
      value: stats?.resolvedIssues ?? 0,
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-white">

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-white/10 bg-[#111113] p-6 md:block">

        <div className="mb-12 flex items-center gap-3">
          <div className="rounded-xl bg-orange-500 p-2">
            <Bug size={22} />
          </div>

          <h1 className="text-2xl font-bold">
            Bug<span className="text-orange-500">Flow</span>
          </h1>
        </div>

        <button
          onClick={() => navigate("/developer/dashboard")}
          className="flex w-full items-center gap-3 rounded-xl bg-orange-500/10 p-4 text-orange-400"
        >
          <LayoutDashboard size={20} />
          <span className="font-medium">Dashboard</span>
        </button>

        <button
          onClick={() => navigate("/developer/issues")}
          className="mt-3 flex w-full items-center gap-3 rounded-xl p-4 text-gray-400 hover:bg-white/5 hover:text-orange-400"
        >
          <Bug size={20} />
          <span className="font-medium">My Issues</span>
        </button>

        <button
          onClick={logout}
          className="absolute bottom-8 left-6 flex items-center gap-3 text-gray-400 hover:text-red-400"
        >
          <LogOut size={20} />
          Logout
        </button>

      </aside>

      {/* Main Content */}
      <main className="p-6 md:ml-64 md:p-10">

        {/* Header */}
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-sm text-gray-400">
              Developer Workspace
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              Welcome, {user?.name || "Developer"}!
            </h2>

            <p className="mt-2 text-gray-400">
              Here's your issue tracking overview.
            </p>
          </div>

          <div className="flex items-center gap-3">

            {/* Notifications */}
            <button
              onClick={() => navigate("/notifications")}
              aria-label="Notifications"
              title="Notifications"
              className="rounded-lg border border-white/10 p-3 text-gray-400 transition hover:bg-white/5 hover:text-orange-400"
            >
              <Bell size={20} />
            </button>

            {/* Refresh */}
            <button
              onClick={fetchStats}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm hover:bg-white/5"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>

        </header>

        {/* Loading */}
        {loading ? (
          <p className="text-gray-400">
            Loading dashboard...
          </p>
        ) : error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
            {error}

            <button
              onClick={fetchStats}
              className="ml-3 underline"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-white/10 bg-[#18181b] p-6"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <p className="text-sm text-gray-400">
                        {card.title}
                      </p>

                      <Icon
                        className="text-orange-500"
                        size={22}
                      />
                    </div>

                    <h3 className="text-3xl font-bold">
                      {card.value}
                    </h3>
                  </div>
                );
              })}

            </div>

            {/* Recent Issues */}
            <section className="mt-8 rounded-2xl border border-white/10 bg-[#18181b] p-6">

              <h3 className="mb-5 text-xl font-semibold">
                My Recent Issues
              </h3>

              {stats?.recentIssues?.length > 0 ? (
                <div className="space-y-4">

                  {stats.recentIssues.map((issue) => (
                    <div
                      key={issue._id}
                      onClick={() => navigate(`/issues/${issue._id}`)}
                      className="flex cursor-pointer flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 last:border-0 hover:bg-white/[0.02]"
                    >
                      <div>
                        <p className="font-medium">
                          {issue.title}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {issue.issueKey}
                        </p>
                      </div>

                      <div className="flex gap-3 text-sm">
                        <span className="text-orange-400">
                          {issue.priority}
                        </span>

                        <span className="text-gray-400">
                          {issue.status?.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  ))}

                </div>
              ) : (
                <p className="text-gray-500">
                  No assigned issues found.
                </p>
              )}

            </section>
          </>
        )}

      </main>
    </div>
  );
}

export default DeveloperDashboard;
