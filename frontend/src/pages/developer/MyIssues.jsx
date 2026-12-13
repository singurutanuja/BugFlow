
import { useEffect, useState } from "react";
import {
  Bug,
  Search,
  RefreshCw,
  LogOut,
  LayoutDashboard,
  Eye,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function MyIssues() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const fetchIssues = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/issues/my-issues", {
        params: {
          search: search || undefined,
          status: status || undefined,
        },
      });

      setIssues(response.data.issues || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load issues."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, [search, status]);

  const openIssue = (issueId) => {
    navigate(`/issues/${issueId}`);
  };

  const priorityStyle = {
    low: "text-blue-400 bg-blue-400/10",
    medium: "text-yellow-400 bg-yellow-400/10",
    high: "text-orange-400 bg-orange-400/10",
    critical: "text-red-400 bg-red-400/10",
  };

  const statusStyle = {
    open: "text-blue-400",
    in_progress: "text-yellow-400",
    in_review: "text-purple-400",
    resolved: "text-green-400",
    reopened: "text-orange-400",
    closed: "text-gray-400",
    rejected: "text-red-400",
  };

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

        {/* Dashboard */}
        <button
          onClick={() => navigate("/developer/dashboard")}
          className="mb-3 flex w-full items-center gap-3 rounded-xl p-4 text-gray-400 hover:bg-white/5 hover:text-orange-400"
        >
          <LayoutDashboard size={20} />
          Dashboard
        </button>

        {/* My Issues */}
        <div className="flex items-center gap-3 rounded-xl bg-orange-500/10 p-4 text-orange-400">
          <Bug size={20} />
          My Issues
        </div>

        {/* Logout */}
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
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-sm text-gray-400">
              Developer Workspace
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              My Issues
            </h2>

            <p className="mt-2 text-gray-400">
              Manage and track your assigned issues.
            </p>
          </div>

          <button
            onClick={fetchIssues}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 hover:bg-white/5"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-wrap gap-4">

          <div className="flex min-w-[240px] flex-1 items-center gap-3 rounded-xl border border-white/10 bg-[#18181b] px-4">
            <Search size={18} className="text-gray-500" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search issues..."
              className="w-full bg-transparent py-3 text-white outline-none placeholder:text-gray-500"
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#18181b] px-4 py-3 text-white outline-none"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="in_review">In Review</option>
            <option value="resolved">Resolved</option>
            <option value="reopened">Reopened</option>
            <option value="closed">Closed</option>
            <option value="rejected">Rejected</option>
          </select>

        </div>

        {/* Issues */}
        {loading ? (

          <p className="py-10 text-center text-gray-400">
            Loading issues...
          </p>

        ) : error ? (

          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
            {error}

            <button
              onClick={fetchIssues}
              className="ml-3 underline"
            >
              Retry
            </button>
          </div>

        ) : issues.length === 0 ? (

          <div className="rounded-2xl border border-white/10 bg-[#18181b] p-10 text-center">

            <Bug size={35} className="mx-auto mb-4 text-gray-500" />

            <h3 className="text-lg font-semibold">
              No issues found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              You don't have any issues matching this filter.
            </p>

          </div>

        ) : (

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#18181b]">

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead className="border-b border-white/10 bg-white/[0.03] text-sm text-gray-400">
                  <tr>
                    <th className="p-5">Issue</th>
                    <th className="p-5">Priority</th>
                    <th className="p-5">Status</th>
                    <th className="p-5">Type</th>
                    <th className="p-5">Due Date</th>
                    <th className="p-5">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {issues.map((issue) => (

                    <tr
                      key={issue._id}
                      onClick={() => openIssue(issue._id)}
                      className="cursor-pointer border-b border-white/5 transition-colors last:border-0 hover:bg-white/[0.05]"
                    >

                      <td className="p-5">
                        <p className="font-medium">
                          {issue.title}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {issue.issueKey}
                        </p>
                      </td>

                      <td className="p-5">
                        <span
                          className={`rounded-lg px-3 py-1 text-xs font-medium ${
                            priorityStyle[issue.priority] || "text-gray-400"
                          }`}
                        >
                          {issue.priority}
                        </span>
                      </td>

                      <td className="p-5">
                        <span
                          className={`text-sm capitalize ${
                            statusStyle[issue.status] || "text-gray-400"
                          }`}
                        >
                          {issue.status?.replace("_", " ")}
                        </span>
                      </td>

                      <td className="p-5 text-sm text-gray-400">
                        {issue.issueType}
                      </td>

                      <td className="p-5 text-sm text-gray-400">
                        {issue.dueDate
                          ? new Date(issue.dueDate).toLocaleDateString()
                          : "Not set"}
                      </td>

                      <td className="p-5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openIssue(issue._id);
                          }}
                          className="flex items-center gap-2 text-sm text-orange-400 hover:text-orange-300"
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>

                    </tr>

                  ))}
                </tbody>

              </table>

            </div>

          </div>

        )}

      </main>
    </div>
  );
}

export default MyIssues;
