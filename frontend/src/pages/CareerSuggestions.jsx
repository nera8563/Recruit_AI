import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { Button } from "../components/Button";
import { Card, Chip, Empty, Page, Spinner, btnPrimary } from "../components/ui";

const CareerSuggestions = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/ai/career-suggestions").then((res) => setData(res.data)).catch(() => setData({ careers: [], hasSkills: false }));
  }, []);

  if (!data) return <Spinner />;

  return (
    <Page title="AI Career Suggestions" subtitle="Career paths ranked by how well your current skills fit, with a plan to close the gaps.">
      {!data.hasSkills ? (
        <Empty text="Add your skills in your profile to get career suggestions.">
          <Button asChild className={btnPrimary}>
            <Link to="/profile">Go to profile</Link>
          </Button>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {data.careers.map((c, idx) => (
            <Card key={c.title} className="flex flex-col gap-4">
              <div className="flex justify-between items-start gap-3">
                <div>
                  <p className="text-xs text-accent mb-1">{idx === 0 ? "Best fit" : `Option ${idx + 1}`}</p>
                  <h2 className="text-xl font-semibold text-fg">{c.title}</h2>
                  <p className="text-sm text-muted mt-1">{c.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-3xl font-bold text-accent">{c.fit}%</p>
                  <p className="text-xs text-muted">{c.salary}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted mb-2">Skills you have</p>
                <div className="flex flex-wrap gap-2">
                  {c.matchedSkills.length === 0 && <span className="text-sm text-muted">None yet</span>}
                  {c.matchedSkills.map((s) => <Chip key={s} tone="good">{s}</Chip>)}
                </div>
              </div>
              <div>
                <p className="text-sm text-muted mb-2">Skills to learn</p>
                <div className="flex flex-wrap gap-2">
                  {c.missingSkills.length === 0 && <span className="text-sm text-muted">You have them all</span>}
                  {c.missingSkills.map((s) => <Chip key={s} tone="bad">{s}</Chip>)}
                </div>
              </div>
              <div>
                <p className="text-sm text-muted mb-2">Next steps</p>
                <ol className="list-decimal pl-5 text-sm text-fg space-y-1">
                  {c.steps.map((s) => <li key={s}>{s}</li>)}
                </ol>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Page>
  );
};

export default CareerSuggestions;
