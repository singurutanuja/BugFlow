
import { useEffect, useState } from "react";
import {
  Bug,
  Users,
  FolderKanban,
  CheckCircle2,
  AlertCircle,
  Search,
  Bell,
  LogOut,
  LayoutDashboard,
  Plus,
  ArrowUpRight,
  LoaderCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const COLORS = [
  "#f97316",
  "#3b82f6",
  "#22c55e",
  "#a855f7",
  "#ef4444",
  "#eab308",
];

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard/stats");
      setDashboard(response.data.dashboard);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const goToIssues = () => navigate("/admin/issues");
  const goToDevelopers = () => navigate("/admin/developers");
  const goToProjects = () => navigate("/admin/projects");
  const goToDashboard = () => navigate("/admin/dashboard");
  const goToNotifications = () => navigate("/notifications");

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-orange-500">
        <LoaderCircle className="animate-spin" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center gap-4 text-white">
        <AlertCircle size={35} className="text-red-500" />
        <p>{error}</p>

        <button
          onClick={fetchDashboard}
          className="bg-orange-500 px-5 py-2 rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!dashboard) return null;

  const stats = [
    {
      title: "Total Issues",
      value: dashboard.totalIssues,
      icon: Bug,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
      onClick: goToIssues,
    },
    {
      title: "Developers",
      value: dashboard.totalDevelopers,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      onClick: goToDevelopers,
    },
    {
      title: "Projects",
      value: dashboard.totalProjects,
      icon: FolderKanban,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      onClick: goToProjects,
    },
    {
      title: "Resolved Issues",
      value:
        dashboard.statusStats.find((s) => s._id === "resolved")?.count || 0,
      icon: CheckCircle2,
      color: "text-green-400",
      bg: "bg-green-500/10",
      onClick: goToIssues,
    },
  ];

  const statusData = dashboard.statusStats.map((item) => ({
    name: item._id.replaceAll("_", " "),
    count: item.count,
  }));

  const priorityData = dashboard.priorityStats.map((item) => ({
    name: item._id,
    count: item.count,
  }));

  return (
    <div className="min-h-screen bg-[#09090b] text-white flex">

      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 border-r border-zinc-800 bg-[#101012] flex-col p-5">

        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="bg-orange-500/10 p-2 rounded-xl">
            <Bug className="text-orange-500" size={25} />
          </div>

          <h1 className="text-2xl font-bold">
            Bug<span className="text-orange-500">Flow</span>
          </h1>
        </div>

        <p className="text-xs text-zinc-600 uppercase tracking-widest px-3 mb-3">
          Workspace
        </p>

        <button
          onClick={goToDashboard}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-orange-500/10 text-orange-400"
        >
          <LayoutDashboard size={19} />
          Dashboard
        </button>

        <button
          onClick={goToIssues}
          className="flex items-center gap-3 px-4 py-3 mt-2 rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-orange-400 transition-colors"
        >
          <Bug size={19} />
          Issues
        </button>

        <button
          onClick={goToDevelopers}
          className="flex items-center gap-3 px-4 py-3 mt-2 rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-orange-400 transition-colors"
        >
          <Users size={19} />
          Developers
        </button>

        <button
          onClick={goToProjects}
          className="flex items-center gap-3 px-4 py-3 mt-2 rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-orange-400 transition-colors"
        >
          <FolderKanban size={19} />
          Projects
        </button>

        <div className="mt-auto border-t border-zinc-800 pt-5">

          <div className="flex items-center gap-3 px-2 mb-5">
            <div className="w-10 h-10 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.name || "Admin"}
              </p>

              <p className="text-xs text-zinc-500">
                Administrator
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 text-zinc-400 hover:text-red-400"
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">

        {/* Top Navbar */}
        <header className="h-20 border-b border-zinc-800 flex items-center justify-between px-5 md:px-8">

          <div>
            <h2 className="text-lg font-semibold">
              Admin Dashboard
            </h2>

            <p className="text-xs text-zinc-500">
              Manage your workspace
            </p>
          </div>

          <div className="flex items-center gap-4">

            <button
              onClick={goToIssues}
              className="text-zinc-400 hover:text-white"
              title="Search issues"
            >
              <Search size={20} />
            </button>

            {/* Notifications */}
            <button
              onClick={goToNotifications}
              className="relative text-zinc-400 hover:text-orange-400 transition-colors"
              title="Notifications"
            >
              <Bell size={20} />
            </button>

            <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

          </div>
        </header>

        <div className="p-5 md:p-8">

          {/* Welcome Section */}
          <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

            <div>
              <h1 className="text-2xl font-bold">
                Welcome back, {user?.name || "Admin"} 👋
              </h1>

              <p className="text-zinc-500 text-sm mt-2">
                Here's what's happening with your projects.
              </p>
            </div>

            <button
              onClick={goToIssues}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 px-4 py-2.5 rounded-xl text-sm font-medium"
            >
              <Plus size={18} />
              Create Issue
            </button>

          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <button
                  key={stat.title}
                  onClick={stat.onClick}
                  className="text-left bg-[#111113] border border-zinc-800 rounded-2xl p-5 hover:border-orange-500/40 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <div className={`p-3 rounded-xl ${stat.bg}`}>
                      <Icon size={22} className={stat.color} />
                    </div>

                    <ArrowUpRight className="text-zinc-600" size={18} />
                  </div>

                  <p className="text-zinc-500 text-sm mt-5">
                    {stat.title}
                  </p>

                  <h2 className="text-3xl font-bold mt-1">
                    {stat.value}
                  </h2>
                </button>
              );
            })}

          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mb-8">

            <div className="bg-[#111113] border border-zinc-800 rounded-2xl p-5">
              <h3 className="font-semibold mb-6">
                Issues by Status
              </h3>

              {statusData.length ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={statusData}>
                    <XAxis
                      dataKey="name"
                      stroke="#71717a"
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis stroke="#71717a" allowDecimals={false} />

                    <Tooltip
                      contentStyle={{
                        background: "#18181b",
                        border: "1px solid #3f3f46",
                        borderRadius: 10,
                      }}
                    />

                    <Bar
                      dataKey="count"
                      fill="#f97316"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-zinc-500 text-sm">
                  No status data available.
                </p>
              )}
            </div>

            <div className="bg-[#111113] border border-zinc-800 rounded-2xl p-5">
              <h3 className="font-semibold mb-6">
                Issues by Priority
              </h3>

              {priorityData.length ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={priorityData}
                      dataKey="count"
                      nameKey="name"
                      outerRadius={90}
                      label
                    >
                      {priorityData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      contentStyle={{
                        background: "#18181b",
                        border: "1px solid #3f3f46",
                        borderRadius: 10,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-zinc-500 text-sm">
                  No priority data available.
                </p>
              )}
            </div>

          </div>

          {/* Recent Issues */}
          <div className="bg-[#111113] border border-zinc-800 rounded-2xl p-5 mb-8">

            <div className="flex justify-between items-center mb-5">
              <h3 className="font-semibold">
                Recent Issues
              </h3>

              <button
                onClick={goToIssues}
                className="text-orange-400 text-sm hover:text-orange-300"
              >
                View all
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[600px]">

                <thead>
                  <tr className="text-xs text-zinc-500 border-b border-zinc-800">
                    <th className="pb-4 font-medium">Issue</th>
                    <th className="pb-4 font-medium">Assignee</th>
                    <th className="pb-4 font-medium">Priority</th>
                    <th className="pb-4 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {dashboard.recentIssues.map((issue) => (
                    <tr
                      key={issue._id}
                      onClick={() => navigate(`/issues/${issue._id}`)}
                      className="border-b border-zinc-800/60 last:border-0 cursor-pointer hover:bg-white/[0.03]"
                    >
                      <td className="py-4">
                        <p className="text-orange-400 text-xs">
                          {issue.issueKey}
                        </p>

                        <p className="text-sm font-medium mt-1">
                          {issue.title}
                        </p>
                      </td>

                      <td className="py-4 text-sm text-zinc-400">
                        {issue.assignee?.name || "Unassigned"}
                      </td>

                      <td className="py-4 text-sm capitalize">
                        {issue.priority}
                      </td>

                      <td className="py-4">
                        <span className="bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full text-xs capitalize">
                          {issue.status?.replaceAll("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {dashboard.recentIssues.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="py-8 text-center text-zinc-500"
                      >
                        No issues found.
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          </div>

          {/* Developer Performance */}
          <div className="bg-[#111113] border border-zinc-800 rounded-2xl p-5">

            <h3 className="font-semibold mb-5">
              Developer Performance
            </h3>

            {dashboard.developerPerformance.length ? (
              <div className="space-y-4">

                {dashboard.developerPerformance.map((developer) => (
                  <div
                    key={developer._id}
                    className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/60 pb-4 last:border-0"
                  >
                    <div>
                      <p className="font-medium">
                        {developer.name}
                      </p>

                      <p className="text-xs text-zinc-500">
                        {developer.email}
                      </p>
                    </div>

                    <div className="flex gap-5 text-sm">
                      <span className="text-zinc-400">
                        Assigned: {developer.totalAssigned}
                      </span>

                      <span className="text-green-400">
                        Resolved: {developer.resolved}
                      </span>

                      <span className="text-blue-400">
                        In progress: {developer.inProgress}
                      </span>
                    </div>
                  </div>
                ))}

              </div>
            ) : (
              <p className="text-zinc-500 text-sm">
                No developer performance data.
              </p>
            )}

          </div>

        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
