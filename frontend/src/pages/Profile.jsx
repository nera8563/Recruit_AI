import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import { Card, Field, Page, Spinner, btnGhost, btnPrimary, downloadDataUrl, fileToDataUrl } from "../components/ui";

const emptyProfile = {
  name: "", email: "", phone: "", branch: "", graduationYear: "", cgpa: "", skills: "", bio: "", resume: null,
};
const MAX_RESUME = 1.5 * 1024 * 1024; // keeps the localStorage mock small

const Profile = () => {
  const [form, setForm] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/profile")
      .then((res) => setForm({ ...emptyProfile, ...res.data.profile }))
      .catch((error) => console.error("Error fetching profile:", error))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_RESUME) return toast.error("Resume must be smaller than 1.5 MB.");
    const dataUrl = await fileToDataUrl(file);
    setForm({ ...form, resume: { name: file.name, size: file.size, dataUrl } });
    toast.success("Resume attached. Click Save Profile to keep it.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/profile", form);
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <Page narrow title="My Profile" subtitle="Keep your profile updated so recruiters and AI matching can find the right jobs for you.">
      <form onSubmit={handleSubmit}>
        <Card className="!rounded-3xl !p-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field label="Full Name" name="name" value={form.name} onChange={handleChange} />
            <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} />
            <Field label="Phone" name="phone" value={form.phone} onChange={handleChange} />
            <Field label="Branch / Major" name="branch" value={form.branch} onChange={handleChange} />
            <Field label="Graduation Year" name="graduationYear" value={form.graduationYear} onChange={handleChange} />
            <Field label="CGPA / Percentage" name="cgpa" value={form.cgpa} onChange={handleChange} />
          </div>

          <Field label="Skills (comma separated)" name="skills" value={form.skills} onChange={handleChange} placeholder="React, Node.js, SQL, Python" />
          <Field label="Short Bio" name="bio" as="textarea" value={form.bio} onChange={handleChange} placeholder="Tell recruiters a little about yourself..." />

          <div className="flex flex-col space-y-2">
            <span className="text-sm font-medium text-muted">Resume (PDF, DOC or DOCX, max 1.5 MB)</span>
            <div className="flex items-center gap-4 flex-wrap">
              <label className={`${btnGhost} inline-flex items-center text-sm`}>
                {form.resume ? "Replace file" : "Choose file"}
                <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeChange} hidden />
              </label>
              <span className="text-sm text-muted">{form.resume?.name || "No file uploaded yet"}</span>
              {form.resume?.dataUrl && (
                <>
                  <button type="button" onClick={() => downloadDataUrl(form.resume.dataUrl, form.resume.name)} className="text-sm text-accent hover:underline cursor-pointer">
                    Download
                  </button>
                  <button type="button" onClick={() => setForm({ ...form, resume: null })} className="text-sm text-red-600 dark:text-red-400 hover:underline cursor-pointer">
                    Remove
                  </button>
                </>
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
