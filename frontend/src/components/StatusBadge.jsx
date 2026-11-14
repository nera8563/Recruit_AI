const styles = {
  Applied: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
  "Under Review": "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/30",
  Shortlisted: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
  Selected: "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30",
  Rejected: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
  Scheduled: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
  Completed: "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30",
  Cancelled: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
  open: "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30",
  closed: "bg-gray-500/15 text-muted border-gray-500/30",
  Verified: "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30",
  Pending: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/30",
  Blocked: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
  Active: "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30",
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-block px-3 py-1 rounded-full text-xs font-medium border capitalize ${
      styles[status] || "bg-gray-500/15 text-muted border-gray-500/30"
    }`}
  >
    {status}
  </span>
);

export default StatusBadge;
