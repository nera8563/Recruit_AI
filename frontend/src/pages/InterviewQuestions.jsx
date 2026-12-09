import { useState } from "react";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import { Card, Chip, Field, Page, btnGhost, btnPrimary } from "../components/ui";

const tone = { Easy: "good", Medium: "info", Hard: "bad" };

const InterviewQuestions = () => {
  const [form, setForm] = useState({ role: "", level: "Fresher", type: "Mixed", count: "8", skills: "" });
  const [questions, setQuestions] = useState([]);
  const [open, setOpen] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const generate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const skills = form.skills.split(",").map((s) => s.trim()).filter(Boolean);
      const res = await api.post("/ai/interview-questions", { ...form, count: Number(form.count), skills });
      setQuestions(res.data.questions);
      setOpen({});
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not generate questions.");
    } finally {
      setLoading(false);
    }
  };

  const copyAll = async () => {
    await navigator.clipboard.writeText(questions.map((q, i) => `${i + 1}. ${q.question}`).join("\n"));
    toast.success("Questions copied.");
  };

  return (
    <Page title="AI Interview Question Generator" subtitle="Get role-specific questions with hints on what a strong answer covers. Leave skills empty to use the skills from your profile.">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={generate}>
          <Card className="flex flex-col gap-4">
            <Field label="Job role" name="role" value={form.role} onChange={handleChange} placeholder="e.g. Frontend Developer" required />
            <Field label="Experience level" name="level" as="select" options={["Fresher", "Intern", "1-3 years", "3-5 years"]} value={form.level} onChange={handleChange} />
            <Field label="Question type" name="type" as="select" options={["Mixed", "Technical", "Behavioral", "HR"]} value={form.type} onChange={handleChange} />
            <Field label="Number of questions" name="count" as="select" options={["5", "8", "10", "15"]} value={form.count} onChange={handleChange} />
            <Field label="Skills to focus on (optional)" name="skills" value={form.skills} onChange={handleChange} placeholder="React, Node.js, MongoDB" />
            <Button type="submit" disabled={loading} className={btnPrimary}>
              {loading ? "Generating..." : "Generate Questions"}
            </Button>
          </Card>
        </form>

        <div className="lg:col-span-2 flex flex-col gap-4">
          {questions.length === 0 ? (
            <Card className="text-muted">Your questions will appear here.</Card>
          ) : (
            <>
              <div className="flex justify-end">
                <Button onClick={copyAll} className={btnGhost}>Copy all</Button>
              </div>
              {questions.map((q, i) => (
                <Card key={i} className="flex flex-col gap-3">
                  <div className="flex justify-between gap-3 items-start">
                    <p className="text-fg font-medium">
                      {i + 1}. {q.question}
                    </p>
                    <div className="flex gap-2 shrink-0">
                      <Chip>{q.type}</Chip>
                      <Chip tone={tone[q.difficulty] || "neutral"}>{q.difficulty}</Chip>
                    </div>
                  </div>
                  {q.hint && (
                    <button type="button" onClick={() => setOpen({ ...open, [i]: !open[i] })} className="text-sm text-accent text-left cursor-pointer hover:underline w-fit">
                      {open[i] ? "Hide hint" : "Show hint"}
                    </button>
                  )}
                  {open[i] && <p className="text-sm text-muted">{q.hint}</p>}
                </Card>
              ))}
            </>
          )}
        </div>
      </div>
    </Page>
  );
};

export default InterviewQuestions;
