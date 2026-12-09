import { useState } from "react";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import { Card, Chip, Field, Page, btnGhost, btnPrimary } from "../components/ui";

const scoreTone = (s) => (s >= 75 ? "text-green-600 dark:text-green-400" : s >= 50 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400");

const ResumeAnalyzer = () => {
  const [text, setText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const run = async (body) => {
    setLoading(true);
    try {
      const res = await api.post("/ai/resume-analyze", body);
      setResult(res.data);
      if (res.data.text) setText(res.data.text);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not analyze the resume.");
    } finally {
      setLoading(false);
    }
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error("File must be smaller than 5 MB.");
    const data = new FormData();
    data.append("file", file);
    data.append("targetRole", targetRole);
    run(data);
  };

  const analyze = () => run({ text, targetRole });
  const analyzeProfileResume = () => run({ useProfileResume: true, targetRole });

  return (
    <Page title="AI Resume Analyzer" subtitle="Upload your resume (PDF, DOCX or TXT) or paste the text to get a score, detected skills and specific improvements.">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col gap-4">
          <Field label="Target role (optional)" name="targetRole" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="e.g. MERN Stack Developer" />
          <Field label="Resume text" name="resume" as="textarea" rows={14} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your resume here, or upload a file below..." />
          <div className="flex gap-3 flex-wrap">
            <Button onClick={analyze} disabled={loading || !text.trim()} className={btnPrimary}>
              {loading ? "Analyzing..." : "Analyze Resume"}
            </Button>
            <label className={`${btnGhost} inline-flex items-center justify-center text-sm ${loading ? "pointer-events-none opacity-60" : ""}`}>
              Upload PDF / DOCX
              <input type="file" accept=".pdf,.docx,.txt" hidden onChange={handleFile} />
            </label>
            <Button onClick={analyzeProfileResume} disabled={loading} className={btnGhost}>
              Use my profile resume
            </Button>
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

              {result.roleMatch && (
                <Card>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <h3 className="text-lg font-semibold text-fg">Fit for {result.roleMatch.role}</h3>
                    <span className={`text-2xl font-bold ${scoreTone(result.roleMatch.fit)}`}>{result.roleMatch.fit}%</span>
                  </div>
                  <p className="text-xs uppercase tracking-wide text-muted mb-2">You have</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {result.roleMatch.matchedSkills.length === 0 && <span className="text-sm text-muted">None of the key skills were found.</span>}
                    {result.roleMatch.matchedSkills.map((s) => <Chip key={s} tone="good">{s}</Chip>)}
                  </div>
                  {result.roleMatch.missingSkills.length > 0 && (
                    <>
                      <p className="text-xs uppercase tracking-wide text-muted mb-2">Missing for this role</p>
                      <div className="flex flex-wrap gap-2">
                        {result.roleMatch.missingSkills.map((s) => <Chip key={s} tone="bad">{s}</Chip>)}
                      </div>
                    </>
                  )}
                </Card>
              )}

              {result.summary && (
                <Card>
                  <h3 className="text-lg font-semibold text-fg mb-2">AI summary</h3>
                  <p className="text-sm text-muted">{result.summary}</p>
                </Card>
              )}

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