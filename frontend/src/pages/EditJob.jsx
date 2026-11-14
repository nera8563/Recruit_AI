import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import api from "../api/axios";
import JobForm, { jobToForm } from "../components/JobForm";
import { Page, Spinner } from "../components/ui";

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(undefined);

  useEffect(() => {
    api.get(`/recruiter/jobs/${id}`).then((res) => setJob(res.data.job)).catch(() => setJob(null));
  }, [id]);

  if (job === undefined) return <Spinner />;
  if (job === null) {
    return (
      <Page>
        <p className="text-muted mb-4">Job not found.</p>
        <Link to="/recruiter/jobs" className="text-accent">Back to My Jobs</Link>
      </Page>
    );
  }

  return (
    <Page narrow title="Edit Job" subtitle="Close a job to stop new applications. Existing applicants are kept.">
      <JobForm
        showStatus
        initial={jobToForm(job)}
        submitLabel="Save Changes"
        onSubmit={async (payload) => {
          await api.put(`/recruiter/jobs/${id}`, payload);
          toast.success("Job updated.");
          navigate("/recruiter/jobs");
        }}
      />
    </Page>
  );
};

export default EditJob;
