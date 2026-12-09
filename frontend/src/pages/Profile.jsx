import { useEffect, useState } from "react";
import { toast } from "sonner";
import api, { downloadFile, errorMessage } from "../api/axios";
import { Button } from "../components/Button";
import { Card, Field, Page, Spinner, btnGhost, btnPrimary } from "../components/ui";

const emptyProfile = {
  name: "", email: "", phone: "", branch: "", graduationYear: "", cgpa: "", skills: "", bio: "", resume: null,
};
const FIELDS = ["name", "phone", "branch", "graduationYear", "cgpa", "skills", "bio"];
const MAX_RESUME = 5 * 1024 * 1024;

const Profile = () => {
  const [form, setForm] = useState(emptyProfile);
  const [file, setFile] = useState(null); // new resume picked, not yet saved
  const [removeResume, setRemoveResume] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/profile")
      .then((res) => setForm({ ...emptyProfile, ...res.data.profile }))
      .catch((error) => console.error("Error fetching profile:", error))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleResumeChange = (e) => {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    if (!/\.(pdf|docx)$/i.test(picked.name)) return toast.error("Resume must be a PDF or DOCX file.");
    if (picked.size > MAX_RESUME) return toast.error("Resume must be smaller than 5 MB.");
    setFile(picked);
    setRemoveResume(false);
    toast.success("Resume attached. Click Save Profile to upload it.");
  };

  const handleRemove = () => {
    setFile(null);
    setRemoveResume(true);
    setForm({ ...form, resume: null });
  };

  const handleDownload = async () => {
    try {
      await downloadFile("/profile/resume/download", form.resume?.name || "resume.pdf");
    } catch (error) {
      toast.error(await errorMessage(error, "Could not download the resume."));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      FIELDS.forEach((f) => data.append(f, form[f] ?? ""));
      if (file) data.append("resume", file);
      if (removeResume) data.append("removeResume", "true");
      const res = await api.post("/profile", data);
      setForm({ ...emptyProfile, ...res.data.profile });
      setFile(null);
      setRemoveResume(false);
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  const resumeLabel = file?.name || form.resume?.name || "No file uploaded yet";

  return (
    <Page narrow title="My Profile" subtitle="Keep your profile updated so recruiters and AI matching can find the right jobs for you.">
      <form onSubmit={handleSubmit}>
        <Card className="!rounded-3xl !p-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field label="Full Name" name="name" value={form.name} onChange={handleChange} />
            <Field label="Email (login email)" name="email" type="email" value={form.email} disabled />
            <Field label="Phone" name="phone" value={form.phone} onChange={handleChange} />
            <Field label="Branch / Major" name="branch" value={form.branch} onChange={handleChange} />
            <Field label="Graduation Year" name="graduationYear" value={form.graduationYear} onChange={handleChange} />
            <Field label="CGPA / Percentage" name="cgpa" value={form.cgpa} onChange={handleChange} />
          </div>

          <Field label="Skills (comma separated)" name="skills" value={form.skills} onChange={handleChange} placeholder="React, Node.js, SQL, Python" />
          <Field label="Short Bio" name="bio" as="textarea" value={form.bio} onChange={handleChange} placeholder="Tell recruiters a little about yourself..." />

          <div className="flex flex-col space-y-2">
            <span className="text-sm font-medium text-muted">Resume (PDF or DOCX, max 5 MB)</span>
            <div className="flex items-center gap-4 flex-wrap">
              <label className={`${btnGhost} inline-flex items-center text-sm`}>
                {form.resume || file ? "Replace file" : "Choose file"}
                <input type="file" accept=".pdf,.docx" onChange={handleResumeChange} hidden />
              </label>
              <span className="text-sm text-muted">
                {resumeLabel}
                {file && <span className="text-accent"> (not saved yet)</span>}
              </span>
              {form.resume && !file && (
                <button type="button" onClick={handleDownload} className="text-sm text-accent hover:underline cursor-pointer">
                  Download
                </button>
              )}
              {(form.resume || file) && (
                <button type="button" onClick={handleRemove} className="text-sm text-red-600 dark:text-red-400 hover:underline cursor-pointer">
                  Remove
                </button>
              )}
            </div>
          </div>

          <Button type="submit" disabled={saving} className={`${btnPrimary} w-fit px-8`}>
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </Card>
      </form>
    </Page>
  );
};

export default Profile;
