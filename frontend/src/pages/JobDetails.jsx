import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data.job);
        setApplied(res.data.job?.hasApplied || false);
      } catch (error) {
        console.error("Error fetching job:", error);
        setJob(null);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await api.post(`/jobs/${id}/apply`);
      setApplied(true);
      toast.success("Application submitted successfully!");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to apply. Try again.");
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="my-6 sm:my-10 text-center">
        <p className="text-muted mb-4">Job not found.</p>
        <Link to="/jobs" className="text-accent underline">
          Back to Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="my-6 sm:my-10 max-w-4xl">
      <Link to="/jobs" className="text-muted text-sm hover:text-fg">
        ← Back to Jobs
      </Link>

      <div className="bg-gradient-to-b from-hero-from to-hero-to rounded-3xl p-8 mt-6">
        <div className="flex items-center gap-4">
          <img
            src={job.logo}
            alt={job.company}
            className="w-16 h-16 rounded-xl object-cover bg-fg/5 p-1"
          />
          <div>
            <h1 className="text-2xl font-semibold text-fg">{job.title}</h1>
            <p className="text-muted">{job.company}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-5">
          <span className="px-3 py-1 rounded-full bg-surface-2 text-muted text-sm">
            {job.location}
          </span>
          <span className="px-3 py-1 rounded-full bg-surface-2 text-muted text-sm">
            {job.type}
          </span>
          <span className="px-3 py-1 rounded-full bg-surface-2 text-accent text-sm">
            {job.salary}
          </span>
        </div>

        <div className="mt-6">
          <Button
            className="!bg-brand !text-on-brand hover:!bg-brand/80 !rounded-full !font-bold px-8 cursor-pointer min-h-10 disabled:!bg-surface-3 disabled:!text-muted"
            onClick={handleApply}
            disabled={applying || applied}
          >
            {applied ? "Applied ✓" : applying ? "Submitting..." : "Apply Now"}
          </Button>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-6">
        <section>
          <h2 className="text-xl font-semibold text-fg mb-2">Job Description</h2>
          <p className="text-muted leading-relaxed">{job.description}</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-fg mb-2">Requirements</h2>
          <ul className="list-disc list-inside text-muted space-y-1">
            {job.requirements.map((req) => (
              <li key={req}>{req}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-fg mb-2">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {job.skills.map((skill) => (
              <span
                key={skill}
                className="text-sm px-3 py-1 rounded-md bg-brand/10 text-accent border border-brand/20"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default JobDetails;