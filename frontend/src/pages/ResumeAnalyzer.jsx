import { useState } from "react";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import { Card, Chip, Field, Page, btnGhost, btnPrimary } from "../components/ui";

const scoreTone = (s) => (s >= 75 ? "text-green-600 dark:text-green-400" : s >= 50 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400");

const ResumeAnalyzer = () => {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".txt")) {
      toast.info("For now, upload a .txt file or paste your resume text. PDF reading arrives with the backend.");
      return;
    }
    setText(await file.text());
  };

  const analyze = async () => {
    setLoading(true);
    try {
      const res = await api.post("/ai/resume-analyze", { text });
      setResult(res.data);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not analyze the resume.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page title="AI Resume Analyzer" subtitle="Paste your resume text to get a score, detected skills and specific improvements.">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col gap-4">
          <Field label="Resume text" name="resume" as="textarea" rows={16} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your resume here..." />
          <div className="flex gap-3 flex-wrap">
            <Button onClick={analyze} disabled={loading || !text.trim()} className={btnPrimary}>
              {loading ? "Analyzing..." : "Analyze Resume"}
            </Button>
            <label className={`${btnGhost} inline-flex items-center justify-center text-sm`}>
              Upload .txt
              <input type="file" accept=".txt" hidden onChange={handleFile} />
            </label>
          </div>
        </Card>

        <div className="flex flex-col gap-5">
          {!result ? (
            <Card className="text-muted">Your analysis will appear here.</Card>
          ) : (
            <>
              <Card className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted">Resume score</p>
                  <p className={`text-5xl font-bold ${scoreTone(result.score)}`}>{result.score}<span className="text-xl text-muted">/100</span></p>
                </div>
                <div className="text-right text-sm text-muted">
                  <p>{result.words} words</p>
                  <p>{result.stats.numbers} numbers, {result.stats.actionVerbs} action verbs</p>
                </div>
              </Card>

              <Card>
                <h3 className="text-lg font-semibold text-fg mb-3">Detected skills</h3>
                <div className="flex flex-wrap gap-2">
                  {result.detectedSkills.length === 0 && <span className="text-sm text-muted">No known skills detected.</span>}
                  {result.detectedSkills.map((s) => <Chip key={s} tone="good">{s}</Chip>)}
                </div>
              </Card>

              <Card>
                <h3 className="text-lg font-semibold text-fg mb-3">Strengths</h3>
                <ul className="list-disc pl-5 text-sm text-muted space-y-1">
                  {result.strengths.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </Card>

              <Card>
                <h3 className="text-lg font-semibold text-fg mb-3">How to improve</h3>
                <ul className="list-disc pl-5 text-sm text-muted space-y-1">
                  {result.improvements.length === 0 && <li>Nothing major. Your resume looks strong.</li>}
                  {result.improvements.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </Card>
            </>
          )}
        </div>
      </div>
    </Page>
  );
};

export default ResumeAnalyzer;
