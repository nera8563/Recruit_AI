import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import api from "../api/axios";
import { Button } from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import { toWebUrl } from "./StudentInterviews";
import { Card, Empty, Page, Spinner, btnDanger, btnGhost, btnPrimary } from "../components/ui";

const FILTERS = ["All", "Scheduled", "Completed", "Cancelled"];

const RecruiterInterviews = () => {
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    api.get("/recruiter/interviews").then((res) => setItems(res.data.interviews)).catch(() => setItems([]));
  }, []);

  const setStatus = async (id, status) => {
    try {
      await api.post(`/recruiter/interviews/${id}/status`, { status });
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      toast.success(`Interview marked ${status.toLowerCase()}.`);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not update.");
    }
  };

  if (!items) return <Spinner />;
  const visible = filter === "All" ? items : items.filter((i) => i.status === filter);

  return (
    <Page title="Interviews" subtitle="Schedule interviews from an applicant's page. Manage them here.">
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm border cursor-pointer ${filter === f ? "bg-brand text-on-brand border-brand font-semibold" : "bg-surface-2 text-muted border-line-2"}`}
          >
            {f}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <Empty text="No interviews here yet.">
          <Button asChild className={btnPrimary}><Link to="/recruiter/jobs">Go to my jobs</Link></Button>
        </Empty>
      ) : (
        <div className="flex flex-col gap-4">
          {visible.map((i) => (
            <Card key={i.id} className="!p-5 flex justify-between items-center gap-4 flex-wrap">
              <div>
                <Link to={`/recruiter/applicants/${i.applicantId}`} className="text-lg font-semibold text-fg hover:text-accent">
                  {i.studentName}
                </Link>
                <p className="text-sm text-muted">{i.jobTitle}</p>
                <p className="text-sm text-fg mt-2">{i.date} at {i.time}, {i.mode}</p>
                <p className="text-xs text-muted mt-1 break-all">
                  {toWebUrl(i.link) ? <a href={toWebUrl(i.link)} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{i.link}</a> : i.link}
                </p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <StatusBadge status={i.status} />
                {i.status === "Scheduled" && (
                  <>
                    <Button onClick={() => setStatus(i.id, "Completed")} className={btnGhost}>Mark completed</Button>
                    <Button onClick={() => setStatus(i.id, "Cancelled")} className={btnDanger}>Cancel</Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </Page>
  );
};

export default RecruiterInterviews;