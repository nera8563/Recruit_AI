import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { Button } from "../components/Button";

const scoreColor = (score) => {
  if (score >= 75) return { text: "text-green-600 dark:text-green-400", bar: "bg-green-500" };
  if (score >= 40) return { text: "text-yellow-600 dark:text-yellow-400", bar: "bg-yellow-500" };
  return { text: "text-red-600 dark:text-red-400", bar: "bg-red-500" };
};

const JobMatches = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [hasSkills, setHasSkills] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await api.get("/jobs/matches");
        setJobs(res.data.jobs || []);
        setHasSkills(res.data.hasSkills);
      } catch (error) {
        console.error("Error fetching matches:", error);
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="my-6 sm:my-10">
      <h1 className="text-2xl sm:text-3xl font-semibold text-fg mb-2">AI Job Matches ✨</h1>
      <p className="text-muted mb-8">
        Jobs ranked by how well your profile skills match the job requirements.
      </p>

      {!hasSkills && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-5 mb-8 flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
          <p className="text-yellow-700 dark:text-yellow-300 text-sm">
            Add your skills in your profile to get accurate match scores.
          </p>
          <Button
            asChild
            className="!bg-brand !text-on-brand !rounded-full !font-bold px-6 min-h-9"
          >
            <Link to="/profile">Update Profile</Link>
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-5">
        {jobs.map((job) => {
          const color = scoreColor(job.matchScore);
          return (
            <div
              key={job.id}
              className="bg-gradient-to-b from-card-from to-card-to border border-line rounded-2xl p-6 flex gap-6 max-md:flex-col"
            >
              <div className="flex-1">
                <div className="flex items-center gap-4">
                  <img
                    src={job.logo}
                    alt={job.company}
                    className="w-14 h-14 rounded-lg object-cover bg-fg/5 p-1"
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-fg">{job.title}</h3>
                    <p className="text-sm text-muted">
                      {job.company} • {job.location} • {job.type} • {job.salary}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {job.matchedSkills.map((s) => (
                    <span
                      key={s}
                      className="text-xs px-2 py-1 rounded-md bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/30"
                    >
                      ✓ {s}
                    </span>
                  ))}
                  {job.missingSkills.map((s) => (
                    <span
                      key={s}
                      className="text-xs px-2 py-1 rounded-md bg-surface-2 text-muted border border-line-2"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between items-end min-w-[180px] max-md:items-start max-md:w-full">
                <div className="w-full">
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-xs text-muted">Match</span>
                    <span className={`text-2xl font-bold ${color.text}`}>{job.matchScore}%</span>
                  </div>
                  <div className="w-full h-2 bg-surface-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${color.bar} rounded-full`}
                      style={{ width: `${job.matchScore}%` }}
                    />
                  </div>
                </div>
                <Button
                  onClick={() => navigate(`/jobs/${job.id}`)}
                  className="!bg-brand !text-on-brand hover:!bg-brand/80 !rounded-full !font-bold px-6 cursor-pointer min-h-9 mt-4"
                >
                  View & Apply
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default JobMatches;