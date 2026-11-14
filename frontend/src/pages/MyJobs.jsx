import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import { Card, Empty, Page, Spinner, btnDanger, btnGhost, btnPrimary } from "../components/ui";

const MyJobs = () => {
  const [jobs, setJobs] = useState(null);

  useEffect(() => {
    api.get("/recruiter/jobs").then((res) => setJobs(res.data.jobs || [])).catch(() => setJobs([]));
  }, []);

  const handleDelete = async (job) => {
    if (!window.confirm(`Delete "${job.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/recruiter/jobs/${job.id}`);
      toast.success("Job deleted.");
      setJobs((prev) => prev.filter((j) => j.id !== job.id));
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not delete the job.");
    }
  };

  if (!jobs) return <Spinner />;

  return (
    <Page
      title="My Jobs"
      subtitle={`${jobs.length} listing${jobs.length === 1 ? "" : "s"} you can manage.`}
      action={<Button asChild className={btnPrimary}><Link to="/recruiter/jobs/new">Post New Job</Link></Button>}
    >
      {jobs.length === 0 ? (
        <Empty text="You haven't posted any jobs yet." />
      ) : (
        <div className="flex flex-col gap-4">
          {jobs.map((job) => (
            <Card key={job.id} className="!p-5 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4 min-w-[240px]">
                <img src={job.logo} alt={job.company} className="size-12 rounded-full object-cover bg-surface-2" />
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-lg font-semibold text-fg">{job.title}</h2>
                    <StatusBadge status={job.status || "open"} />
                  </div>
                  <p className="text-sm text-muted">{job.company}, {job.location}, {job.type}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 max-sm:gap-3 flex-wrap">
                <div className="text-center">
                  <p className="text-2xl font-semibold text-fg">{job.applicantCount}</p>
                  <p className="text-xs text-muted">applicants</p>
                </div>
                <Button asChild className={btnPrimary}>
                  <Link to={`/recruiter/jobs/${job.id}/applicants`}>Applicants</Link>
                </Button>
                <Button asChild className={btnGhost}>
                  <Link to={`/recruiter/jobs/${job.id}/edit`}>Edit</Link>
                </Button>
                <Button onClick={() => handleDelete(job)} className={btnDanger}>Delete</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Page>
  );
};

export default MyJobs;
