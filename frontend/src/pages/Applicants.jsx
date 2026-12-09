import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";

const FILTERS = ["All", "Applied", "Under Review", "Shortlisted", "Selected", "Rejected"];

const scoreColor = (score) =>
  score >= 70 ? "text-green-600 dark:text-green-400" : score >= 40 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400";

const Applicants = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/recruiter/jobs/${id}/applicants`);
        setJob(res.data.job);
        setApplicants(res.data.applicants || []);
      } catch (error) {
        console.error("Error fetching applicants:", error);
        setJob(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="my-6 sm:my-10">
        <p className="text-muted mb-4">Job not found.</p>
        <Link to="/recruiter/jobs" className="text-accent">Back to My Jobs</Link>
      </div>
    );
  }

  const count = (f) => (f === "All" ? applicants.length : applicants.filter((a) => a.status === f).length);
  const visible = [...(filter === "All" ? applicants : applicants.filter((a) => a.status === filter))].sort(
    (a, b) => b.matchScore - a.matchScore
  );

  return (
    <div className="my-6 sm:my-10">
      <Link to="/recruiter/jobs" className="text-sm text-muted hover:text-fg">
        Back to My Jobs
      </Link>
      <h1 className="text-3xl font-semibold text-fg mt-3 mb-2">{job.title}</h1>
      <p className="text-muted mb-8">
        {job.company}, {applicants.length} applicant{applicants.length === 1 ? "" : "s"}, ranked by AI match score.
      </p>

      <div className="flex flex-wrap gap-2 mb-8">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm border cursor-pointer transition-colors ${
              filter === f
                ? "bg-brand text-on-brand border-brand font-semibold"
                : "bg-surface text-muted border-line hover:text-fg"
            }`}
          >
            {f} ({count(f)})
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="text-muted">No applicants in this category.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {visible.map((a) => (
            <Link
              key={a.id}
              to={`/recruiter/applicants/${a.id}`}
              className="bg-surface border border-line hover:border-line-2 rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap transition-colors"
            >
              <div className="min-w-[220px]">
                <h2 className="text-lg font-semibold text-fg">{a.student.name}</h2>
                <p className="text-sm text-muted">
                  {a.student.branch}, Batch {a.student.graduationYear}, CGPA {a.student.cgpa}
                </p>
                <p className="text-xs text-muted mt-1">
                  Skills: {a.student.skills.join(", ")}
                </p>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className={`text-2xl font-semibold ${scoreColor(a.matchScore)}`}>{a.matchScore}%</p>
                  <p className="text-xs text-muted">match</p>
                </div>
                <StatusBadge status={a.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Applicants;