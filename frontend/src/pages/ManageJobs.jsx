import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import { Card, Empty, Page, Spinner, btnDanger, btnGhost } from "../components/ui";

const ManageJobs = () => {
  const [jobs, setJobs] = useState(null);

  const load = () => api.get("/admin/jobs").then((res) => setJobs(res.data.jobs)).catch(() => setJobs([]));

  useEffect(() => {
    load();
  }, []);

  const toggle = async (job) => {
    const status = job.status === "closed" ? "open" : "closed";
    try {
      await api.post(`/admin/jobs/${job.id}/status`, { status });
      toast.success(`Job ${status}.`);
      load();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Action failed.");
    }
  };

  const remove = async (job) => {
    if (!window.confirm(`Remove "${job.title}" from the platform?`)) return;
    try {
      await api.delete(`/admin/jobs/${job.id}`);
      toast.success("Job removed.");
      load();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Action failed.");
    }
  };

  if (!jobs) return <Spinner />;

  return (
    <Page title="Manage Jobs" subtitle={`${jobs.length} listings on the platform.`}>
      {jobs.length === 0 ? (
        <Empty text="No jobs on the platform." />
      ) : (
        <div className="flex flex-col gap-4">
          {jobs.map((job) => (
            <Card key={job.id} className="!p-5 flex justify-between items-center gap-4 flex-wrap">
              <div className="flex items-center gap-4 min-w-[240px]">
                <img src={job.logo} alt={job.company} className="size-12 rounded-full object-cover bg-surface-2" />
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-lg font-semibold text-fg">{job.title}</h2>
                    <StatusBadge status={job.status || "open"} />
                  </div>
                  <p className="text-sm text-muted">{job.company}, {job.location}, {job.type}, {job.applicantCount} applicants</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => toggle(job)} className={btnGhost}>{job.status === "closed" ? "Reopen" : "Close"}</Button>
                <Button onClick={() => remove(job)} className={btnDanger}>Remove</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Page>
  );
};

export default ManageJobs;
