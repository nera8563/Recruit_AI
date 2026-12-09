import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import api, { downloadFile, errorMessage } from "../api/axios";
import { Button } from "../components/Button";
import ScheduleInterviewModal from "../components/ScheduleInterviewModal";
import StatusBadge from "../components/StatusBadge";
import { Card, Chip, Spinner, btnGhost, btnPrimary } from "../components/ui";

const actions = [
  { label: "Under Review", status: "Under Review", cls: "!bg-yellow-600 hover:!bg-yellow-700" },
  { label: "Shortlist", status: "Shortlisted", cls: "!bg-purple-600 hover:!bg-purple-700" },
  { label: "Select", status: "Selected", cls: "!bg-green-600 hover:!bg-green-700" },
  { label: "Reject", status: "Rejected", cls: "!bg-red-600 hover:!bg-red-700" },
];

const ApplicantDetail = () => {
  const { id } = useParams();
  const [applicant, setApplicant] = useState(null);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [scheduling, setScheduling] = useState(false);

  const load = async () => {
    try {
      const res = await api.get(`/recruiter/applicants/${id}`);
      setApplicant(res.data.applicant);
      setJob(res.data.job);
      // Opening the profile marks a fresh application "Under Review" (an explicit call: GET requests never change data)
      if (res.data.applicant.status === "Applied") {
        api
          .post(`/recruiter/applicants/${id}/opened`)
          .then((r) => setApplicant((prev) => (prev ? { ...prev, status: r.data.status } : prev)))
          .catch(() => {});
      }
    } catch {
      setApplicant(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const updateStatus = async (status) => {
    setUpdating(true);
    try {
      await api.post(`/recruiter/applicants/${id}/status`, { status });
      setApplicant((prev) => ({ ...prev, status }));
      toast.success(`Marked as ${status}.`);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not update status.");
    } finally {
      setUpdating(false);
    }
  };

  const handleDownload = async () => {
    if (!applicant.resume) return toast.info("This student has not uploaded a resume yet.");
    try {
      await downloadFile(`/recruiter/applicants/${id}/resume`, applicant.resume.name);
    } catch (error) {
      toast.error(await errorMessage(error, "Could not download the resume."));
    }
  };

  if (loading) return <Spinner />;

  if (!applicant) {
    return (
      <div className="my-6 sm:my-10">
        <p className="text-muted mb-4">Applicant not found.</p>
        <Link to="/recruiter/jobs" className="text-accent">Back to My Jobs</Link>
      </div>
    );
  }

  const { student } = applicant;

  return (
    <div className="my-6 sm:my-10 max-w-4xl">
      <Link to={`/recruiter/jobs/${job.id}/applicants`} className="text-sm text-muted hover:text-fg">
        Back to applicants for {job.title}
      </Link>

      <div className="flex justify-between items-start flex-wrap gap-4 mt-3 mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-fg">{student.name}</h1>
          <p className="text-muted">{student.email}{student.phone ? `, ${student.phone}` : ""}</p>
        </div>
        <StatusBadge status={applicant.status} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        <Card>
          <h2 className="text-lg font-semibold text-fg mb-4">Academic details</h2>
          <dl className="grid grid-cols-2 gap-y-3 text-sm">
            <dt className="text-muted">Branch</dt><dd className="text-fg">{student.branch}</dd>
            <dt className="text-muted">Graduation</dt><dd className="text-fg">{student.graduationYear}</dd>
            <dt className="text-muted">CGPA</dt><dd className="text-fg">{student.cgpa}</dd>
            <dt className="text-muted">Applied</dt><dd className="text-fg">{new Date(applicant.appliedAt).toLocaleDateString()}</dd>
          </dl>
          <p className="text-sm text-muted mt-4">{student.bio}</p>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-fg mb-1">AI match for {job.title}</h2>
          <p className="text-3xl font-semibold text-accent mb-4">{applicant.matchScore}%</p>
          <p className="text-sm text-muted mb-2">Matched skills</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {applicant.matchedSkills.length === 0 && <span className="text-sm text-muted">None</span>}
            {applicant.matchedSkills.map((s) => <Chip key={s} tone="good">{s}</Chip>)}
          </div>
          <p className="text-sm text-muted mb-2">Missing skills</p>
          <div className="flex flex-wrap gap-2">
            {applicant.missingSkills.length === 0 && <span className="text-sm text-muted">None</span>}
            {applicant.missingSkills.map((s) => <Chip key={s} tone="bad">{s}</Chip>)}
          </div>
        </Card>
      </div>

      <Card className="mb-5">
        <h2 className="text-lg font-semibold text-fg mb-4">Skills and resume</h2>
        <div className="flex flex-wrap gap-2 mb-5">
          {student.skills.length === 0 && <span className="text-sm text-muted">No skills listed.</span>}
          {student.skills.map((s) => <Chip key={s}>{s}</Chip>)}
        </div>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <span className="text-sm text-muted">{applicant.resumeName}</span>
          <Button onClick={handleDownload} className={btnGhost}>Download Resume</Button>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-fg mb-4">Decision</h2>
        <div className="flex flex-wrap gap-3">
          {actions.map((a) => (
            <Button
              key={a.status}
              disabled={updating || applicant.status === a.status}
              onClick={() => updateStatus(a.status)}
              className={`${a.cls} !text-fg !rounded-full px-6 cursor-pointer min-h-10`}
            >
              {a.label}
            </Button>
          ))}
          <Button onClick={() => setScheduling(true)} className={btnPrimary}>Schedule Interview</Button>
        </div>
      </Card>

      <ScheduleInterviewModal
        open={scheduling}
        onClose={() => setScheduling(false)}
        applicant={applicant}
        onScheduled={load}
      />
    </div>
  );
};

export default ApplicantDetail;
