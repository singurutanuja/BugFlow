
import { useEffect, useState } from "react";
import {
  Users,
  Search,
  Plus,
  RefreshCw,
  Edit,
  Trash2,
  Power,
  ArrowLeft,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function DeveloperManagement() {
  const navigate = useNavigate();

  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingDeveloper, setEditingDeveloper] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    name: "",
    email: "",
    password: "",
  };

  const [form, setForm] = useState(emptyForm);

  const fetchDevelopers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/developers");

      setDevelopers(response.data.developers || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load developers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevelopers();
  }, []);

  const openAddModal = () => {
    setEditingDeveloper(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = async (developer) => {
    try {
      const response = await api.get(
        `/admin/developers/${developer._id}`
      );

      const selected =
        response.data.developer || response.data;

      setEditingDeveloper(selected);

      setForm({
        name: selected.name || "",
        email: selected.email || "",
        password: "",
      });

      setShowModal(true);
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to load developer details."
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
      };

      if (!editingDeveloper) {
        payload.password = form.password;
        await api.post("/admin/developers", payload);
      } else {
        if (form.password.trim()) {
          payload.password = form.password;
        }

        await api.put(
          `/admin/developers/${editingDeveloper._id}`,
          payload
        );
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingDeveloper(null);

      await fetchDevelopers();

      alert(
        editingDeveloper
          ? "Developer updated successfully!"
          : "Developer created successfully!"
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to save developer."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (developer) => {
    const action = developer.isActive
      ? "deactivate"
      : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this developer?`)) {
      return;
    }

    try {
      await api.patch(
        `/admin/developers/${developer._id}/status`
      );

      await fetchDevelopers();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update developer status."
      );
    }
  };

  const deleteDeveloper = async (developer) => {
    if (
      !window.confirm(
        `Are you sure you want to delete ${developer.name}?`
      )
    ) {
      return;
    }

    try {
      await api.delete(
        `/admin/developers/${developer._id}`
      );

      await fetchDevelopers();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to delete developer."
      );
    }
  };

  const filteredDevelopers = developers.filter((developer) => {
    const value = search.toLowerCase();

    return (
      developer.name?.toLowerCase().includes(value) ||
      developer.email?.toLowerCase().includes(value)
    );
  });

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
            <Users className="text-orange-500" size={28} />

            <h1 className="text-3xl font-bold">
              Developer Management
            </h1>
          </div>

          <p className="mt-2 text-gray-400">
            Manage your development team and accounts.
          </p>
        </div>

        <div className="flex gap-3">

          <button
            onClick={fetchDevelopers}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 hover:bg-white/5"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-3 font-medium hover:bg-orange-600"
          >
            <Plus size={18} />
            Add Developer
          </button>

        </div>
      </div>

      {/* Search */}
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-white/10 bg-[#18181b] px-4">
        <Search size={18} className="text-gray-500" />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full bg-transparent py-4 text-white outline-none placeholder:text-gray-500"
        />
      </div>

      {/* Developer Table */}
      {loading ? (

        <p className="py-10 text-center text-gray-400">
          Loading developers...
        </p>

      ) : error ? (

        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
          {error}
        </div>

      ) : (

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#18181b]">

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="border-b border-white/10 bg-white/[0.03] text-sm text-gray-400">
                <tr>
                  <th className="p-5">Developer</th>
                  <th className="p-5">Email</th>
                  <th className="p-5">Role</th>
                  <th className="p-5">Status</th>
                  <th className="p-5">Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredDevelopers.map((developer) => (

                  <tr
                    key={developer._id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                  >

                    <td className="p-5">
                      <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/10 font-semibold text-orange-400">
                          {developer.name?.charAt(0).toUpperCase()}
                        </div>

                        <span className="font-medium">
                          {developer.name}
                        </span>

                      </div>
                    </td>

                    <td className="p-5 text-sm text-gray-400">
                      {developer.email}
                    </td>

                    <td className="p-5 text-sm capitalize">
                      {developer.role}
                    </td>

                    <td className="p-5">

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          developer.isActive
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {developer.isActive ? "Active" : "Inactive"}
                      </span>

                    </td>

                    <td className="p-5">

                      <div className="flex items-center gap-3">

                        <button
                          title="Edit Developer"
                          onClick={() => openEditModal(developer)}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          <Edit size={18} />
                        </button>

                        <button
                          title="Activate / Deactivate"
                          onClick={() => toggleStatus(developer)}
                          className="text-yellow-400 hover:text-yellow-300"
                        >
                          <Power size={18} />
                        </button>

                        <button
                          title="Delete Developer"
                          onClick={() => deleteDeveloper(developer)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 size={18} />
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          {filteredDevelopers.length === 0 && (
            <p className="p-10 text-center text-gray-500">
              No developers found.
            </p>
          )}

        </div>

      )}

      {/* Add / Edit Modal */}
      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">

          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#18181b] p-6">

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-xl font-semibold">
                {editingDeveloper
                  ? "Edit Developer"
                  : "Add New Developer"}
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X size={22} />
              </button>

            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Full Name
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Enter developer name"
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Email Address
                </label>

                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="developer@example.com"
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  {editingDeveloper
                    ? "New Password (optional)"
                    : "Password"}
                </label>

                <input
                  required={!editingDeveloper}
                  type="password"
                  minLength={editingDeveloper ? undefined : 6}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder={
                    editingDeveloper
                      ? "Leave blank to keep current password"
                      : "Enter password"
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3 outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-white/10 px-5 py-3 text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-orange-500 px-5 py-3 font-medium hover:bg-orange-600 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingDeveloper
                      ? "Update Developer"
                      : "Create Developer"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default DeveloperManagement;
