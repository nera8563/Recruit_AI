import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import StatusBadge from "../components/StatusBadge";

const statusStyles = {
  Applied: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
  "Under Review": "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30",
  Shortlisted: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30",
  Rejected: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
  Selected: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
};

const timeAgo = (ts) => {
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return `${Math.floor(hrs / 24)} day(s) ago`;
};

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [withdrawing, setWithdrawing] = useState(null); // the application being withdrawn

  const fetchApplications = async () => {
    try {
      const res = await api.get("/applications");
      setApplications(res.data.applications || []);
    } catch (error) {
      console.error("Error fetching applications:", error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    // refresh every 15s so status changes show up
    const timer = setInterval(fetchApplications, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleWithdraw = async (id) => {
    try {
      await api.post(`/jobs/${id}/withdraw`);
      toast.success("Application withdrawn.");
      fetchApplications();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to withdraw.");
    }
  };

  const statuses = ["All", "Applied", "Under Review", "Shortlisted", "Rejected", "Selected"];
  const count = (s) => applications.filter((a) => a.status === s).length;
  const visible =
    filter === "All" ? applications : applications.filter((a) => a.status === filter);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="my-6 sm:my-10">
      <h1 className="text-2xl sm:text-3xl font-semibold text-fg mb-2">My Applications</h1>
      <p className="text-muted mb-8">Track the status of every job you have applied to.</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-8">
        {[
          ["Total", applications.length],
          ["Under Review", count("Under Review")],
          ["Shortlisted", count("Shortlisted")],
          ["Selected", count("Selected")],
        ].map(([label, value]) => (
          <div key={label} className="bg-surface border border-line rounded-2xl p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className="text-3xl font-bold text-fg mt-1">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm border cursor-pointer transition-colors ${
              filter === s
                ? "bg-brand text-on-brand border-brand font-semibold"
                : "bg-surface-2 text-muted border-line-2 hover:bg-surface-3"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="bg-surface border border-line rounded-2xl p-10 text-center">
          <p className="text-muted mb-4">
            {applications.length === 0
              ? "You haven't applied to any jobs yet."
              : `No applications with status "${filter}".`}
          </p>
          {applications.length === 0 && (
            <Button
              asChild
              className="!bg-brand !text-on-brand !rounded-full !font-bold px-6 min-h-10"
            >
              <Link to="/jobs">Browse Jobs</Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {visible.map((app) => (
            <div
              key={app.id}
              className="bg-gradient-to-b from-card-from to-card-to border border-line rounded-2xl p-5 flex items-center justify-between gap-4 max-md:flex-col max-md:items-start"
            >
              <div className="flex items-center gap-4">
                <img
                  src={app.logo}
                  alt={app.company}
                  className="w-14 h-14 rounded-lg object-cover bg-fg/5 p-1"
                />
                <div>
                  <h3 className="text-lg font-semibold text-fg">{app.title}</h3>
                  <p className="text-sm text-muted">
                    {app.company} • {app.location} • {app.type}
                  </p>
                  <p className="text-xs text-muted mt-1">Applied {timeAgo(app.appliedAt)}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 max-md:w-full max-md:justify-between">
                <span
                  className={`px-3 py-1 rounded-full text-sm border ${
                    statusStyles[app.status] || statusStyles.Applied
                  }`}
                >
                  {app.status}
                </span>
                <Link
                  to={`/jobs/${app.id}`}
                  className="text-sm text-accent hover:underline"
                >
                  View
                </Link>
                {app.status !== "Selected" && (
                  <button
                    onClick={() => setWithdrawing(app)}
                    className="text-sm text-destructive-100 hover:underline cursor-pointer"
                  >
                    Withdraw
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!withdrawing}
        title="Withdraw application?"
        message={
          withdrawing && (
            <>
              <p className="text-fg font-medium">{withdrawing.title}</p>
              <p>{withdrawing.company} • {withdrawing.location} • {withdrawing.type}</p>
              <p className="mt-3">Current status: <StatusBadge status={withdrawing.status} /></p>
              <p className="mt-3">Any interview scheduled for this job will be cancelled too.</p>
            </>
          )
        }
        confirmText="Yes, withdraw"
        cancelText="Keep application"
        onConfirm={() => handleWithdraw(withdrawing.id)}
        onClose={() => setWithdrawing(null)}
      />
    </div>
  );
};

export default MyApplications;