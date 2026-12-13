
import { useEffect, useState } from "react";
import {
  Bug,
  FolderKanban,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Users,
  LogOut,
  LayoutDashboard,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function ProjectManagement() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [projects, setProjects] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const initialForm = {
    name: "",
    description: "",
    projectKey: "",
    members: [],
    status: "active",
    startDate: "",
    endDate: "",
  };

  const [form, setForm] = useState(initialForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [projectResponse, developerResponse] = await Promise.all([
        api.get("/projects"),
        api.get("/admin/developers"),
      ]);

      setProjects(projectResponse.data.projects || []);
      setDevelopers(
        (developerResponse.data.developers || []).filter(
          (developer) => developer.isActive
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load project data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMemberChange = (developerId) => {
    setForm((prev) => ({
      ...prev,
      members: prev.members.includes(developerId)
        ? prev.members.filter((id) => id !== developerId)
        : [...prev.members, developerId],
    }));
  };

  const openCreateModal = () => {
    setEditingProject(null);
    setForm(initialForm);
    setMessage("");
    setShowModal(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);

    setForm({
      name: project.name || "",
      description: project.description || "",
      projectKey: project.projectKey || "",
      members: (project.members || []).map((member) =>
        typeof member === "string" ? member : member._id
      ),
      status: project.status || "active",
      startDate: project.startDate
        ? project.startDate.substring(0, 10)
        : "",
      endDate: project.endDate
        ? project.endDate.substring(0, 10)
        : "",
    });

    setMessage("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      const payload = {
        ...form,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
      };

      if (editingProject) {
        await api.put(`/projects/${editingProject._id}`, payload);
        setMessage("Project updated successfully.");
      } else {
        await api.post("/projects", payload);
        setMessage("Project created successfully.");
      }

      setShowModal(false);
      setForm(initialForm);
      await fetchData();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to save project."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/projects/${project._id}`);
      setProjects((prev) =>
        prev.filter((item) => item._id !== project._id)
      );
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete project."
      );
    }
  };

  const filteredProjects = projects.filter((project) => {
    const searchText = search.toLowerCase();

    return (
      project.name?.toLowerCase().includes(searchText) ||
      project.projectKey?.toLowerCase().includes(searchText) ||
      project.description?.toLowerCase().includes(searchText)
    );
  });

  const statusStyle = {
    active: "bg-green-500/10 text-green-400",
    completed: "bg-blue-500/10 text-blue-400",
    archived: "bg-gray-500/10 text-gray-400",
  };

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
          onClick={() => navigate("/admin/dashboard")}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-orange-400"
        >
          <LayoutDashboard size={19} />
          Dashboard
        </button>

        <button
          onClick={() => navigate("/admin/issues")}
          className="flex items-center gap-3 px-4 py-3 mt-2 rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-orange-400"
        >
          <Bug size={19} />
          Issues
        </button>

        <button
          onClick={() => navigate("/admin/developers")}
          className="flex items-center gap-3 px-4 py-3 mt-2 rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-orange-400"
        >
          <Users size={19} />
          Developers
        </button>

        <button
          className="flex items-center gap-3 px-4 py-3 mt-2 rounded-xl bg-orange-500/10 text-orange-400"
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
              <p className="text-xs text-zinc-500">Administrator</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2 text-zinc-400 hover:text-red-400"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 md:p-8">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-zinc-500">Admin Workspace</p>
            <h1 className="text-3xl font-bold mt-2">
              Project Management
            </h1>
            <p className="text-sm text-zinc-500 mt-2">
              Manage projects and assign developers.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-medium hover:bg-orange-600"
          >
            <Plus size={18} />
            Create Project
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          {[
            {
              label: "Total Projects",
              value: projects.length,
            },
            {
              label: "Active Projects",
              value: projects.filter((p) => p.status === "active").length,
            },
            {
              label: "Completed Projects",
              value: projects.filter((p) => p.status === "completed").length,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-zinc-800 bg-[#111113] p-5"
            >
              <p className="text-sm text-zinc-500">{item.label}</p>
              <h2 className="text-3xl font-bold mt-2">{item.value}</h2>
            </div>
          ))}
        </div>

        {/* Search and Refresh */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex flex-1 min-w-[240px] items-center gap-3 rounded-xl border border-zinc-800 bg-[#18181b] px-4">
            <Search size={18} className="text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full bg-transparent py-3 outline-none"
            />
          </div>

          <button
            onClick={fetchData}
            className="flex items-center gap-2 rounded-xl border border-zinc-800 px-4 py-3 hover:bg-white/5"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* Project List */}
        {loading ? (
          <div className="py-16 text-center text-orange-400">
            <RefreshCw className="animate-spin mx-auto mb-3" />
            Loading projects...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
            <AlertCircle className="inline mr-2" size={18} />
            {error}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#111113] p-12 text-center">
            <FolderKanban
              size={40}
              className="mx-auto mb-4 text-zinc-500"
            />
            <h3 className="text-lg font-semibold">No projects found</h3>
            <p className="mt-2 text-sm text-zinc-500">
              Create your first project to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#111113]">
            <table className="w-full min-w-[750px] text-left">
              <thead className="border-b border-zinc-800 bg-white/[0.03] text-sm text-zinc-500">
                <tr>
                  <th className="p-5">Project</th>
                  <th className="p-5">Project Key</th>
                  <th className="p-5">Developers</th>
                  <th className="p-5">Status</th>
                  <th className="p-5">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProjects.map((project) => (
                  <tr
                    key={project._id}
                    className="border-b border-zinc-800/60 last:border-0 hover:bg-white/[0.02]"
                  >
                    <td className="p-5">
                      <p className="font-medium">{project.name}</p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {project.description || "No description"}
                      </p>
                    </td>

                    <td className="p-5 text-orange-400 font-medium">
                      {project.projectKey}
                    </td>

                    <td className="p-5 text-sm text-zinc-400">
                      <span className="flex items-center gap-2">
                        <Users size={16} />
                        {project.members?.length || 0} developers
                      </span>
                    </td>

                    <td className="p-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs capitalize ${
                          statusStyle[project.status] ||
                          "bg-zinc-700 text-zinc-300"
                        }`}
                      >
                        {project.status}
                      </span>
                    </td>

                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => openEditModal(project)}
                          className="text-blue-400 hover:text-blue-300"
                          title="Edit project"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(project)}
                          className="text-red-400 hover:text-red-300"
                          title="Delete project"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-800 bg-[#18181b] p-6">

            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                {editingProject ? "Edit Project" : "Create Project"}
              </h2>

              <button onClick={() => setShowModal(false)}>
                <X className="text-zinc-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Project Name *
                </label>
                <input
                  required
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter project name"
                  className="w-full rounded-xl border border-zinc-700 bg-[#09090b] p-3 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Project Key *
                </label>
                <input
                  required
                  name="projectKey"
                  value={form.projectKey}
                  onChange={handleChange}
                  placeholder="Example: BUG"
                  disabled={!!editingProject}
                  className="w-full rounded-xl border border-zinc-700 bg-[#09090b] p-3 uppercase outline-none focus:border-orange-500 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe your project..."
                  className="w-full rounded-xl border border-zinc-700 bg-[#09090b] p-3 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Assign Developers
                </label>

                <div className="max-h-40 overflow-y-auto rounded-xl border border-zinc-700 p-3 space-y-3">
                  {developers.length === 0 ? (
                    <p className="text-sm text-zinc-500">
                      No active developers available.
                    </p>
                  ) : (
                    developers.map((developer) => (
                      <label
                        key={developer._id}
                        className="flex items-center gap-3 text-sm cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={form.members.includes(developer._id)}
                          onChange={() =>
                            handleMemberChange(developer._id)
                          }
                          className="accent-orange-500"
                        />
                        <span>{developer.name}</span>
                        <span className="text-zinc-500">
                          ({developer.email})
                        </span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              {editingProject && (
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    Project Status
                  </label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-zinc-700 bg-[#09090b] p-3 outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-zinc-700 bg-[#09090b] p-3 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-zinc-700 bg-[#09090b] p-3 outline-none"
                  />
                </div>
              </div>

              {message && (
                <p className="text-sm text-red-400">{message}</p>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-zinc-700 px-5 py-2.5 hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-orange-500 px-5 py-2.5 font-medium hover:bg-orange-600 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingProject
                    ? "Update Project"
                    : "Create Project"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default ProjectManagement;
