import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import { Card, Field, Page, Spinner, btnGhost, btnPrimary } from "../components/ui";

const blank = { name: "", website: "", industry: "", size: "1-10", location: "", about: "", logo: "" };

const CompanyProfile = () => {
  const [form, setForm] = useState(blank);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState(null);

  useEffect(() => {
    api.get("/recruiter/company")
      .then((res) => {
        setForm({ ...blank, ...res.data.company });
        setVerified(res.data.verified);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogo = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error("Logo must be smaller than 2 MB.");
    setLogoFile(file);
    setForm({ ...form, logo: URL.createObjectURL(file) }); // local preview until saved
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      ["name", "website", "industry", "size", "location", "about"].forEach((f) => data.append(f, form[f] ?? ""));
      if (logoFile) data.append("logo", logoFile);
      const res = await api.post("/recruiter/company", data);
      setForm((prev) => ({ ...prev, logo: res.data.logo || prev.logo }));
      setLogoFile(null);
      toast.success("Company profile saved.");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <Page narrow title="Company Profile" subtitle="Students see this information on your job listings." action={<StatusBadge status={verified ? "Verified" : "Pending"} />}>
      <form onSubmit={handleSubmit}>
        <Card className="flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <img src={form.logo || "/ai.png"} alt="Company logo" className="size-20 rounded-full object-cover bg-surface-2" />
            <label className={`${btnGhost} inline-flex items-center text-sm`}>
              Upload logo
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={handleLogo} />
            </label>
          </div>
          <Field label="Company name" name="name" value={form.name} onChange={handleChange} required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Website" name="website" value={form.website} onChange={handleChange} placeholder="https://" />
            <Field label="Industry" name="industry" value={form.industry} onChange={handleChange} />
            <Field label="Company size" name="size" as="select" options={["1-10", "11-50", "51-200", "201-1000", "1000+"]} value={form.size} onChange={handleChange} />
            <Field label="Location" name="location" value={form.location} onChange={handleChange} />
          </div>
          <Field label="About the company" name="about" as="textarea" value={form.about} onChange={handleChange} />
          <Button type="submit" disabled={saving} className={`${btnPrimary} w-fit`}>
            {saving ? "Saving..." : "Save Company"}
          </Button>
        </Card>
      </form>
    </Page>
  );
};

export default CompanyProfile;
