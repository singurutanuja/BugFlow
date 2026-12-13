
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Bug,
  ArrowLeft,
  RefreshCw,
  MessageSquare,
  Activity,
  AlertCircle,
  Send,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function IssueDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const backPath =
    user?.role === "admin"
      ? "/admin/issues"
      : "/developer/issues";

  const backLabel =
    user?.role === "admin"
      ? "Back to Admin Issues"
      : "Back to My Issues";

  const [issue, setIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [commentText, setCommentText] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  };

  const fetchIssueDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const [issueRes, commentsRes, activityRes] =
        await Promise.all([
          api.get(`/issues/${id}`),
          api.get(`/comments/${id}`),
          api.get(`/activity/${id}`),
        ]);

      setIssue(issueRes.data.issue);
      setComments(commentsRes.data.comments || []);
      setActivities(
        activityRes.data.activities ||
        activityRes.data.activity ||
        []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load issue details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssueDetails();
  }, [id]);

  const updateStatus = async (e) => {
    const newStatus = e.target.value;
    const oldStatus = issue.status;

    if (
      ["resolved", "closed"].includes(newStatus) &&
      !window.confirm(`Are you sure you want to mark this issue as ${newStatus}?`)
    ) {
      e.target.value = oldStatus;
      return;
    }

    try {
      setUpdating(true);

      await api.patch(`/issues/${id}/status`, {
        status: newStatus,
      });

      await fetchIssueDetails();
      showToast("Issue status updated successfully!");
    } catch (err) {
      e.target.value = oldStatus;
      alert(
        err.response?.data?.message ||
        "Unable to update status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const updatePriority = async (e) => {
    const newPriority = e.target.value;
    const oldPriority = issue.priority;

    try {
      setUpdating(true);

      await api.patch(`/issues/${id}/priority`, {
        priority: newPriority,
      });

      await fetchIssueDetails();
      showToast("Issue priority updated successfully!");
    } catch (err) {
      e.target.value = oldPriority;
      alert(
        err.response?.data?.message ||
        "Unable to update priority."
      );
    } finally {
      setUpdating(false);
    }
  };

  const addComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim()) return;

    try {
      setSubmitting(true);

      await api.post(`/comments/${id}`, {
        content: commentText.trim(),
      });

      setCommentText("");
      await fetchIssueDetails();
      showToast("Comment added successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to add comment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";
    return new Date(date).toLocaleString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] p-10 text-gray-400">
        Loading issue details...
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="min-h-screen bg-[#09090b] p-10 text-red-400">
        {error || "Issue not found."}

        <button
          onClick={() => navigate(backPath)}
          className="ml-4 underline"
        >
          {backLabel}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] p-6 text-white md:p-10">

      {/* Success Toast */}
      {toast && (
        <div className="fixed right-5 top-5 z-[100] flex items-center gap-3 rounded-xl border border-green-500/30 bg-[#18181b] px-5 py-4 text-green-400 shadow-xl">
          <CheckCircle2 size={20} />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => navigate(backPath)}
          className="flex items-center gap-2 text-gray-400 hover:text-orange-400"
        >
          <ArrowLeft size={20} />
          {backLabel}
        </button>

        <button
          onClick={fetchIssueDetails}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Issue Heading */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <Bug className="text-orange-500" size={24} />
          <span className="text-sm text-orange-400">
            {issue.issueKey}
          </span>
        </div>

        <h1 className="text-3xl font-bold">
          {issue.title}
        </h1>

        <p className="mt-3 text-gray-400">
          {issue.description || "No description provided."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Main Details */}
        <div className="space-y-6 lg:col-span-2">

          {/* Issue Information */}
          <section className="rounded-2xl border border-white/10 bg-[#18181b] p-6">
            <h2 className="mb-6 text-xl font-semibold">
              Issue Information
            </h2>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-sm text-gray-500">Issue Type</p>
                <p className="capitalize">{issue.issueType}</p>
              </div>

              <div>
                <p className="mb-2 text-sm text-gray-500">Severity</p>
                <p className="capitalize">{issue.severity || "Not set"}</p>
              </div>

              <div>
                <p className="mb-2 text-sm text-gray-500">Project</p>
                <p>{issue.project?.name || "Not available"}</p>
              </div>

              <div>
                <p className="mb-2 text-sm text-gray-500">Assignee</p>
                <p>{issue.assignee?.name || "Not assigned"}</p>
              </div>

              <div>
                <p className="mb-2 text-sm text-gray-500">Created At</p>
                <p>{formatDate(issue.createdAt)}</p>
              </div>

              <div>
                <p className="mb-2 text-sm text-gray-500">Due Date</p>
                <p>{formatDate(issue.dueDate)}</p>
              </div>
            </div>
          </section>

          {/* Reproduction Steps */}
          <section className="rounded-2xl border border-white/10 bg-[#18181b] p-6">
            <h2 className="mb-4 text-xl font-semibold">
              Steps to Reproduce
            </h2>

            <p className="whitespace-pre-line text-gray-400">
              {issue.stepsToReproduce || "No steps provided."}
            </p>

            <div className="mt-6 border-t border-white/10 pt-5">
              <h3 className="mb-3 font-semibold">Expected Result</h3>
              <p className="text-gray-400">
                {issue.expectedResult || "Not provided."}
              </p>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <h3 className="mb-3 font-semibold">Actual Result</h3>
              <p className="text-gray-400">
                {issue.actualResult || "Not provided."}
              </p>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <h3 className="mb-3 font-semibold">Environment</h3>
              <p className="text-gray-400">
                {issue.environment || "Not provided."}
              </p>
            </div>
          </section>

          {/* Comments */}
          <section className="rounded-2xl border border-white/10 bg-[#18181b] p-6">
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
              <MessageSquare className="text-orange-500" />
              Comments ({comments.length})
            </h2>

            <form onSubmit={addComment}>
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write your comment..."
                rows={3}
                className="w-full rounded-xl border border-white/10 bg-[#09090b] p-4 text-white outline-none focus:border-orange-500"
              />

              <button
                type="submit"
                disabled={submitting || !commentText.trim()}
                className="mt-3 flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2 font-medium hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} />
                {submitting ? "Sending..." : "Add Comment"}
              </button>
            </form>

            <div className="mt-8 space-y-5">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <div
                    key={comment._id}
                    className="border-b border-white/10 pb-5 last:border-0"
                  >
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <p className="font-medium">
                        {comment.author?.name || "User"}
                      </p>

                      <span className="text-xs text-gray-500">
                        {formatDate(comment.createdAt)}
                      </span>
                    </div>

                    <p className="whitespace-pre-line text-sm text-gray-400">
                      {comment.content}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">
                  No comments yet.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">

          {/* Manage Issue */}
          <section className="rounded-2xl border border-white/10 bg-[#18181b] p-6">
            <h2 className="mb-6 text-xl font-semibold">
              Manage Issue
            </h2>

            <label className="mb-2 block text-sm text-gray-400">
              Status
            </label>

            <select
              value={issue.status}
              onChange={updateStatus}
              disabled={updating}
              className="mb-6 w-full rounded-lg border border-white/10 bg-[#09090b] p-3 text-white outline-none focus:border-orange-500 disabled:opacity-50"
            >
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="in_review">In Review</option>
              <option value="resolved">Resolved</option>
              <option value="reopened">Reopened</option>
              <option value="closed">Closed</option>
              <option value="rejected">Rejected</option>
            </select>

            <label className="mb-2 block text-sm text-gray-400">
              Priority
            </label>

            <select
              value={issue.priority}
              onChange={updatePriority}
              disabled={updating}
              className="w-full rounded-lg border border-white/10 bg-[#09090b] p-3 text-white outline-none focus:border-orange-500 disabled:opacity-50"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>

            {updating && (
              <p className="mt-3 text-xs text-orange-400">
                Updating issue...
              </p>
            )}
          </section>

          {/* Activity History */}
          <section className="rounded-2xl border border-white/10 bg-[#18181b] p-6">
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
              <Activity className="text-orange-500" />
              Activity History
            </h2>

            {activities.length > 0 ? (
              <div className="space-y-5">
                {activities.map((activity) => (
                  <div key={activity._id} className="flex gap-3">
                    <div className="mt-1">
                      <AlertCircle
                        size={17}
                        className="text-orange-500"
                      />
                    </div>

                    <div>
                      <p className="text-sm text-gray-300">
                        {activity.description || activity.action}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {activity.performedBy?.name || "User"}
                      </p>

                      <p className="mt-1 text-xs text-gray-600">
                        {formatDate(activity.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No activity history available.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default IssueDetails;
