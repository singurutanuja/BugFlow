
import { useEffect, useState } from "react";
import {
  Bug,
  Search,
  Plus,
  RefreshCw,
  Eye,
  X,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../../services/api";

function IssueManagement() {
  const navigate = useNavigate();

  const [issues, setIssues] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    project: "",
    assignee: "",
    issueType: "bug",
    priority: "medium",
    severity: "major",
    stepsToReproduce: "",
    expectedResult: "",
    actualResult: "",
    environment: "",
    dueDate: "",
  });

  const fetchIssues = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/issues", {
        params: {
          search: search || undefined,
          status: status || undefined,
          priority: priority || undefined,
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

  const fetchFormData = async () => {
    try {
      const [developerRes, projectRes] = await Promise.all([
        api.get("/admin/developers"),
        api.get("/projects"),
      ]);

      setDevelopers(
        (developerRes.data.developers || []).filter(
          (developer) => developer.isActive
        )
      );

      setProjects(
        (projectRes.data.projects || []).filter(
          (project) => project.status === "active"
        )
      );
    } catch (err) {
      console.error("Unable to load form data:", err);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, [search, status, priority]);

  useEffect(() => {
    fetchFormData();
  }, []);

  const handleCreateIssue = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const payload = {
        ...form,
        dueDate: form.dueDate || undefined,
        assignee: form.assignee || undefined,
      };

      await api.post("/issues", payload);

      setShowModal(false);

      setForm({
        title: "",
        description: "",
        project: "",
        assignee: "",
        issueType: "bug",
        priority: "medium",
        severity: "major",
        stepsToReproduce: "",
        expectedResult: "",
        actualResult: "",
        environment: "",
        dueDate: "",
      });

      await fetchIssues();

      alert("Issue created successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to create issue."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async (issue, developerId) => {
    if (!developerId) return;

    try {
      await api.patch(`/issues/${issue._id}/assign`, {
        assignee: developerId,
      });

      await fetchIssues();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to assign issue."
      );
    }
  };

  const priorityStyle = {
    low: "bg-blue-500/10 text-blue-400",
    medium: "bg-yellow-500/10 text-yellow-400",
    high: "bg-orange-500/10 text-orange-400",
    critical: "bg-red-500/10 text-red-400",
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
    <div className="min-h-screen bg-[#09090b] p-6 text-white md:p-10">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="mb-5 flex items-center gap-2 text-sm text-gray-400 hover:text-orange-400"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <div className="flex items-center gap-3">
            <Bug size={28} className="text-orange-500" />
            <h1 className="text-3xl font-bold">
              Issues Management
            </h1>
          </div>

          <p className="mt-2 text-gray-400">
            Create, track and assign project issues.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchIssues}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 hover:bg-white/5"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-3 font-medium hover:bg-orange-600"
          >
            <Plus size={18} />
            Create Issue
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-4">
        <div className="flex min-w-[220px] flex-1 items-center gap-3 rounded-xl border border-white/10 bg-[#18181b] px-4">
          <Search size={18} className="text-gray-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search issues..."
            className="w-full bg-transparent py-3 text-white outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#18181b] px-4 py-3"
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

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#18181b] px-4 py-3"
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {/* Issues Table */}
      {loading ? (
        <p className="py-10 text-center text-gray-400">
          Loading issues...
        </p>
      ) : error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
          {error}
          <button onClick={fetchIssues} className="ml-3 underline">
            Retry
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#18181b]">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-white/10 bg-white/[0.03] text-sm text-gray-400">
                <tr>
                  <th className="p-5">Issue</th>
                  <th className="p-5">Project</th>
                  <th className="p-5">Priority</th>
                  <th className="p-5">Status</th>
                  <th className="p-5">Assignee</th>
                  <th className="p-5">Actions</th>
                </tr>
              </thead>

              <tbody>
                {issues.map((issue) => (
                  <tr
                    key={issue._id}
                    className="border-b border-white/5 hover:bg-white/[0.03]"
                  >
                    <td className="p-5">
                      <p className="font-medium">{issue.title}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {issue.issueKey}
                      </p>
                    </td>

                    <td className="p-5 text-sm text-gray-400">
                      {issue.project?.name || "N/A"}
                    </td>

                    <td className="p-5">
                      <span
                        className={`rounded-lg px-3 py-1 text-xs ${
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

                    <td className="p-5">
                      <select
                        value={issue.assignee?._id || ""}
                        onChange={(e) =>
                          handleAssign(issue, e.target.value)
                        }
                        className="max-w-44 rounded-lg border border-white/10 bg-[#09090b] p-2 text-sm"
                      >
                        <option value="">Unassigned</option>
                        {developers.map((developer) => (
                          <option
                            key={developer._id}
                            value={developer._id}
                          >
                            {developer.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Updated View Navigation */}
                    <td className="p-5">
                      <button
                        onClick={() =>
                          navigate(`/issues/${issue._id}`)
                        }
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

          {issues.length === 0 && (
            <p className="p-10 text-center text-gray-500">
              No issues found.
            </p>
          )}
        </div>
      )}

      {/* Create Issue Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#18181b] p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                Create New Issue
              </h2>

              <button onClick={() => setShowModal(false)}>
                <X size={22} className="text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleCreateIssue} className="space-y-4">

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Issue Title
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Enter issue title"
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the issue"
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3 outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Project
                  </label>
                  <select
                    required
                    value={form.project}
                    onChange={(e) =>
                      setForm({ ...form, project: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3"
                  >
                    <option value="">Select project</option>
                    {projects.map((project) => (
                      <option key={project._id} value={project._id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Assign Developer
                  </label>
                  <select
                    value={form.assignee}
                    onChange={(e) =>
                      setForm({ ...form, assignee: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3"
                  >
                    <option value="">Unassigned</option>
                    {developers.map((developer) => (
                      <option key={developer._id} value={developer._id}>
                        {developer.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Issue Type
                  </label>
                  <select
                    value={form.issueType}
                    onChange={(e) =>
                      setForm({ ...form, issueType: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3"
                  >
                    <option value="bug">Bug</option>
                    <option value="feature">Feature</option>
                    <option value="task">Task</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Severity
                  </label>
                  <select
                    value={form.severity}
                    onChange={(e) =>
                      setForm({ ...form, severity: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3"
                  >
                    <option value="minor">Minor</option>
                    <option value="major">Major</option>
                    <option value="critical">Critical</option>
                    <option value="blocker">Blocker</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm({ ...form, dueDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Steps to Reproduce
                </label>
                <textarea
                  rows={2}
                  value={form.stepsToReproduce}
                  onChange={(e) =>
                    setForm({ ...form, stepsToReproduce: e.target.value })
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Expected Result
                </label>
                <textarea
                  rows={2}
                  value={form.expectedResult}
                  onChange={(e) =>
                    setForm({ ...form, expectedResult: e.target.value })
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Actual Result
                </label>
                <textarea
                  rows={2}
                  value={form.actualResult}
                  onChange={(e) =>
                    setForm({ ...form, actualResult: e.target.value })
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Environment
                </label>
                <input
                  value={form.environment}
                  onChange={(e) =>
                    setForm({ ...form, environment: e.target.value })
                  }
                  placeholder="e.g. Chrome, macOS"
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-white/10 px-5 py-3"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !projects.length}
                  className="rounded-lg bg-orange-500 px-5 py-3 font-medium hover:bg-orange-600 disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create Issue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default IssueManagement;
