import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "./Button";
import { Card, Field, btnGhost, btnPrimary } from "./ui";

const blank = { title: "", company: "", location: "", type: "Full-time", salary: "", skills: "", description: "", requirements: "", status: "open" };

export const jobToForm = (job) => ({
  ...blank,
  ...job,
  skills: (job.skills || []).join(", "),
  requirements: (job.requirements || []).join("\n"),
});

// Shared by PostJob and EditJob. onSubmit receives the API-ready payload.
const JobForm = ({ initial = blank, submitLabel, onSubmit, showStatus = false }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ ...blank, ...initial });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const skills = form.skills.split(",").map((s) => s.trim()).filter(Boolean);
    if (skills.length === 0) return toast.error("Add at least one required skill.");
    setSaving(true);
    try {
      await onSubmit({
        title: form.title,
        company: form.company,
        location: form.location,
        type: form.type,
        salary: form.salary,
        description: form.description,
        status: form.status,
        skills,
        requirements: form.requirements.split("\n").map((r) => r.trim()).filter(Boolean),
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not save the job.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card className="flex flex-col gap-5">
        <Field label="Job title" name="title" value={form.title} onChange={handleChange} required />
        <Field label="Company" name="company" value={form.company} onChange={handleChange} required />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Location" name="location" value={form.location} onChange={handleChange} required />
          <Field label="Job type" name="type" as="select" options={["Full-time", "Internship", "Part-time", "Contract"]} value={form.type} onChange={handleChange} />
        </div>
        <Field label="Salary / stipend" name="salary" value={form.salary} onChange={handleChange} required />
        <Field label="Required skills (comma separated)" name="skills" value={form.skills} onChange={handleChange} required />
        <Field label="Description" name="description" as="textarea" value={form.description} onChange={handleChange} required />
        <Field label="Requirements (one per line)" name="requirements" as="textarea" value={form.requirements} onChange={handleChange} />
        {showStatus && (
          <Field label="Status" name="status" as="select" options={["open", "closed"]} value={form.status} onChange={handleChange} />
        )}
        <div className="flex gap-3 justify-end">
          <Button type="button" onClick={() => navigate("/recruiter/jobs")} className={btnGhost}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving} className={btnPrimary}>
            {saving ? "Saving..." : submitLabel}
          </Button>
        </div>
      </Card>
    </form>
  );
};

export default JobForm;
