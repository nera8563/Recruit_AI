import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "../api/axios";
import JobForm from "../components/JobForm";
import { Page, Spinner } from "../components/ui";

const PostJob = () => {
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);

  useEffect(() => {
    api.get("/recruiter/company").then((res) => setCompany(res.data.company)).catch(() => setCompany({}));
  }, []);

  if (!company) return <Spinner />;

  return (
    <Page narrow title="Post a New Job" subtitle="Students will see this listing in Jobs, and AI matching uses the skills you enter.">
      <JobForm
        initial={{ company: company.name || "", location: company.location || "" }}
        submitLabel="Post Job"
        onSubmit={async (payload) => {
          await api.post("/recruiter/jobs", payload);
          toast.success("Job posted successfully.");
          navigate("/recruiter/jobs");
        }}
      />
    </Page>
  );
};

export default PostJob;
