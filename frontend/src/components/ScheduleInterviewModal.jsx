import { useState } from "react";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "./Button";
import { Field, Modal, btnGhost, btnPrimary } from "./ui";

// local calendar date (toISOString() is UTC and shows the wrong day for part of every day in India)
const todayStr = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const blank = { date: "", time: "", mode: "Online", link: "", notes: "" };

const ScheduleInterviewModal = ({ open, onClose, applicant, onScheduled }) => {
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/recruiter/interviews", { ...form, applicantId: applicant.id });
      toast.success("Interview scheduled.");
      setForm(blank);
      onScheduled?.();
      onClose();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not schedule the interview.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Schedule interview with ${applicant?.student.name || ""}`}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Date" name="date" type="date" min={todayStr()} value={form.date} onChange={handleChange} required />
          <Field label="Time" name="time" type="time" value={form.time} onChange={handleChange} required />
        </div>
        <Field label="Mode" name="mode" as="select" options={["Online", "In-person", "Phone"]} value={form.mode} onChange={handleChange} />
        <Field label="Meeting link / location" name="link" value={form.link} onChange={handleChange} placeholder="https://meet.google.com/... or office address" required />
        <Field label="Notes for the candidate (optional)" name="notes" as="textarea" value={form.notes} onChange={handleChange} />
        <div className="flex justify-end gap-3">
          <Button type="button" onClick={onClose} className={btnGhost}>Cancel</Button>
          <Button type="submit" disabled={saving} className={btnPrimary}>{saving ? "Scheduling..." : "Schedule"}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default ScheduleInterviewModal;
